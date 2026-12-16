import { NextResponse } from "next/server";
import { callClaude, MODELS, hasKey, parseJson, totalCost } from "@/lib/ai";
import { profileForPrompt, sanitizeProfile, type FormatProfile } from "@/lib/exam-formats";
import { SAMPLE_QUESTIONS } from "@/lib/offline-deck";
import type { PracticeResponse, QualityStats, Question, Usage } from "@/lib/types";

const GENERATOR_SYSTEM = `You write original practice questions that copy the shape of a given exam format. Return JSON only, with no prose.

Shape:
{
  "questions": [
    {
      "skill": "one skill name from the profile",
      "trap": "one trap name from the profile",
      "difficulty": 5,
      "passage": "optional short passage or data set, or omit",
      "stem": "the question",
      "options": ["...", "...", "...", "..."],
      "answerIndex": 0,
      "explanation": "1 to 2 sentences that show why the key is right",
      "trapNote": "one sentence that names what the most tempting wrong choice does"
    }
  ]
}

Rules:
- Write new questions. Never copy a real exam question or the user's examples.
- Match the profile exactly: same number of choices, same stem style, same skills, same trap types.
- Exactly one choice is correct. Every wrong choice must be clearly wrong to an expert.
- No "all of the above", "none of the above" or "both A and B".
- Do not signal the key by length, detail or position. Vary answerIndex across questions.
- Difficulty is 1 to 10. 1 is one easy step. 5 is on level for this exam. 10 is the hardest item a strong student could meet.
- Use plain words. Keep each stem short enough to read once.
- Write every math expression in LaTeX inside \\( and \\), for example \\(3x^2 - 5x + 2\\) or \\(\\int_{2}^{5} (4x - 3)\\,dx\\). This applies to the stem, the choices, the passage and the explanation. Write money as plain text, like $25, never in LaTeX.
- Do not say "as an AI" and do not add commentary outside the JSON.`;

const BLIND_SYSTEM = `You are a careful exam taker. You get questions with no answer key. Solve each one yourself.

Return JSON only:
{"solutions":[{"id":"the question id","choice":0,"confidence":"high"}]}

Rules:
- choice is the 0-based index of the best option.
- Use only the passage, stem and options you are given.
- Do not explain. Give one line per question.`;

const AMBIGUITY_SYSTEM = `You check exam questions for a second defensible answer. The answer key is given.

Return JSON only:
{"reviews":[{"id":"the question id","secondDefensible":null,"reason":""}]}

Rules:
- secondDefensible is a 0-based option index, or null when the key is the only defensible answer.
- Set it only when a careful expert could defend that other choice with a strong argument.
- A choice is not defensible just because it is related, incomplete or badly worded.
- When in doubt, return null. Do not name the key itself.
- reason is one short line. Leave it empty when secondDefensible is null.`;

type RawQuestion = {
  skill?: unknown;
  trap?: unknown;
  difficulty?: unknown;
  passage?: unknown;
  stem?: unknown;
  options?: unknown;
  answerIndex?: unknown;
  explanation?: unknown;
  trapNote?: unknown;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pick(value: unknown, allowed: string[], index: number): string {
  if (typeof value === "string") {
    const found = allowed.find((name) => name.toLowerCase() === value.trim().toLowerCase());
    if (found) return found;
  }
  return allowed[index % allowed.length];
}

function normalizeQuestions(
  raw: RawQuestion[],
  profile: FormatProfile,
  difficulty: number,
): Question[] {
  const skillNames = profile.skills.map((skill) => skill.name);
  const trapNames = profile.traps.map((trap) => trap.name);
  const stamp = Date.now().toString(36);
  const questions: Question[] = [];

  raw.forEach((item, index) => {
    const stem = typeof item.stem === "string" ? item.stem.trim() : "";
    const options = Array.isArray(item.options)
      ? item.options
          .filter((option): option is string => typeof option === "string")
          .map((option) => option.trim())
          .filter(Boolean)
          .slice(0, profile.optionsPerQuestion)
      : [];
    const answerIndex = Number(item.answerIndex);
    if (stem.length < 8) return;
    if (options.length < 2) return;
    if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= options.length) return;

    const passage = typeof item.passage === "string" ? item.passage.trim() : "";
    questions.push({
      id: `q${stamp}-${index}`,
      skill: pick(item.skill, skillNames, index),
      trap: pick(item.trap, trapNames, index),
      difficulty: clamp(Math.round(Number(item.difficulty) || difficulty), 1, 10),
      passage: passage ? passage.slice(0, 1200) : undefined,
      stem: stem.slice(0, 1200),
      options,
      answerIndex,
      explanation:
        typeof item.explanation === "string" ? item.explanation.trim().slice(0, 600) : "",
      trapNote: typeof item.trapNote === "string" ? item.trapNote.trim().slice(0, 400) : "",
    });
  });

  return questions;
}

function offlineAnswer(
  count: number,
  difficulty: number,
  started: number,
  topics: string[],
  exclude: Set<string>,
): PracticeResponse {
  const questions = [...SAMPLE_QUESTIONS]
    .filter((question) => !exclude.has(question.id))
    .sort(
      (a, b) => Math.abs(a.difficulty - difficulty) - Math.abs(b.difficulty - difficulty),
    )
    .slice(0, count);
  const stats: QualityStats = {
    generated: questions.length,
    solvedBlind: 0,
    ambiguous: 0,
    wrongKey: 0,
    passed: questions.length,
    thrownOut: 0,
  };
  return {
    questions,
    stats,
    checked: false,
    offline: true,
    notice: topics.length
      ? `No API key is set, so this is a built-in sample set in SAT style. It does not use your topics (${topics.join(
          ", ",
        )}). Add an API key to write questions on them.`
      : "No API key is set, so this is a built-in sample set in SAT style. Its answers were written by hand. The live check is off.",
    costUsd: 0,
    ms: Date.now() - started,
    models: [],
  };
}

export async function POST(request: Request) {
  const started = Date.now();
  let body: {
    profile?: unknown;
    mode?: unknown;
    count?: unknown;
    difficulty?: unknown;
    topics?: unknown;
    exclude?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  const profile = sanitizeProfile(body.profile);
  const count = clamp(Math.round(Number(body.count) || 5), 1, 10);
  const difficulty = clamp(Math.round(Number(body.difficulty) || 5), 1, 10);
  const mode = body.mode === "drill" ? "drill" : "test";
  const topics: string[] = [];
  if (Array.isArray(body.topics)) {
    const seen = new Set<string>();
    for (const item of body.topics) {
      if (typeof item !== "string") continue;
      const topic = item.trim().replace(/\s+/g, " ").slice(0, 40);
      if (!topic || seen.has(topic.toLowerCase())) continue;
      seen.add(topic.toLowerCase());
      topics.push(topic);
      if (topics.length >= 6) break;
    }
  }

  const exclude = new Set<string>();
  if (Array.isArray(body.exclude)) {
    for (const item of body.exclude) {
      if (typeof item !== "string") continue;
      exclude.add(item);
      if (exclude.size >= 60) break;
    }
  }

  if (!hasKey()) {
    return NextResponse.json(offlineAnswer(count, difficulty, started, topics, exclude));
  }

  // Live progress: with the header "x-progress: 1" the reply is a stream of JSON lines
  // ({stage:"writing"}, {stage:"checking"}, then {stage:"done", status, body}), so the
  // page can show each real step as it happens. Without the header the reply is plain JSON.
  const run = async (report: (event: Record<string, unknown>) => void): Promise<NextResponse> => {
  const usages: Usage[] = [];
  const notices: string[] = [];
  const ask = clamp(count, 1, 10);

  try {
    report({ stage: "writing", count: ask });
    const generator = await callClaude({
      model: MODELS.generate,
      system: GENERATOR_SYSTEM,
      user: `Format profile:\n${profileForPrompt(profile)}\n\n${
        topics.length
          ? `Center every question on these topics: ${topics.join(
              ", ",
            )}. Use the profile's skills and traps to shape the questions.\n\n`
          : ""
      }Write ${ask} original questions for a ${mode === "drill" ? "short drill" : "practice test"}. Target difficulty: ${difficulty} of 10.\n\n${
        mode === "drill"
          ? "Use one skill per question. Keep stems short and single-step in wording."
          : "Mix the skills. Keep a steady difficulty across the set."
      }\n\nReturn the JSON object.`,
      maxTokens: 4000,
      cache: true,
    });
    usages.push(generator.usage);

    const parsed = parseJson<{ questions?: RawQuestion[] }>(generator.text);
    const generated = normalizeQuestions(parsed.questions ?? [], profile, difficulty);
    if (!generated.length) throw new Error("The model returned no usable questions.");
    report({ stage: "checking", generated: generated.length });

    let questions = generated;
    let checked = true;
    let blindParsed = false;
    let ambiguousParsed = false;
    const blindChoices = new Map<string, number>();
    const secondAnswers = new Map<string, number>();
    const reviewed = new Set<string>();

    const blindInput = JSON.stringify({
      questions: questions.map((question) => ({
        id: question.id,
        passage: question.passage ?? null,
        stem: question.stem,
        options: question.options,
      })),
    });

    // The blind solve and the ambiguity review don't depend on each other, so they run at the
    // same time. Results are used exactly as before: the review only counts if the blind solve worked.
    const [blindResult, reviewResult] = await Promise.allSettled([
      callClaude({
        model: MODELS.check,
        role: "check",
        system: BLIND_SYSTEM,
        user: blindInput,
        maxTokens: 1500,
      }),
      callClaude({
        model: MODELS.check,
        role: "check",
        system: AMBIGUITY_SYSTEM,
        user: JSON.stringify({
          questions: questions.map((question) => ({
            id: question.id,
            passage: question.passage ?? null,
            stem: question.stem,
            options: question.options,
            key: question.answerIndex,
          })),
        }),
        maxTokens: 2000,
      }),
    ]);
    const reason = (error: unknown) => (error instanceof Error ? error.message : "unknown error");

    try {
      if (blindResult.status === "rejected") throw blindResult.reason;
      usages.push(blindResult.value.usage);
      const solutions = parseJson<{ solutions?: { id?: unknown; choice?: unknown }[] }>(
        blindResult.value.text,
      ).solutions;
      if (!Array.isArray(solutions)) throw new Error("No solutions in the reply.");
      for (const item of solutions) {
        const id = typeof item.id === "string" ? item.id : "";
        const choice = Number(item.choice);
        if (id && Number.isInteger(choice)) blindChoices.set(id, choice);
      }
      blindParsed = blindChoices.size > 0;
      if (!blindParsed) throw new Error("No solutions in the reply.");
    } catch (error) {
      checked = false;
      notices.push(`The blind solve did not finish (${reason(error)}). The questions below are not checked.`);
    }

    if (reviewResult.status === "fulfilled") usages.push(reviewResult.value.usage);
    if (blindParsed) {
      try {
        if (reviewResult.status === "rejected") throw reviewResult.reason;
        const reviews = parseJson<{
          reviews?: { id?: unknown; secondDefensible?: unknown; reason?: unknown }[];
        }>(reviewResult.value.text).reviews;
        if (!Array.isArray(reviews)) throw new Error("No reviews in the reply.");
        for (const item of reviews) {
          const id = typeof item.id === "string" ? item.id : "";
          const second =
            item.secondDefensible === null || item.secondDefensible === undefined
              ? null
              : Number(item.secondDefensible);
          if (id) reviewed.add(id);
          if (id && second !== null && Number.isInteger(second)) secondAnswers.set(id, second);
        }
        ambiguousParsed = true;
      } catch (error) {
        checked = false;
        notices.push(
          `The ambiguity check did not finish (${reason(error)}). The blind solve ran, but the questions are not fully checked.`,
        );
      }
    }

    let wrongKey = 0;
    let ambiguous = 0;
    let skipped = 0;
    if (blindParsed) {
      questions = generated.filter((question) => {
        const blindChoice = blindChoices.get(question.id);
        const second = secondAnswers.get(question.id);
        // A question the checker never reached is unchecked, so it is thrown out, not shown as checked.
        const unsolved = blindChoice === undefined;
        const unreviewed = ambiguousParsed && !reviewed.has(question.id);
        const badKey = !unsolved && blindChoice !== question.answerIndex;
        const badAmbiguity =
          ambiguousParsed &&
          second !== undefined &&
          second !== null &&
          second !== question.answerIndex;
        if (unsolved || unreviewed) skipped += 1;
        if (badKey) wrongKey += 1;
        if (badAmbiguity) ambiguous += 1;
        return !unsolved && !unreviewed && !badKey && !badAmbiguity;
      });
      if (skipped) {
        notices.push(
          `The checker skipped ${skipped} question${skipped === 1 ? "" : "s"}, so ${skipped === 1 ? "it was" : "they were"} thrown out.`,
        );
      }
    }

    const stats: QualityStats = {
      generated: generated.length,
      solvedBlind: blindParsed ? blindChoices.size : 0,
      ambiguous,
      wrongKey,
      passed: questions.length,
      thrownOut: generated.length - questions.length,
    };

    const costUsd = totalCost(usages);
    if (!questions.length) {
      return NextResponse.json({
        error:
          "Every question failed the check. This can happen at high difficulty. Try again or lower the difficulty.",
        stats,
        costUsd,
        ms: Date.now() - started,
      });
    }

    const response: PracticeResponse = {
      questions,
      stats,
      checked,
      offline: false,
      notice: notices.length ? notices.join(" ") : undefined,
      costUsd,
      ms: Date.now() - started,
      models: [...new Set(usages.map((usage) => usage.model))],
    };
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      {
        error: `The question writer failed: ${error instanceof Error ? error.message : "unknown error"}`,
        costUsd: totalCost(usages),
        ms: Date.now() - started,
      },
      { status: 502 },
    );
  }
  };

  if (request.headers.get("x-progress") !== "1") return run(() => {});

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: Record<string, unknown>) =>
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      const result = await run(send);
      send({ stage: "done", status: result.status, body: await result.json() });
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" },
  });
}

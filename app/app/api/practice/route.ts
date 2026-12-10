import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, REPORT_MODEL, usageOf } from "../../../lib/claude";
import { FORMATS, CUSTOM_ID, type FormatProfile } from "../../../lib/exam-formats";

const Question = z.object({
  stem: z.string(),
  options: z.array(z.string()).nullable().describe("Answer choices without letters, or null for a numeric/free answer"),
  answer: z.string().describe("Exact text of the correct option, or the correct value"),
  explanation: z.string().describe("Why the answer is right and why each tempting wrong option is wrong, 2-5 sentences"),
  skill: z.string().describe("Short skill tag, e.g. 'Command of evidence', 'Hearsay', 'Enzyme kinetics'"),
  traps: z.array(z.object({ option: z.string(), trap: z.string().describe("2-5 word name of the trap this wrong option uses") }))
    .nullable().describe("One entry per WRONG option (exact option text); null when there are no options"),
});
const QSet = z.object({
  passage: z.string().nullable().describe("Shared passage, fact pattern, or data for these questions; null for stand-alone questions"),
  questions: z.array(Question),
});
const Output = z.object({ sets: z.array(QSet) });

const LEVELS: Record<number, string> = {
  1: "very easy: one step, direct recall, obvious wrong options",
  2: "easy: one or two steps, clear wording",
  3: "easy-medium",
  4: "medium-easy",
  5: "medium: typical test-day question",
  6: "medium-hard",
  7: "hard: multi-step reasoning, close distractors",
  8: "very hard: subtle traps, careful reading required",
  9: "among the hardest on a real test",
  10: "hardest: several steps, every distractor tempting, still one unambiguous answer",
};

export async function POST(req: Request) {
  const { examId, section, topic, count, difficulty, examples, profile } = (await req.json()) as {
    examId: string; section?: string; topic?: string; count: number; difficulty: number; examples?: string; profile?: FormatProfile;
  };
  const n = Math.min(Math.max(1, Number(count) || 5), 20);
  const d = Math.min(Math.max(1, Math.round(Number(difficulty) || 5)), 10);
  const fmt = FORMATS.find((f) => f.id === examId);
  if (!fmt && !(examId === CUSTOM_ID && examples?.trim())) {
    return Response.json({ error: "Pick an exam, or paste example questions for a custom format." }, { status: 400 });
  }

  const formatBlock = fmt
    ? `Format: ${fmt.spec}\nSection: ${section || fmt.sections[0]}`
    : `Format: copy the STRUCTURE of these example questions (stimulus type and length, stem style, number and style of options, answer style). Do not copy their content.\n<examples>\n${examples}\n</examples>`;

  const profileBlock = profile
    ? `\nThe student reviewed and edited this format profile. Follow it exactly; it overrides the description above where they differ:
- Stimulus: ${profile.stimulus}
- Question stem: ${profile.stem}
- Answer choices: ${profile.choices}
- Build wrong answers with these traps: ${profile.traps.join("; ")}
- Skills to test: ${profile.skills.join("; ")}`
    : "";

  const t0 = Date.now();
  const res = await client.messages.parse({
    model: REPORT_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(Output) },
    system: `You write ORIGINAL practice questions that match a standardized test's format and difficulty.
Rules:
- Never reproduce or closely paraphrase real, published exam questions or passages. Invent new scenarios, parties, data and texts.
- Each question has exactly one defensible correct answer; wrong options must be clearly wrong on careful reading.
- Facts, science and law must be accurate (for law, use majority-rule US law and say so in the explanation if a rule varies).
- Match the format's structure: passage-based questions share a passage in one set; stand-alone questions each get their own set with passage null.
- Difficulty is on a 1-10 scale; hit the requested level consistently.`,
    messages: [{
      role: "user",
      content: `${formatBlock}${profileBlock}
${topic ? `Focus topic: ${topic}\n` : ""}Difficulty: ${d}/10 (${LEVELS[d]}).
Write exactly ${n} questions in total.`,
    }],
  });
  const out = res.parsed_output;
  if (!out) return Response.json({ error: "Could not generate questions. Try again." }, { status: 500 });
  let usd = usageOf(REPORT_MODEL, res.usage, 0).usd;

  // Quality check: a separate call solves every question WITHOUT the answer key and checks for a
  // second defensible answer. Questions that fail either check are dropped before the student sees them.
  const flat = out.sets.flatMap((set, si) => set.questions.map((q, qi) => ({ si, qi, set, q })));
  const blind = flat.map((x, i) =>
    `#${i}\n${x.set.passage ? `Passage:\n${x.set.passage}\n` : ""}Question: ${x.q.stem}\n${x.q.options ? x.q.options.map((o, k) => `${"ABCDEFGH"[k]}. ${o}`).join("\n") : "(free answer)"}`).join("\n\n");
  const check = await client.messages.parse({
    model: REPORT_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(Verdicts) },
    system: "You are a strict exam reviewer. Solve each question yourself from scratch, then judge whether ANY other option could also be defended by a careful expert, or whether the wording is ambiguous or factually wrong.",
    messages: [{ role: "user", content: `Solve and review each question.\n\n${blind}` }],
  });
  usd += usageOf(REPORT_MODEL, check.usage, 0).usd;
  const verdicts = check.parsed_output?.verdicts ?? [];
  const keep = new Set<number>();
  const rejected: { stem: string; reason: string }[] = [];
  flat.forEach((x, i) => {
    const v = verdicts.find((v) => v.index === i);
    const solvedMatches = v && norm(v.answer) === norm(x.q.answer);
    if (v && solvedMatches && !v.ambiguous) keep.add(i);
    else rejected.push({
      stem: x.q.stem.slice(0, 140),
      reason: !v ? "Reviewer gave no verdict." : !solvedMatches ? `Blind solve chose "${v.answer}", key says "${x.q.answer}".` : `Ambiguous: ${v.reason}`,
    });
  });
  const sets = out.sets
    .map((set, si) => ({ ...set, questions: set.questions.filter((_, qi) => keep.has(flat.findIndex((x) => x.si === si && x.qi === qi))) }))
    .filter((set) => set.questions.length > 0);
  if (!sets.length) return Response.json({ error: "Every question failed the quality check, so none were shown. Try again or lower the difficulty.", rejected }, { status: 422 });
  return Response.json({
    sets, checked: flat.length, passed: keep.size, rejected,
    usage: { usd, ms: Date.now() - t0 },
  });
}

const Verdicts = z.object({
  verdicts: z.array(z.object({
    index: z.number(),
    answer: z.string().describe("Exact text of the option you chose, or your value for a free answer"),
    ambiguous: z.boolean().describe("true if another option is also defensible, the wording is unclear, or the question has a factual error"),
    reason: z.string().describe("One short sentence"),
  })),
});
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.]$/, "");

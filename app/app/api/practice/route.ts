import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, REPORT_MODEL, usageOf } from "../../../lib/claude";
import { FORMATS, CUSTOM_ID } from "../../../lib/exam-formats";

const Question = z.object({
  stem: z.string(),
  options: z.array(z.string()).nullable().describe("Answer choices without letters, or null for a numeric/free answer"),
  answer: z.string().describe("Exact text of the correct option, or the correct value"),
  explanation: z.string().describe("Why the answer is right and why each tempting wrong option is wrong, 2-5 sentences"),
  skill: z.string().describe("Short skill tag, e.g. 'Command of evidence', 'Hearsay', 'Enzyme kinetics'"),
});
const Set = z.object({
  passage: z.string().nullable().describe("Shared passage, fact pattern, or data for these questions; null for stand-alone questions"),
  questions: z.array(Question),
});
const Output = z.object({ sets: z.array(Set) });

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
  const { examId, section, topic, count, difficulty, examples } = (await req.json()) as {
    examId: string; section?: string; topic?: string; count: number; difficulty: number; examples?: string;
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
      content: `${formatBlock}
${topic ? `Focus topic: ${topic}\n` : ""}Difficulty: ${d}/10 (${LEVELS[d]}).
Write exactly ${n} questions in total.`,
    }],
  });
  const out = res.parsed_output;
  if (!out) return Response.json({ error: "Could not generate questions. Try again." }, { status: 500 });
  return Response.json({ ...out, usage: usageOf(REPORT_MODEL, res.usage, Date.now() - t0) });
}

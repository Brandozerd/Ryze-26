import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, CHAT_MODEL, usageOf } from "../../../lib/claude";
import { FORMATS, CUSTOM_ID } from "../../../lib/exam-formats";

const Profile = z.object({
  stimulus: z.string().describe("What precedes the question: passage/fact-pattern/data type and approximate length, or 'None (stand-alone)'"),
  stem: z.string().describe("How the question is phrased, one sentence"),
  choices: z.string().describe("Number and style of answer options, e.g. '4 options, A-D, often Yes/No because…'"),
  traps: z.array(z.string()).describe("3-5 short names of how wrong answers are built, e.g. 'Too extreme', 'True but irrelevant'"),
  skills: z.array(z.string()).describe("3-6 short skill names tested"),
});

// Turns a preset spec or pasted examples into a short profile the student can read and edit.
export async function POST(req: Request) {
  const { examId, section, examples } = (await req.json()) as { examId: string; section?: string; examples?: string };
  const fmt = FORMATS.find((f) => f.id === examId);
  if (!fmt && !(examId === CUSTOM_ID && examples?.trim())) {
    return Response.json({ error: "Pick an exam, or paste example questions." }, { status: 400 });
  }
  const source = fmt
    ? `Format description:\n${fmt.spec}\nSection: ${section || fmt.sections[0]}`
    : `Example questions (describe their STRUCTURE only, not their content):\n<examples>\n${examples}\n</examples>`;
  const t0 = Date.now();
  const res = await client.messages.parse({
    model: CHAT_MODEL,
    max_tokens: 4000,
    output_config: { effort: "low", format: zodOutputFormat(Profile) },
    messages: [{ role: "user", content: `${source}\n\nSummarize this question format as a short profile a student can read in 10 seconds.` }],
  });
  if (!res.parsed_output) return Response.json({ error: "Couldn't read that format. Try a preset." }, { status: 500 });
  return Response.json({ profile: res.parsed_output, usage: usageOf(CHAT_MODEL, res.usage, Date.now() - t0) });
}

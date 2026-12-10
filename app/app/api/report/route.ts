import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, REPORT_MODEL, Turn, usageOf } from "../../../lib/claude";

const Report = z.object({
  score: z.number().describe("Mastery 0-100"),
  covered: z.array(z.object({ concept: z.string(), quote: z.string() })),
  missed: z.array(z.string()),
  misconceptions: z.array(z.object({ said: z.string(), correct: z.string() })),
  nextSteps: z.array(z.string()).describe("3 concrete study actions"),
});

export async function POST(req: Request) {
  const { topic, notes, messages } = (await req.json()) as {
    topic: string; notes: string; messages: Turn[];
  };
  const transcript = messages
    .map((m) => `${m.role === "user" ? "STUDENT" : "CLASSMATE"}: ${m.content}`)
    .join("\n");
  const t0 = Date.now();
  const res = await client.messages.parse({
    model: REPORT_MODEL,
    max_tokens: 16000,
    output_config: { effort: "medium", format: zodOutputFormat(Report) },
    system:
      "You are an expert teacher grading how well a student TAUGHT a topic. Judge only what the student said. Quote the student's exact words.",
    messages: [{
      role: "user",
      content: `Topic: ${topic}\n${notes ? `Course notes:\n${notes}\n` : ""}\nTranscript:\n${transcript}`,
    }],
  });
  if (!res.parsed_output) return Response.json({ error: "Could not grade" }, { status: 500 });
  return Response.json({ ...res.parsed_output, usage: usageOf(REPORT_MODEL, res.usage, Date.now() - t0) });
}

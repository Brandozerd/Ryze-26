import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, CHAT_MODEL, usageOf } from "../../../lib/claude";

const Grade = z.object({
  correct: z.boolean(),
  feedback: z.string().describe("1-2 warm sentences: what was right, what to fix. No lecture."),
});

export async function POST(req: Request) {
  const { prompt, answer, response } = await req.json();
  const t0 = Date.now();
  const res = await client.messages.parse({
    model: CHAT_MODEL,
    max_tokens: 2048,
    output_config: { effort: "low", format: zodOutputFormat(Grade) },
    messages: [{
      role: "user",
      content: `Question: ${prompt}\nModel answer: ${answer}\nStudent answer: ${response}\nIs the student essentially correct? Be fair about wording.`,
    }],
  });
  const g = res.parsed_output ?? { correct: false, feedback: "Couldn't grade that, try again." };
  return Response.json({ ...g, usage: usageOf(CHAT_MODEL, res.usage, Date.now() - t0) });
}

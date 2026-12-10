import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, CHAT_MODEL, REPORT_MODEL } from "../../../lib/claude";

const Lesson = z.object({
  title: z.string(),
  explanation: z.string().describe("Max 70 words. One idea only. Plain words, one concrete example."),
  svg: z.string().nullable().describe("Clean teaching drawing as a complete <svg> with viewBox, or null if drawings are off"),
  question: z.object({
    type: z.enum(["mcq", "short", "apply"]),
    prompt: z.string(),
    options: z.array(z.string()).nullable().describe("4 options for mcq, else null"),
    answer: z.string().describe("Correct option text, or model answer"),
    hint: z.string(),
  }),
});

export type LessonT = z.infer<typeof Lesson>;

export async function POST(req: Request) {
  const { topic, difficulty, drawings, covered, stats, struggled } = await req.json();
  const res = await client.messages.parse({
    // Drawings need a stronger model; text-only lessons stay on cheap Haiku.
    model: drawings ? REPORT_MODEL : CHAT_MODEL,
    max_tokens: 16000,
    output_config: { effort: "low", format: zodOutputFormat(Lesson) },
    system: `You are a micro-learning tutor. Each lesson teaches ONE small idea in under 70 words, then asks ONE check question.
Difficulty scale 1-5 (1 = absolute beginner, 5 = expert application). Even at high difficulty, keep wording crystal clear and short.
${drawings ? `Always include an SVG drawing: viewBox="0 0 400 260", white background, 2-4 soft colors, thick rounded strokes, short labels (font-size 14+, font-family sans-serif), arrows for flow. It must explain the idea visually, like a great teacher's whiteboard sketch. No scripts, no external images.` : "Set svg to null."}`,
    messages: [{
      role: "user",
      content: `Topic: ${topic}
Difficulty: ${difficulty}/5
Already covered: ${covered.join("; ") || "nothing yet"}
${struggled ? `The learner just got this wrong: "${struggled}". Re-teach it a simpler, different way before moving on.` : "Teach the next idea in a logical order."}
Learner accuracy by question type: ${JSON.stringify(stats)}. Prefer the type they're improving at, but sometimes pick their weakest type to stretch them.`,
    }],
  });
  if (!res.parsed_output) return Response.json({ error: "No lesson" }, { status: 500 });
  return Response.json(res.parsed_output);
}

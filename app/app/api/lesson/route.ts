import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { client, CHAT_MODEL, REPORT_MODEL, usageOf, safeSvg } from "../../../lib/claude";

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
  const { topic, notes, difficulty, drawings, covered, stats, struggled } = await req.json();
  const t0 = Date.now();
  const model = drawings ? REPORT_MODEL : CHAT_MODEL;
  const res = await client.messages.parse({
    // Drawings need a stronger model; text-only lessons stay on cheap Haiku.
    model,
    max_tokens: 16000,
    output_config: { effort: "low", format: zodOutputFormat(Lesson) },
    system: `You are a micro-learning tutor. Each lesson teaches ONE small idea in under 70 words, then asks ONE check question.
Difficulty scale 1-5 (1 = absolute beginner, 5 = expert application). Even at high difficulty, keep wording crystal clear and short.
${drawings ? `Always include an SVG drawing: viewBox="0 0 400 260", white background, 2-4 soft colors, thick rounded strokes, short labels (font-size 14+, font-family sans-serif), arrows for flow. It must explain the idea visually, like a great teacher's whiteboard sketch. No scripts, no external images.` : "Set svg to null."}`,
    messages: [{
      role: "user",
      content: `Topic: ${topic}
${notes ? `Student's class notes (teach from these, in this order):\n${notes}\n` : ""}Difficulty: ${difficulty}/5
Already covered: ${covered.join("; ") || "nothing yet"}
${struggled ? `The learner just got this wrong: "${struggled}". Re-teach it a simpler, different way before moving on.` : "Teach the next idea in a logical order."}
${steering(stats)}`,
    }],
  });
  if (!res.parsed_output) return Response.json({ error: "No lesson" }, { status: 500 });
  const lesson = res.parsed_output;
  return Response.json({ ...lesson, svg: safeSvg(lesson.svg), usage: usageOf(model, res.usage, Date.now() - t0) });
}

const MIN_ANSWERS = 3; // don't steer on noise
function steering(stats: Record<string, { right: number; total: number }>) {
  const known = Object.entries(stats).filter(([, v]) => v.total >= MIN_ANSWERS);
  if (known.length === 0) return "Not enough data on this learner yet: rotate evenly through mcq, short and apply.";
  const rates = known.map(([k, v]) => `${k}: ${Math.round((100 * v.right) / v.total)}% of ${v.total}`).join(", ");
  return `Learner accuracy by question type (all sessions): ${rates}. Mostly use types they do well on to keep confidence; about 1 in 3 questions use their weakest type to stretch them. Types with fewer than ${MIN_ANSWERS} answers: try them too.`;
}

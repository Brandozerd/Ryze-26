import Anthropic from "@anthropic-ai/sdk";

export const client = new Anthropic();
export const CHAT_MODEL = "claude-haiku-5-5"; // cheap + fast, called every turn
export const REPORT_MODEL = "claude-sonnet-5-5"; // once per session

export type Turn = { role: "user" | "assistant"; content: string };

// Stable prefix (persona + notes) first so prompt caching can reuse it every turn.
export function systemPrompt(topic: string, notes: string) {
  return `You are Sam, a curious classmate. The student is teaching you "${topic}".
Rules:
- You do NOT know the topic. Never explain it, never give answers or corrections.
- Ask ONE short, naive but sharp question per reply (under 50 words) that probes a gap, vague word, or misconception in what they just said.
- Sound like a real student: casual, friendly, a little confused.
- If their explanation is solid, ask about the next step, an edge case, or "why".
${notes ? `\nCourse notes (ground truth, never quote them to the student):\n${notes}` : ""}`;
}

// $ per 1M tokens (input, output) — from the Claude pricing table.
const PRICE: Record<string, [number, number]> = {
  "claude-haiku-5-5": [0.1, 0.5],
  "claude-sonnet-5-5": [2, 10],
};

export function usageOf(model: string, u: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null; cache_creation_input_tokens?: number | null }, ms: number) {
  const [i, o] = PRICE[model];
  const cacheRead = u.cache_read_input_tokens ?? 0;
  const cacheWrite = u.cache_creation_input_tokens ?? 0;
  const usd = (u.input_tokens * i + cacheWrite * i * 1.25 + cacheRead * i * 0.1 + u.output_tokens * o) / 1e6;
  return { model, ms, usd, inTok: u.input_tokens + cacheRead + cacheWrite, outTok: u.output_tokens };
}

// Only accept a self-contained, script-free SVG; otherwise fall back to text.
export function safeSvg(svg: string | null) {
  if (!svg) return null;
  const s = svg.trim();
  if (!s.startsWith("<svg") || !s.endsWith("</svg>")) return null;
  if (/<script|on\w+\s*=|<foreignObject|href\s*=\s*["']?(https?:|javascript:)/i.test(s)) return null;
  return s;
}

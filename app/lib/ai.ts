import type { Usage } from "./types";

const API = "https://api.anthropic.com/v1/messages";

// US dollars per million tokens.
const PRICE: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  "claude-sonnet-4-5": { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 },
  "claude-haiku-4-5": { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 },
};

export const MODELS = {
  generate: process.env.MODEL_GENERATE ?? "claude-sonnet-4-5",
  check: process.env.MODEL_CHECK ?? "claude-haiku-4-5",
};

export function hasKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

type Block = { type: string; text?: string };

export async function callClaude(options: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
  cache?: boolean;
}): Promise<{ text: string; usage: Usage }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("No ANTHROPIC_API_KEY is set.");

  const started = Date.now();
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: options.model,
      max_tokens: options.maxTokens ?? 2048,
      system: options.cache
        ? [{ type: "text", text: options.system, cache_control: { type: "ephemeral" } }]
        : options.system,
      messages: [{ role: "user", content: options.user }],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Claude returned ${res.status}: ${body.slice(0, 240)}`);
  }

  const data = (await res.json()) as {
    content?: Block[];
    usage?: {
      input_tokens?: number;
      output_tokens?: number;
      cache_read_input_tokens?: number;
      cache_creation_input_tokens?: number;
    };
  };

  const text = (data.content ?? [])
    .filter((block) => block.type === "text")
    .map((block) => block.text ?? "")
    .join("\n")
    .trim();

  const input = data.usage?.input_tokens ?? 0;
  const output = data.usage?.output_tokens ?? 0;
  const cacheRead = data.usage?.cache_read_input_tokens ?? 0;
  const cacheWrite = data.usage?.cache_creation_input_tokens ?? 0;
  const price = PRICE[options.model] ?? PRICE["claude-sonnet-4-5"];
  const costUsd =
    (input * price.input +
      output * price.output +
      cacheRead * price.cacheRead +
      cacheWrite * price.cacheWrite) /
    1_000_000;

  return {
    text,
    usage: {
      model: options.model,
      inputTokens: input,
      outputTokens: output,
      cachedInputTokens: cacheRead,
      costUsd,
      ms: Date.now() - started,
    },
  };
}

export function totalCost(usages: Usage[]): number {
  return usages.reduce((sum, usage) => sum + usage.costUsd, 0);
}

/** Reads JSON even when the model wraps it in prose or code fences. */
export function parseJson<T>(text: string): T {
  const cleaned = text.replace(/```(?:json)?/gi, "").trim();
  const objectStart = cleaned.indexOf("{");
  const objectEnd = cleaned.lastIndexOf("}");
  const arrayStart = cleaned.indexOf("[");
  const arrayEnd = cleaned.lastIndexOf("]");
  const useObject =
    objectStart !== -1 && objectEnd > objectStart && (arrayStart === -1 || objectStart < arrayStart);
  const slice = useObject
    ? cleaned.slice(objectStart, objectEnd + 1)
    : arrayStart !== -1 && arrayEnd > arrayStart
      ? cleaned.slice(arrayStart, arrayEnd + 1)
      : cleaned;
  return JSON.parse(slice) as T;
}

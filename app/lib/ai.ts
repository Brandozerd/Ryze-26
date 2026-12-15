import type { Usage } from "./types";

const API = "https://api.anthropic.com/v1/messages";

// Free providers with OpenAI-style APIs. Set AI_PROVIDER to "groq" or "nvidia" to use one;
// anything else (or nothing) uses Anthropic's Claude.
const OPEN_PROVIDERS = {
  groq: { label: "Groq", url: "https://api.groq.com/openai/v1/chat/completions", keyEnv: "GROQ_API_KEY", reasoningEffort: true },
  nvidia: { label: "NVIDIA", url: "https://integrate.api.nvidia.com/v1/chat/completions", keyEnv: "NVIDIA_API_KEY", reasoningEffort: false },
} as const;
type OpenProvider = keyof typeof OPEN_PROVIDERS;

const chosen = process.env.AI_PROVIDER;
export const PROVIDER: "anthropic" | OpenProvider =
  chosen === "groq" || chosen === "nvidia" ? chosen : "anthropic";
export const PROVIDER_LABEL = PROVIDER === "anthropic" ? "Anthropic\u2019s Claude" : `${OPEN_PROVIDERS[PROVIDER].label} (free AI mode)`;

// US dollars per million tokens.
const PRICE: Record<string, { input: number; output: number; cacheRead: number; cacheWrite: number }> = {
  "claude-sonnet-4-5": { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 },
  "claude-haiku-4-5": { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25 },
  "claude-sonnet-5-5": { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125 },
};

// Defaults per provider (override with MODEL_GENERATE / MODEL_CHECK). NVIDIA retired
// gpt-oss-120b on its free API in Sept 2026; these two were live and tested on Dec 15, 2026.
export const MODELS =
  PROVIDER === "nvidia"
    ? {
        generate: process.env.MODEL_GENERATE ?? "z-ai/glm-5.3-flash",
        check: process.env.MODEL_CHECK ?? "nvidia/nemotron-3.5-lightning-30b-a3b",
      }
    : PROVIDER === "groq"
    ? {
        generate: process.env.MODEL_GENERATE ?? "openai/gpt-oss-120b",
        check: process.env.MODEL_CHECK ?? "openai/gpt-oss-120b",
      }
    : {
        generate: process.env.MODEL_GENERATE ?? "claude-sonnet-4-5",
        check: process.env.MODEL_CHECK ?? "claude-haiku-4-5",
      };

export function hasKey(): boolean {
  return Boolean(
    PROVIDER === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env[OPEN_PROVIDERS[PROVIDER].keyEnv],
  );
}

type Block = { type: string; text?: string };

export async function callClaude(options: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
  cache?: boolean;
}): Promise<{ text: string; usage: Usage }> {
  if (PROVIDER !== "anthropic") return callOpenStyle(PROVIDER, options);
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

// Free tiers (Groq, NVIDIA) through their OpenAI-compatible endpoints. Cost is reported as 0.
async function callOpenStyle(provider: OpenProvider, options: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
}): Promise<{ text: string; usage: Usage }> {
  const cfg = OPEN_PROVIDERS[provider];
  const key = process.env[cfg.keyEnv];
  if (!key) throw new Error(`No ${cfg.keyEnv} is set.`);

  const started = Date.now();
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: options.model,
      // gpt-oss models spend tokens reasoning first, so give them extra room.
      max_completion_tokens: (options.maxTokens ?? 2048) * 4,
      // How hard gpt-oss thinks: "low" is fastest but wrote and checked questions badly in live
      // tests; "medium" is the default; set AI_REASONING=high for the most careful answers.
      ...(cfg.reasoningEffort && options.model.includes("gpt-oss")
        ? { reasoning_effort: process.env.AI_REASONING ?? "medium" }
        : {}),
      messages: [
        { role: "system", content: options.system },
        { role: "user", content: options.user },
      ],
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${cfg.label} returned ${res.status}: ${body.slice(0, 240)}`);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string | null } }[];
    usage?: { prompt_tokens?: number; completion_tokens?: number };
  };

  return {
    text: (data.choices?.[0]?.message?.content ?? "").trim(),
    usage: {
      model: options.model,
      inputTokens: data.usage?.prompt_tokens ?? 0,
      outputTokens: data.usage?.completion_tokens ?? 0,
      cachedInputTokens: 0,
      costUsd: 0,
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

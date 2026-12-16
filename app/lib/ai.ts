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
function modelsFor(provider: "anthropic" | OpenProvider, useOverrides: boolean) {
  const defaults =
    provider === "nvidia"
      ? { generate: "z-ai/glm-5.3-flash", check: "nvidia/nemotron-3.5-lightning-30b-a3b" }
      : provider === "groq"
      ? { generate: "openai/gpt-oss-120b", check: "openai/gpt-oss-120b" }
      : { generate: "claude-sonnet-4-5", check: "claude-haiku-4-5" };
  if (!useOverrides) return defaults;
  return {
    generate: process.env.MODEL_GENERATE ?? defaults.generate,
    check: process.env.MODEL_CHECK ?? defaults.check,
  };
}
export const MODELS = modelsFor(PROVIDER, true);

function keyFor(provider: "anthropic" | OpenProvider) {
  return provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env[OPEN_PROVIDERS[provider].keyEnv];
}

// If a free provider is rate-limited or down, retry the call on a backup: Claude when its key is
// set (fastest), else the other free provider. Lets several people use the free mode at once.
const BACKUP: "anthropic" | OpenProvider | null =
  PROVIDER === "anthropic"
    ? null
    : keyFor("anthropic")
    ? "anthropic"
    : PROVIDER === "groq" && keyFor("nvidia")
    ? "nvidia"
    : PROVIDER === "nvidia" && keyFor("groq")
    ? "groq"
    : null;

// A stalled provider must not hang the request: give up after this long so the backup provider
// or the built-in sample set takes over.
const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 40000);

export function hasKey(): boolean {
  return Boolean(keyFor(PROVIDER));
}

type Block = { type: string; text?: string };

type CallOptions = {
  model: string;
  /** Which job this is, so a backup provider picks its matching model. */
  role?: "generate" | "check";
  system: string;
  user: string;
  maxTokens?: number;
  cache?: boolean;
};

export async function callClaude(options: CallOptions): Promise<{ text: string; usage: Usage }> {
  if (PROVIDER === "anthropic") return callAnthropic(options);
  try {
    return await callOpenStyle(PROVIDER, options, BACKUP ? 1 : 2);
  } catch (caught) {
    if (!BACKUP) throw caught;
    console.warn(`${OPEN_PROVIDERS[PROVIDER].label} failed, using backup ${BACKUP}:`, caught);
    const backupOptions = { ...options, model: modelsFor(BACKUP, false)[options.role ?? "generate"] };
    return BACKUP === "anthropic" ? callAnthropic(backupOptions) : callOpenStyle(BACKUP, backupOptions, 2);
  }
}

async function callAnthropic(options: CallOptions): Promise<{ text: string; usage: Usage }> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error("No ANTHROPIC_API_KEY is set.");

  const started = Date.now();
  const res = await fetch(API, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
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
async function callOpenStyle(
  provider: OpenProvider,
  options: CallOptions,
  maxRetries: number,
): Promise<{ text: string; usage: Usage }> {
  const cfg = OPEN_PROVIDERS[provider];
  const key = process.env[cfg.keyEnv];
  if (!key) throw new Error(`No ${cfg.keyEnv} is set.`);

  const started = Date.now();
  const send = () => fetch(cfg.url, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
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

  // Free tiers rate-limit hard (Groq: about 8,000 tokens a minute). On 429, wait as long as the
  // provider asks (capped) and try again (fewer times when a backup can take over).
  let res = await send();
  for (let attempt = 0; res.status === 429 && attempt < maxRetries; attempt += 1) {
    const hint = (await res.text()).match(/try again in ([0-9.]+)\s*(ms|s)/i);
    const waitMs = hint ? Number(hint[1]) * (hint[2].toLowerCase() === "ms" ? 1 : 1000) : 5000;
    await new Promise((resolve) => setTimeout(resolve, Math.min(waitMs + 400, 15000)));
    res = await send();
  }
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

// Models write LaTeX (\\frac, \\theta, \\(...\\)) inside JSON strings with single backslashes.
// JSON reads "\\f", "\\t", "\\n", "\\b", "\\r" as control characters and rejects "\\(", so
// those backslashes are doubled before parsing: always for characters JSON can't escape, and
// for \\b \\f \\n \\r \\t only when they start a known LaTeX command.
const LATEX_WORD =
  /^(?:frac|dfrac|tfrac|text|textbf|times|theta|tan|tau|to|top|triangle|nabla|neq|ne|nu|neg|not|beta|bar|binom|boxed|bigl|bigr|big|rho|right|rangle|rm|rfloor|rceil|forall|phi)(?![a-z])/;
function escapeLatex(json: string): string {
  let out = "";
  for (let i = 0; i < json.length; i += 1) {
    const ch = json[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = json[i + 1] ?? "";
    const unicode = next === "u" && /^u[0-9a-fA-F]{4}/.test(json.slice(i + 1));
    if (next === "\\" || next === '"' || next === "/" || unicode) {
      out += ch + next; // already a valid escape: keep the pair as is
      i += 1;
    } else if ("bfnrt".includes(next) && next !== "" && !LATEX_WORD.test(json.slice(i + 1))) {
      out += ch + next; // a real \\n, \\t, ... control escape
      i += 1;
    } else {
      out += "\\\\"; // a LaTeX backslash: double it so JSON keeps it
    }
  }
  return out;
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
  return JSON.parse(escapeLatex(slice)) as T;
}

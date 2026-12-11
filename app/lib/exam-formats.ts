export type Skill = { name: string; description: string };
export type TrapType = { name: string; description: string };

export type FormatProfile = {
  name: string;
  source: "preset" | "custom" | "fallback";
  summary: string;
  stemPattern: string;
  optionsPerQuestion: number;
  secondsPerQuestion: number;
  skills: Skill[];
  traps: TrapType[];
  notes: string[];
};

export const PRESETS: FormatProfile[] = [
  {
    name: "SAT",
    source: "preset",
    summary:
      "Digital SAT style: short passages, algebra and data questions, four choices.",
    stemPattern:
      'Short stems such as "Which choice completes the text with the most logical transition?" or "If 3x + 7 = 22, what is the value of x?"',
    optionsPerQuestion: 4,
    secondsPerQuestion: 71,
    skills: [
      { name: "Algebra", description: "Linear equations, systems, functions" },
      { name: "Advanced Math", description: "Quadratics, exponents, nonlinear models" },
      { name: "Problem Solving & Data", description: "Ratios, percent, tables and graphs" },
      { name: "Reading & Writing", description: "Evidence, grammar, transitions" },
    ],
    traps: [
      {
        name: "Right answer, wrong question",
        description: "Correct arithmetic, but it answers a different quantity than the one asked.",
      },
      {
        name: "One-step illusion",
        description: "Looks like a one-step problem, but a second step changes the value.",
      },
      {
        name: "Off by one",
        description: "An off-by-one or boundary error in a count, range or sign.",
      },
      {
        name: "Extreme language",
        description: "Choices with all, always, never or only that overstate the text or data.",
      },
      {
        name: "Plausible pair swap",
        description: "Swaps two numbers, subjects or causes that appear together.",
      },
      {
        name: "Transition slip",
        description: "A transition that fits the grammar but reverses the logic.",
      },
    ],
    notes: [
      "One question per stem. No penalty for a wrong answer.",
      "Reading passages are two to four sentences.",
    ],
  },
  {
    name: "ACT",
    source: "preset",
    summary:
      "ACT style: longer passages, science reasoning from data, mostly four choices.",
    stemPattern:
      'Stems such as "Based on the passage, which statement is best supported?" or "Which of the following is NOT true according to the data?"',
    optionsPerQuestion: 4,
    secondsPerQuestion: 50,
    skills: [
      { name: "English", description: "Usage, punctuation, rhetoric" },
      { name: "Math", description: "Pre-algebra through trigonometry" },
      { name: "Reading", description: "Main idea, detail, inference" },
      { name: "Science", description: "Data, experiments, competing hypotheses" },
    ],
    traps: [
      {
        name: "NOT question slip",
        description: "The stem asks which choice is NOT true, and the student picks the first true one.",
      },
      {
        name: "True but unsupported",
        description: "A true fact that the passage or data does not support.",
      },
      {
        name: "Reversed relationship",
        description: "Flips cause and effect, or reads an increase where the data fall.",
      },
      {
        name: "Detail from elsewhere",
        description: "A detail from the passage that does not answer this stem.",
      },
      {
        name: "Extreme language",
        description: "Choices with all, always, never or only that overstate the evidence.",
      },
    ],
    notes: [
      "ACT math has five choices. All other ACT sections use four.",
      "Science questions quote a short table or experiment.",
    ],
  },
  {
    name: "MCAT",
    source: "preset",
    summary:
      "MCAT style: science passages, four choices, reasoning over recall.",
    stemPattern:
      'Stems such as "Which of the following best explains the result in Figure 1?" or "Based on the passage, the enzyme most likely..."',
    optionsPerQuestion: 4,
    secondsPerQuestion: 95,
    skills: [
      { name: "Biochemistry", description: "Enzymes, metabolism, amino acids" },
      { name: "Biology", description: "Cells, genetics, physiology" },
      { name: "General Chemistry", description: "Acids, bases, equilibrium, thermodynamics" },
      { name: "Physics", description: "Mechanics, fluids, circuits, optics" },
      { name: "Psychology & Sociology", description: "Behavior, research methods, society" },
    ],
    traps: [
      {
        name: "True but irrelevant",
        description: "A correct fact that does not answer the question.",
      },
      {
        name: "Correlation as cause",
        description: "Treats a correlation in the data as a causal mechanism.",
      },
      {
        name: "Units or scale error",
        description: "Right number, wrong unit or order of magnitude.",
      },
      {
        name: "Passage-ignoring mechanism",
        description: "A textbook mechanism that the passage rules out.",
      },
      {
        name: "Extreme language",
        description: "Choices that turn a tendency into a rule.",
      },
    ],
    notes: [
      "Each question attaches to a short experimental passage.",
      "Reasoning matters more than memorized facts.",
    ],
  },
  {
    name: "Classroom quiz",
    source: "preset",
    summary:
      "A teacher's quiz: short stems, key terms and chapter facts, four choices.",
    stemPattern:
      'Stems such as "Which term means ...?", "What is the main cause of ...?" or "Which example best shows ...?"',
    optionsPerQuestion: 4,
    secondsPerQuestion: 45,
    skills: [
      { name: "Key terms", description: "Vocabulary from the unit" },
      { name: "Definitions", description: "What a term means and when it applies" },
      { name: "Cause and effect", description: "Why something happens" },
      { name: "Application", description: "Apply a concept to a new example" },
    ],
    traps: [
      {
        name: "Term swap",
        description: "Two terms that sound alike, one from this chapter and one from the last.",
      },
      {
        name: "Definition swap",
        description: "The right word with the wrong definition.",
      },
      {
        name: "Chapter drift",
        description: "True for a different chapter in the same unit.",
      },
      {
        name: "Looks-right keyword",
        description: "Repeats a word from the stem but does not answer it.",
      },
    ],
    notes: [
      "One or two sentences per stem. No reading passages.",
      "Every wrong choice is a mistake a student in this class would make.",
    ],
  },
];

const HINTS: Record<string, string[]> = {
  SAT: ["sat", "algebra", "quadratic", "function", "grammar", "transition", "evidence", "reading", "passage"],
  ACT: ["act", "english", "science reasoning", "experiment", "hypothesis", "graph", "table", "rhetoric"],
  MCAT: ["mcat", "cell", "enzyme", "biochem", "physiolog", "physics", "psych", "sociolog", "protein", "reaction"],
  "Classroom quiz": ["define", "definition", "chapter", "unit", "vocabulary", "term", "class", "lesson", "notes", "quiz"],
};

export function nearestPreset(text: string): FormatProfile {
  const lower = (text || "").toLowerCase();
  let best = PRESETS[0];
  let bestScore = 0;
  for (const preset of PRESETS) {
    const score = (HINTS[preset.name] ?? []).reduce(
      (total, word) => total + (lower.includes(word) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      best = preset;
      bestScore = score;
    }
  }
  return {
    ...best,
    source: "fallback",
    summary: `Nearest preset: ${best.name}. ${best.summary}`,
    notes: [
      ...best.notes,
      "We could not read your pasted format, so this is the closest preset. Edit the profile below.",
    ],
  };
}

export function emptyProfile(): FormatProfile {
  return {
    name: "My format",
    source: "custom",
    summary: "A format profile you describe by hand.",
    stemPattern: "",
    optionsPerQuestion: 4,
    secondsPerQuestion: 60,
    skills: [{ name: "Main idea", description: "What the question really asks" }],
    traps: [
      {
        name: "Looks-right keyword",
        description: "Repeats a word from the stem but does not answer it.",
      },
    ],
    notes: [],
  };
}

function cleanList<T extends { name: string; description?: string }>(
  value: unknown,
  fallback: T[],
  limit: number,
): T[] {
  if (!Array.isArray(value)) return fallback;
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const name = typeof record.name === "string" ? record.name.trim().slice(0, 80) : "";
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({
      name,
      description:
        typeof record.description === "string" ? record.description.trim().slice(0, 200) : "",
    } as T);
    if (out.length >= limit) break;
  }
  return out.length ? out : fallback;
}

export function sanitizeProfile(input: unknown): FormatProfile {
  const base = PRESETS[0];
  if (!input || typeof input !== "object") return base;
  const raw = input as Record<string, unknown>;
  const source =
    raw.source === "preset" || raw.source === "custom" || raw.source === "fallback"
      ? raw.source
      : "custom";
  const notes = Array.isArray(raw.notes)
    ? raw.notes.filter((n): n is string => typeof n === "string").map((n) => n.slice(0, 160)).slice(0, 6)
    : [];
  return {
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.trim().slice(0, 60) : base.name,
    source,
    summary: typeof raw.summary === "string" ? raw.summary.trim().slice(0, 300) : base.summary,
    stemPattern: typeof raw.stemPattern === "string" ? raw.stemPattern.trim().slice(0, 400) : "",
    optionsPerQuestion: Math.min(
      5,
      Math.max(2, Math.round(Number(raw.optionsPerQuestion) || 4)),
    ),
    secondsPerQuestion: Math.min(
      240,
      Math.max(20, Math.round(Number(raw.secondsPerQuestion) || 60)),
    ),
    skills: cleanList<Skill>(raw.skills, base.skills, 6),
    traps: cleanList<TrapType>(raw.traps, base.traps, 6),
    notes,
  };
}

export function profileForPrompt(profile: FormatProfile): string {
  return JSON.stringify(
    {
      name: profile.name,
      summary: profile.summary,
      stemPattern: profile.stemPattern,
      optionsPerQuestion: profile.optionsPerQuestion,
      skills: profile.skills.map((s) => `${s.name}: ${s.description}`),
      traps: profile.traps.map((t) => `${t.name}: ${t.description}`),
      notes: profile.notes,
    },
    null,
    2,
  );
}

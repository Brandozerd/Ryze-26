export type IconKind = "reading" | "math" | "science" | "quiz" | "study";

const INK = "var(--ink-primary)";
const PAPER = "var(--bg-surface-elevated)";
const HONEY = "var(--honey-soft)";
const PINK = "var(--toy-pink)";
const BLUE = "var(--toy-blue)";
const MINT = "var(--toy-mint)";

const CARD_TONES = [
  "var(--toy-pink)",
  "var(--toy-blue)",
  "var(--toy-lilac)",
  "var(--toy-mint)",
];

const FLASK = "M70 22h20v14l18 46q6 14-8 14H60q-14 0-8-14l18-46V22z";

export const ICON_LABELS: Record<IconKind, string> = {
  reading: "An open book on a stack of books",
  math: "A calculator on a stack of books",
  science: "A science flask on a stack of books",
  quiz: "Glasses and a check mark on a stack of books",
  study: "A stack of books, glasses and a calculator",
};

export function iconForName(name: string): IconKind {
  if (name === "ACT") return "math";
  if (name === "MCAT") return "science";
  if (name === "Classroom quiz") return "quiz";
  return "reading";
}

function Books() {
  return (
    <g transform="rotate(-2 80 82)">
      <rect x="34" y="86" width="92" height="14" rx="4" fill={BLUE} stroke={INK} strokeWidth="2.5" />
      <path d="M44 86v14M118 86v14" stroke={INK} strokeWidth="2" opacity="0.35" />
      <rect x="40" y="73" width="82" height="14" rx="4" fill={PINK} stroke={INK} strokeWidth="2.5" />
      <path d="M50 73v14M112 73v14" stroke={INK} strokeWidth="2" opacity="0.35" />
      <rect x="46" y="60" width="72" height="14" rx="4" fill={PAPER} stroke={INK} strokeWidth="2.5" />
      <path d="M56 60v14M108 60v14" stroke={INK} strokeWidth="2" opacity="0.35" />
    </g>
  );
}

function Glasses({ y = 44 }: { y?: number }) {
  return (
    <g transform={`rotate(3 78 ${y + 12})`}>
      <rect
        x="42"
        y={y}
        width="28"
        height="22"
        rx="8"
        fill={BLUE}
        fillOpacity="0.6"
        stroke={INK}
        strokeWidth="2.8"
      />
      <rect
        x="80"
        y={y}
        width="28"
        height="22"
        rx="8"
        fill={BLUE}
        fillOpacity="0.6"
        stroke={INK}
        strokeWidth="2.8"
      />
      <path d={`M70 ${y + 10}h10`} stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
      <path
        d={`M42 ${y + 8}l-10-4M108 ${y + 8}l10-4`}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </g>
  );
}

function Calculator({ x = 88, y = 24, rotate = 5 }: { x?: number; y?: number; rotate?: number }) {
  return (
    <g transform={`rotate(${rotate} ${x + 24} ${y + 32})`}>
      <rect x={x} y={y} width="48" height="64" rx="9" fill={PAPER} stroke={INK} strokeWidth="2.5" />
      <rect
        x={x + 7}
        y={y + 8}
        width="34"
        height="13"
        rx="4"
        fill={MINT}
        stroke={INK}
        strokeWidth="2"
      />
      <circle cx={x + 13} cy={y + 32} r="3.4" fill={HONEY} stroke={INK} strokeWidth="1.6" />
      <circle cx={x + 25} cy={y + 32} r="3.4" fill={PINK} stroke={INK} strokeWidth="1.6" />
      <circle cx={x + 13} cy={y + 43} r="3.4" fill={PAPER} stroke={INK} strokeWidth="1.6" />
      <circle cx={x + 25} cy={y + 43} r="3.4" fill={PAPER} stroke={INK} strokeWidth="1.6" />
    </g>
  );
}

function ReadingIcon() {
  return (
    <>
      <Books />
      <g transform="rotate(-2 72 58)">
        <path
          d="M30 48Q50 40 72 48v28Q50 76 30 76z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M72 48q22-8 42 0v28q-20-8-42 0z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M72 48v28" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M40 58h22M40 66h16M84 58h22M84 66h16"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.4"
        />
      </g>
    </>
  );
}

function MathIcon() {
  return (
    <>
      <Books />
      <path d="M24 42h16M32 34v16" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <Calculator />
    </>
  );
}

function ScienceIcon() {
  return (
    <>
      <Books />
      <path d={FLASK} fill={PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M57 76q9-5 18-2t18 0l4 9q2 7-7 7H59q-9 0-7-7z" fill={MINT} />
      <path
        d="M57 76q9-5 18-2t18 0"
        stroke={INK}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <path d={FLASK} fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="72" cy="86" r="2.6" fill={PAPER} stroke={INK} strokeWidth="1.6" />
      <circle cx="86" cy="89" r="2.2" fill={PAPER} stroke={INK} strokeWidth="1.6" />
      <rect x="66" y="14" width="28" height="9" rx="4" fill={HONEY} stroke={INK} strokeWidth="2" />
    </>
  );
}

function QuizIcon() {
  return (
    <>
      <Books />
      <Glasses />
      <circle cx="126" cy="30" r="10" fill={MINT} stroke={INK} strokeWidth="2.2" />
      <path
        d="M121 30l3 3 6-6"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  );
}

function StudyIconArt() {
  return (
    <>
      <Books />
      <Glasses y={42} />
      <Calculator x={116} y={22} rotate={6} />
    </>
  );
}

export function StudyIcon({
  kind = "study",
  tone = 0,
  className = "",
  label,
}: {
  kind?: IconKind;
  tone?: number;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 160 120"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
    >
      <rect
        x="2.5"
        y="2.5"
        width="155"
        height="115"
        rx="20"
        fill={CARD_TONES[tone % CARD_TONES.length]}
        stroke={INK}
        strokeWidth="2.5"
      />
      <ellipse className="study-icon-floor" cx="80" cy="102" rx="44" ry="5.5" />
      <g className="study-icon-art">
        {kind === "reading" ? <ReadingIcon /> : null}
        {kind === "math" ? <MathIcon /> : null}
        {kind === "science" ? <ScienceIcon /> : null}
        {kind === "quiz" ? <QuizIcon /> : null}
        {kind === "study" ? <StudyIconArt /> : null}
      </g>
    </svg>
  );
}

import { formatClock } from "@/lib/format";
import { Btn, Panel } from "./ui";

export const STUDY_METHODS = [
  {
    id: "sprint",
    name: "Quick sprint",
    minutes: 10,
    note: "A short block for a fast review.",
  },
  {
    id: "pomodoro",
    name: "Pomodoro",
    minutes: 25,
    note: "One classic focus block.",
  },
  {
    id: "deep",
    name: "Deep focus",
    minutes: 50,
    note: "A long block for hard material.",
  },
] as const;

export type StudyMethod = (typeof STUDY_METHODS)[number];

export function StudyTimer({
  method,
  left,
  running,
  error,
  profileName,
  count,
  onToggle,
  onReset,
  onQuiz,
}: {
  method: StudyMethod;
  left: number;
  running: boolean;
  error: string | null;
  profileName: string;
  count: number;
  onToggle: () => void;
  onReset: () => void;
  onQuiz: () => void;
}) {
  const total = method.minutes * 60;
  const done = total > 0 ? Math.min(100, Math.round(((total - left) / total) * 100)) : 0;

  return (
    <div className="load-in mx-auto max-w-2xl">
      <Panel innerClassName="p-5 text-center sm:p-8">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="pill pill-honey">{method.name}</span>
          <span className="pill pill-soft">Study timer</span>
        </div>
        <p
          className="nums mt-4 font-display text-[clamp(4rem,18vw,7rem)] font-bold leading-none"
          role="timer"
          aria-label={`${formatClock(left)} left`}
        >
          {formatClock(left)}
        </p>
        <div className="track mx-auto mt-4 max-w-sm">
          <div className="fill" style={{ width: `${done}%` }} />
        </div>
        <p className="mt-3 text-sm font-semibold text-muted">
          {running ? "Focus now. The quiz starts when the timer ends." : "Timer paused."}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Btn variant="secondary" onClick={onToggle}>
            {running ? "Pause" : "Resume"}
          </Btn>
          <Btn variant="secondary" onClick={onReset}>
            Reset
          </Btn>
          <Btn onClick={onQuiz} trailing="→">
            End and take quiz
          </Btn>
        </div>
        {error ? (
          <div className="pop mt-4 rounded-[14px] border-2 border-warn bg-warn-soft px-3.5 py-2.5 text-xs font-semibold text-warn">
            <p>{error}</p>
            <Btn variant="secondary" className="mt-2" onClick={onQuiz}>
              Try the quiz again
            </Btn>
          </div>
        ) : null}
        <p className="mt-4 text-[11px] font-semibold text-muted">
          Your quiz will have {count} questions on {profileName}. It uses your topics when possible.
        </p>
      </Panel>
    </div>
  );
}

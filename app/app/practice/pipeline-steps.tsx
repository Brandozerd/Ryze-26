"use client";
export type Progress = { stage: "writing" | "checking" | "refill"; count?: number; generated?: number; missing?: number } | null;

type State = "done" | "active" | "waiting";

// Shows the real steps the server reports while it writes and checks questions.
// The blind solve and the ambiguity check run at the same time, so they light up together.
export function PipelineSteps({ progress, quiz }: { progress: Progress; quiz: boolean }) {
  const refill = progress?.stage === "refill";
  const checking = progress?.stage === "checking" || refill;
  const steps: { label: string; detail?: string; state: State }[] = [
    {
      label: refill
        ? `Replacing ${progress?.missing ?? ""} that failed the check`
        : checking
          ? `Wrote ${progress?.generated ?? ""} questions`
          : `Writing ${quiz ? "your quiz" : "the questions"}`,
      state: refill ? "active" : checking ? "done" : "active",
    },
    {
      label: "Solving each one blind",
      detail: "A second AI answers without seeing the key.",
      state: checking ? "active" : "waiting",
    },
    {
      label: "Looking for a second right answer",
      detail: "Anything that fails either check is thrown out.",
      state: checking ? "active" : "waiting",
    },
  ];

  return (
    <div role="status" aria-live="polite" className="px-4 py-3.5">
      <ol className="space-y-2.5">
        {steps.map((step) => (
          <li key={step.label} className="flex items-start gap-3">
            <StepIcon state={step.state} />
            <div className={step.state === "waiting" ? "text-muted" : undefined}>
              <p className="text-sm font-bold leading-[1.4]">{step.label}</p>
              {step.detail ? <p className="text-xs leading-[1.5] text-muted">{step.detail}</p> : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function StepIcon({ state }: { state: State }) {
  if (state === "done") {
    return (
      <svg aria-label="Done" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0 text-ok" fill="none">
        <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M6.2 10.3l2.5 2.5 5.1-5.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (state === "active") {
    return (
      <svg aria-label="In progress" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0 motion-safe:animate-spin" fill="none">
        <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.8" />
        <path d="M10 1.5a8.5 8.5 0 018.5 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg aria-label="Waiting" viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0 text-muted" fill="none">
      <circle cx="10" cy="10" r="8.5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.8" strokeDasharray="2.5 3" />
    </svg>
  );
}

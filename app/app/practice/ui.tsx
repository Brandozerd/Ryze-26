"use client";

import type { ReactNode } from "react";
import { MathText } from "./math-text";
import type { QualityStats, Question, RemovedQuestion } from "@/lib/types";
import { formatUsd } from "@/lib/format";

export function Panel({
  children,
  className = "",
  innerClassName = "",
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return <div className={`panel ${innerClassName} ${className}`}>{children}</div>;
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  disabled,
  className = "",
  type = "button",
  trailing,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
  trailing?: ReactNode;
}) {
  const variants = {
    primary: "btn-primary",
    secondary: "",
    ghost: "btn-ghost",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`btn ${variants[variant]} ${className}`}
    >
      {children}
      {trailing ? (
        <span className="btn-arrow" aria-hidden="true">
          {trailing}
        </span>
      ) : null}
    </button>
  );
}

export function Chip({
  children,
  onRemove,
  tone = "neutral",
  title,
}: {
  children: ReactNode;
  onRemove?: () => void;
  tone?: "neutral" | "accent" | "warn";
  title?: string;
}) {
  const tones = {
    neutral: "pill-soft",
    accent: "pill-honey",
    warn: "",
  };
  return (
    <span
      title={title}
      className={`pill ${tones[tone]} ${tone === "warn" ? "!border-warn !bg-warn-soft !text-warn" : ""}`}
    >
      {children}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove"
          className="ml-0.5 text-[0.9rem] leading-none text-muted transition-colors hover:text-ink"
        >
          ×
        </button>
      ) : null}
    </span>
  );
}

export function CheckBadge({ checked }: { checked: boolean }) {
  return (
    <span
      className={`pill ${checked ? "!border-ok !bg-ok-soft !text-ok" : "!border-warn !bg-warn-soft !text-warn"}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {checked ? "Checked" : "Unchecked"}
    </span>
  );
}

export function QualityLine({
  stats,
  checked,
  costUsd,
  ms,
  models,
  offline,
  removed,
  pending,
}: {
  stats: QualityStats;
  checked: boolean;
  costUsd: number;
  ms: number;
  models: string[];
  offline: boolean;
  removed?: RemovedQuestion[];
  pending?: boolean;
}) {
  return (
    <Panel innerClassName="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5">
      {offline ? (
        <p className="flex items-center gap-2 text-xs font-semibold text-muted">
          <span>Sample set</span>
          <span className="h-1 w-1 rounded-full bg-current" />
          <span>live check off</span>
        </p>
      ) : (
        <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-muted">
          <span>Wrote {stats.generated}</span>
          <span className="h-1 w-1 rounded-full bg-current" />
          <span>kept {stats.passed}</span>
          {stats.thrownOut > 0 ? (
            <>
              <span className="h-1 w-1 rounded-full bg-current" />
              <span className="text-warn">removed {stats.thrownOut}</span>
            </>
          ) : null}
          {pending ? (
            <>
              <span className="h-1 w-1 rounded-full bg-current" />
              <span>checking the rest…</span>
            </>
          ) : null}
        </p>
      )}
      <div className="flex items-center gap-2.5 text-[11px] font-semibold text-muted">
        {offline ? null : (
          <>
            <span className="nums">
              {models.length} model{models.length === 1 ? "" : "s"}
            </span>
            <span className="nums">{formatUsd(costUsd)}</span>
            <span className="nums">{(ms / 1000).toFixed(1)}s</span>
          </>
        )}
        <CheckBadge checked={checked} />
      </div>
      {checked && !offline ? (
        <p className="basis-full text-[11px] leading-[1.6] text-muted">
          Checked means a second AI solved it blind and looked for a second right answer. Not perfect: in our
          test, 18 of 21 checked questions were fully right. Report anything that looks off.
        </p>
      ) : null}
      {removed?.length ? (
        <details className="basis-full rounded-[12px] border-[1.5px] border-warn/40 bg-warn-soft/60 px-3 py-2 text-xs">
          <summary className="cursor-pointer font-bold text-warn">
            Why {removed.length === 1 ? "1 question was" : `${removed.length} questions were`} removed
          </summary>
          <ul className="mt-2 space-y-2.5">
            {removed.map((item, index) => (
              <li key={index} className="leading-[1.55]">
                <span className="line-clamp-2 font-semibold text-ink">
                  <MathText text={item.stem} />
                </span>
                <span className="mt-0.5 block text-warn">{item.reason}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </Panel>
  );
}

export function QuestionCard({
  question,
  index,
  total,
  selected,
  revealed,
  onSelect,
  onReport,
  reported,
  meta,
}: {
  question: Question;
  index: number;
  total: number;
  selected?: number;
  revealed: boolean;
  onSelect?: (choice: number) => void;
  onReport?: () => void;
  reported?: boolean;
  meta?: ReactNode;
}) {
  return (
    <Panel innerClassName="p-5 sm:p-8">
      <article>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="q-num">{String(index + 1).padStart(2, "0")}</span>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">
                Question {index + 1} of {total}
              </p>
              <p className="mt-0.5 text-sm font-bold">{question.skill}</p>
            </div>
          </div>
          {meta ? <div className="flex items-center gap-2">{meta}</div> : null}
        </header>

        <div className="my-5 h-[2px] bg-ink/15" />

        {question.passage ? (
          <blockquote className="soft-box px-4 py-3 text-[0.95rem] leading-[1.7]">
            <MathText text={question.passage} />
          </blockquote>
        ) : null}

        <p className="mt-5 text-[1.12rem] font-bold leading-[1.6] sm:text-[1.18rem]">
          <MathText text={question.stem} />
        </p>

        <ul className="mt-5 space-y-2.5">
          {question.options.map((option, choice) => {
            const isSelected = selected === choice;
            const isKey = revealed && choice === question.answerIndex;
            const isWrongPick = revealed && isSelected && choice !== question.answerIndex;
            const state = isKey ? "key" : isWrongPick ? "wrong" : isSelected ? "picked" : "idle";
            return (
              <li key={choice}>
                <button
                  type="button"
                  onClick={() => onSelect?.(choice)}
                  disabled={revealed || !onSelect}
                  data-state={state}
                  aria-pressed={isSelected}
                  className="choice"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface text-[11px] font-extrabold text-muted">
                    {String.fromCharCode(65 + choice)}
                  </span>
                  <span className="flex-1"><MathText text={option} /></span>
                  {isKey ? (
                    <span className="shrink-0 text-[10px] font-extrabold text-ok">key</span>
                  ) : null}
                  {isWrongPick ? (
                    <span className="shrink-0 text-[10px] font-extrabold text-warn">your pick</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>

        {revealed ? (
          <div className="pop mt-4 space-y-3">
            <p className="soft-box px-4 py-3 text-[0.9rem] leading-[1.7]">
              <MathText text={question.explanation} />
            </p>
            {selected !== question.answerIndex ? (
              <p className="flex flex-wrap items-center gap-2 text-[0.85rem] leading-[1.6] text-muted">
                <Chip tone="warn">{question.trap}</Chip>
                <span><MathText text={question.trapNote} /></span>
              </p>
            ) : null}
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold text-muted">{question.trap}</span>
              {onReport ? (
                reported ? (
                  <span className="text-[11px] font-semibold text-muted">Reported</span>
                ) : (
                  <button
                    type="button"
                    onClick={onReport}
                    className="text-[11px] font-bold text-muted underline decoration-current/30 underline-offset-4 transition-colors hover:text-ink"
                  >
                    Report a problem
                  </button>
                )
              ) : null}
            </div>
          </div>
        ) : null}
      </article>
    </Panel>
  );
}

const SKILL_COLORS = ["#f5b841", "#ee96a8", "#a8d8ea", "#d3c4eb", "#bde3ce"];

// The coach: picks the weakest skill and the trap missed most, from this test's own answers.
// No AI call, so it is instant and cannot make things up.
function focusNext(
  questions: Question[],
  answers: Record<string, number>,
  bySkill: Map<string, { right: number; total: number }>,
): { headline: string; detail?: string; skill?: string } | null {
  if (!questions.length) return null;
  const missed = questions.filter((q) => answers[q.id] !== q.answerIndex);
  if (!missed.length) {
    return {
      headline: "No misses. You are ready for harder questions.",
      detail: "Turn the difficulty up a step and practice again.",
    };
  }
  let weakest: { skill: string; right: number; total: number } | null = null;
  for (const [skill, row] of bySkill) {
    if (row.right === row.total) continue;
    const worse =
      !weakest ||
      row.right / row.total < weakest.right / weakest.total ||
      (row.right / row.total === weakest.right / weakest.total && row.total > weakest.total);
    if (worse) weakest = { skill, ...row };
  }
  const trapCounts = new Map<string, number>();
  for (const q of missed) if (q.trap) trapCounts.set(q.trap, (trapCounts.get(q.trap) ?? 0) + 1);
  const [trap, trapCount] = [...trapCounts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [];
  const example = missed.find((q) => q.trap === trap);
  const trapNote = example?.trapNote ? `On question ${questions.indexOf(example) + 1}: ${example.trapNote}` : "";
  return {
    headline: weakest
      ? `Your weakest area is ${weakest.skill} (${weakest.right} of ${weakest.total} right).`
      : "Review the questions you missed below.",
    detail:
      trap && trapCount
        ? `${trapCount > 1 ? `You fell for “${trap}” ${trapCount} times.` : `Watch for “${trap}”.`}${
            trapNote ? ` ${trapNote}` : ""
          }`
        : undefined,
    skill: weakest?.skill,
  };
}

export function ScoreView({
  title,
  questions,
  answers,
  checked,
  onAgain,
  onSetup,
  onDrill,
  onPrint,
}: {
  title: string;
  questions: Question[];
  answers: Record<string, number>;
  checked: boolean;
  onAgain: () => void;
  onSetup: () => void;
  onDrill?: (skill: string) => void;
  onPrint?: () => void;
}) {
  const correct = questions.filter((q) => answers[q.id] === q.answerIndex).length;
  const percent = questions.length ? Math.round((correct / questions.length) * 100) : 0;
  const bySkill = new Map<string, { right: number; total: number }>();
  for (const question of questions) {
    const row = bySkill.get(question.skill) ?? { right: 0, total: 0 };
    row.total += 1;
    if (answers[question.id] === question.answerIndex) row.right += 1;
    bySkill.set(question.skill, row);
  }

  const focus = focusNext(questions, answers, bySkill);

  return (
    <div className="space-y-4">
      {focus ? (
        <Panel innerClassName="flex flex-wrap items-center justify-between gap-4 p-5 sm:px-8">
          <div className="min-w-0 flex-1">
            <p className="eyebrow">Focus next</p>
            <p className="mt-1.5 text-base font-bold leading-snug">{focus.headline}</p>
            {focus.detail ? (
              <p className="mt-1 text-sm leading-[1.6] text-muted"><MathText text={focus.detail} /></p>
            ) : null}
          </div>
          {focus.skill && onDrill ? (
            <Btn onClick={() => onDrill(focus.skill!)} trailing="→">
              Drill {focus.skill}
            </Btn>
          ) : null}
        </Panel>
      ) : null}
      <Panel innerClassName="p-5 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">{title}</p>
            <p className="mt-2 font-display text-6xl font-bold leading-none sm:text-7xl">
              <span className="nums">{correct}</span>
              <span className="text-muted">/{questions.length}</span>
            </p>
            <p className="mt-2 text-sm font-semibold text-muted">
              <span className="nums">{percent}%</span> correct
              {checked ? " · every question passed the check (about 1 in 7 may still be off)" : " · the check did not run"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onPrint ? (
              <Btn variant="secondary" onClick={onPrint}>
                Print with key
              </Btn>
            ) : null}
            <Btn variant="secondary" onClick={onSetup}>
              Change format
            </Btn>
            <Btn onClick={onAgain}>Practice again</Btn>
          </div>
        </div>

        <div className="mt-7 space-y-3">
          {[...bySkill.entries()].map(([skill, row], index) => {
            const width = row.total ? Math.round((row.right / row.total) * 100) : 0;
            return (
              <div key={skill}>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-ink">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-ink"
                      style={{ background: SKILL_COLORS[index % SKILL_COLORS.length] }}
                    />
                    {skill}
                  </span>
                  <span className="nums text-[11px] text-muted">
                    {row.right}/{row.total}
                  </span>
                </div>
                <div className="track mt-1.5">
                  <div
                    className="grow fill"
                    style={{
                      width: `${width}%`,
                      background: SKILL_COLORS[index % SKILL_COLORS.length],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="space-y-2">
        {questions.map((question, index) => {
          const picked = answers[question.id];
          const right = picked === question.answerIndex;
          return (
            <details key={question.id} className="panel-soft group overflow-hidden">
              <summary className="flex cursor-pointer flex-wrap items-center gap-2.5 px-4 py-3 text-sm transition-colors hover:bg-surface">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] border-current text-[11px] font-extrabold ${
                    right ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"
                  }`}
                >
                  {right ? "✓" : "×"}
                </span>
                <span className="nums text-[11px] font-bold text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="line-clamp-1 min-w-0 flex-1 font-semibold"><MathText text={question.stem} /></span>
                <span className="hidden text-[11px] font-semibold text-muted sm:inline">
                  {question.trap}
                </span>
                <span
                  aria-hidden="true"
                  className="text-base font-black leading-none text-muted transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <div className="space-y-3 border-t-2 border-ink/25 px-4 py-4">
                <div className="text-sm">
                  <p className="eyebrow">Key</p>
                  <p className="mt-1">
                    <span className="nums mr-1 font-extrabold text-ok">
                      {String.fromCharCode(65 + question.answerIndex)}
                    </span>
                    {question.options[question.answerIndex]}
                  </p>
                  {!right && picked !== undefined ? (
                    <p className="mt-1.5 text-muted">
                      Your pick
                      <span className="nums mx-1 font-extrabold text-warn">
                        {String.fromCharCode(65 + picked)}
                      </span>
                      {question.options[picked]}
                    </p>
                  ) : null}
                </div>
                <p className="text-sm leading-[1.7]"><MathText text={question.explanation} /></p>
                {!right ? (
                  <p className="text-[0.82rem] leading-[1.6] text-muted">
                    <span className="font-extrabold text-warn">{question.trap}:</span>{" "}
                    <MathText text={question.trapNote} />
                  </p>
                ) : null}
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

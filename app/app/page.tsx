import Link from "next/link";
import { StatsStrip, TopBar } from "./chrome";
import { StudyIcon } from "./study-icons";
import { PROVIDER_LABEL } from "@/lib/ai";
import { Typewriter } from "./typewriter";

const STEPS = [
  {
    number: "01",
    title: "Paste or upload a format",
    body: "Two or three questions, a PDF, or a photo of an old quiz. Or start from SAT, ACT, MCAT or a classroom quiz.",
    tint: "var(--accent-primary)",
  },
  {
    number: "02",
    title: "Read the profile",
    body: "Stem style, skills and the traps the wrong answers use. Edit any of it before you practice.",
    tint: "var(--accent-seasonal)",
  },
  {
    number: "03",
    title: "Practice, checked",
    body: "A second AI solves each new question blind, then looks for a second defensible answer.",
    tint: "var(--toy-mint)",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <TopBar active="home" />

      <main className="page-in mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 pb-16 pt-8 sm:px-6 sm:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <section className="load-in">
            <span className="pill pill-season">A cozy place to practice</span>
            <h1 className="mt-4 max-w-xl font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[0.96]">
              <Typewriter
                segments={[
                  { text: "Practice the test you " },
                  { text: "actually", highlight: true },
                  { text: " have to take." },
                ]}
              />
            </h1>
            <p className="mt-4 max-w-lg text-[0.95rem] leading-[1.65] text-muted">
              Your teacher&apos;s quizzes don&apos;t come with practice. Snap an old one, or paste a few
              questions, and get a new quiz in the same format at the difficulty you choose. A second
              AI solves every question blind before you see it, and afterward you get told what to
              focus on.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link href="/practice" className="btn btn-primary">
                Start a test
                <span className="btn-arrow">→</span>
              </Link>
              <Link href="/practice?tab=edit" className="btn">
                Upload an old quiz
              </Link>
              <Link
                href="/practice?tab=edit&sample=1"
                className="text-sm font-semibold underline underline-offset-4"
              >
                No quiz? Try a sample
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="pill">SAT</span>
              <span className="pill">ACT</span>
              <span className="pill">MCAT</span>
              <span className="pill">Classroom quiz</span>
            </div>
          </section>

          <section className="load-in [animation-delay:80ms]">
            <div className="panel p-3 sm:p-4">
              <StudyIcon
                kind="study"
                tone={2}
                className="w-full"
                label="An open book, glasses and a calculator"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 pb-1">
                <div>
                  <p className="font-display text-lg font-bold leading-tight">Study kit</p>
                  <p className="text-xs font-semibold text-muted">Books, glasses, a calculator.</p>
                </div>
                <div className="flex gap-1.5">
                  <span className="pill pill-honey">Focus</span>
                  <span className="pill">Beans</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="load-in mt-8 [animation-delay:140ms]">
          <StatsStrip />
        </div>

        <section id="how" className="mt-10 scroll-mt-28">
          <div className="load-in flex flex-wrap items-end justify-between gap-2 [animation-delay:200ms]">
            <h2 className="font-display text-2xl font-bold">How it works</h2>
            <p className="text-xs font-semibold text-muted">Three steps, no setup stress.</p>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {STEPS.map((step, index) => (
                          <article
              key={step.number}
              className="panel load-in p-4"
              style={{ animationDelay: `${240 + index * 60}ms` }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 rotate-[-3deg] items-center justify-center rounded-[6px] border-2 border-ink font-display text-sm font-black shadow-[2px_2px_0_var(--shadow-color)]"
                  style={{ background: step.tint }}
                >
                  {step.number}
                </span>
                <h2 className="font-display text-[17px] font-bold leading-tight">{step.title}</h2>
              </div>
              <p className="mt-2.5 text-[0.85rem] leading-[1.6] text-muted">{step.body}</p>
            </article>
            ))}
          </div>
        </section>

        <p className="load-in mt-auto max-w-md pt-10 text-xs font-semibold leading-[1.7] text-muted [animation-delay:440ms]">
          Your pasted examples go to {PROVIDER_LABEL}. Nothing is stored on this server.
        </p>
      </main>
    </div>
  );
}

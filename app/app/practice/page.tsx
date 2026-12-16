"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePill } from "../../lib/use-pill";
import { extractText } from "../../lib/extract-text";
import { PipelineSteps, type Progress } from "./pipeline-steps";
import { DAILY_GOAL_MIN, addBeans, addFocusMinutes } from "@/lib/study-stats";
import { PRESETS, type FormatProfile } from "@/lib/exam-formats";
import { formatClock } from "@/lib/format";
import type { PracticeResponse } from "@/lib/types";
import ProfileEditor from "./ProfileEditor";
import { STUDY_METHODS, StudyTimer } from "./study-timer";
import { Btn, Panel, QuestionCard, QualityLine, ScoreView } from "./ui";
import { PrintSheet } from "./print-sheet";
import { Dock, TopBar, useStudyStats } from "../chrome";
import { ICON_LABELS, StudyIcon, iconForName } from "../study-icons";
import { Typewriter } from "../typewriter";

type Phase = "setup" | "loading" | "test" | "drill" | "study" | "results";
type Mode = "test" | "drill";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data.error ?? `The request failed (${response.status}).`);
  return data;
}



// Asks for live progress. Falls back to a plain JSON reply (offline sample deck).
async function postPractice<T>(
  onStage: ((progress: Progress) => void) | undefined,
  body: unknown,
  onFirst?: (data: T) => void,
): Promise<T> {
  const response = await fetch("/api/practice", {
    method: "POST",
    headers: { "content-type": "application/json", "x-progress": "1" },
    body: JSON.stringify(body),
  });
  if (!(response.headers.get("content-type") ?? "").includes("ndjson") || !response.body) {
    const data = (await response.json().catch(() => ({}))) as T & { error?: string };
    if (!response.ok) throw new Error(data.error ?? `The request failed (${response.status}).`);
    return data;
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buffer += value;
    let newline = buffer.indexOf("\n");
    while (newline !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf("\n");
      if (!line) continue;
      const event = JSON.parse(line) as { stage: string; status?: number; body?: T & { error?: string } };
      if (event.stage === "done") {
        onStage?.(null);
        const data = (event.body ?? {}) as T & { error?: string };
        if ((event.status ?? 200) >= 400) throw new Error(data.error ?? `The request failed (${event.status}).`);
        return data;
      }
      if (event.stage === "first") {
        onFirst?.((event.body ?? {}) as T);
        continue;
      }
      onStage?.(event as Progress);
    }
    if (done) break;
  }
  onStage?.(null);
  throw new Error("The connection closed before the questions were ready.");
}

type TabId = "test" | "results" | "profile";

const TAB_ITEMS: { id: TabId; label: string }[] = [
  { id: "test", label: "Test" },
  { id: "results", label: "Results" },
  { id: "profile", label: "Edit" },
];

function TabBar({ tab, onTab }: { tab: TabId; onTab: (next: TabId) => void }) {
  const { refs, pill } = usePill(tab);

  return (
    <div className="tabs" role="tablist" aria-label="Study sections">
      <span
        className="tab-pill"
        aria-hidden="true"
        style={{
          width: pill.w,
          height: pill.h,
          transform: `translate(${pill.x}px, ${pill.y}px)`,
        }}
      />
      {TAB_ITEMS.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            refs.current[item.id] = el;
          }}
          type="button"
          role="tab"
          aria-selected={tab === item.id}
          onClick={() => onTab(item.id)}
          className="tab"
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

// A made-up chemistry quiz in one teacher's own style (numbered, lettered choices, a point value,
// a key at the end), used by "Try a sample".
const SAMPLE_QUIZ = `Chem 1 - Unit 5 Check-In (Gases)  ·  2 pts each  ·  Show work on #3

1. A balloon holds 2.0 L of helium at 300 K. If it is heated to 450 K at constant pressure, its new volume is
A) 1.3 L
B) 2.0 L
C) 3.0 L
D) 4.5 L

2. Which change would INCREASE the pressure of a gas in a sealed, rigid can?
A) Cooling the can
B) Heating the can
C) Letting some gas escape
D) Moving the can to a higher altitude

3. How many moles of gas are in 4.48 L at STP?
A) 0.10 mol
B) 0.20 mol
C) 2.0 mol
D) 4.48 mol

Key: 1-C, 2-B, 3-B`;

export default function PracticePage() {
  const [profile, setProfile] = useState<FormatProfile>(PRESETS[0]);
  const [vibe, setVibe] = useState(0);
  const [pasted, setPasted] = useState("");
  const [progress, setProgress] = useState<Progress>(null);
  // /practice?tab=edit opens the paste-or-upload panel; &sample=1 also reads the sample quiz
  // (both linked from the home page).
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get("tab") === "edit") setTab("profile");
    if (query.get("sample") === "1") void trySample();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [sampleRead, setSampleRead] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const text = await extractText(file, setUploadStatus);
      setPasted((current) => (current.trim() ? `${current.trim()}\n\n${text}` : text));
      setUploadStatus(
        "Text added below. Check it, delete any names or grades, then press Read my format.",
      );
    } catch (caught) {
      setUploadStatus(null);
      setUploadError(caught instanceof Error ? caught.message : "Could not read that file.");
    } finally {
      setUploading(false);
    }
  }
  const [reading, setReading] = useState(false);
  const [topics, setTopics] = useState<string[]>([]);
  const [topicDraft, setTopicDraft] = useState("");
  const [activeTopics, setActiveTopics] = useState<string[]>([]);
  // Study material read from a public Google Doc or Slides link.
  const [material, setMaterial] = useState<
    { kind: string; title: string; text: string; words: number; trimmed: boolean } | null
  >(null);
  const [linkDraft, setLinkDraft] = useState("");
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [readNotice, setReadNotice] = useState<string | null>(null);

  const [mode, setMode] = useState<Mode>("test");
  const [formatFilter, setFormatFilter] = useState<"all" | "tests" | "classroom">("all");
  const [count, setCount] = useState(5);
  const [difficulty, setDifficulty] = useState(5);
  const [timed, setTimed] = useState(true);
  const [studyMethod, setStudyMethod] = useState(1);
  const [studyLeft, setStudyLeft] = useState(0);
  const [studyRunning, setStudyRunning] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [testMenuOpen, setTestMenuOpen] = useState(false);
  const [carouselDir, setCarouselDir] = useState<1 | -1>(1);
  const [roomLeaving, setRoomLeaving] = useState<1 | -1 | null>(null);
  const [spark, setSpark] = useState(0);

  const [phase, setPhase] = useState<Phase>("setup");
  const [tab, setTab] = useState<"test" | "results" | "profile">("test");
  const [direction, setDirection] = useState<1 | -1>(1);
  const [session, setSession] = useState<PracticeResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [reported, setReported] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const [timeLeft, setTimeLeft] = useState(0);
  const [testIndex, setTestIndex] = useState(0);
  const [drillIndex, setDrillIndex] = useState(0);
  const [drillDifficulty, setDrillDifficulty] = useState(5);
  const [streak, setStreak] = useState(0);
  const [adding, setAdding] = useState(false);
  const fetching = useRef(false);
  const quizStarting = useRef(false);
  const studyEnd = useRef(0);
  const testEnd = useRef(0);
  const sessionStart = useRef(0);
  const awarded = useRef(false);
  const requestToken = useRef(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const stats = useStudyStats();
  const goalPercent = Math.min(100, Math.round((stats.minutes / DAILY_GOAL_MIN) * 100));
  const prevMinutes = useRef(stats.minutes);
  const statsReady = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      statsReady.current = true;
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (statsReady.current && stats.minutes > prevMinutes.current) {
      setSpark((count) => count + 1);
    }
    prevMinutes.current = stats.minutes;
  }, [stats.minutes]);

  useEffect(() => {
    if (phase !== "test" || !timed || quizActive) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((testEnd.current - Date.now()) / 1000));
      setTimeLeft((current) => (current === remaining ? current : remaining));
      if (remaining === 0) {
        window.clearInterval(timer);
        setPhase("results");
        setTab("results");
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase, timed, quizActive]);

  useEffect(() => {
    if (!customizeOpen && !testMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (customizeOpen) closeCustomize();
      setTestMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [customizeOpen, testMenuOpen]);

  function openCustomize() {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setCustomizeOpen(true);
  }

  function closeCustomize() {
    setCustomizeOpen(false);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener) window.setTimeout(() => opener.focus(), 0);
  }

  useEffect(() => {
    if (!customizeOpen) return;
    const node = dialogRef.current;
    if (!node) return;
    node.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = Array.from(
        node.querySelectorAll<HTMLElement>(
          'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((item) => item.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    node.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      node.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [customizeOpen]);

  function choosePreset(preset: FormatProfile) {
    setProfile(preset);
    setVibe(Math.max(0, PRESETS.indexOf(preset)));
    setReadNotice(null);
    setError(null);
  }

  function addTopic() {
    const value = topicDraft.trim().replace(/\s+/g, " ").slice(0, 40);
    if (!value || topics.length >= 6) return;
    if (topics.some((topic) => topic.toLowerCase() === value.toLowerCase())) {
      setTopicDraft("");
      return;
    }
    setTopics((current) => [...current, value]);
    setTopicDraft("");
  }

  async function loadLink() {
    if (!linkDraft.trim() || linkLoading) return;
    setLinkLoading(true);
    setLinkError(null);
    try {
      const response = await fetch("/api/material", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ link: linkDraft }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Could not read that link.");
      setMaterial(data);
      setLinkDraft("");
    } catch (caught) {
      setLinkError(caught instanceof Error ? caught.message : "Could not read that link.");
    } finally {
      setLinkLoading(false);
    }
  }

  function removeTopic(topic: string) {
    setTopics((current) => current.filter((item) => item !== topic));
  }

  function cycleVibe(direction: number) {
    if (roomLeaving) return;
    const dir: 1 | -1 = direction > 0 ? 1 : -1;
    setCarouselDir(dir);
    const next = (vibe + direction + PRESETS.length) % PRESETS.length;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      choosePreset(PRESETS[next]);
      return;
    }
    setRoomLeaving(dir);
    window.setTimeout(() => {
      choosePreset(PRESETS[next]);
      setRoomLeaving(null);
    }, 140);
  }

  // One click for anyone without a quiz handy (like a judge): fill in a made-up teacher quiz
  // and read its format.
  async function trySample() {
    setTab("profile");
    setPasted(SAMPLE_QUIZ);
    setSampleRead(await readFormat(SAMPLE_QUIZ));
  }

  async function readFormat(text: string = pasted): Promise<boolean> {
    setReading(true);
    setError(null);
    setReadNotice(null);
    setSampleRead(false);
    try {
      const data = await postJson<{
        profile: FormatProfile;
        notice?: string;
        fallback?: boolean;
      }>("/api/profile", { examples: text });
      setProfile(data.profile);
      setReadNotice(
        data.notice ??
          (data.fallback
            ? "We used the nearest preset. Edit it below."
            : "Format read. Edit anything below."),
      );
      return !data.fallback;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not read the format.");
      return false;
    } finally {
      setReading(false);
    }
  }

  async function start(nextMode: Mode, topicsOverride?: string[]) {
    const requestTopics = topicsOverride ?? [...topics];
    const token = ++requestToken.current;
    setMode(nextMode);
    setActiveTopics(requestTopics);
    setTab("test");
    setPhase("loading");
    setError(null);
    setSession(null);
    setAnswers({});
    setReported({});
    awarded.current = false;
    quizStarting.current = false;
    setQuizActive(false);
    setQuizError(null);
    setStudyRunning(false);
    sessionStart.current = Date.now();
    let shownEarly = false;
    let earlyStart = 0;
    try {
      const data = await postPractice<PracticeResponse>(
        setProgress,
        {
          profile,
          mode: nextMode,
          count: nextMode === "test" ? count : 4,
          difficulty,
          topics: requestTopics,
          avoid: pasted,
          early: nextMode === "test",
          material: material?.text,
        },
        (first) => {
          // Question 1 passed its check before the rest: let the student start on it now.
          if (token !== requestToken.current || nextMode !== "test" || !first.questions?.length) return;
          shownEarly = true;
          setProgress(null);
          setSession(first);
          // The clock starts now, sized for the full set; it is corrected when the set arrives.
          earlyStart = Date.now();
          const seconds = timed ? count * profile.secondsPerQuestion : 0;
          testEnd.current = timed ? earlyStart + seconds * 1000 : 0;
          setTimeLeft(seconds);
          setTestIndex(0);
          setPhase("test");
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      );
      if (token !== requestToken.current) return;
      setSession(data);
      if (nextMode === "test") {
        const seconds = timed ? data.questions.length * profile.secondsPerQuestion : 0;
        testEnd.current = timed ? (shownEarly ? earlyStart : Date.now()) + seconds * 1000 : 0;
        if (!shownEarly) setTimeLeft(seconds);
        if (!shownEarly) setTestIndex(0);
        setPhase("test");
      } else {
        setDrillIndex(0);
        setDrillDifficulty(difficulty);
        setStreak(0);
        setPhase("drill");
      }
      if (!shownEarly) window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught) {
      if (token !== requestToken.current) return;
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setPhase("setup");
    }
  }

  const loadMore = useCallback(async () => {
    if (fetching.current) return;
    fetching.current = true;
    const token = ++requestToken.current;
    setAdding(true);
    try {
      const usedIds = session?.questions.map((question) => question.id) ?? [];
      const data = await postPractice<PracticeResponse>(undefined, {
        profile,
        mode: "drill",
        count: 3,
        difficulty: drillDifficulty,
        topics: activeTopics,
        exclude: usedIds,
        avoid: pasted,
        material: material?.text,
      });
      if (token !== requestToken.current) return;
      if (!data.questions.length) {
        setError("No new questions came back. Try again, or end the drill.");
        return;
      }
      setSession((previous) =>
        previous
          ? {
              ...previous,
              questions: [...previous.questions, ...data.questions],
              removed: [...(previous.removed ?? []), ...(data.removed ?? [])],
              stats: {
                generated: previous.stats.generated + data.stats.generated,
                solvedBlind: previous.stats.solvedBlind + data.stats.solvedBlind,
                ambiguous: previous.stats.ambiguous + data.stats.ambiguous,
                wrongKey: previous.stats.wrongKey + data.stats.wrongKey,
                passed: previous.stats.passed + data.stats.passed,
                thrownOut: previous.stats.thrownOut + data.stats.thrownOut,
              },
              costUsd: previous.costUsd + data.costUsd,
              ms: previous.ms + data.ms,
              checked: previous.checked && data.checked,
              notice: [previous.notice, data.notice].filter(Boolean).join(" ") || undefined,
            }
          : previous,
      );
    } catch (caught) {
      if (token === requestToken.current) {
        setError(caught instanceof Error ? caught.message : "Could not load more questions.");
      }
    } finally {
      fetching.current = false;
      setAdding(false);
    }
  }, [profile, drillDifficulty, activeTopics, session, pasted, material]);

  const beginQuiz = useCallback(async () => {
    if (quizStarting.current) return;
    quizStarting.current = true;
    requestToken.current += 1;
    setStudyRunning(false);
    setQuizActive(true);
    setTab("test");
    setPhase("loading");
    setAnswers({});
    setReported({});
    setQuizError(null);
    setError(null);
    const token = requestToken.current;
    try {
      const data = await postPractice<PracticeResponse>(setProgress, {
        profile,
        mode: "test",
        count,
        difficulty,
        topics: activeTopics,
        avoid: pasted,
        material: material?.text,
      });
      if (token !== requestToken.current) return; // the student started something else meanwhile
      setSession(data);
      setMode("test");
      setTimeLeft(0);
      testEnd.current = 0;
      setTestIndex(0);
      setPhase("test");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (caught) {
      if (token !== requestToken.current) return;
      quizStarting.current = false;
      setQuizError(caught instanceof Error ? caught.message : "Could not write the quiz.");
      setQuizActive(false);
      setPhase("study");
      setStudyLeft(0);
    }
  }, [profile, count, difficulty, activeTopics, pasted, material]);

  useEffect(() => {
    if (phase !== "study" || !studyRunning) return;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((studyEnd.current - Date.now()) / 1000));
      setStudyLeft((current) => (current === remaining ? current : remaining));
      if (remaining === 0) {
        window.clearInterval(timer);
        void beginQuiz();
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [phase, studyRunning, beginQuiz]);

  function startStudy(index: number, startedAt: number) {
    if (phase === "loading") return;
    const seconds = STUDY_METHODS[index].minutes * 60;
    requestToken.current += 1;
    setStudyMethod(index);
    setStudyLeft(seconds);
    studyEnd.current = startedAt + seconds * 1000;
    setStudyRunning(true);
    setQuizActive(false);
    setQuizError(null);
    setAnswers({});
    setReported({});
    setSession(null);
    setError(null);
    setTab("test");
    setPhase("study");
    setActiveTopics([...topics]);
    awarded.current = false;
    quizStarting.current = false;
    sessionStart.current = startedAt;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetStudy(now: number) {
    const seconds = STUDY_METHODS[studyMethod].minutes * 60;
    setStudyLeft(seconds);
    studyEnd.current = now + seconds * 1000;
    setStudyRunning(true);
    setQuizError(null);
    setQuizActive(false);
    quizStarting.current = false;
  }

  function toggleStudy(now: number) {
    if (studyRunning) {
      const remaining = Math.max(0, Math.ceil((studyEnd.current - now) / 1000));
      setStudyRunning(false);
      if (remaining === 0) void beginQuiz();
      else setStudyLeft(remaining);
      return;
    }
    studyEnd.current = now + studyLeft * 1000;
    setStudyRunning(true);
  }

  function answerDrill(choice: number) {
    const question = session?.questions[drillIndex];
    if (!question || answers[question.id] !== undefined) return;
    setAnswers((previous) => ({ ...previous, [question.id]: choice }));
    if (choice === question.answerIndex) {
      if (streak + 1 >= 2) {
        setStreak(0);
        setDrillDifficulty((level) => Math.min(10, level + 1));
      } else {
        setStreak(streak + 1);
      }
    } else {
      setStreak(0);
      setDrillDifficulty((level) => Math.max(1, level - 1));
    }
  }

  function nextDrill() {
    const next = drillIndex + 1;
    setDrillIndex(next);
    if (session && next >= session.questions.length - 1) void loadMore();
  }

  const answeredQuestions = useMemo(
    () =>
      session
        ? session.questions.filter((question) => answers[question.id] !== undefined)
        : [],
    [session, answers],
  );
  const drillRight = answeredQuestions.filter(
    (question) => answers[question.id] === question.answerIndex,
  ).length;

  useEffect(() => {
    if (phase !== "results" || !session || awarded.current) return;
    awarded.current = true;
    addFocusMinutes((Date.now() - sessionStart.current) / 60000);
    const list = mode === "test" ? session.questions : answeredQuestions;
    addBeans(list.filter((question) => answers[question.id] === question.answerIndex).length);
  }, [phase, session, mode, answers, answeredQuestions]);

  const setupVisible = phase === "setup" || phase === "loading" || phase === "results";

  function finish() {
    setPhase("results");
    setTab("results");
  }

  function goTo(index: number) {
    if (!session) return;
    const next = Math.max(0, Math.min(session.questions.length - 1, index));
    setDirection(next > testIndex ? 1 : -1);
    setTestIndex(next);
  }
  const shownPresets = PRESETS.filter((preset) =>
    formatFilter === "all"
      ? true
      : formatFilter === "classroom"
        ? preset.name === "Classroom quiz"
        : preset.name !== "Classroom quiz",
  );

  return (
    <div className="flex flex-1 flex-col">
      <TopBar active="test" />

      <main className="page-in mx-auto w-full max-w-6xl flex-1 px-3 pb-32 pt-6 sm:px-6 sm:pt-10">
        {error ? (
          <div
            role="alert"
            className="pop mb-5 rounded-[18px] border-2 border-warn bg-warn-soft px-4 py-3 text-sm font-semibold text-warn"
          >
            {error}
          </div>
        ) : null}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <TabBar tab={tab} onTab={setTab} />
          <p className="hidden text-xs font-semibold text-muted sm:block">
            {tab === "test"
              ? phase === "test"
                ? "Answer at your pace"
                : phase === "drill"
                  ? "Adaptive drill"
                  : "Set up and take a test"
              : tab === "results"
                ? "Your last score"
                : "Edit your test format"}
          </p>
        </div>

        {tab === "test" && setupVisible && (
          <div className="space-y-8">
            <Panel innerClassName="load-in flex flex-wrap items-center justify-between gap-2 p-3 [animation-delay:60ms]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow">Test</span>
                <div className="relative">
                  <button
                    type="button"
                    className="btn"
                    aria-haspopup="listbox"
                    aria-expanded={testMenuOpen}
                    onClick={() => setTestMenuOpen((open) => !open)}
                  >
                    {profile.name}
                    <span className="btn-arrow" aria-hidden="true">
                      ▾
                    </span>
                  </button>
                  {testMenuOpen ? (
                    <>
                      <button
                        type="button"
                        className="fixed inset-0 z-20 cursor-default"
                        aria-label="Close test menu"
                        onClick={() => setTestMenuOpen(false)}
                      />
                      <div
                        role="listbox"
                        aria-label="Test format"
                        className="panel pop absolute left-0 top-full z-30 mt-2 w-[min(19rem,calc(100vw-3rem))] p-2"
                      >
                        {PRESETS.map((preset) => {
                          const active = profile.name === preset.name;
                          return (
                            <button
                              key={preset.name}
                              type="button"
                              role="option"
                              aria-selected={active}
                              onClick={() => {
                                choosePreset(preset);
                                setTestMenuOpen(false);
                              }}
                              className={`flex w-full items-start justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-surface ${
                                active ? "bg-honey" : ""
                              }`}
                            >
                              <span className="min-w-0">
                                <span className="block text-sm font-extrabold">{preset.name}</span>
                                <span className="mt-0.5 block text-[11px] leading-[1.5] text-muted">
                                  {preset.summary}
                                </span>
                              </span>
                              {active ? (
                                <span className="shrink-0 text-sm font-black" aria-hidden="true">
                                  ✓
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Btn variant="secondary" onClick={() => setTab("profile")}>
                  Edit test
                </Btn>
                <Btn variant="secondary" onClick={openCustomize}>
                  Make your own
                </Btn>
              </div>
            </Panel>

            <Panel innerClassName="load-in p-4 sm:p-7 [animation-delay:120ms]">
              <div>
                <p className="eyebrow">Your test</p>
                <h1 className="mt-2 max-w-2xl font-display text-[clamp(2.1rem,5.5vw,3.4rem)] leading-[0.98]">
                  <Typewriter
                    segments={[{ text: "Pick your " }, { text: "test", highlight: true }]}
                  />
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-[1.65] text-muted">
                  Choose a test, set the pace, then start. Every question is written and checked
                  before you see it.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  className="icon-btn hidden sm:flex"
                  aria-label="Previous test"
                  onClick={() => cycleVibe(-1)}
                >
                  ←
                </button>

                <div
                  key={profile.name}
                  className={`min-w-0 flex-1 ${
                    roomLeaving
                      ? roomLeaving === 1
                        ? "room-leave-right"
                        : "room-leave-left"
                      : carouselDir === 1
                        ? "room-in-right"
                        : "room-in-left"
                  }`}
                >
                  <div className="panel-soft relative flex h-full w-full min-w-0 flex-col gap-4 p-3 sm:flex-row sm:items-center sm:gap-5 sm:p-4">
                  <div className="relative mx-auto w-36 shrink-0 sm:mx-0 sm:w-40">
                    <span className="tape" aria-hidden="true" />
                    <StudyIcon
                      kind={iconForName(profile.name)}
                      tone={vibe}
                      className="w-full"
                      label={ICON_LABELS[iconForName(profile.name)]}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-xl font-bold leading-tight sm:text-2xl">
                        {profile.name}
                      </p>
                      <div className="flex shrink-0 gap-1.5 sm:hidden">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Previous test"
                          onClick={() => cycleVibe(-1)}
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label="Next test"
                          onClick={() => cycleVibe(1)}
                        >
                          →
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 hidden text-xs leading-[1.6] text-muted sm:block">
                      {profile.summary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="pill nums">{profile.optionsPerQuestion} choices</span>
                      <span className="pill">
                        <span className="nums">{profile.secondsPerQuestion}</span>s each
                      </span>
                      <span className="pill">
                        <span className="nums">{profile.skills.length}</span> skills
                      </span>
                    </div>
                    {topics.length ? (
                      <p className="mt-1.5 line-clamp-1 text-[11px] font-semibold text-muted">
                        Topics: {topics.join(", ")}
                      </p>
                    ) : null}
                  </div>
                  <div className="w-full shrink-0 border-t-2 border-ink/15 pt-3 sm:w-56 sm:border-l-2 sm:border-t-0 sm:border-ink/15 sm:pl-5 sm:pt-0">
                    <div className="flex items-center justify-between text-[11px] font-extrabold">
                      <span>Today&apos;s focus</span>
                      <span className="nums text-muted">
                        {stats.minutes} / {DAILY_GOAL_MIN} min
                      </span>
                    </div>
                    <div className="relative mt-1.5 flex items-center gap-2 sm:block">
                      <div className="track min-w-0 flex-1">
                        <div className="fill" style={{ width: `${goalPercent}%` }} />
                      </div>
                      {spark > 0 ? (
                        <span key={spark} className="sparkle" aria-hidden="true">
                          ✦
                        </span>
                      ) : null}
                      <Btn
                        className="shrink-0 sm:mt-3 sm:w-full"
                        onClick={() => start("test")}
                        disabled={phase === "loading"}
                        trailing="→"
                      >
                        {phase === "loading" ? "Writing…" : "Start test"}
                      </Btn>
                    </div>
                  </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="icon-btn hidden sm:flex"
                  aria-label="Next test"
                  onClick={() => cycleVibe(1)}
                >
                  →
                </button>
              </div>
            </Panel>

            <section className="load-in [animation-delay:180ms]">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">Choose a test</h2>
                <p className="text-xs font-semibold text-muted">
                  Pick a format. Everything stays editable.
                </p>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "All"],
                    ["tests", "Test prep"],
                    ["classroom", "Classroom"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setFormatFilter(id)}
                    aria-pressed={formatFilter === id}
                    className={`pill transition-colors duration-200 ${
                      formatFilter === id ? "pill-honey" : "hover:bg-surface"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div
                key={formatFilter}
                className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {shownPresets.map((preset, order) => {
                  const index = PRESETS.indexOf(preset);
                  const active = profile.name === preset.name && profile.source === "preset";
                  return (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => choosePreset(preset)}
                      aria-pressed={active}
                      className={`toy-tile card-in ${active ? "is-active" : ""}`}
                      style={{ animationDelay: `${order * 35}ms` }}
                    >
                      <StudyIcon kind={iconForName(preset.name)} tone={index} className="w-full" />
                      <span className="mt-1 font-display text-[15px] font-bold leading-tight">
                        {preset.name}
                      </span>
                      <span className="line-clamp-2 text-[11px] leading-[1.5] text-muted">
                        {preset.summary}
                      </span>
                      <span className="mt-auto flex w-full flex-wrap items-center gap-1.5 pt-1.5">
                        <span className="pill pill-soft nums">
                          {preset.optionsPerQuestion} choices
                        </span>
                        <span className="pill pill-soft nums">
                          {preset.secondsPerQuestion}s
                        </span>
                        {active ? <span className="pill pill-honey">Here</span> : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="load-in [animation-delay:210ms]">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">Study methods</h2>
                <p className="text-xs font-semibold text-muted">
                  Pick a timer. A quiz starts when time is done.
                </p>
              </div>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-3">
                {STUDY_METHODS.map((method, index) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => startStudy(index, Date.now())}
                    disabled={phase === "loading"}
                    className="toy-tile !justify-start text-left disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="flex w-full items-center justify-between gap-2">
                      <span className="font-display text-[15px] font-bold leading-tight">
                        {method.name}
                      </span>
                      <span className="pill pill-soft nums">{method.minutes} min</span>
                    </span>
                    <span className="text-[11px] leading-[1.5] text-muted">{method.note}</span>
                    <span className="mt-auto pt-1 text-[11px] font-extrabold text-muted">
                      Start timer →
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <Panel innerClassName="load-in p-4 sm:p-6 [animation-delay:240ms]">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="eyebrow">Format details</p>
                  <p className="mt-1 font-display text-2xl font-bold leading-tight">
                    {profile.name}
                  </p>
                  <p className="mt-1 max-w-2xl text-xs leading-[1.7] text-muted">
                    {profile.summary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {profile.skills.slice(0, 4).map((skill) => (
                      <span key={skill.name} className="pill pill-soft">
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
                <Btn variant="secondary" onClick={() => setTab("profile")}>
                  Edit test
                </Btn>
              </div>
            </Panel>

            {phase === "loading" ? (
              <div className="pop fixed inset-x-0 bottom-28 z-40 px-3">
                <Panel className="mx-auto w-full max-w-md" innerClassName="p-0">
                  <PipelineSteps progress={progress} quiz={quizActive} />
                </Panel>
              </div>
            ) : null}
          </div>
        )}

        {tab === "test" && phase === "study" ? (
          <StudyTimer
            method={STUDY_METHODS[studyMethod]}
            left={studyLeft}
            running={studyRunning}
            error={quizError}
            profileName={profile.name}
            count={count}
            onToggle={() => toggleStudy(Date.now())}
            onReset={() => resetStudy(Date.now())}
            onQuiz={() => void beginQuiz()}
          />
        ) : null}

        {session && !session.offline && mode === "test" ? (
          <PrintSheet title={profile.name} questions={session.questions} />
        ) : null}

        {tab === "test" && phase === "test" && session ? (
          <div className="load-in mx-auto grid max-w-6xl gap-4 pb-24 lg:grid-cols-[minmax(0,1fr)_20rem]">
            {session.questions[testIndex] ? (
              <div
                key={session.questions[testIndex].id}
                className={`min-w-0 ${direction === 1 ? "q-in-right" : "q-in-left"}`}
              >
                <QuestionCard
                  question={session.questions[testIndex]}
                  index={testIndex}
                  total={session.questions.length}
                  selected={answers[session.questions[testIndex].id]}
                  revealed={false}
                  onSelect={(choice) =>
                    setAnswers((previous) => ({
                      ...previous,
                      [session.questions[testIndex].id]: choice,
                    }))
                  }
                  meta={
                    quizActive ? (
                      <span className="pill pill-honey">Study quiz</span>
                    ) : timed ? (
                      <span
                        className={`pill nums ${timeLeft <= 30 ? "!border-warn !bg-warn-soft !text-warn" : ""}`}
                      >
                        {formatClock(timeLeft)}
                      </span>
                    ) : null
                  }
                />
              </div>
            ) : null}

            <aside className="flex flex-col gap-4">
              <Panel innerClassName="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="pill pill-honey">{profile.name}</span>
                  <span className="eyebrow">Progress</span>
                </div>
                {activeTopics.length ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {activeTopics.map((topic) => (
                      <span key={topic} className="pill pill-soft text-[10px]">
                        {topic}
                      </span>
                    ))}
                  </div>
                ) : null}
                <div className="q-rail mt-3" role="group" aria-label="Question progress">
                  {session.questions.map((question, index) => (
                    <button
                      key={question.id}
                      type="button"
                      className="q-seg"
                      data-current={index === testIndex}
                      data-answered={answers[question.id] !== undefined}
                      aria-label={`Question ${index + 1}${
                        answers[question.id] !== undefined ? ", answered" : ""
                      }`}
                      aria-current={index === testIndex ? "step" : undefined}
                      onClick={() => goTo(index)}
                    >
                      <span className="q-seg-bar">
                        <span />
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs font-semibold text-muted">
                  <span className="nums">{Object.keys(answers).length}</span> of{" "}
                  {session.questions.length} answered
                </p>
                <Btn variant="secondary" className="mt-4 w-full" onClick={finish} disabled={session.pending}>
                  {session.pending ? "Checking the rest…" : quizActive ? "Finish quiz" : "Submit test"}
                </Btn>
                {session.offline || session.pending ? null : (
                  <button
                    type="button"
                    className="mt-2 w-full text-center text-xs font-bold text-muted underline underline-offset-2 hover:text-ink"
                    onClick={() => window.print()}
                  >
                    Print as a worksheet with answer key
                  </button>
                )}
              </Panel>

              <QualityLine
                stats={session.stats}
                checked={session.checked}
                costUsd={session.costUsd}
                ms={session.ms}
                models={session.models}
                offline={session.offline}
                removed={session.removed}
                pending={session.pending}
              />

              {session.notice ? (
                <p className="pop rounded-[16px] border-2 border-warn bg-warn-soft px-4 py-2.5 text-xs font-semibold leading-[1.6] text-warn">
                  {session.notice}
                </p>
              ) : null}
            </aside>

            <Panel
              className="fixed bottom-4 left-1/2 z-30 w-[calc(100%-1.5rem)] max-w-6xl -translate-x-1/2"
              innerClassName="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6"
            >
              <Btn
                variant="secondary"
                onClick={() => goTo(testIndex - 1)}
                disabled={testIndex === 0}
              >
                Back
              </Btn>
              <div className="flex items-center gap-2">
                <span className="hidden text-xs font-extrabold text-muted sm:inline">Question</span>
                <span className="pill pill-soft nums">
                  {testIndex + 1} / {session.questions.length}
                </span>
              </div>
              {testIndex < session.questions.length - 1 ? (
                <Btn onClick={() => goTo(testIndex + 1)} trailing="→">
                  Next
                </Btn>
              ) : session.pending ? (
                <Btn disabled>Checking the rest…</Btn>
              ) : (
                <Btn onClick={finish} trailing="→">
                  Finish
                </Btn>
              )}
            </Panel>
          </div>
        ) : null}

        {tab === "test" && phase === "drill" && session ? (
          <div className="mx-auto max-w-3xl rise space-y-4">
            <Panel innerClassName="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="pill pill-honey">Drill</span>
                <span key={drillDifficulty} className="pop pill pill-soft nums">
                  level {drillDifficulty}
                </span>
                <span className="pill pill-soft nums">
                  {drillRight}/{answeredQuestions.length} right
                </span>
              </div>
              <Btn variant="ghost" onClick={finish}>
                End drill
              </Btn>
            </Panel>

            <QualityLine
              stats={session.stats}
              checked={session.checked}
              costUsd={session.costUsd}
              ms={session.ms}
              models={session.models}
              offline={session.offline}
              removed={session.removed}
              pending={session.pending}
            />

            {session.notice ? (
              <p className="pop rounded-[16px] border-2 border-warn bg-warn-soft px-4 py-2.5 text-xs font-semibold leading-[1.6] text-warn">
                {session.notice}
              </p>
            ) : null}

            {session.questions[drillIndex] ? (
              <QuestionCard
                key={session.questions[drillIndex].id}
                question={session.questions[drillIndex]}
                index={drillIndex}
                total={Math.max(session.questions.length, drillIndex + 1)}
                selected={answers[session.questions[drillIndex].id]}
                revealed={answers[session.questions[drillIndex].id] !== undefined}
                onSelect={answerDrill}
                onReport={() =>
                  setReported((previous) => ({
                    ...previous,
                    [session.questions[drillIndex].id]: true,
                  }))
                }
                reported={reported[session.questions[drillIndex].id]}
              />
            ) : (
              <div className="panel px-4 py-5 text-sm text-muted">
                <p className={adding ? "animate-pulse" : ""}>
                  {adding
                    ? `Writing the next questions at level ${drillDifficulty}…`
                    : "The next batch did not load."}
                </p>
                {!adding ? (
                  <Btn variant="secondary" className="mt-3" onClick={() => void loadMore()}>
                    Try again
                  </Btn>
                ) : null}
              </div>
            )}

            {session.questions[drillIndex] &&
            answers[session.questions[drillIndex].id] !== undefined ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-md text-sm font-semibold text-muted">
                  {answers[session.questions[drillIndex].id] ===
                  session.questions[drillIndex].answerIndex
                    ? streak === 0
                      ? "Two right in a row. The next question is one level harder."
                      : "Correct. One more right and the level goes up."
                    : `Not quite. The next question drops to level ${drillDifficulty}.`}
                </p>
                <Btn onClick={nextDrill}>Next question</Btn>
              </div>
            ) : null}

            {adding ? (
              <p className="animate-pulse text-center text-[11px] font-bold text-muted">
                Writing more questions at level {drillDifficulty}…
              </p>
            ) : null}
          </div>
        ) : null}

        {tab === "results" ? (
          <div key="results" className="tab-in">
            {session && phase === "results" ? (
              <ScoreView
                title={
                  quizActive
                    ? `${profile.name} · study quiz`
                    : session.offline
                      ? `${profile.name} · sample set`
                      : profile.name
                }
                questions={mode === "test" ? session.questions : answeredQuestions}
                answers={answers}
                checked={session.checked}
                onAgain={() => start(mode)}
                onDrill={(skill) => start("drill", [skill])}
                onPrint={mode === "test" && !session.offline ? () => window.print() : undefined}
                onSetup={() => {
                  setTab("test");
                  setPhase("setup");
                  setSession(null);
                  setAnswers({});
                  setReported({});
                  setError(null);
                  setQuizActive(false);
                  setQuizError(null);
                  setStudyRunning(false);
                }}
              />
            ) : (
              <Panel innerClassName="p-8 text-center">
                <p className="eyebrow">Results</p>
                <h2 className="mt-2 font-display text-3xl">
                  {session ? "Test in progress" : "No results yet"}
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                  {session
                    ? "Finish the test to see your score. Your answers are safe."
                    : "Finish a test or a drill and your score lands here."}
                </p>
                <Btn className="mt-5" onClick={() => setTab("test")} trailing="→">
                  {session ? "Back to test" : "Set up a test"}
                </Btn>
              </Panel>
            )}
          </div>
        ) : null}

        {tab === "profile" ? (
          <div
            key="profile"
            className="tab-in grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-start"
          >
            <Panel innerClassName="p-4 sm:p-6">
              <p className="eyebrow">Paste or upload your own</p>
              <p className="mt-1.5 text-xs leading-[1.7] text-muted">
                Two or three questions are enough. Include the choices and the key if you have it.
              </p>
              <label
                className={`mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-[14px] border-2 border-dashed border-ink/25 px-4 py-3 text-sm font-semibold transition hover:border-ink/50 focus-within:border-ink/60 ${uploading ? "pointer-events-none opacity-60" : ""}`}
              >
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  className="sr-only"
                  aria-label="Upload a PDF or a photo of an old test"
                  disabled={uploading}
                  onChange={(event) => {
                    void handleUpload(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0" fill="none">
                  <path d="M10 13V3.5M6.2 7.2L10 3.4l3.8 3.8M3.5 12.5v2.2c0 1 .8 1.8 1.8 1.8h9.4c1 0 1.8-.8 1.8-1.8v-2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {uploading ? "Reading…" : "Upload a PDF or photo of an old quiz"}
              </label>
              <p className="mt-1.5 text-[11px] leading-[1.6] text-muted">
                The file is read on your device and never uploaded. Only the text you keep below is
                sent when you press Read my format. Handwriting may not read well.
              </p>
              {uploadStatus ? (
                <p role="status" className="mt-2 text-xs font-semibold leading-[1.6]">
                  {uploadStatus}
                </p>
              ) : null}
              {uploadError ? (
                <p role="alert" className="mt-2 text-xs font-semibold leading-[1.6] text-warn">
                  {uploadError}
                </p>
              ) : null}
              <textarea
                id="examples"
                aria-label="Paste your own questions"
                rows={6}
                value={pasted}
                onChange={(event) => setPasted(event.target.value)}
                placeholder={"1. The author includes the story mainly to\nA) ...\nB) ...\nC) ...\nD) ..."}
                className="field mt-2 resize-y leading-[1.6]"
              />
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <Btn
                  variant="secondary"
                  onClick={() => void readFormat()}
                  disabled={reading || pasted.trim().length < 20}
                >
                  {reading ? "Reading the format…" : "Read my format"}
                </Btn>
                <button
                  type="button"
                  onClick={() => void trySample()}
                  disabled={reading}
                  className="text-xs font-semibold underline underline-offset-4 disabled:opacity-50"
                >
                  No quiz handy? Try a sample
                </button>
                <span className="text-xs leading-[1.7] text-muted">
                  Your text goes to this app&apos;s AI service (named on the home page). Nothing is stored here.
                </span>
              </div>
              {readNotice ? (
                <p className="mt-3 rounded-[14px] border-[1.5px] border-ink/20 bg-surface px-3.5 py-2.5 text-xs font-semibold leading-[1.7] text-muted">
                  {readNotice}
                </p>
              ) : null}
              {sampleRead && !reading ? (
                <div className="pop mt-3 flex flex-wrap items-center gap-3">
                  <Btn onClick={() => void start("test")} trailing="→">
                    Make a test in this format
                  </Btn>
                  <span className="text-xs leading-[1.7] text-muted">
                    The profile on the right is what it read from the sample.
                  </span>
                </div>
              ) : null}
              {profile.source === "fallback" ? (
                <div className="pop mt-3 rounded-[14px] border-2 border-warn bg-warn-soft px-3.5 py-2.5 text-xs font-semibold leading-[1.6] text-warn">
                  We could not read the pasted format, so this is the nearest preset. Edit the
                  profile below.
                </div>
              ) : null}
            </Panel>

            <Panel innerClassName="p-4 sm:p-6">
              <p className="eyebrow">Profile</p>
              <p className="mt-1.5 text-xs leading-[1.7] text-muted">
                This is what the writer copies. Change anything.
              </p>
              <ProfileEditor profile={profile} onChange={setProfile} />
            </Panel>
          </div>
        ) : null}
      </main>

      {customizeOpen ? (
        <div
          ref={dialogRef}
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-end justify-center p-3 outline-none sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Make your own test"
        >
          <button
            type="button"
            tabIndex={-1}
            className="absolute inset-0 cursor-default bg-black/40"
            aria-label="Close make your own menu"
            onClick={closeCustomize}
          />
          <Panel
            className="pop relative max-h-[90vh] w-full max-w-lg overflow-y-auto"
            innerClassName="p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="eyebrow">Make your own</p>
                <p className="mt-1 font-display text-2xl font-bold leading-tight">
                  Set your test
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label="Close make your own menu"
                onClick={closeCustomize}
              >
                ×
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {(["test", "drill"] as Mode[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setMode(option)}
                  aria-pressed={mode === option}
                  className={`toy-tile !justify-start ${mode === option ? "is-active" : ""}`}
                >
                  <span className="font-display text-[15px] font-bold leading-tight">
                    {option === "test" ? "Practice test" : "Adaptive drill"}
                  </span>
                  <span className="text-[11px] leading-[1.5] text-muted">
                    {option === "test" ? "Mixed skills, one score." : "Two right, harder."}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-bold text-muted">
                <span>Topics</span>
                <span className="nums">{topics.length} / 6</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold leading-[1.5] text-muted">
                Optional. Add subjects and the writer keeps the questions on them.
              </p>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={topicDraft}
                  onChange={(event) => setTopicDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      addTopic();
                    }
                  }}
                  maxLength={40}
                  placeholder="e.g. photosynthesis"
                  aria-label="Add a topic"
                  className="field min-w-0 flex-1"
                />
                <Btn
                  variant="secondary"
                  onClick={addTopic}
                  disabled={!topicDraft.trim() || topics.length >= 6}
                >
                  Add
                </Btn>
              </div>
              {topics.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {topics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => removeTopic(topic)}
                      className="pill pill-soft cursor-pointer"
                      aria-label={`Remove ${topic}`}
                    >
                      {topic}
                      <span className="ml-1" aria-hidden="true">
                        ×
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-bold text-muted">
                <label htmlFor="material-link">Notes or slides link</label>
                <span>Optional</span>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold leading-[1.5] text-muted">
                Paste a Google Docs or Slides link shared as &ldquo;Anyone with the link&rdquo;. Questions stay on
                what it covers, in your teacher&rsquo;s format. Its text goes to the AI to write questions; nothing is
                stored.
              </p>
              {material ? (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-[12px] border-[1.5px] border-ink bg-honey-soft px-3 py-2 text-xs font-semibold">
                  <span className="min-w-0 truncate">
                    {material.kind}: {material.title} · <span className="nums">{material.words}</span> words
                    {material.trimmed ? " (first part used)" : ""}
                  </span>
                  <button
                    type="button"
                    className="shrink-0 font-bold underline underline-offset-2"
                    onClick={() => setMaterial(null)}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div className="mt-2 flex gap-2">
                  <input
                    id="material-link"
                    type="url"
                    inputMode="url"
                    value={linkDraft}
                    onChange={(event) => setLinkDraft(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void loadLink();
                      }
                    }}
                    placeholder="https://docs.google.com/presentation/d/…"
                    aria-describedby={linkError ? "material-error" : undefined}
                    className="field min-w-0 flex-1"
                  />
                  <Btn variant="secondary" onClick={() => void loadLink()} disabled={!linkDraft.trim() || linkLoading}>
                    {linkLoading ? "Reading…" : "Use"}
                  </Btn>
                </div>
              )}
              {material && profile.source === "preset" && ["SAT", "ACT", "MCAT"].includes(profile.name) ? (
                <p className="mt-1.5 text-[11px] font-semibold leading-[1.5] text-muted">
                  Your format is {profile.name}, so questions will look like {profile.name} items. For class notes, read
                  your teacher&rsquo;s quiz in Edit first, or pick a classroom format.
                </p>
              ) : null}
              {linkError ? (
                <p id="material-error" role="alert" className="mt-1.5 text-[11px] font-semibold leading-[1.5] text-warn">
                  {linkError}
                </p>
              ) : null}
            </div>

            {mode === "test" ? (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-muted">Questions</span>
                <div className="flex gap-1.5">
                  {[3, 5, 10].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCount(value)}
                      aria-pressed={count === value}
                      className={`nums rounded-full border-[1.5px] border-ink px-3 py-1 text-xs font-extrabold transition-colors duration-200 ${
                        count === value
                          ? "bg-honey text-[color:var(--on-accent)]"
                          : "bg-elevated text-muted hover:text-ink"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {mode === "test" ? (
              <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 text-xs font-bold text-muted">
                <span>Timer and auto-submit</span>
                <span className="relative inline-flex">
                  <input
                    type="checkbox"
                    checked={timed}
                    onChange={(event) => setTimed(event.target.checked)}
                    className="peer sr-only"
                  />
                  <span className="h-5 w-9 rounded-full border-[1.5px] border-ink bg-surface transition-colors duration-200 peer-checked:bg-honey peer-focus-visible:ring-2 peer-focus-visible:ring-ink/40" />
                  <span className="pointer-events-none absolute left-[3px] top-[3px] h-[14px] w-[14px] rounded-full border-[1.5px] border-ink bg-elevated transition-transform duration-200 peer-checked:translate-x-4" />
                </span>
              </label>
            ) : null}

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs font-bold text-muted">
                <span>Difficulty</span>
                <span className="nums text-ink">{difficulty} / 10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                step={1}
                value={difficulty}
                onChange={(event) => setDifficulty(Number(event.target.value))}
                className="mt-2 w-full"
                aria-label="Difficulty"
              />
              <div className="flex justify-between text-[10px] font-bold text-muted">
                <span>easy</span>
                <span>hard</span>
              </div>
            </div>

            <p className="mt-3 text-xs font-semibold leading-relaxed text-muted">
              {mode === "test"
                ? `${count} questions · about ${Math.round(
                    (count * profile.secondsPerQuestion) / 60,
                  )} min · ${profile.name}`
                : `Starts at level ${difficulty} · moves after every answer`}
            </p>

            <Btn
              className="mt-4 w-full"
              onClick={() => {
                setCustomizeOpen(false);
                start(mode);
              }}
              disabled={phase === "loading"}
              trailing="→"
            >
              {phase === "loading"
                ? "Writing and checking…"
                : mode === "test"
                  ? "Start test"
                  : "Start drill"}
            </Btn>
          </Panel>
        </div>
      ) : null}

      {tab === "test" && (phase === "test" || phase === "drill" || phase === "study") ? null : (
        <Dock active={tab} hasResults={session !== null} onTab={setTab} />
      )}
    </div>
  );
}

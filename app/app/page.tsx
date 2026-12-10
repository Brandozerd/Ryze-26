"use client";
import { useEffect, useState } from "react";

type Q = { type: "mcq" | "short" | "apply"; prompt: string; options: string[] | null; answer: string; hint: string };
type Lesson = { title: string; explanation: string; svg: string | null; question: Q };
type Stats = Record<string, { right: number; total: number }>;

const GOAL = 6; // micro-lessons per session

export default function Learn() {
  const [topic, setTopic] = useState("");
  const [drawings, setDrawings] = useState(true);
  const [started, setStarted] = useState(false);
  const [difficulty, setDifficulty] = useState(1);
  const [streak, setStreak] = useState(0);
  const [stats, setStats] = useState<Stats>({});
  const [covered, setCovered] = useState<string[]>([]);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<{ correct: boolean; feedback: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [spend, setSpend] = useState({ usd: 0, calls: 0, ms: 0 });
  // Accuracy per question type persists across sessions so steering has real data.
  useEffect(() => { const s = localStorage.getItem("tb-stats"); if (s) setStats(JSON.parse(s)); }, []);
  useEffect(() => { if (Object.keys(stats).length) localStorage.setItem("tb-stats", JSON.stringify(stats)); }, [stats]);
  const track = (u?: { usd: number; ms: number }) => u && setSpend((p) => ({ usd: p.usd + u.usd, calls: p.calls + 1, ms: p.ms + u.ms }));

  async function load(diff: number, struggled?: string) {
    setBusy(true); setLesson(null); setResult(null); setAnswer(""); setShowHint(false);
    const r = await fetch("/api/lesson", {
      method: "POST",
      body: JSON.stringify({ topic, difficulty: diff, drawings, covered, stats, struggled }),
    });
    const l = await r.json(); track(l.usage); setLesson(l); setBusy(false);
  }

  async function check(choice?: string) {
    if (!lesson) return;
    const given = choice ?? answer;
    setBusy(true);
    let res: { correct: boolean; feedback: string };
    if (lesson.question.type === "mcq") {
      const ok = given === lesson.question.answer;
      res = { correct: ok, feedback: ok ? "Nice — exactly right." : `Not quite. The answer is “${lesson.question.answer}”.` };
      setAnswer(given);
    } else {
      const r = await fetch("/api/grade", { method: "POST", body: JSON.stringify({ prompt: lesson.question.prompt, answer: lesson.question.answer, response: given }) });
      res = await r.json(); track((res as any).usage);
    }
    const t = lesson.question.type;
    setStats((s) => ({ ...s, [t]: { right: (s[t]?.right ?? 0) + (res.correct ? 1 : 0), total: (s[t]?.total ?? 0) + 1 } }));
    setResult(res); setBusy(false);
  }

  function next() {
    if (!lesson || !result) return;
    let diff = difficulty, st = streak, struggled: string | undefined;
    if (result.correct) {
      setCovered((c) => [...c, lesson.title]);
      st += 1;
      if (st >= 2 && diff < 5) { diff += 1; st = 0; } // two in a row → harder
    } else {
      st = 0; diff = Math.max(1, diff - 1); struggled = lesson.title; // wrong → easier, re-teach
    }
    setDifficulty(diff); setStreak(st);
    if (result.correct && covered.length + 1 >= GOAL) { setDone(true); return; }
    load(diff, struggled);
  }

  if (!started) return (
    <main>
      <h1>Teach-Back</h1>
      <p className="sub">Bite-sized lessons that adapt to you. Then prove it by teaching it back.</p>
      <input placeholder="What do you want to learn? e.g. Photosynthesis" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
        <input type="checkbox" style={{ width: "auto", margin: 0 }} checked={drawings} onChange={(e) => setDrawings(e.target.checked)} />
        Teach me with drawings
      </label>
      <button disabled={!topic.trim()} onClick={() => { setStarted(true); load(1); }}>Start learning</button>
    </main>
  );

  if (done) return (
    <main>
      <div className="card">
        <h2>🎉 You learned {covered.length} ideas about {topic}</h2>
        <ul>{covered.map((c, i) => <li key={i}>{c}</li>)}</ul>
        <p>Reached level <b>{difficulty}/5</b>. Now lock it in — explain it to a confused classmate.</p>
        <button onClick={() => (location.href = `/teach?topic=${encodeURIComponent(topic)}`)}>Teach it back →</button>
      </div>
    </main>
  );

  return (
    <main>
      <div className="progress"><div style={{ width: `${(covered.length / GOAL) * 100}%` }} /></div>
      <p className="sub">{topic} · Level {difficulty}/5 · {covered.length}/{GOAL} learned</p>
      {busy && !lesson && <div className="card">Preparing your next idea…</div>}
      {lesson && <div className="card">
        <h2 style={{ marginTop: 0 }}>{lesson.title}</h2>
        {lesson.svg && <img className="drawing" alt={lesson.title} src={`data:image/svg+xml;utf8,${encodeURIComponent(lesson.svg)}`} />}
        <p style={{ fontSize: 18, lineHeight: 1.5 }}>{lesson.explanation}</p>
        <hr />
        <p><b>{lesson.question.prompt}</b></p>
        {lesson.question.type === "mcq" && lesson.question.options ? (
          <div className="opts">{lesson.question.options.map((o) => (
            <button key={o} className={`ghost ${result && o === lesson.question.answer ? "right" : ""} ${result && o === answer && !result.correct ? "wrong" : ""}`}
              disabled={!!result || busy} onClick={() => check(o)}>{o}</button>
          ))}</div>
        ) : (
          <textarea rows={3} placeholder="Your answer…" value={answer} disabled={!!result} onChange={(e) => setAnswer(e.target.value)} />
        )}
        {!result && <div className="row">
          {lesson.question.type !== "mcq" && <button disabled={busy || !answer.trim()} onClick={() => check()}>Check</button>}
          <button className="ghost" onClick={() => setShowHint(true)}>Hint</button>
        </div>}
        {showHint && !result && <p className="sub">💡 {lesson.question.hint}</p>}
        {result && <>
          <p className={result.correct ? "ok" : "bad"}><b>{result.correct ? "✓ " : "✗ "}</b>{result.feedback}</p>
          <button onClick={next}>{result.correct ? "Next idea →" : "Explain it another way →"}</button>
        </>}
      </div>}
      <p className="sub" style={{ marginTop: 16, fontSize: 12 }}>
        {spend.calls} AI calls · ${spend.usd.toFixed(4)} · avg {spend.calls ? Math.round(spend.ms / spend.calls) : 0} ms
      </p>
    </main>
  );
}

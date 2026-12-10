"use client";
import { useEffect, useState } from "react";
import { pickCard } from "../lib/fallback-deck";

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
  const [notes, setNotes] = useState("");
  const [offline, setOffline] = useState(false);
  const [seenNotice, setSeenNotice] = useState(true);
  useEffect(() => { setSeenNotice(localStorage.getItem("tb-notice") === "1"); }, []);
  const [spend, setSpend] = useState({ usd: 0, calls: 0, ms: 0 });
  // Accuracy per question type persists across sessions so steering has real data.
  useEffect(() => { const s = localStorage.getItem("tb-stats"); if (s) setStats(JSON.parse(s)); }, []);
  useEffect(() => { if (Object.keys(stats).length) localStorage.setItem("tb-stats", JSON.stringify(stats)); }, [stats]);
  const track = (u?: { usd: number; ms: number }) => u && setSpend((p) => ({ usd: p.usd + u.usd, calls: p.calls + 1, ms: p.ms + u.ms }));

  async function load(diff: number, struggled?: string, done: string[] = covered, off: boolean = offline) {
    setBusy(true); setLesson(null); setResult(null); setAnswer(""); setShowHint(false);
    try {
      if (off) throw new Error("offline");
      const r = await fetch("/api/lesson", {
        method: "POST",
        body: JSON.stringify({ topic, notes, difficulty: diff, drawings, covered: done, stats, struggled }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const l = await r.json(); track(l.usage); setLesson(l);
    } catch {
      // AI unreachable: keep the same adaptive rules running on the built-in deck.
      setOffline(true);
      const c = pickCard(diff, done, struggled);
      if (c) setLesson(c); else setDone(true);
    }
    setBusy(false);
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
      try {
        if (offline) throw new Error("offline");
        const r = await fetch("/api/grade", { method: "POST", body: JSON.stringify({ prompt: lesson.question.prompt, answer: lesson.question.answer, response: given }) });
        if (!r.ok) throw new Error(String(r.status));
        res = await r.json(); track((res as any).usage);
      } catch {
        const key = lesson.question.answer.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
        const ok = key.some((w) => given.toLowerCase().includes(w));
        res = { correct: ok, feedback: ok ? "Looks right." : `Model answer: ${lesson.question.answer}` };
      }
    }
    const t = lesson.question.type;
    setStats((s) => ({ ...s, [t]: { right: (s[t]?.right ?? 0) + (res.correct ? 1 : 0), total: (s[t]?.total ?? 0) + 1 } }));
    setResult(res); setBusy(false);
  }

  function next() {
    if (!lesson || !result) return;
    let diff = difficulty, st = streak, struggled: string | undefined, newCovered = covered;
    if (result.correct) {
      newCovered = [...covered, lesson.title]; setCovered(newCovered);
      st += 1;
      if (st >= 2 && diff < 5) { diff += 1; st = 0; } // two in a row → harder
    } else {
      st = 0; diff = Math.max(1, diff - 1); struggled = lesson.title; // wrong → easier, re-teach
    }
    setDifficulty(diff); setStreak(st);
    if (result.correct && newCovered.length >= GOAL) { setDone(true); return; }
    load(diff, struggled, newCovered);
  }

  if (!started) return (
    <main>
      <h1>Sketchy</h1>
      <p className="sub">Paste your notes. Learn them as 30-second sketch lessons that get harder when you're cruising and simpler when you slip.</p>
      {!seenNotice && <div className="card" role="note">
        <b>What Sketchy stores:</b> nothing on our servers. Your progress stays in this browser only. Your topic and pasted notes are sent to Anthropic's Claude AI to make your cards; don't paste anything private.
        <div style={{ marginTop: 8 }}><button onClick={() => { localStorage.setItem("tb-notice", "1"); setSeenNotice(true); }}>Got it</button></div>
      </div>}
      <input placeholder="Topic, e.g. AP Bio: cellular respiration" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <textarea rows={5} placeholder="(Optional) paste your class notes or slide text" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 16 }}>
        <input type="checkbox" style={{ width: "auto", margin: 0 }} checked={drawings} onChange={(e) => setDrawings(e.target.checked)} />
        Teach me with drawings
      </label>
      <div className="row">
        <button disabled={!topic.trim()} onClick={() => { setStarted(true); load(1); }}>Start learning</button>
        <button className="ghost" onClick={() => { setTopic("AP Bio: cellular respiration"); setOffline(true); setStarted(true); load(1, undefined, [], true); }}>Try offline demo</button>
        <button className="ghost" onClick={() => { localStorage.clear(); location.reload(); }}>Reset my data</button>
      </div>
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
      <p className="sub">{topic} · Level {difficulty}/5 · {covered.length}/{GOAL} learned{offline ? " · offline deck" : ""}</p>
      {busy && !lesson && <div className="card">Preparing your next idea…</div>}
      {lesson && <div className="card">
        <h2 style={{ marginTop: 0 }}>{lesson.title}</h2>
        {lesson.svg && <img className="drawing" alt={`Sketch: ${lesson.title}`} src={`data:image/svg+xml;utf8,${encodeURIComponent(lesson.svg)}`} />}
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

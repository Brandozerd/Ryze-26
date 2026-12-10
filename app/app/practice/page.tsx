"use client";
import { useEffect, useMemo, useState } from "react";
import { FORMATS, CUSTOM_ID, type FormatProfile } from "../../lib/exam-formats";

type Q = { stem: string; options: string[] | null; answer: string; explanation: string; skill: string; traps: { option: string; trap: string }[] | null };
type Pipeline = { checked: number; passed: number; rejected: { stem: string; reason: string }[] };
type QSet = { passage: string | null; questions: Q[] };
type Item = Q & { passage: string | null };

const LETTERS = "ABCDEFGH";
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

export default function Practice() {
  const [examId, setExamId] = useState("sat");
  const [section, setSection] = useState("");
  const [topic, setTopic] = useState("");
  const [examples, setExamples] = useState("");
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState(5);
  const [mode, setMode] = useState<"drill" | "test">("test");
  const [items, setItems] = useState<Item[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [streak, setStreak] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [cost, setCost] = useState(0);
  const [profile, setProfile] = useState<FormatProfile | null>(null);
  const [pipeline, setPipeline] = useState<Pipeline | null>(null);
  const [reported, setReported] = useState<Record<number, boolean>>({});

  async function loadProfile() {
    setBusy(true); setError("");
    try {
      const r = await fetch("/api/profile", { method: "POST", body: JSON.stringify({ examId, section, examples }) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error ?? "Something went wrong.");
      setCost((c) => c + (data.usage?.usd ?? 0));
      setProfile(data.profile);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }
  const editProfile = (k: keyof FormatProfile, v: string) =>
    setProfile((p) => p && ({ ...p, [k]: k === "traps" || k === "skills" ? v.split(",").map((x) => x.trim()).filter(Boolean) : v }));

  const fmt = FORMATS.find((f) => f.id === examId);

  async function generate(n: number, d: number): Promise<Item[]> {
    const r = await fetch("/api/practice", {
      method: "POST",
      body: JSON.stringify({ examId, section, topic, count: n, difficulty: d, examples, profile }),
    });
    const data = await r.json();
    if (data.rejected) setPipeline({ checked: data.checked ?? data.rejected.length, passed: data.passed ?? 0, rejected: data.rejected });
    if (!r.ok) throw new Error(data.error ?? "Something went wrong.");
    setCost((c) => c + (data.usage?.usd ?? 0));
    return (data.sets as QSet[]).flatMap((s) => s.questions.map((q) => ({ ...q, passage: s.passage })));
  }

  async function start() {
    setBusy(true); setError(""); setAnswers({}); setSubmitted(false); setIdx(0); setStreak(0);
    try {
      const got = await generate(mode === "drill" ? 3 : count, difficulty);
      setItems(got);
      setSecondsLeft(mode === "test" ? got.length * (fmt?.secondsPerQuestion ?? 75) : null);
    } catch (e) { setError((e as Error).message); setItems([]); }
    setBusy(false);
  }

  // Practice-test timer: auto-submits at zero.
  useEffect(() => {
    if (secondsLeft === null || submitted) return;
    if (secondsLeft <= 0) { setSubmitted(true); return; }
    const t = setTimeout(() => setSecondsLeft((s) => (s ?? 0) - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, submitted]);

  const isRight = (i: number) => answers[i] !== undefined && norm(answers[i]) === norm(items[i].answer);

  // Drill: 2 right in a row → harder, a miss → easier; fetch more questions as needed.
  async function drillNext() {
    let d = difficulty, s = streak;
    if (isRight(idx)) { s += 1; if (s >= 2 && d < 10) { d += 1; s = 0; } } else { s = 0; d = Math.max(1, d - 1); }
    setDifficulty(d); setStreak(s);
    if (idx + 1 < items.length && d === difficulty) { setIdx(idx + 1); return; }
    setBusy(true);
    try { const more = await generate(3, d); setItems((it) => [...it, ...more]); setIdx(idx + 1); }
    catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  const report = useMemo(() => {
    if (!submitted) return null;
    const by: Record<string, { right: number; total: number }> = {};
    items.forEach((q, i) => {
      by[q.skill] ??= { right: 0, total: 0 };
      by[q.skill].total++; if (isRight(i)) by[q.skill].right++;
    });
    return { score: items.filter((_, i) => isRight(i)).length, by };
  }, [submitted, items, answers]); // eslint-disable-line react-hooks/exhaustive-deps

  function renderQ(q: Item, i: number, reveal: boolean) {
    const prevPassage = i > 0 && items[i - 1].passage === q.passage;
    return (
      <div className="card" key={i}>
        {q.passage && !prevPassage && <div className="passage">{q.passage}</div>}
        <p className="badge" title="A second AI solved this without the answer key and found no other defensible answer">✓ Verified: blind solve + ambiguity check</p>
        <p><b>{i + 1}.</b> {q.stem}</p>
        {q.options ? (
          <div className="opts" role="radiogroup">
            {q.options.map((o, k) => {
              const picked = answers[i] === o;
              const cls = reveal ? (norm(o) === norm(q.answer) ? "right" : picked ? "wrong" : "") : picked ? "picked" : "";
              return (
                <button key={k} role="radio" aria-checked={picked} className={`ghost ${cls}`} disabled={reveal}
                  onClick={() => setAnswers((a) => ({ ...a, [i]: o }))}>
                  <b>{LETTERS[k]}.</b> {o}
                  {reveal && norm(o) !== norm(q.answer) && q.traps?.find((t) => norm(t.option) === norm(o)) &&
                    <span className="trap">Trap: {q.traps.find((t) => norm(t.option) === norm(o))!.trap}</span>}
                </button>
              );
            })}
          </div>
        ) : (
          <input aria-label={`Answer to question ${i + 1}`} placeholder="Your answer" value={answers[i] ?? ""} disabled={reveal}
            onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))} />
        )}
        {reveal && (
          <p className={isRight(i) ? "ok" : "bad"}>
            {isRight(i) ? "Correct. " : `Answer: ${q.answer}. `}<span style={{ color: "#333" }}>{q.explanation}</span>
            <br /><span className="sub">Skill: {q.skill}</span>{" "}
            <button className="ghost small" disabled={reported[i]} onClick={() => {
              const list = JSON.parse(localStorage.getItem("ff-reports") ?? "[]");
              localStorage.setItem("ff-reports", JSON.stringify([...list, { stem: q.stem, answer: q.answer, at: Date.now() }]));
              setReported((r) => ({ ...r, [i]: true }));
            }}>{reported[i] ? "Reported, thanks" : "Report a problem"}</button>
          </p>
        )}
      </div>
    );
  }

  return (
    <main>
      <h1>Practice</h1>
      <p className="sub">Original practice questions in the style of real exams, at the difficulty you choose. Not affiliated with any test maker; check the official guides for exact formats.</p>

      {!items.length && (
        <div className="card">
          <label>Exam
            <select value={examId} onChange={(e) => { setExamId(e.target.value); setSection(""); setProfile(null); }}>
              {FORMATS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              <option value={CUSTOM_ID}>Custom: paste example questions</option>
            </select>
          </label>
          {fmt && (
            <label>Section
              <select value={section || fmt.sections[0]} onChange={(e) => { setSection(e.target.value); setProfile(null); }}>
                {fmt.sections.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
          )}
          {examId === CUSTOM_ID && (
            <label>Example questions (we copy the format, not the content)
              <textarea rows={6} value={examples} onChange={(e) => setExamples(e.target.value)} />
            </label>
          )}
          {!profile ? (
            <button className="ghost" disabled={busy || (examId === CUSTOM_ID && !examples.trim())} onClick={loadProfile}>
              {busy ? "Reading the format…" : "1. See the format profile"}
            </button>
          ) : (
            <div className="profile" aria-label="Format profile (editable)">
              <p className="sub" style={{ margin: "0 0 8px" }}>Format profile: edit anything; new questions follow it.</p>
              <label>Before the question<input value={profile.stimulus} onChange={(e) => editProfile("stimulus", e.target.value)} /></label>
              <label>Question style<input value={profile.stem} onChange={(e) => editProfile("stem", e.target.value)} /></label>
              <label>Answer choices<input value={profile.choices} onChange={(e) => editProfile("choices", e.target.value)} /></label>
              <label>Wrong-answer traps (comma-separated)<input value={profile.traps.join(", ")} onChange={(e) => editProfile("traps", e.target.value)} /></label>
              <div className="chips">{profile.traps.map((t) => <span key={t} className="chip">{t}</span>)}</div>
              <label>Skills (comma-separated)<input value={profile.skills.join(", ")} onChange={(e) => editProfile("skills", e.target.value)} /></label>
              <div className="chips">{profile.skills.map((t) => <span key={t} className="chip alt">{t}</span>)}</div>
              <button className="ghost small" onClick={() => setProfile(null)}>Reset profile</button>
            </div>
          )}
          <label>Topic (optional)<input placeholder="e.g. hearsay, enzyme kinetics, quadratics" value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
          <label>Difficulty: <b>{difficulty}/10</b>
            <input type="range" min={1} max={10} value={difficulty} onChange={(e) => setDifficulty(+e.target.value)} />
          </label>
          <div className="row" role="radiogroup" aria-label="Mode">
            <button className={mode === "test" ? "" : "ghost"} onClick={() => setMode("test")}>Practice test</button>
            <button className={mode === "drill" ? "" : "ghost"} onClick={() => setMode("drill")}>Adaptive drill</button>
          </div>
          {mode === "test" && <label>Questions<input type="number" min={1} max={20} value={count} onChange={(e) => setCount(+e.target.value)} /></label>}
          <button disabled={busy || (examId === CUSTOM_ID && !examples.trim())} onClick={start}>{busy ? "Writing questions…" : "Start"}</button>
          {error && <p className="bad">{error}</p>}
        </div>
      )}

      {pipeline && (
        <details className="card pipeline">
          <summary>Generated {pipeline.checked} → solved blind → ambiguity check → <b>{pipeline.passed} passed</b>{pipeline.rejected.length ? `, ${pipeline.rejected.length} thrown out` : ""}</summary>
          {pipeline.rejected.length > 0 && <ul>{pipeline.rejected.map((r, k) => <li key={k}><i>{r.stem}…</i><br />{r.reason}</li>)}</ul>}
        </details>
      )}

      {items.length > 0 && mode === "test" && (
        <>
          <p className="sub">{fmt?.name ?? "Custom"} · {section || fmt?.sections[0] || ""} · difficulty {difficulty}/10
            {secondsLeft !== null && !submitted && <> · ⏱ {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}</>}</p>
          {report && (
            <div className="card">
              <div className="score">{report.score}<span style={{ fontSize: 20 }}>/{items.length}</span></div>
              <ul>{Object.entries(report.by).map(([k, v]) => <li key={k}>{k}: {v.right}/{v.total}</li>)}</ul>
              <div className="row">
                <button onClick={() => { setDifficulty(Math.min(10, difficulty + (report.score / items.length >= 0.8 ? 1 : 0))); setItems([]); }}>New test</button>
              </div>
            </div>
          )}
          {items.map((q, i) => renderQ(q, i, submitted))}
          {!submitted && <button onClick={() => setSubmitted(true)}>Submit test</button>}
        </>
      )}

      {items.length > 0 && mode === "drill" && items[idx] && (
        <>
          <p className="sub">Adaptive drill · difficulty {difficulty}/10 · 2 right in a row: harder, a miss: easier</p>
          {renderQ(items[idx], idx, answers[idx] !== undefined && submitted)}
          {!submitted
            ? <button disabled={answers[idx] === undefined} onClick={() => setSubmitted(true)}>Check</button>
            : <button disabled={busy} onClick={() => { setSubmitted(false); drillNext(); }}>{busy ? "Writing next…" : "Next →"}</button>}
          <button className="ghost" style={{ marginLeft: 8 }} onClick={() => setItems([])}>End</button>
        </>
      )}

      <p className="sub" style={{ marginTop: 16, fontSize: 12 }}>AI cost this session: ${cost.toFixed(4)}</p>
    </main>
  );
}

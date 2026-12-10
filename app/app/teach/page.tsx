"use client";
import { useEffect, useRef, useState } from "react";

type Turn = { role: "user" | "assistant"; content: string };
type Report = {
  score: number;
  covered: { concept: string; quote: string }[];
  missed: string[];
  misconceptions: { said: string; correct: string }[];
  nextSteps: string[];
};

export default function Teach() {
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [started, setStarted] = useState(false);
  const [messages, setMessages] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const rec = useRef<any>(null);
  useEffect(() => { const t = new URLSearchParams(location.search).get("topic"); if (t) setTopic(t); }, []);

  async function send() {
    if (!draft.trim()) return;
    const next = [...messages, { role: "user" as const, content: draft.trim() }];
    setMessages(next); setDraft(""); setBusy(true);
    const r = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ topic, notes, messages: next }) });
    const { reply } = await r.json();
    setMessages([...next, { role: "assistant", content: reply }]); setBusy(false);
  }

  async function finish() {
    setBusy(true);
    const r = await fetch("/api/report", { method: "POST", body: JSON.stringify({ topic, notes, messages }) });
    setReport(await r.json()); setBusy(false);
  }

  function toggleMic() {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return alert("Voice not supported in this browser — type instead.");
    if (listening) { rec.current?.stop(); return; }
    const r = new SR(); r.continuous = true; r.interimResults = false; r.lang = "en-US";
    r.onresult = (e: any) => {
      let t = ""; for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript;
      setDraft((d) => (d ? d + " " : "") + t.trim());
    };
    r.onend = () => setListening(false);
    rec.current = r; r.start(); setListening(true);
  }

  if (!started) return (
    <main>
      <h1>Teach-Back</h1>
      <p className="sub">You don't know it until you can teach it.</p>
      <input placeholder="What will you teach? e.g. Photosynthesis" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <textarea rows={6} placeholder="(Optional) paste your class notes so gaps are checked against them" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button disabled={!topic.trim()} onClick={() => { setStarted(true); setMessages([{ role: "assistant", content: `Hey! I totally missed the class on ${topic}. Can you explain it to me?` }]); }}>Start teaching</button>
    </main>
  );

  return (
    <main>
      <h1>Teaching: {topic}</h1>
      <p className="sub">Sam is your confused classmate. Explain until Sam gets it.</p>
      <div className="chat">
        {messages.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.content}</div>)}
        {busy && !report && <div className="msg assistant">…</div>}
      </div>
      {!report && <>
        <div className="row">
          <textarea rows={3} placeholder="Explain it… (or tap the mic)" value={draft} onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <button className="ghost" onClick={toggleMic}>{listening ? "■ Stop" : "🎤 Speak"}</button>
          <button disabled={busy || !draft.trim()} onClick={send}>Send</button>
          <button className="ghost" disabled={busy || messages.length < 3} onClick={finish}>I'm done — grade me</button>
        </div>
      </>}
      {report && "score" in report && (
        <div className="card">
          <div className="score">{report.score}<span style={{ fontSize: 20 }}>/100</span></div>
          <h3 className="ok">Covered</h3>
          <ul>{report.covered.map((c, i) => <li key={i}><b>{c.concept}</b> — “{c.quote}”</li>)}</ul>
          <h3 className="bad">Missed</h3>
          <ul>{report.missed.map((m, i) => <li key={i}>{m}</li>)}</ul>
          {report.misconceptions.length > 0 && <>
            <h3 className="bad">Misconceptions</h3>
            <ul>{report.misconceptions.map((m, i) => <li key={i}>You said “{m.said}” → actually {m.correct}</li>)}</ul>
          </>}
          <h3>Next steps</h3>
          <ol>{report.nextSteps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <button onClick={() => location.reload()}>Teach something else</button>
        </div>
      )}
    </main>
  );
}

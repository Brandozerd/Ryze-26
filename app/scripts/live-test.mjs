// Runs the adaptive loop against the running app (npm run dev) with a simulated learner,
// and appends a log of level, question type, cost and latency to live-test-log.md.
// Usage: node scripts/live-test.mjs [topic] [drawings:true|false]
import fs from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:3000";
const topic = process.argv[2] ?? "Photosynthesis";
const drawings = (process.argv[3] ?? "true") === "true";
// Simulated learner: 1 = answers right, 0 = answers wrong.
const pattern = [1, 1, 1, 1, 0, 1, 1, 0, 1, 1, 1, 1];

async function post(path, body) {
  const r = await fetch(BASE + path, { method: "POST", body: JSON.stringify(body) });
  if (!r.ok) throw new Error(path + " " + r.status + ": " + (await r.text()));
  return r.json();
}

let difficulty = 1, streak = 0, struggled, usd = 0;
const covered = [], stats = {}, rows = [];
for (let i = 0; i < pattern.length && covered.length < 6; i++) {
  const lesson = await post("/api/lesson", { topic, difficulty, drawings, covered, stats, struggled });
  usd += lesson.usage.usd;
  const q = lesson.question;
  const wantRight = pattern[i] === 1;
  let correct, gradeMs = 0;
  if (q.type === "mcq") correct = wantRight;
  else {
    const g = await post("/api/grade", { prompt: q.prompt, answer: q.answer, response: wantRight ? q.answer : "I don't know" });
    usd += g.usage.usd; gradeMs = g.usage.ms; correct = g.correct;
  }
  const prev = stats[q.type] ?? { right: 0, total: 0 };
  stats[q.type] = { right: prev.right + (correct ? 1 : 0), total: prev.total + 1 };
  const row = ["", i + 1, difficulty, lesson.title, q.type, lesson.svg ? "yes" : "no", correct ? "right" : "wrong", lesson.usage.ms + gradeMs, struggled ? "re-teach" : "", ""].join(" | ").trim();
  rows.push(row);
  console.log(row);
  if (correct) {
    covered.push(lesson.title); streak++; struggled = undefined;
    if (streak >= 2 && difficulty < 5) { difficulty++; streak = 0; }
  } else {
    streak = 0; difficulty = Math.max(1, difficulty - 1); struggled = lesson.title;
  }
}

const out = [
  "# Live test: " + topic + " (drawings: " + drawings + ") " + new Date().toISOString(),
  "",
  "| # | Level | Lesson | Q type | Drawing | Result | ms | Note |",
  "|---|---|---|---|---|---|---|---|",
  ...rows,
  "",
  "Total cost: $" + usd.toFixed(4) + " for " + rows.length + " cards. Per type: " + JSON.stringify(stats),
  "",
].join("\n");
fs.appendFileSync("live-test-log.md", out + "\n");
console.log(out);

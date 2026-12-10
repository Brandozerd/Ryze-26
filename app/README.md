# Teach-Back (app)

```bash
cd app && npm install
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env.local
npm run dev   # http://localhost:3000
```
- `app/page.tsx` — UI: topic + notes → chat with "Sam" (voice via browser speech-to-text, Chrome works best) → report.
- `app/api/chat` — Haiku 5.5, low effort, prompt-cached persona + notes.
- `app/api/report` — Sonnet 5.5, structured JSON mastery report.

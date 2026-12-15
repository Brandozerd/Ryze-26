# Format Forge

**Anyone can generate practice questions. Format Forge generates *your* exam.**

Paste a few questions, or upload a PDF or a photo of an old quiz. Format Forge reads the format, shows it as a profile you can edit, then writes new, original practice questions in that same format at the difficulty you choose. Before you see a question, a second AI answers it blind and looks for a second right answer; anything that fails is thrown out.

**Live demo:** https://format-forge-iota.vercel.app
Built for **Ryze Hacks 2026** (AI in Education).

| Upload an old quiz | Watch it check every question | Real math, not raw code |
|---|---|---|
| ![Upload panel](docs/upload-screenshot.png) | ![Checking steps](docs/checking-steps-phone.png) | ![Math rendering](docs/math-render.png) |

## The problem

Students prepare for *their* test: a teacher's quizzes, an AP exam, the MCAT. Practice books and generic AI quiz tools write in their own house style, so the practice doesn't look like the real thing. And when an AI writes a question, nobody checks that its answer key is right.

## How it works

1. **Paste or upload a format.** Two or three questions, a PDF, or a photo of an old quiz. Files are read **on your device**; you review the text and delete names or grades before anything is sent.
2. **Read the profile.** Question style, number of choices, the skills tested and the traps the wrong answers use. Edit any of it.
3. **Practice, checked.** New questions are written at difficulty 1–10. A second AI solves each one without the answer key, and a review looks for a second defensible answer. Both checks run at the same time, and the screen shows each step live. Wrong answers come with a label for the trap they use ("Sign error", "Extreme language") so you learn how tests trick you.

Also: a timed practice test or an adaptive drill (2 right: harder; a miss: easier), results by skill, presets for SAT, ACT, MCAT and classroom quizzes, and study timers that end in a short quiz.

## Does the check work? (honest numbers)

On Dec 15 we generated 25 questions on the live site (free AI mode) and worked out every kept answer by hand ([full write-up](docs/accuracy-check.md)):

- The checker threw out **4 of 25**.
- Of the **21 kept, 18 were correct and unambiguous (86%)**. 3 still had a problem (one factual error, one clear and one debatable second answer).

So the check removes a lot of bad questions, but not all. Treat these as extra practice, and use official practice tests (College Board Bluebook, AAMC, ACT) to measure readiness. We do not claim the scores predict your real exam.

## Built with

- **Next.js 16**, React 19, Tailwind CSS 4, deployed on **Vercel**
- **AI:** Anthropic Claude (Sonnet to write, Haiku to check) by default; free modes on **Groq** (`openai/gpt-oss-120b`) and **NVIDIA** (GLM-5.3 Flash + Nemotron Lightning). The live demo runs on Groq's free tier.
- **pdf.js** and **Tesseract.js** to read PDFs and photos in the browser; **KaTeX** for math

## Run it locally

```bash
cd app
npm install
npm run dev
```

Open http://localhost:3000. With no key it serves a small built-in sample set and says so on screen. To turn on the AI, copy `app/.env.example` to `app/.env.local` and add a key (see [app/README.md](app/README.md) for Claude, Groq and NVIDIA).

## Known limits

- Handwriting and blurry photos read poorly; scanned PDFs often have no text (the app says to take a photo instead). PDFs: first 6 pages.
- The free AI mode writes easier questions than the requested difficulty and is rate-limited (about 8,000 tokens a minute on Groq), so heavy use can slow down or show questions labelled *not checked*.
- About 1 in 7 kept questions had a problem in our sample (see above).
- Your pasted or uploaded text goes to the AI provider named on the home page. Nothing is stored on our server; progress stays in your browser.
- Names like SAT, ACT and MCAT describe formats only. Format Forge is not affiliated with any test maker and never reproduces official questions.

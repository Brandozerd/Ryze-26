# Format Forge

**Every class has its own test. None of them come with practice. Snap an old quiz, get a new one in the same format.**

Upload a photo or PDF of an old quiz, or paste a few questions. Format Forge reads how your teacher writes tests, shows it as a profile you can edit, then writes new practice questions in that format at the difficulty you choose. Before you see a question, a second AI solves it blind and looks for a second right answer; anything that fails is thrown out. When you finish, it tells you what to focus on and drills you on it.

**Try it in 30 seconds:** https://format-forge-iota.vercel.app → **No quiz? Try a sample** → **Make a test in this format**. No sign-up.
Built for **Ryze Hacks 2026** (AI in Education).

| 1. It reads your teacher's format | 2. It checks every question live | 3. It tells you what to fix |
|---|---|---|
| ![Format read from a sample quiz](docs/sample-format-read.png) | ![Checking steps](docs/checking-steps-phone.png) | ![Focus next card](docs/focus-next.png) |

## Early results

- **Our own exam.** We (the founders) usually score 60–70% on our class tests. For a real upcoming exam, we practiced with Format Forge, and every one of us scored between 90 and 100. This is a small result from the people who built it, not a study: we can't separate the app from the fact that we also studied harder. A real comparison against rereading is on our list below.
- **A teacher tried it.** Our AP Computer Science A teacher tried Format Forge and approved it.

## The problem

Most of the tests a high school or college student takes are not the SAT. They are chapter quizzes, unit tests and midterms written by one teacher, in one teacher's style. **Those tests come with no practice material at all.**

So students reread notes, which research shows is one of the weakest ways to study, or ask a chatbot for "practice questions," which come out in the chatbot's style, not the teacher's, and nobody checks that the answer key is right. Paid tutors and prep courses can fix this, but most students can't afford them.

## Why this works

- **Practice testing beats rereading.** Taking practice tests improves later recall more than restudying the same material (the "testing effect"; Roediger & Karpicke, 2006, *Psychological Science*).
- **Practice that matches the real test transfers better.** Memory works best when the way you practice matches the way you're tested ("transfer-appropriate processing"; Morris, Bransford & Franks, 1977).

Format Forge is built on both: lots of practice tests, in the exact form of the real one.

## How it works

1. **Snap, upload or paste a format.** A photo or PDF of an old quiz, or two or three questions. Files are read **on your device**; you review the text and delete names or grades before anything is sent.
2. **Read the profile.** Question style, number of choices, the skills tested and the traps the wrong answers use. Edit any of it.
3. **Practice, checked.** New questions at difficulty 1–10. A second AI solves each one without the answer key while a review looks for a second defensible answer; both run at once and the screen shows each step live. Questions that fail are thrown out before you see them, and **Why it was removed** shows each one with the reason (the blind solver picked a different answer, a second defensible answer, or too close to a question on your own quiz). Question 1 is written and checked on its own, so you can start while the rest are still being checked. If the check removes some, replacements are written and checked so you still get the set you asked for.
4. **Optional: your class notes.** Paste a public Google Docs or Slides link and every question stays on what it covers, still in your teacher's format. Private links get a clear message to share it or upload a PDF instead.
5. **Print it (for teachers too).** One click prints the checked test as a worksheet, with the answer key and explanations on a separate page. A teacher can upload last year's quiz and hand the class fresh practice in the same format.
6. **Focus next.** Your score by skill, your weakest skill, the trap you fell for most (with the question it happened on), and a one-click 4-question drill on that skill. This part uses your own answers, not another AI call, so it's instant and can't make things up.

Also: an adaptive drill (2 right: harder; a miss: easier), presets for SAT, ACT, MCAT and classroom quizzes, study timers that end in a short quiz, a text-size button (3 sizes, saved), and a **Report** button on every question.

## Why not just ask ChatGPT?

| | Chatbot | Format Forge |
|---|---|---|
| Starts from your teacher's actual quiz | You'd have to describe it | Snap a photo; it reads the format |
| Format you can see and edit | No | Profile with skills and traps |
| Answer key checked before you see it | No | Blind solve + second-answer review; failures thrown out |
| Honest about errors | No | Measured, and shown next to the badge |
| Tells you what to study next | Only if you ask | Focus next card + one-click drill |

### What about Khan Academy and Quizlet?

They're great, and we don't try to replace them. **Khan Academy teaches you the material. Quizlet drills the facts. Format Forge practices your teacher's test.**

| | Khan Academy | Quizlet | Format Forge |
|---|---|---|---|
| Teaches a subject from scratch | **Yes**, people-written lessons and videos | Some | No: use Khan for that |
| Flashcards and long-term review | Some | **Yes** | No |
| Practice in *your teacher's* format (wording, choices, traps) | No, its own questions | No, your cards and notes | **Yes** |
| AI answer keys checked by a second AI before you see them, with the reason any were removed | Not applicable (people-written) | Not that we could find | **Yes** |
| Quiz on your own class slides or notes, in that format | No | Notes yes, teacher's format no | **Yes** (public Google Docs or Slides link) |

Based on their public pages as of Dec 16, 2026, as far as we know; tell us if we got something wrong.

### And other study apps?

Some study apps (for example [Studyflash](https://studyflash.com/features/quizzes), [AskSia](https://www.asksia.ai/test-prep), [SceneSnap](https://scenesnap.co/past-exam-generator) and [Foliq](https://foliq.ai/generate/exam/)) also say they write practice in the style of past exams you upload. In a Dec 16 search of their public pages, we found none that describes checking its answer keys before you see them, publishes its error rate, or shows you the format it learned so you can edit it. That checking is what Format Forge is built around. (We read their websites; we did not test their apps.)

## Does the check work? (honest numbers)

On Dec 15 we generated 25 questions on the live site (free AI mode) and worked out every kept answer by hand ([full write-up](docs/accuracy-check.md)):

- The checker threw out **4 of 25**.
- Of the **21 kept, 18 were correct and unambiguous (86%)**. 3 still had a problem (one factual error, one clear and one debatable second answer).

The app says this next to the *Checked* badge. That's why we aim it at class quizzes, where a flawed practice question costs little and there was no practice before, and not at replacing official SAT, ACT or MCAT practice (College Board Bluebook, AAMC, ACT), which you should still use to measure readiness.

## Built to hold up

- **Backup AI provider.** The live demo runs on Groq's free tier. If Groq is rate-limited or down, each call moves to a backup (Claude when its key is set, otherwise NVIDIA) instead of failing.
- **Private by design.** PDFs and photos are read in the browser (pdf.js, Tesseract.js). Only the text you approve (your quiz text, plus a Google Docs or Slides link's text if you add one) is sent to the AI to write and check questions. Nothing is stored on our server; progress stays in your browser.
- **Real math.** KaTeX renders formulas; a repair step keeps LaTeX from breaking the AI's JSON.

## Built with

- **Next.js 16**, React 19, Tailwind CSS 4, deployed on **Vercel**
- **AI:** the live demo runs on **Groq**'s free tier (`openai/gpt-oss-120b` writes and checks), with **NVIDIA** (GLM-5.3 Flash + Nemotron Lightning) as the backup. The code also runs on Anthropic Claude (Sonnet to write, Haiku to check) when a Claude key is set.
- **pdf.js**, **Tesseract.js**, **KaTeX**

## What's next

- **Teachers:** printing a checked worksheet with a key works today. Next is a share link, so a whole class practices the same checked set online.
- **More languages:** read and write quizzes in Spanish and other languages, for students learning in a second language.
- **Measure learning, not just accuracy:** compare quiz scores for students who practiced with Format Forge against rereading. Beyond our own early result above, we haven't done this yet and don't claim more.

## Run it locally

```bash
cd app
npm install
npm run dev
```

Open http://localhost:3000. With no key it serves a small built-in sample set and says so on screen. To turn on the AI, copy `app/.env.example` to `app/.env.local` and add a key (see [app/README.md](app/README.md) for Claude, Groq and NVIDIA).

## Known limits

- About 1 in 7 kept questions had a problem in our sample (see above).
- Handwriting and blurry photos read poorly; scanned PDFs often have no text (the app says to take a photo instead). PDFs: first 6 pages.
- The free AI mode writes easier questions than the requested difficulty and is rate-limited; the NVIDIA backup is slow (minutes, not seconds).
- Your pasted or uploaded text goes to the AI provider named on the home page.
- Names like SAT, ACT and MCAT describe formats only. Format Forge is not affiliated with any test maker and never reproduces official questions.

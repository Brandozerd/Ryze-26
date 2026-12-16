# Devpost write-up (draft, paste and edit)

Devpost's standard sections, filled in and ready to paste. Rewrite anything in your own words.

**Optional, only if real:** if classmates tried it, add one line under *Accomplishments*, like: "N classmates tried it on a real quiz; X said it matched their teacher's style." If you have a real story of a quiz that went badly because the practice didn't match, add one sentence to *Inspiration*. Never put in numbers or quotes you didn't actually get.

**Tagline (one line):** Snap an old quiz, get a new one in the same format. Every answer is checked by a second AI; about 86% fully right in our test.

**Try it:** https://format-forge-iota.vercel.app → *No quiz? Try a sample* → *Make a test in this format* (30 seconds, no sign-up)

---

## Inspiration

Most of the tests we take aren't the SAT. They're chapter quizzes and unit tests written by one teacher, in one teacher's style, and they come with no practice at all. So we reread our notes (one of the weakest ways to study) or ask a chatbot for practice questions that look nothing like our teacher's and might have the wrong answer key.

## What it does

- **Reads your teacher's format** from a photo, a PDF or pasted questions, and shows it as a profile you can edit: question style, choices, skills tested, and the traps the wrong answers use.
- **Writes new practice questions** in that format, at difficulty 1–10.
- **Checks every question before you see it.** A second AI solves it without the answer key while a review looks for a second right answer. Failures are thrown out and replaced, and *Why it was removed* shows each one with the reason. In our hand check, about 86% of kept questions were fully right, and the app says so.
- **Stays on your class material.** Paste a public Google Docs or Slides link and the questions stay on what it covers, in your teacher's format. Questions that copy your own quiz are blocked, so you practice the skill, not memory.
- **Prints for teachers.** One click makes a worksheet with an answer key on a separate page.
- **Tells you what to fix.** After the test, a *Focus next* card names your weakest skill and the trap you fell for most, and one tap starts a drill on just that skill.

## How we built it

Next.js 16, React 19 and Tailwind on Vercel. Photos and PDFs are read in the browser (Tesseract.js, pdf.js), so files never leave your device; you review the text before anything is sent. The AI writes questions as JSON, then two checks run in parallel and stream progress to the screen. The live demo runs on Groq's free tier, with an automatic backup provider if Groq is rate-limited; the code also runs on Claude. KaTeX renders math.

## Challenges we ran into

- **AI answer keys are sometimes wrong.** That's why we built the blind-solve check. Then we measured it ourselves instead of assuming it works.
- **Math broke the AI's JSON** (LaTeX backslashes), so we wrote a repair step.
- **Free AI tiers rate-limit hard**, so we added retries and a backup provider so a busy demo doesn't fail.

## Accomplishments we're proud of

- We hand-checked every kept question from a 25-question live run: the checker removed 4, and **18 of the 21 kept were fully correct (86%)**. We show that number in the app, right next to the *Checked* badge.
- The first checked question shows up in about 3 seconds, and the full set in about 6–15.

## What we learned

"AI-generated" isn't the hard part; "AI-generated and correct" is. Other study apps also make practice from past exams, but we couldn't find one that says how it checks its answer keys, so that's what we focused on. Being honest about the error rate made the product better: it's why we pointed it at class quizzes, where there was no practice before, instead of trying to replace official SAT or MCAT practice.

## What's next for Format Forge

- **Teachers:** printing works today; next is a share link so a whole class practices the same checked set.
- **More languages**, for students learning in a second language.
- **Measure learning:** compare quiz scores for students who practiced with Format Forge against students who reread their notes.

## Built with

nextjs, react, typescript, tailwindcss, vercel, anthropic-claude, groq, nvidia, pdf.js, tesseract.js, katex

## Why it works (optional, if there's room)

Practice testing improves later recall more than rereading (Roediger & Karpicke, 2006). Practice that matches the format of the real test transfers better (Morris, Bransford & Franks, 1977).

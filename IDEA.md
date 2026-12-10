# Sketchy: the tutor that draws, and keeps you at 85%

**Event:** Ryze Hacks 2026 (online, Dec 10-17; judged on a 3-min demo video + write-up, rubric in `docs/ryze-rubric.md`) · **Theme:** AI in Education, blended with Accessible Education · **Users:** high school and college students (AP / intro college STEM first)

## One line
Paste your class notes, and Sketchy teaches them back as 30-second sketch lessons, tuning difficulty so you get about 85% right: hard enough to stay focused, easy enough to keep going.

## The problem
- Students study by re-reading notes and slides. It feels productive but isn't (passive review).
- Practice that's too easy is boring; too hard and they quit. Nobody tunes it to *them*.
- Visual learners get walls of text; most AI tutors are chat boxes.

## The insight
Wilson, Shenhav, Straccia & Cohen (2019), "The Eighty Five Percent Rule for optimal learning", *Nature Communications* 10, 4646. Their result is theoretical (for gradient-descent learners, the ideal error rate is about 15.87%) with simulations and an animal-learning model, not a classroom trial. We use it as a design target, and say so: "Research on learning algorithms suggests a sweet spot near 85% correct; Sketchy aims for it." We do **not** claim proven student outcomes.

## How it works
1. **Start:** pick a topic or paste notes / slide text (e.g. "AP Bio: cellular respiration", "Calc I: chain rule").
2. **Sketch cards:** one idea per card, under 70 words, with a whiteboard sketch that draws itself line by line. Text-only mode for students who prefer it.
3. **One quick check per card:** multiple choice, short answer, or apply-it.
4. **The 85% engine:** two rules, kept separate.
   - **A miss always re-teaches:** the next card redraws the same idea a simpler, different way.
   - **The gauge sets the level:** success rate over the last 6 answers (shown from answer 3). 5 or 6 of 6 right (83%+): level up (deeper concepts, multi-step questions). 4 of 6: hold. 3 or fewer: level down. Before 3 answers: 2 right in a row levels up. Wording stays short at every level.
5. **Learns you:** saves which question types you're strong or weak on, across sessions; mostly plays to strengths, about 1 in 3 questions stretches your weak type.
6. **Recap:** "You learned 6 things in 8 minutes", plus your weakest idea to review tomorrow.

## Why high school + college
- Same pain (exam prep from dense notes), same subjects (AP / intro college STEM).
- Real moment: the night before a quiz, with a stack of lecture slides.
- Pasting their own notes means it teaches *their* class, not generic content.

## Demo video (3 minutes max; target 2:30)
0. (20s) Who it helps and the problem, with a real student quote or our own experience.
1. (10s) "You re-read your notes 3 times. You still bombed the quiz. Re-reading isn't learning."
2. (15s) Paste real AP Bio notes. The first sketch card draws itself: glucose → mitochondria → ATP.
3. (35s) A teammate answers fast; the 85% gauge climbs and cards visibly get harder. They miss one: the next card redraws the idea more simply.
4. (15s) Recap: "6 ideas, 8 minutes, weakest: electron transport chain."
5. (15s) "Learning research points to a sweet spot near 85% correct. Sketchy aims to keep you there."
6. (40s) Text-only mode and dyslexia-friendly font for different learners; how it works (diagram: notes → Claude → card → gauge); tools and models used.

## Competitors and our gap (from our own use of these products; to double-check before the pitch)
| Product | What it does | Gap |
|---|---|---|
| Quizlet | Flashcards, AI study sets | Text only, no difficulty tuning to a target |
| Khanmigo | Chat tutor | Chat box, fixed curriculum, not your notes |
| Duolingo | Adaptive bite-size lessons | Languages and math only, not your class |
| NotebookLM | Turns notes into summaries / audio | Passive; no practice loop |

## Scope (8 days)
- **Must:** paste notes or pick topic, sketch cards, one check per card, 85% gauge and difficulty engine, recap.
- **Should:** self-drawing animation, per-type learning saved across sessions, text-only mode.
- **Accessibility (Design + Accessible Education):** text-only mode, dyslexia-friendly font toggle, read-aloud for cards, keyboard-only use, alt text on every sketch.
- **Won't:** accounts, teacher dashboard, mobile app, Teach-Back finale (stretch only).

## Student data (prototype)
- No accounts, no names, no email. Progress is saved only in the browser (localStorage) on the student's own device.
- Pasted notes are sent to the AI to make cards and are not stored by us.
- A "Reset my data" button deletes everything. A one-line notice on first open says what is saved and where.

## Path after the hackathon
Free for students; a later school plan (teacher view of class weak spots) would pay for it. AI cost is estimated at about $0.015 per text-only session and $0.12 with drawings (see PLAN.md), to be replaced by measured numbers.

## Current status
Started Dec 10 (allowed: all work must start during the event). A Next.js prototype of the card, check and adaptive loop compiles and records cost and latency per AI call. It has **not yet been run on live AI calls** (waiting on an API key); a script (`app/scripts/live-test.mjs`) is ready to log a live run as soon as the key is in.

## Biggest risks (test first)
1. **Sketch quality:** test AI drawings on 5 topics by end of day 2. Fallback: text cards.
2. **The gauge needs a few answers:** rules drive the first 3 cards, the gauge takes over after; rehearse the demo run.
3. **Latency:** pre-load the next card while the student answers.

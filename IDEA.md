# Sketchy: paste your notes, learn them as sketches that adapt to you

**Event:** Ryze Hacks 2026 (online, Dec 10-17; judged on a 3-min demo video + write-up, rubric in `docs/ryze-rubric.md`) · **Theme:** AI in Education, blended with Accessible Education · **Users:** high school and college students (AP / intro college STEM first)

## One line
Paste your class notes, and Sketchy teaches them back as 30-second sketch lessons that get harder when you're cruising and simpler the moment you slip.

## The problem
- Students study by re-reading notes and slides. It feels productive but isn't (passive review).
- Practice that's too easy is boring; too hard and they quit. Nobody tunes it to *them*.
- Visual learners get walls of text; most AI tutors are chat boxes.

## The insight
Students don't need more content; they need *their* content, at *their* level, in a form they can see. Sketchy turns your own notes into visual micro-lessons and adjusts after every answer. No claims of proven learning gains: we show the adaptation working, not a study.

## How it works
1. **Start:** pick a topic or paste notes / slide text (e.g. "AP Bio: cellular respiration", "Calc I: chain rule").
2. **Sketch cards:** one idea per card, under 70 words, with a whiteboard sketch that draws itself line by line. Text-only mode for students who prefer it.
3. **One quick check per card:** multiple choice, short answer, or apply-it.
4. **Adaptive engine (simple, visible, honest):**
   - **2 right in a row: level up** (deeper ideas, multi-step and apply questions).
   - **A miss: level down, and the next card redraws the same idea a simpler, different way.**
   - A level meter (1-5) shows the student where they are. Wording stays short at every level.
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
3. (35s) A teammate answers fast; the level meter climbs and cards visibly get harder. They miss one: the level drops and the next card redraws the idea more simply.
4. (15s) Recap: "6 ideas, 8 minutes, weakest: electron transport chain."
5. (15s) "Your notes. Your level. Drawn for you."
6. (40s) Text-only mode and dyslexia-friendly font for different learners; how it works (diagram: notes → Claude → card → gauge); tools and models used.

## Competitors and our gap (from our own use of these products; to double-check before the pitch)
| Product | What it does | Gap |
|---|---|---|
| Quizlet | Flashcards, AI study sets | Text cards; no sketch lessons |
| Khanmigo | Chat tutor | Chat box, fixed curriculum, not your notes |
| Duolingo | Adaptive bite-size lessons | Languages and math only, not your class |
| NotebookLM | Turns notes into summaries / audio | Passive; no practice loop |

## Scope (8 days)
- **Must:** paste notes or pick topic, sketch cards, one check per card, adaptive engine and level meter, recap, offline fallback deck.
- **Should:** self-drawing animation, per-type learning saved across sessions, text-only mode.
- **Accessibility (Design + Accessible Education), Should:** text-only mode, dyslexia-friendly font toggle, read-aloud for cards, keyboard-only use, alt text on every sketch.
- **Won't:** accounts, teacher dashboard, mobile app, Teach-Back finale (stretch only).

## Student data (prototype)
- No accounts, no names, no email. Progress is saved only in the browser (localStorage) on the student's own device.
- Topic and pasted notes are sent to a third-party AI (Anthropic's Claude) to make cards; the first-open notice says so and tells students not to paste anything private. We don't store them.
- A "Reset my data" button deletes everything. A one-line notice on first open says what is saved and where.

## Path after the hackathon
Free for students; a later school plan (teacher view of class weak spots) would pay for it. AI cost is estimated at about $0.015 per text-only session and $0.12 with drawings (see PLAN.md), to be replaced by measured numbers.

## Current status (built, Dec 10)
- Built: notes paste, AI lesson + sketch + grading routes, adaptive engine, level meter, per-type stats saved in the browser, cost/latency per call, SVG safety check, first-open data notice, "Reset my data", and an **offline fallback deck** (12 AP Bio cards with simpler re-teach versions) that runs the same adaptive rules when the AI is down.
- **Verified:** the adaptive loop ran end to end in a real browser on the offline deck (`docs/offline-run.md`): level 1→2→3 after correct streaks, a miss dropped it to 2 and re-taught the idea more simply.
- **Not yet verified:** live AI calls (cards, sketches, grading). Waiting on an API key; `app/scripts/live-test.mjs` logs a live run once it's in. If live sketches disappoint by day 2, cards go text-only; if the AI fails during the demo, the offline deck takes over.

## Biggest risks (test first)
1. **Sketch quality:** test AI drawings on 5 topics by end of day 2. Fallback: text cards.
2. **Live AI not yet run:** first task on day 1 once the key is in; the offline deck keeps the demo safe either way.
3. **Latency:** pre-load the next card while the student answers.

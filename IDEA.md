# Sketchy: the tutor that draws, and keeps you at 85%

**Track:** AI in Education · **Users:** high school and college students (AP / intro college STEM first)

## One line
Paste your class notes, and Sketchy teaches them back as 30-second sketch lessons, tuning difficulty so you get about 85% right: hard enough to stay focused, easy enough to keep going.

## The problem
- Students study by re-reading notes and slides. It feels productive but isn't (passive review).
- Practice that's too easy is boring; too hard and they quit. Nobody tunes it to *them*.
- Visual learners get walls of text; most AI tutors are chat boxes.

## The insight
Wilson et al. (2019, *Nature Communications*, "The Eighty Five Percent Rule for optimal learning"): learning is fastest at about 85% success. Sketchy is built around holding each student at that rate.

## How it works
1. **Start:** pick a topic or paste notes / slide text (e.g. "AP Bio: cellular respiration", "Calc I: chain rule").
2. **Sketch cards:** one idea per card, under 70 words, with a whiteboard sketch that draws itself line by line. Text-only mode for students who prefer it.
3. **One quick check per card:** multiple choice, short answer, or apply-it.
4. **The 85% engine:** a live success-rate gauge. Above 85%, the next card gets harder (deeper concepts, multi-step questions). Below, it re-draws the same idea a simpler way. Wording stays short at every level.
5. **Learns you:** saves which question types you're strong or weak on, across sessions; mostly plays to strengths, about 1 in 3 questions stretches your weak type.
6. **Recap:** "You learned 6 things in 8 minutes", plus your weakest idea to review tomorrow.

## Why high school + college
- Same pain (exam prep from dense notes), same subjects (AP / intro college STEM).
- Real moment: the night before a quiz, with a stack of lecture slides.
- Pasting their own notes means it teaches *their* class, not generic content.

## Demo (90 seconds)
1. (10s) "You re-read your notes 3 times. You still bombed the quiz. Re-reading isn't learning."
2. (15s) Paste real AP Bio notes. The first sketch card draws itself: glucose → mitochondria → ATP.
3. (35s) A teammate answers fast; the 85% gauge climbs and cards visibly get harder. They miss one: the next card redraws the idea more simply.
4. (15s) Recap: "6 ideas, 8 minutes, weakest: electron transport chain."
5. (15s) "Science says learning is fastest at 85%. Sketchy keeps you there."

## Competitors and our gap
| Product | What it does | Gap |
|---|---|---|
| Quizlet | Flashcards, AI study sets | Text only, no difficulty tuning to a target |
| Khanmigo | Chat tutor | Chat box, fixed curriculum, not your notes |
| Duolingo | Adaptive bite-size lessons | Languages and math only, not your class |
| NotebookLM | Turns notes into summaries / audio | Passive; no practice loop |

## MVP scope (36h)
- **Must:** paste notes or pick topic, sketch cards, one check per card, 85% gauge and difficulty engine, recap.
- **Should:** self-drawing animation, per-type learning saved across sessions, text-only mode.
- **Won't:** accounts, teacher dashboard, mobile app, Teach-Back finale (stretch only).

## Biggest risks (test first)
1. **Sketch quality:** test AI drawings on 5 topics in the first 6 hours. Fallback: text cards.
2. **85% needs ~5 answers to mean anything:** rehearse the demo run; start the gauge after card 3.
3. **Latency:** pre-load the next card while the student answers.

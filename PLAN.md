# Teach-Back: 36h build plan

## Owners
| Person | Owns | Done when |
|---|---|---|
| A: Frontend | Learn flow UI (`app/app/page.tsx`), report screen, focus and progress polish | A first-time user finishes 6 cards without help |
| B: Backend | API routes, error handling, prefetching the next card, deploy (Vercel) | No card waits over 4s; failures show a retry, never a hang |
| C: AI | Lesson, drawing and grading prompts; runs `app/scripts/live-test.mjs` on 5 topics | Live log shows level rising and falling, and re-teaches that are actually simpler |
| D: Design + pitch | Drawing style in the prompt, slides, demo script, backup video | Rehearsed 3-min pitch and a recorded fallback demo |

## Schedule
| Hours | Milestone |
|---|---|
| 0–6 | Live adaptive loop runs end to end; first `live-test-log.md` committed |
| 6–16 | Prompt tuning on 5 topics; drawing quality pass; error states |
| 16–24 | Teach-Back finale (text first; voice only once text works) |
| 24–26 | **Feature freeze** |
| 26–34 | Polish, deploy, record backup demo, rehearse |
| 34–36 | Submit to Devpost |

## Finale scope (one sentence)
After 6 cards the student types (or speaks, Chrome only) an explanation to "Sam", a confused classmate who asks up to 3 naive questions, then gets a mastery report quoting their own words. Voice is optional; text always works.

## Cost per session (ESTIMATE: replace with live-test numbers)
Prices per 1M tokens: Haiku 5.5 $0.10 in / $0.50 out; Sonnet 5.5 $2 in / $10 out.

| Step | Calls | Model | ~Tokens in / out each | ~Cost |
|---|---|---|---|---|
| Lesson with drawing | 7 | Sonnet | 600 / 1,500 | $0.11 |
| Lesson, text only | 7 | Haiku | 600 / 400 | $0.002 |
| Grade short answer | ~4 | Haiku | 200 / 100 | $0.0003 |
| Teach-Back chat | ~4 | Haiku | 800 / 80 | $0.0005 |
| Mastery report | 1 | Sonnet | 2,000 / 800 | $0.012 |

**About $0.12 per session with drawings, about $0.015 text only.** Drawings are most of the cost; if live numbers are high, try Haiku for drawings and compare quality.

## Adaptation rules
- 2 correct in a row: level +1 (max 5). Wrong: level −1, and the same idea is re-taught a simpler, different way.
- Accuracy per question type is saved in the browser across sessions. The AI steers by type only once a type has at least 3 answers; before that it rotates evenly.

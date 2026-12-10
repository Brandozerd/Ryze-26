# Sketchy: 8-day plan (Ryze Hacks, Dec 10-17, submit by Dec 17 11:45 PM PST)

Scoring: Innovation 20 · Impact 25 · Technical 25 · Design/UX 15 · Presentation 15 (`docs/ryze-rubric.md`).

## Owners
| Person | Owns | Done when |
|---|---|---|
| A: Frontend | Card UI, level meter, recap, accessibility (font toggle, read-aloud, keyboard) | A first-time user finishes 6 cards without help, keyboard-only too |
| B: Backend | API routes, error handling, prefetching next card, deploy (public demo link) | No card waits over 4s; failures show a retry, never a hang |
| C: AI | Lesson, sketch and grading prompts; `app/scripts/live-test.mjs` on 5 topics; API key owner | Live log shows level up, hold and down, and re-teaches that are simpler |
| D: Design + video | Sketch style, visual design, write-up, 3-min demo video | Video and Devpost write-up submitted with Ryze submission ID |

## Schedule
| Day | Milestone |
|---|---|
| 1 (Dec 10) | Idea locked, repo, API key; first live run of the loop |
| 2 | Sketch test on 5 topics: keep sketches or fall back to text |
| 3-4 | Notes paste, adaptive engine polish, recap; deploy a public link |
| 5 | Accessibility pass; 5 classmates test it (watch, don't help) |
| 6 | **Feature freeze**; fix what testers hit |
| 7 | Record and edit the video; write-up; screenshots |
| 8 (Dec 17) | Submit by early afternoon, not 11:45 PM |

## Cost per session (ESTIMATE; replace with live-test numbers)
Haiku 5.5 $0.10 in / $0.50 out per 1M tokens; Sonnet 5.5 $2 / $10.
About $0.12 per session with sketches (7 Sonnet cards ~ $0.11), about $0.015 text-only.

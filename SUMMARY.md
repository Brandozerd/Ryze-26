# Ryze Hacks 2026: project summary (as of Dec 10, Day 1)

## The event
- **Ryze Hacks 2026**, online, **Dec 10–17** (submit by Dec 17, 11:45 PM PST; plan to submit early). Teams up to 4, ages 13–22.
- Divisions by oldest member: Junior (13–15), High School (16–18), Undergrad (19–22). Track prizes (opt in): Best AI in Education, Best Accessible Education, Best Wellbeing & Productivity, Best Design. One prize per project.
- Submit: title and description, **demo video ≤ 3 min**, public repo or demo link, list of tools/AI models, Ryze submission ID.
- **Judging (100):** Innovation 20 · Impact 25 · Technical Execution 25 · Design/UX 15 · Presentation 15. Full rubric: `docs/ryze-rubric.md`.

## Setup done in this repo
- **Skills** in `.claude/skills/` (sources in `.claude/skills/SOURCES.md`): find-skill; ponytail (lean coding); ECC product skills (market-research, product-lens, council, blueprint, frontend-slides, and others); `edu-startup-ideas` (written for this repo); **court** (`alexyc9381/court-skill`), extended with `--hackathon` judges and `--rubric FILE` scoring.
- **Token savers:** subagents run on Haiku (`.claude/settings.json`); rules in `CLAUDE.md`. In the app: Haiku for frequent calls, Sonnet only where quality matters, prompt caching, cost and latency shown per call.

## Ideas we explored, and what the court said
| Idea | Best court result | Why it didn't win |
|---|---|---|
| Teach-Back (explain to a confused AI classmate) | – (council only) | Became a stretch feature |
| Adaptive micro-learning with drawings | Guilty 4–2 | Untested, too broad |
| **Sketchy** (notes → sketch lessons at "85%") | Guilty 4–2, then hung 3–3 | The 85% promise didn't match the engine (we **dropped the 85% claim**); sketches untested |
| 20-idea brainstorm (`IDEAS-20.md`) | – | Panic Button scored highest on paper |
| **Panic Button** (overwhelm → calm → one next task) | 6–0, then 5–1, 5–1, hung 3–3 | One-task apps already exist (Focus One, Recordo); starting from zero; extra twists bloated scope |
| **Format Forge** (practice tests in any exam's format) | **6–0 not guilty** | **Leading choice** |

## Leading choice: Format Forge
**Pitch:** paste example questions in any format (SAT, ACT, MCAT, bar exam, or a teacher's own quiz). It learns the format, shows an editable "format profile", and generates new, original practice questions and tests at a 1–10 difficulty, checking every question before you see it.

**Built and pushed (Day 1)** — `app/app/practice`, `app/app/api/practice`, `app/app/api/profile`, `app/lib/exam-formats.ts`:
- 4 presets plus a custom pasted format; an editable format profile (trap types and skills shown as chips).
- Practice test (timed, auto-submit) and adaptive drill (2 right: harder; a miss: easier); score by skill; explanations.
- **Quality check:** a second AI solves each question blind and checks for a second defensible answer; failures are thrown out. The screen shows "Generated N → solved blind → ambiguity check → X passed, Y thrown out".
- Trap labels on every wrong answer; per-question badge; "Report a problem"; cost tracking.
- Verified in a real browser with **stand-in AI replies** (screenshot: `docs/format-forge-screenshot.png`). **Live AI has not run yet: there's no API key in the build environment.**

Earlier prototype (Sketchy / micro-learning) remains at `app/app/page.tsx` and `app/app/teach`, with an offline fallback deck and a browser-verified offline run (`docs/offline-run.md`).

## Feature trials (same 3 judges each time: Feasibility, Teacher, Edtech Founder)
| Version | Verdict | Total /100 |
|---|---|---|
| **+ Lighter reading** (simpler wording, same skill; ESL/dyslexia) | **3–0** | **64** |
| + Class-calibrated difficulty | 3–0 | 61 |
| + Share a checked set (review before publishing) | 3–0 | 61 |
| + Trap fingerprint | 2–1 | 60 |
| + Twin questions | 3–0 | 60 |
| + Argue the key | 3–0 | 59 |
| + Be the test writer | 3–0 | 58 |
| Mixes of 2–3 unbuilt features | 2–1 either way | 56–61 |

**Lessons:**
- The court penalizes promised-but-unbuilt features. Add one feature at a time, built, not planned.
- The biggest score jumps come from **proof** (a live test, real users), not more ideas.

## Fixes every trial asked for (quick, not done yet)
1. Rename the **"Verified"** badge to **"Checked"** until a live pass rate is measured.
2. Add the **data notice** ("your pasted examples are sent to Anthropic's Claude").
3. Name a **fallback** if the live check fails, and one for when reading a pasted format fails (fall back to the nearest preset).

## Roadmap (cut from the bottom if time slips)
| Day | Work |
|---|---|
| 1 (Dec 10) | Core built ✅ |
| 2 | Quick fixes; **API key → live test on ~50 questions, measure the pass rate**; reviewer spot-check of 20 |
| 3 | **Lighter reading** |
| 4 | Twin questions (paste a missed question → 5 new ones with the same skill and trap); offline demo set |
| 5 | Accessibility (read-aloud, dyslexia font, keyboard); **5–15 classmates test it** |
| 6 | **Feature freeze**; fix what testers hit; share a checked set only if there's time |
| 7 | Video (paste real question → profile → live rejection → twins → lighter reading), write-up, screenshots |
| 8 (Dec 17) | Submit early |

## Score outlook (estimates from the rubric, not court verdicts)
- **Now:** ~56–64 (the AI has never run live, no users yet).
- **Realistic build:** ~80–85. **Max potential:** ~88–93 (Innovation caps around 16–17 in a crowded test-prep market).
- **Rough chances:** with 407 people there are maybe 70–120 submissions, about 25–50 per division. A realistic build has roughly a 35–50% chance of placing top 3 in its division and a 20–30% chance at a track prize. These are guesses.

## Open questions for the team
- **Which division** are we in (oldest member's age)?
- **Who owns what** across the 4 people? (Earlier plans: frontend, backend/deploy, AI/testing, design/video.)
- **API key**: needed to test live. Add `ANTHROPIC_API_KEY` to `app/.env.local` locally, or as an environment variable in the cloud environment.
- Final project name; whether to enter the Accessible Education track (needs lighter reading built).

## Key files
`docs/format-forge-case.md` (latest case and roadmap) · `docs/ryze-rubric.md` · `PANIC.md` · `IDEA.md` (Sketchy) · `IDEAS-20.md` · `PLAN.md` (Sketchy plan) · `IDEAS.md` (first ideas) · `CLAUDE.md` (token rules)

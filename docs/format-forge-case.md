Build and submit "Format Forge" to Ryze Hacks 2026 (AI in Education theme).

Team: up to 4 students. 8 days online (Dec 10-17). Judged on a demo video of up to 3 minutes, a write-up and a repo/demo link. Judges include Ryze's co-founder, software engineers, AI product managers and researchers.

## One line
Give it a few example questions in any test's format (MCAT, bar exam, SAT, ACT, or a teacher's own quizzes) and it learns the format, then generates new, original practice questions and full practice tests in that same format, with a difficulty slider.

## How it works
1. Pick a preset format (SAT, ACT, MCAT, bar exam-style) or paste 3-5 example questions of your own (e.g. your teacher's past quizzes, or freely available official samples you have the right to use).
2. The AI extracts a "format profile": passage length, question stem style, number of answer choices, how wrong answers are built (common traps), topic areas, timing per question. The student sees the profile and can edit it.
3. Generate: single questions, a timed section, or a full practice test, in the same format.
4. Difficulty slider 1-10: changes reasoning steps, trap subtlety and passage density, not just topic. After each answer, the next question adapts (2 right in a row: +1; a miss: -1).
5. Every question has a worked explanation and the reason each wrong answer is tempting.
6. Quality guard (built): a separate AI call solves every question WITHOUT the answer key; if its answer doesn't match the key, or it finds a second defensible option, ambiguity or a factual error, the question is thrown out before the student sees it. The screen shows the pipeline: "Generated 3 → solved blind → ambiguity check → 2 passed, 1 thrown out", with the reason for each rejection. Each shown question carries a "Verified: blind solve + ambiguity check" badge and a "Report a problem" button.
7. Trap labels (built): after answering, every wrong option is labelled with the trap it uses ("Too extreme", "True but irrelevant", "Opposite"), so students learn how tests trick them.
8. Editable format profile (built): before generating, the student sees the profile (before the question, question style, answer choices, trap types as chips, skills as chips) and can edit any field; generation follows the edited profile.
9. Planned for the write-up: generate ~50 questions, report the automated pass rate, and have a pre-med/pre-law reviewer spot-check 20; the video uses team-checked questions and shows one live rejection.

## Honest limits
- Generated questions are original, not copies of official items; we never reproduce copyrighted test content. Names like SAT, ACT, MCAT and bar exam are used only to describe formats; no affiliation.
- We do not claim scores predict the real exam. The write-up tells students to use official practice tests (College Board Bluebook, AAMC) to measure readiness and use this for extra drills. An SAT-prep review found AI-generated SAT tests can look realistic yet test different skills than the official SAT.
- Science and law content can be wrong; the quality guard reduces but cannot eliminate errors.
- Current formats change: the SAT is digital and adaptive since 2024, the LSAT dropped logic games in Aug 2024, and the ACT was shortened with an optional Science section.

## Competitors (Dec 10 search; mostly vendor pages)
Kaplan (MCAT AI tools, 21 practice exams), Achievable (MCAT adaptive plan, $399), Acely (7,500+ SAT questions, adaptive tests), LearnQ.ai (adaptive digital SAT), Varsity Tutors, and many generic AI quiz generators that claim to cover any standardized test. Claimed difference: none we found lets a student paste *any* example questions (including a teacher's own quizzes) and get a visible, editable format profile that drives generation, free, with a quality-check pass.

## Scope (8 days)
- Must (remaining): live-test on real questions and measure pass rate, extraction-failure fallback (fall back to nearest preset), offline sample set for the demo, data notice.
- Should: accessibility (read-aloud, dyslexia font, keyboard pass; Day 5), teacher export as printable quiz, skill tracking across sessions.
- Won't: accounts, score prediction, official content.

## Status (Dec 10, Day 1)
Started Dec 10 (repo's first commit is Dec 10, inside the event). Built and compiling: the practice page with 4 presets (SAT, ACT, MCAT, bar/MBE-style) plus paste-your-own custom format, editable format profile, question/practice-test generation with a 1-10 difficulty scale, timed practice-test mode with auto-submit, adaptive drill (2 right: harder; a miss: easier), per-skill score report, explanations, trap labels, the blind-solve + ambiguity quality check with visible pipeline, verified badges, report button, and cost tracking.
Verified: the full page flow ran in a real browser (Playwright) with stand-in AI responses: editing the profile changed what was sent to the generator, the pipeline showed 3 generated / 2 passed / 1 thrown out with its reason, badges, trap labels, scoring and reporting all worked (screenshot in docs).
NOT yet verified: live AI calls (no API key in the build environment yet), so real question quality and the real rejection rate are unmeasured. No extraction-failure fallback yet beyond "pick a preset" and the error message.

## Data
No accounts; progress saved in the browser. Pasted examples are sent to Anthropic's Claude to build the profile; a notice says so.

## Plan
Day 1 core built (done). Day 2 live AI test + pass-rate measurement + extraction fallback. Day 3-4 offline demo set, data notice, polish. Day 5 accessibility + five classmates prepping for real tests try it. Day 6 freeze. Day 7 video. Day 8 submit early.

## Roadmap after the live test (in order, cut from the bottom)
1. **Same skill, lighter reading (Accessible Education):** one tap rewrites any question in simpler language for ESL or dyslexic students without changing the skill tested; the ambiguity check confirms the correct answer did not change. Entered also for the Best Accessible Education track prize.
2. Twin questions: paste a missed question, get 5 new ones with the same skill and trap.
3. **Share a checked set (reviewed before publishing):** a student turns their own notes or study guide into a practice set and shares it by link with classmates (no accounts, no public feed). Before a link is created, the set must pass review: every question goes through the existing blind-solve and ambiguity check, and an AI screen flags likely copied official test content, personal information (names, grades) and answer keys to real graded assignments; the author sees the report ("2 fixed, 1 removed: looked like a copied SAT item") and approves. Classmates can tap "this helped" or "report"; reported sets are hidden until the author fixes them.

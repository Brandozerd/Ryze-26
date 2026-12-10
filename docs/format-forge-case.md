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
6. Quality guard: a second AI pass checks each question for a single defensible correct answer and factual errors before it is shown; flagged questions are dropped. Students can report a bad question.

## Honest limits
- Generated questions are original, not copies of official items; we never reproduce copyrighted test content. Names like SAT, ACT, MCAT and bar exam are used only to describe formats; no affiliation.
- We do not claim scores predict the real exam. The write-up tells students to use official practice tests (College Board Bluebook, AAMC) to measure readiness and use this for extra drills. An SAT-prep review found AI-generated SAT tests can look realistic yet test different skills than the official SAT.
- Science and law content can be wrong; the quality guard reduces but cannot eliminate errors.
- Current formats change: the SAT is digital and adaptive since 2024, the LSAT dropped logic games in Aug 2024, and the ACT was shortened with an optional Science section.

## Competitors (Dec 10 search; mostly vendor pages)
Kaplan (MCAT AI tools, 21 practice exams), Achievable (MCAT adaptive plan, $399), Acely (7,500+ SAT questions, adaptive tests), LearnQ.ai (adaptive digital SAT), Varsity Tutors, and many generic AI quiz generators that claim to cover any standardized test. Claimed difference: none we found lets a student paste *any* example questions (including a teacher's own quizzes) and get a visible, editable format profile that drives generation, free, with a quality-check pass.

## Scope (8 days)
- Must: 2 presets (SAT Reading/Writing-style, MCAT passage-style) + paste-your-own examples, format profile, question generation, difficulty slider, adaptive next question, explanations, quality-check pass, offline sample set for the demo.
- Should: full timed test mode, more presets (ACT, bar-style), score report by topic, accessibility (read-aloud, dyslexia font).
- Won't: accounts, score prediction, official content.

## Status
Started Dec 10 (repo's first commit is Dec 10, inside the event). Not built. Reuses a same-day Next.js prototype with AI routes, cost tracking, structured-output generation and grading, and an offline fallback deck.

## Data
No accounts; progress saved in the browser. Pasted examples are sent to Anthropic's Claude to build the profile; a notice says so.

## Plan
Day 1-2 format profile + generation live; Day 3 slider + adaptivity + explanations; Day 4 quality-check pass; Day 5 five classmates prepping for real tests try it; Day 6 freeze; Day 7 video; Day 8 submit early.

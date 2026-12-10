# Ryze 2026 — AI for Education Ideas
Team: 4 people · 36 hours · assumed mixed skills (2 full-stack, 1 AI/prompting, 1 design/pitch)

## 1. Ten ideas
| # | Name | User | Painful moment | AI mechanic | Demo moment |
|---|------|------|----------------|-------------|-------------|
| 1 | **Rubber Duck** | College STEM student | Stuck on a problem at 11pm, office hours closed | Socratic tutor that is *forbidden* to give answers; finds your exact misconception from your work photo | Upload messy handwritten work → it circles the wrong step and asks one question |
| 2 | **Office Hours Radar** | Professor / TA | 200 students, no idea who's confused until the exam | Clusters anonymous student questions into a live "confusion map" per lecture | Live audience texts questions → heatmap updates on screen |
| 3 | **Teach-Back** | Any student | Re-reading notes feels like learning but isn't | AI plays a confused classmate; you explain the concept by voice, it grades your gaps | Student explains photosynthesis aloud, AI asks a "dumb" question that exposes the gap |
| 4 | **Lecture → Lab** | Self-learner | Watched a 1hr video, can't apply it | Turns a YouTube lecture into graded hands-on exercises tied to timestamps | Paste URL → 5 exercises with "rewatch 12:31" links |
| 5 | **Bridge** | ESL K-12 student | Understands the math, not the English word problem | Rewrites assignments at the kid's reading level + home language, side-by-side | Same worksheet flips to Spanish + simpler English live |
| 6 | **Rubric Mirror** | Student writing an essay | Gets a B- with no idea why | Grades draft against the teacher's actual rubric, quotes evidence, never rewrites | Paste rubric + draft → line-by-line rubric hits/misses |
| 7 | **IEP Copilot** | Special-ed teacher | Hours adapting each lesson for each IEP | Adapts one lesson plan into N versions per student accommodations | One lesson → 4 adapted versions in 20s |
| 8 | **Exam Autopsy** | Student after a test | Gets test back, just looks at score | Scan graded exam → error taxonomy (careless vs concept) → 3-day fix plan | Photo of a red-marked exam → personalized study plan |
| 9 | **Parent Decoder** | Parent | Can't help with "new math" homework | Explains the method the teacher uses, at parent level, with a script to coach the kid | Parent snaps homework, gets "how to help without giving the answer" |
| 10 | **Study Squad** | Students in a group | Group study turns into chatting | AI moderator assigns roles, quizzes, tracks who's lost | 3 laptops in a live quiz battle with AI ref |

## 2. Scores (1–5)
| Idea | Pain | Novelty | Demo wow | Buildable 36h | Impact story | Total |
|------|------|---------|----------|---------------|--------------|-------|
| 3 Teach-Back | 4 | 4 | 5 | 4 | 4 | **21** |
| 1 Rubber Duck | 5 | 3 | 5 | 4 | 4 | **21** |
| 8 Exam Autopsy | 4 | 4 | 4 | 4 | 4 | **20** |
| 2 Office Hours Radar | 4 | 4 | 5 | 3 | 4 | 20 |
| 6 Rubric Mirror | 4 | 3 | 4 | 5 | 3 | 19 |
| 5 Bridge | 4 | 3 | 4 | 4 | 5 | 20 |
| 7 IEP Copilot | 5 | 4 | 3 | 3 | 5 | 20 |
| 9 Parent Decoder | 3 | 3 | 3 | 5 | 3 | 17 |
| 4 Lecture → Lab | 3 | 2 | 3 | 3 | 3 | 14 |
| 10 Study Squad | 3 | 3 | 4 | 2 | 3 | 15 |

Cut: 4 (crowded: Coursera/NotebookLM), 10 (multiplayer sync too risky in 36h).

## 3. Top 3, honestly
- **Teach-Back** — based on the protégé effect / Feynman technique (real learning science, good for judges). Competitors: Khanmigo, NotebookLM audio — none make *the student* teach. Risk: voice latency; fallback to text.
- **Rubber Duck** — strongest pain, but "AI tutor" is the most crowded category in edtech (Khanmigo, Photomath, Socratic). Needs the misconception-detection twist to stand out.
- **Exam Autopsy** — fresh angle, but needs good handwriting OCR on graded exams; demo can fail on bad photos.

**Council verdict: build Teach-Back**, and steal Exam Autopsy's "gap → plan" ending as the payoff screen.

## 4. Chosen: Teach-Back
**Tagline:** *"You don't know it until you can teach it. Teach-Back gives you a student who won't stop asking why."*

### MVP scope
- **Must:** pick a topic (or paste notes) → AI "classmate" persona → student explains (voice via browser speech-to-text, text fallback) → AI asks 2–3 probing naive questions → mastery report: concepts covered / missed / wrong, with quotes from the student.
- **Should:** upload notes/slides as ground truth so gaps are checked against the course; 2 personas (curious 10-year-old, skeptical classmate); progress over sessions.
- **Won't:** accounts, teacher dashboard, mobile app, custom voice models.

### 36h plan (4 people)
| Hours | Person A (frontend) | Person B (backend) | Person C (AI) | Person D (design/pitch) |
|-------|--------------------|--------------------|---------------|-------------------------|
| 0–4 | Next.js scaffold, mic UI | API route + LLM call | Persona + question prompts | Brand, Figma screens |
| 4–14 | Chat/voice flow | Notes upload + storage | Gap-detection prompt with JSON output; test on 5 topics | Devpost draft, demo topics |
| 14–24 | Report screen | Session history | Tune: no answer-giving, good naive questions | Slides, record backup demo video |
| 24–32 | Polish, bug bash | Deploy (Vercel) | Edge cases, latency | Rehearse pitch |
| 32–36 | Freeze. Rehearse. Sleep. | | | |

### 90-second demo script
1. (10s) "Reading your notes feels like studying. It isn't — the best way to learn is to teach."
2. (40s) Live: teammate explains photosynthesis aloud. AI classmate: "Wait, so where does the plant's *mass* come from — the soil?" Teammate stumbles.
3. (25s) Report: "You covered light reactions ✅, missed the Calvin cycle ❌, misconception: mass comes from CO₂, not soil," with the student's own quote.
4. (15s) "Teach-Back never gives you the answer, so it can't be used to cheat — it makes you prove you understand."

### Open questions for the team
- Real skills split? Swap the table if nobody knows Next.js.
- Any sponsor API/prize track to target?

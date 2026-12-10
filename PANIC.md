# Panic Button

**Event:** Ryze Hacks 2026 (online, Dec 10-17, 3-min video; rubric in `docs/ryze-rubric.md`)
**Theme:** Student Wellbeing and Productivity, blended with AI in Education and Accessible Education
**Users:** high school and college students

## One line
When school piles up and you freeze, tap one button and talk or type the mess out. Panic Button calms you first, then hides the pile and gives you one thing to do for the next 25 minutes, sized to how much energy you have.

## The problem
Overwhelm makes students freeze: seeing everything due at once is what stops them starting. Ordinary to-do apps make you organize the list yourself and keep the whole pile in view. Chatbots keep you talking instead of starting.

## How it works
1. **One button, then dump it out.** Voice (Must) or typing. Example: "chem lab due fri, essay i havent started, test monday, im so behind".
2. **Calm check:** "How stressed are you, 1-10?" (one tap), then a short warm acknowledgement and an optional 30-second breathing circle.
3. **Energy tap** under the dump box: three faces (drained / okay / good). If skipped, the AI infers it from the wording ("im exhausted"). It changes only one thing: the size of the first step.
4. **The untangle:** on screen, the messy text visibly breaks into calm cards ranked by due date, how much it counts toward the grade, and effort. Then every card but one fades away.
5. **One thing only:** "Right now: 25 minutes on the essay outline. That's it." with a focus timer. The rest of the list is hidden on purpose and never shown in full.
6. **After the timer:** "Done / not done / stuck", then the stress check again, and the next single step. A small before/after shows how the student's own stress changed.
7. **"What can slip" (grade math in plain words):** each task card shows what it's worth, asked once if unknown ("How much is the essay worth?"). Example: "The reading quiz is 2% of your grade, so a quick 70% version is fine tonight. The essay is 20%, so protect that time." It suggests good-enough versions; it never tells a student to skip weighted work, and it shows the grade cost of any zero.
8. **"Ask for time" (the email you're scared to send):** if the AI estimates the work can't fit before the deadlines, it says so plainly and offers to draft a short, honest, polite extension or help request to the professor or TA, matched to the course. The student edits and sends it themselves; it never auto-sends and never invents excuses.
9. **No chat box.** One dump, one answer, one button. It's built to get you working, not talking.

## What's actually different (competitor check, Dec 10)
One-task-at-a-time and brain-dump-to-tasks apps already exist: [Focus One](https://apps.apple.com/us/app/-/id6756778795) (shows one task, "Too Hard Right Now" button), [Recordo](https://apps.apple.com/us/app/-/id6756238969) (home screen shows one task), [BrainDump](https://apps.apple.com/app/id6759401305) (voice to task cards), [Goblin Tools Magic ToDo](https://www.pcworld.com/article/3294770/this-free-ai-tool-makes-tackling-your-to-do-list-a-breeze.html) (breaks tasks into steps), plus Motion, Todoist, and wellbeing apps like Headspace. Most are general or ADHD planners in app stores; none we found is built for students' coursework or measures whether the user calmed down.

Grade-impact calculators exist ([example](https://best-calculators.com/education-academic/missing-assignment-grade-impact-calculator/)) as separate tools, and [GradeAgenda](https://apps.apple.com/us/app/id6458876657) sorts assignments by priority, but neither handles overwhelm. None of the one-task apps we found helps a student talk to their professor, even though students call office hours ["intimidating" or "terrifying"](https://www.npr.org/2019/10/05/678815966/college-students-how-to-make-office-hours-less-scary), some [avoid asking for help for fear of looking needy](https://peer.asee.org/24178.pdf), and whether they ask for an extension depends on course policy and their relationship with the professor ([20-student interview study](https://scholarworks.uni.edu/csbsresearchconf/2021/all/4)).

**So we do not claim the one-task idea is new.** Our combination is the whole arc: calm down → one thing → what can be a good-enough version → and if it still doesn't fit, the email to your prof. Specifically:
- **Calm first, measured:** a before/after stress check on every use, so the app (and our demo) shows whether it helped.
- **Built for school:** ranks by due date *and* how much it counts toward the grade, with student examples.
- **"What can slip":** plain-words grade math inside the panic moment.
- **"Ask for time":** a drafted, honest extension/help email when the work truly doesn't fit.
- **Energy-sized first step:** the same pile gives a different first step when you're drained.
- **Free, web, no account,** with a crisis safety screen.

## Safety and data
- **Crisis screen:** if the dump shows signs of crisis or self-harm, planning stops and crisis resources appear (988 in the US, plus a link to international helplines), with encouragement to talk to someone. It runs **before** any AI call and on the offline path too. It is keyword-based and **will miss some cases**; the write-up says so. Panic Button is not therapy.
- **Ages 13-15 (Junior division):** same flow; the notice asks younger students to check with a parent or guardian before using an AI tool, and the email draft is framed for teachers too.
- **Data:** no accounts; the stress scores and progress are saved only in this browser. **The brain-dump text is sent to Anthropic's Claude AI** to sort it; a first-open notice says this plainly and says not to include anything private. "Reset my data" deletes everything stored.
- **Cost cap:** at most 20 AI calls per browser per day plus a server-side daily budget that switches everyone to the offline fallback when reached; cost per call is tracked (reusing the prototype's tracking).

## Offline fallback
If the AI is down: a rule-based splitter (commas, "and", line breaks) plus keyword dates ("fri", "monday", "tomorrow") ranks tasks, and the crisis screen still runs. The demo never depends on a live call.

## Scope (8 days)
- **Must:** dump (voice + type), calm check before and after, energy tap, untangle animation, one-thing view with timer, "what can slip" grade line, "ask for time" email draft, done/stuck loop, crisis screen, offline fallback, data notice, cost cap.
- **Should:** read-aloud, dyslexia-friendly font, high-contrast mode, calendar export.
- **Won't:** accounts, full planner or calendar, therapy, mobile app.

## Evidence plan
- Day 5: 5-10 classmates use it on their real workload. We record: stress before/after (average), and whether they started the first step within 2 minutes. The video and write-up report only what they show, no learning or grade claims.

## Demo video (target 2:30)
1. (20s) A student's real "I'm so behind" message. The freeze.
2. (40s) Voice dump → calm check → the untangle animation → everything fades but one card.
3. (30s) Same dump with "drained" vs "good": two different first steps. "What can slip": the 2% quiz vs the 20% essay. Too much to fit: the drafted email to the professor, edited and sent by the student.
4. (30s) Timer, "done", stress check again. Then the classmate results as measured (sample size stated, no comparison group, no grade or learning claims).
5. (30s) Safety screen and data notice; how it works; tools used.

## Status
Started Dec 10 (repo's first commit is Dec 10, inside the event). Panic Button itself is not built yet. It reuses the same-day prototype's AI routes, cost tracking and offline-fallback pattern.

## Plan
| Day | Milestone |
|---|---|
| 1-2 | Core loop live: dump → crisis screen → AI sort → one thing + timer; offline fallback |
| 3 | Calm check, energy tap, "what can slip", "ask for time" draft, data notice, cost cap |
| 3-4 | Untangle animation |
| 4 | Voice input, accessibility pass, design polish |
| 5 | Classmate test; record numbers |
| 6 | **Feature freeze**; fix what testers hit |
| 7 | Video, write-up, screenshots |
| 8 | Submit early |

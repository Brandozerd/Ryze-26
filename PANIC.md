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
6. **After the timer:** "Done / not done / stuck", then the stress check again, and the next single step. A tiny "8 → 5" shows how the student's stress changed.
7. **No chat box.** One dump, one answer, one button. It's built to get you working, not talking.

## What's actually different (competitor check, Dec 10)
One-task-at-a-time and brain-dump-to-tasks apps already exist: [Focus One](https://apps.apple.com/us/app/-/id6756778795) (shows one task, "Too Hard Right Now" button), [Recordo](https://apps.apple.com/us/app/-/id6756238969) (home screen shows one task), [BrainDump](https://apps.apple.com/app/id6759401305) (voice to task cards), [Goblin Tools Magic ToDo](https://www.pcworld.com/article/3294770/this-free-ai-tool-makes-tackling-your-to-do-list-a-breeze.html) (breaks tasks into steps), plus Motion, Todoist, and wellbeing apps like Headspace. Most are general or ADHD planners in app stores; none we found is built for students' coursework or measures whether the user calmed down.

**So we do not claim the one-task idea is new.** Our combination is:
- **Calm first, measured:** a before/after stress check on every use, so the app (and our demo) shows whether it helped.
- **Built for school:** ranks by due date *and* how much it counts toward the grade, with student examples.
- **Energy-sized first step:** the same pile gives a different first step when you're drained.
- **Free, web, no account,** with a crisis safety screen.

## Safety and data
- **Crisis screen:** if the dump shows signs of crisis or self-harm, planning stops and crisis resources appear (988 in the US, plus a link to international helplines), with encouragement to talk to someone. It runs **before** any AI call and on the offline path too. It is keyword-based and **will miss some cases**; the write-up says so. Panic Button is not therapy.
- **Data:** no accounts; the stress scores and progress are saved only in this browser. **The brain-dump text is sent to Anthropic's Claude AI** to sort it; a first-open notice says this plainly and says not to include anything private. "Reset my data" deletes everything stored.
- **Cost cap:** at most 20 AI calls per browser per day; cost per call is tracked (reusing the prototype's tracking).

## Offline fallback
If the AI is down: a rule-based splitter (commas, "and", line breaks) plus keyword dates ("fri", "monday", "tomorrow") ranks tasks, and the crisis screen still runs. The demo never depends on a live call.

## Scope (8 days)
- **Must:** dump (voice + type), calm check before and after, energy tap, untangle animation, one-thing view with timer, done/stuck loop, crisis screen, offline fallback, data notice, cost cap.
- **Should:** read-aloud, dyslexia-friendly font, high-contrast mode, calendar export.
- **Won't:** accounts, full planner or calendar, therapy, mobile app.

## Evidence plan
- Day 5: 5-10 classmates use it on their real workload. We record: stress before/after (average), and whether they started the first step within 2 minutes. The video and write-up report only what they show, no learning or grade claims.

## Demo video (target 2:30)
1. (20s) A student's real "I'm so behind" message. The freeze.
2. (40s) Voice dump → calm check (8/10) → the untangle animation → everything fades but one card.
3. (30s) Same dump with "drained" vs "good": two different first steps.
4. (30s) Timer, "done", stress check again: 8 → 5. Then classmate results (average before/after).
5. (30s) Safety screen and data notice; how it works; tools used.

## Status
Started Dec 10 (repo's first commit is Dec 10, inside the event). Panic Button itself is not built yet. It reuses the same-day prototype's AI routes, cost tracking and offline-fallback pattern.

## Plan
| Day | Milestone |
|---|---|
| 1-2 | Core loop live: dump → crisis screen → AI sort → one thing + timer; offline fallback |
| 3 | Calm check, energy tap, untangle animation, data notice, cost cap |
| 4 | Voice input, accessibility pass, design polish |
| 5 | Classmate test; record numbers |
| 6 | **Feature freeze**; fix what testers hit |
| 7 | Video, write-up, screenshots |
| 8 | Submit early |

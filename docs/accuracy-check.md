# Live accuracy check (Dec 15, 2026)

**Setup:** live site (format-forge-iota.vercel.app), free Groq mode (`openai/gpt-oss-120b`, reasoning medium), presets SAT / ACT / MCAT, difficulty 5, 5 questions per request. Every kept answer was then worked out by hand.

## Results

| | Count |
|---|---|
| Questions written | 25 |
| Thrown out by the checker (wrong key or second defensible answer) | 4 |
| Kept and shown to the student | 21 |
| **Kept, correct and unambiguous (hand-checked)** | **18 of 21 (86%)** |
| Kept but flawed | 3 |

One more MCAT request (5 questions) failed before any question was shown because LaTeX broke the AI's JSON reply; that bug is fixed (see PR #10). Two earlier runs hit Groq's free rate limit; those requests either retried or showed the questions labelled *not checked*.

## The 3 flawed questions that got through

1. **ACT, speed:** "Which equation relates distance d to time t at 60 mph?" Key: d = 60t, but t = d/60 is also correct. *Second defensible answer the checker missed.*
2. **ACT, word in context:** "The lab technician ___ the thermometer before each measurement." Key: *calibrated*; *checked* is arguably also fine. *Debatable.*
3. **MCAT, physics:** a block on a 30° incline with μk = 0.20 is said to accelerate at 4.2 m/s², and the key says mg sin θ − μk mg cos θ "gives the observed acceleration." It gives about 3.2 m/s². *Factual error the checker missed.*

## Honest notes

- The checker catches a lot (4 of 25 removed) but not everything: about 1 in 7 kept questions still had a problem in this sample. The app says the check reduces errors; it does not promise zero.
- The free model writes **easier** questions than the requested difficulty (many SAT items are one-step). Claude follows difficulty better.
- Sample size is small (21 kept questions); treat 86% as a rough figure.
- For the demo video and any graded claim, use Claude, or re-run this check after changing models.

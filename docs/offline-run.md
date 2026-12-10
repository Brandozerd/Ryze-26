# Offline adaptive-loop run (real browser, Playwright, 2026-12-10)

Built-in AP Bio deck, no AI calls. Simulated learner: right ×4, wrong ×1, then right. Card 6 is the simpler re-teach of card 5.

```
1. Level 1/5 | Why cells need energy | ✓ 
2. Level 1/5 | Where it happens | ✓ 
3. Level 2/5 | The three stages | ✓ 
4. Level 2/5 | Oxygen's job | ✓ 
5. Level 3/5 | Respiration vs photosynthesis | ✗ 
6. Level 2/5 | Respiration vs photosynthesis | ✓ 
7. Level 2/5 | No oxygen? Fermentation | ✓ 
END: 🎉 You learned 6 ideas about AP Bio: cellular respiration
```

Shows: level up after 2 right in a row (1→2→3), a miss drops the level (3→2) and re-teaches the same idea a simpler way, session ends at 6 ideas. A bug found by this run (a card repeating) was fixed before this log.

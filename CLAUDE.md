# Ryze 2026 — Teach-Back

## Token savers
- Subagents (Explore, search, etc.) run on Haiku via `.claude/settings.json`.
- Use the `ponytail` skill for coding: smallest change, short replies.
- Main chat: switch to Haiku with `/model haiku` for simple edits, renames, copy changes. Use Sonnet/Opus only for architecture and tricky bugs.
- Run `/compact` when a session gets long; start a new session per feature.
- Don't paste whole files or logs; point to `path:line`.

## App model routing (in code)
- Haiku (`claude-haiku-5-5`): classmate follow-up questions, transcript cleanup — fast and cheap, called often.
- Sonnet (`claude-sonnet-5-5`): final mastery report / gap analysis — once per session.
- Use prompt caching on the system prompt + uploaded notes (they repeat every turn).

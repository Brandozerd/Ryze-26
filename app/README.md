# Format Forge

Practice the test you actually take. Paste a few example questions, or pick SAT, ACT, MCAT or
a classroom quiz. The app reads the format, shows an editable profile, then writes new practice
questions at the difficulty you choose. A second AI solves each question blind and checks for a
second defensible answer before you see it.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000. The app runs with no key: it serves a small sample deck and says so
on screen.

## Use the live AI

Copy `.env.example` to `.env.local` and add your key:

```
ANTHROPIC_API_KEY=sk-ant-...
```

The app then reads pasted examples, writes questions and runs the blind check. Your pasted
examples go to Anthropic's Claude. Nothing is stored on the server.

## Pages

- `/` home
- `/practice` setup, test, drill, study timer, results and the profile editor

## Checks

```bash
npm run build
npm run lint
```

## Free mode (Groq or NVIDIA)

No Claude key? Groq has a free tier (rate-limited). Get a key at console.groq.com and set:

```
AI_PROVIDER=groq
GROQ_API_KEY=gsk_...
```

It uses `openai/gpt-oss-120b` by default (override with `MODEL_GENERATE` / `MODEL_CHECK`). Expect more
questions to be thrown out on hard MCAT and law items; check quality before recording a demo.

NVIDIA works the same way (about 40 requests a minute, key from build.nvidia.com):

```
AI_PROVIDER=nvidia
NVIDIA_API_KEY=nvapi-...
```

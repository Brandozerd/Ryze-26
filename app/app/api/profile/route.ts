import { NextResponse } from "next/server";
import { callClaude, MODELS, hasKey, parseJson } from "@/lib/ai";
import { nearestPreset, sanitizeProfile, type FormatProfile } from "@/lib/exam-formats";
import { formatUsd } from "@/lib/format";

const SYSTEM = `You read exam formats from example questions and describe the format. Return JSON only, with no prose.

Shape:
{
  "name": "short format name, 1 to 3 words",
  "summary": "one sentence that describes the look of the format",
  "stemPattern": "one or two typical stem openings, quoted",
  "optionsPerQuestion": 4,
  "secondsPerQuestion": 60,
  "skills": [{"name": "2 to 4 words", "description": "one short line"}],
  "traps": [{"name": "2 to 4 words", "description": "the mistake the wrong choice invites"}],
  "notes": ["one short rule of the format"]
}

Rules:
- Describe the shape only. Never copy the example content into the profile.
- Give 3 to 6 skills and 3 to 6 traps.
- Use the number of choices the examples use. Most exams use 4.
- The traps must be the kinds of wrong answers that appear in the examples.
- Keep every string short. This text is shown on screen.`;

export async function POST(request: Request) {
  const started = Date.now();
  try {
    const body = (await request.json()) as { examples?: unknown };
    const examples =
      typeof body.examples === "string" ? body.examples.trim().slice(0, 8000) : "";

    if (examples.length < 20) {
      return NextResponse.json(
        { error: "Paste at least one full example question." },
        { status: 400 },
      );
    }

    if (!hasKey()) {
      return NextResponse.json({
        profile: nearestPreset(examples),
        notice:
          "No API key is set, so we used the nearest preset. Edit the profile below.",
        fallback: true,
        costUsd: 0,
        ms: Date.now() - started,
      });
    }

    try {
      const call = await callClaude({
        model: MODELS.generate,
        system: SYSTEM,
        user: `Example questions:\n\n${examples}\n\nDescribe this format as JSON.`,
        maxTokens: 1200,
        cache: true,
      });
      const raw = parseJson<Partial<FormatProfile>>(call.text);
      const profile = sanitizeProfile({ ...raw, source: "custom" });
      return NextResponse.json({
        profile,
        notice: undefined,
        fallback: false,
        costUsd: call.usage.costUsd,
        ms: Date.now() - started,
      });
    } catch (error) {
      // Named fallback: reading the format failed, so use the nearest preset.
      return NextResponse.json({
        profile: nearestPreset(examples),
        notice: `We could not read that format (${error instanceof Error ? error.message : "unknown error"}). Here is the nearest preset. Edit it below.`,
        fallback: true,
        costUsd: 0,
        ms: Date.now() - started,
      });
    }
  } catch {
    return NextResponse.json(
      { error: `Could not read the request. Nothing was sent to the model. Cost ${formatUsd(0)}.` },
      { status: 400 },
    );
  }
}

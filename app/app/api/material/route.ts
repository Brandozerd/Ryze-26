import { NextResponse } from "next/server";

// Reads the text of a public Google Doc or Slides deck through Google's own export link.
// Only docs.google.com document/presentation links are accepted, so this can't be used
// to fetch arbitrary sites. Private files come back as a sign-in page, which we report.
const MAX_CHARS = 8000;

function exportUrl(link: string): { url: string; kind: "Doc" | "Slides" } | null {
  let parsed: URL;
  try {
    parsed = new URL(link.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== "docs.google.com") return null;
  const match = parsed.pathname.match(/^\/(document|presentation)\/d\/([A-Za-z0-9_-]{20,})/);
  if (!match) return null;
  const [, type, id] = match;
  return type === "document"
    ? { url: `https://docs.google.com/document/d/${id}/export?format=txt`, kind: "Doc" }
    : { url: `https://docs.google.com/presentation/d/${id}/export/txt`, kind: "Slides" };
}

export async function POST(request: Request) {
  let link = "";
  try {
    const body = (await request.json()) as { link?: unknown };
    link = typeof body.link === "string" ? body.link.slice(0, 500) : "";
  } catch {
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  const target = exportUrl(link);
  if (!target) {
    return NextResponse.json(
      { error: "Paste a Google Docs or Google Slides link (docs.google.com/document/… or /presentation/…)." },
      { status: 400 },
    );
  }

  const notPublic =
    'We could not open that file. In Google, press Share and set "General access" to "Anyone with the link", or download it as a PDF and upload it above.';
  try {
    const response = await fetch(target.url, { redirect: "follow", signal: AbortSignal.timeout(10000) });
    const type = response.headers.get("content-type") ?? "";
    const host = new URL(response.url).hostname;
    // Google serves the export from googleusercontent.com; a private file lands on a sign-in page.
    const fromGoogle = host === "docs.google.com" || host.endsWith(".googleusercontent.com");
    if (!response.ok || !type.startsWith("text/plain") || !fromGoogle) {
      return NextResponse.json({ error: notPublic }, { status: 422 });
    }
    const raw = (await response.text()).slice(0, 200_000);
    const text = raw
      .replace(/^\uFEFF/, "")
      .replace(/[\u000b\f\r]/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (text.length < 40) {
      return NextResponse.json(
        { error: `That ${target.kind === "Doc" ? "doc" : "deck"} has almost no text to quiz on.` },
        { status: 422 },
      );
    }
    const title = text.split("\n").find((line) => line.trim())?.trim().slice(0, 60) ?? target.kind;
    return NextResponse.json({
      kind: target.kind,
      title,
      text: text.slice(0, MAX_CHARS),
      words: text.split(/\s+/).length,
      trimmed: text.length > MAX_CHARS,
    });
  } catch {
    return NextResponse.json({ error: notPublic }, { status: 422 });
  }
}

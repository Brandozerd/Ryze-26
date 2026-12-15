"use client";

// Turns an uploaded PDF or photo into plain text, entirely in the browser.
// Nothing is uploaded here: the student reviews the text before anything is sent to the AI.

const MAX_PDF_PAGES = 6;

export async function extractText(
  file: File,
  onProgress?: (message: string) => void,
): Promise<string> {
  if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
    return pdfText(file, onProgress);
  }
  if (file.type.startsWith("image/")) return imageText(file, onProgress);
  throw new Error("Upload a PDF or a photo (JPG, PNG, HEIC exported as JPG).");
}

async function pdfText(file: File, onProgress?: (message: string) => void): Promise<string> {
  onProgress?.("Opening the PDF…");
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  const pages = Math.min(doc.numPages, MAX_PDF_PAGES);
  const parts: string[] = [];
  for (let n = 1; n <= pages; n += 1) {
    onProgress?.(`Reading page ${n} of ${pages}…`);
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    let line = "";
    const lines: string[] = [];
    for (const item of content.items) {
      if (!("str" in item)) continue;
      line += item.str;
      if (item.hasEOL) {
        lines.push(line);
        line = "";
      }
    }
    if (line) lines.push(line);
    parts.push(lines.join("\n"));
  }
  const total = doc.numPages;
  await task.destroy();
  const text = parts.join("\n\n").trim();
  if (!text) {
    throw new Error(
      "This PDF has no readable text (it may be a scan). Take a photo of a page and upload that instead.",
    );
  }
  return total > MAX_PDF_PAGES
    ? `${text}\n\n(Only the first ${MAX_PDF_PAGES} pages were read.)`
    : text;
}

async function imageText(file: File, onProgress?: (message: string) => void): Promise<string> {
  onProgress?.("Loading the text reader (first time takes a few seconds)…");
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", undefined, {
    logger: (m: { status: string; progress: number }) => {
      if (m.status === "recognizing text") {
        onProgress?.(`Reading the photo… ${Math.round(m.progress * 100)}%`);
      }
    },
  });
  try {
    const { data } = await worker.recognize(file);
    const text = data.text.trim();
    if (text.length < 20) {
      throw new Error(
        "We couldn't read much text from that photo. Try a sharper, well-lit photo taken straight on.",
      );
    }
    return text;
  } finally {
    await worker.terminate();
  }
}

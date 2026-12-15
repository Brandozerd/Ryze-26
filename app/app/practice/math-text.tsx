"use client";
import katex from "katex";
import "katex/dist/katex.min.css";
import { Fragment, useMemo } from "react";

// Renders text that may contain LaTeX in \( ... \), \[ ... \] or $$ ... $$.
// Single $ is left alone on purpose, so prices like $25 stay plain text.
const MATH = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$/g;
const SUPERSCRIPT: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  "+": "⁺", "-": "⁻", "−": "⁻", "x": "ˣ", "n": "ⁿ", "(": "⁽", ")": "⁾", " ": "",
};
const sup = (s: string) => [...s].map((c) => SUPERSCRIPT[c] ?? c).join("");

// Tidies plain-text math outside LaTeX: x^2 -> x², 2^{x+1} -> 2ˣ⁺¹ (only short, simple exponents).
function tidy(plain: string) {
  return plain
    .replace(/\^\{([0-9xn+\-−() ]{1,6})\}/g, (_, e: string) => sup(e))
    .replace(/\^(\d{1,2})(?!\d)/g, (_, d: string) => sup(d));
}

export function MathText({ text }: { text: string }) {
  const parts = useMemo(() => {
    const out: { math: boolean; display: boolean; value: string }[] = [];
    let last = 0;
    for (const match of text.matchAll(MATH)) {
      const index = match.index ?? 0;
      if (index > last) out.push({ math: false, display: false, value: text.slice(last, index) });
      const inline = match[1];
      const block = match[2] ?? match[3];
      out.push({ math: true, display: inline === undefined, value: (inline ?? block ?? "").trim() });
      last = index + match[0].length;
    }
    if (last < text.length) out.push({ math: false, display: false, value: text.slice(last) });
    return out;
  }, [text]);

  return (
    <>
      {parts.map((part, i) =>
        part.math ? (
          <span
            key={i}
            className={part.display ? "my-2 block overflow-x-auto" : undefined}
            dangerouslySetInnerHTML={{
              __html: katex.renderToString(part.value, {
                displayMode: part.display,
                throwOnError: false,
                trust: false,
                strict: "ignore",
              }),
            }}
          />
        ) : (
          <Fragment key={i}>{tidy(part.value)}</Fragment>
        ),
      )}
    </>
  );
}

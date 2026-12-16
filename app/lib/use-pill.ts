"use client";
import { useEffect, useRef, useState } from "react";

// Tracks the position of the active item in a row of buttons, for a sliding "pill" highlight.
export function usePill(active: string) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0 });

  useEffect(() => {
    const measure = () => {
      const el = refs.current[active];
      if (!el) return;
      setPill({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });
    };
    measure();
    // Re-measure when the window or the text size changes (see TextSizeButton).
    window.addEventListener("resize", measure);
    window.addEventListener("ff-text-size", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("ff-text-size", measure);
    };
  }, [active]);

  return { refs, pill };
}

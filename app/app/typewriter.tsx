"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";

type Segment = {
  text: string;
  highlight?: boolean;
};

type TypewriterProps = {
  segments: Segment[];
  speed?: number;
  startDelay?: number;
};

function FullText({ segments }: { segments: Segment[] }) {
  return (
    <>
      {segments.map((segment, index) =>
        segment.highlight ? (
          <span key={index} className="highlight is-pending">
            {segment.text}
          </span>
        ) : (
          <span key={index}>{segment.text}</span>
        ),
      )}
    </>
  );
}

function TypedText({
  segments,
  count,
  done,
}: {
  segments: Segment[];
  count: number;
  done: boolean;
}) {
  const typedLength = segments.reduce(
    (total, segment) => (segment.highlight ? total : total + segment.text.length),
    0,
  );
  const caretAt = Math.min(count, typedLength);

  const starts: number[] = [];
  let cursor = 0;
  for (const segment of segments) {
    starts.push(cursor);
    if (!segment.highlight) cursor += segment.text.length;
  }

  let caretSegment = -1;
  let seen = 0;
  for (let index = 0; index < segments.length; index += 1) {
    const segment = segments[index];
    if (segment.highlight) continue;
    if (caretAt <= seen + segment.text.length) {
      caretSegment = index;
      break;
    }
    seen += segment.text.length;
  }

  return (
    <>
      {segments.map((segment, index) => {
        if (segment.highlight) {
          return (
            <span
              key={index}
              className={`highlight ${done ? "is-stamped" : "is-pending"}`}
            >
              {segment.text}
            </span>
          );
        }

        const visibleLength = Math.max(
          0,
          Math.min(segment.text.length, caretAt - starts[index]),
        );
        const visible = segment.text.slice(0, visibleLength);
        const hidden = segment.text.slice(visibleLength);
        const isCaret = index === caretSegment;
        const caretOnLast = isCaret && visible.length > 0;
        const caretOnFirstHidden = isCaret && visible.length === 0 && hidden.length > 0;

        return (
          <span key={index}>
            {caretOnLast ? (
              <>
                {visible.slice(0, -1)}
                <span className={`type-caret-char ${done ? "is-done" : ""}`}>
                  {visible.slice(-1)}
                </span>
              </>
            ) : (
              visible
            )}
            {caretOnFirstHidden ? (
              <>
                <span className={`type-caret-char is-before ${done ? "is-done" : ""}`}>
                  {hidden.slice(0, 1)}
                </span>
                <span className="type-hidden">{hidden.slice(1)}</span>
              </>
            ) : (
              <span className="type-hidden">{hidden}</span>
            )}
          </span>
        );
      })}
    </>
  );
}

export function Typewriter(props: TypewriterProps) {
  const pathname = usePathname();
  return <TypewriterRun key={pathname} {...props} />;
}

function TypewriterRun({ segments, speed = 26, startDelay = 260 }: TypewriterProps) {
  const fullText = useMemo(() => segments.map((segment) => segment.text).join(""), [segments]);
  const typedText = useMemo(
    () =>
      segments
        .filter((segment) => !segment.highlight)
        .map((segment) => segment.text)
        .join(""),
    [segments],
  );
  const [count, setCount] = useState(0);
  const [done, setDone] = useState(false);
  const [run, setRun] = useState(0);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setCount(0);
      setDone(false);
      setRun((value) => value + 1);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  useEffect(() => {
    let timer = 0;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timer = window.setTimeout(() => {
        setCount(typedText.length);
        setDone(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    if (typedText.length === 0) {
      timer = window.setTimeout(() => setDone(true), startDelay);
      return () => window.clearTimeout(timer);
    }

    let index = 0;
    const step = () => {
      index += 1;
      setCount(index);
      if (index >= typedText.length) {
        setDone(true);
        return;
      }
      const char = typedText[index - 1];
      const pause =
        char === " " ? 42 : /[,.;:—]/.test(char) ? 150 : speed + (index % 4) * 6;
      timer = window.setTimeout(step, pause);
    };

    timer = window.setTimeout(step, startDelay);
    return () => window.clearTimeout(timer);
  }, [typedText, speed, startDelay, run]);

  return (
    <span className="typewriter">
      <span className="sr-only">{fullText}</span>
      <span className="typewriter-seat" aria-hidden="true">
        <span className="invisible">
          <FullText segments={segments} />
        </span>
        <span className="typewriter-typed">
          <TypedText segments={segments} count={count} done={done} />
        </span>
      </span>
    </span>
  );
}

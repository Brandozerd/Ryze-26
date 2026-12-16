"use client";
import { createPortal } from "react-dom";
import { MathText } from "./math-text";
import type { Question } from "@/lib/types";

const LETTERS = "ABCDEFGHIJ";

// A paper version of the current test: questions first, then an answer key on its own page.
// It lives at the end of <body> and only shows when printing (see .print-root in globals.css),
// so a teacher can hand out checked practice in the same format, or a student can work on paper.
export function PrintSheet({ title, questions }: { title: string; questions: Question[] }) {
  // Only rendered after a test is made, so it never runs during server rendering.
  if (typeof document === "undefined" || !questions.length) return null;

  return createPortal(
    <div className="print-root" aria-hidden="true">
      <header className="print-head">
        <h1>{title} · practice</h1>
        <p>Name ______________________ &nbsp; Date ____________</p>
      </header>
      <ol className="print-questions">
        {questions.map((question) => (
          <li key={question.id}>
            {question.passage ? (
              <p className="print-passage">
                <MathText text={question.passage} />
              </p>
            ) : null}
            <p className="print-stem">
              <MathText text={question.stem} />
            </p>
            <ol className="print-options">
              {question.options.map((option, index) => (
                <li key={index}>
                  <b>{LETTERS[index]})</b> <MathText text={option} />
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
      <section className="print-key">
        <h2>Answer key</h2>
        <ol>
          {questions.map((question) => (
            <li key={question.id}>
              <b>{LETTERS[question.answerIndex]}</b>
              {question.explanation ? (
                <>
                  {" "}
                  · <MathText text={question.explanation} />
                </>
              ) : null}
            </li>
          ))}
        </ol>
        <p className="print-foot">
          Written by Format Forge. Every question was checked by a second AI that solved it blind; about 1 in 7 may
          still be off, so look over the key before handing it out.
        </p>
      </section>
    </div>,
    document.body,
  );
}

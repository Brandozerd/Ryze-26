// Public, high-level descriptions of each exam's question format, written from general knowledge.
// Used only to steer the style of ORIGINAL practice questions. Exam names are trademarks of their
// owners; this app is not affiliated with or endorsed by them. Check formats against the official
// guides before relying on them.
export type ExamFormat = {
  id: string;
  name: string;
  sections: string[];
  secondsPerQuestion: number; // approximate pace, for the practice-test timer
  spec: string;
};

export const FORMATS: ExamFormat[] = [
  {
    id: "sat", name: "SAT-style", sections: ["Reading and Writing", "Math"], secondsPerQuestion: 80,
    spec: `Digital-SAT style.
Reading and Writing: each question has its own short passage (about 25-150 words, sometimes a pair of short texts, a poem excerpt, or a small table) followed by ONE question with 4 options (A-D). Skills: words in context, text structure and purpose, central ideas, command of evidence (textual or quantitative), inferences, boundaries (punctuation/grammar), transitions, rhetorical synthesis from notes.
Math: algebra, advanced math, problem-solving and data analysis, geometry and trigonometry. Mostly 4-option multiple choice; some student-produced numeric answers (set options to null for those). Real-world contexts are common.`,
  },
  {
    id: "act", name: "ACT-style", sections: ["English", "Math", "Reading", "Science"], secondsPerQuestion: 50,
    spec: `ACT style.
English: a passage with numbered underlined portions; each question asks for the best revision, with a "NO CHANGE" option first, or asks about adding/deleting/ordering sentences. 4 options.
Math: pre-algebra through trigonometry, mostly short stand-alone multiple-choice questions.
Reading: a long passage (prose fiction, social science, humanities, or natural science) followed by several questions on details, main ideas, inferences, and vocabulary in context.
Science: a passage of data (tables, graphs described in text) or conflicting viewpoints, followed by several questions on interpreting data and experimental design. Little outside science knowledge needed.
Use 4 options per question.`,
  },
  {
    id: "mcat", name: "MCAT-style", sections: [
      "Chemical and Physical Foundations of Biological Systems",
      "Critical Analysis and Reasoning Skills",
      "Biological and Biochemical Foundations of Living Systems",
      "Psychological, Social, and Biological Foundations of Behavior"], secondsPerQuestion: 95,
    spec: `MCAT style.
Most questions belong to a passage of about 400-600 words describing an experiment, study, or scientific scenario (or, in Critical Analysis and Reasoning, a humanities/social-science argument with no outside knowledge needed). Each passage has 4-7 questions. Some science questions are discrete (no passage; set passage to null).
Questions test applying concepts, reasoning about research design and data, and interpreting results. 4 options (A-D). Distractors are plausible misreadings or common misconceptions.`,
  },
  {
    id: "bar", name: "Bar exam (MBE-style)", sections: [
      "Civil Procedure", "Constitutional Law", "Contracts", "Criminal Law and Procedure",
      "Evidence", "Real Property", "Torts"], secondsPerQuestion: 108,
    spec: `Multistate Bar Exam (MBE) style.
Each question is a stand-alone fact pattern (about 100-250 words) about named parties, ending with a "call of the question" (e.g. "Is the court likely to grant the motion?", "Which of the following is the defendant's best argument?"). 4 options (A-D), often in the form "Yes, because..." / "No, because...". Test majority-rule US law. Distractors state real rules that don't apply to these facts, or misapply an element.`,
  },
];

export const CUSTOM_ID = "custom";

// The visible, editable "format profile" that drives generation.
export type FormatProfile = {
  stimulus: string;   // what comes before the question (passage type and length, or none)
  stem: string;       // how the question itself is phrased
  choices: string;    // number and style of answer options
  traps: string[];    // how wrong answers are built
  skills: string[];   // what is tested
};

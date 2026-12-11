import type { Question } from "./types";

/**
 * A small built-in set. It lets the app run with no API key, and it is the
 * fallback when the live check cannot finish. It is labelled as a sample.
 */
export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: "sample-1",
    skill: "Algebra",
    trap: "One-step illusion",
    difficulty: 3,
    stem: "A gym charges a one-time $25 sign-up fee and $18 for each month of membership. After how many months has a member paid exactly $187 in total?",
    options: ["8", "9", "10", "11"],
    answerIndex: 1,
    explanation:
      "Take off the one-time fee first: 187 - 25 = 162. Then 162 / 18 = 9 months.",
    trapNote:
      "10 is what you get from 187 / 18 with the sign-up fee still inside the number.",
  },
  {
    id: "sample-2",
    skill: "Reading & Writing",
    trap: "Extreme language",
    difficulty: 4,
    passage:
      "Marine biologist Elena Ruiz tagged 40 sea turtles near a reef. Over the next two years, 34 of the tagged turtles were seen again at the same feeding ground.",
    stem: "Which choice best states the main idea of the text?",
    options: [
      "Most of the tagged turtles returned to the same feeding ground.",
      "Every sea turtle returns to the place where it was tagged.",
      "Sea turtles never leave their feeding grounds.",
      "Tagging sea turtles causes them harm.",
    ],
    answerIndex: 0,
    explanation:
      "The text reports one study: 34 of 40 tagged turtles came back. That is most of them.",
    trapNote:
      "34 of 40 is not all, so the choices with every and never are too strong.",
  },
  {
    id: "sample-3",
    skill: "Problem Solving & Data",
    trap: "Plausible pair swap",
    difficulty: 5,
    stem: "A shop sells notebooks for $4.00 each and pens for $2.50 each. Maya buys 5 notebooks and 3 pens and pays with a $50 bill. How much change does she get?",
    options: ["$22.50", "$25.00", "$27.50", "$30.50"],
    answerIndex: 0,
    explanation:
      "Notebooks cost 5 x $4.00 = $20.00. Pens cost 3 x $2.50 = $7.50. Total $27.50. Change is $50.00 - $27.50 = $22.50.",
    trapNote: "$27.50 is the total cost, not the change.",
  },
  {
    id: "sample-4",
    skill: "Advanced Math",
    trap: "Off by one",
    difficulty: 6,
    stem: "The function f(x) = 2x^2 - 8x + 5 has its minimum at x = k. What is f(k)?",
    options: ["-3", "-2", "3", "5"],
    answerIndex: 0,
    explanation:
      "The minimum sits at x = -b/(2a) = 8/4 = 2. Then f(2) = 8 - 16 + 5 = -3.",
    trapNote:
      "Do not use the y-intercept, 5, or forget the minus sign when you square.",
  },
  {
    id: "sample-5",
    skill: "Algebra",
    trap: "Right answer, wrong question",
    difficulty: 7,
    stem: "Line l passes through the points (2, 5) and (6, 13). What is the x-intercept of line l?",
    options: ["-0.5", "0.5", "1", "2"],
    answerIndex: 0,
    explanation:
      "The slope is (13 - 5)/(6 - 2) = 2, so y = 2x + 1. Set y = 0: x = -0.5.",
    trapNote: "1 is the y-intercept. The question asks for the x-intercept.",
  },
  {
    id: "sample-6",
    skill: "Reading & Writing",
    trap: "Transition slip",
    difficulty: 5,
    stem: "The town built a new bridge across the river. ____, traffic on the old road dropped by half within a month.",
    options: ["As a result", "Nevertheless", "For example", "In contrast"],
    answerIndex: 0,
    explanation:
      "The second sentence is a consequence of the first, so a cause-and-effect transition fits.",
    trapNote:
      "Nevertheless and in contrast signal a reversal. Nothing is being reversed here.",
  },
  {
    id: "sample-7",
    skill: "Problem Solving & Data",
    trap: "Plausible pair swap",
    difficulty: 4,
    stem: "A survey of 60 students found that 25 walk to school, 20 bike and 15 take the bus. What percent of the students bike to school?",
    options: ["20%", "25%", "33%", "60%"],
    answerIndex: 2,
    explanation: "20 out of 60 students bike, and 20 / 60 = 0.333, so about 33%.",
    trapNote:
      "25% is the walkers (25 of 100, not 25 of 60). The whole group is 60.",
  },
  {
    id: "sample-8",
    skill: "Advanced Math",
    trap: "One-step illusion",
    difficulty: 8,
    stem: "If (x + 3) / 4 = (2x - 1) / 5, what is the value of x?",
    options: ["19/3", "3", "19", "7"],
    answerIndex: 0,
    explanation:
      "Cross-multiply: 5(x + 3) = 4(2x - 1), so 5x + 15 = 8x - 4. Then 19 = 3x and x = 19/3.",
    trapNote:
      "Stopping at 3x = 19 gives 19. One more division is needed.",
  },
  {
    id: "sample-9",
    skill: "Reading & Writing",
    trap: "Extreme language",
    difficulty: 6,
    passage:
      "In a trial of 200 patients, 72% of those who received a new drug reported less pain, compared with 48% of those who received a placebo.",
    stem: "Which choice best describes what the data show?",
    options: [
      "The drug was linked to more reported pain relief than the placebo.",
      "The drug cured pain in every patient.",
      "The placebo caused more pain than the drug.",
      "The trial proves the drug works for all conditions.",
    ],
    answerIndex: 0,
    explanation:
      "72% is higher than 48%, so the drug group reported more relief. The text does not claim a cure.",
    trapNote:
      "Cured, every and proves all conditions go past what a single trial shows.",
  },
  {
    id: "sample-10",
    skill: "Algebra",
    trap: "Off by one",
    difficulty: 5,
    stem: "An arithmetic sequence starts 3, 7, 11, 15, ... What is the 20th term?",
    options: ["75", "79", "80", "83"],
    answerIndex: 1,
    explanation:
      "The first term is 3 and the common difference is 4. The 20th term is 3 + 19 x 4 = 79.",
    trapNote:
      "3 + 20 x 4 = 83 counts 20 jumps, not 19. The first term is already term 1.",
  },
];

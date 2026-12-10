// Offline deck used when the AI is unreachable or errors, so the adaptive loop and the demo
// never depend on a live call. Topic: AP Biology, cellular respiration. Levels 1-4.
// The adaptive rules live in the page and work the same on these cards.
export type Card = {
  title: string; level: number; simpler?: boolean; explanation: string; svg: null;
  question: { type: "mcq" | "short" | "apply"; prompt: string; options: string[] | null; answer: string; hint: string };
};

export const DECK: Card[] = [
  { title: "Why cells need energy", level: 1, explanation: "Every cell needs energy to move, build and repair. It can't use food directly. It turns food (glucose) into a small energy package called ATP, like changing a $100 bill into coins you can actually spend.", svg: null,
    question: { type: "mcq", prompt: "What energy 'coin' do cells spend?", options: ["ATP", "DNA", "Oxygen", "Water"], answer: "ATP", hint: "Three letters, A-T-P." } },
  { title: "Why cells need energy", level: 1, simpler: true, explanation: "Food is like a big bill. Cells need small change. They break glucose down into ATP, the small change they can spend on work.", svg: null,
    question: { type: "mcq", prompt: "Cells turn glucose into…", options: ["ATP", "Sunlight", "Protein"], answer: "ATP", hint: "The small change." } },
  { title: "Where it happens", level: 1, explanation: "Most ATP is made in the mitochondria, the cell's power plant. The first step, glycolysis, happens outside them in the cytoplasm.", svg: null,
    question: { type: "mcq", prompt: "Where is most ATP made?", options: ["Mitochondria", "Nucleus", "Cell wall", "Ribosome"], answer: "Mitochondria", hint: "The power plant." } },
  { title: "Where it happens", level: 1, simpler: true, explanation: "Think of the mitochondria as a power plant inside the cell. That's where most of the energy (ATP) gets made.", svg: null,
    question: { type: "mcq", prompt: "The cell's power plant is the…", options: ["Mitochondria", "Nucleus"], answer: "Mitochondria", hint: "Starts with M." } },
  { title: "The three stages", level: 2, explanation: "Respiration runs in three stages: glycolysis (splits glucose), the Krebs cycle (strips off electrons), and the electron transport chain (uses those electrons to make most of the ATP).", svg: null,
    question: { type: "short", prompt: "Name the stage that makes most of the ATP.", options: null, answer: "The electron transport chain", hint: "It 'transports' something." } },
  { title: "The three stages", level: 2, simpler: true, explanation: "Three steps, like a factory line: 1) split the glucose, 2) pull out its electrons, 3) use the electrons to make lots of ATP. Step 3 is the electron transport chain.", svg: null,
    question: { type: "mcq", prompt: "Which step makes the most ATP?", options: ["Electron transport chain", "Glycolysis", "Krebs cycle"], answer: "Electron transport chain", hint: "Step 3." } },
  { title: "Oxygen's job", level: 3, explanation: "Oxygen waits at the end of the electron transport chain and catches the used electrons, forming water. Without oxygen the chain backs up and ATP production collapses.", svg: null,
    question: { type: "apply", prompt: "A poison blocks oxygen from accepting electrons. What happens to ATP production, and why?", options: null, answer: "It drops sharply, because the electron transport chain backs up with no final electron acceptor.", hint: "What happens to a line with no exit?" } },
  { title: "Oxygen's job", level: 3, simpler: true, explanation: "Picture a conveyor belt of electrons. Oxygen is the bin at the end that catches them. No bin, the belt jams, and the cell stops making most of its ATP.", svg: null,
    question: { type: "mcq", prompt: "What does oxygen catch at the end of the chain?", options: ["Electrons", "Glucose", "ATP"], answer: "Electrons", hint: "The belt carries them." } },
  { title: "No oxygen? Fermentation", level: 4, explanation: "Without oxygen, cells fall back on glycolysis alone plus fermentation, which recycles NAD+ so glycolysis can keep going. It yields only 2 ATP per glucose instead of about 30.", svg: null,
    question: { type: "apply", prompt: "A sprinter's muscles run low on oxygen. Why can they still make some ATP, and why do they tire fast?", options: null, answer: "Fermentation recycles NAD+ so glycolysis continues, but it only makes about 2 ATP per glucose instead of about 30.", hint: "Which stage doesn't need oxygen?" } },
  { title: "No oxygen? Fermentation", level: 4, simpler: true, explanation: "No oxygen means only step 1 (glycolysis) can run. Fermentation keeps step 1 going, but it makes very little ATP, so muscles tire quickly.", svg: null,
    question: { type: "mcq", prompt: "Without oxygen, which stage keeps running?", options: ["Glycolysis", "Electron transport chain", "Krebs cycle"], answer: "Glycolysis", hint: "Step 1." } },
  { title: "Counting the payoff", level: 4, explanation: "One glucose gives about 30-32 ATP with oxygen: about 2 from glycolysis, 2 from the Krebs cycle, and the rest from the electron transport chain.", svg: null,
    question: { type: "short", prompt: "About how many ATP does one glucose make with oxygen?", options: null, answer: "About 30-32", hint: "Around thirty." } },
  { title: "Respiration vs photosynthesis", level: 3, explanation: "Photosynthesis stores energy: CO2 + water + light → glucose + O2. Respiration releases it: glucose + O2 → CO2 + water + ATP. They run in opposite directions.", svg: null,
    question: { type: "short", prompt: "What gas does respiration use up?", options: null, answer: "Oxygen", hint: "Photosynthesis makes it." } },
  { title: "Counting the payoff", level: 4, simpler: true, explanation: "With oxygen, one glucose makes about 30 ATP. Without oxygen, only about 2. That's why oxygen matters so much.", svg: null,
    question: { type: "mcq", prompt: "With oxygen, one glucose makes about…", options: ["30 ATP", "2 ATP", "1,000 ATP"], answer: "30 ATP", hint: "Around thirty." } },
  { title: "Respiration vs photosynthesis", level: 3, simpler: true, explanation: "Photosynthesis makes sugar and gives off oxygen. Respiration burns sugar and uses up oxygen. They're opposites.", svg: null,
    question: { type: "mcq", prompt: "Respiration uses up which gas?", options: ["Oxygen", "Carbon dioxide", "Nitrogen"], answer: "Oxygen", hint: "Photosynthesis gives it off." } },
];

// Pick the next card: a simpler version of a missed idea, or a new idea near the level.
export function pickCard(level: number, covered: string[], struggled?: string): Card | null {
  if (struggled) {
    const easy = DECK.find((c) => c.title === struggled && c.simpler);
    if (easy) return easy;
  }
  const fresh = DECK.filter((c) => !c.simpler && !covered.includes(c.title));
  if (!fresh.length) return null;
  return fresh.sort((a, b) => Math.abs(a.level - level) - Math.abs(b.level - level))[0];
}

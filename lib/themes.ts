export const THEMES = [
  {
    id: "business",
    name: "Business & Strategy",
    blurb: "Competitive advantage, positioning, and what an organisation refuses to do.",
    plainWords: {
      meaning: "Strategy is the choice of what you will not do, as much as what you will. A plan that tries to please every customer is usually not a plan.",
      example: "For example, a shop that serves everyone equally often serves no one in particular.",
    },
    subtopics: ["Competitive advantage", "Positioning", "Operating rhythm", "Customers", "Coherent action"],
  },
  {
    id: "wealth",
    name: "Wealth & Financial Intelligence",
    blurb: "Capital allocation, compounding, valuation, and the behaviour that undoes them.",
    plainWords: {
      meaning: "Money is a test of patience and of what you do when a number moves. Knowing a fact is less useful than not undoing it with a mood.",
      example: "For example, spending a bonus before it arrives is a decision about behaviour, not about arithmetic.",
    },
    subtopics: ["Capital allocation", "Compounding", "Valuation", "Incentives", "Margin of safety"],
  },
  {
    id: "power",
    name: "Power & Influence",
    blurb: "Negotiation, persuasion, authority, and the difference between fear and hatred.",
    plainWords: {
      meaning: "Power is how people get others to move, including the ways that look polite. The useful distinction is between pressure people can live with and pressure they will wait to repay.",
      example: "For example, a rule people understand is different from a humiliation they remember.",
    },
    subtopics: ["Negotiation", "Persuasion", "Authority", "Appearances", "Coalitions"],
  },
  {
    id: "innovation",
    name: "Innovation & Intellectual Curiosity",
    blurb: "First principles, experiment, craft, and the courage to discard a working model.",
    plainWords: {
      meaning: "Curiosity here means being willing to check a working method, not collecting novelty. A tool that still works can still be the wrong tool for the next problem.",
      example: "For example, keeping a process because it once saved a project can hide that the project has changed.",
    },
    subtopics: ["First principles", "Experimentation", "Lateral thinking", "Disruption", "Craft"],
  },
  {
    id: "psychology",
    name: "Psychology & Human Behaviour",
    blurb: "Bias, motivation, meaning, and the stories people mistake for evidence.",
    plainWords: {
      meaning: "People explain themselves with stories that feel like proof. The work is to notice which story you are treating as a fact.",
      example: "For example, one vivid complaint can crowd out a year of ordinary good work, because the complaint is the thing in front of you.",
    },
    subtopics: ["Cognitive biases", "Behavioural economics", "Meaning", "Motivation", "Identity"],
  },
  {
    id: "philosophy",
    name: "Philosophy & Personal Growth",
    blurb: "Stoicism, ethics, self-knowledge, and the habits that become a character.",
    plainWords: {
      meaning: "A character is what you repeat, not what you announce. Looking at your own habits is part of the subject, not a side hobby.",
      example: "For example, you become someone who finishes hard work on the days you begin, not on the day you feel ready.",
    },
    subtopics: ["Stoicism", "Existentialism", "Ethics", "Self-knowledge", "Habit"],
  },
  {
    id: "decision",
    name: "Decision-Making & Risk",
    blurb: "Probabilities, second-order effects, optionality, and decisions that survive being wrong.",
    plainWords: {
      meaning: "A good decision can still lose, and a bad one can still win. Judge what you knew at the time, and leave room to be somewhat wrong.",
      example: "For example, arriving safely after driving tired does not make the drive a good decision.",
    },
    subtopics: ["Probabilistic thinking", "Second-order thinking", "Margin of safety", "Optionality", "Judgment"],
  },
  {
    id: "global",
    name: "Global Perspectives",
    blurb: "Geopolitics, institutions, and what the rise and fatigue of civilisations actually teach.",
    plainWords: {
      meaning: "Large events are still about people, rules, and what a group can still ask of itself. Comfort and habit can spend the feeling that holds a group together.",
      example: "For example, a shared kitchen works when people know what is whose. It fails when everyone assumes someone else will handle it.",
    },
    subtopics: ["Geopolitics", "History", "Civilisations", "Institutions", "The commons"],
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_IDS = THEMES.map((theme) => theme.id);

export function themeById(id: string) {
  return THEMES.find((theme) => theme.id === id) ?? null;
}

export const GOALS = [
  { id: "leader", label: "Become a more effective leader" },
  { id: "finance", label: "Develop financial intelligence" },
  { id: "strategy", label: "Sharpen strategic thinking" },
  { id: "negotiation", label: "Become a better negotiator" },
  { id: "eq", label: "Deepen emotional intelligence" },
  { id: "behaviour", label: "Understand human behaviour" },
  { id: "philosophy", label: "Study philosophy with rigour" },
  { id: "decisions", label: "Improve decision-making" },
  { id: "curiosity", label: "Protect intellectual curiosity" },
  { id: "awareness", label: "Build self-awareness" },
] as const;

export const LEARNING_STYLES = [
  { id: "reading", label: "Long-form reading" },
  { id: "dialogue", label: "Questions and dialogue" },
  { id: "cases", label: "Cases and decisions" },
  { id: "contrast", label: "Contrast and debate" },
  { id: "practice", label: "Short daily practice" },
] as const;

export const DIFFICULTIES = [
  { id: "foundational", label: "Foundational" },
  { id: "intermediate", label: "Intermediate" },
  { id: "advanced", label: "Advanced" },
] as const;

export const MENTOR_MODES = [
  { id: "explain", label: "Explain", cue: "Unpack the idea without flattery. Name what it does and does not claim." },
  { id: "challenge", label: "Challenge Me", cue: "Pressure-test the user's reasoning. Find the weakest premise and say so." },
  { id: "devil", label: "Play Devil's Advocate", cue: "Argue the strongest serious case against the user's position." },
  { id: "business", label: "Apply to Business", cue: "Translate the idea into an operating decision. Refuse vague application." },
  { id: "life", label: "Apply to My Life", cue: "Use only what the user has actually shared. Do not invent their circumstances." },
  { id: "debate", label: "Debate", cue: "Take a clear opposing stance and defend it. Concede a point only when it is earned." },
  { id: "socratic", label: "Socratic Method", cue: "Ask one precise question at a time. Do not lecture unless the user is stuck." },
  { id: "historical", label: "Historical Perspective", cue: "Place the idea in its period. Do not modernise it into a slogan." },
  { id: "modern", label: "Modern Perspective", cue: "Show where the idea still bites, and where contemporary conditions break it." },
] as const;

export type MentorModeId = (typeof MENTOR_MODES)[number]["id"];

export function mentorMode(id: string) {
  return MENTOR_MODES.find((mode) => mode.id === id) ?? MENTOR_MODES[0];
}

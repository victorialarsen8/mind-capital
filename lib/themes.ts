export const THEMES = [
  {
    id: "business",
    name: "Business & Strategy",
    blurb: "Competitive advantage, positioning, and what an organisation refuses to do.",
    subtopics: ["Competitive advantage", "Positioning", "Operating rhythm", "Customers", "Coherent action"],
  },
  {
    id: "wealth",
    name: "Wealth & Financial Intelligence",
    blurb: "Capital allocation, compounding, valuation, and the behaviour that undoes them.",
    subtopics: ["Capital allocation", "Compounding", "Valuation", "Incentives", "Margin of safety"],
  },
  {
    id: "power",
    name: "Power & Influence",
    blurb: "Negotiation, persuasion, authority, and the difference between fear and hatred.",
    subtopics: ["Negotiation", "Persuasion", "Authority", "Appearances", "Coalitions"],
  },
  {
    id: "innovation",
    name: "Innovation & Intellectual Curiosity",
    blurb: "First principles, experiment, craft, and the courage to discard a working model.",
    subtopics: ["First principles", "Experimentation", "Lateral thinking", "Disruption", "Craft"],
  },
  {
    id: "psychology",
    name: "Psychology & Human Behaviour",
    blurb: "Bias, motivation, meaning, and the stories people mistake for evidence.",
    subtopics: ["Cognitive biases", "Behavioural economics", "Meaning", "Motivation", "Identity"],
  },
  {
    id: "philosophy",
    name: "Philosophy & Personal Growth",
    blurb: "Stoicism, ethics, self-knowledge, and the habits that become a character.",
    subtopics: ["Stoicism", "Existentialism", "Ethics", "Self-knowledge", "Habit"],
  },
  {
    id: "decision",
    name: "Decision-Making & Risk",
    blurb: "Probabilities, second-order effects, optionality, and decisions that survive being wrong.",
    subtopics: ["Probabilistic thinking", "Second-order thinking", "Margin of safety", "Optionality", "Judgment"],
  },
  {
    id: "global",
    name: "Global Perspectives",
    blurb: "Geopolitics, institutions, and what the rise and fatigue of civilisations actually teach.",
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

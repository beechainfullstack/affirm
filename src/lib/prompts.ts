import type { AffectTheme } from "./types";

/**
 * RUPTURE PROMPTS — the Heideggerian interrogations fired at random intervals.
 * None of these may be answerable with "I'm fine."
 */
export const RUPTURE_PROMPTS: string[] = [
  "Who is speaking through you right now?",
  "Name the invisible architecture of the room you are in.",
  "What are you postponing, and who told you there was time?",
  "What machine are you operating within at this exact moment?",
  "What are you fleeing from in this exact moment?",
  "Whose expectations are you metabolizing as your own desires?",
  "When did you last do something that was not a role?",
  "You opened this device to escape what?",
  "Which of your worries are actually yours?",
  "What would you be doing right now if no one could ever know?",
  "Name one thing you are enduring that you chose.",
  "The day is using you. For what?",
  "What silence are you keeping, and at whose request?",
  "What in you is waiting to be interrupted?",
  "If this hour were your last honest one, what would it expose?",
  "What are you pretending not to know?",
];

export const RUPTURE_TITLES: string[] = [
  "KAIROS — rupture",
  "EIN BRUCH",
  "An interruption, not an affirmation",
  "A call from without",
  "Sei nicht Man. Answer.",
];

/** Dry epitaphs shown when the user flees a rupture. No consolation offered. */
export const FLEE_EPIRAPHS: string[] = [
  "das Man thanks you for your compliance.",
  "The everyday closes over the opening. It always does — for now.",
  "You chose the comfortable horizon. It will charge interest.",
  "The rupture withdraws. It does not forgive; it simply reschedules.",
  "Average resumes its shift.",
  "Somewhere, a possibility quietly files itself away.",
];

export interface ThemeMeta {
  /** The philosophical banner under which the affect is synthesized. */
  term: string;
  label: string;
  color: string;
  /** Vertical lane index in the rhizome map (0 = top). */
  lane: number;
}

export const THEME_META: Record<AffectTheme, ThemeMeta> = {
  machine: { term: "Das Gestell", label: "the apparatus", color: "#7e93a8", lane: 0 },
  flood: { term: "Angst", label: "the flood", color: "#c9a24b", lane: 1 },
  numb: { term: "Langeweile", label: "the numb", color: "#93a094", lane: 2 },
  deferred: { term: "Aufschub", label: "the deferred", color: "#a8b39a", lane: 3 },
  they: { term: "Das Man", label: "the They", color: "#b98a5b", lane: 4 },
  flight: { term: "Ligne de fuite", label: "the line of flight", color: "#8fa98b", lane: 5 },
  debt: { term: "Die Schuld", label: "the debt", color: "#b0563b", lane: 6 },
  unnamed: { term: "Das Unheimliche", label: "the unnamable", color: "#e7e2d6", lane: 7 },
};

export const THEME_ORDER: AffectTheme[] = [
  "machine",
  "flood",
  "numb",
  "deferred",
  "they",
  "flight",
  "debt",
  "unnamed",
];

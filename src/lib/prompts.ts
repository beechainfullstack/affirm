import type { AffectTheme } from "./types";

/**
 * RUPTURE PROMPTS — the questions fired at random, three times a day.
 * None of them may be answerable with "I'm fine."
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

/** Notification titles. Plain, dry, unscheduled. */
export const RUPTURE_TITLES: string[] = [
  "KAIROS",
  "An interruption",
  "A question, unscheduled",
  "Briefly — look up",
  "KAIROS — interrupt",
];

/** Dry one-liners shown when the user dismisses a rupture. No consolation. */
export const FLEE_EPIRAPHS: string[] = [
  "Fine. It will ask again.",
  "The question keeps. It always does.",
  "Not now, then. It reschedules.",
  "The day closes over it. For now.",
  "Dismissed — not forgotten.",
];

export interface ThemeMeta {
  /** Human-readable territory name shown across the UI. */
  term: string;
  /** Short gloss used in tooltips / detail rows. */
  label: string;
  color: string;
  /** Vertical lane index in the history map (0 = top). */
  lane: number;
}

export const THEME_META: Record<AffectTheme, ThemeMeta> = {
  machine: { term: "the machine", label: "systems you run and that run you", color: "#7e93a8", lane: 0 },
  flood: { term: "the flood", label: "anxiety as raw, unnamed force", color: "#c9a24b", lane: 1 },
  numb: { term: "the numb", label: "flatness, scrolling, fog", color: "#93a094", lane: 2 },
  deferred: { term: "the waiting", label: "everything filed under later", color: "#a8b39a", lane: 3 },
  they: { term: "the crowd", label: "living by borrowed expectation", color: "#b98a5b", lane: 4 },
  flight: { term: "the escape", label: "urge to bolt — and where toward", color: "#8fa98b", lane: 5 },
  debt: { term: "the debt", label: "guilt, obligation, unpaid hours", color: "#b0563b", lane: 6 },
  unnamed: { term: "the unnamed", label: "what doesn't fit any lane yet", color: "#e7e2d6", lane: 7 },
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

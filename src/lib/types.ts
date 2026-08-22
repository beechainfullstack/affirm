/**
 * KAIROS — core domain types.
 * The vocabulary is deliberately ontological: nothing in this codebase
 * is allowed to sound like a wellness product.
 */

/** The eight affective territories the synthesizer can assign. */
export type AffectTheme =
  | "machine" // Das Gestell — work, apparatus, throughput
  | "flood" // Angst — anxiety, dread, overflow of the real
  | "numb" // Langeweile — numbness, deep boredom
  | "deferred" // Aufschub — postponed being, stolen time
  | "they" // Das Man — the They, borrowed desire
  | "flight" // Ligne de fuite — lines of flight, departure
  | "debt" // Die Schuld — guilt, prosecution by the past
  | "unnamed"; // Das Unheimliche — the unnamable remainder

/** One growth grafted onto the rhizome: raw affect → vector of becoming. */
export interface RhizomeEntry {
  id: string;
  ts: number;
  /** The user's raw affect, exactly as typed. No cleanup, no judgement. */
  input: string;
  /** The synthesized vector of becoming. */
  vector: string;
  theme: AffectTheme;
  /** 1–5. How hard the affect pressed against the territory. */
  intensity: number;
  /** Which synthesizer produced the vector. */
  source: "qwen" | "local";
}

/** An ontological interruption, as scheduled by the rupture engine. */
export interface RuptureNotice {
  id: string;
  title: string;
  /** The Heideggerian rupture prompt shown in the notification body. */
  prompt: string;
  /** Deep link payload — `kairos://clearing` on device, `#/clearing` on web. */
  deepLink: string;
  firedAt: number;
}

/** Result of the orchestration layer. */
export interface SynthesisResult {
  vector: string;
  theme: AffectTheme;
  intensity: number;
  source: "qwen" | "local";
}

/** User-configurable channel to the SLM (OpenAI-compatible). */
export interface KairosSettings {
  apiBaseUrl: string;
  apiKey: string;
  model: string;
  /** Demo compression: ruptures every 2–5 min instead of 4–8 h. */
  compressedTime: boolean;
  notifications: NotificationPermission | "unsupported";
}

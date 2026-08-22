import { v4 as uuidv4 } from "uuid";
import { FLEE_EPIRAPHS, RUPTURE_PROMPTS, RUPTURE_TITLES } from "./prompts";
import type { RuptureNotice } from "./types";

/**
 * THE RUPTURE ENGINE — Step 3.
 *
 * Ruptures must be unpredictable. A scheduled affirmation is self-care;
 * an unscheduled interruption is ontology. The scheduler jitters every
 * rupture across a wide window so anticipation itself is denied.
 */

export const REAL_MIN_MS = 4 * 60 * 60 * 1000; // 4 h — authentic interval
export const REAL_MAX_MS = 8 * 60 * 60 * 1000; // 8 h
export const COMPRESSED_MIN_MS = 2 * 60 * 1000; // Kairos-time, for the demo
export const COMPRESSED_MAX_MS = 5 * 60 * 1000;

export const RUPTURE_DEEP_LINK = "kairos://clearing";
export const WEB_CLEARING_HASH = "#/clearing";

function rand(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min));
}

export interface ScheduleContext {
  isPremium: boolean;
  compressedTime: boolean;
  lastRuptureAt: number | null;
}

/**
 * scheduleRandomRupture — returns the unix timestamp of the next rupture.
 *
 * - Premium: a rupture every 4–8 h (or 2–5 min under compressed Kairos-time).
 * - Free: one random rupture per day. If today's has fired, the next lands
 *   at a random hour (08:00–21:00) tomorrow. The door is not locked —
 *   it is simply scheduled against you.
 */
export function scheduleRandomRupture(ctx: ScheduleContext): number {
  const now = Date.now();

  if (!ctx.isPremium && ctx.lastRuptureAt) {
    const today = new Date(now).toDateString();
    const firedToday = new Date(ctx.lastRuptureAt).toDateString() === today;
    if (firedToday) {
      const tomorrow = new Date(now + 24 * 60 * 60 * 1000);
      tomorrow.setHours(rand(8, 22), rand(0, 60), rand(0, 60), 0);
      return tomorrow.getTime();
    }
  }

  if (ctx.compressedTime) return now + rand(COMPRESSED_MIN_MS, COMPRESSED_MAX_MS);
  return now + rand(REAL_MIN_MS, REAL_MAX_MS);
}

/** Randomly composes the content of a rupture: title + Heideggerian prompt + deep link. */
export function composeRuptureNotice(): RuptureNotice {
  return {
    id: uuidv4(),
    title: RUPTURE_TITLES[rand(0, RUPTURE_TITLES.length)],
    prompt: RUPTURE_PROMPTS[rand(0, RUPTURE_PROMPTS.length)],
    deepLink: RUPTURE_DEEP_LINK,
    firedAt: Date.now(),
  };
}

export function randomEpitaph(): string {
  return FLEE_EPIRAPHS[rand(0, FLEE_EPIRAPHS.length)];
}

/* ----------------------------- formatting utils ---------------------------- */

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export function formatNextRupture(ts: number, now: number): string {
  const diff = ts - now;
  if (diff <= 0) return "IMMINENT";
  if (diff > 24 * 60 * 60 * 1000) {
    const d = new Date(ts);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `TMRW ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return formatCountdown(diff);
}

export function formatClockTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

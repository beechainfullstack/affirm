import { v4 as uuidv4 } from "uuid";
import { FLEE_EPIRAPHS, RUPTURE_PROMPTS, RUPTURE_TITLES } from "./prompts";
import type { RuptureNotice } from "./types";

/**
 * THE RUPTURE SCHEDULER — three interruptions per day, at times nobody
 * chose. The day is split into three windows; one random instant is drawn
 * from each. A scheduled affirmation is self-care. An unscheduled
 * interruption is the product.
 */

export const DAILY_RUPTURE_COUNT = 3;

/** Waking-hour windows: [startHour, endHour) in decimal hours. */
const DAY_WINDOWS: [number, number][] = [
  [8, 11.5], // morning
  [12, 16.5], // midday
  [17, 20.5], // evening
];

export interface DaySchedule {
  /** e.g. "Mon Jun 01 2026" — the local day this schedule belongs to. */
  date: string;
  /** Three sorted unix timestamps, one per window. */
  times: number[];
}

function rand(min: number, max: number): number {
  return Math.floor(min + Math.random() * (max - min));
}

export function dayKey(ts: number): string {
  return new Date(ts).toDateString();
}

/**
 * Draws today's three rupture times.
 * In compressed (demo) time they land 2–4 minutes apart instead.
 */
export function scheduleDailyRuptures(compressed: boolean, from = Date.now()): DaySchedule {
  if (compressed) {
    const times: number[] = [];
    let t = from + 90_000;
    for (let i = 0; i < DAILY_RUPTURE_COUNT; i++) {
      times.push(t);
      t += rand(120_000, 240_000);
    }
    return { date: dayKey(from), times };
  }

  const times = DAY_WINDOWS.map(([startH, endH]) => {
    const d = new Date(from);
    d.setHours(0, 0, 0, 0);
    const startMin = Math.floor(startH * 60);
    const endMin = Math.floor(endH * 60);
    return d.getTime() + rand(startMin, endMin) * 60_000;
  }).sort((a, b) => a - b);

  return { date: dayKey(from), times };
}

export const RUPTURE_DEEP_LINK = "kairos://clearing";
export const WEB_CLEARING_HASH = "#/clearing";

/** Randomly composes a rupture: title + prompt + deep link. */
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

/* ----------------------------- time formatting ----------------------------- */

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(sec)}`;
}

export function formatDayTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatNextRupture(ts: number, now: number): string {
  const diff = ts - now;
  if (diff <= 0) return "NOW";
  if (diff > 24 * 60 * 60 * 1000) return `TMRW ${formatDayTime(ts)}`;
  return formatCountdown(diff);
}

export function formatClockTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

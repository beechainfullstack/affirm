import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  composeRuptureNotice,
  dayKey,
  DAILY_RUPTURE_COUNT,
  scheduleDailyRuptures,
} from "../lib/scheduler";
import type { DaySchedule } from "../lib/scheduler";
import type { RuptureNotice, RhizomeEntry, SynthesisSettings } from "../lib/types";

/**
 * KAIROS STATE — persisted to localStorage (the web stand-in for
 * expo-sqlite on device).
 *
 * Product rules:
 *  - three interruptions per day, at random times inside three day windows
 *  - free tier: three syntheses per day (one per interruption)
 *  - patron: unlimited interruptions & syntheses
 *  - the map is append-only; nothing is ever edited, only grown
 */
export interface KairosState {
  /** Append-only log of affect → vector grafts. */
  entries: RhizomeEntry[];
  isPremium: boolean;

  /** Today's drawn rupture times. */
  schedule: DaySchedule | null;
  /** The interruption currently on screen. */
  activeRupture: RuptureNotice | null;
  /** Prompt carried into the clearing after a rupture is faced. */
  currentPrompt: string | null;
  lastRuptureAt: number | null;
  facedCount: number;
  fledCount: number;

  /** Free-tier quota: syntheses used on `freeQuotaDate`. */
  freeQuotaDate: string;
  freeQuotaUsed: number;

  accessOpen: boolean;
  settings: SynthesisSettings;

  addEntry: (e: RhizomeEntry) => void;
  ensureSchedule: () => void;
  scheduleNext: () => void;
  fireRupture: (n: RuptureNotice) => void;
  dismissRupture: () => void;
  enterClearing: () => void;
  pullCord: () => void;
  setPremium: (v: boolean) => void;
  consumeFreeSynthesis: () => boolean;
  setAccessOpen: (v: boolean) => void;
  updateSettings: (p: Partial<SynthesisSettings>) => void;
  resetAll: () => void;
}

export const FREE_DAILY_SYNTHESIS = DAILY_RUPTURE_COUNT;

/** The log is append-only but not infinite. */
export const MAX_HISTORY = 300;

export const useKairos = create<KairosState>()(
  persist(
    (set, get) => ({
      entries: [],
      isPremium: false,
      schedule: null,
      activeRupture: null,
      currentPrompt: null,
      lastRuptureAt: null,
      facedCount: 0,
      fledCount: 0,
      freeQuotaDate: "",
      freeQuotaUsed: 0,
      accessOpen: false,
      settings: {
        // Production default: the real schedule — three a day. First-install
        // rescue inside scheduleNext makes sure a new user still feels the
        // loop within minutes. Flip on in settings to compress time for demos.
        kairosTime: false,
        baseUrl: "",
        apiKey: "",
        model: "qwen2.5-7b-instruct",
      },

      addEntry: (e) =>
        set((s) => ({ entries: [e, ...s.entries].slice(0, MAX_HISTORY) })),

      /**
       * Draws a fresh daily schedule.
       *  - real time: three random instants inside today's windows. If the
       *    day is already spent, tomorrow's. And a first-install rescue pulls
       *    the nearest interruption into the next few minutes when nothing
       *    has fired today yet — the loop must be felt before the phone
       *    goes back in the pocket.
       *  - demo time: three instants, minutes apart, always ahead.
       */
      scheduleNext: () => {
        const { settings, lastRuptureAt } = get();
        const now = Date.now();
        const today = dayKey(now);

        if (settings.kairosTime) {
          set({ schedule: scheduleDailyRuptures(true, now) });
          return;
        }

        let drawn = scheduleDailyRuptures(false, now);
        let times = drawn.times.filter((t) => t > now);

        if (times.length === 0) {
          // The day is spent — the next three land tomorrow.
          drawn = scheduleDailyRuptures(false, now + 24 * 60 * 60 * 1000);
          set({ schedule: drawn });
          return;
        }

        const firedToday = lastRuptureAt != null && dayKey(lastRuptureAt) === today;
        if (!firedToday && times[0] - now > 3 * 60 * 60 * 1000) {
          const pulled = now + 120_000 + Math.floor(Math.random() * 180_000);
          times = [pulled, ...times.slice(1)].sort((a, b) => a - b);
        }

        set({ schedule: { date: drawn.date, times } });
      },

      /** Redraws when the schedule is missing, stale, or (demo time) spent. */
      ensureSchedule: () => {
        const s = get();
        const now = Date.now();
        const today = dayKey(now);
        // A schedule dated tomorrow (day already spent) is valid and must not churn.
        const stale =
          !s.schedule ||
          (s.schedule.date !== today && s.schedule.times.every((t) => t <= now));
        const spent =
          s.settings.kairosTime &&
          !!s.schedule &&
          s.schedule.times.every((t) => t <= now);
        if (stale || spent) s.scheduleNext();
      },

      fireRupture: (n) => {
        // A small jolt, where the body allows it.
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          try {
            navigator.vibrate([50, 40, 120]);
          } catch {
            /* the body declines; the clearing does not */
          }
        }
        set({
          activeRupture: n,
          currentPrompt: n.prompt,
          lastRuptureAt: Date.now(),
        });
      },

      dismissRupture: () =>
        set((s) =>
          s.activeRupture ? { activeRupture: null, fledCount: s.fledCount + 1 } : s
        ),

      /** Facing the rupture is what counts. */
      enterClearing: () =>
        set((s) => ({ activeRupture: null, facedCount: s.facedCount + 1 })),

      pullCord: () => get().fireRupture(composeRuptureNotice()),

      setPremium: (v) => set({ isPremium: v }),

      consumeFreeSynthesis: () => {
        const s = get();
        if (s.isPremium) return true;
        const today = dayKey(Date.now());
        if (s.freeQuotaDate !== today) {
          set({ freeQuotaDate: today, freeQuotaUsed: 1 });
          return true;
        }
        if (s.freeQuotaUsed >= FREE_DAILY_SYNTHESIS) return false;
        set({ freeQuotaUsed: s.freeQuotaUsed + 1 });
        return true;
      },

      setAccessOpen: (v) => set({ accessOpen: v }),
      updateSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),

      resetAll: () =>
        set({
          entries: [],
          facedCount: 0,
          fledCount: 0,
          currentPrompt: null,
          lastRuptureAt: null,
          freeQuotaDate: "",
          freeQuotaUsed: 0,
          schedule: null,
        }),
    }),
    { name: "kairos-v3" }
  )
);

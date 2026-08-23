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
        kairosTime: true, // demo default: compressed time, ruptures minutes apart
        baseUrl: "",
        apiKey: "",
        model: "qwen2.5-7b-instruct",
      },

      addEntry: (e) =>
        set((s) => ({ entries: [e, ...s.entries].slice(0, 400) })),

      /** Draws today's three times if missing, stale, or (in demo time) spent. */
      scheduleNext: () =>
        set({ schedule: scheduleDailyRuptures(get().settings.kairosTime) }),

      ensureSchedule: () => {
        const s = get();
        const today = dayKey(Date.now());
        const stale = !s.schedule || s.schedule.date !== today;
        const spent =
          s.settings.kairosTime &&
          !!s.schedule &&
          s.schedule.times.every((t) => t <= Date.now());
        if (stale || spent) s.scheduleNext();
      },

      fireRupture: (n) =>
        set((s) => ({
          activeRupture: n,
          currentPrompt: n.prompt,
          lastRuptureAt: Date.now(),
          facedCount: s.facedCount + 1,
        })),

      dismissRupture: () =>
        set((s) =>
          s.activeRupture ? { activeRupture: null, fledCount: s.fledCount + 1 } : s
        ),

      enterClearing: () => set({ activeRupture: null }),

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

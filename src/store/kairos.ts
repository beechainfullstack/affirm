import { create } from "zustand";
import { persist } from "zustand/middleware";
import { composeRuptureNotice, scheduleRandomRupture } from "../lib/scheduler";
import type { KairosSettings, RhizomeEntry, RuptureNotice } from "../lib/types";

/**
 * STATE ARCHITECTURE — Step 5.
 *
 * On device this maps 1:1 to Zustand + expo-sqlite: `entries` is the rhizome
 * table (append-only log of affect → vector grafts), `isPremium` gates the
 * rupture budget (free: one rupture + one synthesis per day; patron: unlimited),
 * and the scheduler fields survive cold starts so a rupture never "forgets"
 * it was promised.
 */

interface KairosState {
  /* monetization */
  isPremium: boolean;

  /* the rhizome — local, append-only, the premium visualization */
  entries: RhizomeEntry[];

  /* ledger */
  facedCount: number;
  fledCount: number;

  /* scheduler */
  lastRuptureAt: number | null;
  nextRuptureAt: number | null;

  /* free-tier synthesis quota: one per calendar day */
  freeQuotaDate: string | null;

  settings: KairosSettings;

  /* ephemeral UI state */
  activeRupture: RuptureNotice | null;
  currentPrompt: string | null;
  accessOpen: boolean;

  /* actions */
  scheduleNext: () => void;
  fireRupture: (notice: RuptureNotice) => void;
  enterClearing: () => void;
  dismissRupture: () => void;
  pullCord: () => void;
  addEntry: (entry: RhizomeEntry) => void;
  consumeFreeSynthesis: () => boolean;
  togglePremium: () => void;
  updateSettings: (patch: Partial<KairosSettings>) => void;
  setAccessOpen: (open: boolean) => void;
  setCurrentPrompt: (prompt: string | null) => void;
  clearRhizome: () => void;
}

const todayKey = () => new Date().toDateString();

export const useKairos = create<KairosState>()(
  persist(
    (set, get) => ({
      isPremium: false,
      entries: [],
      facedCount: 0,
      fledCount: 0,
      lastRuptureAt: null,
      nextRuptureAt: null,
      freeQuotaDate: null,
      settings: {
        apiBaseUrl: "",
        apiKey: "",
        model: "qwen2.5-7b-instruct",
        compressedTime: true,
        notifications:
          typeof window !== "undefined" && "Notification" in window
            ? Notification.permission
            : "unsupported",
      },
      activeRupture: null,
      currentPrompt: null,
      accessOpen: false,

      scheduleNext: () => {
        const { isPremium, settings, lastRuptureAt } = get();
        set({
          nextRuptureAt: scheduleRandomRupture({
            isPremium,
            compressedTime: settings.compressedTime,
            lastRuptureAt,
          }),
        });
      },

      fireRupture: (notice) => {
        set({ activeRupture: notice, lastRuptureAt: Date.now() });
        get().scheduleNext();
      },

      enterClearing: () => {
        const { activeRupture } = get();
        if (!activeRupture) return;
        set({
          currentPrompt: activeRupture.prompt,
          activeRupture: null,
          facedCount: get().facedCount + 1,
        });
      },

      dismissRupture: () => {
        // Idempotent: fleeing an already-withdrawn rupture counts nothing.
        if (!get().activeRupture) return;
        set({ activeRupture: null, fledCount: get().fledCount + 1 });
      },

      /** Voluntary rupture — always permitted. Resoluteness is not rationed. */
      pullCord: () => {
        const notice = composeRuptureNotice();
        set({
          currentPrompt: notice.prompt,
          activeRupture: null,
          lastRuptureAt: Date.now(),
          facedCount: get().facedCount + 1,
        });
        get().scheduleNext();
      },

      addEntry: (entry) => set({ entries: [...get().entries, entry] }),

      /** Free tier: one synthesis per calendar day. Patron: the door is gone. */
      consumeFreeSynthesis: () => {
        const { isPremium, freeQuotaDate } = get();
        if (isPremium) return true;
        if (freeQuotaDate === todayKey()) return false;
        set({ freeQuotaDate: todayKey() });
        return true;
      },

      togglePremium: () => set({ isPremium: !get().isPremium }),

      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),

      setAccessOpen: (open) => set({ accessOpen: open }),

      setCurrentPrompt: (prompt) => set({ currentPrompt: prompt }),

      clearRhizome: () => set({ entries: [], facedCount: 0, fledCount: 0 }),
    }),
    {
      name: "kairos-rhizome-v1",
      partialize: (s) => ({
        isPremium: s.isPremium,
        entries: s.entries,
        facedCount: s.facedCount,
        fledCount: s.fledCount,
        lastRuptureAt: s.lastRuptureAt,
        nextRuptureAt: s.nextRuptureAt,
        freeQuotaDate: s.freeQuotaDate,
        settings: s.settings,
        currentPrompt: s.currentPrompt,
      }),
    }
  )
);

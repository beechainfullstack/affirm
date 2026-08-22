import { useEffect, useRef, useState } from "react";
import { useKairos } from "../store/kairos";
import { composeRuptureNotice, WEB_CLEARING_HASH } from "../lib/scheduler";
import type { RuptureNotice } from "../lib/types";

/* ------------------------------ reduced motion ----------------------------- */

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/* ------------------------------ ticking clock ------------------------------ */

export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/* ------------------------------ scroll reveal ------------------------------ */

export function useReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "-10% 0px", threshold: 0.06 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, inView };
}

/* ------------------------------ scramble decode ---------------------------- */

const SCRAMBLE_CHARS = "KAIROS·—×∅Δ";

export function useScramble(text: string | null, duration = 820): string {
  const reduced = usePrefersReducedMotion();
  const [out, setOut] = useState(text ?? "");
  useEffect(() => {
    if (!text) {
      setOut("");
      return;
    }
    if (reduced) {
      setOut(text);
      return;
    }
    const total = Math.max(16, Math.min(40, text.length + 8));
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const reveal = Math.floor((frame / total) * text.length);
      let s = text.slice(0, reveal);
      for (let i = reveal; i < text.length; i++) {
        s +=
          text[i] === " "
            ? " "
            : SCRAMBLE_CHARS[(i * 7 + frame * 3) % SCRAMBLE_CHARS.length];
      }
      setOut(s);
      if (reveal >= text.length) {
        setOut(text);
        clearInterval(id);
      }
    }, duration / total);
    return () => clearInterval(id);
  }, [text, reduced, duration]);
  return out;
}

/* ------------------------------ rupture engine ----------------------------- */

function pushSystemNotification(notice: RuptureNotice) {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    Notification.permission !== "granted"
  )
    return;
  try {
    const n = new Notification(notice.title, {
      body: notice.prompt,
      tag: notice.id,
      requireInteraction: true,
    });
    n.onclick = () => {
      window.focus();
      window.location.hash = WEB_CLEARING_HASH;
      n.close();
    };
  } catch {
    /* some mobile browsers block constructor-based notifications; the in-app overlay still fires */
  }
}

/**
 * Mounts the rupture engine:
 *  - the first rupture of a session arrives ~2.4 s after load (the opening),
 *  - a 1 s sweep fires any rupture whose scheduled time has come,
 *  - real push notifications are dispatched when the tab is hidden.
 */
export function useRuptureEngine() {
  const booted = useRef(false);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;

    const store = useKairos.getState();
    if (!store.nextRuptureAt) store.scheduleNext();

    let openingTimer: ReturnType<typeof setTimeout> | undefined;
    if (!sessionStorage.getItem("kairos:booted")) {
      sessionStorage.setItem("kairos:booted", "1");
      openingTimer = setTimeout(() => {
        const s = useKairos.getState();
        if (!s.activeRupture) s.fireRupture(composeRuptureNotice());
      }, 2400);
    }

    const sweep = setInterval(() => {
      const s = useKairos.getState();
      if (s.nextRuptureAt && Date.now() >= s.nextRuptureAt && !s.activeRupture) {
        const notice = composeRuptureNotice();
        s.fireRupture(notice);
        if (document.hidden) pushSystemNotification(notice);
      }
    }, 1000);

    return () => {
      if (openingTimer) clearTimeout(openingTimer);
      clearInterval(sweep);
    };
  }, []);
}

/* ------------------------------ install prompt ----------------------------- */

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Captures Chrome/Android's "add to home screen" moment when it becomes available. */
export function useInstallPrompt() {
  const [evt, setEvt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setEvt(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const promptInstall = async () => {
    if (!evt) return;
    await evt.prompt();
    const { outcome } = await evt.userChoice;
    if (outcome === "accepted") setEvt(null);
  };

  return { canInstall: !!evt && !installed, promptInstall };
}

/* ------------------------------ deep-link router --------------------------- */

export function useClearingDeepLink() {
  useEffect(() => {
    const go = () => {
      if (window.location.hash.includes("clearing")) {
        const el = document.getElementById("clearing");
        if (el) {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        }
      }
    };
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
}

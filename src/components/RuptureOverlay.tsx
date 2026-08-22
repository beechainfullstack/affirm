import { useEffect, useState } from "react";
import { useKairos } from "../store/kairos";
import { randomEpitaph } from "../lib/scheduler";
import { useScramble } from "../hooks/useKairosHooks";
import { GlyphRupture } from "./Icons";

/**
 * THE RUPTURE — an ontological interruption rendered as a full-screen event.
 * Enter: the prompt becomes the clearing. Flee: an epitaph, then das Man resumes.
 */
export function RuptureOverlay() {
  const notice = useKairos((s) => s.activeRupture);
  const enterClearing = useKairos((s) => s.enterClearing);
  const dismissRupture = useKairos((s) => s.dismissRupture);
  const facedCount = useKairos((s) => s.facedCount);
  const fledCount = useKairos((s) => s.fledCount);

  const [epitaph, setEpitaph] = useState<string | null>(null);
  const prompt = useScramble(notice?.prompt ?? null);

  useEffect(() => {
    if (!notice) setEpitaph(null);
  }, [notice]);

  // Keyboard: Enter faces the rupture, Escape flees it.
  useEffect(() => {
    if (!notice) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter") onEnter();
      if (e.key === "Escape") onFlee();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notice]);

  if (!notice) return null;

  const onEnter = () => {
    if (epitaph) return;
    enterClearing();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("clearing")
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    window.location.hash = "clearing";
  };

  const onFlee = () => {
    if (epitaph) return;
    setEpitaph(randomEpitaph());
    setTimeout(() => dismissRupture(), 1900);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center px-5"
      style={{ background: "rgba(6,8,7,0.88)" }}
      role="dialog"
      aria-modal="true"
      aria-label="Rupture"
    >
      <div className="anim-drop-in relative w-full max-w-2xl border border-seam bg-pit px-7 py-10 sm:px-12 sm:py-14">
        {/* corner rupture marks */}
        <span className="absolute left-3 top-3 h-3 w-3 border-l border-t border-ember" />
        <span className="absolute right-3 top-3 h-3 w-3 border-r border-t border-ember" />
        <span className="absolute bottom-3 left-3 h-3 w-3 border-b border-l border-ember" />
        <span className="absolute bottom-3 right-3 h-3 w-3 border-b border-r border-ember" />

        <div className="mb-8 flex items-center justify-between gap-4">
          <span className="kicker flex items-center gap-3 text-ember">
            <span className="anim-pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-ember" />
            Ein Bruch — Interrupt Nº {facedCount + fledCount + 1}
          </span>
          <GlyphRupture className="h-5 w-5 text-ember" />
        </div>

        {epitaph ? (
          <div className="anim-rise-in">
            <p className="font-display text-2xl italic leading-snug text-ash sm:text-3xl">
              {epitaph}
            </p>
            <p className="kicker mt-6 text-smoke">the rupture withdraws. it reschedules.</p>
          </div>
        ) : (
          <>
            <p
              className="font-display min-h-[7rem] text-[clamp(1.7rem,4.2vw,3.1rem)] italic leading-[1.15] text-bone"
              aria-live="polite"
            >
              {prompt}
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={onEnter}
                className="group border border-bone bg-bone px-6 py-3.5 text-left font-mono text-[0.7rem] uppercase tracking-[0.25em] text-void transition-colors duration-300 hover:bg-transparent hover:text-bone"
              >
                Enter the clearing
                <span className="ml-3 inline-block transition-transform duration-300 group-hover:translate-x-1.5">
                  →
                </span>
              </button>
              <button
                onClick={onFlee}
                className="border border-seam px-6 py-3.5 text-left font-mono text-[0.7rem] uppercase tracking-[0.25em] text-smoke transition-colors duration-300 hover:border-oxide hover:text-oxide"
              >
                Flee
              </button>
            </div>
          </>
        )}

        <p className="mt-10 border-t border-seam pt-4 font-mono text-[0.62rem] tracking-[0.18em] text-smoke">
          deep link {notice.deepLink} → #/clearing · title: {notice.title.toLowerCase()}
        </p>
      </div>
    </div>
  );
}

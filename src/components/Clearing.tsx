import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useKairos } from "../store/kairos";
import { generateVectorOfBecoming } from "../lib/synthesizer";
import { THEME_META } from "../lib/prompts";
import { formatClockTime } from "../lib/scheduler";
import { useScramble } from "../hooks/useKairosHooks";
import { GlyphCord, GlyphCopy, GlyphLock, GlyphVector } from "./Icons";
import type { RhizomeEntry, SynthesisResult } from "../lib/types";

type Phase = "idle" | "loading" | "done" | "blocked";

/**
 * THE CLEARING — Step 4.
 * Stark, stripped, immersive. The rupture prompt stands alone; below it,
 * one borderless intake for raw affect, and the instrument that turns
 * affect into a vector of becoming.
 */
export function Clearing() {
  const currentPrompt = useKairos((s) => s.currentPrompt);
  const lastRuptureAt = useKairos((s) => s.lastRuptureAt);
  const isPremium = useKairos((s) => s.isPremium);
  const freeQuotaDate = useKairos((s) => s.freeQuotaDate);
  const settings = useKairos((s) => s.settings);
  const consumeFreeSynthesis = useKairos((s) => s.consumeFreeSynthesis);
  const addEntry = useKairos((s) => s.addEntry);
  const pullCord = useKairos((s) => s.pullCord);
  const setAccessOpen = useKairos((s) => s.setAccessOpen);

  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<SynthesisResult | null>(null);
  const [entry, setEntry] = useState<RhizomeEntry | null>(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const prompt = useScramble(currentPrompt);

  // When a rupture is faced, the clearing receives the writer.
  useEffect(() => {
    if (currentPrompt) {
      setPhase("idle");
      const t = setTimeout(() => textareaRef.current?.focus(), 350);
      return () => clearTimeout(t);
    }
  }, [currentPrompt]);

  const quotaSpent = !isPremium && freeQuotaDate === new Date().toDateString();

  const onSynthesize = async () => {
    const text = input.trim();
    if (text.length < 3 || phase === "loading") return;
    if (!consumeFreeSynthesis()) {
      setPhase("blocked");
      return;
    }
    setPhase("loading");
    setResult(null);
    setEntry(null);

    const started = Date.now();
    const res = await generateVectorOfBecoming(text, settings);
    // The synthesis should feel like a rite, not a latency.
    const wait = Math.max(0, 1150 - (Date.now() - started));

    setTimeout(() => {
      const e: RhizomeEntry = {
        id: uuidv4(),
        ts: Date.now(),
        input: text,
        vector: res.vector,
        theme: res.theme,
        intensity: res.intensity,
        source: res.source,
      };
      addEntry(e);
      setResult(res);
      setEntry(e);
      setInput("");
      setPhase("done");
    }, wait);
  };

  const onCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.vector);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard denied — the vector remains on screen regardless */
    }
  };

  const sentences = result ? result.vector.split(/(?<=[.!?])\s+/) : [];
  const meta = result ? THEME_META[result.theme] : null;
  const thrown = new Date();

  return (
    <section id="clearing" className="relative overflow-hidden">
      {/* the breathing ring of the Lichtung */}
      <div className="pointer-events-none absolute left-1/2 top-[38%] -z-10 -translate-x-1/2 -translate-y-1/2">
        <svg
          viewBox="0 0 600 600"
          className="anim-breathe h-[min(88vw,760px)] w-[min(88vw,760px)] text-seam"
        >
          <circle cx="300" cy="300" r="288" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle
            cx="300"
            cy="300"
            r="210"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.6"
            strokeDasharray="3 9"
          />
        </svg>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          {/* ----------------------------- the prompt ---------------------------- */}
          <div className="lg:col-span-7">
            <p className="kicker text-ember">
              01 — Die Lichtung <span className="text-smoke">/ the clearing</span>
            </p>

            <div className="mt-8 min-h-[16rem]">
              {currentPrompt ? (
                <>
                  <p
                    className="font-display text-[clamp(2.1rem,5.2vw,4.1rem)] italic leading-[1.08] text-bone"
                    aria-live="polite"
                  >
                    {prompt}
                  </p>
                  <p className="mt-6 font-mono text-[0.68rem] tracking-[0.18em] text-smoke">
                    THROWN INTO: {thrown.toDateString().toUpperCase()} ·{" "}
                    {String(thrown.getHours()).padStart(2, "0")}:
                    {String(thrown.getMinutes()).padStart(2, "0")} — THE COORDINATES WERE NOT
                    CHOSEN
                  </p>
                </>
              ) : (
                <>
                  <p className="font-display text-[clamp(1.9rem,4.4vw,3.4rem)] italic leading-[1.12] text-smoke">
                    The clearing is quiet.
                  </p>
                  <p className="mt-6 max-w-md font-mono text-[0.7rem] leading-relaxed tracking-[0.14em] text-smoke">
                    AWAITING RUPTURE{lastRuptureAt ? ` — LAST ONE: ${formatClockTime(lastRuptureAt)}` : ""}. OR ACT IN
                    RESOLUTENESS: PULL THE CORD YOURSELF.
                  </p>
                </>
              )}
            </div>

            <button
              onClick={() => pullCord()}
              className="group mt-10 flex items-center gap-4 border border-seam px-5 py-3.5 font-mono text-[0.68rem] uppercase tracking-[0.24em] text-ash transition-colors duration-300 hover:border-ember hover:text-ember"
            >
              <GlyphCord className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              Pull the cord — voluntary rupture
            </button>
          </div>

          {/* --------------------------- the instrument -------------------------- */}
          <div className="lg:col-span-5">
            <div className="border border-seam bg-pit/70 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="affect"
                  className="kicker text-[0.62rem] text-ash"
                >
                  Raw affect
                </label>
                <span className="font-mono text-[0.6rem] tracking-[0.16em] text-smoke">
                  {input.length} CHARS · NO PERFORMANCE
                </span>
              </div>

              <textarea
                id="affect"
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") onSynthesize();
                }}
                rows={4}
                placeholder="Speak plainly. What is pressing on you in this exact moment?"
                className="mt-4 w-full resize-none border-b border-seam bg-transparent pb-3 text-lg leading-relaxed text-bone outline-none transition-colors duration-300 placeholder:text-smoke focus:border-bone"
              />

              <div className="mt-3 flex items-center justify-between">
                <span
                  className={`font-mono text-[0.6rem] tracking-[0.16em] ${
                    quotaSpent ? "text-oxide" : "text-smoke"
                  }`}
                >
                  {isPremium
                    ? "PATRON — UNLIMITED SYNTHESIS"
                    : quotaSpent
                      ? "QUOTA SPENT — RESETS AT MIDNIGHT"
                      : "1 SYNTHESIS REMAINING TODAY"}
                </span>
                <span className="hidden font-mono text-[0.6rem] tracking-[0.16em] text-smoke sm:inline">
                  ⌘⏎ TO SYNTHESIZE
                </span>
              </div>

              <button
                onClick={onSynthesize}
                disabled={input.trim().length < 3 || phase === "loading"}
                className="group mt-6 flex w-full items-center justify-between border border-ember bg-ember/0 px-5 py-4 font-mono text-[0.7rem] uppercase tracking-[0.26em] text-ember transition-all duration-300 enabled:hover:bg-ember enabled:hover:text-void disabled:cursor-not-allowed disabled:border-seam disabled:text-smoke"
              >
                Synthesize
                <GlyphVector className="h-4 w-4 transition-transform duration-300 group-enabled:group-hover:translate-x-1.5" />
              </button>

              {/* ------------------------------ states ------------------------------ */}

              {phase === "loading" && (
                <div className="anim-rise-in mt-8 border-t border-seam pt-6">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.22em] text-gold">
                    Deterritorializing<span className="ellipsis-live" />
                  </p>
                  <div className="mt-4 flex gap-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <span
                        key={i}
                        className="anim-pulse-dot h-1.5 w-6 bg-seam"
                        style={{ animationDelay: `${i * 0.18}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {phase === "blocked" && (
                <div className="anim-rise-in mt-8 border-t border-seam pt-6">
                  <div className="flex items-start gap-4">
                    <GlyphLock className="mt-1 h-5 w-5 shrink-0 text-oxide" />
                    <div>
                      <p className="font-display text-xl italic text-bone">
                        The door is shut until midnight.
                      </p>
                      <p className="mt-2 font-mono text-[0.66rem] leading-relaxed tracking-[0.1em] text-ash">
                        FREE TIER: ONE RUPTURE, ONE SYNTHESIS, PER DAY. PATRON ACCESS REMOVES THE
                        DOOR.
                      </p>
                      <button
                        onClick={() => setAccessOpen(true)}
                        className="mt-4 border border-bone px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-bone transition-colors duration-300 hover:bg-bone hover:text-void"
                      >
                        Become patron
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {phase === "done" && result && meta && entry && (
                <div className="mt-8 border-t border-seam pt-6">
                  <div className="flex items-center justify-between">
                    <p className="kicker text-[0.62rem] text-ash">
                      Vector of becoming <span className="text-smoke">/</span>{" "}
                      <span style={{ color: meta.color }}>{meta.term}</span>
                    </p>
                    <span
                      className="inline-block h-2.5 w-2.5"
                      style={{ background: meta.color }}
                      title={`${meta.term} — ${meta.label}`}
                    />
                  </div>

                  <div className="mt-5 space-y-3">
                    {sentences.map((s, i) => (
                      <p
                        key={i}
                        className="anim-rise-in font-display text-[1.12rem] leading-snug text-bone"
                        style={{ animationDelay: `${i * 0.28}s` }}
                      >
                        {s}
                      </p>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-seam pt-4">
                    <span className="font-mono text-[0.58rem] tracking-[0.16em] text-smoke">
                      {result.source === "qwen"
                        ? settings.model.toUpperCase()
                        : "LOCAL DOCTRINE ENGINE"}
                    </span>
                    <span className="flex items-center gap-1" title={`intensity ${result.intensity}/5`}>
                      {[1, 2, 3, 4, 5].map((i) => (
                        <span
                          key={i}
                          className={`h-1.5 w-2.5 ${i <= result.intensity ? "bg-ember" : "bg-seam"}`}
                        />
                      ))}
                    </span>
                    <span className="font-mono text-[0.58rem] tracking-[0.16em] text-sage">
                      GRAFTED ONTO THE RHIZOME
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                      <button
                        onClick={onCopy}
                        className="flex items-center gap-2 border border-seam px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ash transition-colors duration-200 hover:border-bone hover:text-bone"
                      >
                        <GlyphCopy className="h-3 w-3" />
                        {copied ? "copied" : "copy"}
                      </button>
                      <button
                        onClick={() => {
                          setPhase("idle");
                          setResult(null);
                          pullCord();
                        }}
                        className="border border-seam px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ash transition-colors duration-200 hover:border-ember hover:text-ember"
                      >
                        next rupture
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <p className="mt-5 px-1 font-mono text-[0.62rem] leading-relaxed tracking-[0.12em] text-smoke">
              KAIROS DOES NOT AFFIRM THE EGO. IT SYNTHESIZES THE AFFECT INTO A DIRECTION —
              DIAGNOSIS, REFRAIME, DIRECTIVE. NOTHING TO FEEL GOOD ABOUT. EVERYTHING TO BECOME.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

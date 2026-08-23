import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useKairos, FREE_DAILY_SYNTHESIS } from "../store/kairos";
import { generateVectorOfBecoming } from "../lib/synthesizer";
import { THEME_META } from "../lib/prompts";
import { formatDayTime } from "../lib/scheduler";
import {
  nextScheduledTime,
  useNotificationPermission,
  useNow,
  useScramble,
} from "../hooks/useKairosHooks";
import { GlyphBell, GlyphCopy, GlyphCord, GlyphLock, GlyphVector } from "./Icons";
import type { RhizomeEntry, SynthesisResult } from "../lib/types";

type Phase = "idle" | "loading" | "done" | "blocked";

/**
 * THE CLEARING — the whole app, essentially.
 * Stark, stripped, immersive: the question stands alone, one borderless
 * intake for the raw answer, one button that turns it into a vector.
 */
export function Clearing() {
  const now = useNow(1000);
  const currentPrompt = useKairos((s) => s.currentPrompt);
  const schedule = useKairos((s) => s.schedule);
  const isPremium = useKairos((s) => s.isPremium);
  const freeQuotaDate = useKairos((s) => s.freeQuotaDate);
  const freeQuotaUsed = useKairos((s) => s.freeQuotaUsed);
  const settings = useKairos((s) => s.settings);
  const consumeFreeSynthesis = useKairos((s) => s.consumeFreeSynthesis);
  const addEntry = useKairos((s) => s.addEntry);
  const pullCord = useKairos((s) => s.pullCord);
  const setAccessOpen = useKairos((s) => s.setAccessOpen);
  const { state: notifState, request: requestNotif } = useNotificationPermission();

  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<SynthesisResult | null>(null);
  const [entry, setEntry] = useState<RhizomeEntry | null>(null);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const prompt = useScramble(currentPrompt);
  const next = nextScheduledTime(schedule, now);
  const today = new Date().toDateString();
  const usedToday = freeQuotaDate === today ? freeQuotaUsed : 0;
  const remaining = Math.max(0, FREE_DAILY_SYNTHESIS - usedToday);
  const quotaSpent = !isPremium && remaining === 0;

  // When a rupture is faced, the clearing receives the writer.
  useEffect(() => {
    if (currentPrompt) {
      setPhase("idle");
      const t = setTimeout(() => textareaRef.current?.focus(), 350);
      return () => clearTimeout(t);
    }
  }, [currentPrompt]);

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

  const onShare = async () => {
    if (!result || typeof navigator.share !== "function") return;
    try {
      await navigator.share({ title: "KAIROS", text: result.vector });
    } catch {
      /* dismissed — the vector stays where it was born */
    }
  };

  const sentences = result ? result.vector.split(/(?<=[.!?])\s+/) : [];
  const meta = result ? THEME_META[result.theme] : null;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <section
      id="clearing"
      className="relative flex min-h-[calc(100dvh-57px)] items-center overflow-hidden"
    >
      {/* the breathing ring of the clearing */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2">
        <svg
          viewBox="0 0 600 600"
          className="anim-breathe h-[min(92vw,780px)] w-[min(92vw,780px)] text-seam"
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

      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* ----------------------------- the prompt ---------------------------- */}
          <div className="lg:col-span-7">
            <p className="kicker text-ember">the clearing</p>

            <div className="mt-7 min-h-[15rem]">
              {currentPrompt ? (
                <p
                  className="font-display text-[clamp(2.2rem,5.4vw,4.3rem)] italic leading-[1.08] text-bone"
                  aria-live="polite"
                >
                  {prompt}
                </p>
              ) : (
                <>
                  <p className="font-display text-[clamp(2rem,4.6vw,3.6rem)] italic leading-[1.12] text-smoke">
                    Quiet, for now.
                  </p>
                  <p className="mt-6 font-mono text-[0.7rem] tracking-[0.14em] text-smoke">
                    {next != null
                      ? `NEXT INTERRUPTION AT ${formatDayTime(next)}`
                      : settings.kairosTime
                        ? "NEXT INTERRUPTION IMMINENT"
                        : "THREE FOR TODAY, SPENT. MORE AT MIDNIGHT."}
                  </p>
                </>
              )}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                onClick={() => pullCord()}
                className="group flex items-center gap-3 border border-seam px-5 py-3 font-mono text-[0.66rem] uppercase tracking-[0.24em] text-ash transition-colors duration-300 hover:border-ember hover:text-ember"
              >
                <GlyphCord className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                Interrupt me now
              </button>

              {notifState === "default" && (
                <button
                  onClick={() => requestNotif()}
                  className="flex items-center gap-2 font-mono text-[0.64rem] uppercase tracking-[0.2em] text-smoke underline decoration-seam underline-offset-4 transition-colors duration-200 hover:text-bone"
                >
                  <GlyphBell className="h-3.5 w-3.5" />
                  Turn on notifications
                </button>
              )}
            </div>
          </div>

          {/* --------------------------- the instrument -------------------------- */}
          <div className="lg:col-span-5">
            <div className="border border-seam bg-pit/70 p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <label htmlFor="affect" className="kicker text-[0.62rem] text-ash">
                  Say it plainly
                </label>
                <span className="font-mono text-[0.6rem] tracking-[0.16em] text-smoke">
                  {input.length} CHARS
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
                placeholder="What is actually pressing on you in this exact moment?"
                className="mt-4 w-full resize-none border-b border-seam bg-transparent pb-3 text-lg leading-relaxed text-bone outline-none transition-colors duration-300 placeholder:text-smoke focus:border-bone"
              />

              <div className="mt-3">
                <span
                  className={`font-mono text-[0.6rem] tracking-[0.16em] ${
                    quotaSpent ? "text-oxide" : "text-smoke"
                  }`}
                >
                  {isPremium
                    ? "PATRON — UNLIMITED SYNTHESIS"
                    : quotaSpent
                      ? "TODAY'S SYNTHESIS IS SPENT — RESETS AT MIDNIGHT"
                      : `${remaining} OF ${FREE_DAILY_SYNTHESIS} SYNTHESIS LEFT TODAY`}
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
                    Synthesizing<span className="ellipsis-live" />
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
                        That's three for today.
                      </p>
                      <p className="mt-2 font-mono text-[0.66rem] leading-relaxed tracking-[0.1em] text-ash">
                        RESETS AT MIDNIGHT — OR GO UNLIMITED.
                      </p>
                      <button
                        onClick={() => setAccessOpen(true)}
                        className="mt-4 border border-bone px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-bone transition-colors duration-300 hover:bg-bone hover:text-void"
                      >
                        Go unlimited
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {phase === "done" && result && meta && entry && (
                <div className="mt-8 border-t border-seam pt-6">
                  <div className="flex items-center justify-between">
                    <p className="kicker text-[0.62rem] text-ash">
                      your vector <span className="text-smoke">/</span>{" "}
                      <span style={{ color: meta.color }}>{meta.term}</span>
                    </p>
                    <span
                      className="inline-block h-2.5 w-2.5"
                      style={{ background: meta.color }}
                      title={meta.label}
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
                        : "KAIROS ENGINE"}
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
                      SAVED TO HISTORY
                    </span>
                    <div className="ml-auto flex items-center gap-2">
                      {canShare && (
                        <button
                          onClick={onShare}
                          className="border border-seam px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ash transition-colors duration-200 hover:border-bone hover:text-bone"
                        >
                          share
                        </button>
                      )}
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
                        another
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

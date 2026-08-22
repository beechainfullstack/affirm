import { useState } from "react";
import { QWEN_SYSTEM_PROMPT } from "../lib/systemPrompt";
import { useReveal } from "../hooks/useKairosHooks";
import { GlyphCopy } from "./Icons";

const PIPELINE: { step: string; detail: string }[] = [
  { step: "expo-notifications", detail: "randomized interrupt · 4–8 h jitter" },
  { step: "kairos://clearing", detail: "deep link straight into the clearing" },
  { step: "clearing UI", detail: "prompt + borderless affect intake · NativeWind" },
  { step: "orchestrator", detail: "generateVectorOfBecoming() · Node/Edge, TS" },
  { step: "qwen2.5-7b-instruct", detail: "OpenAI-compatible · Groq / Together / Ollama" },
  { step: "vector of becoming", detail: "≤ 70 words · ends in a directive" },
  { step: "expo-sqlite rhizome", detail: "append-only log of grafts" },
];

export function Blueprint() {
  const { ref, inView } = useReveal<HTMLDivElement>();
  const [copied, setCopied] = useState(false);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(QWEN_SYSTEM_PROMPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the prompt remains readable on screen regardless */
    }
  };

  return (
    <section id="bauplan" className="border-t border-seam">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <div ref={ref} className={`reveal ${inView ? "is-in" : ""}`}>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="kicker text-steel">04 — Der Bauplan</p>
              <h2 className="font-display mt-5 text-[clamp(2rem,4.6vw,3.6rem)] italic leading-[1.05] text-bone">
                The architecture
                <br />
                of the interruption.
              </h2>
            </div>
            <p className="max-w-sm font-mono text-[0.68rem] leading-relaxed tracking-[0.1em] text-ash">
              THIS WEB BUILD IS THE REFERENCE IMPLEMENTATION: SAME ORCHESTRATOR, SAME SCHEDULER,
              SAME DOCTRINE. THE MOBILE TARGET IS EXPO SDK 51 + EXPO ROUTER + NATIVEWIND.
            </p>
          </div>

          {/* pipeline */}
          <div className="mt-14 flex flex-wrap items-stretch gap-3">
            {PIPELINE.map((p, i) => (
              <div key={p.step} className="flex items-center gap-3">
                <div className="h-full border border-seam bg-pit/70 px-4 py-4 transition-colors duration-300 hover:border-steel/60">
                  <p className="font-mono text-[0.7rem] tracking-[0.1em] text-bone">{p.step}</p>
                  <p className="mt-1.5 max-w-[13rem] font-mono text-[0.56rem] leading-relaxed tracking-[0.08em] text-smoke">
                    {p.detail}
                  </p>
                </div>
                {i < PIPELINE.length - 1 && (
                  <span className="font-mono text-sm text-smoke" aria-hidden="true">
                    →
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-12">
            {/* system prompt */}
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between border border-seam bg-pit/70 px-5 py-3.5">
                <p className="kicker text-[0.62rem] text-ash">
                  system prompt <span className="text-smoke">/ qwen2.5-7b-instruct</span>
                </p>
                <button
                  onClick={copyPrompt}
                  className="flex items-center gap-2 border border-seam px-3 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-ash transition-colors duration-200 hover:border-steel hover:text-steel"
                >
                  <GlyphCopy className="h-3 w-3" />
                  {copied ? "copied" : "copy"}
                </button>
              </div>
              <pre className="max-h-[26rem] overflow-auto border border-t-0 border-seam bg-pit p-5 font-mono text-[0.68rem] leading-relaxed tracking-[0.02em] text-ash">
                {QWEN_SYSTEM_PROMPT}
              </pre>
            </div>

            {/* specs */}
            <div className="space-y-8 lg:col-span-5">
              <div className="border border-seam bg-pit/70 p-6">
                <p className="kicker text-[0.62rem] text-gold">scheduleRandomRupture()</p>
                <ul className="mt-4 space-y-2.5 font-mono text-[0.64rem] leading-relaxed tracking-[0.08em] text-ash">
                  <li>· premium — one interrupt per 4–8 h, uniformly jittered</li>
                  <li>· free — one interrupt per calendar day, 08:00–21:00</li>
                  <li>· kairos-time (demo) — compressed to 2–5 min</li>
                  <li>· payload carries the deep link: kairos://clearing</li>
                  <li>· voluntary ruptures (the cord) are never rationed</li>
                </ul>
              </div>

              <div className="border border-seam bg-pit/70 p-6">
                <p className="kicker text-[0.62rem] text-sage">monetization</p>
                <ul className="mt-4 space-y-2.5 font-mono text-[0.64rem] leading-relaxed tracking-[0.08em] text-ash">
                  <li>
                    <span className="text-bone">FREE —</span> 1 rupture + 1 synthesis per day
                  </li>
                  <li>
                    <span className="text-bone">PATRON —</span> unlimited ruptures & synthesis,
                    full rhizome visualization, context-aware scheduling
                  </li>
                  <li>· state: Zustand + persist ⇢ expo-sqlite on device</li>
                  <li>· the rhizome is the product; everything else is the wound</li>
                </ul>
              </div>

              <div className="border border-seam bg-pit/70 p-6">
                <p className="kicker text-[0.62rem] text-oxide">output contract</p>
                <p className="mt-4 font-mono text-[0.64rem] leading-relaxed tracking-[0.08em] text-ash">
                  45–70 WORDS · SECOND PERSON · THREE MOVEMENTS: DIAGNOSIS → REFRAIME →
                  DIRECTIVE. NO THERAPY-SPEAK, NO TOXIC POSITIVITY, NO EGO AFFIRMATION, NO
                  EMOJI. THE FINAL SENTENCE IS ALWAYS AN ORDER.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

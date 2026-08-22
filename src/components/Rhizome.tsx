import { useMemo, useState } from "react";
import { useKairos } from "../store/kairos";
import { THEME_META, THEME_ORDER } from "../lib/prompts";
import { formatClockTime } from "../lib/scheduler";
import { useReveal } from "../hooks/useKairosHooks";
import { GlyphSprout } from "./Icons";
import type { AffectTheme, RhizomeEntry } from "../lib/types";

/**
 * THE RHIZOME — the premium visualization.
 * History rendered as lateral growth: no root, no hierarchy, only grafts.
 * Each entry is a node on the lane of its affect territory, joined by the
 * line of its becomings.
 */
export function Rhizome() {
  const entries = useKairos((s) => s.entries);
  const facedCount = useKairos((s) => s.facedCount);
  const fledCount = useKairos((s) => s.fledCount);
  const { ref, inView } = useReveal<HTMLDivElement>();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);

  const sorted = useMemo(() => [...entries].sort((a, b) => a.ts - b.ts), [entries]);
  const selected = entries.find((e) => e.id === selectedId) ?? null;

  const W = 1000;
  const H = 360;
  const laneY = (lane: number) => 34 + lane * ((H - 68) / 7);

  const nodes = useMemo(() => {
    return sorted.map((e, i) => ({
      entry: e,
      x: sorted.length === 1 ? W / 2 : 80 + (i * (W - 160)) / (sorted.length - 1),
      y: laneY(THEME_META[e.theme].lane),
      r: 4 + e.intensity * 1.5,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sorted]);

  const path = useMemo(() => {
    if (nodes.length < 2) return "";
    let d = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 1; i < nodes.length; i++) {
      const p = nodes[i - 1];
      const c = nodes[i];
      const mx = (p.x + c.x) / 2;
      d += ` C ${mx} ${p.y}, ${mx} ${c.y}, ${c.x} ${c.y}`;
    }
    return d;
  }, [nodes]);

  const dominant = useMemo(() => {
    if (!entries.length) return null;
    const counts = new Map<AffectTheme, number>();
    entries.forEach((e) => counts.set(e.theme, (counts.get(e.theme) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
  }, [entries]);

  const stats: { n: string | number; label: string }[] = [
    { n: facedCount, label: "ruptures faced" },
    { n: fledCount, label: "ruptures fled" },
    { n: entries.length, label: "vectors grafted" },
    {
      n: dominant ? THEME_META[dominant].term : "—",
      label: "dominant territory",
    },
  ];

  return (
    <section id="rhizome" className="border-t border-seam">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <div ref={ref} className={`reveal ${inView ? "is-in" : ""}`}>
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <p className="kicker text-sage">02 — Das Rhizom</p>
              <h2 className="font-display mt-5 text-[clamp(2rem,4.6vw,3.6rem)] italic leading-[1.05] text-bone">
                Your becomings,
                <br />
                mapped sideways.
              </h2>
            </div>
            <p className="max-w-sm font-mono text-[0.68rem] leading-relaxed tracking-[0.1em] text-ash">
              AN APPEND-ONLY LOG OF AFFECT → VECTOR GRAFTS. NO ROOT, NO LADDER, NO PROGRESS
              NARRATIVE — ONLY ENTRIES AND EXITS. THIS MAP IS THE PATRON ARTIFACT.
            </p>
          </div>

          {/* ledger */}
          <div className="mt-14 grid grid-cols-2 border-y border-seam md:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.label}
                className={`px-6 py-7 ${i % 2 === 1 ? "border-l border-seam" : ""} ${
                  i >= 2 ? "border-t border-seam md:border-t-0" : ""
                } ${i === 2 ? "md:border-l" : ""} ${i === 3 ? "md:border-l" : ""}`}
              >
                <p className="font-display text-4xl text-bone sm:text-5xl">{s.n}</p>
                <p className="kicker mt-3 text-[0.6rem] text-smoke">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {entries.length === 0 ? (
          /* ------------------------------ empty rhizome ------------------------------ */
          <div className="mt-16 flex flex-col items-center border border-dashed border-seam px-6 py-20 text-center">
            <GlyphSprout className="h-8 w-8 text-smoke" />
            <p className="font-display mt-6 max-w-md text-2xl italic leading-snug text-ash">
              No growths yet. The rhizome waits for its first severance.
            </p>
            <a
              href="#clearing"
              className="mt-8 border border-seam px-5 py-3 font-mono text-[0.64rem] uppercase tracking-[0.24em] text-ash transition-colors duration-300 hover:border-sage hover:text-sage"
            >
              Return to the clearing
            </a>
          </div>
        ) : (
          <>
            {/* ------------------------------- the map ------------------------------- */}
            <div className="relative mt-16 overflow-x-auto">
              <div className="relative min-w-[760px]">
                {/* lane labels */}
                <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-40">
                  {THEME_ORDER.map((t) => (
                    <span
                      key={t}
                      className="absolute left-0 -translate-y-1/2 font-mono text-[0.56rem] tracking-[0.14em] text-smoke"
                      style={{ top: `${(laneY(THEME_META[t].lane) / H) * 100}%` }}
                    >
                      <span className="mr-2 inline-block h-1.5 w-1.5 align-middle" style={{ background: THEME_META[t].color }} />
                      {THEME_META[t].term.toUpperCase()}
                    </span>
                  ))}
                </div>

                <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
                  {/* lane hairlines */}
                  {THEME_ORDER.map((t) => (
                    <line
                      key={t}
                      x1="160"
                      x2={W - 20}
                      y1={laneY(THEME_META[t].lane)}
                      y2={laneY(THEME_META[t].lane)}
                      stroke="#181e19"
                      strokeWidth="1"
                      strokeDasharray="2 8"
                    />
                  ))}

                  {/* the line of becoming */}
                  {path && (
                    <path
                      d={path}
                      fill="none"
                      stroke="#8fa98b"
                      strokeOpacity="0.55"
                      strokeWidth="1.4"
                      pathLength={1}
                      className={`rhizome-path ${inView ? "draw" : ""}`}
                    />
                  )}

                  {/* nodes */}
                  {nodes.map(({ entry, x, y, r }) => {
                    const active = entry.id === selectedId || entry.id === hoverId;
                    return (
                      <g
                        key={entry.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedId(entry.id)}
                        onMouseEnter={() => setHoverId(entry.id)}
                        onMouseLeave={() => setHoverId(null)}
                      >
                        <circle cx={x} cy={y} r={r + 9} fill="transparent" />
                        <circle
                          cx={x}
                          cy={y}
                          r={active ? r + 2.5 : r}
                          fill={THEME_META[entry.theme].color}
                          fillOpacity={active ? 1 : 0.82}
                          stroke={active ? "#e7e2d6" : "none"}
                          strokeWidth="1"
                          style={{ transition: "r 0.2s ease, fill-opacity 0.2s ease" }}
                        />
                      </g>
                    );
                  })}
                </svg>

                {/* hover card */}
                {hoverId &&
                  (() => {
                    const n = nodes.find((nd) => nd.entry.id === hoverId);
                    if (!n) return null;
                    return (
                      <div
                        className="pointer-events-none absolute z-20 w-56 border border-seam bg-pit p-3"
                        style={{
                          left: `${Math.min(78, Math.max(2, (n.x / W) * 100))}%`,
                          top: `${(n.y / H) * 100}%`,
                          transform: "translate(-50%, -118%)",
                        }}
                      >
                        <p className="font-mono text-[0.56rem] tracking-[0.14em] text-smoke">
                          {formatClockTime(n.entry.ts)}
                        </p>
                        <p className="font-display mt-1 line-clamp-3 text-sm italic leading-snug text-bone">
                          “{n.entry.input}”
                        </p>
                      </div>
                    );
                  })()}
              </div>
            </div>

            {/* --------------------------- selected growth detail --------------------------- */}
            {selected ? (
              <div
                key={selected.id}
                className="anim-rise-in mt-10 grid gap-8 border border-seam bg-pit/70 p-7 sm:p-9 lg:grid-cols-2"
              >
                <div>
                  <p className="kicker text-[0.6rem] text-smoke">raw affect · {formatClockTime(selected.ts)}</p>
                  <p className="font-display mt-4 text-2xl italic leading-snug text-bone">
                    “{selected.input}”
                  </p>
                </div>
                <div className="lg:border-l lg:border-seam lg:pl-9">
                  <p className="kicker text-[0.6rem] text-smoke">
                    vector · <span style={{ color: THEME_META[selected.theme].color }}>{THEME_META[selected.theme].term}</span> · intensity {selected.intensity}/5
                  </p>
                  <p className="mt-4 leading-relaxed text-ash">{selected.vector}</p>
                  <p className="mt-4 font-mono text-[0.58rem] tracking-[0.16em] text-smoke">
                    SOURCE: {selected.source === "qwen" ? "QWEN2.5-7B-INSTRUCT" : "LOCAL DOCTRINE ENGINE"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-8 font-mono text-[0.64rem] tracking-[0.16em] text-smoke">
                SELECT A NODE OR A ROW TO READ THE GRAFT.
              </p>
            )}

            {/* ------------------------------ the growth log ------------------------------ */}
            <div className="mt-10 border-t border-seam">
              {[...entries].reverse().map((e) => {
                const meta = THEME_META[e.theme];
                const active = e.id === selectedId;
                return (
                  <button
                    key={e.id}
                    onClick={() => setSelectedId(e.id)}
                    className={`group flex w-full items-center gap-5 border-b border-seam px-2 py-4 text-left transition-colors duration-200 ${
                      active ? "bg-seam/40" : "hover:bg-seam/25"
                    }`}
                  >
                    <span className="w-32 shrink-0 font-mono text-[0.6rem] tracking-[0.1em] text-smoke">
                      {formatClockTime(e.ts)}
                    </span>
                    <span
                      className="h-2 w-2 shrink-0"
                      style={{ background: meta.color }}
                      title={meta.term}
                    />
                    <span className="hidden w-36 shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ash sm:inline">
                      {meta.term}
                    </span>
                    <span className="font-display min-w-0 flex-1 truncate text-base italic text-bone/90 transition-colors group-hover:text-bone">
                      “{e.input}”
                    </span>
                    <span className="font-mono text-[0.6rem] text-smoke transition-colors group-hover:text-bone">
                      {active ? "−" : "+"}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

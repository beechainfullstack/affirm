import { useKairos } from "../store/kairos";
import { formatNextRupture } from "../lib/scheduler";
import { useInstallPrompt, useNow } from "../hooks/useKairosHooks";
import { GlyphLock, GlyphRhizome } from "./Icons";

const NAV = [
  { id: "clearing", n: "01", label: "clearing" },
  { id: "rhizome", n: "02", label: "rhizome" },
  { id: "codex", n: "03", label: "codex" },
  { id: "bauplan", n: "04", label: "bauplan" },
];

export function Header() {
  const now = useNow(1000);
  const { canInstall, promptInstall } = useInstallPrompt();
  const nextRuptureAt = useKairos((s) => s.nextRuptureAt);
  const isPremium = useKairos((s) => s.isPremium);
  const entries = useKairos((s) => s.entries);
  const setAccessOpen = useKairos((s) => s.setAccessOpen);
  const activeRupture = useKairos((s) => s.activeRupture);

  const countdown =
    nextRuptureAt == null ? "——:——:——" : formatNextRupture(nextRuptureAt, now);
  const imminent =
    nextRuptureAt != null && nextRuptureAt - now < 60_000 && !activeRupture;

  return (
    <header className="sticky top-0 z-[60] border-b border-seam bg-void/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <a href="#clearing" className="flex items-baseline gap-3">
          <span className="font-display text-xl font-medium tracking-[0.42em] text-bone">
            KAIROS
          </span>
          <span className="hidden font-display text-sm italic text-smoke sm:inline">
            καιρός
          </span>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="kicker text-[0.62rem] text-ash transition-colors duration-200 hover:text-bone"
            >
              <span className="mr-1.5 text-smoke">{item.n}</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-4 sm:gap-6">
          <div className="hidden text-right md:block" title="next scheduled rupture">
            <p className="kicker text-[0.58rem] text-smoke">next rupture</p>
            <p
              className={`font-mono text-sm tracking-[0.14em] ${
                imminent ? "text-ember" : "text-bone"
              }`}
            >
              {imminent && (
                <span className="anim-pulse-dot mr-2 inline-block h-1.5 w-1.5 rounded-full bg-ember align-middle" />
              )}
              {countdown}
            </p>
          </div>

          <a
            href="#rhizome"
            className="hidden items-center gap-2 border border-seam px-3 py-1.5 font-mono text-[0.62rem] tracking-[0.18em] text-ash transition-colors duration-200 hover:border-sage hover:text-sage sm:flex"
          >
            <GlyphRhizome className="h-3.5 w-3.5" />
            {entries.length} growth{entries.length === 1 ? "" : "s"}
          </a>

          {canInstall && (
            <button
              onClick={() => promptInstall()}
              className="flex items-center gap-2 border border-ember px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-ember transition-colors duration-200 hover:bg-ember hover:text-void"
              title="Install KAIROS on this device"
            >
              install
            </button>
          )}

          <button
            onClick={() => setAccessOpen(true)}
            className={`flex items-center gap-2 border px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.22em] transition-colors duration-200 ${
              isPremium
                ? "border-sage text-sage hover:bg-sage/10"
                : "border-seam text-ash hover:border-bone hover:text-bone"
            }`}
          >
            <GlyphLock className="h-3.5 w-3.5" />
            {isPremium ? "patron" : "access"}
          </button>
        </div>
      </div>
    </header>
  );
}

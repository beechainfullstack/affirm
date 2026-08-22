export function Footer() {
  return (
    <footer className="border-t border-seam">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
          <div>
            <p className="font-display text-3xl tracking-[0.42em] text-bone">KAIROS</p>
            <p className="font-display mt-4 max-w-md text-xl italic leading-snug text-ash">
              Not a wellness product. A wrench in the machine.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3" aria-label="Footer">
            {[
              { id: "clearing", label: "01 clearing" },
              { id: "rhizome", label: "02 rhizome" },
              { id: "codex", label: "03 codex" },
              { id: "bauplan", label: "04 bauplan" },
            ].map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className="kicker text-[0.62rem] text-smoke transition-colors duration-200 hover:text-bone"
              >
                {l.label}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-seam pt-6 sm:flex-row">
          <p className="font-mono text-[0.6rem] tracking-[0.14em] text-smoke">
            HEIDEGGER × DELEUZE — NO AFFIRMATIONS, ONLY VECTORS.
          </p>
          <p className="font-mono text-[0.6rem] tracking-[0.14em] text-smoke">
            MMXXVI · DER AUGENBLICK, NICHT DIE UHR
          </p>
        </div>
      </div>
    </footer>
  );
}

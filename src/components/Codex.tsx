import { useReveal } from "../hooks/useKairosHooks";

interface Doctrine {
  numeral: string;
  term: string;
  gloss: string;
  body: string;
  hook: string;
}

const DOCTRINES: Doctrine[] = [
  {
    numeral: "I",
    term: "Dasein",
    gloss: "being-there",
    body: "You are not a mind observing a world from outside. You are already underway inside one — entangled, involved, compromised before you ever consented. Every Kairos prompt begins from that entanglement, never from a blank heroic “I”.",
    hook: "In Kairos: the rupture finds you mid-life, not mid-meditation.",
  },
  {
    numeral: "II",
    term: "Das Man",
    gloss: "the They",
    body: "The anonymous “one”: one checks one's phone, one stays late, one is fine. It is nobody and it speaks with your voice the moment you stop using it. It is not evil — it is average, and average is tireless.",
    hook: "In Kairos: the enemy is not negativity. It is averageness.",
  },
  {
    numeral: "III",
    term: "Geworfenheit",
    gloss: "thrownness",
    body: "Coordinates you did not choose: era, tongue, family, feed, inbox. Freedom was never escape from the throw — it is what you make of the landing. The clearing does not ask where you want to be; it asks where you are.",
    hook: "In Kairos: prompts interrogate the throw, never the fantasy.",
  },
  {
    numeral: "IV",
    term: "Angst",
    gloss: "anxiety without an object",
    body: "Fear knows what it fears. Angst does not — it is the world announced as world, minus the instructions. For one unbearable second the scaffolding shows. That second is the only honest classroom there is.",
    hook: "In Kairos: the rupture is engineered Angst, dosed.",
  },
  {
    numeral: "V",
    term: "Die Lichtung",
    gloss: "the clearing",
    body: "The open space where beings step out of concealment and stand in what shows itself. Not a place you decorate or optimize — a place you defend from noise, notification by notification.",
    hook: "In Kairos: the screen, stripped. Nothing to scroll. Only the prompt.",
  },
  {
    numeral: "VI",
    term: "Ligne de fuite",
    gloss: "line of flight",
    body: "Fleeing is not retreating. It is the act by which something new leaks out of a territory — the hardest sentence Deleuze ever wrote, and he meant it literally. Every escape that creates is a draft of a life.",
    hook: "In Kairos: the vector never tells you to cope. It tells you to leak.",
  },
  {
    numeral: "VII",
    term: "Déterritorialisation",
    gloss: "deterritorialization",
    body: "Affects are captured by the machines that produce them: the deadline manufactures your dread, the feed manufactures your numbness. The synthesis loosens the capture and returns motion to what was frozen as mood.",
    hook: "In Kairos: your raw input is the territory; the vector is its loosening.",
  },
  {
    numeral: "VIII",
    term: "Das Rhizom",
    gloss: "the rhizome",
    body: "No taproot, no trunk, no hierarchy of memory — only entries, exits, grafts. Your history is not a ladder to climb but a fungal network to traverse. Any point can connect to any other; that is the whole secret.",
    hook: "In Kairos: the map grows sideways, and so do you.",
  },
];

function DoctrineRow({ d, flip }: { d: Doctrine; flip: boolean }) {
  const { ref, inView } = useReveal<HTMLLIElement>();
  return (
    <li
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} group border-t border-seam py-10 transition-colors duration-500 hover:border-ash/40 sm:py-12 ${
        flip ? "lg:pl-[12%]" : "lg:pr-[12%]"
      }`}
    >
      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        <div className="flex items-baseline gap-5 lg:col-span-4">
          <span className="font-display text-2xl italic text-smoke transition-colors duration-500 group-hover:text-ember">
            {d.numeral}.
          </span>
          <div>
            <h3 className="font-display text-3xl italic leading-tight text-bone sm:text-4xl">
              {d.term}
            </h3>
            <p className="kicker mt-2 text-[0.6rem] text-ash">— {d.gloss}</p>
          </div>
        </div>
        <div className="lg:col-span-5">
          <p className="max-w-xl leading-relaxed text-ash">{d.body}</p>
        </div>
        <div className="lg:col-span-3">
          <p className="font-mono text-[0.64rem] leading-relaxed tracking-[0.12em] text-sage">
            → {d.hook}
          </p>
        </div>
      </div>
    </li>
  );
}

export function Codex() {
  return (
    <section id="codex" className="border-t border-seam">
      <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 sm:py-32">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="kicker text-ember">03 — Der Kodex</p>
            <h2 className="font-display mt-5 text-[clamp(2rem,4.6vw,3.6rem)] italic leading-[1.05] text-bone">
              Eight concepts,
              <br />
              zero consolations.
            </h2>
          </div>
          <p className="max-w-sm font-mono text-[0.68rem] leading-relaxed tracking-[0.1em] text-ash">
            THE DOCTRINE THE SYNTHESIZER IS FORBIDDEN TO ABANDON. HEIDEGGER SUPPLIES THE
            INTERRUPTION; DELEUZE SUPPLIES THE DIRECTION.
          </p>
        </div>

        <ul className="mt-14">
          {DOCTRINES.map((d, i) => (
            <DoctrineRow key={d.term} d={d} flip={i % 2 === 1} />
          ))}
        </ul>
      </div>
    </section>
  );
}

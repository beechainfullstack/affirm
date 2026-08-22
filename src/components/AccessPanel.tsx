import { useEffect, useState } from "react";
import { useKairos } from "../store/kairos";
import { GlyphBell, GlyphClose, GlyphLock, GlyphRhizome } from "./Icons";

function Toggle({
  on,
  onToggle,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onToggle}
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={`relative h-6 w-12 shrink-0 border transition-colors duration-300 ${
        on ? "border-sage bg-sage/20" : "border-seam bg-pit"
      }`}
    >
      <span
        className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 transition-all duration-300 ${
          on ? "left-[1.65rem] bg-sage" : "left-1 bg-smoke"
        }`}
      />
    </button>
  );
}

/**
 * ACCESS — the monetization and channel drawer.
 * Patron removes the door; the channel config points the orchestrator at a
 * real qwen2.5-7b-instruct endpoint (Groq, Together, or local Ollama).
 */
export function AccessPanel() {
  const open = useKairos((s) => s.accessOpen);
  const setAccessOpen = useKairos((s) => s.setAccessOpen);
  const isPremium = useKairos((s) => s.isPremium);
  const togglePremium = useKairos((s) => s.togglePremium);
  const settings = useKairos((s) => s.settings);
  const updateSettings = useKairos((s) => s.updateSettings);
  const clearRhizome = useKairos((s) => s.clearRhizome);
  const entries = useKairos((s) => s.entries);

  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccessOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setAccessOpen]);

  const requestPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    updateSettings({ notifications: perm });
    if (perm === "granted") {
      try {
        new Notification("KAIROS", {
          body: "The channel is open. The next rupture will find you outside this room.",
          tag: "kairos-channel",
        });
      } catch {
        /* constructor blocked on some platforms; permission is still stored */
      }
    }
  };

  return (
    <>
      {/* scrim */}
      <div
        className={`fixed inset-0 z-[85] bg-pit/70 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setAccessOpen(false)}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 right-0 z-[90] w-full max-w-md transform border-l border-seam bg-void transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Access and settings"
        aria-hidden={!open}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          <div className="flex items-center justify-between border-b border-seam px-7 py-5">
            <p className="kicker text-bone">Access · Einstellungen</p>
            <button
              onClick={() => setAccessOpen(false)}
              className="text-ash transition-colors duration-200 hover:text-bone"
              aria-label="Close"
            >
              <GlyphClose className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-10 px-7 py-9">
            {/* patron */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-2xl italic text-bone">Patron</p>
                  <p className="mt-2 max-w-[16rem] font-mono text-[0.62rem] leading-relaxed tracking-[0.1em] text-ash">
                    UNLIMITED RUPTURES. UNLIMITED SYNTHESIS. THE FULL RHIZOME. THE DOOR IS
                    REMOVED.
                  </p>
                </div>
                <Toggle on={isPremium} onToggle={togglePremium} label="Toggle patron" />
              </div>
              <p className="mt-4 border-l-2 border-ember pl-3 font-mono text-[0.6rem] leading-relaxed tracking-[0.1em] text-smoke">
                {isPremium
                  ? "STATUS: PATRON — THE APP OWES YOU NOTHING, WHICH IS THE POINT."
                  : "STATUS: FREE — 1 RUPTURE & 1 SYNTHESIS PER DAY. DAS MAN BUDGETS YOU; KAIROS BUDGETS BACK."}
              </p>
            </div>

            {/* time */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-2xl italic text-bone">Kairos-time</p>
                  <p className="mt-2 max-w-[16rem] font-mono text-[0.62rem] leading-relaxed tracking-[0.1em] text-ash">
                    COMPRESSED INTERVALS (2–5 MIN) FOR THE DEMO. OFF: THE AUTHENTIC 4–8 H.
                  </p>
                </div>
                <Toggle
                  on={settings.compressedTime}
                  onToggle={() =>
                    updateSettings({ compressedTime: !settings.compressedTime })
                  }
                  label="Toggle compressed time"
                />
              </div>
            </div>

            {/* signal */}
            <div>
              <p className="font-display text-2xl italic text-bone">Signal</p>
              <p className="mt-2 max-w-[17rem] font-mono text-[0.62rem] leading-relaxed tracking-[0.1em] text-ash">
                ALLOW PUSH, AND THE RUPTURE REACHES YOU OUTSIDE THIS ROOM.
              </p>
              <button
                onClick={requestPermission}
                disabled={settings.notifications === "unsupported"}
                className="mt-4 flex items-center gap-3 border border-seam px-4 py-2.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-ash transition-colors duration-200 enabled:hover:border-gold enabled:hover:text-gold disabled:opacity-40"
              >
                <GlyphBell className="h-4 w-4" />
                {settings.notifications === "granted"
                  ? "channel open"
                  : settings.notifications === "denied"
                    ? "channel denied by browser"
                    : settings.notifications === "unsupported"
                      ? "unsupported here"
                      : "open the channel"}
              </button>
            </div>

            {/* SLM channel */}
            <div>
              <p className="font-display text-2xl italic text-bone">The channel</p>
              <p className="mt-2 max-w-[17rem] font-mono text-[0.62rem] leading-relaxed tracking-[0.1em] text-ash">
                POINT THE ORCHESTRATOR AT A REAL SLM — ANY OPENAI-COMPATIBLE ENDPOINT.
              </p>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="api-base" className="kicker text-[0.56rem] text-smoke">
                    base url
                  </label>
                  <input
                    id="api-base"
                    value={settings.apiBaseUrl}
                    onChange={(e) => updateSettings({ apiBaseUrl: e.target.value })}
                    placeholder="https://api.groq.com/openai/v1"
                    autoComplete="off"
                    spellCheck={false}
                    className="mt-1.5 w-full border-b border-seam bg-transparent pb-2 font-mono text-[0.72rem] tracking-[0.04em] text-bone outline-none transition-colors duration-200 placeholder:text-smoke focus:border-bone"
                  />
                </div>
                <div>
                  <label htmlFor="api-key" className="kicker text-[0.56rem] text-smoke">
                    api key
                  </label>
                  <input
                    id="api-key"
                    type="password"
                    value={settings.apiKey}
                    onChange={(e) => updateSettings({ apiKey: e.target.value })}
                    placeholder="••••••••"
                    autoComplete="off"
                    className="mt-1.5 w-full border-b border-seam bg-transparent pb-2 font-mono text-[0.72rem] tracking-[0.04em] text-bone outline-none transition-colors duration-200 placeholder:text-smoke focus:border-bone"
                  />
                </div>
                <div>
                  <label htmlFor="api-model" className="kicker text-[0.56rem] text-smoke">
                    model
                  </label>
                  <input
                    id="api-model"
                    value={settings.model}
                    onChange={(e) => updateSettings({ model: e.target.value })}
                    placeholder="qwen2.5-7b-instruct"
                    autoComplete="off"
                    spellCheck={false}
                    className="mt-1.5 w-full border-b border-seam bg-transparent pb-2 font-mono text-[0.72rem] tracking-[0.04em] text-bone outline-none transition-colors duration-200 placeholder:text-smoke focus:border-bone"
                  />
                </div>
              </div>
              <p className="mt-3 font-mono text-[0.56rem] leading-relaxed tracking-[0.08em] text-smoke">
                WORKS WITH GROQ, TOGETHER AI, OR LOCAL OLLAMA (http://localhost:11434/v1).
                UNCONFIGURED OR UNREACHABLE → THE LOCAL DOCTRINE ENGINE SYNTHESIZES INSTEAD.
              </p>
            </div>

            {/* rhizome */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-2xl italic text-bone">The rhizome</p>
                  <p className="mt-2 font-mono text-[0.62rem] leading-relaxed tracking-[0.1em] text-ash">
                    {entries.length} GRAFT{entries.length === 1 ? "" : "S"} STORED LOCALLY.
                  </p>
                </div>
                <GlyphRhizome className="h-6 w-6 text-smoke" />
              </div>
              {confirmClear ? (
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => {
                      clearRhizome();
                      setConfirmClear(false);
                    }}
                    className="border border-oxide px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-oxide transition-colors duration-200 hover:bg-oxide hover:text-void"
                  >
                    sever everything
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="border border-seam px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-ash transition-colors duration-200 hover:border-bone hover:text-bone"
                  >
                    keep it
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  disabled={entries.length === 0}
                  className="mt-4 border border-seam px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-ash transition-colors duration-200 enabled:hover:border-oxide enabled:hover:text-oxide disabled:opacity-40"
                >
                  clear the rhizome
                </button>
              )}
            </div>
          </div>

          <div className="border-t border-seam px-7 py-5">
            <p className="flex items-center gap-2 font-mono text-[0.56rem] tracking-[0.14em] text-smoke">
              <GlyphLock className="h-3.5 w-3.5" />
              NOTHING LEAVES THIS DEVICE EXCEPT WHAT YOU SEND DOWN THE CHANNEL.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

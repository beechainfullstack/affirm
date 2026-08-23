import { useState } from "react";
import { useKairos } from "../store/kairos";
import { generateVectorOfBecoming } from "../lib/synthesizer";
import { useNotificationPermission } from "../hooks/useKairosHooks";
import { GlyphBell, GlyphClose } from "./Icons";

/**
 * SETTINGS / PATRON — deliberately short. The app explains itself by
 * interrupting you, not by talking.
 */
export function AccessPanel() {
  const open = useKairos((s) => s.accessOpen);
  const setOpen = useKairos((s) => s.setAccessOpen);
  const isPremium = useKairos((s) => s.isPremium);
  const setPremium = useKairos((s) => s.setPremium);
  const settings = useKairos((s) => s.settings);
  const updateSettings = useKairos((s) => s.updateSettings);
  const scheduleNext = useKairos((s) => s.scheduleNext);
  const resetAll = useKairos((s) => s.resetAll);
  const { state: notifState, request: requestNotif } = useNotificationPermission();

  const [test, setTest] = useState<"idle" | "running" | "ok" | "fail">("idle");

  if (!open) return null;

  const runTest = async () => {
    setTest("running");
    try {
      const r = await generateVectorOfBecoming("the hum under everything", settings);
      setTest(r.source === "qwen" ? "ok" : "fail");
    } catch {
      setTest("fail");
    }
  };

  const row = "flex items-center justify-between gap-6 py-4 border-b border-seam";
  const label = "font-mono text-[0.64rem] uppercase tracking-[0.2em] text-ash";
  const pillBtn =
    "border px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] transition-colors duration-200";

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <button
        aria-label="Close settings"
        className="absolute inset-0 bg-pit/70"
        onClick={() => setOpen(false)}
      />
      <div className="anim-drop-in relative h-full w-full max-w-md overflow-y-auto border-l border-seam bg-void px-7 py-8 sm:px-9">
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl italic text-bone">Settings</p>
          <button
            onClick={() => setOpen(false)}
            className="border border-seam p-2 text-ash transition-colors hover:border-bone hover:text-bone"
          >
            <GlyphClose className="h-4 w-4" />
          </button>
        </div>

        {/* notifications */}
        <div className={row}>
          <span className={label}>Notifications</span>
          {notifState === "granted" ? (
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-sage">
              on
            </span>
          ) : notifState === "denied" ? (
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-oxide">
              blocked in browser
            </span>
          ) : notifState === "unsupported" ? (
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-smoke">
              unavailable
            </span>
          ) : (
            <button
              onClick={() => requestNotif()}
              className={`${pillBtn} flex items-center gap-2 border-bone text-bone hover:bg-bone hover:text-void`}
            >
              <GlyphBell className="h-3.5 w-3.5" /> enable
            </button>
          )}
        </div>

        {/* demo time */}
        <div className={row}>
          <div>
            <span className={label}>Demo time</span>
            <p className="mt-1 font-mono text-[0.58rem] tracking-[0.1em] text-smoke">
              {settings.kairosTime
                ? "interruptions minutes apart (for testing)"
                : "real schedule — 3 per day, 08:00–20:30"}
            </p>
          </div>
          <button
            onClick={() => {
              updateSettings({ kairosTime: !settings.kairosTime });
              scheduleNext();
            }}
            className={`${pillBtn} ${
              settings.kairosTime
                ? "border-gold text-gold hover:bg-gold hover:text-void"
                : "border-seam text-ash hover:border-bone hover:text-bone"
            }`}
          >
            {settings.kairosTime ? "on" : "off"}
          </button>
        </div>

        {/* synthesis channel */}
        <div className="border-b border-seam py-4">
          <span className={label}>Synthesis channel</span>
          <p className="mt-1 font-mono text-[0.58rem] tracking-[0.1em] text-smoke">
            optional — an OpenAI-compatible endpoint. without it, the built-in engine
            synthesizes.
          </p>
          <div className="mt-4 space-y-3">
            <input
              value={settings.baseUrl}
              onChange={(e) => updateSettings({ baseUrl: e.target.value })}
              placeholder="https://api.groq.com/openai/v1"
              className="w-full border border-seam bg-pit px-3 py-2.5 font-mono text-[0.7rem] tracking-[0.06em] text-bone outline-none placeholder:text-smoke focus:border-bone"
            />
            <input
              type="password"
              value={settings.apiKey}
              onChange={(e) => updateSettings({ apiKey: e.target.value })}
              placeholder="api key"
              className="w-full border border-seam bg-pit px-3 py-2.5 font-mono text-[0.7rem] tracking-[0.06em] text-bone outline-none placeholder:text-smoke focus:border-bone"
            />
            <input
              value={settings.model}
              onChange={(e) => updateSettings({ model: e.target.value })}
              placeholder="qwen2.5-7b-instruct"
              className="w-full border border-seam bg-pit px-3 py-2.5 font-mono text-[0.7rem] tracking-[0.06em] text-bone outline-none placeholder:text-smoke focus:border-bone"
            />
            <div className="flex items-center gap-3">
              <button
                onClick={runTest}
                disabled={test === "running"}
                className={`${pillBtn} border-seam text-ash hover:border-bone hover:text-bone disabled:opacity-50`}
              >
                {test === "running" ? "testing…" : "test channel"}
              </button>
              {test === "ok" && (
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-sage">
                  qwen online
                </span>
              )}
              {test === "fail" && (
                <span className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-oxide">
                  unreachable — built-in engine in use
                </span>
              )}
            </div>
          </div>
        </div>

        {/* patron */}
        <div className="border-b border-seam py-5">
          <span className={label}>{isPremium ? "Patron — active" : "Go unlimited"}</span>
          <p className="mt-2 font-mono text-[0.62rem] leading-relaxed tracking-[0.08em] text-ash">
            {isPremium
              ? "Unlimited interruptions and synthesis. The schedule obeys you."
              : "Free: 3 interruptions + 3 syntheses a day. Patron: unlimited, forever."}
          </p>
          <button
            onClick={() => setPremium(!isPremium)}
            className={`mt-4 w-full border px-4 py-3 font-mono text-[0.64rem] uppercase tracking-[0.24em] transition-colors duration-200 ${
              isPremium
                ? "border-sage text-sage hover:bg-sage/10"
                : "border-ember text-ember hover:bg-ember hover:text-void"
            }`}
          >
            {isPremium ? "cancel patron" : "become patron — $4 / month"}
          </button>
        </div>

        {/* danger */}
        <div className="pt-5">
          <button
            onClick={() => {
              resetAll();
              setOpen(false);
            }}
            className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-smoke underline decoration-seam underline-offset-4 transition-colors hover:text-oxide"
          >
            erase everything
          </button>
        </div>
      </div>
    </div>
  );
}

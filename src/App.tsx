import { Ambient } from "./components/Ambient";
import { Header } from "./components/Header";
import { RuptureOverlay } from "./components/RuptureOverlay";
import { Clearing } from "./components/Clearing";
import { Rhizome } from "./components/Rhizome";
import { Codex } from "./components/Codex";
import { Blueprint } from "./components/Blueprint";
import { Footer } from "./components/Footer";
import { AccessPanel } from "./components/AccessPanel";
import { useClearingDeepLink, useRuptureEngine } from "./hooks/useKairosHooks";

/**
 * KAIROS — an interruption, not an affirmation.
 *
 * The page opens the way the product begins: in silence, briefly —
 * then the rupture arrives uninvited. Enter it and the clearing opens.
 */
export default function App() {
  useRuptureEngine();
  useClearingDeepLink();

  return (
    <div className="relative min-h-screen">
      <Ambient />
      <Header />
      <main>
        <Clearing />
        <Rhizome />
        <Codex />
        <Blueprint />
      </main>
      <Footer />
      <RuptureOverlay />
      <AccessPanel />
    </div>
  );
}

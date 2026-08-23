import { Ambient } from "./components/Ambient";
import { Header } from "./components/Header";
import { RuptureOverlay } from "./components/RuptureOverlay";
import { Clearing } from "./components/Clearing";
import { Rhizome } from "./components/Rhizome";
import { Footer } from "./components/Footer";
import { AccessPanel } from "./components/AccessPanel";
import { useClearingDeepLink, useRuptureEngine } from "./hooks/useKairosHooks";

/**
 * KAIROS — an interruption, not an affirmation.
 *
 * The app opens straight into the clearing. After a beat of silence the
 * first rupture arrives uninvited; answer it and the clearing takes over.
 * Three interruptions a day. Nothing else to scroll for.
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
      </main>
      <Footer />
      <RuptureOverlay />
      <AccessPanel />
    </div>
  );
}

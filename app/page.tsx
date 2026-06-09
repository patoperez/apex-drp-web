import { Hero } from "./components/hero";
import { ChaosSection } from "./components/chaos";
import { ApproachSection } from "./components/approach";
import { CleaningSection } from "./components/cleaning";
import { DetectorsSection } from "./components/detectors";
import { FairShareSection } from "./components/fairshare";
import { ResultSection } from "./components/result";
import { CloseSection } from "./components/close";

export default function Home() {
  return (
    <main>
      {/* 1. Hero (dark) */}
      <Hero />

      {/* 2. The Problem / The Chaos (dark) */}
      <ChaosSection />

      {/* 3. The Approach / Three Layers (dark → light) */}
      <ApproachSection />

      {/* 4. The Cleaning / Invisible Work (light) */}
      <CleaningSection />

      {/* 5. The Intelligence / Four Detectors (dark) */}
      <DetectorsSection />

      {/* 6. Decision Under Scarcity / Fair Share (dark) */}
      <FairShareSection />

      {/* 7. The Result (light) */}
      <ResultSection />

      {/* 8. Close / What it demonstrates (light) */}
      <CloseSection />
    </main>
  );
}

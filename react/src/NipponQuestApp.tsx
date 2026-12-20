import { useEffect, useMemo, useState } from "react";
import { AppShell } from "./components/AppShell";
import type { AppSection } from "./components/Sidebar";
import { createNipponQuestAdapter, type DashboardSnapshot } from "./engine/adapter";
import { HomePage } from "./pages/HomePage";
import { SectionPage } from "./pages/SectionPage";
import { TrainingPage } from "./pages/TrainingPage";

export default function NipponQuestApp() {
  const engine = useMemo(() => createNipponQuestAdapter(), []);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(() => engine.getDashboardSnapshotSync());
  const [activeSection, setActiveSection] = useState<AppSection>("home");
  const [notice, setNotice] = useState("");
  const [sessionMode, setSessionMode] = useState<"mix" | "quick" | "read" | "build" | "combat" | "exam" | "survival" | "review" | null>(null);
  const [sessionWorld, setSessionWorld] = useState<number | "all">("all");

  const refresh = () => setSnapshot(engine.getDashboardSnapshotSync());
  useEffect(() => {
    const start = (event: Event) => {
      const detail = (event as CustomEvent<{ mode: "mix" | "quick" | "read" | "build" | "combat" | "exam" | "survival" | "review"; world?: number | "all" }>).detail;
      setSessionMode(detail.mode);
      setSessionWorld(detail.world ?? "all");
      setNotice("");
    };
    window.addEventListener("nq:start-session", start);
    return () => window.removeEventListener("nq:start-session", start);
  }, []);

  const navigate = (section: AppSection) => {
    setSessionMode(null);
    setActiveSection(section);
    setNotice("");
  };

  return (
    <AppShell snapshot={snapshot} activeSection={activeSection} onNavigate={navigate}>
      {sessionMode ? (
        <TrainingPage engine={engine} mode={sessionMode} world={sessionWorld} onExit={() => { setSessionMode(null); setActiveSection("home"); refresh(); }} />
      ) : activeSection === "home" ? (
        <HomePage engine={engine} snapshot={snapshot} notice={notice} />
      ) : (
        <SectionPage section={activeSection} snapshot={snapshot} engine={engine} />
      )}
    </AppShell>
  );
}
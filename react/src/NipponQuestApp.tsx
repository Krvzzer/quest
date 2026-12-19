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
  const [sessionMode, setSessionMode] = useState<"mix" | "exam" | "survival" | "review" | null>(null);

  const refresh = () => setSnapshot(engine.getDashboardSnapshotSync());
  useEffect(() => {
    const start = (event: Event) => {
      const detail = (event as CustomEvent<{ mode: "mix" | "exam" | "survival" | "review" }>).detail;
      setSessionMode(detail.mode);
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
        <TrainingPage engine={engine} mode={sessionMode} onExit={() => { setSessionMode(null); refresh(); }} />
      ) : activeSection === "home" ? (
        <HomePage engine={engine} snapshot={snapshot} notice={notice} onNotice={setNotice} />
      ) : (
        <SectionPage section={activeSection} snapshot={snapshot} engine={engine} onRefresh={refresh} />
      )}
    </AppShell>
  );
}
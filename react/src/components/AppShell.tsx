import type { ReactNode } from "react";
import { useState } from "react";
import type { DashboardSnapshot } from "../engine/adapter";
import { AppHeader } from "./AppHeader";
import { Sidebar, type AppSection } from "./Sidebar";

export function AppShell({ snapshot, activeSection, onNavigate, children }: {
  snapshot: DashboardSnapshot;
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  children: ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className={`min-h-screen bg-[#0E192F] text-[#F7F1F5] transition-[padding] duration-200 ${sidebarCollapsed ? "md:pl-16" : "md:pl-52"}`}>
      <Sidebar activeSection={activeSection} onNavigate={onNavigate} collapsed={sidebarCollapsed} onToggleCollapsed={() => setSidebarCollapsed((current) => !current)} />
      <div className="min-h-screen min-w-0">
        <AppHeader snapshot={snapshot} />
        <main className="mx-auto w-full max-w-[1500px] px-3 pb-[78px] pt-3 sm:px-4 md:px-5 md:pb-6 md:pt-4">
          {children}
        </main>
      </div>
    </div>
  );
}
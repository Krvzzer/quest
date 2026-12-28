import type { MouseEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { BookOpen, Books, CaretDoubleLeft, CaretDoubleRight, ChartBar, House, List, X } from "@phosphor-icons/react";

export type AppSection = "home" | "learn" | "library" | "progress";

const sections: { id: AppSection; label: string; Icon: typeof House }[] = [
  { id: "home", label: "Inicio", Icon: House },
  { id: "learn", label: "Aprender", Icon: BookOpen },
  { id: "library", label: "Biblioteca", Icon: Books },
  { id: "progress", label: "Progreso", Icon: ChartBar },
];

const logo = "https://api.builder.io/api/v1/image/assets/TEMP/133511f934035ccaefd0dd55f9db15fc76ccfc4e?width=66";

function SectionLinks({ activeSection, onNavigate, collapsed, mobile = false, onSelect }: {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  collapsed: boolean;
  mobile?: boolean;
  onSelect?: () => void;
}) {
  return (
    <nav aria-label="Secciones" className={`flex ${mobile ? "flex-col gap-1" : "w-full flex-col gap-1"}`}>
      {sections.map((section) => {
        const active = activeSection === section.id;
        return (
          <button key={section.id} type="button" aria-label={collapsed && !mobile ? section.label : undefined} aria-current={active ? "page" : undefined} title={collapsed && !mobile ? section.label : undefined} onClick={() => { onNavigate(section.id); onSelect?.(); }} className={`flex h-10 min-w-0 items-center overflow-hidden rounded-md border text-[10px] font-medium text-[#C0CCE0] transition-[background-color,border-color,box-shadow,color] duration-200 hover:bg-[#1D2C48] hover:text-white focus-visible:outline-2 focus-visible:outline-[#EDA9C1] md:text-[11px] ${collapsed && !mobile ? "justify-start gap-0 pl-[10px] pr-0" : "justify-start gap-2 px-3"} ${active ? "border-[#E8B4C9]/40 bg-[#263858] text-white shadow-[0_0_14px_rgba(221,190,221,0.10)]" : "border-transparent bg-transparent"}`}>
            <section.Icon aria-hidden="true" size={20} weight={active ? "fill" : "regular"} className="shrink-0" style={{ color: active ? "#E898A6" : undefined }} />
            <span aria-hidden={collapsed && !mobile} className={`min-w-0 truncate whitespace-nowrap transition-[max-width,opacity,transform] duration-200 ease-in-out ${collapsed && !mobile ? "max-w-0 -translate-x-1 opacity-0" : "max-w-[150px] translate-x-0 opacity-100 delay-100"}`}>{section.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Sidebar({ activeSection, onNavigate, collapsed, onToggleCollapsed }: {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const panel = mobileMenuRef.current;
    const trigger = mobileTriggerRef.current;
    const getFocusable = () => Array.from(
      panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])') ?? [],
    ).filter(element => element.getClientRects().length > 0);

    panel?.querySelector<HTMLButtonElement>('button[aria-label="Cerrar menú"]')?.focus();

    const manageKeyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (!focusable.length) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel?.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !panel?.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", manageKeyboard);
    return () => {
      window.removeEventListener("keydown", manageKeyboard);
      if (trigger?.isConnected) trigger.focus();
    };
  }, [mobileOpen]);

  const goHome = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onNavigate("home");
    setMobileOpen(false);
  };

  return (
    <>
      <aside className={`fixed inset-y-0 left-0 z-30 hidden flex-col overflow-hidden border-r border-[#283957] bg-[#111726] px-3 py-3 transition-[width] duration-200 ease-in-out md:flex ${collapsed ? "w-16" : "w-52"}`}>
        <div className="-mt-1 flex h-12 shrink-0 items-center overflow-hidden border-b border-[#283957] pb-3">
          <a href="#home" onClick={goHome} aria-label="Nippon Quest — Inicio" className={`flex w-full min-w-0 items-center overflow-hidden transition-[gap] duration-200 ${collapsed ? "gap-0 justify-start" : "gap-2 justify-start"}`}>
            <img src={logo} alt="" className={`size-8 shrink-0 transition-[margin] duration-200 ${collapsed ? "ml-1" : "ml-0"}`} />
            <span aria-hidden={collapsed} className={`overflow-hidden whitespace-nowrap text-[12px] font-bold leading-4 tracking-[-0.02em] transition-[max-width,opacity,transform] duration-200 ease-in-out ${collapsed ? "max-w-0 -translate-x-1 opacity-0" : "max-w-[130px] translate-x-0 opacity-100 delay-200"}`}>NIPPON QUEST<span className="block font-['Noto_Sans_JP',sans-serif] text-[10px] font-normal text-[#AEB8D0]">日本クエスト</span></span>
          </a>
        </div>
        <div className="mt-3 w-full shrink-0 border-b border-[#344054] pb-3">
          <SectionLinks activeSection={activeSection} onNavigate={onNavigate} collapsed={collapsed} />
        </div>
        <div className={`mt-auto flex shrink-0 flex-col ${collapsed ? "items-center" : "items-stretch"}`}>
          <div className={`flex h-10 w-full items-center overflow-hidden rounded-lg bg-[#263858] text-sm font-semibold text-[#F7F1F5] transition-[padding,gap] duration-200 ${collapsed ? "justify-center gap-0 px-0" : "gap-2 px-3"}`}>
            <img src={logo} alt="" className="size-6 shrink-0 rounded-full" />
            <span aria-hidden={collapsed} className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-200 ease-in-out ${collapsed ? "max-w-0 -translate-x-1 opacity-0" : "max-w-20 translate-x-0 opacity-100 delay-200"}`}>Kuru</span>
          </div>
          <div className="mt-4 w-full border-t border-[#344054] pt-3">
            <button type="button" aria-label={collapsed ? "Expandir menú lateral" : "Contraer menú lateral"} aria-expanded={!collapsed} onClick={onToggleCollapsed} className="mx-auto grid size-9 place-items-center rounded-md text-[#C0CCE0] transition-colors hover:bg-[#1D2C48] hover:text-white focus-visible:outline-2 focus-visible:outline-[#EDA9C1]">
              {collapsed ? <CaretDoubleRight aria-hidden="true" size={18} /> : <CaretDoubleLeft aria-hidden="true" size={18} />}
            </button>
          </div>
        </div>
      </aside>

      {mobileOpen && <button type="button" aria-label="Cerrar menú de navegación" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-black/60 md:hidden" />}
      <aside ref={mobileMenuRef} role="dialog" aria-modal={mobileOpen} aria-label="Menú de navegación" aria-hidden={!mobileOpen} className={`fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col border-r border-[#283957] bg-[#101B31] p-4 shadow-2xl transition-transform duration-200 md:hidden ${mobileOpen ? "translate-x-0" : "invisible -translate-x-full"}`}>
        <div className="flex h-12 items-center justify-between border-b border-[#283957] pb-3">
          <a href="#home" onClick={goHome} className="flex items-center gap-2">
            <img src={logo} alt="" className="size-8 shrink-0" />
            <span className="text-[12px] font-bold leading-4">NIPPON QUEST<span className="block font-['Noto_Sans_JP',sans-serif] text-[10px] font-normal text-[#AEB8D0]">日本クエスト</span></span>
          </a>
          <button type="button" aria-label="Cerrar menú" onClick={() => setMobileOpen(false)} className="grid size-9 place-items-center rounded-md text-[#C0CCE0] hover:bg-[#1D2C48] focus-visible:outline-2 focus-visible:outline-[#EDA9C1]"><X aria-hidden="true" size={20} /></button>
        </div>
        <div className="mt-5">
          <SectionLinks activeSection={activeSection} onNavigate={onNavigate} collapsed={false} mobile onSelect={() => setMobileOpen(false)} />
        </div>
        <div className="mt-auto flex h-11 items-center gap-2 rounded-lg bg-[#263858] px-3 text-sm font-semibold text-[#F7F1F5]">
          <img src={logo} alt="" className="size-7 rounded-full" />
          Kuru
        </div>
      </aside>

      <button ref={mobileTriggerRef} type="button" aria-label="Abrir menú de navegación" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)} className="fixed left-3 top-2 z-30 grid size-10 place-items-center rounded-full border border-[#D88FA8] bg-[#EDA9C1] text-[#172039] shadow-lg hover:bg-[#F4BED0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1] md:hidden">
        <List aria-hidden="true" size={22} />
      </button>
    </>
  );
}
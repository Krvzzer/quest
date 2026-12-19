import type { DashboardSnapshot, NipponQuestEngineAdapter } from "../engine/adapter";
import type { AppSection } from "../components/Sidebar";

export function SectionPage({ section, snapshot, engine, onRefresh }: {
  section: AppSection; snapshot: DashboardSnapshot; engine: NipponQuestEngineAdapter; onRefresh: () => void;
}) {
  if (section === "learn") return <section className="space-y-4">
    <header><h1 className="text-xl font-bold text-[#F4E3C4]">Aprender</h1><p className="mt-1 text-sm text-[#C0CCE0]">Tus seis mundos de japonés.</p></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {snapshot.worlds.map((world) => <article key={world.id} className="rounded-lg border border-[#30415F] bg-[#17243C] p-4">
        <div className="flex items-center justify-between"><span className="text-xs text-[#AEB8D0]">MUNDO {world.index}</span><span className="text-xs text-[#D6BD8A]">{world.locked ? "Bloqueado" : "Disponible"}</span></div>
        <h2 className="mt-2 text-lg font-semibold">{world.title}</h2><p className="mt-1 min-h-10 text-sm text-[#C0CCE0]">{world.description}</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#263753]"><div className="h-full rounded-full bg-[#EDA9C1]" style={{width:`${world.completionPercent}%`}} /></div>
        <div className="mt-2 text-right text-xs text-[#C0CCE0]">{world.completionPercent}% dominado</div>
        <button disabled={world.locked} onClick={() => engine.startTraining()} className="mt-4 w-full rounded-md bg-[#EDA9C1] px-3 py-2 text-sm font-semibold text-[#172039] disabled:cursor-not-allowed disabled:opacity-40">Practicar mundo</button>
      </article>)}
    </div>
  </section>;
  if (section === "progress") return <section className="space-y-4">
    <header><h1 className="text-xl font-bold text-[#F4E3C4]">Progreso</h1><p className="mt-1 text-sm text-[#C0CCE0]">Datos guardados por el motor de Nippon Quest.</p></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {[["Experiencia",snapshot.experiencePoints+" XP"],["Racha actual",snapshot.currentStreak],["Por repasar",snapshot.recommendation.reviewCount],["Mundos abiertos",snapshot.worlds.filter(w=>!w.locked).length+" / 6"]].map(([label,value])=><article key={String(label)} className="rounded-lg border border-[#30415F] bg-[#17243C] p-4"><p className="text-xs text-[#AEB8D0]">{label}</p><p className="mt-2 text-2xl font-semibold text-[#F4E3C4]">{value}</p></article>)}
    </div>
    <div className="rounded-lg border border-[#30415F] bg-[#17243C] p-4"><h2 className="font-semibold">Objetivos de hoy</h2>{snapshot.dailyGoals.map(g=><p key={g.id} className="mt-3 flex justify-between text-sm text-[#D7E0EF]"><span>{g.label}</span><span>{g.current}/{g.target}</span></p>)}</div>
  </section>;
  return <section className="space-y-4"><header><h1 className="text-xl font-bold text-[#F4E3C4]">Biblioteca</h1><p className="mt-1 text-sm text-[#C0CCE0]">Material de consulta disponible en el currículo actual.</p></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{snapshot.worlds.map(w=><article key={w.id} className="rounded-lg border border-[#30415F] bg-[#17243C] p-4"><h2 className="font-semibold">{w.title}</h2><p className="mt-2 text-sm text-[#C0CCE0]">{w.description}</p><p className="mt-3 text-xs text-[#D6BD8A]">{w.locked?"Todavía bloqueado":`${w.completionPercent}% de dominio`}</p></article>)}</div>
  </section>;
}

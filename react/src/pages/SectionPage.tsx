import { useMemo, useState } from "react";
import type { DashboardSnapshot, NipponQuestEngineAdapter } from "../engine/adapter";
import type { AppSection } from "../components/Sidebar";

export function SectionPage({ section, snapshot, engine }: {
  section: AppSection; snapshot: DashboardSnapshot; engine: NipponQuestEngineAdapter;
}) {
  const [search, setSearch] = useState("");
  const libraryEntries = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return snapshot.libraryEntries;
    return snapshot.libraryEntries.filter(entry =>
      [entry.japanese, entry.reading, entry.meaning, entry.world].some(value => value.toLocaleLowerCase().includes(term))
    );
  }, [search, snapshot.libraryEntries]);

  if (section === "learn") return <section className="space-y-4">
    <header><h1 className="text-xl font-bold text-[#F4E3C4]">Aprender</h1><p className="mt-1 text-sm text-[#C0CCE0]">Tus seis mundos de japonés.</p></header>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {snapshot.worlds.map(world => <article key={world.id} className="rounded-lg border border-[#30415F] bg-[#17243C] p-4">
        <div className="flex items-center justify-between"><span className="text-xs text-[#AEB8D0]">MUNDO {world.index}</span><span className="text-xs text-[#D6BD8A]">{world.locked ? "Bloqueado" : "Disponible"}</span></div>
        <h2 className="mt-2 text-lg font-semibold">{world.title}</h2><p className="mt-1 min-h-10 text-sm text-[#C0CCE0]">{world.description}</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#263753]"><div className="h-full rounded-full bg-[#EDA9C1]" style={{width:`${world.completionPercent}%`}} /></div>
        <div className="mt-2 text-right text-xs text-[#C0CCE0]">{world.completionPercent}% dominado</div>
        <button disabled={world.locked} onClick={() => engine.startTraining(Number(world.id))} className="mt-4 w-full rounded-md bg-[#EDA9C1] px-3 py-2 text-sm font-semibold text-[#172039] disabled:cursor-not-allowed disabled:opacity-40">Practicar mundo</button>
      </article>)}
    </div>
  </section>;

  if (section === "progress") {
    const accuracy = snapshot.totalAnswers ? Math.round(snapshot.correctAnswers / snapshot.totalAnswers * 100) : 0;
    const stats: [string, string | number][] = [
      ["Experiencia", snapshot.experiencePoints + " XP"],
      ["Respuestas correctas", snapshot.correctAnswers],
      ["Precisión global", snapshot.totalAnswers ? accuracy + "%" : "—"],
      ["Racha de aciertos", snapshot.currentStreak],
      ["Mejor racha de aciertos", snapshot.bestStreak],
      ["Sesiones registradas", snapshot.completedSessions],
      ["Por repasar", snapshot.recommendation.reviewCount],
      ["Mundos abiertos", snapshot.worlds.filter(world => !world.locked).length + " / 6"],
    ];
    return <section className="space-y-4">
      <header><h1 className="text-xl font-bold text-[#F4E3C4]">Progreso</h1><p className="mt-1 text-sm text-[#C0CCE0]">Datos guardados por el motor de Nippon Quest.</p></header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(([label, value]) => <article key={label} className="rounded-lg border border-[#30415F] bg-[#17243C] p-4"><p className="text-xs text-[#AEB8D0]">{label}</p><p className="mt-2 text-2xl font-semibold text-[#F4E3C4]">{value}</p></article>)}
      </div>
      <div className="rounded-lg border border-[#30415F] bg-[#17243C] p-4"><h2 className="font-semibold">Objetivos de hoy</h2>{snapshot.dailyGoals.map(goal => <p key={goal.id} className="mt-3 flex justify-between text-sm text-[#D7E0EF]"><span>{goal.label}</span><span>{goal.current}/{goal.target}</span></p>)}</div>
    </section>;
  }

  return <section className="space-y-4">
    <header><h1 className="text-xl font-bold text-[#F4E3C4]">Biblioteca</h1><p className="mt-1 text-sm text-[#C0CCE0]">Consulta lecturas, significados y vocabulario del currículo de Nippon Quest.</p></header>
    <label className="block"><span className="sr-only">Buscar en la biblioteca</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Buscar japonés, lectura o significado…" className="w-full rounded-lg border border-[#405272] bg-[#17243C] px-4 py-3 text-sm text-[#F7F1F5] placeholder:text-[#8F9DB4] focus:border-[#EDA9C1] focus:outline-none" /></label>
    <p className="text-xs text-[#AEB8D0]">{libraryEntries.length} resultados</p>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {libraryEntries.slice(0, 90).map(entry => <article key={entry.id} className="rounded-lg border border-[#30415F] bg-[#17243C] p-4">
        <div className="flex items-center justify-between gap-2"><span className="text-[10px] uppercase tracking-wider text-[#AEB8D0]">{entry.world}</span><span className="text-[10px] text-[#D6BD8A]">{entry.kind === "kana" ? "Kana" : entry.kind === "word" ? "Vocabulario" : entry.kind === "part" ? "Partícula" : entry.kind === "dlg" ? "Diálogo" : "Contenido"}</span></div>
        <p className="mt-3 text-2xl font-semibold text-[#F4E3C4]">{entry.japanese}</p>
        <p className="mt-1 text-sm text-[#EDA9C1]">{entry.reading}</p>
        <p className="mt-2 text-sm text-[#D7E0EF]">{entry.meaning}</p>
        {entry.note && <p className="mt-2 text-xs leading-5 text-[#AEB8D0]">{entry.note}</p>}
      </article>)}
      {!libraryEntries.length && <p className="rounded-lg border border-[#30415F] bg-[#17243C] p-4 text-sm text-[#C0CCE0]">No encontré coincidencias.</p>}
    </div>
    {libraryEntries.length > 90 && <p className="text-center text-xs text-[#AEB8D0]">Mostrando 90 de {libraryEntries.length}. Usa la búsqueda para acotar.</p>}
  </section>;
}

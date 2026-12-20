import { useMemo, useState } from "react";
import { ArrowsLeftRight, LockSimple } from "@phosphor-icons/react";
import type { DashboardSnapshot, NipponQuestEngineAdapter, LearningWorldProgress, LibraryEntry } from "../engine/adapter";
import type { JapaneseRegister } from "../data/library-registers";
import type { AppSection } from "../components/Sidebar";


type KanaFamily = "Hiragana" | "Dakuten" | "Combinaciones" | "Katakana";

function getKanaFamily(entry: LibraryEntry): KanaFamily {
  const first = Array.from(entry.japanese)[0] ?? "";
  const codePoint = first.codePointAt(0) ?? 0;
  if (codePoint >= 0x30a1 && codePoint <= 0x30fa) return "Katakana";
  if (/[ゃゅょぁぃぅぇぉゎ]/u.test(entry.japanese)) return "Combinaciones";
  const normalized = entry.japanese.normalize("NFD");
  if (normalized.includes("\u3099") || normalized.includes("\u309a")) return "Dakuten";
  return "Hiragana";
}

const activities = [
  { mode: "mix", title: "Entrenamiento mixto", description: "Práctica variada y adaptativa." },
  { mode: "quick", title: "Respuesta rápida", description: "Reconocé el carácter o significado." },
  { mode: "read", title: "Lectura", description: "Escribí la lectura en rōmaji." },
  { mode: "build", title: "Construcción", description: "Ordená sílabas o palabras." },
  { mode: "combat", title: "Combate", description: "Practicá caracteres que suelen confundirse." },
] as const;

export function SectionPage({ section, snapshot, engine }: {
  section: AppSection; snapshot: DashboardSnapshot; engine: NipponQuestEngineAdapter;
}) {
  const [search, setSearch] = useState("");
  const [selectedWorld, setSelectedWorld] = useState<LearningWorldProgress | null>(null);
  const [registerSelections, setRegisterSelections] = useState<Record<string, JapaneseRegister>>({});
  const [visibleCount, setVisibleCount] = useState(48);
  const libraryEntries = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return snapshot.libraryEntries;
    return snapshot.libraryEntries.filter(entry =>
      [entry.japanese, entry.reading, entry.romaji ?? "", entry.meaning, entry.world].some(value => value.toLocaleLowerCase().includes(term))
    );
  }, [search, snapshot.libraryEntries]);

  if (section === "learn") return <section className="space-y-4">
    <header><h1 className="text-xl font-bold text-[#F4E3C4]">Aprender</h1><p className="mt-1 text-sm text-[#C0CCE0]">Tus seis mundos de japonés.</p></header>

    {selectedWorld && <section aria-label="Seleccionar actividad" className="rounded-lg border border-[#405272] bg-[#1D2B45] p-3 sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div><p className="text-xs uppercase tracking-wider text-[#AEB8D0]">MUNDO {selectedWorld.index}</p><h2 className="mt-1 text-lg font-semibold text-[#F4E3C4]">{selectedWorld.title}</h2><p className="mt-1 text-sm text-[#C0CCE0]">Elegí cómo querés practicar.</p></div>
        <button type="button" onClick={() => setSelectedWorld(null)} className="rounded-md border border-[#526684] px-3 py-1.5 text-xs text-[#D7E0EF] hover:bg-[#263956]">Volver a mundos</button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:grid-cols-2 xl:grid-cols-3">
        {activities.map(activity => <button key={activity.mode} type="button" onClick={() => engine.startTraining(Number(selectedWorld.id), activity.mode)} className="rounded-md border border-[#405272] bg-[#17243C] p-2.5 text-left transition-colors hover:border-[#EDA9C1] hover:bg-[#263956] focus-visible:outline-2 focus-visible:outline-[#EDA9C1] sm:p-3">
          <span className="block text-xs font-semibold text-[#F4E3C4] sm:text-sm">{activity.title}</span>
          <span className="mt-1 block text-[11px] leading-4 text-[#C0CCE0] sm:text-xs sm:leading-5">{activity.description}</span>
        </button>)}
      </div>
    </section>}
    {!selectedWorld && <section aria-label="Mundos disponibles" className="grid gap-2 sm:grid-cols-2 sm:gap-3 xl:grid-cols-3">
      {snapshot.worlds.map(world => <article key={world.id} className="rounded-lg border border-[#30415F] bg-[#17243C] p-3 sm:p-4">
        <div className="flex items-center justify-between"><span className="text-xs text-[#AEB8D0]">MUNDO {world.index}</span>{world.locked && <LockSimple aria-label="Mundo bloqueado" size={18} weight="bold" className="text-[#D6BD8A]" />}</div>
        <h2 className="mt-2 text-lg font-semibold">{world.title}</h2><p className="mt-1 text-sm text-[#C0CCE0] sm:min-h-10">{world.description}</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#263753] sm:mt-4"><div className="h-full rounded-full bg-[#EDA9C1] transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{width:`${world.completionPercent}%`}} /></div>
        <div className="mt-2 text-right text-xs text-[#C0CCE0]">{world.completionPercent}% dominado</div>
        <button disabled={world.locked} onClick={() => setSelectedWorld(world)} className="mt-3 min-h-10 w-full rounded-md bg-[#EDA9C1] px-3 py-2 text-sm font-semibold text-[#172039] transition-opacity disabled:cursor-not-allowed disabled:opacity-40 sm:mt-4">Practicar mundo</button>
      </article>)}
    </section>}
  </section>;

  if (section === "progress") {
    const accuracy = snapshot.totalAnswers ? Math.round(snapshot.correctAnswers / snapshot.totalAnswers * 100) : 0;
    const stats: [string, string | number][] = [
      ["Experiencia", snapshot.experiencePoints + " XP"],
      ["Respuestas correctas", snapshot.correctAnswers],
      ["Precisión global", snapshot.totalAnswers ? accuracy + "%" : "—"],
      ["Días activos consecutivos", snapshot.dailyStreak],
      ["Mejor racha de días activos", snapshot.bestDailyStreak],
      ["Racha de aciertos actual", snapshot.currentStreak],
      ["Mejor racha de aciertos", snapshot.bestStreak],
      ["Sesiones registradas", snapshot.completedSessions],
      ["Por repasar", snapshot.recommendation.reviewCount],
      ["Mundos abiertos", snapshot.worlds.filter(world => !world.locked).length + " / 6"],
    ];
    return <section className="space-y-4">
      <header><h1 className="text-xl font-bold text-[#F4E3C4]">Progreso</h1><p className="mt-1 text-sm text-[#C0CCE0]">Datos guardados por el motor de Nippon Quest.</p></header>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 xl:grid-cols-4">
        {stats.map(([label, value]) => <article key={label} className="rounded-lg border border-[#30415F] bg-[#17243C] p-3 sm:p-4"><p className="text-[11px] leading-4 text-[#AEB8D0] sm:text-xs">{label}</p><p className="mt-1 text-xl font-semibold tabular-nums text-[#F4E3C4] sm:mt-2 sm:text-2xl">{value}</p></article>)}
      </div>
      <div className="rounded-lg border border-[#30415F] bg-[#17243C] p-3 sm:p-4"><h2 className="font-semibold">Objetivos de hoy</h2><div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">{snapshot.dailyGoals.map(goal => <p key={goal.id} className="flex justify-between gap-2 rounded-md bg-[#22334E] px-2 py-2 text-xs text-[#D7E0EF]"><span>{goal.label}</span><span>{goal.current}/{goal.target}</span></p>)}</div></div>
    </section>;
  }

  const visibleEntries = libraryEntries.slice(0, visibleCount);
  const remainingEntries = Math.max(0, libraryEntries.length - visibleEntries.length);
  const kanaEntries = visibleEntries.filter(entry => entry.kind === "kana");
  const otherEntries = visibleEntries.filter(entry => entry.kind !== "kana");
  const kanaFamilies: { title: KanaFamily; entries: typeof kanaEntries }[] = ([
    "Hiragana", "Dakuten", "Combinaciones", "Katakana",
  ] as const).map(title => ({ title, entries: kanaEntries.filter(entry => getKanaFamily(entry) === title) })).filter(family => family.entries.length > 0);
  const renderEntry = (entry: typeof libraryEntries[number], compact = false) => {
    const hasRegisterSwitch = Boolean(entry.casual && entry.polite);
    const selectedRegister = registerSelections[entry.id] ?? entry.recommendedRegister ?? "polite";
    const activeVariant = entry[selectedRegister] ?? entry.polite ?? entry.casual;
    const japanese = activeVariant?.japanese ?? entry.japanese;
    const reading = activeVariant?.reading ?? entry.reading;
    const meaning = activeVariant?.meaning ?? entry.meaning;

    return <article key={entry.id} className={`rounded-lg border border-[#30415F] bg-[#17243C] p-4 ${compact ? "flex min-h-[84px] flex-col items-center justify-center text-center p-2.5 sm:min-h-[104px] sm:p-3" : ""}`}>
      {!compact && <div className="flex items-center justify-between gap-2"><span className="text-[10px] uppercase tracking-wider text-[#AEB8D0]">{entry.world}</span><span className="text-[10px] text-[#D6BD8A]">{entry.kind === "word" ? "Vocabulario" : entry.kind === "part" ? "Partícula" : entry.kind === "dlg" ? "Diálogo" : "Contenido"}</span></div>}
      {hasRegisterSwitch && !compact ? <div className="mt-3">
        <div className="relative min-h-[150px] [perspective:1000px]">
          <div className={`absolute inset-0 transition-transform duration-500 ease-in-out motion-reduce:transition-none [transform-style:preserve-3d] ${selectedRegister === "polite" ? "[transform:rotateY(180deg)]" : ""}`}>
            <div aria-hidden={selectedRegister !== "casual"} className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-[#22334E] p-3 text-center [backface-visibility:hidden]">
              <p className="text-2xl font-semibold text-[#F4E3C4]">{entry.casual?.japanese ?? entry.japanese}</p>
              <p className="mt-1 text-sm text-[#EDA9C1]">{entry.casual?.reading ?? entry.reading}</p>
              <p className="mt-2 text-sm text-[#D7E0EF]">{entry.casual?.meaning ?? entry.meaning}</p>
              <span className="mt-2 text-[10px] uppercase tracking-wider text-[#AEB8D0]">Cotidiano</span>
            </div>
            <div aria-hidden={selectedRegister !== "polite"} className="absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-[#293957] p-3 text-center [transform:rotateY(180deg)] [backface-visibility:hidden]">
              <p className="text-2xl font-semibold text-[#F4E3C4]">{entry.polite?.japanese ?? entry.japanese}</p>
              <p className="mt-1 text-sm text-[#EDA9C1]">{entry.polite?.reading ?? entry.reading}</p>
              <p className="mt-2 text-sm text-[#D7E0EF]">{entry.polite?.meaning ?? entry.meaning}</p>
              <span className="mt-2 text-[10px] uppercase tracking-wider text-[#AEB8D0]">Amable</span>
            </div>
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#AEB8D0]">
            <ArrowsLeftRight aria-hidden="true" size={14} />
            <span>Elegí el registro</span>
          </div>
          <div role="group" aria-label={`Registro de ${entry.japanese}`} className="grid grid-cols-2 gap-1 rounded-lg border border-[#405272] bg-[#111D32] p-1">
            <button type="button" aria-pressed={selectedRegister === "casual"} onClick={() => setRegisterSelections(current => ({ ...current, [entry.id]: "casual" }))} className={`min-h-10 rounded-md px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1] ${selectedRegister === "casual" ? "bg-[#405272] text-[#F4E3C4]" : "text-[#C0CCE0] hover:bg-[#263753]"}`}>Cotidiano</button>
            <button type="button" aria-pressed={selectedRegister === "polite"} onClick={() => setRegisterSelections(current => ({ ...current, [entry.id]: "polite" }))} className={`min-h-10 rounded-md px-2 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1] ${selectedRegister === "polite" ? "bg-[#EDA9C1] text-[#172039]" : "text-[#C0CCE0] hover:bg-[#263753]"}`}>Amable</button>
          </div>
          {entry.registerNote && <p className="text-xs leading-5 text-[#AEB8D0]">{entry.registerNote}</p>}
        </div>
      </div> : <>
        <p className={`font-semibold text-[#F4E3C4] ${compact ? "text-3xl" : "mt-3 text-2xl"}`}>{japanese}</p>
        <p className={`mt-1 text-sm text-[#EDA9C1] ${compact ? "text-xs" : ""}`}>{reading}</p>
        {!compact && <p className="mt-2 text-sm text-[#D7E0EF]">{meaning}</p>}
      </>}
      {!compact && entry.note && <p className="mt-2 text-xs leading-5 text-[#AEB8D0]">{entry.note}</p>}
    </article>;
  };

  return <section className="space-y-4">
    <header><h1 className="text-xl font-bold text-[#F4E3C4]">Biblioteca</h1><p className="mt-1 text-sm text-[#C0CCE0]">Consulta lecturas, significados y vocabulario del currículo de Nippon Quest.</p></header>
    <label className="block"><span className="sr-only">Buscar en la biblioteca</span><input value={search} onChange={event => { setSearch(event.target.value); setVisibleCount(48); }} placeholder="Buscar japonés, lectura o significado…" className="h-12 w-full rounded-lg border border-[#405272] bg-[#17243C] px-4 text-base leading-normal text-[#F7F1F5] placeholder:text-[#AEB8D0] focus:border-[#EDA9C1] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EDA9C1]/50" /></label>
    <p aria-live="polite" className="text-xs text-[#AEB8D0]">{libraryEntries.length} entradas · {visibleEntries.length} visibles</p>
    {kanaEntries.length > 0 && <section aria-label="Kana" className="space-y-5">
      {kanaFamilies.map(family => <section key={family.title} aria-label={family.title} className="space-y-2">
        <div className="flex items-baseline justify-between gap-2"><h2 className="text-sm font-semibold tracking-wide text-[#F4E3C4]">{family.title}</h2><span className="text-[11px] tabular-nums text-[#AEB8D0]">{family.entries.length}</span></div>
        <div className="mx-auto grid w-full max-w-[880px] grid-cols-[repeat(auto-fill,minmax(64px,1fr))] justify-center gap-2 sm:grid-cols-[repeat(auto-fill,minmax(72px,84px))]">{family.entries.map(entry => renderEntry(entry, true))}</div>
      </section>)}
    </section>}
    {otherEntries.length > 0 && <section aria-label="Vocabulario y otros contenidos" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{otherEntries.map(entry => renderEntry(entry))}</section>}
    {!libraryEntries.length && <p className="rounded-lg border border-[#30415F] bg-[#17243C] p-4 text-sm text-[#C0CCE0]">No encontré coincidencias.</p>}
    {remainingEntries > 0 && <div className="flex flex-col items-center gap-2 pt-2">
      <p className="text-center text-xs text-[#AEB8D0]">Mostrando {visibleEntries.length} de {libraryEntries.length} entradas.</p>
      <button type="button" onClick={() => setVisibleCount(current => Math.min(current + 48, libraryEntries.length))} className="min-h-11 w-full rounded-lg border border-[#526684] bg-[#22334E] px-5 py-3 text-sm font-semibold text-[#F5ECDA] transition-colors hover:border-[#EDA9C1] hover:bg-[#293D5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1] sm:w-auto">Cargar 48 más ({remainingEntries} restantes)</button>
    </div>}
    {libraryEntries.length > 0 && remainingEntries === 0 && <p className="text-center text-xs text-[#AEB8D0]">Llegaste al final de la biblioteca.</p>}
  </section>;
}

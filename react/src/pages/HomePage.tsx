import { useState } from "react";
import type { DashboardSnapshot, NipponQuestEngineAdapter } from "../engine/adapter";

const kuru = "https://cdn.builder.io/api/v1/image/assets%2F5e289d57041548ada9d5c6da8a6f98eb%2F70169aa0237d4a7999861911c5a05ca6";
const panel = "rounded-lg border border-[#30415F] bg-[#17243C]";



const curiosities = [
  { question: "Â¿SabÃ­as que...ã¸?", detail: "Cuando ã¸ se usa como partÃ­cula de direcciÃ³n, se pronuncia â€œeâ€ en lugar de â€œheâ€.", japanese: "æ—¥æœ¬ã¸è¡Œãã¾ã™ã€‚", kana: "ã«ã»ã‚“ã¸ã„ãã¾ã™ã€‚", translation: "Voy a JapÃ³n.", category: "PartÃ­culas" },
  { question: "Â¿SabÃ­as que...ã¯?", detail: "La partÃ­cula ã¯ marca el tema de una oraciÃ³n y se pronuncia â€œwaâ€.", japanese: "æ—¥æœ¬ã¯å³¶å›½ã§ã™ã€‚", kana: "ã«ã»ã‚“ã¯ã—ã¾ãã«ã§ã™ã€‚", translation: "JapÃ³n es un paÃ­s insular.", category: "PartÃ­culas" },
];

function ProgressBar({ value }: { value: number }) {
  return <div className="h-[5px] overflow-hidden rounded-full bg-[#263753]"><div className="h-full rounded-full bg-[#EDA9C1]" style={{ width: `${value}%` }} /></div>;
}

function LearningArtwork({ kind }: { kind: string }) {
  if (kind === "book") {
    return <div className="relative flex h-[34px] items-center justify-center">
      <span className="absolute left-[17%] top-1 -rotate-[8deg] rounded-sm border border-[#D4C8A7] bg-[#F2E6C7] px-2 py-1 text-base font-bold text-[#263653] shadow">çŒ«</span>
      <span className="absolute right-[15%] top-2 rotate-[8deg] rounded-sm border border-[#D4C8A7] bg-[#E9DAB5] px-2 py-1 text-sm font-semibold text-[#263653] shadow">æ°´</span>
      <span className="z-10 rounded-sm border border-[#D7C9AA] bg-[#FBF1D8] px-3 py-1 text-[13px] font-medium text-[#273752] shadow-sm">ã­ã“ Â· ã¿ãš</span>
    </div>;
  }
  if (kind === "grammar") {
    return <div className="flex h-[34px] items-center justify-center gap-1.5 overflow-hidden">
      <span className="rounded border border-[#9BB2BD] bg-[#DDE8E8] px-1.5 py-1 text-[10px] font-bold text-[#293D52]">ç§</span>
      <span className="rounded border border-[#B6A5A1] bg-[#F0E1D9] px-1.5 py-1 text-[10px] font-bold text-[#61474A]">ã¯</span>
      <span className="rounded border border-[#9BB2BD] bg-[#DDE8E8] px-1.5 py-1 text-[10px] font-bold text-[#293D52]">æ—¥æœ¬èªž</span>
      <span className="rounded border border-[#B6A5A1] bg-[#F0E1D9] px-1.5 py-1 text-[10px] font-bold text-[#61474A]">ã‚’</span>
      <span className="rounded border border-[#9BB2BD] bg-[#DDE8E8] px-1.5 py-1 text-[10px] font-bold text-[#293D52]">å‹‰å¼·</span>
    </div>;
  }
  return <div className="relative flex h-[34px] items-center justify-center">
    <span className="-rotate-[5deg] border border-[#C6BA9D] bg-[#EDE1C4] px-3 py-0.5 text-[27px] font-semibold leading-none text-[#34435B] shadow-sm">æœ¨</span>
    <span className="ml-[-4px] mt-3 rotate-[5deg] border border-[#C6BA9D] bg-[#F6EBD0] px-2 py-0.5 text-[20px] font-medium leading-none text-[#34435B] shadow-sm">èŠ±</span>
  </div>;
}

function DailyProgress({ snapshot, engine, onNotice }: { snapshot: DashboardSnapshot; engine: NipponQuestEngineAdapter; onNotice: (message: string) => void }) {
  const goals = snapshot.dailyGoals.map((goal) => ({ title: goal.label, current: goal.current, total: goal.target }));

  return <aside className={`${panel} p-4`}>
    <h2 className="text-sm font-semibold leading-5">Progreso de hoy</h2>
    <div className="mt-4 mb-[5px] flex items-center gap-3 border-b border-[#2C3C58] pb-4 text-[13px] font-semibold text-[#F0B28E]">
      <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#493B35]">
        <svg viewBox="0 0 32 36" className="h-7 w-6" fill="none"><path d="M17.4 2.5c.8 5.4-1.8 7.3-3.7 9.7-1.1-1.4-1.3-2.8-.8-4.3C8.8 11.2 5.7 15.7 5.7 21a10.3 10.3 0 0 0 20.6 0c0-6.7-4.2-13.2-8.9-18.5Z" fill="#E87938"/><path d="M17 15.1c.2 2.8-2.3 4.4-3.7 6.3-1.1 1.4-1.5 2.5-1.5 4a4.5 4.5 0 0 0 9 0c0-3.4-1.6-6.8-3.8-10.3Z" fill="#FFC56D"/><path d="M16.6 22.1c.2 1.3-.9 2.1-1.4 3.1-.4.7-.5 1.2-.5 1.8a1.9 1.9 0 0 0 3.8 0c0-1.6-.8-3.2-1.9-4.9Z" fill="#FFF0C2"/></svg>
      </span>
      <span>Racha actual: 8 dÃ­as</span>
    </div>
    <h3 className="mb-3 mt-4 text-[13px] font-semibold">Objetivos diarios</h3>
    <div className="space-y-3">
      {goals.map((goal) => {
        const complete = goal.current === goal.total;
        const percent = (goal.current / goal.total) * 100;
        return <div key={goal.title} className="flex items-center gap-2">
          {complete ? <span aria-label="Completado" className="grid size-3.5 shrink-0 place-items-center rounded-[3px] bg-[#EDA9C1] text-[10px] font-bold text-[#15223A]">âœ“</span> : <span aria-hidden="true" className="size-3.5 shrink-0 rounded-full border border-[#D894B1]" />}
          <span className={`min-w-0 flex-1 truncate text-[12px] leading-4 ${complete ? "text-[#E4EAF3]" : "text-[#F0F3F8]"}`}>{goal.title}</span>
          <span className="shrink-0 text-[11px] text-[#C0CCE0]">{goal.current}/{goal.total}</span>
          <span className="sr-only">{percent}% completado</span>
        </div>;
      })}
    </div>
    <div className="mt-5 border-t border-[#2C3C58] pt-4">
      <h3 className="text-[13px] font-semibold">PrÃ¡ctica especial</h3>
      <div className="mt-3 space-y-2 font-['Noto_Sans_JP',sans-serif] text-[11px] font-medium">
        <button type="button" onClick={() => engine ? void engine.startPractice("exam") : onNotice("El modo Examen estarÃ¡ disponible cuando se conecte el motor de Nippon Quest.")} className="w-full rounded-md bg-[#EDA9C1] px-2 py-2 text-center leading-4 text-[#172039] transition-colors hover:bg-[#F4BED0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1]">ã•ã„ã—ã‚…ã†ã—ã‘ã‚“ Â· Examen (20)</button>
        <button type="button" onClick={() => engine ? void engine.startPractice("survival") : onNotice("El modo Supervivencia estarÃ¡ disponible cuando se conecte el motor de Nippon Quest.")} className="w-full rounded-md border border-[#405272] bg-[#243550] px-2 py-2 text-center leading-4 text-[#DDE5F1] transition-colors hover:bg-[#304565] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1]">ã•ã°ã„ã°ã‚‹ Â· Supervivencia</button>
        <button type="button" onClick={() => engine ? void engine.startPractice("review") : onNotice("El repaso estarÃ¡ disponible cuando se conecte el motor de Nippon Quest.")} className="w-full rounded-md border border-[#405272] bg-[#243550] px-2 py-2 text-center leading-4 text-[#DDE5F1] transition-colors hover:bg-[#304565] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1]">ãã‚‡ã†ã®ãµãã—ã‚…ã† Â· Repasar</button>
      </div>
    </div>
  </aside>;
}

export function HomePage({ engine, snapshot, notice, onNotice }: { engine: NipponQuestEngineAdapter; snapshot: DashboardSnapshot; notice: string; onNotice: (message: string) => void }) {
  const [curiosityIndex, setCuriosityIndex] = useState(0);
  const curiosity = curiosities[curiosityIndex];
  const playReview = () => {
    if (engine) void engine.startPractice("review");
    else onNotice("El repaso estarÃ¡ disponible cuando se conecte el motor de Nippon Quest.");
  };

  return <div className="grid min-w-0 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(150px,24%)]">
    <div className="min-w-0 space-y-3">
      <section className={`${panel} !bg-[#131A2A] relative flex min-h-[140px] items-center overflow-hidden px-4 py-5 sm:px-5`}>
        <div className="relative z-10 min-w-0 flex-1 pr-[180px] sm:pr-3">
          <h1 className="text-xl font-bold leading-6 text-[#F4E3C4]">Â¡Bienvenido de nuevo!</h1>
          <p className="mt-1.5 font-['Noto_Sans_JP',sans-serif] text-xs leading-5 text-[#D2DCEC]">ä»Šæ—¥ã‚‚é ‘å¼µã‚Šã¾ã—ã‚‡ã†ï¼</p>
          <p className="mt-3 max-w-[440px] text-[13px] leading-[19px] text-[#E2E8F1]">Te cuesta distinguir la ã‚† y ã‚’. PreparÃ© una prÃ¡ctica para reforzarlos.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={() => engine ? void engine.startTraining() : onNotice("Entrenar estarÃ¡ disponible cuando se conecte el motor de Nippon Quest.")} className="rounded-md bg-[#EDA9C1] px-4 py-[5px] text-xs font-bold leading-4 text-[#172039] transition-colors hover:bg-[#F4BED0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1]">Entrenar â†—</button>
          </div>
        </div>
        <img src={kuru} alt="Kuru estudia japonÃ©s en su escritorio" className="absolute bottom-0 right-0 mr-5 mb-[-18px] h-[90px] min-h-0 w-[160px] max-w-[209%] object-contain px-0 pb-0 sm:relative sm:ml-[-12px] sm:h-[144px] sm:w-[256px] sm:self-end" />
      </section>

      <section aria-label="Ãreas de aprendizaje" className="grid grid-cols-2 items-stretch gap-3 md:grid-cols-4">
        {snapshot.worlds.slice(0, 3).map((card, index) => <article key={card.id} className={`${panel} flex min-h-[176px] min-w-0 flex-col p-3`}>
          <div className="flex h-11 items-center justify-center"><LearningArtwork kind={index === 0 ? "book" : index === 1 ? "grammar" : "kanji"} /></div>
          <h2 className="mt-2.5 text-[14px] font-semibold leading-[18px]">{card.title}</h2>
          <p className="mt-1 min-h-[34px] flex-1 text-[11px] leading-4 text-[#C0CCE0]">{card.description}</p>
          <div className="mt-3 flex items-center gap-2"><div className="flex-1"><ProgressBar value={card.completionPercent ?? 0} /></div><span className="text-[10px] font-medium text-[#D2DCEC]">{card.completionPercent ?? 0}%</span></div>
        </article>)}
        <article className={`${panel} flex min-h-[176px] min-w-0 flex-col p-3`}>
          <div className="flex h-11 items-center justify-center overflow-visible rounded-md bg-[#142139]/70">
            <span className="-rotate-[7deg] rounded-sm border border-[#D2C3A5] bg-[#F2E6C7] px-2.5 py-1.5 text-base font-bold text-[#283A54] shadow">å¾©ç¿’</span>
            <span className="ml-[-3px] mt-3 rotate-[6deg] rounded-sm border border-[#D2C3A5] bg-[#E9DAB5] px-2 py-1 text-sm font-medium text-[#283A54] shadow">24</span>
          </div>
          <h2 className="mt-2.5 text-[14px] font-semibold leading-[18px]">Repaso</h2>
          <p className="mt-1 min-h-[34px] flex-1 text-[11px] leading-4 text-[#C0CCE0]">{snapshot.recommendation.reviewCount} elementos por repasar</p>
          <button type="button" onClick={playReview} className="mt-3 rounded border border-[#526684] bg-[#263956] px-2 py-2 text-[11px] font-semibold leading-[18px] tracking-[1px] text-[#E0E7F1] transition-colors hover:bg-[#304565] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1]">Repasar ahora</button>
        </article>
      </section>

      <div className="grid gap-3 md:grid-cols-2">
        <section className={`${panel} p-3`}>
          <header className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[13px] font-semibold">â—· Actividad reciente</h2>
            <button type="button" disabled aria-label="Ver historial completo: prÃ³ximamente" title="El historial completo aÃºn no estÃ¡ disponible" className="cursor-not-allowed text-left text-[10px] text-[#8F9DB4]">Historial prÃ³ximamente</button>
          </header>
          <div className="space-y-2.5">
            {snapshot.recentActivity.length ? snapshot.recentActivity.map((item) => <article key={item.id} className="flex gap-2 border-l border-[#405272] pl-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#263956] font-['Noto_Sans_JP',sans-serif] text-[9px] text-[#D4DFEF]">{item.symbol}</span>
              <div className="min-w-0">
                <h3 className="text-[13px] font-semibold leading-4">{item.title}</h3>
                <p className="truncate text-[11px] leading-4 text-[#D2DCEC]">{item.detail}</p>
                <p className="mt-1 text-[9px] leading-3 text-[#B8C5D9]">{item.meta}</p>
              </div>
            </article>)}
          </div>
        </section>

        <section className={`${panel} p-3`}>
          <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[13px] font-semibold">â™§ Â¿SabÃ­as que...? â€” æ—¥æœ¬èªžã®è±†çŸ¥è­˜</h2>
            <span className="rounded bg-[#263956] px-2 py-1 text-[9px] text-[#D2DCEC]">Curiosidad Â· PartÃ­culas</span>
          </header>
          <p className="text-[13px] font-semibold leading-5">{curiosity.question}</p>
          <p className="mt-1.5 text-[12px] leading-[18px] text-[#D2DCEC]">{curiosity.detail}</p>
          <div className="mt-3 rounded-md border border-[#344967] bg-[#22334E] p-3">
            <p className="font-['Noto_Sans_JP',sans-serif] text-[14px] font-semibold">{curiosity.japanese}</p>
            <p className="mt-1 font-['Noto_Sans_JP',sans-serif] text-[12px] text-[#C0CCE0]">{curiosity.kana}</p>
            <p className="mt-2 text-[12px] text-[#D2DCEC]">{curiosity.translation}</p>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 text-[10px] text-[#C0CCE0]"><button type="button" onClick={() => setCuriosityIndex((index) => (index + 1) % curiosities.length)} className="rounded px-1.5 py-1 text-left hover:bg-[#263956] hover:text-[#F7F1F5] focus-visible:outline-2 focus-visible:outline-[#EDA9C1]">Otra curiosidad â†»</button><span>CategorÃ­a: {curiosity.category}</span></div>
        </section>
      </div>
      {notice && <p role="status" aria-live="polite" className="rounded-md border border-[#344967] bg-[#22334E] px-3 py-2 text-xs leading-5 text-[#D7E0EF]">{notice}</p>}
    </div>
    <div><DailyProgress snapshot={snapshot} engine={engine} onNotice={onNotice} /></div>
  </div>;
}
import { useEffect, useState } from "react";
import type { EngineQuestion, NipponQuestEngineAdapter } from "../engine/adapter";

type SessionMode = "mix" | "quick" | "read" | "build" | "combat" | "exam" | "survival" | "review";
const engineMode = (mode: SessionMode) => mode === "exam" ? "quick" : mode === "survival" ? "mix" : mode === "review" ? "mix" : mode;

export function TrainingPage({ engine, mode, world, onExit }: { engine: NipponQuestEngineAdapter; mode: SessionMode; world: number | "all"; onExit: () => void }) {
  const target = mode === "exam" ? 20 : mode === "survival" ? 999 : 10;
  const [question, setQuestion] = useState<EngineQuestion | null>(() => mode === "review" ? engine.makeReviewQuestion() : engine.makeQuestion(engineMode(mode), world));
  const [count, setCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const survivalDurationMs = mode === "survival" ? Math.max(6_000, 12_000 - Math.floor(correctCount / 3) * 500) : 0;
  const [remainingMs, setRemainingMs] = useState(survivalDurationMs);
  const [answer, setAnswer] = useState("");
  const [built, setBuilt] = useState<string[]>([]);
  const [feedback, setFeedback] = useState("");
  const [done, setDone] = useState(false);
  const [summary, setSummary] = useState<string[]>([]);
  const [summaryPct, setSummaryPct] = useState<number | null>(null);
  const [pendingFinish, setPendingFinish] = useState<{ n: number; ok: number } | null>(null);

  const finish = (n = count, ok = correctCount) => {
    if (done) return;
    const result = engine.finishSession({ mode, n, ok });
    setSummary(result.msgs);
    setSummaryPct(result.pct);
    setDone(true);
  };
  useEffect(() => {
    if (mode !== "survival" || done || feedback) return;
    setRemainingMs(survivalDurationMs);
    const deadline = Date.now() + survivalDurationMs;
    const timer = window.setInterval(() => {
      const left = Math.max(0, deadline - Date.now());
      setRemainingMs(left);
      if (left === 0) {
        window.clearInterval(timer);
        finish(count, correctCount);
      }
    }, 100);
    return () => window.clearInterval(timer);
  }, [mode, done, feedback, count, correctCount, survivalDurationMs]);

  const next = () => {
    if (pendingFinish) {
      finish(pendingFinish.n, pendingFinish.ok);
      setPendingFinish(null);
      return;
    }
    const nextQuestion = mode === "review" ? engine.makeReviewQuestion() : engine.makeQuestion(engineMode(mode), world);
    if (!nextQuestion) {
      finish(count, correctCount);
      return;
    }
    setQuestion(nextQuestion);
    setAnswer("");
    setBuilt([]);
    setFeedback("");
  };
  const submit = (picked?: { label: string; id?: string; ok: boolean }) => {
    if (feedback || done) return;
    let correct = false;
    let pickedId: string | undefined;
    if (question!.opts?.length) {
      correct = Boolean(picked?.ok);
      pickedId = picked?.id;
    } else if (question!.mode === "read") {
      const accepted = (question!.ans ?? []).map(value => value.toLowerCase().replace(/[\s'\-]/g, ""));
      correct = accepted.includes(answer.toLowerCase().replace(/[\s'\-]/g, ""));
    } else if (question!.mode === "build") {
      correct = built.join("") === (question!.it?.syl ?? []).join("");
    }
    engine.gradeQuestion(question!, correct, pickedId);
    const nextCount = count + 1;
    const nextCorrect = correctCount + (correct ? 1 : 0);
    setCount(nextCount);
    setCorrectCount(nextCorrect);
    setFeedback((correct ? "¡Correcto! " : "No exactamente. ") + engine.explainQuestion(question!, pickedId));
    if ((mode === "survival" && !correct) || (mode !== "review" && nextCount >= target)) setPendingFinish({ n: nextCount, ok: nextCorrect });
  };

  if (mode === "review" && !question) return <section className="mx-auto max-w-xl rounded-xl border border-[#30415F] bg-[#17243C] p-6 text-center" role="status">
    <h1 className="text-2xl font-bold text-[#F4E3C4]">No hay elementos pendientes de repaso</h1>
    <p className="mt-3 text-sm text-[#D7E0EF]">Cuando tengas elementos vencidos, aparecerán acá para practicar.</p>
    <button onClick={onExit} className="mt-6 rounded-md bg-[#EDA9C1] px-5 py-2 font-semibold text-[#172039]">Volver al inicio</button>
  </section>;

  if (done) return <section className="mx-auto max-w-xl rounded-xl border border-[#30415F] bg-[#17243C] p-6 text-center">
    <h1 className="text-2xl font-bold text-[#F4E3C4]">Sesión terminada</h1>
    <p className="mt-3 text-[#D7E0EF]">{correctCount} de {count} respuestas correctas</p>
    {summaryPct !== null && <p className="mt-2 text-lg font-semibold text-[#EDA9C1]">Resultado del examen: {summaryPct}%</p>}
    {summary.map(message => <p key={message} className="mt-2 text-sm text-[#EDA9C1]">{message}</p>)}
    <button onClick={onExit} className="mt-6 rounded-md bg-[#EDA9C1] px-5 py-2 font-semibold text-[#172039]">Volver al inicio</button>
  </section>;

  return <section className="mx-auto max-w-2xl space-y-4">
    <header className="flex items-center justify-between">
      <div><p className="text-xs text-[#AEB8D0]">{mode === "exam" ? "Examen" : mode === "survival" ? "Supervivencia" : mode === "review" ? "Repaso" : mode === "quick" ? "Respuesta rápida" : mode === "read" ? "Lectura" : mode === "build" ? "Construcción" : mode === "combat" ? "Combate" : "Entrenamiento"}</p><h1 className="text-xl font-bold text-[#F4E3C4]">Práctica japonesa</h1></div>
      <button onClick={() => finish()} className="rounded-md border border-[#405272] px-3 py-2 text-sm">Terminar</button>
    </header>
    {mode === "survival" && <div role="timer" aria-live="off" data-window-ms={survivalDurationMs} className="flex items-center justify-between rounded-lg border border-[#405272] bg-[#1D2B45] px-3 py-2"><span className="text-xs font-semibold text-[#D7E0EF]">Tiempo restante</span><strong className="tabular-nums text-lg text-[#F4E3C4]">{Math.floor(remainingMs / 1000 / 60)}:{String(Math.floor(remainingMs / 1000) % 60).padStart(2, "0")}</strong></div>}
    {mode !== "review" && <div className="h-1.5 overflow-hidden rounded-full bg-[#263753]"><div className="h-full bg-[#EDA9C1] transition-[width] duration-500 ease-out motion-reduce:transition-none" style={{ width: `${mode === "survival" ? (1 - remainingMs / survivalDurationMs) * 100 : Math.min(100, count / target * 100)}%` }} /></div>}
    <article className="rounded-xl border border-[#30415F] bg-[#17243C] p-5">
      <p className="text-sm text-[#C0CCE0]">{question!.sub}</p>
      <div className="my-6 text-center text-4xl font-semibold text-[#F4E3C4]">{(question!.big ?? question!.it?.jp ?? "").replace(/<[^>]*>/g, "")}</div>
      {question!.opts?.length ? <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {question!.opts!.map((option, index) => <button key={index} disabled={Boolean(feedback)} onClick={() => submit(option)} className="min-h-14 whitespace-normal break-words rounded-lg border border-[#526684] bg-[#22334E] px-4 py-3 text-center text-base font-medium leading-6 text-[#F5ECDA] transition-colors hover:border-[#EDA9C1] hover:bg-[#293D5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EDA9C1] disabled:cursor-default disabled:opacity-70">{option.label}</button>)}
      </div> : question!.mode === "build" ? <div className="space-y-4">
        <div className="min-h-12 rounded-lg border border-[#405272] p-3 text-center text-xl">{built.join(" ")}</div>
        <div className="flex flex-wrap justify-center gap-2">{(question!.shuf ?? []).map((syllable, index) => <button key={index} disabled={Boolean(feedback)} onClick={() => setBuilt(current => [...current, syllable])} className="rounded-md bg-[#263956] px-3 py-2">{syllable}</button>)}</div>
        <div className="flex gap-2"><button disabled={Boolean(feedback)} onClick={() => setBuilt([])} className="rounded-md border border-[#405272] px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40">Borrar</button><button disabled={Boolean(feedback)} onClick={() => submit()} className="rounded-md bg-[#EDA9C1] px-4 py-2 font-semibold text-[#172039] disabled:cursor-not-allowed disabled:opacity-40">Comprobar</button></div>
      </div> : <form onSubmit={event => { event.preventDefault(); submit(); }} className="flex gap-2">
        <input value={answer} onChange={event => setAnswer(event.target.value)} disabled={Boolean(feedback)} className="min-w-0 flex-1 rounded-md border border-[#405272] bg-[#101B31] px-3 py-2" placeholder="Escribí tu respuesta" />
        <button disabled={Boolean(feedback)} className="rounded-md bg-[#EDA9C1] px-4 py-2 font-semibold text-[#172039]">Comprobar</button>
      </form>}
      {feedback && <div className="mt-5 rounded-lg border border-[#405272] bg-[#22334E] p-3 text-sm leading-6">{feedback}<button onClick={next} className="mt-3 block rounded-md bg-[#EDA9C1] px-4 py-2 font-semibold text-[#172039]">{pendingFinish ? "Ver resultados" : "Continuar"}</button></div>}
    </article>
    <p className="text-center text-xs text-[#AEB8D0]">{mode === "survival" || mode === "review" ? `${count} respuestas · ${correctCount} correctas` : `${count}/${target} · ${correctCount} correctas`}</p>
  </section>;
}

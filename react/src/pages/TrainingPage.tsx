import { useEffect, useState } from "react";
import type { EngineQuestion, NipponQuestEngineAdapter } from "../engine/adapter";

export function TrainingPage({ engine, mode, onExit }: { engine: NipponQuestEngineAdapter; mode: "mix"|"exam"|"survival"|"review"; onExit: () => void }) {
  const target = mode === "exam" ? 20 : mode === "survival" ? 999 : 10;
  const [question, setQuestion] = useState<EngineQuestion>(() => engine.makeQuestion(mode === "exam" ? "quick" : mode === "review" ? "mix" : mode, 1));
  const [count, setCount] = useState(0); const [correctCount, setCorrectCount] = useState(0);
  const [answer, setAnswer] = useState(""); const [built, setBuilt] = useState<string[]>([]);
  const [feedback, setFeedback] = useState(""); const [done, setDone] = useState(false);
  const [summary, setSummary] = useState<string[]>([]);
  const next = () => { setQuestion(engine.makeQuestion(mode === "exam" ? "quick" : mode === "review" ? "mix" : mode, 1)); setAnswer(""); setBuilt([]); setFeedback(""); };
  const finish = () => { const result = engine.finishSession({mode,n:count,ok:correctCount}); setSummary(result.msgs); setDone(true); };
  const submit = (picked?: {label:string;id?:string;ok:boolean}) => {
    if (feedback || done) return;
    let ok = false; let pickedId: string | undefined;
    if (question.opts?.length) { ok = Boolean(picked?.ok); pickedId = picked?.id; }
    else if (question.mode === "read") { const accepted = (question.ans ?? []).map(v=>v.toLowerCase().replace(/[\s'\-]/g,"")); ok = accepted.includes(answer.toLowerCase().replace(/[\s'\-]/g,"")); }
    else if (question.mode === "build") { ok = built.join("") === (question.it?.syl ?? []).join(""); }
    engine.gradeQuestion(question,ok,pickedId);
    setCount(v=>v+1); if(ok)setCorrectCount(v=>v+1);
    setFeedback((ok ? "¡Correcto! " : "No exactamente. ") + engine.explainQuestion(question,pickedId));
    if (mode === "survival" && !ok) setDone(true);
  };
  useEffect(()=>{ if(done && count>0 && !summary.length) { const result=engine.finishSession({mode,n:count,ok:correctCount}); setSummary(result.msgs); } },[done]);
  if(done) return <section className="mx-auto max-w-xl rounded-xl border border-[#30415F] bg-[#17243C] p-6 text-center"><h1 className="text-2xl font-bold text-[#F4E3C4]">Sesión terminada</h1><p className="mt-3 text-[#D7E0EF]">{correctCount} de {count} respuestas correctas</p>{summary.map(m=><p key={m} className="mt-2 text-sm text-[#EDA9C1]">{m}</p>)}<button onClick={onExit} className="mt-6 rounded-md bg-[#EDA9C1] px-5 py-2 font-semibold text-[#172039]">Volver al inicio</button></section>;
  return <section className="mx-auto max-w-2xl space-y-4">
    <header className="flex items-center justify-between"><div><p className="text-xs text-[#AEB8D0]">{mode==="exam"?"Examen":mode==="survival"?"Supervivencia":mode==="review"?"Repaso":"Entrenamiento"}</p><h1 className="text-xl font-bold text-[#F4E3C4]">Práctica japonesa</h1></div><button onClick={finish} className="rounded-md border border-[#405272] px-3 py-2 text-sm">Terminar</button></header>
    <div className="h-1.5 overflow-hidden rounded-full bg-[#263753]"><div className="h-full bg-[#EDA9C1]" style={{width:`${Math.min(100,count/target*100)}%`}}/></div>
    <article className="rounded-xl border border-[#30415F] bg-[#17243C] p-5"><p className="text-sm text-[#C0CCE0]">{question.sub}</p><div className="my-6 text-center text-4xl font-semibold text-[#F4E3C4]" dangerouslySetInnerHTML={{__html:question.big??question.it?.jp??""}} />
      {question.opts?.length ? <div className="grid grid-cols-2 gap-2">{question.opts.map((o,i)=><button key={i} disabled={Boolean(feedback)} onClick={()=>submit(o)} className="rounded-lg border border-[#405272] bg-[#22334E] p-3 text-sm hover:border-[#EDA9C1] disabled:opacity-60">{o.label}</button>)}</div> : question.mode==="build" ? <div className="space-y-4"><div className="min-h-12 rounded-lg border border-[#405272] p-3 text-center text-xl">{built.join(" ")}</div><div className="flex flex-wrap justify-center gap-2">{(question.shuf??[]).map((s,i)=><button key={i} disabled={built.length>(question.shuf?.length??0)-1||Boolean(feedback)} onClick={()=>setBuilt(v=>[...v,s])} className="rounded-md bg-[#263956] px-3 py-2">{s}</button>)}</div><button disabled={Boolean(feedback)} onClick={()=>submit()} className="rounded-md bg-[#EDA9C1] px-4 py-2 font-semibold text-[#172039]">Comprobar</button></div> : <form onSubmit={e=>{e.preventDefault();submit()}} className="flex gap-2"><input value={answer} onChange={e=>setAnswer(e.target.value)} disabled={Boolean(feedback)} className="min-w-0 flex-1 rounded-md border border-[#405272] bg-[#101B31] px-3 py-2" placeholder="Escribí tu respuesta"/><button className="rounded-md bg-[#EDA9C1] px-4 py-2 font-semibold text-[#172039]">Comprobar</button></form>}
      {feedback && <div className="mt-5 rounded-lg border border-[#405272] bg-[#22334E] p-3 text-sm leading-6">{feedback}<button onClick={()=>{if(count>=target||mode==="survival"&&done){finish();return;}next();}} className="mt-3 block rounded-md bg-[#EDA9C1] px-4 py-2 font-semibold text-[#172039]">Continuar</button></div>}
    </article><p className="text-center text-xs text-[#AEB8D0]">{count}/{target} · {correctCount} correctas</p>
  </section>;
}

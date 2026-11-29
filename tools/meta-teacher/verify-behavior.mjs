#!/usr/bin/env node
/**
 * MetaSensei 0.4 — deterministic behavioral verification.
 * Executes an isolated copy of engine.js against synthetic data and a sandboxed
 * extraction of the Memory handler. Never loads the production store or UI.
 */
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, dirname, relative, isAbsolute } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import vm from 'node:vm';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ENGINE_PATH = resolve(ROOT, 'js/engine.js');
const UI_PATH = resolve(ROOT, 'js/ui.js');
const section = (source, start, end) => {
  const a = source.indexOf(start);
  if (a < 0) return '';
  const b = source.indexOf(end, a + start.length);
  return source.slice(a, b < 0 ? source.length : b);
};
const lineAt = (source, pattern) => {
  const match = pattern.exec(source);
  return match ? source.slice(0, match.index).split('\n').length : null;
};
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const syntheticData = "const items = [\n  {id:'あ',kind:'kana',jp:'あ',r:['a']},\n  {id:'い',kind:'kana',jp:'い',r:['i']},\n  {id:'う',kind:'kana',jp:'う',r:['u']},\n  {id:'え',kind:'kana',jp:'え',r:['e']},\n  {id:'お',kind:'kana',jp:'お',r:['o']},\n  {id:'か',kind:'kana',jp:'か',r:['ka']}\n];\nexport const WORLDS = [{id:1,items}];\nexport const IT = Object.fromEntries(items.map(item => [item.id,item]));\nexport const SIM = [['あ','お'],['い','え']];\nexport const TIPS = {};";
const syntheticStore = "const state = {\n  v:2, open:{}, hist:[], xp:0, tot:0, ok:0, streak:0, best:0,\n  items:{}, conf:{}, ach:{}, day:{d:new Date().toLocaleDateString('sv'),correct:0,sessions:0,streak:0,paid:{}},\n  exams:0, bestExam:0, seeded:true\n};\nexport const get = () => state;\nexport const save = () => {};";

function fakeButton(index) {
  const classes = new Set();
  return {
    dataset:{k:String(index)}, textContent:'?',
    classList:{
      add:value=>classes.add(value),
      remove:value=>classes.delete(value),
      contains:value=>classes.has(value),
      replace:(from,to)=>{if(!classes.has(from))return false;classes.delete(from);classes.add(to);return true}
    },
    onclick:null
  };
}

async function main() {
  const engineSource = await readFile(ENGINE_PATH, 'utf8');
  const uiSource = await readFile(UI_PATH, 'utf8');
  const memorySource = section(uiSource, 'function memory(){', '\nfunction end(){');
  assert(memorySource.trimEnd().endsWith('}'), 'No se pudo aislar la función memory() completa.');
  const survivalClaim = /mide cuánto retenés/.test(uiSource);
  const survivalQuickRoute = /S\.mode==='survival'\?'quick'/.test(uiSource);
  const survivalCountdown = /function tick\(\)[\s\S]*?answer\(false,\{\}\)/.test(uiSource);
  const temp = await mkdtemp(resolve(tmpdir(), 'metasensei-0.4-'));
  let revision = null;
  try {
    try { revision = execFileSync('git', ['rev-parse', 'HEAD'], {cwd:ROOT,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); } catch {}
    await writeFile(resolve(temp, 'package.json'), '{"type":"module"}\n', 'utf8');
    await writeFile(resolve(temp, 'data.js'), syntheticData, 'utf8');
    await writeFile(resolve(temp, 'store.js'), syntheticStore, 'utf8');
    await writeFile(resolve(temp, 'engine.js'), engineSource, 'utf8');

    // Import only the isolated engine copy; its data/store dependencies are synthetic.
    const E = await import(pathToFileURL(resolve(temp, 'engine.js')).href + '?run=' + Date.now());
    const state = E.rec('あ') && E; // Ensure the module initialized before the deterministic clock.
    assert(state, 'No se pudo inicializar el motor aislado.');

    const originalNow = Date.now;
    let clock = 1000;
    Date.now = () => clock;
    const results = [];
    try {
      // Prime quick-mode timing, then run the exact Memory handler in a fake DOM.
      E.makeQ('quick', 1);
      clock = 4500;
      E.grade([E.allK().find(item => item.id === 'あ')], true);
      const previousItemTime = E.rec('あ').t || 0;

      const buttons = Array.from({length:12}, (_,i)=>fakeButton(i));
      const mm = {textContent:''};
      const app = {innerHTML:''};
      const S = {mode:'memory',w:1,n:0,max:6,ok:0,xp:0,lives:3,done:false,mist:0};
      let gradeCalls = 0;
      let pickIndex = 0;
      const sandboxEngine = {
        poolFor:(w,kind)=>E.poolFor(w,kind),
        allK:()=>E.allK(),
        pick:items=>items[pickIndex++ % items.length],
        shuffle:items=>items,
        grade:(...args)=>{gradeCalls++;return E.grade(...args)}
      };
      const sandbox = {
        E:sandboxEngine, S, app,
        document:{querySelectorAll:selector=>selector==='.mc'?buttons:[]},
        $:selector=>selector==='#mm'?mm:null,
        setTimeout:fn=>{fn();return 1;},
        end:()=>{throw new Error('El test no debe completar seis pares.');}
      };
      vm.runInNewContext(memorySource + '\nmemory();', sandbox, {timeout:1000});

      // Wrong pair: kana 1 with romaji 2. The current implementation only increments S.mist.
      buttons[0].onclick();
      buttons[3].onclick();
      const wrongPairGradeCalls = gradeCalls;
      const wrongPairMistakes = S.mist;
      assert(wrongPairMistakes === 1, 'Memory no incrementó el contador local ante un par incorrecto.');
      assert(wrongPairGradeCalls === 0, 'El par incorrecto sí llegó a E.grade; BPA-001 ya no coincide con este código.');
      results.push({
        id:'NQ-BPA-001',
        status:'reproduced',
        observation:'Un emparejamiento incorrecto incrementó S.mist pero no invocó E.grade.',
        evidence:{wrongPairMistakes,gradeCalls:wrongPairGradeCalls},
        sourceLine:lineAt(uiSource,/S\.mist\+\+/)
      });

      // Correct pair: the real engine grade return is discarded by Memory's fixed +10.
      clock = 7000;
      const xpBeforeMemory = E.rec('い') && (await import(pathToFileURL(resolve(temp, 'store.js')).href)).get().xp;
      buttons[0].onclick();
      buttons[1].onclick();
      const xpAfterMemory = (await import(pathToFileURL(resolve(temp, 'store.js')).href)).get().xp;
      const persistedXpDelta = xpAfterMemory - xpBeforeMemory;
      const sessionXpDelta = S.xp;
      assert(gradeCalls === 1, 'El emparejamiento correcto no invocó E.grade exactamente una vez.');
      assert(persistedXpDelta !== sessionXpDelta, 'XP persistido y XP local coincidieron; BPA-003 no se reprodujo.');
      results.push({
        id:'NQ-BPA-003',
        status:'reproduced',
        observation:'Memory descartó el retorno de E.grade y sumó 10 al contador local.',
        evidence:{persistedXpDelta,sessionXpDelta},
        sourceLine:lineAt(uiSource,/E\.grade\(\[c1\.i\],true\);S\.xp\+=10/)
      });

      // The Memory grade above inherited the quick timer started at t=1000.
      const memoryItemTime = E.rec('あ').t || 0;
      assert(previousItemTime === 3500, 'La referencia de tiempo Quick no quedó como se esperaba.');
      assert(memoryItemTime === 4250, 'La medición heredada no coincide con el intervalo determinista esperado.');
      results.push({
        id:'NQ-BPA-002',
        status:'reproduced',
        observation:'El grade de Memory utilizó curMode/t0 del Quick anterior y registró tiempo en el ítem previo.',
        evidence:{quickStartedAt:1000,quickGradedAt:4500,memoryGradedAt:4500,recordedItemTime:memoryItemTime,rawElapsedMs:6000},
        sourceLine:lineAt(engineSource,/Date\.now\(\)-t0/)
      });
    } finally {
      Date.now = originalNow;
    }

    assert(survivalClaim && survivalQuickRoute && survivalCountdown,
      'La ruta o la descripción de Survival cambió; revisar BPA-004 manualmente.');
    results.push({
      id:'NQ-BPA-004',
      status:'source-confirmed-not-dynamically-measured',
      observation:'Survival usa preguntas Quick con cuenta regresiva; esta prueba no mide retención diferida.',
      evidence:{
        claimPresent:survivalClaim,
        routesToQuick:survivalQuickRoute,
        countdownCallsWrongAnswer:survivalCountdown,
        claimLine:lineAt(uiSource,/mide cuánto retenés/)
      }
    });

    const report = {
      schema:'nq-metasensei.deterministic-behavioral-verification.v0.4',
      generatedAt:new Date().toISOString(),
      repository:{name:'Krvzzer/quest',revision},
      scope:{
        mode:'isolated-deterministic-verification',
        inspectedFiles:['js/engine.js','js/ui.js'],
        syntheticLearnerState:true,
        learnerProgressRead:false,
        productionStoreLoaded:false,
        productionUiLoaded:false,
        isolatedEngineSourceExecuted:true,
        extractedMemoryHandlerExecutedInSandbox:true,
        networkRequestsMade:false,
        supabaseContacted:false,
        aiProviderCalled:false,
        applicationFilesModified:false
      },
      environment:{clock:'Date.now overridden during tests and restored in finally',data:'six synthetic hiragana kana',persistence:'in-memory stub only'},
      results,
      summary:{
        reproduced:results.filter(item=>item.status==='reproduced').length,
        sourceConfirmedOnly:results.filter(item=>item.status==='source-confirmed-not-dynamically-measured').length,
        failed:0
      },
      limitations:[
        'The engine source is executed from a temporary directory with synthetic data and an in-memory store; the production store and UI module are never imported.',
        'The Memory handler is extracted from ui.js and executed with a minimal fake DOM, not in a real browser.',
        'The harness verifies the current source paths only; it does not establish learning outcomes or prove that a behavior harms learners.',
        'BPA-004 remains a construct-validity observation; durable retention requires a delayed assessment design and learner study.',
        'A successful reproduction is evidence for review, not authorization to modify application code.'
      ]
    };

    const outIndex = process.argv.indexOf('--out');
    if (outIndex !== -1) {
      const outputPath = resolve(ROOT, process.argv[outIndex + 1] || '');
      const outputRelative = relative(ROOT, outputPath);
      if (!outputRelative || outputRelative.startsWith('..') || isAbsolute(outputRelative))
        throw new Error('--out debe apuntar a un archivo dentro del repositorio.');
      const {mkdir} = await import('node:fs/promises');
      await mkdir(dirname(outputPath), {recursive:true});
      await writeFile(outputPath, JSON.stringify(report,null,2)+'\n','utf8');
      process.stdout.write('MetaSensei 0.4 guardado en ' + outputPath + '\n');
    } else {
      process.stdout.write(JSON.stringify(report,null,2)+'\n');
    }
  } finally {
    await rm(temp,{recursive:true,force:true});
  }
}

main().catch(error=>{
  process.stderr.write('[MetaSensei 0.4] ' + error.message + '\n');
  process.exitCode=1;
});

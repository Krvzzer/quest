#!/usr/bin/env node
/**
 * NQ Meta-Teacher — read-only repository intelligence (MVP 0.2).
 *
 * Maps local module dependencies and traces statically visible application
 * callsites. It does not execute application modules or read learner state.
 *
 * Usage:
 *   node tools/meta-teacher/analyze.mjs
 *   node tools/meta-teacher/analyze.mjs --out reports/meta-teacher-repository-intelligence.json
 */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative, isAbsolute, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TARGETS = [
  'index.html', 'js/main.js', 'js/data.js', 'js/engine.js', 'js/store.js',
  'js/ui.js', 'js/radio.js', 'js/sync.js', 'js/supabase-config.js', 'sw.js'
];
const sha256 = value => createHash('sha256').update(value).digest('hex');
const lineOf = (source, index) => source.slice(0, index).split('\n').length;
const unique = values => [...new Set(values)];

function importsOf(source) {
  const found = [];
  const patterns = [
    /^\s*import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"]/gm,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/gm
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) {
      found.push({ specifier: match[1], line: lineOf(source, match.index), dynamic: pattern.source.startsWith('\\bimport') });
    }
  }
  return found;
}

function exportsOf(source) {
  return unique([...source.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([\w$]+)/gm)]
    .map(match => match[1]));
}

function declarationsOf(source) {
  const out = [];
  const patterns = [
    /^(?:export\s+)?(?:async\s+)?function\s+([\w$]+)\s*\(/gm,
    /^(?:export\s+)?const\s+([\w$]+)\s*=\s*(?:async\s*)?(?:\([^\n]*\)|[\w$]+)\s*=>/gm
  ];
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) out.push({ name: match[1], line: lineOf(source, match.index) });
  }
  return out.sort((a, b) => a.line - b.line);
}

function resolveLocal(from, specifier) {
  if (!specifier.startsWith('.')) return null;
  return posix.normalize(posix.join(posix.dirname(from), specifier));
}

function callsites(source, expression, label) {
  const out = [];
  const re = new RegExp(expression, 'g');
  for (const match of source.matchAll(re)) out.push({ symbol: label, line: lineOf(source, match.index) });
  return out;
}

async function main() {
  const sources = {};
  for (const path of TARGETS) {
    try { sources[path] = await readFile(resolve(ROOT, path), 'utf8'); }
    catch { sources[path] = null; }
  }
  for (const essential of ['js/main.js', 'js/engine.js', 'js/store.js', 'js/ui.js']) {
    if (!sources[essential]) throw new Error('Falta un archivo esencial: ' + essential);
  }

  let revision = null;
  try {
    revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {}

  const modules = {};
  const edges = [];
  const unresolved = [];
  for (const [path, source] of Object.entries(sources)) {
    if (source === null) continue;
    const imports = importsOf(source);
    modules[path] = {
      sha256: sha256(source),
      bytes: Buffer.byteLength(source),
      imports,
      exports: exportsOf(source),
      declarations: declarationsOf(source)
    };
    for (const item of imports) {
      const target = resolveLocal(path, item.specifier);
      if (target) {
        const exists = Object.prototype.hasOwnProperty.call(sources, target) && sources[target] !== null;
        edges.push({ from: path, to: target, line: item.line, dynamic: item.dynamic, status: exists ? 'resolved' : 'not-in-inventory-or-missing' });
        if (!exists) unresolved.push({ from: path, specifier: item.specifier, resolvedPath: target, line: item.line });
      } else {
        edges.push({ from: path, to: item.specifier, line: item.line, dynamic: item.dynamic, status: 'external' });
      }
    }
  }

  const ui = sources['js/ui.js'];
  const engine = sources['js/engine.js'];
  const store = sources['js/store.js'];
  const main = sources['js/main.js'];
  const sync = sources['js/sync.js'];
  const radio = sources['js/radio.js'];

  const uiEngineCalls = [
    'makeQ', 'grade', 'endSession', 'explain', 'poolFor', 'pick',
    'rnd', 'norm', 'unlocked', 'frac', 'rec', 'due', 'advice'
  ].flatMap(name => callsites(ui, '\\bE\\.' + name + '\\s*\\(', 'E.' + name))
    .sort((a, b) => a.line - b.line);

  const engineStoreCalls = [
    ...callsites(engine, '\\bget\\s*\\(', 'get'),
    ...callsites(engine, '\\bsave\\s*\\(', 'save')
  ].sort((a, b) => a.line - b.line);

  const storeSyncCalls = [
    ...['exportData', 'importMerge', 'setAfterSave', 'get'].flatMap(name =>
      callsites(sync, '\\b' + name + '\\s*\\(', name))
  ].sort((a, b) => a.line - b.line);

  const startupCalls = [
    ...['load', 'seed', 'initUI', 'map', 'initRadio'].flatMap(name =>
      callsites(main, '\\b' + name + '\\s*\\(', name)),
    ...callsites(main, '\\bSync\\.init\\s*\\(', 'Sync.init'),
    ...callsites(main, '\\bnavigator\\.serviceWorker\\.register\\s*\\(', 'serviceWorker.register')
  ].sort((a, b) => a.line - b.line);

  const dispatchBlock = /\(\{\s*([\s\S]*?)\}\[a\]\|\|/.exec(ui)?.[1] || '';\n  const uiActions = unique([...dispatchBlock.matchAll(/^\s*([A-Za-z_$][\w$]*):/gm)]\n    .map(match => match[1]));\n\n  const modeUsage = {
    generatedByEngine: ['mix', 'quick', 'read', 'combat', 'build'],
    referencedInUi: unique([...ui.matchAll(/(?:mode\s*===\s*|\[['"])(mix|quick|read|combat|build|survival|memory|exam)(?:['"]\])?/g)].map(match => match[1])),
    note: 'La presencia de un nombre no demuestra por sí sola que todo el modo sea ejecutable en todos los mundos.'
  };

  const report = {
    schema: 'nq-meta-teacher.repository-intelligence.v2',
    generatedAt: new Date().toISOString(),
    repository: { name: 'Krvzzer/quest', revision },
    scope: {
      mode: 'read-only-static-analysis',
      learnerProgressRead: false,
      applicationFilesModified: false,
      applicationModulesExecuted: false,
      aiProviderCalled: false,
      supabaseContacted: false,
      secretValuesIncluded: false
    },
    coverage: {
      expectedFiles: TARGETS,
      inspectedFiles: Object.keys(modules),
      missingFiles: TARGETS.filter(path => sources[path] === null),
      localDependencyEdges: edges.filter(edge => edge.status !== 'external'),
      unresolvedLocalImports: unresolved,
      externalImports: edges.filter(edge => edge.status === 'external')
    },
    dependencyGraph: edges,
    startup: {
      entry: 'js/main.js',
      observedCalls: startupCalls,
      interpretation: 'Callsites are static observations; runtime order can also depend on awaited operations, events, and browser lifecycle.'
    },
    learningTrace: {
      uiToEngine: uiEngineCalls,
      engineToStore: engineStoreCalls,
      storeSyncBoundary: storeSyncCalls,
      observedFlow: [
        { step: 1, description: 'UI starts a session and requests a question.', evidence: 'js/ui.js', symbols: ['start', 'nextQ', 'E.makeQ'] },
        { step: 2, description: 'Engine selects content and constructs a question object.', evidence: 'js/engine.js', symbols: ['makeQ', 'mk', 'poolFor', 'pick'] },
        { step: 3, description: 'UI evaluates the learner response and calls the grading function.', evidence: 'js/ui.js', symbols: ['answer', 'E.grade'] },
        { step: 4, description: 'Engine updates in-memory progress and schedules persistence through the store.', evidence: 'js/engine.js', symbols: ['grade', 'get', 'save'] },
        { step: 5, description: 'At session end, UI asks the engine to record the session summary.', evidence: 'js/ui.js', symbols: ['end', 'E.endSession'] },
        { step: 6, description: 'Store persists local state; optional sync module exchanges progress with Supabase.', evidence: 'js/store.js and js/sync.js', symbols: ['flush', 'exportData', 'importMerge', 'syncNow'] }
      ],
      confidence: 'medium',
      limitation: 'This is a source-guided trace, not dynamic execution or proof that every UI path reaches every step.'
    },
    ui: { observedActionHandlers: uiActions, exerciseModes: modeUsage },
    modules: Object.fromEntries(Object.entries(modules).map(([path, info]) => [path, {
      sha256: info.sha256,
      bytes: info.bytes,
      imports: info.imports,
      exports: info.exports,
      declarations: info.declarations
    }])),
    limitations: [
      'Analysis uses Node.js built-ins and conservative regular expressions; it is not a JavaScript AST or control-flow analysis.',
      'A resolved import proves a source-level dependency, not successful runtime loading.',
      'Callsites do not prove execution frequency, reachability, or pedagogical effectiveness.',
      'The report does not read localStorage, learner progress, Supabase records, account data, or secret values.',
      'The report does not execute application modules, make network requests, or invoke an AI provider.'
    ]
  };

  const outIndex = process.argv.indexOf('--out');
  if (outIndex !== -1) {
    const outputPath = resolve(ROOT, process.argv[outIndex + 1] || '');
    const outputRelative = relative(ROOT, outputPath);
    if (!outputRelative || outputRelative.startsWith('..') || isAbsolute(outputRelative)) {
      throw new Error('--out debe apuntar a un archivo dentro del repositorio.');
    }
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
    process.stdout.write('Repository Intelligence guardado en ' + outputPath + '\n');
  } else {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  }
}

main().catch(error => {
  process.stderr.write('[NQ Meta-Teacher] ' + error.message + '\n');
  process.exitCode = 1;
});

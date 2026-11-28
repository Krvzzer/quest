#!/usr/bin/env node
/**
 * NQ Meta-Teacher — read-only repository inventory (MVP 0.1).
 *
 * Usage:
 *   node tools/meta-teacher/inventory.mjs
 *   node tools/meta-teacher/inventory.mjs --out reports/meta-teacher-inventory.json
 *
 * Reads source files only. It never reads learner progress, writes application
 * files, calls an AI provider, or changes the learning engine.
 */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const TARGETS = [
  'js/main.js',
  'js/data.js',
  'js/engine.js',
  'js/store.js',
  'js/sync.js',
  'js/ui.js',
  'sw.js',
  'index.html'
];

const sha256 = value => createHash('sha256').update(value).digest('hex');
const lineOf = (source, index) => source.slice(0, index).split('\n').length;
const unique = values => [...new Set(values)];

function importsOf(source) {
  return [...source.matchAll(/^\s*import\s+(?:[\s\S]*?\s+from\s+)?['"]([^'"]+)['"];?/gm)]
    .map(match => match[1]);
}

function exportsOf(source) {
  return unique([...source.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|class)\s+([\w$]+)/gm)]
    .map(match => match[1]));
}

function functionLocations(source, names) {
  return names.map(name => {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = new RegExp('(?:export\\s+)?function\\s+' + escaped + '\\b|(?:export\\s+)?const\\s+' + escaped + '\\s*=').exec(source);
    return { name, line: match ? lineOf(source, match.index) : null };
  });
}

function parseModes(source) {
  const block = /const\\s+MODES\\s*=\\s*\\[([\\s\\S]*?)\\];/.exec(source)?.[1] || '';
  const modes = [...block.matchAll(/\\[\\s*'([^']+)'\\s*,\\s*'([^']+)'\\s*,\\s*'([^']+)'\\s*\\]/g)]
    .map(match => ({ id: match[1], label: match[2], description: match[3] }));
  if (/\\['exam',\\s*'Examen final'\\]/.test(source)) {
    modes.push({ id: 'exam', label: 'Examen final', description: 'Evaluación final' });
  }
  return modes;
}

async function main() {
  const contents = {};
  for (const path of TARGETS) {
    try {
      contents[path] = await readFile(resolve(ROOT, path), 'utf8');
    } catch {
      contents[path] = null;
    }
  }

  if (!contents['js/data.js'] || !contents['js/engine.js'] || !contents['js/ui.js']) {
    throw new Error('No se encontraron los archivos esenciales js/data.js, js/engine.js o js/ui.js.');
  }

  // data.js is self-contained: importing its exact source as a data URL lets
  // the inventory count the real exported curriculum instead of guessing.
  const dataUrl = 'data:text/javascript;base64,' + Buffer.from(contents['js/data.js']).toString('base64');
  const curriculum = await import(dataUrl);
  const worlds = curriculum.WORLDS.map(world => {
    const kindCounts = {};
    for (const item of world.items) kindCounts[item.kind || 'unspecified'] = (kindCounts[item.kind || 'unspecified'] || 0) + 1;
    return {
      id: world.id,
      name: world.n,
      description: world.d,
      itemCount: world.items.length,
      kindCounts
    };
  });

  const engine = contents['js/engine.js'];
  const ui = contents['js/ui.js'];
  const engineFunctions = ['seed', 'core', 'frac', 'unlocked', 'due', 'unl', 'allK', 'sim', 'topConf', 'pick', 'poolFor', 'makeQ', 'grade', 'endSession', 'explain', 'advice'];
  const engineRules = [
    { id: 'mastery-levels', description: 'Item mastery is represented on a 0–5 scale.', evidence: functionLocations(engine, ['rec', 'frac', 'grade']) },
    { id: 'spaced-review', description: 'Review intervals are configured by mastery level.', evidence: functionLocations(engine, ['INT', 'today', 'grade']) },
    { id: 'confusion-tracking', description: 'Kana confusions are counted as target>chosen pairs and surfaced after repeated occurrences.', evidence: functionLocations(engine, ['topConf', 'grade']) },
    { id: 'weighted-selection', description: 'Exercise selection weights mastery, errors, confusion, review due state, and a small response-time signal.', evidence: functionLocations(engine, ['pick', 'poolFor']) },
    { id: 'session-history', description: 'Session summaries are appended to a bounded local history.', evidence: functionLocations(engine, ['endSession']) }
  ];

  let revision = null;
  try {
    revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch { /* A source archive may not contain .git metadata. */ }

  const files = {};
  for (const [path, source] of Object.entries(contents)) {
    if (source === null) continue;
    files[path] = {
      sha256: sha256(source),
      bytes: Buffer.byteLength(source),
      imports: importsOf(source),
      exports: exportsOf(source)
    };
  }

  const report = {
    schema: 'nq-meta-teacher.repository-inventory.v1',
    generatedAt: new Date().toISOString(),
    repository: { name: 'Krvzzer/quest', revision },
    scope: {
      mode: 'read-only',
      learnerProgressRead: false,
      applicationFilesModified: false,
      aiProviderCalled: false
    },
    curriculum: {
      worldCount: worlds.length,
      itemCount: worlds.reduce((sum, world) => sum + world.itemCount, 0),
      uniqueItemIds: Object.keys(curriculum.IT).length,
      worlds
    },
    exerciseModes: parseModes(ui),
    engine: {
      exportedSymbols: exportsOf(engine),
      relevantFunctions: functionLocations(engine, engineFunctions),
      observedRules: engineRules
    },
    modules: files,
    limitations: [
      'This inventory describes repository structure and declared logic; it does not prove pedagogical effectiveness.',
      'The script does not inspect learner progress or personal data.',
      'Static source analysis cannot establish whether a learner can produce spontaneous Japanese.',
      'Pedagogical findings require independent linguistic and learning-science evidence.'
    ]
  };

  const outIndex = process.argv.indexOf('--out');
  if (outIndex !== -1) {
    const outputPath = resolve(ROOT, process.argv[outIndex + 1] || '');
    const outputRelative = relative(ROOT, outputPath);\n    if (!outputRelative || outputRelative.startsWith('..') || isAbsolute(outputRelative)) {
      throw new Error('--out debe apuntar a un archivo dentro del repositorio.');
    }
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
    process.stdout.write('Inventario guardado en ' + outputPath + '\n');
  } else {
    process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  }
}

main().catch(error => {
  process.stderr.write('[NQ Meta-Teacher] ' + error.message + '\n');
  process.exitCode = 1;
});

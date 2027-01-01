// These are the existing Nippon Quest domain modules. React consumes them through this adapter.
// @ts-ignore -- shared JavaScript engine, intentionally not rewritten in TypeScript
import * as Engine from "../../../js/engine.js";
// @ts-ignore -- shared JavaScript curriculum data
import { WORLDS } from "../../../js/data.js";
// @ts-ignore -- shared local persistence
import { load, get } from "../../../js/store.js";
import { LIBRARY_REGISTER_ENTRIES, type JapaneseRegister } from "../data/library-registers";

export interface LearningWorldProgress {
  id: string; index: string; title: string; description: string;
  completionPercent: number; artworkUrl: string; artworkWidth: number; artworkHeight: number; locked: boolean;
}
export interface DailyGoalProgress { id: string; label: string; current: number; target: number; }
export interface RecentActivity { id: string; title: string; detail: string; meta: string; symbol: string; }
export interface LibraryEntry {
  id: string;
  world: string;
  japanese: string;
  reading: string;
  romaji?: string;
  meaning: string;
  kind: string;
  note: string;
  casual?: { japanese: string; reading: string; meaning?: string };
  polite?: { japanese: string; reading: string; meaning?: string };
  recommendedRegister?: JapaneseRegister;
  registerNote?: string;
}
export interface DashboardSnapshot {
  rankLabel: string; experiencePoints: number; nextRankProgress: number; currentStreak: number; dailyStreak: number; bestDailyStreak: number;
  recommendation: { prompt: string; actionLabel: string; reviewCount: number };
  worlds: LearningWorldProgress[]; dailyGoals: DailyGoalProgress[]; recentActivity: RecentActivity[]; libraryEntries: LibraryEntry[];
  totalAnswers: number; correctAnswers: number; bestStreak: number; completedSessions: number;
}
export interface EngineQuestion {
  mode: string; it: any; its?: any[]; big?: string; sub?: string;
  opts?: { label: string; id?: string; ok: boolean }[]; ans?: string[]; shuf?: string[];
}
export interface NipponQuestEngineAdapter {
  getDashboardSnapshot(): Promise<DashboardSnapshot>;
  getDashboardSnapshotSync(): DashboardSnapshot;
  startTraining(world?: number, mode?: "mix" | "quick" | "read" | "build" | "combat"): void;
  startPractice(mode: "exam" | "survival" | "review"): void;
  makeQuestion(mode: string, world?: number | "all"): EngineQuestion;
  makeReviewQuestion(): EngineQuestion | null;
  gradeQuestion(question: EngineQuestion, correct: boolean, pickedId?: string): number;
  explainQuestion(question: EngineQuestion, pickedId?: string): string;
  finishSession(session: { mode: string; n: number; ok: number }): { msgs: string[]; pct: number | null };
}

let initialized = false;
function initialize() {
  if (initialized || typeof window === "undefined") return;
  load();
  Engine.seed();
  initialized = true;
}
const modeLabel: Record<string, string> = { mix: "Entrenamiento", quick: "Rápido", read: "Lectura", build: "Construcción", combat: "Combate", exam: "Examen", survival: "Supervivencia", review: "Repaso" };

function toHiragana(value: string): string {
  return Array.from(value, character => {
    const codePoint = character.codePointAt(0) ?? 0;
    return codePoint >= 0x30a1 && codePoint <= 0x30f6
      ? String.fromCodePoint(codePoint - 0x60)
      : character;
  }).join("");
}

export function getSnapshot(): DashboardSnapshot {
  initialize();
  const state = get();
  const daily = Engine.day();
  const dueCount = Engine.due().length;
  return {
    rankLabel: `だんい ${Engine.level(state.xp)}`,
    experiencePoints: state.xp,
    nextRankProgress: Math.max(0, Math.min(100, Math.round(Engine.xpIn(state.xp) * 100))),
    currentStreak: state.streak,
    dailyStreak: state.lastActiveDay !== null && state.lastActiveDay >= Engine.today() - 1 ? state.dailyStreak ?? 0 : 0,
    bestDailyStreak: state.bestDailyStreak ?? 0,
    recommendation: { prompt: Engine.advice(), actionLabel: "Entrenar", reviewCount: dueCount },
    worlds: WORLDS.map((world: any) => ({
      id: String(world.id), index: String(world.id).padStart(2, "0"), title: world.n, description: world.d,
      completionPercent: Math.round(Engine.frac(world) * 100), artworkUrl: "", artworkWidth: 0, artworkHeight: 0,
      locked: !Engine.unlocked(world),
    })),
    dailyGoals: Engine.MISSIONS.map((mission: any) => ({
      id: mission.k, label: mission.t, current: Math.min(daily[mission.k] ?? 0, mission.n), target: mission.n,
    })),
    totalAnswers: state.tot ?? 0,
    correctAnswers: state.ok ?? 0,
    bestStreak: state.best ?? 0,
    completedSessions: (state.hist ?? []).length,
    libraryEntries: WORLDS.flatMap((world: any) => world.items.map((item: any) => {
      const registerEntry = LIBRARY_REGISTER_ENTRIES[item.id];
      return {
        id: item.id,
        world: world.n,
        japanese: registerEntry?.japanese ?? item.jp,
        reading: registerEntry?.reading ?? (item.kind === "kana" ? item.r?.[0] ?? "" : toHiragana(item.jp)),
        romaji: item.r?.[0] ?? "",
        meaning: item.es ?? item.note ?? "",
        kind: item.kind,
        note: item.note ?? "",
        casual: registerEntry?.casual,
        polite: registerEntry?.polite,
        recommendedRegister: registerEntry?.recommendedRegister,
        registerNote: registerEntry?.registerNote,
      };
    })),
    recentActivity: (state.hist ?? []).slice(-3).reverse().map((item: any, index: number) => ({
      id: `${item.d}-${item.m}-${index}`,
      title: modeLabel[item.m] ?? "Práctica completada",
      detail: `${item.ok} de ${item.n} respuestas correctas`,
      meta: `+ sesión registrada`,
      symbol: "文",
    })),
  };
}

export function createNipponQuestAdapter(): NipponQuestEngineAdapter {
  initialize();
  return {
    getDashboardSnapshot: async () => getSnapshot(),
    getDashboardSnapshotSync: () => getSnapshot(),
    startTraining: (world, mode = "mix") => { Engine.beginSession(); window.dispatchEvent(new CustomEvent("nq:start-session", { detail: { mode, world: world ?? "all" } })); },
    startPractice: (mode) => { Engine.beginSession(); if (mode === "review") Engine.beginReviewSession(); window.dispatchEvent(new CustomEvent("nq:start-session", { detail: { mode } })); },
    makeQuestion: (mode, world = "all") => Engine.makeQ(mode, world),
    makeReviewQuestion: () => Engine.makeReviewQ(),
    gradeQuestion: (question, correct, pickedId) => {
      const conf = !correct && pickedId && question.it?.id ? `${question.it.id}>${pickedId}` : null;
      return Engine.grade(question.its?.length ? question.its : [question.it], correct, conf);
    },
    explainQuestion: (question, pickedId) => Engine.explain(question, pickedId),
    finishSession: (session) => Engine.endSession(session),
  };
}

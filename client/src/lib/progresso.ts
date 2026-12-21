import { MODULES } from "@shared/schema";
import { getQuestion, TIMEOUT, type Round, type RoundSize } from "./quiz";

export interface Prefs {
  roundSize: RoundSize;
  timer: boolean;
}

export interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export const DEFAULT_PREFS: Prefs = { roundSize: 10, timer: false };

const ROUND_KEY = "aeroquiz-rodada";
const PREFS_KEY = "aeroquiz-prefs";
const LEGACY_KEY = "quiz-progress";
const ROUND_TTL = 7 * 24 * 60 * 60 * 1000;
const SIZES: readonly RoundSize[] = [10, 20, "todas"];

function parse(raw: string | null): unknown {
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function isRound(value: unknown): value is Round {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  if (!MODULES.includes(r.module as Round["module"])) return false;
  if (!Array.isArray(r.questionIds) || !Array.isArray(r.answers)) return false;
  if (r.questionIds.length === 0 || r.answers.length !== r.questionIds.length) return false;
  if (!r.questionIds.every((id) => typeof id === "string" && getQuestion(id) !== undefined)) return false;
  if (!r.answers.every((a) => a === null || (Number.isInteger(a) && a >= TIMEOUT && a <= 3))) return false;
  return Number.isInteger(r.current) && (r.current as number) >= 0 && (r.current as number) <= r.questionIds.length;
}

export function loadRound(store: KV = localStorage, now: number = Date.now()): Round | null {
  store.removeItem(LEGACY_KEY);
  const saved = parse(store.getItem(ROUND_KEY)) as { round?: unknown; savedAt?: unknown } | null;
  const valid =
    saved !== null &&
    typeof saved.savedAt === "number" &&
    now - saved.savedAt <= ROUND_TTL &&
    isRound(saved.round);
  if (!valid) {
    store.removeItem(ROUND_KEY);
    return null;
  }
  return saved.round as Round;
}

export function saveRound(round: Round, store: KV = localStorage, now: number = Date.now()): void {
  store.setItem(ROUND_KEY, JSON.stringify({ round, savedAt: now }));
}

export function clearRound(store: KV = localStorage): void {
  store.removeItem(ROUND_KEY);
}

export function loadPrefs(store: KV = localStorage): Prefs {
  const saved = parse(store.getItem(PREFS_KEY)) as Partial<Prefs> | null;
  if (saved === null || !SIZES.includes(saved.roundSize as RoundSize) || typeof saved.timer !== "boolean") {
    return DEFAULT_PREFS;
  }
  return { roundSize: saved.roundSize as RoundSize, timer: saved.timer };
}

export function savePrefs(prefs: Prefs, store: KV = localStorage): void {
  store.setItem(PREFS_KEY, JSON.stringify(prefs));
}

import { describe, expect, it } from "vitest";
import {
  DEFAULT_PREFS,
  clearRound,
  loadPrefs,
  loadRound,
  savePrefs,
  saveRound,
  type KV,
} from "./progresso";
import type { Round } from "./quiz";

function memory(initial: Record<string, string> = {}): KV & { data: Map<string, string> } {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2026, 11, 21, 12);

const round: Round = {
  module: "ess",
  questionIds: ["ess-1", "ess-2", "ess-3", "ess-4"],
  answers: [1, -1, null, null],
  current: 2,
};

describe("preferencias", () => {
  it("sem nada salvo usa 10 questoes e cronometro desligado", () => {
    expect(loadPrefs(memory())).toEqual({ roundSize: 10, timer: false });
    expect(DEFAULT_PREFS).toEqual({ roundSize: 10, timer: false });
  });

  it("devolve o que foi salvo", () => {
    const store = memory();
    savePrefs({ roundSize: "todas", timer: true }, store);
    expect(loadPrefs(store)).toEqual({ roundSize: "todas", timer: true });
  });

  it("JSON quebrado ou valor fora da lista volta ao padrao", () => {
    expect(loadPrefs(memory({ "aeroquiz-prefs": "{nao" }))).toEqual(DEFAULT_PREFS);
    expect(
      loadPrefs(memory({ "aeroquiz-prefs": JSON.stringify({ roundSize: 15, timer: true }) })),
    ).toEqual(DEFAULT_PREFS);
  });
});

describe("rodada salva", () => {
  it("devolve a rodada igual, mantendo tempo esgotado diferente de nao respondida", () => {
    const store = memory();
    saveRound(round, store, NOW);
    expect(loadRound(store, NOW + DAY)).toEqual(round);
  });

  it("vale 7 dias e depois some", () => {
    const store = memory();
    saveRound(round, store, NOW);
    expect(loadRound(store, NOW + 7 * DAY - 1)).toEqual(round);
    expect(loadRound(store, NOW + 7 * DAY + 1)).toBeNull();
    expect(store.data.has("aeroquiz-rodada")).toBe(false);
  });

  it("JSON quebrado devolve null", () => {
    expect(loadRound(memory({ "aeroquiz-rodada": "{nao" }), NOW)).toBeNull();
  });

  it("id que nao existe mais invalida a rodada", () => {
    const store = memory();
    saveRound({ ...round, questionIds: ["ess-1", "ess-9999", "ess-3", "ess-4"] }, store, NOW);
    expect(loadRound(store, NOW)).toBeNull();
  });

  it("forma invalida devolve null", () => {
    const store = memory({
      "aeroquiz-rodada": JSON.stringify({ round: { ...round, answers: [1] }, savedAt: NOW }),
    });
    expect(loadRound(store, NOW)).toBeNull();
  });

  it("progresso da versao com servidor e descartado e apagado", () => {
    const store = memory({
      "quiz-progress": JSON.stringify({
        module: "ess",
        sessionId: "abc",
        currentQuestionIndex: 3,
        correctAnswers: 2,
        questions: [],
        timestamp: NOW,
      }),
    });
    expect(loadRound(store, NOW)).toBeNull();
    expect(store.data.has("quiz-progress")).toBe(false);
  });

  it("clearRound apaga a rodada", () => {
    const store = memory();
    saveRound(round, store, NOW);
    clearRound(store);
    expect(loadRound(store, NOW)).toBeNull();
  });
});

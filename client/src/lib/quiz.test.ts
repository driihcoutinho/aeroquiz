import { describe, expect, it } from "vitest";
import {
  TIMEOUT,
  answer,
  buildRound,
  getQuestion,
  isFinished,
  next,
  questionsFor,
  summarize,
  type Round,
} from "./quiz";

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrongOption(id: string) {
  const q = getQuestion(id)!;
  return (q.correctAnswer + 1) % q.options.length;
}

describe("questionsFor", () => {
  it("devolve o total oficial de cada modulo", () => {
    expect(questionsFor("ess")).toHaveLength(391);
    expect(questionsFor("rpa")).toHaveLength(329);
    expect(questionsFor("pss")).toHaveLength(300);
    expect(questionsFor("cga")).toHaveLength(250);
    expect(questionsFor("misto")).toHaveLength(1270);
  });

  it("usa id estavel modulo-numero", () => {
    for (const q of questionsFor("misto")) {
      expect(q.id).toMatch(/^(ess|rpa|pss|cga)-\d+$/);
    }
    expect(getQuestion("ess-1")?.question).toContain("tempo hábil");
  });
});

describe("buildRound", () => {
  it("monta 10 questoes distintas do modulo, sem resposta", () => {
    const round = buildRound("ess", 10, seeded(1));
    expect(round.module).toBe("ess");
    expect(round.questionIds).toHaveLength(10);
    expect(new Set(round.questionIds).size).toBe(10);
    expect(round.questionIds.every((id) => id.startsWith("ess-"))).toBe(true);
    expect(round.current).toBe(0);
    expect(round.answers).toEqual(Array(10).fill(null));
  });

  it("todas devolve o modulo inteiro", () => {
    expect(buildRound("cga", "todas").questionIds).toHaveLength(250);
  });

  it("mesma semente da a mesma ordem e sementes diferentes dao ordens diferentes", () => {
    const a = buildRound("misto", 20, seeded(7)).questionIds;
    const b = buildRound("misto", 20, seeded(7)).questionIds;
    const c = buildRound("misto", 20, seeded(8)).questionIds;
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });
});

describe("answer", () => {
  it("grava a alternativa na posicao atual", () => {
    const round = answer(buildRound("ess", 10, seeded(1)), 2);
    expect(round.answers[0]).toBe(2);
  });

  it("resposta vale uma vez so", () => {
    const first = answer(buildRound("ess", 10, seeded(1)), 2);
    const second = answer(first, 3);
    expect(second.answers[0]).toBe(2);
    expect(second).toBe(first);
  });

  it("tempo esgotado grava -1", () => {
    const round = answer(buildRound("ess", 10, seeded(1)), TIMEOUT);
    expect(round.answers[0]).toBe(-1);
  });

  it("nao muta a rodada recebida", () => {
    const original = buildRound("ess", 10, seeded(1));
    answer(original, 1);
    expect(original.answers[0]).toBeNull();
  });
});

describe("summarize e isFinished", () => {
  function play(): Round {
    let round = buildRound("pss", 5, seeded(3));
    const ids = round.questionIds;
    const picks = [
      getQuestion(ids[0])!.correctAnswer,
      getQuestion(ids[1])!.correctAnswer,
      getQuestion(ids[2])!.correctAnswer,
      wrongOption(ids[3]),
      TIMEOUT,
    ];
    for (const p of picks) {
      round = next(answer(round, p));
    }
    return round;
  }

  it("conta acertos e lista erros com o que foi marcado", () => {
    const summary = summarize(play());
    expect(summary.total).toBe(5);
    expect(summary.correct).toBe(3);
    expect(summary.wrong).toHaveLength(2);
    expect(summary.wrong[1].selected).toBe(-1);
    expect(summary.wrong[0].question.id).toBe(play().questionIds[3]);
  });

  it("so termina depois de avancar da ultima respondida", () => {
    let round = buildRound("pss", 2, seeded(3));
    round = next(answer(round, 0));
    expect(isFinished(round)).toBe(false);
    round = answer(round, 0);
    expect(isFinished(round)).toBe(false);
    round = next(round);
    expect(isFinished(round)).toBe(true);
  });

  it("nao avanca sem resposta na posicao atual", () => {
    const round = buildRound("pss", 2, seeded(3));
    expect(next(round).current).toBe(0);
  });
});

import type { QuizModule } from "@shared/schema";
import { questionsByModule } from "@shared/data/questions";

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
  module: QuizModule;
}

export type RoundSize = 10 | 20 | "todas";
export const TIMEOUT = -1;
export type Answer = number;

export interface Round {
  module: QuizModule;
  questionIds: string[];
  answers: (Answer | null)[];
  current: number;
}

export interface Summary {
  total: number;
  correct: number;
  wrong: { question: Question; selected: Answer }[];
}

const byModule: Record<Exclude<QuizModule, "misto">, Question[]> = {
  ess: [],
  rpa: [],
  pss: [],
  cga: [],
};
const byId = new Map<string, Question>();

for (const source of Object.values(questionsByModule)) {
  for (const q of source) {
    const module = q.module.toLowerCase() as Exclude<QuizModule, "misto">;
    const question: Question = {
      id: `${module}-${q.id}`,
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      category: q.category,
      module,
    };
    byModule[module].push(question);
    byId.set(question.id, question);
  }
}

const all = [...byModule.ess, ...byModule.rpa, ...byModule.pss, ...byModule.cga];

export function questionsFor(module: QuizModule): Question[] {
  return module === "misto" ? all : byModule[module];
}

export function getQuestion(id: string): Question | undefined {
  return byId.get(id);
}

export function buildRound(module: QuizModule, size: RoundSize, rng: () => number = Math.random): Round {
  const ids = questionsFor(module).map((q) => q.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  const questionIds = size === "todas" ? ids : ids.slice(0, size);
  return {
    module,
    questionIds,
    answers: Array(questionIds.length).fill(null),
    current: 0,
  };
}

export function answer(round: Round, selected: Answer): Round {
  if (isFinished(round) || round.answers[round.current] !== null) return round;
  const answers = [...round.answers];
  answers[round.current] = selected;
  return { ...round, answers };
}

export function next(round: Round): Round {
  if (isFinished(round) || round.answers[round.current] === null) return round;
  return { ...round, current: round.current + 1 };
}

export function isFinished(round: Round): boolean {
  return round.current >= round.questionIds.length;
}

export function summarize(round: Round): Summary {
  const summary: Summary = { total: round.questionIds.length, correct: 0, wrong: [] };
  round.questionIds.forEach((id, i) => {
    const question = byId.get(id);
    const selected = round.answers[i];
    if (!question || selected === null) return;
    if (selected === question.correctAnswer) summary.correct++;
    else summary.wrong.push({ question, selected });
  });
  return summary;
}

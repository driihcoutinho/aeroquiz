export const MODULES = ["ess", "rpa", "pss", "cga", "misto"] as const;

export type QuizModule = typeof MODULES[number];

export const MODULE_INFO: Record<QuizModule, { name: string; description: string; questionCount: number }> = {
  ess: {
    name: "GRUPO 1 - ESS",
    description: "Emergência, Segurança e Sobrevivência",
    questionCount: 391,
  },
  rpa: {
    name: "GRUPO 2 - RPA",
    description: "Regulamentação da Profissão de Aeronauta",
    questionCount: 329,
  },
  pss: {
    name: "GRUPO 3 - PSS",
    description: "Primeiros Socorros e Saúde",
    questionCount: 300,
  },
  cga: {
    name: "GRUPO 4 - CGA",
    description: "Conhecimentos Gerais de Aeronaves",
    questionCount: 250,
  },
  misto: {
    name: "Quiz Misto",
    description: "Questões aleatórias de todos os grupos CMS ANAC",
    questionCount: 1270,
  },
};

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
  module: QuizModule;
}

import { ArrowLeft, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getQuestion, type Answer, type Round } from "@/lib/quiz";

interface QuizProps {
  round: Round;
  timer: boolean;
  onAnswer(a: Answer): void;
  onNext(): void;
  onExit(): void;
}

export default function Quiz({ round, onAnswer, onNext, onExit }: QuizProps) {
  const question = getQuestion(round.questionIds[round.current]);
  if (!question) return null;

  const total = round.questionIds.length;
  const selected = round.answers[round.current];
  const answered = selected !== null;
  const isLast = round.current === total - 1;

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <div className="bg-card p-4 flex items-center justify-between sticky top-0 z-10 border-b border-border">
        <Button variant="ghost" size="sm" onClick={onExit} data-testid="button-back">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Sair
        </Button>
        <div className="text-foreground font-semibold text-lg" data-testid="text-progress">
          {String(round.current + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </div>
        <div className="w-20" />
      </div>

      <div className="flex-1 p-4">
        <div className="w-full max-w-2xl mx-auto space-y-4">
          <div className="bg-card rounded-3xl p-6">
            <h2 className="text-xl font-semibold text-card-foreground" data-testid="text-question">
              {question.question}
            </h2>
          </div>

          {question.options.map((option, index) => {
            const isCorrect = answered && index === question.correctAnswer;
            const isWrong = answered && index === selected && !isCorrect;
            const tone = isCorrect
              ? "bg-green-100 border-green-500 text-green-900"
              : isWrong
                ? "bg-red-100 border-red-500 text-red-900"
                : "bg-card border-card-border text-card-foreground";
            return (
              <button
                key={index}
                onClick={() => onAnswer(index)}
                disabled={answered}
                className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between ${tone}`}
                data-testid={`button-answer-${index}`}
              >
                <span className="font-medium">{option}</span>
                {isCorrect && <Check className="w-5 h-5 shrink-0" />}
                {isWrong && <X className="w-5 h-5 shrink-0" />}
              </button>
            );
          })}

          {answered && (
            <Button onClick={onNext} className="w-full" data-testid="button-next">
              {isLast ? "Ver resultado" : "Próxima"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

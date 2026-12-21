import { useEffect } from "react";
import { ArrowLeft, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarraAcao, ESPACO_BARRA } from "@/components/BarraAcao";
import { CircularTimer } from "@/components/CircularTimer";
import { getQuestion, TIMEOUT, type Answer, type Round } from "@/lib/quiz";

interface QuizProps {
  round: Round;
  timer: boolean;
  onAnswer(a: Answer): void;
  onNext(): void;
  onExit(): void;
}

const LETTERS = ["A", "B", "C", "D"];
const TIME_LIMIT = 30;

export default function Quiz({ round, timer, onAnswer, onNext, onExit }: QuizProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [round.current]);

  const question = getQuestion(round.questionIds[round.current]);
  if (!question) return null;

  const total = round.questionIds.length;
  const selected = round.answers[round.current];
  const answered = selected !== null;
  const correct = answered && selected === question.correctAnswer;
  const isLast = round.current === total - 1;
  const progress = ((round.current + (answered ? 1 : 0)) / total) * 100;

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border pt-[env(safe-area-inset-top)]">
        <div className="mx-auto max-w-2xl h-14 px-2 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onExit} className="h-11 text-foreground" data-testid="button-back">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Sair
          </Button>
          <div className="text-center leading-tight">
            <div className="text-foreground font-semibold tabular-nums" data-testid="text-progress">
              {String(round.current + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
            </div>
            <div className="text-xs text-muted-foreground">{question.category}</div>
          </div>
          <div className="w-16 flex justify-end pr-2">
            {timer && (
              <CircularTimer
                key={round.current}
                duration={TIME_LIMIT}
                isPaused={answered}
                onTimeUp={() => onAnswer(TIMEOUT)}
              />
            )}
          </div>
        </div>
        <div className="h-1 bg-secondary">
          <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main className={`flex-1 px-4 pt-5 ${ESPACO_BARRA}`}>
        <div className="mx-auto max-w-2xl space-y-5">
          <h2 className="text-lg font-semibold leading-snug text-foreground" data-testid="text-question">
            {question.question}
          </h2>

          <div className="space-y-3">
            {question.options.map((option, index) => {
              const isCorrect = answered && index === question.correctAnswer;
              const isWrong = answered && index === selected && !isCorrect;
              const tone = isCorrect
                ? "border-[hsl(var(--success))] bg-[hsl(var(--success)/0.15)]"
                : isWrong
                  ? "border-destructive bg-destructive/15"
                  : answered
                    ? "border-border bg-card opacity-60"
                    : "border-border bg-card active:border-primary";
              return (
                <button
                  key={index}
                  onClick={() => onAnswer(index)}
                  disabled={answered}
                  className={`w-full min-h-12 p-3 rounded-2xl border-2 text-left flex items-start gap-3 text-card-foreground transition-colors ${tone}`}
                  data-testid={`button-answer-${index}`}
                >
                  <span
                    className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                      isCorrect ? "bg-[hsl(var(--success))] text-background" : isWrong ? "bg-destructive text-background" : "bg-secondary"
                    }`}
                  >
                    {LETTERS[index]}
                  </span>
                  <span className="flex-1 pt-0.5 text-base leading-snug">{option}</span>
                  {isCorrect && <Check className="shrink-0 mt-1 w-5 h-5 text-[hsl(var(--success))]" />}
                  {isWrong && <X className="shrink-0 mt-1 w-5 h-5 text-destructive" />}
                </button>
              );
            })}
          </div>
        </div>
      </main>

      <BarraAcao>
        {!answered ? (
          <p className="flex-1 h-12 flex items-center text-muted-foreground">Escolha uma alternativa</p>
        ) : (
          <>
            <p
              className={`flex-1 text-sm font-semibold leading-tight ${correct ? "text-[hsl(var(--success))]" : "text-destructive"}`}
              data-testid="text-result-message"
            >
              {correct
                ? "Correto"
                : `${selected === TIMEOUT ? "Tempo esgotado. " : ""}Resposta certa: ${LETTERS[question.correctAnswer]}`}
            </p>
            <Button onClick={onNext} className="h-12 px-6 rounded-full text-base font-semibold" data-testid="button-next">
              {isLast ? "Ver resultado" : "Próxima"}
            </Button>
          </>
        )}
      </BarraAcao>
    </div>
  );
}

import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BarraAcao, ESPACO_BARRA } from "@/components/BarraAcao";
import { TIMEOUT, type Summary } from "@/lib/quiz";

interface ResultsProps {
  summary: Summary;
  moduleName: string;
  onRestart(): void;
  onHome(): void;
}

const LETTERS = ["A", "B", "C", "D"];

export default function Results({ summary, moduleName, onRestart, onHome }: ResultsProps) {
  const percentage = summary.total === 0 ? 0 : Math.round((summary.correct / summary.total) * 100);

  return (
    <div className="min-h-[100dvh] bg-background">
      <main className={`px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] ${ESPACO_BARRA}`}>
        <div className="mx-auto max-w-2xl space-y-6">
          <section className="rounded-3xl bg-card p-6 text-center space-y-1">
            <p className="text-sm text-muted-foreground" data-testid="text-module-name">{moduleName}</p>
            <p className="text-4xl font-extrabold text-foreground tabular-nums" data-testid="text-correct">
              {summary.correct} de {summary.total}
            </p>
            <p className="text-muted-foreground" data-testid="text-percentage">{percentage}% de acerto</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-muted-foreground">Revise os erros</h2>
            {summary.wrong.length === 0 ? (
              <p className="rounded-2xl border-2 border-border bg-card p-4 text-foreground" data-testid="text-no-errors">
                Nenhum erro nesta rodada
              </p>
            ) : (
              summary.wrong.map(({ question, selected }) => (
                <article
                  key={question.id}
                  className="rounded-2xl border-2 border-border bg-card p-4 space-y-3"
                  data-testid={`review-${question.id}`}
                >
                  <p className="font-semibold leading-snug text-foreground">{question.question}</p>
                  <p className="flex items-start gap-2 text-sm text-destructive">
                    <X className="shrink-0 mt-0.5 w-4 h-4" />
                    <span>
                      {selected === TIMEOUT
                        ? "Sem resposta (tempo esgotado)"
                        : `${LETTERS[selected]}) ${question.options[selected]}`}
                    </span>
                  </p>
                  <p className="flex items-start gap-2 text-sm text-[hsl(var(--success))]">
                    <Check className="shrink-0 mt-0.5 w-4 h-4" />
                    <span>
                      {LETTERS[question.correctAnswer]}) {question.options[question.correctAnswer]}
                    </span>
                  </p>
                </article>
              ))
            )}
          </section>
        </div>
      </main>

      <BarraAcao>
        <Button onClick={onHome} variant="outline" className="h-12 px-6 rounded-full text-base" data-testid="button-home">
          Início
        </Button>
        <Button onClick={onRestart} className="flex-1 h-12 rounded-full text-base font-semibold" data-testid="button-restart">
          Nova rodada
        </Button>
      </BarraAcao>
    </div>
  );
}

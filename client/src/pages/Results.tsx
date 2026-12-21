import { Button } from "@/components/ui/button";
import type { Summary } from "@/lib/quiz";

interface ResultsProps {
  summary: Summary;
  moduleName: string;
  onRestart(): void;
  onHome(): void;
}

export default function Results({ summary, moduleName, onRestart, onHome }: ResultsProps) {
  const percentage = summary.total === 0 ? 0 : Math.round((summary.correct / summary.total) * 100);

  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-card rounded-3xl p-8 text-center space-y-6">
        <p className="text-muted-foreground" data-testid="text-module-name">{moduleName}</p>
        <p className="text-4xl font-bold text-card-foreground" data-testid="text-correct">
          {summary.correct} de {summary.total}
        </p>
        <p className="text-xl text-muted-foreground" data-testid="text-percentage">{percentage}% de acerto</p>
        <div className="space-y-3">
          <Button onClick={onRestart} className="w-full" data-testid="button-restart">Nova rodada</Button>
          <Button onClick={onHome} variant="outline" className="w-full" data-testid="button-home">Início</Button>
        </div>
      </div>
    </div>
  );
}

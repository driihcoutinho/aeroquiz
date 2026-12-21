import { Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MODULES, MODULE_INFO, type QuizModule } from "@shared/schema";
import type { Prefs } from "@/lib/progresso";
import type { Round } from "@/lib/quiz";

interface HomeProps {
  prefs: Prefs;
  saved: Round | null;
  onPrefs(p: Prefs): void;
  onStart(module: QuizModule): void;
  onContinue(): void;
}

export default function Home({ saved, onStart, onContinue }: HomeProps) {
  return (
    <div className="min-h-[100dvh] bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-card rounded-3xl p-8 text-center space-y-6">
        <Plane className="w-20 h-20 text-primary mx-auto" data-testid="icon-plane" />
        <h1 className="text-5xl font-extrabold text-foreground" data-testid="text-app-title">AeroQuiz</h1>

        {saved && (
          <Button onClick={onContinue} variant="outline" className="w-full" data-testid="button-continue">
            Continuar rodada: {MODULE_INFO[saved.module].name} {saved.current + 1}/{saved.questionIds.length}
          </Button>
        )}

        <div className="space-y-3">
          {MODULES.map((module) => (
            <Button
              key={module}
              onClick={() => onStart(module)}
              className="w-full"
              data-testid={`button-module-${module}`}
            >
              {MODULE_INFO[module].name}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

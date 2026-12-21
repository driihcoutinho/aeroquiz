import { useState } from "react";
import { Play, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { BarraAcao, ESPACO_BARRA } from "@/components/BarraAcao";
import { MODULES, MODULE_INFO, type QuizModule } from "@shared/schema";
import type { Prefs } from "@/lib/progresso";
import type { Round, RoundSize } from "@/lib/quiz";

interface HomeProps {
  prefs: Prefs;
  saved: Round | null;
  onPrefs(p: Prefs): void;
  onStart(module: QuizModule): void;
  onContinue(): void;
}

const SIZES: RoundSize[] = [10, 20, "todas"];

export default function Home({ prefs, saved, onPrefs, onStart, onContinue }: HomeProps) {
  const [module, setModule] = useState<QuizModule>(saved?.module ?? "ess");

  return (
    <div className="min-h-[100dvh] bg-background">
      <main className={`px-4 pt-[calc(1.5rem+env(safe-area-inset-top))] ${ESPACO_BARRA}`}>
        <div className="mx-auto max-w-2xl space-y-6">
          <header className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/15 flex items-center justify-center">
              <Plane className="w-6 h-6 text-primary" data-testid="icon-plane" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-foreground" data-testid="text-app-title">AeroQuiz</h1>
              <p className="text-sm text-muted-foreground">1.270 questões oficiais do CMS ANAC</p>
            </div>
          </header>

          {saved && (
            <button
              onClick={onContinue}
              className="w-full rounded-2xl border-2 border-primary bg-primary/10 p-4 flex items-center gap-3 text-left"
              data-testid="button-continue"
            >
              <span className="shrink-0 w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <Play className="w-5 h-5 text-primary-foreground" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold text-foreground">Continuar rodada</span>
                <span className="block text-sm text-muted-foreground">
                  {MODULE_INFO[saved.module].name}: questão {Math.min(saved.current + 1, saved.questionIds.length)} de{" "}
                  {saved.questionIds.length}
                </span>
              </span>
            </button>
          )}

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground">Módulo</h2>
            <div className="space-y-2" role="radiogroup">
              {MODULES.map((m) => {
                const active = m === module;
                return (
                  <button
                    key={m}
                    role="radio"
                    aria-checked={active}
                    onClick={() => setModule(m)}
                    className={`w-full min-h-12 rounded-2xl border-2 px-4 py-3 text-left transition-colors ${
                      active ? "border-primary bg-primary/10" : "border-border bg-card"
                    }`}
                    data-testid={`button-module-${m}`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-foreground">{MODULE_INFO[m].name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {MODULE_INFO[m].questionCount}
                      </span>
                    </span>
                    <span className="block text-sm text-muted-foreground">{MODULE_INFO[m].description}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground">Questões por rodada</h2>
            <div className="grid grid-cols-3 gap-2" role="radiogroup">
              {SIZES.map((size) => {
                const active = size === prefs.roundSize;
                return (
                  <button
                    key={size}
                    role="radio"
                    aria-checked={active}
                    onClick={() => onPrefs({ ...prefs, roundSize: size })}
                    className={`h-12 rounded-xl border-2 font-semibold transition-colors ${
                      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-foreground"
                    }`}
                    data-testid={`button-size-${size}`}
                  >
                    {size === "todas" ? (
                      <span className="flex flex-col leading-tight">
                        <span>Todas</span>
                        <span className="text-xs font-normal opacity-80 tabular-nums">{MODULE_INFO[module].questionCount}</span>
                      </span>
                    ) : (
                      size
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          <label className="flex items-center justify-between gap-3 rounded-2xl border-2 border-border bg-card px-4 py-3">
            <span>
              <span className="block font-semibold text-foreground">Cronômetro</span>
              <span className="block text-sm text-muted-foreground">30 segundos por questão</span>
            </span>
            <Switch
              checked={prefs.timer}
              onCheckedChange={(timer) => onPrefs({ ...prefs, timer })}
              data-testid="switch-timer"
            />
          </label>
        </div>
      </main>

      <BarraAcao>
        <Button
          onClick={() => onStart(module)}
          className="flex-1 h-12 rounded-full text-base font-semibold"
          data-testid="button-start"
        >
          Começar rodada
        </Button>
      </BarraAcao>
    </div>
  );
}

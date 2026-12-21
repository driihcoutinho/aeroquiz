import { useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import Home from "@/pages/Home";
import Quiz from "@/pages/Quiz";
import Results from "@/pages/Results";
import { answer, buildRound, isFinished, next, summarize, type Answer, type Round } from "@/lib/quiz";
import { clearRound, loadPrefs, loadRound, savePrefs, saveRound, type Prefs } from "@/lib/progresso";
import { MODULE_INFO, type QuizModule } from "@shared/schema";

type Screen = "home" | "quiz" | "results";

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [prefs, setPrefs] = useState<Prefs>(() => loadPrefs());
  const [saved, setSaved] = useState<Round | null>(() => loadRound());
  const [round, setRound] = useState<Round | null>(null);

  const update = (r: Round) => {
    setRound(r);
    saveRound(r);
  };

  const handlePrefs = (p: Prefs) => {
    setPrefs(p);
    savePrefs(p);
  };

  const handleStart = (module: QuizModule) => {
    update(buildRound(module, prefs.roundSize));
    setScreen("quiz");
  };

  const handleContinue = () => {
    if (!saved) return;
    setRound(saved);
    setScreen("quiz");
  };

  const handleAnswer = (a: Answer) => {
    if (round) update(answer(round, a));
  };

  const handleNext = () => {
    if (!round) return;
    const r = next(round);
    if (isFinished(r)) {
      setRound(r);
      clearRound();
      setSaved(null);
      setScreen("results");
    } else {
      update(r);
    }
  };

  const handleExit = () => {
    if (round) setSaved(round);
    setScreen("home");
  };

  const handleHome = () => {
    setSaved(loadRound());
    setScreen("home");
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      {screen === "home" && (
        <Home
          prefs={prefs}
          saved={saved}
          onPrefs={handlePrefs}
          onStart={handleStart}
          onContinue={handleContinue}
        />
      )}
      {screen === "quiz" && round && (
        <Quiz
          round={round}
          timer={prefs.timer}
          onAnswer={handleAnswer}
          onNext={handleNext}
          onExit={handleExit}
        />
      )}
      {screen === "results" && round && (
        <Results
          summary={summarize(round)}
          moduleName={MODULE_INFO[round.module].name}
          onRestart={() => handleStart(round.module)}
          onHome={handleHome}
        />
      )}
      <Analytics />
    </div>
  );
}

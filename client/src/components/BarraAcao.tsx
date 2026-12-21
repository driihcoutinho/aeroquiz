import type { ReactNode } from "react";

export const ESPACO_BARRA = "pb-[calc(7rem+env(safe-area-inset-bottom))]";

export function BarraAcao({ children }: { children: ReactNode }) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card/95 backdrop-blur px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))]"
      data-testid="barra-acao"
    >
      <div className="mx-auto max-w-2xl flex items-center gap-3">{children}</div>
    </div>
  );
}

import type { GlobalRow } from "@/lib/rankings";

/** Barras do ranking geral: comprimento = pontuação média (100 = todo mundo pôs em 1º). */
export function FanBars({ rows, startAt = 1, showDetails = false }: { rows: GlobalRow[]; startAt?: number; showDetails?: boolean }) {
  return (
    <ol className="space-y-3">
      {rows.map((row, i) => {
        const pctFirst = row.votes ? Math.round((row.firsts / row.votes) * 100) : 0;
        const pctTop3 = row.votes ? Math.round((row.top3 / row.votes) * 100) : 0;
        return (
          <li key={row.id} className="grid grid-cols-[2.25rem_1fr] items-start gap-x-3">
            <span className="pt-0.5 text-right font-marker text-2xl text-ipe tabular-nums">{startAt + i}</span>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-cond text-xl font-semibold leading-tight">
                  {row.title}
                  {row.releasedIn ? null : <span className="ml-2 align-middle font-cond text-sm font-medium text-ipe-roxo-soft">inédita</span>}
                </p>
                <p className="shrink-0 font-cond text-base text-white/60 tabular-nums">
                  {row.votes ? `${row.avgPosition.toFixed(1).replace(".", ",")}º em média` : "sem votos"}
                </p>
              </div>
              <div className="mt-1.5 h-3 w-full bg-white/8" aria-hidden>
                <div className="h-full bg-ipe" style={{ width: `${Math.max(2, row.score)}%` }} />
              </div>
              {showDetails && row.votes > 0 && (
                <p className="mt-1 font-cond text-[0.95rem] text-white/55">
                  {pctFirst}% puseram em 1º e {pctTop3}% no top 3
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

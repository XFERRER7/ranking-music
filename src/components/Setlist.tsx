import { site } from "@/lib/site";

export type SetlistItem = {
  key: string | number;
  position: number;
  title: string;
  note?: string | null;
};

type Props = {
  heading: string;
  items: SetlistItem[];
  /** Rotação da folha em graus. */
  tilt?: number;
  /** Destaca as 3 primeiras (ranking). Desligado mostra a lista corrida. */
  podium?: boolean;
  /** Anima a folha caindo no palco (uma vez, ao carregar). */
  land?: boolean;
  className?: string;
  showNumbers?: boolean;
};

/** A folha de setlist escrita à mão e presa com fita no palco. */
export function Setlist({ heading, items, tilt = -1.2, podium = true, land = false, className = "", showNumbers = true }: Props) {
  return (
    <div
      className={`sheet ${land ? "sheet-land" : ""} px-5 pb-7 pt-9 sm:px-8 ${className}`}
      style={{ transform: `rotate(${tilt}deg)`, ["--land-to" as string]: `${tilt}deg` }}
    >
      <span className="tape -left-3 -top-3 -rotate-[24deg]" aria-hidden />
      <span className="tape -right-4 -top-2 rotate-[18deg]" aria-hidden />

      <div className="flex items-start justify-between gap-4">
        <p className="font-marker text-[1.65rem] leading-[1.05] sm:text-[2rem]">{heading}</p>
        <p className="shrink-0 pt-1 font-marker text-sm text-ink-soft">{site.setlistHeader}</p>
      </div>

      <ol className="mt-5 space-y-[0.2rem]">
        {items.map((item) => {
          const big = podium && item.position <= 3;
          return (
            <li
              key={item.key}
              className={`flex items-baseline gap-3 ${big ? "py-1" : ""} ${
                podium && item.position === 3 ? "border-b-2 border-dashed border-ink/15 pb-3" : ""
              }`}
            >
              {showNumbers && (
                <span
                  className={`w-9 shrink-0 text-right font-marker tabular-nums ${
                    big ? "text-[1.9rem] text-ipe-roxo" : "text-lg text-ink-soft"
                  }`}
                >
                  {item.position}
                </span>
              )}
              <span className={`font-marker leading-tight ${big ? "text-[1.55rem] sm:text-[1.8rem]" : "text-[1.15rem] sm:text-[1.25rem]"}`}>
                {item.title}
              </span>
              {item.note && <span className="ml-auto shrink-0 font-cond text-sm font-semibold text-ink-soft">{item.note}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

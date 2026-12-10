import Link from "next/link";
import { FanBars } from "@/components/FanBars";
import { Setlist } from "@/components/Setlist";
import { getActiveSongs, getGlobalRanking, getRecentRankings } from "@/lib/rankings";
import { site } from "@/lib/site";
import { StartForm } from "./StartForm";

export const dynamic = "force-dynamic";

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? one : many}`;

export default async function Home() {
  const [songs, global, recent] = await Promise.all([getActiveSongs(), getGlobalRanking(), getRecentRankings(12)]);
  const hasVotes = global.participants > 0;

  return (
    <>
      <section className="grid items-start gap-12 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="lg:pt-10">
          <h1 className="font-cond text-[3.4rem] font-bold leading-[0.9] tracking-[-0.01em] text-white sm:text-[5.2rem]">
            As {songs.length} guias, na sua ordem.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-white/80">
            Arraste as músicas do novo DVD de {site.artist}, da que você mais ama até a que menos curte. No fim, seu ranking
            vira uma imagem pronta para o story e um link para mandar no WhatsApp.
          </p>
          <div className="mt-8">
            <StartForm />
          </div>
          {hasVotes && (
            <p className="mt-8 font-cond text-lg text-white/60">
              {plural(global.participants, "fã já fez o ranking", "fãs já fizeram o ranking")}.
            </p>
          )}
        </div>

        <div className="mx-auto w-full max-w-md px-2 lg:mx-0 lg:justify-self-end">
          <Setlist
            heading="As guias"
            tilt={1.4}
            land
            podium={false}
            items={songs.map((s) => ({ key: s.id, position: s.guiaNumber, title: s.title }))}
          />
        </div>
      </section>

      <section className="mt-24 grid gap-14 lg:grid-cols-2">
        <div>
          <h2 className="font-cond text-4xl font-bold leading-none">Como os fãs estão votando</h2>
          {hasVotes ? (
            <>
              <p className="mt-3 text-white/65">Média de todos os rankings. Atualiza a cada minuto.</p>
              <div className="mt-6">
                <FanBars rows={global.table.slice(0, 5)} />
              </div>
              <Link href="/ranking-geral" className="btn btn-ghost mt-8">
                Ver as {songs.length} no ranking dos fãs
              </Link>
            </>
          ) : (
            <p className="mt-3 max-w-md text-white/65">
              Ninguém votou ainda. O primeiro ranking salvo já aparece aqui.
            </p>
          )}
        </div>

        <div>
          <h2 className="font-cond text-4xl font-bold leading-none">Rankings recentes</h2>
          {recent.length ? (
            <ul className="mt-6 flex flex-wrap gap-3">
              {recent.map((r, i) => (
                <li key={r.slug}>
                  <Link
                    href={`/r/${r.slug}`}
                    className="block bg-paper px-3 py-2 text-ink shadow-[0_6px_14px_-6px_rgba(0,0,0,0.6)] transition-transform hover:-translate-y-0.5"
                    style={{ transform: `rotate(${[-1.6, 1.2, -0.6, 1.8, -1.1, 0.7][i % 6]}deg)` }}
                  >
                    <span className="block font-marker text-lg leading-tight">{r.name}</span>
                    {r.favorite && (
                      <span className="block font-cond text-sm font-semibold text-ink-soft">1º {r.favorite}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-white/65">Os rankings salvos aparecem aqui.</p>
          )}
        </div>
      </section>
    </>
  );
}

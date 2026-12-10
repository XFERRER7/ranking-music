import type { Metadata } from "next";
import Link from "next/link";
import { FanBars } from "@/components/FanBars";
import { getGlobalRanking } from "@/lib/rankings";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ranking dos fãs",
  description: `A média de todos os rankings das guias de ${site.project}.`,
};

export default async function GlobalPage() {
  const { participants, table } = await getGlobalRanking();
  const unreleased = table.filter((s) => !s.releasedIn);
  const favorite = table[0];

  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="font-cond text-[2.9rem] font-bold leading-[0.92] sm:text-6xl">Ranking dos fãs</h1>
      {participants > 0 ? (
        <p className="mt-3 max-w-prose text-white/75">
          Média de {participants.toLocaleString("pt-BR")} {participants === 1 ? "ranking" : "rankings"}. A barra mostra a
          pontuação de cada guia: cheia seria todo mundo colocando a música em 1º. Atualiza a cada minuto.
        </p>
      ) : (
        <p className="mt-3 max-w-prose text-white/75">Ainda não tem votos. Monte o primeiro ranking e ele já aparece aqui.</p>
      )}

      <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_20rem] lg:gap-20">
        <section aria-label="Todas as guias">
          <FanBars rows={table} showDetails />
        </section>

        <aside className="space-y-12">
          {participants > 0 && favorite && (
            <div>
              <h2 className="font-cond text-2xl font-bold">A queridinha até agora</h2>
              <p className="mt-2 font-marker text-4xl leading-tight text-ipe">{favorite.title}</p>
              <p className="mt-1 text-white/70">
                {Math.round((favorite.firsts / Math.max(1, favorite.votes)) * 100)}% dos fãs puseram em 1º.
              </p>
            </div>
          )}

          {unreleased.length > 0 && participants > 0 && (
            <div>
              <h2 className="font-cond text-2xl font-bold">Mais pedidas entre as inéditas</h2>
              <p className="mt-1 text-white/65">Guias que ainda não saíram ao vivo, na ordem dos fãs.</p>
              <ol className="mt-4 space-y-2">
                {unreleased.slice(0, 5).map((s, i) => (
                  <li key={s.id} className="flex items-baseline gap-3">
                    <span className="w-6 text-right font-marker text-xl text-ipe-roxo-soft">{i + 1}</span>
                    <span className="font-cond text-xl font-semibold">{s.title}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <Link href="/rankear" className="btn btn-primary w-full">
            Montar meu ranking
          </Link>
        </aside>
      </div>
    </div>
  );
}

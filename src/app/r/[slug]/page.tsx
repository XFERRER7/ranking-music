import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Setlist } from "@/components/Setlist";
import { compareRankings } from "@/lib/compat";
import { getRanking } from "@/lib/rankings";
import { site, siteUrl } from "@/lib/site";
import { ShareActions } from "./ShareActions";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const ranking = await getRanking(slug);
  if (!ranking) return { title: "Ranking não encontrado" };
  const top = ranking.songs
    .slice(0, 3)
    .map((s) => `${s.position}º ${s.title}`)
    .join(", ");
  const title = `O ranking de ${ranking.name}`;
  const description = `${top}. Monte o seu ranking das guias de ${site.project}.`;
  return {
    title,
    description,
    openGraph: { title, description, url: `/r/${slug}` },
    twitter: { title, description },
  };
}

export default async function RankingPage({ params, searchParams }: Params) {
  const { slug } = await params;
  const sp = await searchParams;
  const ranking = await getRanking(slug);
  if (!ranking) notFound();

  const justSaved = sp.novo === "1" || sp.editado === "1";
  const inviter = ranking.invitedBy ? await getRanking(ranking.invitedBy.slug) : null;
  const compat = inviter ? compareRankings(ranking.songs.map(toRanked), inviter.songs.map(toRanked)) : null;

  return (
    <div className="pt-10 lg:pt-14">
      {justSaved && (
        <p className="mb-4 font-cond text-lg font-semibold text-ipe">{sp.editado === "1" ? "Alterações salvas." : "Ranking salvo."}</p>
      )}
      <h1 className="font-cond text-[2.9rem] font-bold leading-[0.92] sm:text-6xl">O ranking de {ranking.name}</h1>
      <p className="mt-3 text-white/70">
        As {ranking.songs.length} guias de {site.project}, da favorita à última.
      </p>

      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
        {/* Quem acabou de salvar vê os botões de compartilhar primeiro; quem chegou pelo link vê a lista primeiro. */}
        <div className={`mx-auto w-full max-w-xl px-1 lg:order-1 ${justSaved ? "order-2" : "order-1"}`}>
          <Setlist
            heading={`Ranking de ${ranking.name}`}
            tilt={-1}
            land={justSaved}
            items={ranking.songs.map((s) => ({ key: s.id, position: s.position, title: s.title }))}
          />
        </div>

        <aside className={`lg:sticky lg:top-8 lg:order-2 lg:self-start ${justSaved ? "order-1" : "order-2"}`}>
          {compat && inviter && (
            <Link
              href={`/comparar/${inviter.slug}/${ranking.slug}`}
              className="mb-8 block bg-ipe-roxo px-5 py-4 text-white shadow-[0_3px_0_#7e2257] hover:brightness-110"
            >
              <span className="block font-cond text-lg font-semibold text-white/85">
                {ranking.name} e {inviter.name}
              </span>
              <span className="block font-cond text-5xl font-bold leading-none">{compat.score}%</span>
              <span className="mt-1 block font-cond text-lg font-semibold">{compat.label}. Ver comparação</span>
            </Link>
          )}

          <ShareActions
            slug={ranking.slug}
            name={ranking.name}
            top3={ranking.songs.slice(0, 3).map((s) => s.title)}
            url={`${siteUrl()}/r/${ranking.slug}`}
            justSaved={justSaved}
          />

          <p className="mt-10 font-cond text-lg">
            <Link href="/ranking-geral" className="text-white/80 underline underline-offset-4 hover:text-white">
              Ver o ranking de todos os fãs
            </Link>
          </p>
        </aside>
      </div>
    </div>
  );
}

function toRanked(s: { id: number; title: string; position: number }) {
  return { songId: s.id, title: s.title, position: s.position };
}

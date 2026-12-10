import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { compareRankings } from "@/lib/compat";
import { getRanking, type RankingDTO } from "@/lib/rankings";
import { site, siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ a: string; b: string }> };

async function load(params: Params["params"]) {
  const { a, b } = await params;
  const [ra, rb] = await Promise.all([getRanking(a), getRanking(b)]);
  if (!ra || !rb) return null;
  return { ra, rb, compat: compareRankings(ra.songs.map(toRanked), rb.songs.map(toRanked)) };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const data = await load(params);
  if (!data) return { title: "Comparação não encontrada" };
  const title = `${data.ra.name} e ${data.rb.name}: ${data.compat.score}% de compatibilidade`;
  const description = `${data.compat.label}. Compare o seu ranking das guias de ${site.project}.`;
  return { title, description, openGraph: { title, description }, twitter: { title, description } };
}

export default async function ComparePage({ params }: Params) {
  const data = await load(params);
  if (!data) notFound();
  const { ra, rb, compat } = data;
  const posB = new Map(rb.songs.map((s) => [s.id, s.position]));
  const shareText = `${ra.name} e ${rb.name}: ${compat.score}% de compatibilidade nas guias de ${site.project} (${compat.label.toLowerCase()}). Monte o seu e compare: ${siteUrl()}/comparar/${ra.slug}/${rb.slug}`;

  return (
    <div className="mx-auto max-w-3xl pt-10 sm:pt-14">
      <p className="font-cond text-2xl font-semibold text-white/85">
        {ra.name} e {rb.name}
      </p>
      <h1 className="mt-1 font-cond text-[5.5rem] font-bold leading-[0.85] text-ipe sm:text-[8rem]">{compat.score}%</h1>
      <p className="mt-2 font-marker text-3xl">{compat.label}</p>

      <dl className="mt-10 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="font-cond text-lg font-semibold text-white/60">No top 3 dos dois</dt>
          <dd className="mt-1 font-cond text-2xl font-semibold">
            {compat.sharedTop3.length ? compat.sharedTop3.join(", ") : "Nenhuma em comum"}
          </dd>
        </div>
        {compat.biggestFight && (
          <div>
            <dt className="font-cond text-lg font-semibold text-white/60">Maior discordância</dt>
            <dd className="mt-1 font-cond text-2xl font-semibold">
              {compat.biggestFight.title}
              <span className="block text-lg font-medium text-white/70">
                {ra.name}: {compat.biggestFight.a}º, {rb.name}: {compat.biggestFight.b}º
              </span>
            </dd>
          </div>
        )}
      </dl>

      <div className="sheet mt-12 -rotate-[0.5deg] px-3 pb-6 pt-8 sm:px-6">
        <span className="tape -left-3 -top-3 -rotate-[22deg]" aria-hidden />
        <span className="tape -right-4 -top-2 rotate-[16deg]" aria-hidden />
        <table className="w-full border-collapse">
          <caption className="sr-only">
            Posição de cada guia no ranking de {ra.name} e de {rb.name}
          </caption>
          <thead>
            <tr className="font-marker text-lg">
              <th scope="col" className="pb-3 text-left font-normal">
                Guia
              </th>
              <th scope="col" className="w-14 pb-3 text-center font-normal sm:w-20">
                {firstName(ra)}
              </th>
              <th scope="col" className="w-14 pb-3 text-center font-normal sm:w-20">
                {firstName(rb)}
              </th>
            </tr>
          </thead>
          <tbody>
            {ra.songs.map((s) => {
              const pb = posB.get(s.id) ?? 0;
              const diff = Math.abs(s.position - pb);
              return (
                <tr key={s.id} className="border-t border-dashed border-ink/12">
                  <th scope="row" className="py-1.5 text-left font-marker text-lg font-normal leading-tight">
                    {s.title}
                  </th>
                  <td className="text-center font-marker text-xl text-ipe-roxo">{s.position}</td>
                  <td className={`text-center font-marker text-xl ${diff <= 1 ? "text-ipe-roxo" : "text-ink-soft"}`}>{pb}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href={`/rankear?convite=${rb.slug}`} className="btn btn-primary">
          Fazer o meu e comparar
        </Link>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-pink"
        >
          Mandar no WhatsApp
        </a>
        <Link href={`/r/${rb.slug}`} className="btn btn-ghost">
          Ver o ranking de {firstName(rb)}
        </Link>
      </div>
    </div>
  );
}

function firstName(r: RankingDTO) {
  return r.name.split(" ")[0] ?? r.name;
}

function toRanked(s: { id: number; title: string; position: number }) {
  return { songId: s.id, title: s.title, position: s.position };
}

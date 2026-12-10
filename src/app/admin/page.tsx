import type { Metadata } from "next";
import Link from "next/link";
import { adminEnabled, isAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { deleteRanking, logout, setHidden, updateSong } from "./actions";
import { ConfirmButton } from "./ConfirmButton";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const fmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  if (!adminEnabled()) {
    return (
      <div className="mx-auto mt-14 max-w-xl">
        <h1 className="font-cond text-5xl font-bold">Admin desligado</h1>
        <p className="mt-3 text-white/75">
          Defina a variável de ambiente <code className="text-ipe">ADMIN_PASSWORD</code> e reinicie o servidor para liberar o painel.
        </p>
      </div>
    );
  }

  if (!(await isAdmin())) {
    return (
      <div className="mx-auto mt-14 max-w-xl">
        <h1 className="font-cond text-5xl font-bold">Admin</h1>
        <LoginForm />
      </div>
    );
  }

  const { q = "" } = await searchParams;
  const search = q.trim().slice(0, 50);
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [total, last24h, invited, hiddenCount, songs, rankings] = await Promise.all([
    prisma.ranking.count(),
    prisma.ranking.count({ where: { createdAt: { gte: dayAgo } } }),
    prisma.ranking.count({ where: { invitedById: { not: null } } }),
    prisma.ranking.count({ where: { hidden: true } }),
    prisma.song.findMany({ orderBy: { guiaNumber: "asc" } }),
    prisma.ranking.findMany({
      where: search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { slug: search }] } : undefined,
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        id: true,
        slug: true,
        name: true,
        hidden: true,
        createdAt: true,
        _count: { select: { invites: true } },
        entries: { where: { position: 1 }, select: { song: { select: { title: true } } } },
      },
    }),
  ]);

  const stats = [
    { label: "Rankings", value: total },
    { label: "Últimas 24h", value: last24h },
    { label: "Vieram de convite", value: total ? `${Math.round((invited / total) * 100)}%` : "0%" },
    { label: "Escondidos", value: hiddenCount },
  ];

  return (
    <div className="pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-cond text-5xl font-bold leading-none">Admin</h1>
        <div className="flex gap-3">
          <a href="/admin/export" className="btn btn-ghost">
            Baixar CSV
          </a>
          <form action={logout}>
            <button type="submit" className="btn btn-ghost">
              Sair
            </button>
          </form>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="border-l-4 border-ipe bg-white/5 px-4 py-3">
            <dt className="font-cond text-base text-white/65">{s.label}</dt>
            <dd className="font-cond text-4xl font-bold">{typeof s.value === "number" ? s.value.toLocaleString("pt-BR") : s.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-14">
        <h2 className="font-cond text-3xl font-bold">Rankings</h2>
        <p className="mt-1 text-white/65">
          Esconder tira o ranking do feed, do ranking geral e deixa o link fora do ar. Apagar não tem volta.
        </p>
        <form className="mt-4 flex max-w-md gap-2" role="search">
          <label htmlFor="q" className="sr-only">
            Buscar por nome ou código
          </label>
          <input id="q" name="q" defaultValue={search} placeholder="Buscar por nome ou código" className="field" />
          <button type="submit" className="btn btn-primary">
            Buscar
          </button>
        </form>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead className="font-cond text-base text-white/60">
              <tr>
                <th className="py-2 pr-4 font-semibold">Nome</th>
                <th className="py-2 pr-4 font-semibold">1º lugar</th>
                <th className="py-2 pr-4 font-semibold">Convidou</th>
                <th className="py-2 pr-4 font-semibold">Criado</th>
                <th className="py-2 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rankings.map((r) => (
                <tr key={r.id} className={`border-t border-white/10 ${r.hidden ? "opacity-50" : ""}`}>
                  <td className="py-2 pr-4">
                    <Link href={`/r/${r.slug}`} className="font-semibold underline-offset-4 hover:underline">
                      {r.name}
                    </Link>
                    <span className="ml-2 font-cond text-sm text-white/50">{r.slug}</span>
                  </td>
                  <td className="py-2 pr-4">{r.entries[0]?.song.title ?? "-"}</td>
                  <td className="py-2 pr-4 tabular-nums">{r._count.invites}</td>
                  <td className="py-2 pr-4 tabular-nums text-white/70">{fmt.format(r.createdAt)}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <form action={setHidden}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="hidden" value={String(!r.hidden)} />
                        <button type="submit" className="font-cond text-base font-semibold text-ipe hover:underline">
                          {r.hidden ? "Mostrar" : "Esconder"}
                        </button>
                      </form>
                      <form action={deleteRanking}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton
                          message={`Apagar o ranking de ${r.name}? Isso não tem volta.`}
                          className="font-cond text-base font-semibold text-ipe-roxo-soft hover:underline"
                        >
                          Apagar
                        </ConfirmButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rankings.length === 0 && <p className="mt-4 text-white/65">Nenhum ranking encontrado.</p>}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-cond text-3xl font-bold">Músicas</h2>
        <p className="mt-1 max-w-prose text-white/65">
          Cole o link do vídeo da guia no YouTube para o botão de ouvir tocar dentro do site. Desmarcar &quot;Ativa&quot; tira a
          música dos próximos rankings.
        </p>
        <div className="mt-6 space-y-3">
          {songs.map((s) => (
            <form key={s.id} action={updateSong} className="grid items-center gap-3 border-t border-white/10 pt-3 sm:grid-cols-[3rem_1fr_14rem_8rem_5rem_auto]">
              <input type="hidden" name="id" value={s.id} />
              <span className="font-marker text-xl text-ipe">{s.guiaNumber}</span>
              <span className="font-cond text-xl font-semibold">{s.title}</span>
              <label className="sr-only" htmlFor={`yt-${s.id}`}>
                YouTube de {s.title}
              </label>
              <input id={`yt-${s.id}`} name="youtubeId" defaultValue={s.youtubeId ?? ""} placeholder="Link ou ID do YouTube" className="field !min-h-10 !text-base" />
              <label className="sr-only" htmlFor={`rel-${s.id}`}>
                Lançada em
              </label>
              <input id={`rel-${s.id}`} name="releasedIn" defaultValue={s.releasedIn ?? ""} placeholder="Lançada em" className="field !min-h-10 !text-base" />
              <label className="flex items-center gap-2 font-cond text-base">
                <input type="checkbox" name="active" defaultChecked={s.active} className="size-4 accent-[#f7c531]" /> Ativa
              </label>
              <button type="submit" className="btn btn-ghost !min-h-10 !text-base">
                Salvar
              </button>
            </form>
          ))}
        </div>
      </section>
    </div>
  );
}

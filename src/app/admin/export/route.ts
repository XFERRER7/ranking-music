import { isAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const esc = (v: string | number) => {
  const s = String(v);
  // Evita injeção de fórmula ao abrir no Excel/Sheets.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** CSV com todos os rankings: uma linha por pessoa, uma coluna por música com a posição. */
export async function GET() {
  if (!(await isAdmin())) return new Response("Acesso negado", { status: 401 });

  const [songs, rankings] = await Promise.all([
    prisma.song.findMany({ orderBy: { guiaNumber: "asc" }, select: { id: true, title: true } }),
    prisma.ranking.findMany({
      orderBy: { createdAt: "asc" },
      select: {
        slug: true,
        name: true,
        hidden: true,
        createdAt: true,
        invitedBy: { select: { slug: true } },
        entries: { select: { songId: true, position: true } },
      },
    }),
  ]);

  const header = ["codigo", "nome", "criado_em", "escondido", "convidado_por", ...songs.map((s) => s.title)];
  const lines = [header.map(esc).join(",")];
  for (const r of rankings) {
    const pos = new Map(r.entries.map((e) => [e.songId, e.position]));
    lines.push(
      [r.slug, r.name, r.createdAt.toISOString(), r.hidden ? "sim" : "nao", r.invitedBy?.slug ?? "", ...songs.map((s) => pos.get(s.id) ?? "")]
        .map(esc)
        .join(","),
    );
  }

  return new Response("﻿" + lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rankings-guias-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

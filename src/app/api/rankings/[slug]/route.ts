import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseRankingInput } from "@/lib/ranking-input";
import { safeEqualHex, sha256 } from "@/lib/security";

/** Edita um ranking. Só funciona com o token que ficou salvo no aparelho de quem criou. */
export async function PUT(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const input = await parseRankingInput(body);
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const { name, order, editToken } = input.data;

  const ranking = await prisma.ranking.findUnique({ where: { slug }, select: { id: true, editTokenHash: true } });
  if (!ranking) return NextResponse.json({ error: "Ranking não encontrado." }, { status: 404 });
  if (!editToken || !safeEqualHex(sha256(editToken), ranking.editTokenHash)) {
    return NextResponse.json(
      { error: "Só dá pra editar no aparelho onde o ranking foi criado." },
      { status: 403 },
    );
  }

  await prisma.$transaction([
    prisma.rankingEntry.deleteMany({ where: { rankingId: ranking.id } }),
    prisma.ranking.update({
      where: { id: ranking.id },
      data: {
        name,
        entries: { create: order.map((songId, i) => ({ songId, position: i + 1 })) },
      },
    }),
  ]);

  return NextResponse.json({ slug });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseRankingInput } from "@/lib/ranking-input";
import { clientIp, hashIp, newEditToken, newSlug, sha256 } from "@/lib/security";

/** Máximo de rankings novos por IP por hora (evita encherem o ranking geral com robô). */
const MAX_PER_HOUR = Number(process.env.MAX_RANKINGS_PER_HOUR ?? 15);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const input = await parseRankingInput(body);
  if (!input.ok) return NextResponse.json({ error: input.error }, { status: input.status });
  const { name, order, invite } = input.data;

  const ipHash = hashIp(clientIp(request.headers));
  if (ipHash) {
    const recent = await prisma.ranking.count({
      where: { ipHash, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    });
    if (recent >= MAX_PER_HOUR) {
      return NextResponse.json(
        { error: "Muitos rankings criados desta rede na última hora. Tente de novo mais tarde." },
        { status: 429 },
      );
    }
  }

  const inviter = invite
    ? await prisma.ranking.findUnique({ where: { slug: invite }, select: { id: true } })
    : null;

  const editToken = newEditToken();

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const ranking = await prisma.ranking.create({
        data: {
          slug: newSlug(),
          name,
          editTokenHash: sha256(editToken),
          ipHash,
          invitedById: inviter?.id ?? null,
          entries: { create: order.map((songId, i) => ({ songId, position: i + 1 })) },
        },
        select: { slug: true },
      });
      return NextResponse.json({ slug: ranking.slug, editToken }, { status: 201 });
    } catch (err) {
      // Colisão de slug (muito improvável): tenta outro.
      if ((err as { code?: string }).code === "P2002" && attempt < 2) continue;
      console.error("Erro ao salvar ranking", err);
      return NextResponse.json({ error: "Não foi possível salvar agora. Tente de novo." }, { status: 500 });
    }
  }
  return NextResponse.json({ error: "Não foi possível salvar agora. Tente de novo." }, { status: 500 });
}

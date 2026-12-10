import "server-only";
import { z } from "zod";
import { cleanName } from "@/lib/security";
import { getActiveSongs } from "@/lib/rankings";

const bodySchema = z.object({
  name: z.string().max(200),
  order: z.array(z.number().int().positive()).min(1).max(100),
  invite: z.string().max(20).optional().nullable(),
  editToken: z.string().max(100).optional(),
  /** Campo isca: humanos nunca preenchem (fica escondido). */
  website: z.string().max(200).optional(),
});

export type RankingInput = { name: string; order: number[]; invite: string | null; editToken?: string };

/** Valida nome e ordem (precisa ser exatamente as músicas ativas, sem repetir). */
export async function parseRankingInput(
  raw: unknown,
): Promise<{ ok: true; data: RankingInput } | { ok: false; status: number; error: string }> {
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, status: 400, error: "Dados inválidos. Recarregue a página e tente de novo." };
  if (parsed.data.website) return { ok: false, status: 400, error: "Não foi possível salvar." };

  const name = cleanName(parsed.data.name);
  if (!name.ok) return { ok: false, status: 422, error: name.error };

  const songs = await getActiveSongs();
  const expected = new Set(songs.map((s) => s.id));
  const order = parsed.data.order;
  const unique = new Set(order);
  if (order.length !== expected.size || unique.size !== order.length || order.some((id) => !expected.has(id))) {
    return {
      ok: false,
      status: 409,
      error: "A lista de músicas mudou desde que você abriu a página. Recarregue para continuar.",
    };
  }

  return {
    ok: true,
    data: { name: name.name, order, invite: parsed.data.invite ?? null, editToken: parsed.data.editToken },
  };
}

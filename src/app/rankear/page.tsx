import type { Metadata } from "next";
import { getActiveSongs, getRanking } from "@/lib/rankings";
import { RankBoard } from "./RankBoard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Monte seu ranking",
  robots: { index: false },
};

function shuffled(ids: number[]) {
  const copy = [...ids];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function RankPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const songs = await getActiveSongs();
  const ids = songs.map((s) => s.id);

  let initialOrder = shuffled(ids);
  let initialName = (str(sp.nome) ?? "").slice(0, 30);
  let editSlug: string | null = null;

  const editar = str(sp.editar);
  if (editar) {
    const existing = await getRanking(editar);
    if (existing) {
      const kept = existing.songs.map((s) => s.id).filter((id) => ids.includes(id));
      const missing = ids.filter((id) => !kept.includes(id));
      initialOrder = [...kept, ...missing];
      initialName = existing.name;
      editSlug = existing.slug;
    }
  }

  const conviteSlug = str(sp.convite);
  const inviter = conviteSlug && !editSlug ? await getRanking(conviteSlug) : null;

  return (
    <RankBoard
      songs={songs.map(({ id, title, guiaNumber, youtubeId, releasedIn }) => ({ id, title, guiaNumber, youtubeId, releasedIn }))}
      initialOrder={initialOrder}
      initialName={initialName}
      invite={inviter ? { slug: inviter.slug, name: inviter.name } : null}
      editSlug={editSlug}
    />
  );
}

import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export type SongDTO = {
  id: number;
  slug: string;
  title: string;
  guiaNumber: number;
  youtubeId: string | null;
  releasedIn: string | null;
};

export type RankingDTO = {
  id: string;
  slug: string;
  name: string;
  createdAt: Date;
  invitedBy: { slug: string; name: string } | null;
  songs: (SongDTO & { position: number })[];
};

const songSelect = {
  id: true,
  slug: true,
  title: true,
  guiaNumber: true,
  youtubeId: true,
  releasedIn: true,
} as const;

export async function getActiveSongs(): Promise<SongDTO[]> {
  return prisma.song.findMany({ where: { active: true }, orderBy: { guiaNumber: "asc" }, select: songSelect });
}

export async function getRanking(slug: string, { includeHidden = false } = {}): Promise<RankingDTO | null> {
  const ranking = await prisma.ranking.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      hidden: true,
      createdAt: true,
      invitedBy: { select: { slug: true, name: true, hidden: true } },
      entries: { orderBy: { position: "asc" }, select: { position: true, song: { select: songSelect } } },
    },
  });
  if (!ranking || (ranking.hidden && !includeHidden)) return null;
  return {
    id: ranking.id,
    slug: ranking.slug,
    name: ranking.name,
    createdAt: ranking.createdAt,
    invitedBy: ranking.invitedBy && !ranking.invitedBy.hidden ? { slug: ranking.invitedBy.slug, name: ranking.invitedBy.name } : null,
    songs: ranking.entries.map((e) => ({ ...e.song, position: e.position })),
  };
}

export type GlobalRow = SongDTO & {
  votes: number;
  avgPosition: number;
  firsts: number;
  top3: number;
  /** 0–100: 100 = todo mundo pôs em 1º, 0 = todo mundo pôs em último. */
  score: number;
};

async function computeGlobal() {
  const [songs, rows, participants] = await Promise.all([
    getActiveSongs(),
    prisma.$queryRaw<{ songId: number; votes: number; avgPosition: number; firsts: number; top3: number }[]>`
      SELECT e."songId" AS "songId",
             COUNT(*)::int AS "votes",
             AVG(e."position")::float AS "avgPosition",
             (COUNT(*) FILTER (WHERE e."position" = 1))::int AS "firsts",
             (COUNT(*) FILTER (WHERE e."position" <= 3))::int AS "top3"
      FROM "RankingEntry" e
      JOIN "Ranking" r ON r."id" = e."rankingId"
      WHERE r."hidden" = false
      GROUP BY e."songId"`,
    prisma.ranking.count({ where: { hidden: false } }),
  ]);

  const n = songs.length;
  const byId = new Map(rows.map((r) => [r.songId, r]));
  const table: GlobalRow[] = songs
    .map((song) => {
      const r = byId.get(song.id);
      const avg = r?.avgPosition ?? (n + 1) / 2;
      return {
        ...song,
        votes: r?.votes ?? 0,
        avgPosition: avg,
        firsts: r?.firsts ?? 0,
        top3: r?.top3 ?? 0,
        score: n > 1 ? Math.round(((n - avg) / (n - 1)) * 100) : 100,
      };
    })
    .sort((a, b) => a.avgPosition - b.avgPosition || b.firsts - a.firsts || a.guiaNumber - b.guiaNumber);

  return { participants, table };
}

/** Ranking geral dos fãs (cache de 60s para aguentar pico de acesso). */
export const getGlobalRanking = unstable_cache(computeGlobal, ["global-ranking"], { revalidate: 60, tags: ["rankings"] });

export const getRecentRankings = unstable_cache(
  async (limit: number) => {
    const rows = await prisma.ranking.findMany({
      where: { hidden: false },
      orderBy: { createdAt: "desc" },
      take: limit,
      select: {
        slug: true,
        name: true,
        entries: { where: { position: 1 }, select: { song: { select: { title: true } } } },
      },
    });
    return rows.map((r) => ({ slug: r.slug, name: r.name, favorite: r.entries[0]?.song.title ?? null }));
  },
  ["recent-rankings"],
  { revalidate: 20, tags: ["rankings"] },
);

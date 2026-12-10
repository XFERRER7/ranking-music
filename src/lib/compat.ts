/** Compatibilidade entre dois rankings, calculada pela correlação de Spearman. */

export type RankedSong = { songId: number; title: string; position: number };

export type Compat = {
  score: number; // 0 a 100 (100 = mesma ordem, 50 = sem relação, 0 = ordem invertida)
  label: string;
  sharedTop3: string[];
  biggestFight: { title: string; a: number; b: number } | null;
  closest: { title: string; a: number; b: number }[];
};

export function compatLabel(score: number) {
  if (score >= 90) return "Almas gêmeas musicais";
  if (score >= 75) return "Mesma vibe";
  if (score >= 60) return "Dá pra dividir o fone";
  if (score >= 40) return "Cada um no seu boteco";
  return "Opostos completos";
}

export function compareRankings(a: RankedSong[], b: RankedSong[]): Compat {
  const posB = new Map(b.map((s) => [s.songId, s.position]));
  const common = a.filter((s) => posB.has(s.songId));
  const n = common.length;

  let sumSq = 0;
  let biggestFight: Compat["biggestFight"] = null;
  const diffs: { title: string; a: number; b: number; d: number }[] = [];

  for (const song of common) {
    const pb = posB.get(song.songId)!;
    const d = Math.abs(song.position - pb);
    sumSq += d * d;
    diffs.push({ title: song.title, a: song.position, b: pb, d });
    if (!biggestFight || d > Math.abs(biggestFight.a - biggestFight.b)) {
      biggestFight = { title: song.title, a: song.position, b: pb };
    }
  }

  const rho = n > 1 ? 1 - (6 * sumSq) / (n * (n * n - 1)) : 1;
  const score = Math.round(((rho + 1) / 2) * 100);

  const top3B = new Set(b.filter((s) => s.position <= 3).map((s) => s.songId));
  const sharedTop3 = a.filter((s) => s.position <= 3 && top3B.has(s.songId)).map((s) => s.title);

  const closest = diffs
    .filter((x) => x.d <= 1)
    .sort((x, y) => Math.min(x.a, x.b) - Math.min(y.a, y.b))
    .slice(0, 3)
    .map(({ title, a, b }) => ({ title, a, b }));

  return {
    score,
    label: compatLabel(score),
    sharedTop3,
    biggestFight: biggestFight && biggestFight.a !== biggestFight.b ? biggestFight : null,
    closest,
  };
}

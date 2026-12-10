"use client";

/** Dados guardados só no navegador da pessoa (nada disso vai para o servidor sem ela salvar). */

export type MyRanking = { slug: string; token: string; name: string; createdAt: string };
export type Draft = { order: number[]; name: string; invite?: string | null };

const MINE_KEY = "rg:mine";
const DRAFT_KEY = "rg:draft";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado ou armazenamento cheio: segue sem salvar */
  }
}

export function getMyRankings(): MyRanking[] {
  const list = read<MyRanking[]>(MINE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function getMyRanking(slug: string) {
  return getMyRankings().find((r) => r.slug === slug) ?? null;
}

export function saveMyRanking(entry: MyRanking) {
  const others = getMyRankings().filter((r) => r.slug !== entry.slug);
  write(MINE_KEY, [entry, ...others].slice(0, 20));
}

export function getDraft(): Draft | null {
  const draft = read<Draft | null>(DRAFT_KEY, null);
  return draft && Array.isArray(draft.order) ? draft : null;
}

export function saveDraft(draft: Draft) {
  write(DRAFT_KEY, draft);
}

export function clearDraft() {
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    /* ignora */
  }
}

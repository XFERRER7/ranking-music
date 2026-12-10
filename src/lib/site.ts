/** Textos e configurações gerais do site. Ajuste aqui para mudar em todo lugar. */
export const site = {
  artist: "Felipe & Rodrigo",
  project: "No Sentimento em Brasília",
  /** Cabeçalho escrito no topo do "setlist" (como os setlists colados no palco). */
  setlistHeader: "Brasília 26/09",
  name: "Ranking das Guias",
  description:
    "Coloque em ordem as 17 guias de No Sentimento em Brasília, de Felipe & Rodrigo, e compartilhe seu ranking no story e no WhatsApp.",
  /**
   * Aviso no rodapé. Se o site for oficial da dupla, troque ou apague este texto.
   */
  disclaimer: "Site feito por fãs, sem vínculo oficial com Felipe & Rodrigo ou sua gravadora.",
  /** Hashtag sugerida nas legendas compartilhadas. */
  hashtag: "#NoSentimentoEmBrasília",
};

/** URL pública do site (usada nos links e imagens de compartilhamento). */
export function siteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!fromEnv) return "http://localhost:3000";
  return fromEnv.startsWith("http") ? fromEnv.replace(/\/$/, "") : `https://${fromEnv}`;
}

/** Host sem protocolo, para escrever nas imagens ("monte o seu em ..."). */
export function siteHost() {
  return siteUrl().replace(/^https?:\/\//, "");
}

export function youtubeSearchUrl(title: string) {
  const q = `Felipe e Rodrigo ${title} guia No Sentimento em Brasília`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

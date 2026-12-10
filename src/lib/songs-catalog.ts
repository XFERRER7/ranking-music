/**
 * As 17 guias de "No Sentimento em Brasília" (Felipe & Rodrigo), na ordem em que
 * foram divulgadas (guia 1 a 17). Este arquivo alimenta o seed do banco.
 *
 * - youtubeId: cole o ID do vídeo da guia para o player tocar dentro do site.
 *   Também dá para editar pelo /admin depois do deploy.
 * - releasedIn: marque quando a versão ao vivo da música já tiver saído.
 */
export type CatalogSong = {
  guiaNumber: number;
  title: string;
  slug: string;
  youtubeId?: string;
  releasedIn?: string;
};

export const SONGS: CatalogSong[] = [
  { guiaNumber: 1, title: "Eu Me Rendo", slug: "eu-me-rendo", releasedIn: "Vol. 1" },
  { guiaNumber: 2, title: "Cuidar de Mim", slug: "cuidar-de-mim", releasedIn: "Vol. 1" },
  { guiaNumber: 3, title: "Primeira Brecha", slug: "primeira-brecha", releasedIn: "Vol. 1" },
  { guiaNumber: 4, title: "É Só Terminar", slug: "e-so-terminar" },
  { guiaNumber: 5, title: "Circunstâncias", slug: "circunstancias" },
  { guiaNumber: 6, title: "Infeliz e Me Amando", slug: "infeliz-e-me-amando" },
  { guiaNumber: 7, title: "Amanhã Piora", slug: "amanha-piora", releasedIn: "Vol. 1" },
  { guiaNumber: 8, title: "Desanima da Rua", slug: "desanima-da-rua", releasedIn: "Vol. 1" },
  { guiaNumber: 9, title: "Pai", slug: "pai" },
  { guiaNumber: 10, title: "Solução", slug: "solucao" },
  { guiaNumber: 11, title: "Leva a Mal Não", slug: "leva-a-mal-nao", releasedIn: "Vol. 1" },
  { guiaNumber: 12, title: "Pós", slug: "pos", releasedIn: "Vol. 1" },
  { guiaNumber: 13, title: "Motivo", slug: "motivo" },
  { guiaNumber: 14, title: "Fala Pra Sua Saudade", slug: "fala-pra-sua-saudade", releasedIn: "Vol. 1" },
  { guiaNumber: 15, title: "Vem de Vingança", slug: "vem-de-vinganca" },
  { guiaNumber: 16, title: "Hormônios e Arrepios", slug: "hormonios-e-arrepios" },
  { guiaNumber: 17, title: "Fé", slug: "fe", releasedIn: "Vol. 1" },
];

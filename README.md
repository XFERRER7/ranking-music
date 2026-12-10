# Ranking das Guias: No Sentimento em Brasília

Site para os fãs colocarem em ordem as 17 guias do DVD *No Sentimento em Brasília*, de Felipe & Rodrigo, e compartilharem o resultado no story do Instagram e no WhatsApp.

## O que tem

- **Ranking arrastando e soltando**: a pessoa informa o nome e arrasta as 17 guias (funciona com dedo, mouse e teclado; também tem setas para subir e descer). A lista começa embaralhada para ninguém sair com a ordem do álbum. O progresso fica salvo no aparelho se a aba fechar.
- **Ouvir as guias**: cada música tem um botão "Ouvir". Com o ID do YouTube cadastrado, o vídeo toca dentro do site; sem ele, abre a busca no YouTube.
- **Imagem para o story** (1080×1920): gerada no servidor com o visual do setlist. No celular, o botão abre o compartilhamento nativo (Instagram → Story) e já copia o link para o adesivo de link.
- **Preview no WhatsApp**: cada ranking tem sua imagem de preview (Open Graph) com nome e top 3.
- **Compatibilidade entre amigos**: quem abre o ranking de alguém pode fazer o seu e ver a porcentagem de compatibilidade, as músicas em comum no top 3 e a maior discordância. A comparação tem página e preview próprios.
- **Ranking dos fãs**: média de todos os rankings, % de quem pôs cada música em 1º e no top 3, e as **inéditas mais pedidas** (guias que ainda não saíram ao vivo).
- **Editar o próprio ranking**: só no aparelho onde foi criado (token guardado no navegador; o banco guarda só o hash).
- **Admin** (`/admin`): números gerais (inclusive % que veio por convite), busca, esconder ou apagar rankings, exportar CSV, cadastrar link do YouTube, marcar música como lançada ou desativar.
- **Proteções**: filtro de nomes ofensivos e de nomes que imitam a dupla, limite de rankings por IP por hora (IP guardado só como hash), campo isca contra robôs, validação de que a ordem tem exatamente as 17 músicas.

## Stack

Next.js 16 (App Router) · React 19 · Prisma 7 com PostgreSQL (`@prisma/adapter-pg`) · Tailwind CSS 4 · dnd-kit · `next/og` para as imagens.

## Rodando localmente

Requisitos: Node 20+ e um Postgres (local com Docker ou no Neon).

```bash
cp .env.example .env        # ajuste DATABASE_URL e ADMIN_PASSWORD
docker compose up -d        # opcional: sobe um Postgres local
npm install                 # roda prisma generate
npx prisma migrate deploy   # cria as tabelas
npm run db:seed             # cadastra as 17 guias
npm run dev
```

Abra http://localhost:3000. O painel fica em http://localhost:3000/admin.

## Deploy (ex.: Vercel + Neon)

1. Crie o banco no Neon e copie a connection string **pooled**.
2. No projeto da Vercel, defina `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` (o domínio final), `ADMIN_PASSWORD` e `APP_SECRET`.
3. Rode uma vez, apontando para o banco de produção: `npx prisma migrate deploy && npm run db:seed`.
4. O build padrão (`npm run build`) já gera o Prisma Client.

Funciona igual em Render, Railway ou num servidor com `npm run build && npm start`.

## Mudando as músicas

As 17 guias estão em `src/lib/songs-catalog.ts` (título, número da guia, se já saiu ao vivo, ID do YouTube). Depois de editar, rode `npm run db:seed` de novo: ele atualiza títulos sem apagar o que foi editado no admin. Para tirar uma música do ranking sem perder votos, desmarque "Ativa" no admin.

## Ajustes de texto

`src/lib/site.ts` concentra nome do projeto, cabeçalho do setlist, hashtag e o aviso do rodapé ("site feito por fãs..."). Se o site for oficial da dupla, troque esse aviso.

## Como as contas funcionam

- **Ranking dos fãs**: posição média de cada música entre todos os rankings visíveis. A barra vai de 0 (todo mundo pôs em último) a 100 (todo mundo pôs em 1º). Cache de 60 segundos para aguentar picos.
- **Compatibilidade**: correlação de Spearman entre as duas ordens, convertida para 0–100%. 100% é a mesma ordem, 50% é sem relação, 0% é a ordem invertida.

## Estrutura

```
prisma/                      schema, migração inicial e seed
src/app/page.tsx             início
src/app/rankear/             montagem do ranking (RankBoard = arrastar e soltar)
src/app/r/[slug]/            página do ranking, imagem do story e preview do WhatsApp
src/app/comparar/[a]/[b]/    compatibilidade entre dois rankings
src/app/ranking-geral/       ranking dos fãs
src/app/admin/               painel, ações e exportação CSV
src/app/api/rankings/        criar (POST) e editar (PUT)
src/lib/                     acesso a dados, validação, segurança, catálogo de músicas
assets/fonts/                fontes usadas nas imagens geradas
```

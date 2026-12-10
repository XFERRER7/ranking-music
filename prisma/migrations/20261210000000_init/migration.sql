-- CreateTable
CREATE TABLE "Song" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "guiaNumber" INTEGER NOT NULL,
    "youtubeId" TEXT,
    "releasedIn" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Song_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Ranking" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "editTokenHash" TEXT NOT NULL,
    "ipHash" TEXT,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "invitedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Ranking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RankingEntry" (
    "rankingId" TEXT NOT NULL,
    "songId" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,

    CONSTRAINT "RankingEntry_pkey" PRIMARY KEY ("rankingId","songId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Song_slug_key" ON "Song"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Song_guiaNumber_key" ON "Song"("guiaNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Ranking_slug_key" ON "Ranking"("slug");

-- CreateIndex
CREATE INDEX "Ranking_createdAt_idx" ON "Ranking"("createdAt");

-- CreateIndex
CREATE INDEX "Ranking_ipHash_createdAt_idx" ON "Ranking"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "Ranking_invitedById_idx" ON "Ranking"("invitedById");

-- CreateIndex
CREATE INDEX "RankingEntry_songId_position_idx" ON "RankingEntry"("songId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "RankingEntry_rankingId_position_key" ON "RankingEntry"("rankingId", "position");

-- AddForeignKey
ALTER TABLE "Ranking" ADD CONSTRAINT "Ranking_invitedById_fkey" FOREIGN KEY ("invitedById") REFERENCES "Ranking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RankingEntry" ADD CONSTRAINT "RankingEntry_rankingId_fkey" FOREIGN KEY ("rankingId") REFERENCES "Ranking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RankingEntry" ADD CONSTRAINT "RankingEntry_songId_fkey" FOREIGN KEY ("songId") REFERENCES "Song"("id") ON DELETE CASCADE ON UPDATE CASCADE;

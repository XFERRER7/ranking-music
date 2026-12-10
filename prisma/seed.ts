import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { SONGS } from "../src/lib/songs-catalog";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  for (const song of SONGS) {
    await prisma.song.upsert({
      where: { slug: song.slug },
      // Não sobrescreve youtubeId/releasedIn editados pelo admin.
      update: { title: song.title, guiaNumber: song.guiaNumber },
      create: {
        slug: song.slug,
        title: song.title,
        guiaNumber: song.guiaNumber,
        youtubeId: song.youtubeId ?? null,
        releasedIn: song.releasedIn ?? null,
      },
    });
  }
  const total = await prisma.song.count();
  console.log(`Seed ok: ${total} músicas no banco.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

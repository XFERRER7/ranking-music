import { ImageResponse } from "next/og";
import { getRanking } from "@/lib/rankings";
import { C, FooterCta, Tape, fitSize, loadFonts } from "@/lib/og";
import { site } from "@/lib/site";

/** Imagem 1080x1920 pronta para o story do Instagram. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ranking = await getRanking(slug);
  if (!ranking) return new Response("Ranking não encontrado", { status: 404 });

  const fonts = await loadFonts();
  const top = ranking.songs.slice(0, 3);
  const rest = ranking.songs.slice(3);
  const heading = `Ranking de ${ranking.name}`;
  const restSize = rest.length > 14 ? 34 : 40;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          background: `linear-gradient(180deg, ${C.stage2} 0%, ${C.stage} 45%, ${C.stage} 100%)`,
          padding: "150px 70px 120px",
          fontFamily: "Barlow",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Cond" }}>
          <div style={{ color: "#fff", fontSize: 46, fontWeight: 700 }}>{site.artist}</div>
          <div style={{ color: C.roxoSoft, fontSize: 34, fontWeight: 600 }}>{`${site.project}: as guias`}</div>
        </div>

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            width: 930,
            background: C.paper,
            color: C.ink,
            padding: "70px 60px 56px",
            transform: "rotate(-1.4deg)",
            boxShadow: "0 40px 70px -20px rgba(8,0,6,0.8)",
          }}
        >
          <Tape left={-30} top={-20} rotate={-24} />
          <Tape right={-34} top={-14} rotate={18} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ fontFamily: "Marker", fontSize: fitSize(heading, 70, 46, 16), lineHeight: 1.05, maxWidth: 640 }}>
              {heading}
            </div>
            <div style={{ fontFamily: "Marker", fontSize: 28, color: C.inkSoft, marginTop: 10 }}>{site.setlistHeader}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", marginTop: 34 }}>
            {top.map((song) => (
              <div key={song.id} style={{ display: "flex", alignItems: "baseline", marginBottom: 14 }}>
                <div style={{ fontFamily: "Marker", fontSize: 70, color: C.roxo, width: 88, display: "flex", justifyContent: "flex-end", marginRight: 26 }}>
                  {String(song.position)}
                </div>
                <div style={{ fontFamily: "Marker", fontSize: fitSize(song.title, 62, 46, 15), lineHeight: 1.1 }}>{song.title}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", height: 0, borderTop: "4px dashed rgba(23,19,26,0.25)", margin: "10px 0 22px" }} />

          <div style={{ display: "flex", flexDirection: "column" }}>
            {rest.map((song) => (
              <div key={song.id} style={{ display: "flex", alignItems: "baseline", marginBottom: 6 }}>
                <div style={{ fontFamily: "Marker", fontSize: restSize - 4, color: C.inkSoft, width: 88, display: "flex", justifyContent: "flex-end", marginRight: 26 }}>
                  {String(song.position)}
                </div>
                <div style={{ fontFamily: "Marker", fontSize: restSize, lineHeight: 1.2 }}>{song.title}</div>
              </div>
            ))}
          </div>
        </div>

        <FooterCta />
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts,
      headers: { "Cache-Control": "public, max-age=60, s-maxage=60" },
    },
  );
}

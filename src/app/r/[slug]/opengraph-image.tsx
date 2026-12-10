import { ImageResponse } from "next/og";
import { getRanking } from "@/lib/rankings";
import { C, Tape, fitSize, loadFonts } from "@/lib/og";
import { site, siteHost } from "@/lib/site";

export const alt = "Ranking das guias de No Sentimento em Brasília";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Preview que aparece quando o link é colado no WhatsApp. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [ranking, fonts] = await Promise.all([getRanking(slug), loadFonts()]);
  const top = ranking?.songs.slice(0, 3) ?? [];
  const next = ranking?.songs.slice(3, 6) ?? [];
  const heading = ranking ? `Ranking de ${ranking.name}` : site.name;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.stage, padding: "60px 64px", fontFamily: "Cond" }}>
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            width: 640,
            background: C.paper,
            color: C.ink,
            padding: "48px 44px 40px",
            transform: "rotate(-2deg)",
            boxShadow: "0 30px 50px -16px rgba(8,0,6,0.85)",
          }}
        >
          <Tape left={-26} top={-14} rotate={-22} width={120} height={34} />
          <Tape right={-28} top={-10} rotate={16} width={120} height={34} />
          <div style={{ fontFamily: "Marker", fontSize: fitSize(heading, 50, 34, 17), lineHeight: 1.05 }}>{heading}</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
            {top.map((song) => (
              <div key={song.id} style={{ display: "flex", alignItems: "baseline", marginBottom: 10 }}>
                <div style={{ display: "flex", justifyContent: "flex-end", width: 54, marginRight: 20, fontFamily: "Marker", fontSize: 52, color: C.roxo }}>
                  {String(song.position)}
                </div>
                <div style={{ fontFamily: "Marker", fontSize: fitSize(song.title, 44, 32, 15) }}>{song.title}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", borderTop: "3px dashed rgba(23,19,26,0.22)", paddingTop: 10, marginTop: 4 }}>
            {next.map((song) => (
              <div key={song.id} style={{ display: "flex", alignItems: "baseline" }}>
                <div style={{ display: "flex", justifyContent: "flex-end", width: 54, marginRight: 20, fontFamily: "Marker", fontSize: 26, color: C.inkSoft }}>
                  {String(song.position)}
                </div>
                <div style={{ fontFamily: "Marker", fontSize: 26, lineHeight: 1.35 }}>{song.title}</div>
              </div>
            ))}
          </div>
          {ranking && (
            <div style={{ marginTop: 6, marginLeft: 74, fontFamily: "Cond", fontWeight: 600, fontSize: 24, color: C.inkSoft }}>
              {`e mais ${ranking.songs.length - 6} guias`}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", marginLeft: 56, flex: 1 }}>
          <div style={{ color: "#fff", fontSize: 64, fontWeight: 700, lineHeight: 0.95 }}>{`E a sua ordem das ${ranking?.songs.length ?? 17} guias?`}</div>
          <div style={{ color: C.roxoSoft, fontSize: 30, fontWeight: 600, marginTop: 18 }}>{`${site.artist}, ${site.project}`}</div>
          <div style={{ color: C.ipe, fontSize: 32, fontWeight: 700, marginTop: 28 }}>{`Monte a sua em ${siteHost()}`}</div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

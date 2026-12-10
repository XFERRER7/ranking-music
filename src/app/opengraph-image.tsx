import { ImageResponse } from "next/og";
import { C, Tape, loadFonts } from "@/lib/og";
import { site, siteHost } from "@/lib/site";
import { SONGS } from "@/lib/songs-catalog";

export const alt = "Ranking das guias de No Sentimento em Brasília";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Preview do link da página inicial. Usa o catálogo fixo para não depender do banco no build. */
export default async function Image() {
  const fonts = await loadFonts();
  const half = Math.ceil(SONGS.length / 2);
  const cols = [SONGS.slice(0, half), SONGS.slice(half)];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: C.stage, padding: "56px 64px", fontFamily: "Cond" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 430, marginRight: 40 }}>
          <div style={{ color: "#fff", fontSize: 76, fontWeight: 700, lineHeight: 0.92 }}>{`As ${SONGS.length} guias, na sua ordem.`}</div>
          <div style={{ color: C.roxoSoft, fontSize: 30, fontWeight: 600, marginTop: 20 }}>{`${site.artist}, ${site.project}`}</div>
          <div style={{ color: C.ipe, fontSize: 32, fontWeight: 700, marginTop: 26 }}>{siteHost()}</div>
        </div>
        <div
          style={{
            position: "relative",
            display: "flex",
            flex: 1,
            background: C.paper,
            color: C.ink,
            padding: "40px 36px",
            transform: "rotate(1.6deg)",
            boxShadow: "0 30px 50px -16px rgba(8,0,6,0.85)",
          }}
        >
          <Tape left={-24} top={-14} rotate={-20} width={110} height={32} />
          <Tape right={-26} top={-10} rotate={18} width={110} height={32} />
          {cols.map((col, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              {col.map((s) => (
                <div key={s.slug} style={{ fontFamily: "Marker", fontSize: 25, lineHeight: 1.45 }}>
                  {s.title}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

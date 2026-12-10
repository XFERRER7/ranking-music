import { ImageResponse } from "next/og";
import { compareRankings } from "@/lib/compat";
import { C, fitSize, loadFonts } from "@/lib/og";
import { getRanking } from "@/lib/rankings";
import { site, siteHost } from "@/lib/site";

export const alt = "Compatibilidade de rankings das guias";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ a: string; b: string }> }) {
  const { a, b } = await params;
  const [ra, rb, fonts] = await Promise.all([getRanking(a), getRanking(b), loadFonts()]);
  const toRanked = (s: { id: number; title: string; position: number }) => ({ songId: s.id, title: s.title, position: s.position });
  const compat = ra && rb ? compareRankings(ra.songs.map(toRanked), rb.songs.map(toRanked)) : null;
  const names = ra && rb ? `${ra.name} e ${rb.name}` : site.name;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: C.stage,
          padding: "60px 80px",
          fontFamily: "Cond",
        }}
      >
        <div style={{ color: "#fff", fontSize: fitSize(names, 60, 40, 26), fontWeight: 700 }}>{names}</div>
        <div style={{ color: C.ipe, fontSize: 220, fontWeight: 700, lineHeight: 0.9 }}>{compat ? `${compat.score}%` : "?"}</div>
        {compat && <div style={{ color: "#fff", fontFamily: "Marker", fontSize: 54, marginTop: 10 }}>{compat.label}</div>}
        <div style={{ color: C.roxoSoft, fontSize: 32, fontWeight: 600, marginTop: 36 }}>
          {`Compatibilidade nas guias de ${site.project}. Compare o seu em ${siteHost()}`}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}

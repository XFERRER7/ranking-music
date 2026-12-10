import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site, siteHost } from "@/lib/site";

/** Cores e fontes das imagens geradas (story, preview do WhatsApp). */
export const C = {
  stage: "#2a0e25",
  stage2: "#3b1534",
  roxo: "#b23a7e",
  roxoSoft: "#e7a6cb",
  ipe: "#f7c531",
  paper: "#ffffff",
  ink: "#17131a",
  inkSoft: "#5d5560",
};

let fontsPromise: Promise<{ name: string; data: Buffer; weight: 400 | 600 | 700; style: "normal" }[]> | null = null;

export function loadFonts() {
  fontsPromise ??= (async () => {
    const dir = join(process.cwd(), "assets/fonts");
    const [marker, barlow, cond600, cond700] = await Promise.all([
      readFile(join(dir, "PermanentMarker.woff")),
      readFile(join(dir, "Barlow-600.woff")),
      readFile(join(dir, "BarlowCondensed-600.woff")),
      readFile(join(dir, "BarlowCondensed-700.woff")),
    ]);
    return [
      { name: "Marker", data: marker, weight: 400, style: "normal" },
      { name: "Barlow", data: barlow, weight: 600, style: "normal" },
      { name: "Cond", data: cond600, weight: 600, style: "normal" },
      { name: "Cond", data: cond700, weight: 700, style: "normal" },
    ];
  })();
  return fontsPromise;
}

/** Pedaço de fita amarela (spike tape). */
export function Tape({ left, right, top, rotate, color = "rgba(247,197,49,0.92)", width = 150, height = 42 }: {
  left?: number;
  right?: number;
  top: number;
  rotate: number;
  color?: string;
  width?: number;
  height?: number;
}) {
  // O satori quebra com propriedades `undefined`, então só incluímos o lado usado.
  const side = left !== undefined ? { left } : { right: right ?? 0 };
  return (
    <div
      style={{
        position: "absolute",
        top,
        ...side,
        width,
        height,
        background: color,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "0 2px 3px rgba(0,0,0,0.18)",
      }}
    />
  );
}

/** Tamanho da letra que cabe na largura, considerando o tamanho do título. */
export function fitSize(text: string, max: number, min: number, charsAtMax: number) {
  if (text.length <= charsAtMax) return max;
  return Math.max(min, Math.floor((max * charsAtMax) / text.length));
}

export function FooterCta({ size = 44 }: { size?: number }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontFamily: "Cond", fontWeight: 700 }}>
      <div style={{ color: C.ipe, fontSize: size, letterSpacing: 0.5 }}>{`Monte o seu em ${siteHost()}`}</div>
      <div style={{ color: C.roxoSoft, fontSize: size * 0.62, fontWeight: 600, marginTop: 6 }}>{site.hashtag}</div>
    </div>
  );
}

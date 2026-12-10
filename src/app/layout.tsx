import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { site, siteUrl } from "@/lib/site";
import "./globals.css";

const marker = localFont({
  src: "./fonts/permanent-marker.woff2",
  variable: "--ff-marker",
  display: "swap",
});

const barlow = localFont({
  src: [
    { path: "./fonts/barlow-400.woff2", weight: "400" },
    { path: "./fonts/barlow-500.woff2", weight: "500" },
    { path: "./fonts/barlow-600.woff2", weight: "600" },
    { path: "./fonts/barlow-700.woff2", weight: "700" },
  ],
  variable: "--ff-barlow",
  display: "swap",
});

const barlowCond = localFont({
  src: [
    { path: "./fonts/barlow-condensed-500.woff2", weight: "500" },
    { path: "./fonts/barlow-condensed-600.woff2", weight: "600" },
    { path: "./fonts/barlow-condensed-700.woff2", weight: "700" },
  ],
  variable: "--ff-cond",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${site.name}: ${site.project}`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: site.name,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#2a0e25",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${marker.variable} ${barlow.variable} ${barlowCond.variable}`}>
      <body>
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-5 sm:px-8">
          <Link href="/" className="font-cond text-lg font-semibold leading-tight text-white/90 hover:text-white">
            {site.artist}
            <span className="block text-sm font-medium text-ipe-roxo-soft">{site.project}</span>
          </Link>
          <nav className="flex gap-5 font-cond text-base font-semibold">
            <Link href="/ranking-geral" className="text-white/80 underline-offset-4 hover:text-white hover:underline">
              Ranking dos fãs
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-5 pb-10 font-cond text-sm text-white/45 sm:px-8">
          {site.disclaimer}
        </footer>
      </body>
    </html>
  );
}

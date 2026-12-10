"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconChat, IconDownload, IconEdit, IconLink, IconStory } from "@/components/icons";
import { getMyRanking } from "@/lib/client-storage";
import { site } from "@/lib/site";

type Props = {
  slug: string;
  name: string;
  top3: string[];
  url: string;
  /** Acabou de salvar: já sabemos que é o dono, mesmo antes de ler o navegador. */
  justSaved: boolean;
};

export function ShareActions({ slug, name, top3, url, justSaved }: Props) {
  const [isOwner, setIsOwner] = useState(justSaved);
  const [toast, setToast] = useState<string | null>(null);
  const [storyHelp, setStoryHelp] = useState(false);
  const blobRef = useRef<Blob | null>(null);
  const storyUrl = `/r/${slug}/story`;

  useEffect(() => {
    setIsOwner(Boolean(getMyRanking(slug)));
    // Baixa a imagem do story antes do clique: o compartilhamento nativo
    // do celular precisa abrir logo após o toque, sem esperar download.
    const t = window.setTimeout(() => {
      fetch(storyUrl)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => {
          blobRef.current = b;
        })
        .catch(() => {});
    }, 600);
    return () => window.clearTimeout(t);
  }, [slug, storyUrl]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const shareText = isOwner
    ? `Meu ranking das guias de ${site.project}:\n${top3.map((t, i) => `${i + 1}º ${t}`).join("\n")}\n\nMonte o seu e veja quanto a gente combina:`
    : `Olha o ranking de ${name} das guias de ${site.project}:\n${top3.map((t, i) => `${i + 1}º ${t}`).join("\n")}\n\nMonte o seu:`;

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setToast("Link copiado");
    } catch {
      setToast("Não deu para copiar. Segure o dedo no endereço para copiar.");
    }
  }

  function downloadBlob(blob: Blob) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ranking-guias-${slug}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  async function shareStory() {
    // Copia o link já no toque, para colar no adesivo de link do story.
    navigator.clipboard?.writeText(url).catch(() => {});
    setStoryHelp(true);

    let blob = blobRef.current;
    if (!blob) {
      const res = await fetch(storyUrl);
      blob = res.ok ? await res.blob() : null;
      blobRef.current = blob;
    }
    if (!blob) {
      setToast("Não foi possível gerar a imagem. Tente de novo.");
      return;
    }
    const file = new File([blob], `ranking-guias-${slug}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        if ((err as DOMException).name === "AbortError") return;
      }
    }
    downloadBlob(blob);
    setToast("Imagem baixada");
  }

  return (
    <div>
      {!isOwner && (
        <div className="mb-8 border-l-4 border-ipe pl-4">
          <p className="font-cond text-2xl font-bold leading-tight">Combina com o seu gosto?</p>
          <p className="mt-1 text-white/75">Monte o seu ranking e veja a porcentagem de compatibilidade com {name}.</p>
          <Link href={`/rankear?convite=${slug}`} className="btn btn-primary mt-4">
            Fazer o meu e comparar
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button type="button" onClick={shareStory} className={`btn ${isOwner ? "btn-primary" : "btn-ghost"} w-full`}>
          <IconStory /> Postar no story
        </button>
        <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={`btn ${isOwner ? "btn-pink" : "btn-ghost"} w-full`}>
          <IconChat /> Mandar no WhatsApp
        </a>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={copyLink} className="btn btn-ghost !px-3 !text-base">
            <IconLink /> Copiar link
          </button>
          <a href={storyUrl} download={`ranking-guias-${slug}.png`} className="btn btn-ghost !px-3 !text-base">
            <IconDownload /> Baixar imagem
          </a>
        </div>
        {isOwner && (
          <Link href={`/rankear?editar=${slug}`} className="btn btn-ghost">
            <IconEdit /> Editar ranking
          </Link>
        )}
      </div>

      {storyHelp && (
        <p className="mt-4 text-sm text-white/70">
          No Instagram, escolha <strong className="text-white">Story</strong> e use o adesivo de link: o endereço já está copiado,
          é só colar.
        </p>
      )}

      <p role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-5">
        {toast && <span className="rounded-[3px] bg-ipe px-4 py-2 font-cond text-lg font-semibold text-ink shadow-lg">{toast}</span>}
      </p>
    </div>
  );
}

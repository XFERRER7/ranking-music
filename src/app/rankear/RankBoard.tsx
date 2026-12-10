"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToParentElement, restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { CSS } from "@dnd-kit/utilities";
import { IconClose, IconDown, IconGrip, IconPlay, IconUp } from "@/components/icons";
import { clearDraft, getDraft, getMyRanking, saveDraft, saveMyRanking } from "@/lib/client-storage";
import { site, youtubeSearchUrl } from "@/lib/site";

export type BoardSong = {
  id: number;
  title: string;
  guiaNumber: number;
  youtubeId: string | null;
  releasedIn: string | null;
};

type Props = {
  songs: BoardSong[];
  initialOrder: number[];
  initialName: string;
  invite: { slug: string; name: string } | null;
  editSlug: string | null;
};

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function RankBoard({ songs, initialOrder, initialName, invite, editSlug }: Props) {
  const router = useRouter();
  const byId = useMemo(() => new Map(songs.map((s) => [s.id, s])), [songs]);
  const [order, setOrder] = useState<number[]>(initialOrder);
  const [name, setName] = useState(initialName);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [editBlocked, setEditBlocked] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<BoardSong | null>(null);
  const [lastMoved, setLastMoved] = useState<number | null>(null);
  const dndId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  // Recupera rascunho (ou o token de edição) guardado no aparelho.
  useEffect(() => {
    if (editSlug) {
      const mine = getMyRanking(editSlug);
      if (mine) setEditToken(mine.token);
      else setEditBlocked(true);
    } else {
      const draft = getDraft();
      const valid =
        draft &&
        draft.order.length === initialOrder.length &&
        draft.order.every((id) => byId.has(id)) &&
        new Set(draft.order).size === draft.order.length;
      if (valid) {
        setOrder(draft.order);
        if (!initialName && draft.name) setName(draft.name);
      }
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Salva rascunho a cada mudança para ninguém perder o trabalho se fechar a aba.
  useEffect(() => {
    if (!ready || editSlug) return;
    saveDraft({ order, name, invite: invite?.slug ?? null });
  }, [order, name, ready, editSlug, invite]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const titleOf = (id: string | number) => byId.get(Number(id))?.title ?? "";
  const posOf = (id: string | number) => order.indexOf(Number(id)) + 1;

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Você pegou ${titleOf(active.id)}, na posição ${posOf(active.id)}.`,
    onDragOver: ({ active, over }) =>
      over ? `${titleOf(active.id)} está sobre a posição ${posOf(over.id)}.` : `${titleOf(active.id)} fora da lista.`,
    onDragEnd: ({ active, over }) =>
      over ? `${titleOf(active.id)} foi para a posição ${posOf(over.id)}.` : `${titleOf(active.id)} voltou ao lugar.`,
    onDragCancel: ({ active }) => `Movimento cancelado. ${titleOf(active.id)} voltou ao lugar.`,
  };

  function onDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    setOrder((current) => {
      const from = current.indexOf(Number(active.id));
      const to = current.indexOf(Number(over.id));
      return arrayMove(current, from, to);
    });
    setLastMoved(Number(active.id));
  }

  function move(id: number, delta: number) {
    setOrder((current) => {
      const from = current.indexOf(id);
      const to = Math.min(current.length - 1, Math.max(0, from + delta));
      return from === to ? current : arrayMove(current, from, to);
    });
    setLastMoved(id);
  }

  async function submit() {
    setError(null);
    if (name.trim().length < 2) {
      setError("Escreva seu nome antes de salvar.");
      nameRef.current?.focus();
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(editSlug ? `/api/rankings/${editSlug}` : "/api/rankings", {
        method: editSlug ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          order,
          invite: invite?.slug ?? null,
          editToken: editToken ?? undefined,
          website: honeypotRef.current?.value || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { slug?: string; editToken?: string; error?: string };
      if (!res.ok || !data.slug) {
        setError(data.error ?? "Não foi possível salvar. Tente de novo.");
        setSaving(false);
        return;
      }
      saveMyRanking({
        slug: data.slug,
        token: data.editToken ?? editToken ?? "",
        name: name.trim(),
        createdAt: new Date().toISOString(),
      });
      if (!editSlug) clearDraft();
      router.push(`/r/${data.slug}?${editSlug ? "editado" : "novo"}=1`);
    } catch {
      setError("Sem conexão. Confira sua internet e tente de novo.");
      setSaving(false);
    }
  }

  if (editBlocked) {
    return (
      <div className="mx-auto mt-12 max-w-lg">
        <h1 className="font-cond text-4xl font-bold leading-none">Não dá pra editar daqui</h1>
        <p className="mt-4 text-white/80">
          A edição só funciona no celular ou computador onde o ranking foi criado. Você pode montar um ranking novo aqui.
        </p>
        <a href="/rankear" className="btn btn-primary mt-6">
          Montar um ranking novo
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl pb-36">
      <div className="mt-8">
        <h1 className="font-cond text-[2.6rem] font-bold leading-[0.95] sm:text-6xl">
          {editSlug ? "Edite seu ranking" : "Coloque as guias na sua ordem"}
        </h1>
        <p className="mt-3 max-w-prose text-white/80">
          A primeira da lista é a sua favorita. Arraste pela alça <IconGrip className="inline size-4 align-[-2px]" /> ou use as
          setas.{" "}
          {!editSlug && "A lista começa embaralhada para ninguém sair com a ordem do álbum."}
        </p>
        {invite && (
          <p className="mt-4 border-l-4 border-ipe-roxo pl-3 font-cond text-lg font-semibold text-ipe-roxo-soft">
            No fim, você vê quanto seu ranking combina com o de {invite.name}.
          </p>
        )}
      </div>

      <div className="mt-6">
        <label htmlFor="nome" className="font-cond text-base font-semibold text-white/85">
          Seu nome
        </label>
        <input
          id="nome"
          ref={nameRef}
          className="field mt-1.5"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={30}
          autoComplete="given-name"
          placeholder="Como você quer aparecer no ranking"
        />
        <input ref={honeypotRef} name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </div>

      <div className="sheet -mx-3 mt-8 -rotate-[0.6deg] px-1.5 pb-4 pt-8 sm:mx-0 sm:px-5">
        <span className="tape -left-3 -top-3 -rotate-[22deg]" aria-hidden />
        <span className="tape -right-4 -top-2 rotate-[16deg]" aria-hidden />
        <div className="flex items-baseline justify-between gap-4 px-2 pb-2">
          <p className="min-w-0 font-marker text-xl leading-tight">{name.trim() ? `Ranking de ${name.trim()}` : "Meu ranking"}</p>
          <p className="hidden shrink-0 font-marker text-sm text-ink-soft sm:block">{site.setlistHeader}</p>
        </div>

        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragEnd={onDragEnd}
          accessibility={{
            announcements,
            screenReaderInstructions: {
              draggable:
                "Para mover, aperte espaço ou enter. Use as setas para cima e para baixo. Aperte espaço de novo para soltar ou esc para cancelar.",
            },
          }}
        >
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <ol>
              {order.map((id, index) => {
                const song = byId.get(id)!;
                return (
                  <SortableRow
                    key={id}
                    song={song}
                    position={index + 1}
                    total={order.length}
                    highlight={lastMoved === id}
                    onMove={move}
                    onPlay={() => setPlaying(song)}
                  />
                );
              })}
            </ol>
          </SortableContext>
        </DndContext>
      </div>

      {!editSlug && (
        <button
          type="button"
          onClick={() => setOrder(shuffle(order))}
          className="mt-5 font-cond text-base font-semibold text-white/70 underline underline-offset-4 hover:text-white"
        >
          Embaralhar de novo
        </button>
      )}

      {/* Barra fixa para salvar */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-stage via-stage/95 to-stage/0 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-2">
          {error && (
            <p role="alert" className="rounded-[3px] bg-ipe-roxo px-3 py-2 font-cond text-base font-semibold text-white">
              {error}
            </p>
          )}
          <button type="button" onClick={submit} disabled={saving || !ready} className="btn btn-primary w-full">
            {saving ? "Salvando..." : editSlug ? "Salvar alterações" : "Salvar meu ranking"}
          </button>
        </div>
      </div>

      {playing && <PlayerSheet song={playing} onClose={() => setPlaying(null)} />}
    </div>
  );
}

function SortableRow({
  song,
  position,
  total,
  highlight,
  onMove,
  onPlay,
}: {
  song: BoardSong;
  position: number;
  total: number;
  highlight: boolean;
  onMove: (id: number, delta: number) => void;
  onPlay: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: song.id,
  });
  const podium = position <= 3;
  const playClass =
    "inline-flex h-7 items-center gap-1 rounded-full bg-ink px-2.5 font-semibold text-white hover:bg-ipe-roxo";

  const style: React.CSSProperties = {
    transform: `${CSS.Translate.toString(transform) ?? ""}${isDragging ? " rotate(-1.5deg) scale(1.02)" : ""}`,
    transition,
    zIndex: isDragging ? 20 : undefined,
  };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`relative flex items-center gap-1.5 border-b border-dashed border-ink/12 py-2 pl-0.5 pr-0 sm:gap-3 sm:px-2 ${
        isDragging ? "rounded-[3px] bg-white shadow-[0_14px_30px_-10px_rgba(40,0,30,0.45)]" : ""
      } ${highlight && !isDragging ? "bg-ipe/15" : ""} ${position === 3 ? "border-b-2 border-ink/25" : ""}`}
    >
      <span
        className={`w-7 shrink-0 text-right font-marker tabular-nums sm:w-10 ${
          podium ? "text-[1.6rem] text-ipe-roxo" : "text-lg text-ink-soft"
        }`}
        aria-label={`Posição ${position}`}
      >
        {position}
      </span>

      <div className="min-w-0 flex-1">
        <p className={`font-marker leading-tight ${podium ? "text-[1.22rem] sm:text-[1.45rem]" : "text-[1.06rem] sm:text-[1.2rem]"}`}>
          {song.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-cond text-[0.95rem] font-medium">
          <span className="text-ink-soft">Guia {song.guiaNumber}</span>
          {song.youtubeId ? (
            <button type="button" onClick={onPlay} className={playClass} aria-label={`Ouvir ${song.title}`}>
              <IconPlay className="size-3" /> Ouvir
            </button>
          ) : (
            <a
              href={youtubeSearchUrl(song.title)}
              target="_blank"
              rel="noopener noreferrer"
              className={playClass}
              aria-label={`Ouvir ${song.title} no YouTube (abre em nova aba)`}
            >
              <IconPlay className="size-3" /> Ouvir
            </a>
          )}
          {song.releasedIn && <span className="text-ipe-roxo">no {song.releasedIn}</span>}
        </div>
      </div>

      <div className="flex shrink-0 flex-col">
        <button
          type="button"
          onClick={() => onMove(song.id, -1)}
          disabled={position === 1}
          className="grid h-[22px] w-9 place-items-center text-ink-soft hover:text-ink disabled:opacity-25"
          aria-label={`Subir ${song.title}`}
        >
          <IconUp />
        </button>
        <button
          type="button"
          onClick={() => onMove(song.id, 1)}
          disabled={position === total}
          className="grid h-[22px] w-9 place-items-center text-ink-soft hover:text-ink disabled:opacity-25"
          aria-label={`Descer ${song.title}`}
        >
          <IconDown />
        </button>
      </div>

      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Arrastar ${song.title}`}
        className={`grid h-12 w-10 shrink-0 cursor-grab touch-none place-items-center rounded-[3px] text-ink/70 hover:bg-ink/5 active:cursor-grabbing ${
          isDragging ? "bg-ipe text-ink" : ""
        }`}
      >
        <IconGrip />
      </button>
    </li>
  );
}

function PlayerSheet({ song, onClose }: { song: BoardSong; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-label={`Ouvindo ${song.title}`}
      className="fixed inset-x-0 bottom-0 z-40 border-t-4 border-ipe bg-stage-2 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-20px_40px_rgba(0,0,0,0.5)]"
    >
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between gap-3 pb-3">
          <p className="font-cond text-lg font-semibold">
            Guia {song.guiaNumber}: <span className="font-marker font-normal">{song.title}</span>
          </p>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center text-white/80 hover:text-white" aria-label="Fechar player">
            <IconClose />
          </button>
        </div>
        <div className="aspect-video w-full overflow-hidden rounded-[3px] bg-black">
          <iframe
            className="size-full"
            src={`https://www.youtube-nocookie.com/embed/${song.youtubeId}?autoplay=1&rel=0`}
            title={song.title}
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getDraft, getMyRankings, type MyRanking } from "@/lib/client-storage";

export function StartForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [mine, setMine] = useState<MyRanking | null>(null);
  const [hasDraft, setHasDraft] = useState(false);

  useEffect(() => {
    setMine(getMyRankings()[0] ?? null);
    const draft = getDraft();
    setHasDraft(Boolean(draft));
    if (draft?.name) setName(draft.name);
  }, []);

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Escreva seu nome para começar.");
      return;
    }
    router.push(`/rankear?nome=${encodeURIComponent(name.trim())}`);
  }

  return (
    <div>
      <form onSubmit={start} className="flex flex-col gap-3 sm:flex-row" noValidate>
        <label htmlFor="start-name" className="sr-only">
          Seu nome
        </label>
        <input
          id="start-name"
          className="field sm:max-w-xs"
          placeholder="Seu nome"
          value={name}
          maxLength={30}
          autoComplete="given-name"
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          aria-describedby="start-help"
        />
        <button type="submit" className="btn btn-primary shrink-0">
          {hasDraft ? "Continuar meu ranking" : "Começar meu ranking"}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 font-cond text-base font-semibold text-ipe">
          {error}
        </p>
      )}
      <p id="start-help" className="mt-3 max-w-md text-sm text-white/55">
        Seu nome aparece no ranking que você compartilhar e na lista de rankings recentes.
      </p>
      {mine && (
        <p className="mt-4 font-cond text-lg font-semibold">
          <Link href={`/r/${mine.slug}`} className="text-ipe underline underline-offset-4 hover:text-white">
            Ver o ranking que você já fez
          </Link>
        </p>
      )}
    </div>
  );
}

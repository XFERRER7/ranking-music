import Link from "next/link";

export default function RankingNotFound() {
  return (
    <div className="mx-auto mt-16 max-w-lg">
      <h1 className="font-cond text-5xl font-bold leading-none">Esse ranking não existe</h1>
      <p className="mt-4 text-white/75">O link pode estar incompleto ou o ranking foi removido. Monte o seu em poucos minutos.</p>
      <Link href="/rankear" className="btn btn-primary mt-6">
        Montar meu ranking
      </Link>
    </div>
  );
}

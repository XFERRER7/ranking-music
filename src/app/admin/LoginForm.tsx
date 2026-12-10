"use client";

import { useActionState } from "react";
import { login } from "./actions";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mt-6 flex max-w-sm flex-col gap-3">
      <label htmlFor="password" className="font-cond text-base font-semibold text-white/85">
        Senha do admin
      </label>
      <input id="password" name="password" type="password" required className="field" autoComplete="current-password" />
      {error && (
        <p role="alert" className="font-cond text-base font-semibold text-ipe">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

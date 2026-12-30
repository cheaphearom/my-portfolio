"use client";

import { useActionState } from "react";
import { login } from "./actions";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-white/10 bg-night px-3 py-2.5 text-sm normal-case tracking-normal text-bone transition-colors hover:border-white/20 focus:border-blood focus:outline-none focus:ring-2 focus:ring-blood/25";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);

  return (
    <form action={action} className="space-y-5">
      <label className="block text-xs font-medium uppercase tracking-[0.12em] text-smoke">
        Email
        <input name="email" type="email" autoComplete="username" required className={inputClass} />
      </label>

      <label className="block text-xs font-medium uppercase tracking-[0.12em] text-smoke">
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </label>

      {state?.error ? (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200 light:text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-blood px-4 py-2.5 text-sm font-semibold text-snow transition-colors hover:brightness-110 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

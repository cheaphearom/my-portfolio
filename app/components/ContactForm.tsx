"use client";

import { useActionState } from "react";
import { sendMessage } from "../actions/contact";

const inputClass =
  "mt-2 w-full border-0 border-b border-white/20 bg-transparent px-0 py-2.5 text-bone placeholder:text-smoke/60 focus:border-blood focus:outline-none focus:ring-0";

export default function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, undefined);

  if (state?.ok) {
    return (
      <p role="status" className="border border-blood/60 p-5 text-lg">
        Thanks, your message was sent. I’ll get back to you soon.
      </p>
    );
  }

  const errors = state?.fieldErrors;

  return (
    <form action={action} className="space-y-5" noValidate>
      <label className="block text-xs font-medium uppercase tracking-[0.14em] text-smoke">
        Name
        <input name="name" autoComplete="name" required className={inputClass} />
        {errors?.name ? <span className="mt-1 block text-sm normal-case tracking-normal text-red-400">{errors.name}</span> : null}
      </label>

      <label className="block text-xs font-medium uppercase tracking-[0.14em] text-smoke">
        Email
        <input name="email" type="email" autoComplete="email" required className={inputClass} />
        {errors?.email ? <span className="mt-1 block text-sm normal-case tracking-normal text-red-400">{errors.email}</span> : null}
      </label>

      <label className="block text-xs font-medium uppercase tracking-[0.14em] text-smoke">
        Message
        <textarea name="message" rows={5} required className={inputClass} />
        {errors?.message ? <span className="mt-1 block text-sm normal-case tracking-normal text-red-400">{errors.message}</span> : null}
      </label>

      {/* Honeypot: hidden from people, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state?.error ? (
        <p role="alert" className="text-sm normal-case tracking-normal text-red-400">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="bg-blood px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#ff2a24] disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { darkField, orangeButton } from "@/components/ui";
import { submitSponsorInquiry } from "./actions";

const field = darkField;
const label = "block font-semibold text-white";

export default function SponsorApplyForm() {
  const [state, formAction, pending] = useActionState(submitSponsorInquiry, {
    ok: false,
    error: null,
  });
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.ok) successRef.current?.focus();
  }, [state.ok]);

  // Sending it this way keeps what they typed if there's a mistake to fix
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  if (state.ok) {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-2xl bg-[#146E6E] p-6 text-white">
        <p className="text-2xl font-bold">Thanks for reaching out!</p>
        <p className="mt-1">
          We&apos;ll be in touch soon to talk through sponsorship options.
        </p>
      </div>
    );
  }

  const invalid = state.error ? true : undefined;
  const described = state.error ? "sponsor-error" : undefined;

  return (
    <form action={formAction} onSubmit={send} className="flex flex-col gap-5">
      <p>
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">required</span> are required.
      </p>
      <label className={label}>
        <span>
          Organization name <span aria-hidden="true">*</span>
        </span>
        <input name="organization" required autoComplete="organization" aria-invalid={invalid} aria-describedby={described} className={field} />
      </label>
      <label className={label}>
        <span>
          Contact name <span aria-hidden="true">*</span>
        </span>
        <input name="contact_name" required autoComplete="name" aria-invalid={invalid} aria-describedby={described} className={field} />
      </label>
      <label className={label}>
        <span>
          Email <span aria-hidden="true">*</span>
        </span>
        <input name="email" type="email" required autoComplete="email" aria-invalid={invalid} aria-describedby={described} className={field} />
      </label>
      <label className={label}>
        Phone (optional)
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <label className={label}>
        Anything else you&apos;d like us to know? (optional)
        <textarea name="message" rows={3} className={field} />
      </label>
      {state.error && (
        <p id="sponsor-error" role="alert" className="rounded-xl bg-[#FFE3D9] px-4 py-3 font-semibold text-[#7E2A11]">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className={`${orangeButton} self-start`}
      >
        {pending ? "Submitting…" : "Send sponsor inquiry"}
      </button>
    </form>
  );
}

"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { signupMember } from "../app/join/actions";
import { darkField, orangeButton } from "@/components/ui";

const field = darkField;
const label = "block font-semibold text-white";

export default function JoinForm() {
  const [state, formAction, pending] = useActionState(signupMember, {
    ok: false,
    error: null,
  });
  const successRef = useRef<HTMLDivElement>(null);

  // Move focus to the confirmation so screen reader users hear it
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
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-2xl bg-[#146E6E] p-6 text-white"
      >
        <p className="text-2xl font-bold">You&apos;re on the list!</p>
        <p className="mt-1">
          Welcome to <span className="font-shpe">SHPE</span> LAMC. Keep an eye on your
          email for next steps.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={send} className="flex flex-col gap-5">
      <p>
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">required</span> are required.
      </p>
      <label className={label}>
        <span>
          Full name <span aria-hidden="true">*</span>
        </span>
        <input
          name="full_name"
          required
          autoComplete="name"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "join-error" : undefined}
          className={field}
        />
      </label>
      <label className={label}>
        <span>
          Email <span aria-hidden="true">*</span>
        </span>
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "join-error" : undefined}
          className={field}
        />
      </label>
      <label className={label}>
        <span>
          Student ID <span aria-hidden="true">*</span>
        </span>
        <input name="student_id" required inputMode="numeric" autoComplete="off" aria-describedby="sid-help" className={field} />
        <span id="sid-help" className="mt-1.5 block font-normal text-[#C9D8EC]">
          You&apos;ll also use this with your email to sign in to the SHPE Arcade leaderboards.
        </span>
      </label>
      {state.error && (
        <p id="join-error" role="alert" className="rounded-xl bg-[#FFE3D9] px-4 py-3 font-semibold text-[#7E2A11]">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className={`${orangeButton} justify-self-start self-start`}
      >
        {pending ? "Joining…" : "Join SHPE LAMC"}
      </button>
    </form>
  );
}

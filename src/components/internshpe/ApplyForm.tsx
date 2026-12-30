"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { submitInternApplication } from "@/app/internshpe/actions";
import { INTERNSHPE as I, INTERN_ROLES } from "@/lib/internshpe";
import css from "./internshpe.module.css";

const FILTERS = ["All", "Leadership", "Media", "Operations"];
const field =
  "mt-1.5 w-full rounded-xl border-[1.5px] !border-[#7FBFC0] bg-[#001A20] px-3.5 py-3 text-base font-normal text-white placeholder:!text-[#A9D3D3]";
const label = "block font-semibold text-white";
const Star = () => <span aria-hidden="true"> *</span>;

/**
 * The open roles list and the application form share one state, so tapping
 * "Apply" on a role picks that role in the form below. Whatever is passed as
 * children sits between the two.
 */
export default function ApplyForm({
  status,
  children,
}: {
  status: "before" | "open" | "closed";
  children: ReactNode;
}) {
  const [filter, setFilter] = useState("All");
  const [role, setRole] = useState<string>(INTERN_ROLES[0].key);
  const [state, formAction, pending] = useActionState(submitInternApplication, { ok: false, error: null });
  const doneRef = useRef<HTMLHeadingElement>(null);
  const roleRef = useRef<HTMLSelectElement>(null);
  const applyRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so screen reader users hear it
  useEffect(() => {
    if (state.ok) doneRef.current?.focus();
  }, [state.ok]);

  // Sending it this way keeps everything they typed if there's a mistake to fix
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  function pick(key: string) {
    setRole(key);
    const target = roleRef.current ?? applyRef.current;
    target?.scrollIntoView({ block: "center" });
    target?.focus({ preventScroll: true });
  }

  const roles = INTERN_ROLES.filter((r) => filter === "All" || r.team === filter);

  return (
    <>
      <section id="apply" aria-labelledby="roles-title" className="mx-auto max-w-6xl scroll-mt-20 px-4 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <h2 id="roles-title" className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Open roles
          </h2>
          <div role="group" aria-label="Filter roles" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`min-h-11 rounded-full border-2 border-[#6FDCD3] px-5 font-semibold ${
                  filter === f ? "bg-[#6FDCD3] text-[#00262D]" : "bg-[#001A20] text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <ul className="mt-6 flex flex-col gap-4">
          {roles.map((r) => (
            <li
              key={r.key}
              className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[22px] bg-[#063C45] px-6 py-5 shadow-[0_6px_0_#1C7C7A]"
            >
              <div className="flex-[1_1_260px]">
                <h3 className="text-xl font-bold text-white sm:text-[22px]">{r.name} InternSHPE</h3>
                <p className="text-[15px] text-[#A9D3D3]">{r.team}, LAMC campus</p>
              </div>
              <p className="flex-[2_1_280px] text-lg">{r.does}</p>
              <button
                type="button"
                onClick={() => pick(r.key)}
                aria-label={`Apply for ${r.name} InternSHPE`}
                className={`${css.push} min-h-12 rounded-full bg-[#6FDCD3] px-6 font-bold text-[#00262D] shadow-[0_5px_0_#2C8F88]`}
              >
                Apply
              </button>
            </li>
          ))}
        </ul>
      </section>

      {children}

      <section aria-labelledby="apply-title" className="bg-[#00262D]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[2fr_3fr]">
          <div>
            <h2
              id="apply-title"
              ref={applyRef}
              tabIndex={-1}
              className="text-4xl font-extrabold leading-tight tracking-tight text-white focus:outline-none sm:text-6xl"
            >
              Apply right here
            </h2>
            <p className="mt-4 text-lg">No experience needed. We care more about why you want it.</p>
            <ul className="mt-5 flex flex-col gap-1 text-lg">
              <li><strong className="text-white">{I.opensLabel}:</strong> applications open</li>
              <li><strong className="text-white">{I.closesLabel}:</strong> last day to apply</li>
              <li><strong className="text-white">{I.interviews}:</strong> interviews and picks</li>
              <li><strong className="text-white">{I.starts}:</strong> first day</li>
            </ul>
          </div>

          <div className="rounded-[28px] bg-[#063C45] p-6 shadow-[0_10px_0_#1C7C7A] sm:p-8">
            {state.ok ? (
              <div role="status">
                <h3 ref={doneRef} tabIndex={-1} className="text-3xl font-bold text-white focus:outline-none">
                  Got it. Thanks for applying!
                </h3>
                <p className="mt-2 text-lg">
                  The board has your application. We will email you about an interview the week of {I.interviews}.
                </p>
              </div>
            ) : status !== "open" ? (
              <div>
                <h3 className="text-3xl font-bold text-white">
                  {status === "before" ? `Applications open ${I.opensLabel}` : "Applications are closed"}
                </h3>
                <p className="mt-2 text-lg">
                  {status === "before"
                    ? "Pick the role you want, then come back that day and the form will be right here."
                    : `They closed ${I.closesLabel}. We run InternSHPE every spring, so catch the next one.`}
                </p>
              </div>
            ) : (
              <form action={formAction} onSubmit={send} className="grid gap-5 sm:grid-cols-2">
                <p className="text-[15px] sm:col-span-2">
                  Fields marked <span aria-hidden="true">*</span>
                  <span className="sr-only">required</span> are required.
                </p>
                <label className={label}>
                  Full name<Star />
                  <input name="full_name" required maxLength={120} autoComplete="name" className={field} />
                </label>
                <label className={label}>
                  Email<Star />
                  <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
                </label>
                <label className={`${label} sm:col-span-2`}>
                  Major
                  <input name="major" maxLength={120} className={field} />
                </label>
                <label className={label}>
                  First choice<Star />
                  <select
                    ref={roleRef}
                    name="first_choice"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className={field}
                  >
                    {INTERN_ROLES.map((r) => (
                      <option key={r.key} value={r.key}>{r.name}</option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Second choice
                  <select name="second_choice" defaultValue="" className={field}>
                    <option value="">No second choice</option>
                    {INTERN_ROLES.map((r) => (
                      <option key={r.key} value={r.key}>{r.name}</option>
                    ))}
                  </select>
                </label>
                <label className={`${label} sm:col-span-2`}>
                  Why do you want this role?<Star />
                  <textarea name="why" required rows={5} maxLength={4000} className={field} />
                </label>
                <label className="flex items-start gap-3 sm:col-span-2">
                  <input type="checkbox" name="agree" required className="mt-1 h-6 w-6 shrink-0 accent-[#FF652F]" />
                  <span>
                    I can give {I.time} from February to April. I know it is unpaid, and finishing does not
                    guarantee a board seat.<Star />
                  </span>
                </label>
                {/* Spam trap: people never see this, bots fill it in */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Leave this empty
                    <input name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                {state.error && (
                  <p role="alert" className="rounded-xl bg-[#FFE3D9] px-4 py-3 font-semibold text-[#7E2A11] sm:col-span-2">
                    {state.error}
                  </p>
                )}
                <button
                  disabled={pending}
                  className={`${css.push} min-h-[52px] justify-self-start rounded-full bg-[#C8451F] px-8 font-bold text-white shadow-[0_6px_0_#7E2A11] disabled:cursor-wait disabled:opacity-70`}
                >
                  {pending ? "Sending…" : "Send application"}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { requestPasswordReset } from "./actions";

export const metadata: Metadata = { title: "Reset Password" };

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/login/forgot-password">) {
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : null;
  const sent = params.sent === "1";

  return (
    <div className="-mb-16 bg-[#001433] pb-24">
      <PageHeader
        title="Reset your password"
        subtitle="We'll email you a link to set a new password."
      />
      <div className="mx-auto max-w-md px-4 py-12">
        {sent ? (
          <div className="rounded-[28px] bg-white p-8 text-center">
            <p className="text-sm font-semibold text-navy">
              If that email has an account, a reset link is on its way. Check
              your inbox (and spam folder).
            </p>
            <Link href="/login" className="mt-4 inline-block text-sm font-bold text-teal underline">
              Back to login
            </Link>
          </div>
        ) : (
          <form
            action={requestPasswordReset}
            className="flex flex-col gap-4 rounded-[28px] bg-white p-8"
          >
            {error && (
              <p role="alert" className="rounded-lg bg-pink/10 px-3 py-2 text-sm font-semibold text-pink">
                {error}
              </p>
            )}
            <label className="flex flex-col gap-1 text-sm font-semibold text-navy">
              Email
              <input
                type="email"
                name="email"
                required
                className="min-h-12 rounded-xl border px-3.5 py-2 text-base font-normal"
              />
            </label>
            <button
              type="submit"
              className="mt-2 rounded-full bg-orange px-6 py-3 text-sm font-bold text-white hover:opacity-90"
            >
              Send reset link
            </button>
            <p className="text-center text-sm text-navy/70">
              <Link href="/login" className="font-bold text-teal underline">
                Back to login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
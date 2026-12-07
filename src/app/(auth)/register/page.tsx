"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { registerUserAction } from "@/actions/auth.actions";
import type { ActionResult } from "@/types";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
    >
      {pending ? "Creating Account..." : "Create Account"}
    </button>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [state, formAction] = useActionState<ActionResult | null, FormData>(
    registerUserAction,
    null
  );

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push("/login");
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [state?.success, router]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Create an Account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Join Athletix to track orders and write verified reviews
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div>
          <label
            htmlFor="reg-name"
            className="block text-sm font-medium text-slate-700"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            name="name"
            type="text"
            required
            aria-describedby="reg-name-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {state?.fieldErrors?.name && (
            <p
              id="reg-name-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.name[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            aria-describedby="reg-email-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {state?.fieldErrors?.email && (
            <p
              id="reg-email-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.email[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="reg-password"
            name="password"
            type="password"
            required
            aria-describedby="reg-password-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {state?.fieldErrors?.password && (
            <p
              id="reg-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="block text-sm font-medium text-slate-700"
          >
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            required
            aria-describedby="reg-confirm-error"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
          />
          {state?.fieldErrors?.confirmPassword && (
            <p
              id="reg-confirm-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>

        {state?.message && (
          <p
            role="alert"
            className={`rounded-lg px-3 py-2 text-sm ${
              state.success
                ? "bg-emerald-50 text-emerald-800"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {state.message}
          </p>
        )}

        <SubmitButton />
      </form>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-sky-700 hover:underline"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
}

"use client";

// ------------------------------------------------------------
// /login — staff sign-in.
//
// Flow:
//   1. User submits email + password.
//   2. POST /api/auth/login checks them with bcrypt.
//   3. We save the returned JWT in localStorage.
//   4. router.replace("/admin") sends them to the dashboard.
//
// The API only returns a token; it never sets a cookie. That makes
// this a pure client-side session, which is simple to learn but has
// trade-offs explained in docs/STEP-07-EXPLAINED.md.
// ------------------------------------------------------------

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/SiteHeader";
import { apiRequest, getToken, saveToken } from "@/lib/api";

// Demo convenience only. Change these in backend/.env before using
// the project for anything real, and clear these defaults.
const DEMO_EMAIL = "admin@zephyr.in";
const DEMO_PASSWORD = "Admin@123";

const FIELD_CLASS =
  "w-full rounded-xl border border-linen-300 bg-porcelain px-4 py-3 text-sm text-cocoa-900 placeholder:text-linen-400 outline-none transition focus:border-cherry-500 focus:ring-4 focus:ring-cherry-500/15";

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | submitting | error
  const [error, setError] = useState("");

  // If a token already exists, skip the form. The API still verifies
  // the token when the dashboard loads, so an expired token will be
  // rejected there and the user will be sent back here.
  useEffect(() => {
    if (getToken()) {
      router.replace("/admin");
    }
  }, [router]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));

    if (error) setError("");
    if (status === "error") setStatus("idle");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email || !password) {
      setStatus("error");
      setError("Enter both your email and password.");
      return;
    }

    setStatus("submitting");
    setError("");

    try {
      const result = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });

      if (!result.ok) {
        setStatus("error");
        setError(result.data.message || "Login failed. Please try again.");
        return;
      }

      // Store the token, then navigate. replace() keeps the login
      // page out of the browser history, so "back" does not return
      // to a form the user already completed.
      saveToken(result.data.token);
      router.replace("/admin");
    } catch {
      setStatus("error");
      setError(
        "Could not reach the API. Make sure the backend is running on port 5000."
      );
    }
  }

  return (
    <div className="flex flex-1 items-center justify-center bg-cocoa-950 px-4 py-10 sm:py-16">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-porcelain shadow-2xl lg:grid-cols-2">
        {/* ---------- Brand panel (desktop only) ---------- */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-cocoa-900 p-10 lg:flex">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-cherry-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-mulberry-500/20 blur-3xl" />

          <div className="relative">
            <Logo light />

            <h1 className="mt-12 text-3xl font-semibold leading-tight tracking-tight text-white">
              The lead inbox for{" "}
              <span className="bg-linear-to-r from-cherry-300 to-linen-200 bg-clip-text text-transparent">
                Zephyr.
              </span>
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-6 text-linen-300">
              Sign in to review quote requests, move each lead through the
              pipeline, and keep private notes your team can see.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-linen-300">
              {[
                "Every inquiry in one place",
                "Statuses: New, Contacted, Qualified, Closed",
                "Internal notes and one-click delete",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="mt-0.5 h-4 w-4 shrink-0 text-cherry-300"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/"
            className="relative mt-12 inline-flex items-center gap-1.5 text-sm text-linen-400 transition hover:text-white"
          >
            <span aria-hidden="true">←</span> Back to the website
          </Link>
        </div>

        {/* ---------- Form panel ---------- */}
        <div className="p-7 sm:p-10">
          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="mt-8 lg:mt-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-cherry-600">
              Admin area
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-cocoa-900">
              Staff login
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Use the admin account created by <code className="rounded bg-linen-100 px-1.5 py-0.5 text-xs text-stone-600">npm run db:seed</code>.
            </p>
          </div>

          {status === "error" && error && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
            >
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="mt-0.5 h-5 w-5 shrink-0 text-red-500"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 5a1 1 0 012 0v5a1 1 0 11-2 0V5zm1 9a1.25 1.25 0 100 2.5A1.25 1.25 0 0010 14z"
                  clipRule="evenodd"
                />
              </svg>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-cocoa-800"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                placeholder="admin@zephyr.in"
                value={form.email}
                onChange={handleChange}
                aria-invalid={status === "error" && Boolean(error)}
                className={FIELD_CLASS}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-cocoa-800"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  className={`${FIELD_CLASS} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute inset-y-0 right-0 px-4 text-xs font-semibold text-stone-500 transition hover:text-cocoa-900"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={status === "submitting"}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cherry-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cherry-900/25 transition hover:bg-cherry-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-cherry-500/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {status === "submitting" ? (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4 animate-spin"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="3"
                      className="opacity-25"
                    />
                    <path
                      d="M21 12a9 9 0 00-9-9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <div className="mt-6 rounded-xl border border-dashed border-linen-300 bg-linen-50 p-3.5 text-xs leading-5 text-stone-500">
            <p className="font-semibold text-cocoa-800">Demo credentials</p>
            <p className="mt-1">
              {DEMO_EMAIL} / {DEMO_PASSWORD}
            </p>
            <p className="mt-1">
              They are pre-filled here for convenience. Change them in{" "}
              <code className="rounded bg-porcelain px-1 py-0.5">backend/.env</code>{" "}
              and re-run the seed before deploying.
            </p>
          </div>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-1.5 text-sm text-stone-500 transition hover:text-cocoa-900 lg:hidden"
          >
            <span aria-hidden="true">←</span> Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}

"use client";

// ------------------------------------------------------------
// AdminShell — the frame around every /admin page.
//
// Desktop: fixed sidebar with navigation and account details.
// Mobile:  compact top bar.
//
// This is a Client Component because logout needs the router and
// because it reads the token from localStorage.
// ------------------------------------------------------------

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/SiteHeader";
import { apiRequest, clearToken, getToken } from "@/lib/api";

function LeadsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4.5 w-4.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 6h16M4 12h16M4 18h10"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4.5 w-4.5"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path
        strokeLinecap="round"
        d="M3.5 12h17M12 3.5c2.2 2.3 3.3 5.1 3.3 8.5s-1.1 6.2-3.3 8.5c-2.2-2.3-3.3-5.1-3.3-8.5S9.8 5.8 12 3.5z"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-4.5 w-4.5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12H5m0 0l3.5-3.5M5 12l3.5 3.5M14 4.5h3.5A1.5 1.5 0 0119 6v12a1.5 1.5 0 01-1.5 1.5H14"
      />
    </svg>
  );
}

export default function AdminShell({ children }) {
  const router = useRouter();
  const [email, setEmail] = useState("");

  // Ask the API who this token belongs to. If the token is missing
  // or invalid we simply leave the placeholder; the dashboard itself
  // handles redirecting to /login.
  useEffect(() => {
    let cancelled = false;

    const token = getToken();
    if (!token) return;

    apiRequest("/api/auth/me", { token })
      .then((result) => {
        if (!cancelled && result.ok && result.data.user) {
          setEmail(result.data.user.email);
        }
      })
      .catch(() => {
        // Network error: the dashboard shows its own message.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleLogout() {
    clearToken();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-linen-100 lg:flex-row">
      {/* ---------- Mobile top bar ---------- */}
      <header className="flex items-center justify-between border-b border-stone-200 bg-porcelain px-4 py-3 lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-full px-3 py-2 text-xs font-medium text-cocoa-700 transition hover:bg-linen-100"
          >
            Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-full border border-stone-200 px-3 py-2 text-xs font-semibold text-cocoa-700 transition hover:bg-linen-100"
          >
            Log out
          </button>
        </div>
      </header>

      {/* ---------- Desktop sidebar ---------- */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-porcelain lg:flex">
        <div className="px-5 py-5">
          <Logo />
        </div>

        <nav className="flex-1 space-y-1 px-3">
          <Link
            href="/admin"
            aria-current="page"
            className="flex items-center gap-2.5 rounded-xl bg-cocoa-900 px-3 py-2.5 text-sm font-medium text-white"
          >
            <LeadsIcon />
            Leads
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-cocoa-700 transition hover:bg-linen-100 hover:text-cocoa-900"
          >
            <GlobeIcon />
            View website
          </Link>
        </nav>

        <div className="border-t border-stone-200 p-3">
          <div className="rounded-xl bg-linen-50 p-3">
            <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
              Signed in as
            </p>
            <p className="mt-1 truncate text-sm font-medium text-cocoa-900">
              {email || "Admin"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-cocoa-700 transition hover:bg-red-50 hover:text-red-600"
          >
            <LogoutIcon />
            Log out
          </button>
        </div>
      </aside>

      {/* The current page renders here. */}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}

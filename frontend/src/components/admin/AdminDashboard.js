"use client";

// ------------------------------------------------------------
// AdminDashboard — the staff lead inbox.
//
// Responsibilities:
//   - guard the page: no token → /login
//   - load GET /api/leads with the Authorization header
//   - filter by status and search text (client-side)
//   - update status / notes with PUT
//   - delete with DELETE + confirmation
//
// All network calls go through lib/api.js so the token header is
// written in exactly one place.
// ------------------------------------------------------------

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest, clearToken, getToken } from "@/lib/api";
import { STATUSES, STATUS_STYLES } from "@/lib/constants";

// Build the formatter once. A fixed locale and timezone make the
// output identical on the server and in the browser, which avoids
// hydration mismatches caused by different machine timezones.
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

function formatDate(value) {
  if (!value) return "—";
  return dateFormatter.format(new Date(value));
}

// Clock-only formatter for the "Updated 10:42 am" label under Refresh.
const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

function formatTime(value) {
  return value ? timeFormatter.format(value) : "";
}

// Render a page of leads at a time so a long inbox stays readable.
const PAGE_SIZE = 8;

// How often the optional auto-refresh asks the API for new leads.
const AUTO_REFRESH_MS = 30000;

function getInitials(name = "") {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return letters || "?";
}

function RefreshIcon({ spinning }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 11a8 8 0 10-2.3 5.7M20 5v6h-6"
      />
    </svg>
  );
}

// ------------------------------------------------------------
// One lead in the list. Owns its notes draft so typing in one row
// does not re-render the whole dashboard on every keystroke.
// ------------------------------------------------------------
function LeadRow({
  lead,
  busy,
  expanded,
  onToggle,
  onStatusChange,
  onSaveNotes,
  onDelete,
}) {
  // `draft` is null until the user types. While it is null we show the
  // server value, so a refresh can update a row that has no unsaved edits.
  // After a successful save we clear it and fall back to the server value.
  const [draft, setDraft] = useState(null);
  const [savingNotes, setSavingNotes] = useState(false);

  const notes = draft ?? (lead.notes || "");
  const notesChanged = notes.trim() !== (lead.notes || "").trim();

  async function handleSaveNotes() {
    setSavingNotes(true);
    const saved = await onSaveNotes(lead.id, notes);
    if (saved) setDraft(null); // now show what the server stored
    setSavingNotes(false);
  }

  return (
    <article className="p-4 transition hover:bg-linen-50/70 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cocoa-900 text-xs font-semibold text-white">
            {getInitials(lead.fullName)}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-cocoa-900">
                {lead.fullName}
              </h3>
              <span className="rounded-full bg-linen-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                {lead.service}
              </span>
              {lead.notes && (
                <span
                  title="This lead has internal notes"
                  className="rounded-full bg-mulberry-50 px-2 py-0.5 text-[11px] font-medium text-mulberry-700"
                >
                  Note
                </span>
              )}
            </div>

            <p className="mt-1 truncate text-xs text-stone-500">
              <a href={`mailto:${lead.email}`} className="hover:text-cocoa-800">
                {lead.email}
              </a>
              <span className="px-1.5 text-linen-400">·</span>
              <a href={`tel:${lead.phone}`} className="hover:text-cocoa-800">
                {lead.phone}
              </a>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <select
            value={lead.status}
            onChange={(event) => onStatusChange(lead.id, event.target.value)}
            disabled={busy}
            aria-label={`Status for ${lead.fullName}`}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold outline-none transition focus:ring-4 focus:ring-cherry-500/15 disabled:cursor-wait disabled:opacity-60 ${
              STATUS_STYLES[lead.status]
            }`}
          >
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => onToggle(lead.id)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-porcelain px-3 py-1.5 text-xs font-semibold text-cocoa-700 transition hover:bg-linen-100"
          >
            {expanded ? "Hide" : "Details"}
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className={`h-3.5 w-3.5 transition-transform ${
                expanded ? "rotate-180" : ""
              }`}
            >
              <path
                fillRule="evenodd"
                d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>

      <p
        className={`mt-3 text-sm leading-6 text-stone-600 ${
          expanded ? "whitespace-pre-wrap" : "line-clamp-2"
        }`}
      >
        {lead.message}
      </p>

      {!expanded && (
        <p className="mt-2 text-[11px] text-stone-500">
          Received {formatDate(lead.createdAt)}
        </p>
      )}

      {expanded && (
        <div className="mt-4 grid gap-4 rounded-2xl border border-stone-200 bg-linen-50/80 p-4 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              Full message
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-cocoa-700">
              {lead.message}
            </p>

            <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-stone-500">Service</dt>
                <dd className="mt-0.5 font-medium text-cocoa-700">
                  {lead.service}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Received</dt>
                <dd className="mt-0.5 font-medium text-cocoa-700">
                  {formatDate(lead.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-500">Phone</dt>
                <dd className="mt-0.5 font-medium text-cocoa-700">{lead.phone}</dd>
              </div>
              <div>
                <dt className="text-stone-500">Email</dt>
                <dd className="mt-0.5 truncate font-medium text-cocoa-700">
                  {lead.email}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <label
              htmlFor={`notes-${lead.id}`}
              className="text-[11px] font-semibold uppercase tracking-wide text-stone-500"
            >
              Internal notes
            </label>
            <p className="mb-1.5 mt-1 text-[11px] text-stone-500">
              Only signed-in staff can see these.
            </p>
            <textarea
              id={`notes-${lead.id}`}
              rows={4}
              value={notes}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="e.g. Called on Monday. Waiting for budget approval."
              className="w-full resize-y rounded-xl border border-stone-200 bg-porcelain px-3.5 py-3 text-sm text-cocoa-900 outline-none transition placeholder:text-stone-500 focus:border-cherry-500 focus:ring-4 focus:ring-cherry-500/15"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onDelete(lead.id, lead.fullName)}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2"
                  />
                </svg>
                Delete lead
              </button>

              <button
                type="button"
                onClick={handleSaveNotes}
                disabled={busy || savingNotes || !notesChanged}
                className="inline-flex items-center gap-1.5 rounded-lg bg-mulberry-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-mulberry-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {savingNotes ? "Saving..." : notesChanged ? "Save notes" : "Saved"}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

function EmptyState({ filtered, search, filter }) {
  const isNarrowed = Boolean(search.trim()) || filter !== "All";

  return (
    <div className="mt-3 rounded-2xl border border-dashed border-linen-400 bg-porcelain p-10 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-linen-100 text-stone-500">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-6 w-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16M4 12h16M4 18h10"
          />
        </svg>
      </div>
      <h3 className="mt-4 text-sm font-semibold text-cocoa-900">
        {filtered ? "No matching leads" : "No inquiries yet"}
      </h3>
      <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-stone-500">
        {filtered
          ? isNarrowed
            ? "Try a different status filter or clear the search."
            : "New quote requests will appear here."
          : "Submit the form on the public website to create your first lead."}
      </p>
    </div>
  );
}

// ------------------------------------------------------------
// Dashboard
// ------------------------------------------------------------
export default function AdminDashboard() {
  const router = useRouter();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Pure request helper: no React state updates inside, so it is safe
  // to call from an effect. It always resolves to a predictable object.
  const requestLeads = useCallback(async () => {
    const token = getToken();

    if (!token) {
      return { missingToken: true, status: 401, ok: false, data: {} };
    }

    try {
      return await apiRequest("/api/leads", { token });
    } catch {
      return { networkError: true, status: 0, ok: false, data: {} };
    }
  }, []);

  // Applies a result to state. Called from a promise callback or an
  // event handler, never synchronously from an effect body.
  const applyResult = useCallback(
    (result) => {
      if (result.missingToken || result.status === 401) {
        clearToken();
        router.replace("/login");
        return;
      }

      if (result.networkError) {
        setError(
          "Could not reach the API. Make sure the backend is running on port 5000."
        );
        setLoading(false);
        return;
      }

      if (!result.ok) {
        setError(result.data.message || "Could not load leads.");
        setLoading(false);
        return;
      }

      setLeads(result.data.leads || []);
      setError("");
      setLoading(false);
      setLastUpdated(new Date());
    },
    [router]
  );

  // Guard the route and load data on mount. The setState calls live
  // inside the .then() callback, which is what the React hooks lint
  // rule expects for data fetching in an effect.
  useEffect(() => {
    let cancelled = false;

    requestLeads().then((result) => {
      if (!cancelled) applyResult(result);
    });

    return () => {
      cancelled = true;
    };
  }, [requestLeads, applyResult]);

  // Optional polling. The interval calls the pure request helper; state
  // changes happen later, inside applyResult. That keeps the effect free
  // of synchronous setState calls.
  useEffect(() => {
    if (!autoRefresh) return;

    const id = setInterval(() => {
      requestLeads().then(applyResult);
    }, AUTO_REFRESH_MS);

    return () => clearInterval(id);
  }, [autoRefresh, requestLeads, applyResult]);

  // The button also wants a visible loading state. Event handlers may
  // call setState synchronously, so the pattern is safe here.
  function refresh() {
    setLoading(true);
    setError("");
    requestLeads().then(applyResult);
  }

  function handleUnauthorized(status) {
    if (status !== 401) return false;

    clearToken();
    router.replace("/login");
    return true;
  }

  async function updateLead(id, patch, successMessage) {
    const token = getToken();

    if (!token) {
      router.replace("/login");
      return false;
    }

    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(`/api/leads/${id}`, {
        method: "PUT",
        body: patch,
        token,
      });

      if (handleUnauthorized(result.status)) return false;

      if (!result.ok) {
        setError(result.data.message || "Could not update the lead.");
        return false;
      }

      // Replace only the changed row, keeping the list order.
      setLeads((current) =>
        current.map((lead) => (lead.id === id ? result.data.lead : lead))
      );
      setNotice(successMessage);
      return true;
    } catch {
      setError(
        "Could not reach the API. Make sure the backend is running on port 5000."
      );
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function deleteLead(id, name) {
    const confirmed = window.confirm(
      `Delete the lead from ${name}? This cannot be undone.`
    );
    if (!confirmed) return;

    const token = getToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    setBusyId(id);
    setError("");
    setNotice("");

    try {
      const result = await apiRequest(`/api/leads/${id}`, {
        method: "DELETE",
        token,
      });

      if (handleUnauthorized(result.status)) return;

      if (!result.ok) {
        setError(result.data.message || "Could not delete the lead.");
        return;
      }

      setLeads((current) => current.filter((lead) => lead.id !== id));
      setExpandedId((current) => (current === id ? null : current));
      setNotice("Lead deleted.");
    } catch {
      setError(
        "Could not reach the API. Make sure the backend is running on port 5000."
      );
    } finally {
      setBusyId(null);
    }
  }

  const counts = useMemo(() => {
    const next = { All: leads.length };
    for (const status of STATUSES) next[status] = 0;

    for (const lead of leads) {
      if (next[lead.status] !== undefined) next[lead.status] += 1;
    }

    return next;
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const query = search.trim().toLowerCase();

    return leads.filter((lead) => {
      if (filter !== "All" && lead.status !== filter) return false;
      if (!query) return true;

      return [
        lead.fullName,
        lead.email,
        lead.phone,
        lead.service,
        lead.message,
        lead.notes || "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [leads, filter, search]);

  // Only the current page is rendered. The full filtered list stays in
  // memory so counts and "show more" stay accurate.
  const visibleLeads = filteredLeads.slice(0, visibleCount);
  const hiddenCount = filteredLeads.length - visibleLeads.length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      {/* ---------- Header ---------- */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-cherry-600">
            Admin dashboard
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-cocoa-900 sm:text-3xl">
            Lead inbox
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-500">
            Review quote requests, move each one through the pipeline, and keep
            internal notes. Everything here is protected by your login token.
          </p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoRefresh((on) => !on)}
              aria-pressed={autoRefresh}
              title="Check for new leads every 30 seconds"
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2.5 text-sm font-semibold shadow-sm transition ${
                autoRefresh
                  ? "border-mulberry-200 bg-mulberry-50 text-mulberry-700"
                  : "border-stone-200 bg-porcelain text-stone-600 hover:bg-linen-50"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${
                  autoRefresh ? "animate-pulse bg-mulberry-500" : "bg-stone-300"
                }`}
              />
              Auto {autoRefresh ? "on" : "off"}
            </button>

            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-200 bg-porcelain px-4 py-2.5 text-sm font-semibold text-cocoa-700 shadow-sm transition hover:bg-linen-50 disabled:opacity-60"
            >
              <RefreshIcon spinning={loading} />
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>

          <p className="text-xs text-stone-500">
            {lastUpdated
              ? `Updated ${formatTime(lastUpdated)}`
              : "Not refreshed yet"}
          </p>
        </div>
      </div>

      {/* ---------- Banners ---------- */}
      {notice && (
        <div
          role="status"
          className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-mulberry-200 bg-mulberry-50 p-3.5 text-sm text-mulberry-800"
        >
          <div className="flex items-start gap-2.5">
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="mt-0.5 h-5 w-5 shrink-0 text-mulberry-600"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <p>{notice}</p>
          </div>
          <button
            type="button"
            onClick={() => setNotice("")}
            aria-label="Dismiss message"
            className="shrink-0 rounded p-1 text-mulberry-700/70 transition hover:bg-mulberry-100 hover:text-mulberry-900"
          >
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
            >
              <path d="M6.3 5.3L10 9l3.7-3.7 1.4 1.4L11.4 10l3.7 3.7-1.4 1.4L10 11.4l-3.7 3.7-1.4-1.4L8.6 10 4.9 6.7z" />
            </svg>
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800"
        >
          <div className="flex items-start gap-2.5">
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
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="shrink-0 rounded p-1 text-red-700/70 transition hover:bg-red-100 hover:text-red-900"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
              <path d="M6.3 5.3L10 9l3.7-3.7 1.4 1.4L11.4 10l3.7 3.7-1.4 1.4L10 11.4l-3.7 3.7-1.4-1.4L8.6 10 4.9 6.7z" />
            </svg>
          </button>
        </div>
      )}

      {/* ---------- Status filters (also the summary cards) ---------- */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {["All", ...STATUSES].map((status) => {
          const active = filter === status;

          return (
            <button
              key={status}
              type="button"
              onClick={() => {
                setFilter(status);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-pressed={active}
              className={`rounded-2xl border p-3 text-left transition sm:p-4 ${
                active
                  ? "border-cocoa-900 bg-cocoa-900 text-white shadow-lg shadow-cocoa-950/15"
                  : "border-stone-200 bg-porcelain text-cocoa-900 hover:border-linen-400 hover:shadow-sm"
              }`}
            >
              <span
                className={`text-[11px] font-semibold uppercase tracking-wide ${
                  active ? "text-linen-300" : "text-stone-500"
                }`}
              >
                {status === "All" ? "Total" : status}
              </span>
              <span className="mt-1 block text-xl font-semibold tracking-tight sm:text-2xl">
                {counts[status]}
              </span>
            </button>
          );
        })}
      </div>

      {/* ---------- Search ----------
          On phones the search bar sticks to the top so staff can scroll a
          long list and still filter it. On larger screens it sits inline. */}
      <div className="sticky top-0 z-10 -mx-4 mt-4 bg-linen-100/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path strokeLinecap="round" d="M16 16l4.5 4.5" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search name, email, phone, service, or message..."
            aria-label="Search leads"
            className="w-full rounded-xl border border-stone-200 bg-porcelain py-3 pl-10 pr-4 text-sm text-cocoa-900 outline-none transition placeholder:text-stone-500 focus:border-cherry-500 focus:ring-4 focus:ring-cherry-500/15"
          />
        </div>
      </div>

      {/* ---------- List ---------- */}
      <div className="mt-5 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-cocoa-900">
          {filter === "All" ? "All inquiries" : `${filter} inquiries`}
        </h2>
        <p className="text-xs text-stone-500">
          Showing {filteredLeads.length} of {leads.length}
        </p>
      </div>

      {loading && leads.length === 0 ? (
        <div className="mt-3 space-y-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-28 animate-pulse rounded-2xl border border-stone-200 bg-porcelain"
            />
          ))}
        </div>
      ) : filteredLeads.length === 0 ? (
        <EmptyState
          filtered={leads.length > 0}
          search={search}
          filter={filter}
        />
      ) : (
        <>
          <div className="mt-3 divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-porcelain shadow-sm">
            {visibleLeads.map((lead) => (
              <LeadRow
                key={lead.id}
                lead={lead}
                busy={busyId === lead.id}
                expanded={expandedId === lead.id}
                onToggle={(id) =>
                  setExpandedId((current) => (current === id ? null : id))
                }
                onStatusChange={(id, status) =>
                  updateLead(id, { status }, `Status updated to ${status}.`)
                }
                onSaveNotes={(id, notes) =>
                  updateLead(id, { notes }, "Notes saved.")
                }
                onDelete={deleteLead}
              />
            ))}
          </div>

          {hiddenCount > 0 && (
            <div className="mt-4 flex flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="rounded-full border border-stone-200 bg-porcelain px-5 py-2.5 text-sm font-semibold text-cocoa-700 shadow-sm transition hover:bg-linen-50"
              >
                Show {Math.min(PAGE_SIZE, hiddenCount)} more
              </button>
              <p className="text-xs text-stone-500">
                {hiddenCount} more {hiddenCount === 1 ? "lead" : "leads"} hidden
              </p>
            </div>
          )}
        </>
      )}

      <p className="mt-6 text-center text-xs text-stone-500">
        Lead data comes from the Express API on port 5000. If this page looks
        empty, start the backend and press Refresh.
      </p>
    </div>
  );
}

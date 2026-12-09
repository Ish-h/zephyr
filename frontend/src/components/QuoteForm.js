"use client";

// ------------------------------------------------------------
// QuoteForm — the public "Request a quote" form.
// Validates in the browser, sends POST /api/leads, then shows
// field errors, a loading state, or a success banner.
// ------------------------------------------------------------

import { useState } from "react";
import { SERVICES } from "@/lib/constants";

// Same rules as the backend, so users see problems before the request.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[0-9+\-() ]{7,20}$/;

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const BASE_FIELD =
  "w-full rounded-xl border bg-porcelain px-4 py-3 text-sm text-cocoa-900 placeholder:text-stone-400 outline-none transition focus:ring-4";

// Red border when the field has an error, blue when it is fine.
function fieldClass(hasError) {
  return `${BASE_FIELD} ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
      : "border-linen-300 focus:border-cherry-500 focus:ring-cherry-500/15"
  }`;
}

function validate(values) {
  const errors = {};

  if (values.fullName.trim().length < 2) {
    errors.fullName = "Enter your full name (at least 2 characters).";
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!PHONE_PATTERN.test(values.phone.trim())) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!SERVICES.includes(values.service)) {
    errors.service = "Choose a service.";
  }

  if (values.message.trim().length < 10) {
    errors.message = "Tell us a little more (at least 10 characters).";
  }

  return errors;
}

// Small helper so every field renders its error the same way.
function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

export default function QuoteForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [serverMessage, setServerMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({ ...current, [name]: value }));

    // Clear that field's error as soon as the user edits it.
    if (errors[name]) {
      setErrors((current) => {
        const next = { ...current };
        delete next[name];
        return next;
      });
    }

    // A new edit dismisses an old success/error banner.
    if (status !== "idle" && status !== "submitting") {
      setStatus("idle");
      setServerMessage("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    // 1. Validate locally first. No network call if it fails.
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setServerMessage("");

    if (Object.keys(nextErrors).length > 0) {
      setStatus("error");
      setServerMessage("Please fix the highlighted fields.");
      document.getElementById(Object.keys(nextErrors)[0])?.focus();
      return;
    }

    // 2. Send clean values to the API.
    setStatus("submitting");

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      service: form.service,
      message: form.message.trim(),
    };

    try {
      const response = await fetch(`${API_URL}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      // 3. The server rejected something. It may return per-field errors.
      if (!response.ok) {
        setErrors(data.errors || {});
        setServerMessage(data.message || "Something went wrong. Please try again.");
        setStatus("error");
        const firstField = data.errors ? Object.keys(data.errors)[0] : null;
        if (firstField) document.getElementById(firstField)?.focus();
        return;
      }

      // 4. Success: show the banner and clear the form.
      setStatus("success");
      setServerMessage(data.message || "Thank you — your request has been received.");
      setForm(EMPTY_FORM);
      setErrors({});
    } catch {
      // Network failure: backend off, wrong URL, no connection.
      setStatus("error");
      setServerMessage(
        "Could not reach the server. Make sure the backend is running on port 5000."
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Success banner */}
      {status === "success" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-mulberry-200 bg-mulberry-50 p-4 text-sm text-mulberry-800"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-5 w-5 shrink-0 text-mulberry-600">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <p>{serverMessage}</p>
        </div>
      )}

      {/* General error banner (network or server message) */}
      {status === "error" && serverMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-5 w-5 shrink-0 text-red-500">
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 5a1 1 0 012 0v5a1 1 0 11-2 0V5zm1 9a1.25 1.25 0 100 2.5A1.25 1.25 0 0010 14z"
              clipRule="evenodd"
            />
          </svg>
          <p>{serverMessage}</p>
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder="Isha Hussain"
            value={form.fullName}
            onChange={handleChange}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "fullName-error" : undefined}
            className={fieldClass(Boolean(errors.fullName))}
          />
          <FieldError id="fullName-error" message={errors.fullName} />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={form.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={fieldClass(Boolean(errors.email))}
          />
          <FieldError id="email-error" message={errors.email} />
        </div>

        <div>
          <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Phone number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={handleChange}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "phone-error" : undefined}
            className={fieldClass(Boolean(errors.phone))}
          />
          <FieldError id="phone-error" message={errors.phone} />
        </div>

        <div>
          <label htmlFor="service" className="mb-1.5 block text-sm font-medium text-cocoa-800">
            Service required
          </label>
          <select
            id="service"
            name="service"
            required
            value={form.service}
            onChange={handleChange}
            aria-invalid={Boolean(errors.service)}
            aria-describedby={errors.service ? "service-error" : undefined}
            className={`${fieldClass(Boolean(errors.service))} ${
              form.service ? "text-cocoa-900" : "text-stone-400"
            }`}
          >
            <option value="">Select a service</option>
            {SERVICES.map((service) => (
              <option key={service} value={service}>
                {service}
              </option>
            ))}
          </select>
          <FieldError id="service-error" message={errors.service} />
        </div>
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-cocoa-800">
          Project details
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          placeholder="Tell us what you are building, your goals, and any deadlines."
          value={form.message}
          onChange={handleChange}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          className={`${fieldClass(Boolean(errors.message))} resize-y`}
        />
        <FieldError id="message-error" message={errors.message} />
      </div>

      <button
        type="submit"
        disabled={status === "submitting"}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-cherry-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cherry-900/25 transition hover:bg-cherry-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-cherry-500/30 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {status === "submitting" ? (
          <>
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 animate-spin">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" className="opacity-25" />
              <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Sending...
          </>
        ) : (
          "Send request"
        )}
      </button>

      <p className="text-center text-xs leading-5 text-stone-500">
        We reply within one business day. Your details are only used to prepare your quote.
      </p>
    </form>
  );
}

import Link from "next/link";

// A wind mark reused in the header, footer, login, and admin shell.
export function Logo({ light = false }) {
  return (
    <Link
      href="/"
      className="group flex items-center gap-2.5"
      aria-label="Zephyr home"
    >
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-cherry-500 to-mulberry-700 text-white shadow-lg shadow-mulberry-900/25 transition group-hover:shadow-cherry-500/40">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5"
          aria-hidden="true"
        >
          <path d="M9.8 4.4A2 2 0 1 1 11 8H2" />
          <path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" />
          <path d="M12.8 19.6A2 2 0 1 0 14 16H2" />
        </svg>
      </span>
      <span
        className={`text-base font-semibold tracking-tight ${
          light ? "text-white" : "text-cocoa-900"
        }`}
      >
        Zephyr
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-porcelain/85 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {/* Hash links scroll to sections on the home page. */}
        <nav className="hidden items-center gap-8 text-sm font-medium text-cocoa-700 md:flex">
          <a href="#services" className="transition hover:text-cocoa-950">
            Services
          </a>
          <a href="#process" className="transition hover:text-cocoa-950">
            How we work
          </a>
          <a href="#quote" className="transition hover:text-cocoa-950">
            Contact
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-cocoa-700 transition hover:bg-linen-100 hover:text-cocoa-950 sm:block"
          >
            Client login
          </Link>
          <Link
            href="/#quote"
            className="rounded-full bg-cherry-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-cherry-900/20 transition hover:bg-cherry-500"
          >
            Get a quote
          </Link>
        </div>
      </div>
    </header>
  );
}

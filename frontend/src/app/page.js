import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import QuoteForm from "@/components/QuoteForm";

// ------------------------------------------------------------
// Content lives in arrays so the JSX below stays readable.
// ------------------------------------------------------------

const services = [
  {
    title: "Web Development",
    description:
      "Fast, accessible websites and web apps built with Next.js and modern tooling. Designed to convert, not just to look good.",
    points: ["Marketing sites and landing pages", "Custom web applications", "Performance and accessibility audits"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l-3 3 3 3m8-6l3 3-3 3M14 5l-4 14" />
      </svg>
    ),
  },
  {
    title: "SEO",
    description:
      "Technical and content SEO that helps the right customers find you on Google, and keeps them coming back.",
    points: ["Technical audits and fixes", "Keyword and content strategy", "Local SEO for Kerala businesses"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
        <circle cx="11" cy="11" r="6.5" />
        <path strokeLinecap="round" d="M16 16l4.5 4.5" />
        <path strokeLinecap="round" d="M8.5 11.5l2 2 3.5-4" />
      </svg>
    ),
  },
  {
    title: "Digital Marketing",
    description:
      "Campaigns that connect your brand to buyers across search, social, and email, with reporting you can act on.",
    points: ["Google and Meta ads", "Email automation", "Monthly performance reporting"],
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 10v4m4-7v10m4-13v16m4-11v6m4-8v10" />
      </svg>
    ),
  },
];

const steps = [
  {
    number: "01",
    title: "Tell us about the project",
    text: "Send the form with a few details. We read every inquiry and reply within one business day.",
  },
  {
    number: "02",
    title: "Plan and quote",
    text: "A short call to understand goals, scope, timeline, and budget. You receive a written plan.",
  },
  {
    number: "03",
    title: "Build, launch, improve",
    text: "We design, develop, and measure. You get a working site and clear reporting, not a black box.",
  },
];

const recentLeads = [
  { name: "Aisha Rahman", service: "SEO", status: "New" },
  { name: "Dev Patel", service: "Web Development", status: "Contacted" },
  { name: "Meera Nair", service: "Digital Marketing", status: "Qualified" },
];

const statusStyles = {
  New: "bg-cherry-50 text-cherry-700",
  Contacted: "bg-cocoa-50 text-cocoa-700",
  Qualified: "bg-mulberry-50 text-mulberry-700",
};

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0 text-cherry-300">
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0l-3.5-3.5a1 1 0 111.4-1.4l2.8 2.8 6.8-6.8a1 1 0 011.4 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* ================= HERO ================= */}
        <section className="relative overflow-hidden bg-cocoa-950">
          <div className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-cherry-600/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-mulberry-500/20 blur-3xl" />

          <div className="relative mx-auto grid max-w-6xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-28">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-porcelain/5 px-3 py-1 text-xs font-medium text-cherry-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cherry-300" />
                Web development · SEO · Digital marketing
              </span>

              <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                Websites that{" "}
                <span className="bg-linear-to-r from-cherry-300 to-linen-200 bg-clip-text text-transparent">
                  win clients.
                </span>{" "}
                Marketing that keeps them.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-linen-300 sm:text-lg">
                Zephyr is a digital agency in Kakkanad, Kochi. We design and build
                high-performing websites, improve search visibility, and run campaigns
                that bring in real leads.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a
                  href="#quote"
                  className="inline-flex items-center justify-center rounded-full bg-cherry-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cherry-900/25 transition hover:bg-cherry-500"
                >
                  Request a quote
                </a>
                <a
                  href="#services"
                  className="inline-flex items-center justify-center rounded-full border border-white/15 bg-porcelain/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-porcelain/10"
                >
                  Explore services
                </a>
              </div>

              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-linen-300">
                <li className="flex items-center gap-2">
                  <CheckIcon /> 14-day delivery sprints
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> SEO-first builds
                </li>
                <li className="flex items-center gap-2">
                  <CheckIcon /> Based in Kerala
                </li>
              </ul>
            </div>

            {/* A mock of the admin dashboard, so visitors see the product. */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="absolute -inset-4 rounded-[2rem] bg-linear-to-br from-cherry-500/30 to-mulberry-500/15 blur-2xl" />

              <div className="relative rounded-2xl border border-white/10 bg-porcelain p-5 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                      Zephyr
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-cocoa-900">Lead inbox</h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mulberry-50 px-2.5 py-1 text-xs font-medium text-mulberry-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-mulberry-500" />
                    Live
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {recentLeads.map((lead) => (
                    <div
                      key={lead.name}
                      className="flex items-center justify-between gap-3 rounded-xl border border-linen-200 bg-linen-50/60 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-cocoa-900">{lead.name}</p>
                        <p className="truncate text-xs text-stone-500">{lead.service}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[lead.status]}`}
                      >
                        {lead.status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-linen-200 pt-4 text-xs text-stone-500">
                  <span>3 new inquiries this week</span>
                  <span className="font-medium text-cherry-600">View all</span>
                </div>
              </div>

              <div className="absolute -bottom-6 -left-6 hidden rounded-2xl border border-linen-300 bg-porcelain px-4 py-3 shadow-xl sm:block">
                <p className="text-xs text-stone-500">Average reply time</p>
                <p className="mt-0.5 text-lg font-semibold text-cocoa-900">4 hours</p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= STATS ================= */}
        <section className="border-b border-linen-300 bg-porcelain">
          <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-linen-300 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
            {[
              ["40+", "Projects delivered"],
              ["3", "Service lines, one team"],
              ["24h", "Average first reply"],
            ].map(([value, label]) => (
              <div key={label} className="px-2 py-8 text-center sm:py-10">
                <p className="text-3xl font-semibold tracking-tight text-cocoa-900">{value}</p>
                <p className="mt-1 text-sm text-stone-500">{label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ================= SERVICES ================= */}
        <section id="services" className="scroll-mt-20 bg-linen-100 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-cherry-600">Services</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                Three ways we help you grow
              </h2>
              <p className="mt-4 text-base leading-7 text-stone-600">
                Start with one service or combine all three. Every engagement begins with
                a clear goal and ends with something you can measure.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {services.map((service) => (
                <article
                  key={service.title}
                  className="group rounded-2xl border border-linen-300 bg-porcelain p-6 shadow-sm transition hover:-translate-y-1 hover:border-cherry-200 hover:shadow-lg hover:shadow-cocoa-950/5"
                >
                  <div className="grid h-11 w-11 place-items-center rounded-xl bg-cherry-50 text-cherry-600 transition group-hover:bg-cherry-600 group-hover:text-white">
                    {service.icon}
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-cocoa-900">{service.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{service.description}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-linen-200 pt-5 text-sm text-stone-600">
                    {service.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cherry-500" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ================= PROCESS ================= */}
        <section id="process" className="scroll-mt-20 bg-porcelain py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-cherry-600">
                How we work
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                Simple process. No surprises.
              </h2>
            </div>

            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.number} className="relative">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-cocoa-900 text-sm font-semibold text-white">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-cocoa-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= QUOTE FORM ================= */}
        <section id="quote" className="scroll-mt-20 border-y border-linen-300 bg-linen-100 py-20 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:items-start lg:px-8">
            <div className="lg:col-span-2">
              <p className="text-sm font-semibold uppercase tracking-wide text-cherry-600">
                Request a quote
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-cocoa-900 sm:text-4xl">
                Tell us what you want to build
              </h2>
              <p className="mt-4 text-base leading-7 text-stone-600">
                Share a few details about your project. We will reply within one business
                day with next steps, a rough timeline, and a clear quote.
              </p>

              <dl className="mt-8 space-y-5 text-sm">
                <div>
                  <dt className="font-medium text-cocoa-900">Email</dt>
                  <dd className="mt-1">
                    <a href="mailto:hello@zephyr.in" className="text-cherry-600 hover:text-cherry-700">
                      hello@zephyr.in
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-cocoa-900">Phone</dt>
                  <dd className="mt-1">
                    <a href="tel:+919876543210" className="text-cherry-600 hover:text-cherry-700">
                      +91 98765 43210
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-cocoa-900">Office</dt>
                  <dd className="mt-1 text-stone-600">Kakkanad, Kochi, Kerala 682030</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-3">
              <div className="rounded-3xl border border-linen-300 bg-porcelain p-6 shadow-xl shadow-cocoa-950/5 sm:p-8">
                <QuoteForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

import Link from "next/link";
import { Logo } from "./SiteHeader";

const services = ["Web Development", "SEO", "Digital Marketing"];

export default function SiteFooter() {
  return (
    <footer className="bg-cocoa-950 text-linen-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-6 text-linen-400">
            A digital agency in Kakkanad, Kerala, building websites and campaigns
            that turn visitors into customers.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Services</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-linen-400">
            {services.map((service) => (
              <li key={service}>
                <a href="#services" className="transition hover:text-white">
                  {service}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-linen-400">
            <li>
              <a href="mailto:hello@zephyr.in" className="transition hover:text-white">
                hello@zephyr.in
              </a>
            </li>
            <li>
              <a href="tel:+919876543210" className="transition hover:text-white">
                +91 98765 43210
              </a>
            </li>
            <li>Kakkanad, Kochi, Kerala</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-linen-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© Zephyr. All rights reserved.</p>
          <Link href="/login" className="transition hover:text-linen-200">
            Staff login
          </Link>
        </div>
      </div>
    </footer>
  );
}

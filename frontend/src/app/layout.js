import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// next/font downloads the font at build time and serves it locally.
// No layout shift, no request to Google at runtime.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The Metadata API replaces manual <title> and <meta> tags.
// `template` appends "| Zephyr" to child page titles.
export const metadata = {
  title: {
    default: "Zephyr — Web Development, SEO & Digital Marketing",
    template: "%s | Zephyr",
  },
  description:
    "Zephyr is a digital agency in Kakkanad, Kerala. We build fast websites, improve search rankings, and run marketing that brings in leads.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-porcelain font-sans text-cocoa-900">
        {children}
      </body>
    </html>
  );
}

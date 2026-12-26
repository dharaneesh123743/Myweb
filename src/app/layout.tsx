import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { identity } from "@/data/portfolio";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: `${identity.name} — ${identity.role}`, template: `%s — ${identity.name}` },
  description: `${identity.name}, ${identity.degree} student at ${identity.college}. Full-stack web apps, UI/UX and applied machine learning.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} data-scroll-behavior="smooth">
      <body>
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}

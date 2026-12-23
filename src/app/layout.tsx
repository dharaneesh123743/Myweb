import type { Metadata, Viewport } from "next";
import { getProfile } from "@/lib/portfolio";
import "./globals.css";

// Title/description come from the database profile (falls back if not seeded yet).
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile().catch(() => null);
  const title = profile ? `${profile.name} — ${profile.role}` : "Portfolio";
  const description = profile?.tagline ?? "Portfolio";
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    title,
    description,
    openGraph: { title, description, type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="grain min-h-screen overflow-x-hidden">{children}</body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Overpass, Overpass_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Nav } from "@/components/site/nav";
import { Footer } from "@/components/site/footer";
import { Overlays } from "@/components/site/overlays";
import { MotionProvider } from "@/components/site/motion-provider";
import { profile } from "@/content/profile";
import { isIndexable, siteUrl } from "@/lib/site";
import "./globals.css";

// Overpass descends from Highway Gothic, the lettering of road signs: the type of a route.
const overpass = Overpass({ variable: "--font-overpass", subsets: ["latin"] });
const overpassMono = Overpass_Mono({ variable: "--font-overpass-mono", subsets: ["latin"] });

const description =
  "Akshit Sharma — AI engineer and full-stack developer. I build products, AI automations and mobile games with Next.js, React, TypeScript, Supabase and Godot.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — ${profile.role}`,
    template: `%s · ${profile.name}`,
  },
  description,
  robots: isIndexable ? undefined : { index: false, follow: false },
  authors: [{ name: profile.name, url: siteUrl }],
  openGraph: {
    type: "website",
    title: `${profile.name} — ${profile.role}`,
    description,
    siteName: profile.name,
    images: [{ url: "/images/profile/brand-orange-polo.webp", width: 1254, height: 1254 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#cfe2f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${overpass.variable} ${overpassMono.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[100] rounded-md bg-accent px-4 py-2 text-accent-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <MotionProvider>
          <Nav />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
          <Overlays />
        </MotionProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

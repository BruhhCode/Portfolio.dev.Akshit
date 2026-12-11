import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Pixelify_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { profile } from "@/data/portfolio";
import { isIndexable, siteUrl } from "@/lib/site";
import "./globals.css";

// A pixel face for the game's windows and dialogue; a highly legible face for reading.
const pixel = Pixelify_Sans({
  variable: "--font-pixel-face",
  subsets: ["latin"],
});
const body = Atkinson_Hyperlegible({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const description = `${profile.name}, ${profile.role}. Explore Dev Town, a playable pixel-art portfolio, or jump straight to projects, skills and contact.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${profile.name}: Dev Town`,
  description,
  robots: isIndexable ? undefined : { index: false, follow: false },
  openGraph: {
    type: "website",
    title: `${profile.name}: Dev Town`,
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#2c7640",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${pixel.variable} ${body.variable}`}>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}

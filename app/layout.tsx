import type { Metadata } from "next";
import { bodySans, poster, preloadFonts } from "./fonts";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { socialCard } from "../lib/social-card";

const description = "A design study for sequencing a book campaign around one clear promise: pick a campaign file and log each channel move. Synthetic data.";

const SOCIAL_CARD = socialCard(String(SITE_URL));

export const metadata: Metadata = {
  title: "BookMarketing | Bookchaowalit",
  description,
  authors: [{ name: "Bookchaowalit", url: "https://bookchaowalit.com" }],
  creator: "Bookchaowalit",
  metadataBase: new URL(SITE_URL),
  alternates: { canonical: "/" },
  openGraph: { type: "website", title: "BookMarketing | Bookchaowalit", description, siteName: "Bookchaowalit", url: "/", ...SOCIAL_CARD.openGraph },
  twitter: SOCIAL_CARD.twitter,
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  preloadFonts(bodySans, poster);
  return (
    <html lang="en" className={`${bodySans.variable} ${poster.variable}`}>
      <body>{children}</body>
    </html>
  );
}

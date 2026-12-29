import type { Metadata } from "next";
import { Anton, Barlow } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";
import { socialCard } from "../lib/social-card";

// The font variables sit on <html>: the App shell tokens live on :root and read them from there.
// Barlow carries the reading text; Anton, a condensed poster face, sets the brand, titles and the campaign posters.
const bodySans = Barlow({ variable: "--font-bm-body", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const poster = Anton({ variable: "--font-bm-poster", subsets: ["latin"], weight: "400" });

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
  return (
    <html lang="en" className={`${bodySans.variable} ${poster.variable}`}>
      <body>{children}</body>
    </html>
  );
}

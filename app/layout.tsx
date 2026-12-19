import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "@fontsource/instrument-serif/400-italic.css";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const description =
  "Sachin Tripathi — Computer Science and Engineering student at SRMIST, Chennai. Projects in Flutter, Node.js and Supabase, and 200+ DSA problems solved.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Sachin Tripathi — Developer Portfolio",
  description,
  authors: [{ name: "Sachin Tripathi", url: "https://github.com/sachintripathi229" }],
  openGraph: {
    type: "website",
    title: "Sachin Tripathi — Developer Portfolio",
    description,
    siteName: "Sachin Tripathi",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Sachin Tripathi — particle portrait" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sachin Tripathi — Developer Portfolio",
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}

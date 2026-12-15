import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Libre_Baskerville } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const modern = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre",
  display: "swap",
});

const siteUrl = process.env.APP_URL?.trim() || "https://mind-capital-seven.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Mind Capital", template: "%s · Mind Capital" },
  description: "Think deeper. Lead better. See differently.",
  applicationName: "Mind Capital",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Mind Capital", statusBarStyle: "black-translucent" },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Mind Capital",
    description: "Think deeper. Lead better. See differently.",
    siteName: "Mind Capital",
    type: "website",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Mind Capital" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mind Capital",
    description: "Think deeper. Lead better. See differently.",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#3e1520",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const themeScript = `try{var t=localStorage.getItem("dp-theme");var d=t==="dark"||((!t||t==="system")&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)document.documentElement.classList.add("dark");}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${modern.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

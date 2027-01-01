import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { ProjectTransitionOverlay } from "@/components/portfolio/project-transition";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const ICON_VERSION = "3";

export const metadata: Metadata = {
  title: {
    default: "Alsyabella Saputra — Fullstack & Applied AI Solutions Engineer",
    template: "%s · Alsyabella Saputra",
  },
  description:
    "Portfolio of Alsyabella Saputra, Fullstack and Applied AI Solutions Engineer building scalable backend systems and applied AI products.",
  applicationName: "Alsyabella Portfolio",
  metadataBase: new URL("https://portofolio-web.alsyaabellaaa.workers.dev"),
  manifest: `/manifest.json?v=${ICON_VERSION}`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Alsyabella Portfolio",
  },
  icons: {
    icon: [
      { url: `/favicon.ico?v=${ICON_VERSION}`, sizes: "any" },
      { url: `/icon-192.png?v=${ICON_VERSION}`, sizes: "192x192", type: "image/png" },
      { url: `/icon.png?v=${ICON_VERSION}`, sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: `/apple-touch-icon.png?v=${ICON_VERSION}`, sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    url: "https://portofolio-web.alsyaabellaaa.workers.dev",
    siteName: "Alsyabella Portfolio",
    title: "Alsyabella Saputra — Fullstack & Applied AI Solutions Engineer",
    description:
      "Portfolio of Alsyabella Saputra, Fullstack and Applied AI Solutions Engineer building scalable backend systems and applied AI products.",
    images: [
      {
        url: "/assets/logo-as-og.png",
        width: 1024,
        height: 1024,
        alt: "AS Sakura Neural logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Alsyabella Saputra — Fullstack & Applied AI Solutions Engineer",
    description:
      "Portfolio of Alsyabella Saputra, Fullstack and Applied AI Solutions Engineer building scalable backend systems and applied AI products.",
    images: [{ url: "/assets/logo-as-og.png", alt: "AS Sakura Neural logo" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f19",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body className="min-h-screen bg-ink text-mist antialiased">
        {children}
        <ProjectTransitionOverlay />
      </body>
    </html>
  );
}

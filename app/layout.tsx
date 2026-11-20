import type { Metadata, Viewport } from "next";
import "./globals.css";
import { copy } from "../content/referral";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://refer.portea.com";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: copy.meta.title,
  description: copy.meta.description,
  // Personal referral links must not be indexed (SPEC section 9).
  robots: { index: false, follow: false },
  openGraph: {
    type: "website",
    siteName: "Portea",
    title: copy.meta.ogTitle,
    description: copy.meta.ogDescription,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Portea: you have received the gift of care" }],
  },
  twitter: { card: "summary_large_image", title: copy.meta.ogTitle, description: copy.meta.ogDescription, images: ["/og-image.png"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#FFFFFF" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600&family=Poppins:wght@400;500;700&display=swap" />
        {GA_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`,
              }}
            />
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}

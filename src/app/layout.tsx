import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "EMINENTT EXPORTS INDIA PVT. LTD. | Global Trade. Indian Excellence.",
  description:
    "EMINENTT EXPORTS INDIA PVT. LTD. connects global buyers with reliable Indian sources for chemicals and industrial raw materials.",
  keywords: [
    "Indian export company",
    "chemical exports India",
    "industrial raw materials",
    "global trade",
    "B2B chemicals",
    "Indian manufacturers",
    "export house India",
  ],
  authors: [{ name: "EMINENTT EXPORTS INDIA PVT. LTD." }],
  openGraph: {
    title: "EMINENTT EXPORTS INDIA PVT. LTD. | Global Trade. Indian Excellence.",
    description:
      "EMINENTT EXPORTS INDIA PVT. LTD. connects global buyers with reliable Indian sources for chemicals and industrial raw materials.",
    url: "https://www.eminenttexports.com",
    siteName: "EMINENTT EXPORTS INDIA PVT. LTD.",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "EMINENTT EXPORTS INDIA PVT. LTD.",
    description:
      "Global Trade. Indian Excellence. Connecting buyers worldwide with reliable Indian sources.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <meta name="theme-color" content="#0A1628" />
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "EMINENTT EXPORTS INDIA PVT. LTD.",
              description:
                "Indian export company specializing in chemicals and industrial raw materials.",
              url: "https://www.eminenttexports.com",
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "sales",
                availableLanguage: "English",
              },
              address: {
                "@type": "PostalAddress",
                addressCountry: "IN",
              },
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}

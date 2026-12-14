import type { Metadata, Viewport } from "next";
import { Handjet, Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/site/footer";
import { Backdrop } from "@/components/site/backdrop";
import { Header } from "@/components/site/header";
import { TabBar } from "@/components/site/tab-bar";
import { Toaster } from "@/components/ui/toast";
import { EntryStrip } from "@/components/site/entry-strip";
import { SITE_URL, STATIC_SITE } from "@/lib/site";
import { network } from "@/lib/chain/config";

const sans = Instrument_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-instrument",
  display: "swap",
});

// Pixel numerals and titles for the trade window, the family 67 uses.
const pixel = Handjet({
  subsets: ["latin"],
  axes: ["ELGR", "ELSH"],
  variable: "--font-handjet",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const description =
  "A trade room for two on Gno.land: swap GNOT, tokens and NFTs without sending first. Change one item and every approval resets; the second matching approval swaps it all in one transaction.";
const headline = "Trade Window: both or nothing, a trade room for two on Gno.land";

// The same facts for search engines and AI readers; nothing of it shows on screen.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": "https://tradewindow.xyz/#app",
      "name": "Trade Window",
      "url": "https://tradewindow.xyz/",
      "description": "A trade room for two on Gno.land: swap GNOT, tokens and NFTs without sending first. Change one item and every approval resets; the second matching approval swaps it all in one transaction.",
      "applicationCategory": "BlockchainApplication",
      "operatingSystem": "Web",
      "isAccessibleForFree": true,
      "sameAs": [
        "https://dorahacks.io/build/52030"
      ]
    },
    {
      "@type": "SoftwareSourceCode",
      "name": "Trade Window source",
      "codeRepository": "https://github.com/ddintsen/trade-window",
      "programmingLanguage": [
        "Gno",
        "TypeScript"
      ],
      "runtimePlatform": `${network.name} (${network.chainId})`,
      "license": "https://www.apache.org/licenses/LICENSE-2.0",
      "targetProduct": {
        "@id": "https://tradewindow.xyz/#app"
      }
    }
  ]
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: headline, template: "%s, Trade Window" },
  description,
  alternates: { canonical: "/", types: { "text/markdown": "/llms.txt" } },
  openGraph: {
    title: headline,
    description,
    url: SITE_URL,
    siteName: "Trade Window",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: headline, description },
};

export const viewport: Viewport = {
  themeColor: "#0b0e0d",
  colorScheme: "dark",
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${pixel.variable}`}>
      {STATIC_SITE && (
        <head>
          <meta httpEquiv="Content-Security-Policy" content={process.env.SITE_CSP} />
          <meta name="referrer" content="strict-origin-when-cross-origin" />
          <script dangerouslySetInnerHTML={{ __html: "if(self!==top)document.documentElement.style.display='none'" }} />
        </head>
      )}
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-flint px-3 py-2 text-ground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Backdrop />
        <EntryStrip />
        <Header />
        <main id="main" className="flex-1 pb-[var(--tabs)]">
          {children}
        </main>
        {/* Phones and upright tablets get the app's tab bar instead of a website footer. */}
        <div className="max-lg:hidden">
          <Footer />
        </div>
        <TabBar />
        <Toaster />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replaceAll("https://tradewindow.xyz", SITE_URL) }} />
      </body>
    </html>
  );
}

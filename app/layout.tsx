import type { Metadata } from "next";
import { MotionVars } from "@/components/MotionVars";
import { SupportWidget } from "@/components/SupportWidget";
import { SiteFooter } from "@/components/SiteFooter";
import { ChromeGate } from "@/components/ChromeGate";
import { Analytics } from "@/components/Analytics";
import { CookieBanner } from "@/components/CookieBanner";
import { JsonLd } from "@/components/JsonLd";
import { PROVIDER } from "@/lib/legal";
import { CONSENT_DEFAULT_SCRIPT, measurementEnabled } from "@/lib/analytics";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProjectEdge | Egyedi weboldalak és digitális rendszerek",
  description:
    "Egyedi céges weboldalak egyszeri áron, két részletben fizetve: a felét csak a kész oldal jóváhagyása után. A forráskód és a hozzáférések az Önéi.",
  metadataBase: new URL("https://www.projectedge.hu"),
  // Google Search Console tulajdonjog-igazolás. A GA4-es igazolás nem működik,
  // mert a gtag kliensoldalon töltődik be, és a Google robotja csak a nyers
  // HTML-t látja. Ne töröld: az igazolt állapot megszűnik nélküle.
  verification: {
    google: "taI9jaq0TfswyO4niHHbABz6YZ1M76iIAu5DE731kOw"
  },
  // A böngészőfülön és a mobil kezdőlapon is a weboldalon használt PE jel
  // jelenjen meg. Az app/icon.png és app/apple-icon.png ugyanez a jel sötét
  // háttéren; itt kifejezetten deklaráljuk, hogy ne a gyökér /favicon.ico
  // örökölt fájlja nyerjen egyes böngészőkben.
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "512x512" }],
    shortcut: ["/icon.png"]
  },
  openGraph: {
    title: "ProjectEdge | Weboldalak, amelyek üzletet építenek",
    description:
      "Egyedi céges weboldal, amely az Öné lesz. Egyszeri ár, két részletben; ingyenes látványterv és árajánlat 24 órán belül.",
    url: "https://www.projectedge.hu",
    siteName: "ProjectEdge",
    locale: "hu_HU",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "ProjectEdge | Weboldalak, amelyek üzletet építenek",
    description:
      "Egyedi céges weboldal, amely az Öné lesz. Egyszeri ár, két részletben; ingyenes látványterv és árajánlat 24 órán belül."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="hu">
      <head>
        {measurementEnabled ? (
          <script id="consent-default" dangerouslySetInnerHTML={{ __html: CONSENT_DEFAULT_SCRIPT }} />
        ) : null}
      </head>
      <body>
        <a className="skip-link" href="#main-content">Ugrás a tartalomhoz</a>
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "@id": "https://www.projectedge.hu/#business",
          name: PROVIDER.brand,
          legalName: PROVIDER.legalName,
          url: "https://www.projectedge.hu",
          email: PROVIDER.email,
          image: "https://www.projectedge.hu/opengraph-image",
          address: {
            "@type": "PostalAddress",
            streetAddress: "Kard köz 1. B",
            postalCode: "8200",
            addressLocality: "Veszprém",
            addressCountry: "HU"
          },
          areaServed: { "@type": "Country", name: "Magyarország" },
          priceRange: "179 000 Ft-tól",
          founder: { "@type": "Person", name: PROVIDER.contactName }
        }} />
        <Analytics />
        <div id="main-content" tabIndex={-1}>{children}</div>
        <ChromeGate>
          <SiteFooter />
          <SupportWidget />
        </ChromeGate>
        <CookieBanner />
        {/* Keep DOM-mutating reveal effects after the streamed page subtree. */}
        <MotionVars />
      </body>
    </html>
  );
}

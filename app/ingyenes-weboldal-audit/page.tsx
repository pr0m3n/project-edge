import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { AuditRequestSection } from "@/components/AuditRequestSection";
import { JsonLd } from "@/components/JsonLd";
import { TransitionLink } from "@/components/TransitionLink";

export const metadata: Metadata = {
  title: "Ingyenes weboldal-audit és gyorselemzés | ProjectEdge",
  description:
    "Küldje el a weboldala címét, és 24 órán belül megkapja a 3 pontos, személyre szabott elemzést: sebesség, konverzió és mobilélmény. Teljesen ingyenes.",
  alternates: { canonical: "/ingyenes-weboldal-audit" }
};

export default function AuditPage() {
  return (
    <main className="site-shell light-page">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Ingyenes weboldal-audit és gyorselemzés",
          description:
            "3 pontos weboldal elemzés vállalkozásoknak: betöltési sebesség, mobilos használhatóság és konverziós struktúra.",
          provider: { "@id": "https://www.projectedge.hu/#business" },
          areaServed: { "@type": "Country", name: "Magyarország" },
          url: "https://www.projectedge.hu/ingyenes-weboldal-audit"
        }}
      />
      <SiteNav />

      <section className="page-hero compact">
        <p className="micro-label dark">Weboldal-elemzés</p>
        <h1>Ingyenes weboldal-elemzés</h1>
        <p>
          Átnézem a meglévő oldalát három szempont szerint: betöltési sebesség, mobilos
          használhatóság és ajánlatkérés. Az eredményt 24 órán belül e-mailben küldöm.
        </p>
      </section>

      <AuditRequestSection />

      <section className="audit-faq-section" style={{ maxWidth: "1280px", margin: "0 auto", padding: "clamp(60px, 8vw, 100px) clamp(18px, 6vw, 88px)" }}>
        <div className="section-head">
          <p className="micro-label dark">Gyakori kérdések</p>
          <h2>Hogyan zajlik az elemzés?</h2>
        </div>
        <div className="faq-list">
          <details className="faq-item">
            <summary>Tényleg teljesen ingyenes?</summary>
            <p>
              Igen, díjmentes, és nem jár vásárlási kötelezettséggel.
            </p>
          </details>
          <details className="faq-item">
            <summary>Milyen formában kapom meg a visszajelzést?</summary>
            <p>
              E-mailben, szükség esetén egy 2–3 perces képernyővideóval: a három legfontosabb pont,
              amelyen érdemes javítani.
            </p>
          </details>
          <details className="faq-item">
            <summary>Mi történik az elemzés után?</summary>
            <p>
              A javaslatokat megvalósíthatja a jelenlegi fejlesztőjével vagy saját maga is. Ha pedig
              szeretné, hogy én építsek Önnek egy modern, gyors új oldalt, kérhet tőlem ingyenes
              látványtervet és árajánlatot.
            </p>
          </details>
        </div>
      </section>

      <section className="cta-band">
        <h2>Új oldal: látványterv és árajánlat</h2>
        <TransitionLink className="button primary" href="/#projektbrief">
          Ingyenes látványterv és árajánlat
        </TransitionLink>
      </section>
    </main>
  );
}

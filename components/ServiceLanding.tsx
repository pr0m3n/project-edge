import { JsonLd } from "@/components/JsonLd";
import { OfferPricing } from "@/components/OfferPricing";
import { BriefStage } from "@/components/BriefStage";
import { WorkDeck } from "@/components/WorkDeck";
import { SiteNav } from "@/components/SiteNav";

export type ServiceLandingContent = {
  slug: string;
  eyebrow: string;
  title: string;
  lead: string;
  promise: string;
  audience: string[];
  outcomes: Array<{ title: string; copy: string }>;
  process: Array<{ title: string; copy: string }>;
  faq: Array<[string, string]>;
};

export function ServiceLanding({ content }: { content: ServiceLandingContent }) {
  const url = `https://www.projectedge.hu/${content.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: content.title,
    description: content.lead,
    provider: { "@id": "https://www.projectedge.hu/#business" },
    areaServed: { "@type": "Country", name: "Magyarország" },
    url
  };

  return (
    <main className="site-shell light-page service-landing">
      <JsonLd data={jsonLd} />
      <SiteNav />
      <section className="landing-hero">
        <div>
          <p className="micro-label dark">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p>{content.lead}</p>
          <div className="hero-command">
            <a className="button primary" href="#projektbrief">Ingyenes látványterv és ajánlat</a>
            <a className="button secondary" href="#arak">Árak és fizetés</a>
          </div>
        </div>
        <aside><span>PROJECTEDGE · EGYSZERI ÁRON</span><strong>{content.promise}</strong><ul>{content.audience.map((item) => <li key={item}>{item}</li>)}</ul></aside>
      </section>

      <WorkDeck />

      <section className="landing-outcomes">
        <header><p className="micro-label dark">Nem csak látvány</p><h2>Mit kap a végén?</h2></header>
        <div>{content.outcomes.map((item, index) => <article key={item.title}><span>0{index + 1}</span><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
      </section>

      <section className="landing-process">
        <header><p className="micro-label">Követhető folyamat</p><h2>Kérésből működő weboldal.</h2></header>
        <ol>{content.process.map((item, index) => <li key={item.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.copy}</p></div></li>)}</ol>
      </section>

      {/* A PriceEstimator saját bevezetője itt kikapcsolva: a fenti section-head
          már ugyanazt mondja el, két azonos árfejléc volt egymás alatt. */}
      <section className="landing-pricing"><div className="section-head"><p className="micro-label dark">Árak és fizetés</p><h2>Egyszeri ár, két részletben.</h2><p>A felét a szerződéskor fizeti, a másik felét akkor, amikor a kész oldalt jóváhagyta. Utána a weboldal a forráskóddal és minden hozzáféréssel együtt az Öné.</p></div><OfferPricing /></section>

      {/* Helyben kérhető, ugyanaz a látványterv-kérő, mint a főoldalon: a
          fizetett forgalom ne hagyja el a landinget a kitöltés előtt. Az
          árkártyák és a záró CTA is ide (#projektbrief) mutatnak. */}
      <BriefStage />

      <section className="voices-section">
        <div className="section-head">
          <p className="micro-label dark">Miért én</p>
          <h2>Kivel dolgozik együtt?</h2>
        </div>
        <div className="voices-grid">
          {/* A rács három oszlopos: a kártyák száma HÁROM marad, különben a
              negyedik egyedül lóg a második sorban. Ezért az éles ügyfélmunka
              nem új kártyát kapott, hanem ez lett belőle — a Checky egy
              tagmondattal, linkkel megmarad mellette. */}
          <article className="voice-card feature">
            <p className="voice-claim">
              Az{" "}
              <a href="https://autoaesthetik.hu" rel="noreferrer" target="_blank">autoaesthetik.hu</a>{" "}
              fizető ügyfélnek épült, és élesben fut: a tervezéstől a kódig egy kézből. A{" "}
              <a href="https://checky.hu" rel="noreferrer" target="_blank">Checky.hu</a>-nál ugyanez
              a felület mellett a backendre és az adatkezelésre is igaz. Éles munkák, nem
              portfólió-képek.
            </p>
            <div className="voice-author">
              <div>
                <strong>
                  <a href="https://autoaesthetik.hu" rel="noreferrer" target="_blank">autoaesthetik.hu megnyitása ↗</a>
                </strong>
                <span>éles ügyfélreferencia</span>
              </div>
            </div>
          </article>
          <article className="voice-card">
            <p className="voice-claim">
              Nem ügynökség vagyok, hanem egy fejlesztő, aki a tervezéstől a kódig és az indításig
              mindent maga csinál. Velem egyeztet, én építem, és én is felelek érte.
            </p>
            <div className="voice-author">
              <div>
                <strong>Patrik</strong>
                <span>alapító · fejlesztő · ProjectEdge</span>
              </div>
            </div>
          </article>
          <article className="voice-card">
            <p className="voice-claim">
              Az átadás után minden az Öné: domain, forráskód, adatbázis. Az átadás lépésenként
              megy, írásban, és a lezárásától még 30 napig díjmentesen javítom, ami elromlik.
            </p>
            <div className="voice-author">
              <div>
                <strong>Nincs bezárás</strong>
                <span>saját tulajdon + 30 nap hibajavítás</span>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="faq-section">
        <div className="section-head"><p className="micro-label dark">GYIK</p><h2>A döntés előtt.</h2></div>
        <div className="faq-list">{content.faq.map(([question, answer]) => <details className="faq-item" key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </section>

      <section className="cta-band"><h2>Nézze meg, milyen lehetne az oldala, és mennyibe kerülne, mielőtt bármit eldönt.</h2><a className="button primary" href="#projektbrief">Ingyenes látványtervet és ajánlatot kérek</a></section>
    </main>
  );
}

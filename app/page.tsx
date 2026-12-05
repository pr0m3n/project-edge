import type { Metadata } from "next";
import Image from "next/image";
import { ShaderBackdrop } from "@/components/ShaderBackdrop";
import { ModelViewer } from "@/components/ModelViewer";
import { TransitionLink } from "@/components/TransitionLink";
import { SiteNav } from "@/components/SiteNav";
import { PosterHero, PosterHeroFollow } from "@/components/PosterHero";
import { OfferPricing } from "@/components/OfferPricing";
import { BriefStage } from "@/components/BriefStage";
import { WorkDeck } from "@/components/WorkDeck";
import { PhoneLink } from "@/components/PhoneLink";
import { ContactButton } from "@/components/ContactButton";
import { STUDIO_PHONE_LABEL } from "@/lib/contact";
import { HOME_FAQS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Céges weboldal készítés egyszeri áron | ProjectEdge",
  description: "Egyedi céges weboldal, amely az Öné lesz: egyszeri díj két részletben, a felét csak a kész oldal jóváhagyása után fizeti. Ingyenes látványterv és árajánlat 24 órán belül.",
  alternates: { canonical: "/" }
};

const paths = [
  {
    href: "/szolgaltatasok",
    eyebrow: "01",
    title: "Szolgáltatások és árak",
    copy: "Új oldal, újratervezés, katalógus, egyedi rendszer. Árak és fizetés."
  },
  {
    href: "/folyamat",
    eyebrow: "02",
    title: "A munka menete",
    copy: "A lépések az ajánlatkéréstől az átadásig, és hogy mikor mennyit fizet."
  },
  {
    href: "/munkak",
    eyebrow: "03",
    title: "Munkák",
    copy: "Ügyféloldalak és bemutatók, mindegyik megnyitható."
  }
];

const proof = [
  "Egyedi felépítés",
  "Mobilra tervezve",
  "Két részletben fizetve",
  "A forráskód az Öné",
  "30 nap díjmentes hibajavítás",
  "Látványterv 24 órán belül"
];

export default function Home() {
  return (
    <main className="site-shell">
      <SiteNav />

      {/* A korábbi heró (auróra-shader + szerkesztői oszlop + lebegő
          dashboard-makett) helyére került a poszter-heró. A makett volt az
          oldal legáltalánosabb eleme — minden SaaS-sablon hozza —, a
          kéz-ceruza viszont emberi és megjegyezhető. Az ár és a fő gomb nem
          veszett el: a heró alsó sávjában állnak. */}
      <PosterHero />

      {/* A sötét nyitórészt közvetlenül a referenciák követik. */}
      <PosterHeroFollow>
      <WorkDeck />

      {/* A látványterv-kérés közvetlenül a munkák után: előbb a bizonyíték,
          aztán a kérés. Korábban az árak UTÁN állt, ~6–7 képernyőnyi görgetés
          mélyén, ahová a látogatók többsége el sem jutott. Az árkártyák
          „Ezt választom” gombjai ide (#projektbrief) görgetnek vissza. */}
      <BriefStage />
      <section className="proof-marquee" aria-label="ProjectEdge előnyök">
        <div className="proof-track">
          {[...proof, ...proof].map((item, index) => (
            <span className="proof-pill" key={index}>
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="price-teaser">
        <div className="section-head">
          <p className="micro-label dark">Árak és fizetés</p>
          <h2>Egyszeri ár, két részletben.</h2>
          <p>
            A felét a szerződéskor fizeti, a másik felét akkor, amikor a kész oldalt jóváhagyta.
            Utána a weboldal a forráskóddal és minden hozzáféréssel együtt az Öné.
          </p>
        </div>
        <OfferPricing />
      </section>

      <section className="founder-section">
        <div className="founder-card">
          <Image
            alt="Patrik, a ProjectEdge alapítója és fejlesztője"
            className="founder-photo"
            fill
            sizes="(max-width: 880px) calc(100vw - 36px), 42vw"
            src="/profile/patrik.png"
          />
          <span className="founder-photo-tag">{"// Üdvözlöm, Patrik vagyok."}</span>
          <div className="founder-badge">
            <strong>Patrik</strong>
            <span>alapító · fejlesztő · ProjectEdge</span>
          </div>
        </div>
        <div className="founder-copy">
          <p className="micro-label dark">Ki vagyok</p>
          <h2>Ki készíti az oldalt</h2>
          <p>
            Patrik vagyok, egyedül dolgozom. Én tervezem meg az oldalt, én írom a szöveget, én
            építem meg és én élesítem. Végig velem egyeztet.
          </p>
          <div className="founder-tags">
            <span>Next.js</span>
            <span>Supabase</span>
            <span>Full-stack</span>
            <span>3D / Motion</span>
            <span>UI/UX</span>
          </div>
        </div>
      </section>

      <section className="orbit-section">
        {/* A „mindent egy kézben" üzenetet a fenti founder-szekció mondja ki;
            itt már csak az érdekel, mi történik a start és az élesítés között. */}
        <div className="orbit-copy">
          <p className="micro-label">Folyamat</p>
          <h2>A munka menete</h2>
          <p>
            Három szakasz. Mindegyik végén megnézheti, hol tart az oldal.
          </p>
          <ul className="orbit-facts">
            <li>Struktúra és vizuális tervezés</li>
            <li>Fejlesztés és rendszerkapcsolatok</li>
            <li>Mobilos finomhangolás és élesítés</li>
          </ul>
          <TransitionLink className="button spectral" href="/folyamat">
            Így dolgozom
          </TransitionLink>
        </div>
        <div className="planet-stage">
          <ModelViewer
            alt="A teljes projektfolyamatot jelképező pixelbolygó"
            className="model-frame planet-model"
            exposure="0.9"
            src="/models/pixel_planet_trappist-1-e.glb"
          />
          <span className="orbit-line one" />
          <span className="orbit-line two" />
        </div>
      </section>

      <section className="no-call">
        <ShaderBackdrop variant="halftone" />
        <div className="no-call-scrim" aria-hidden="true" />
        <div>
          <p className="micro-label">Ügyfélkapu & Egyeztetés</p>
          <h2>Nem kötelező telefonálnia.</h2>
          <p className="nc-copy">
            A látványtervet és az ajánlatot e-mailben kapja, a munka indulása után pedig az ügyfélkapuban
            követi a haladást, ott kérdez és ott hagyja jóvá a kész oldalt, amikor Önnek kényelmes. A teljes
            folyamat végigvihető írásban, kötelező értekezletek nélkül.
          </p>
          {/* Korábban „Indítás az ügyfélkapun" volt, ami regisztrációra vitt —
              a mérés szerint aki odáig jutott, egyikük sem regisztrált. Az
              egyetlen eddigi hirdetési megkeresés viszont chaten jött. Ezért a
              fő gomb a chatet nyitja; a meglévő ügyfél a belépést lent találja. */}
          <ContactButton className="button primary">Írjon nekem chaten</ContactButton>
          {/* A szakasz eddig azzal zárult, hogy „ha telefonon egyeztetnél,
              állok rendelkezésedre" — csak épp nem volt mit hívni. */}
          <p className="nc-phone">
            Ha mégis inkább telefonálna: <PhoneLink>{STUDIO_PHONE_LABEL}</PhoneLink>
            <br />
            Már ügyfelem? <TransitionLink href="/ugyfelkapu">Belépés az ügyfélkapuba</TransitionLink>
          </p>
        </div>
        <ul className="nc-list">
          <li>A teljes folyamat írásban, kötelező értekezletek nélkül</li>
          <li>Szerződés, haladás és jóváhagyás egy helyen</li>
          <li>Közvetlen válaszok az ügyfélkapuban</li>
        </ul>
      </section>

      <section className="faq-section" id="gyik">
        <div className="section-head">
          <p className="micro-label dark">GYIK</p>
          <h2>Gyakori kérdések</h2>
        </div>
        <div className="faq-list">
          {HOME_FAQS.map(([question, answer]) => (
            <details className="faq-item" key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Az ingyenes gyorselemzés innen kikerült: a főoldalnak egy ajánlata
          van, a látványterv (fent, `BriefStage`). Két ingyenes ajánlat egymás
          alatt egymással versenyzett. Az elemzés a saját landing oldalán
          (/ingyenes-weboldal-audit) megmaradt. */}

      {/* Kivezető linkek szándékosan a lap végén: a funnel közepén elvitték
          a fizetett forgalmat az árak és a brief elől. */}
      <section className="route-section">
        <div className="route-intro">
          <p className="micro-label dark">Oldalak</p>
          <h2>További információ</h2>
        </div>
        <div className="route-grid">
          {paths.map((path) => (
            <TransitionLink className="route-tile" href={path.href} key={path.href}>
              <span>{path.eyebrow}</span>
              <h3>{path.title}</h3>
              <p>{path.copy}</p>
              <strong>Megnyitás</strong>
            </TransitionLink>
          ))}
        </div>
      </section>

      </PosterHeroFollow>
    </main>
  );
}

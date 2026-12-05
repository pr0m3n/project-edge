import type { Metadata } from "next";
import Image from "next/image";
import { SiteNav } from "@/components/SiteNav";
import { TransitionLink } from "@/components/TransitionLink";
import { WorkGallery, WorkHero } from "@/components/WorkGallery";
import { WordRoll } from "@/components/WordRoll";
import { PledgeScroll } from "@/components/PledgeScroll";
import { WORKS } from "@/lib/works";

export const metadata: Metadata = {
  title: "Munkák és projektbemutatók | ProjectEdge",
  description: "Élesben futó ügyfélmunkák és végigkattintható mintaprojektek: mit építek, kinek, és hogyan néz ki használat közben.",
  alternates: { canonical: "/munkak" }
};

const pledges = [
  {
    quote: "Az ügyfélkapuban látja, mi készült el, és mi következik.",
    name: "Haladás",
    role: "ügyfélkapu"
  },
  {
    quote: "Mobilra tervezve, gyors betöltéssel, kattintható telefonszámmal és ajánlatkérő űrlappal.",
    name: "Felépítés",
    role: "mobil + ajánlatkérés"
  },
  {
    quote: "A kész oldalt privát linken nézi meg. A második részletet csak a jóváhagyás után fizeti.",
    name: "Fizetés",
    role: "két részletben"
  }
];

export default function WorkPage() {
  return (
    <main className="site-shell light-page">
      <SiteNav />

      <WorkHero />

      <WorkGallery />

      {/* Ez a sáv nem dísz: a munkaválasztó után hosszú világos futam
          következett, amiben a látogató elveszítette, hogy hol tart. Egy
          keskeny sötét csík kettévágja — és közben egy sorban elmondja,
          amit az egész oldal állít: sokféle üzleti célra építek. */}
      <section className="roll-band" aria-label="Üzleti célok">
        <WordRoll prefix="Típusok:" words={WORKS.map((work) => work.goal)} />
      </section>

      <PledgeScroll pledges={pledges} />

      {/* A záró sávban NEM a munkák számának van helye: aki idáig ért, már
          végignézte őket, tehát a kérdés nem az, hogy tudok-e építeni, hanem
          hogy kinek ír és mi történik utána. Ezért az utolsó kép egy arc, a
          szöveg pedig a következő lépésről szól. */}
      <section className="cta-band">
        <div className="cta-band-copy">
          <h2>Látványterv és árajánlat 24 órán belül</h2>
          <p className="cta-band-sub">
            Írja le pár mondatban, mire lenne szüksége, és 24 órán belül küldök Önnek egy ingyenes
            látványtervet és árajánlatot, kötelezettség nélkül.
          </p>
          <span className="cta-signoff">
            <Image
              alt=""
              className="cta-signoff-photo"
              height={140}
              sizes="52px"
              src="/profile/patrik.png"
              width={105}
            />
            <span>
              <b>Patrik válaszol, nem egy űrlap.</b>
              <small>alapító · fejlesztő · ProjectEdge</small>
            </span>
          </span>
        </div>
        {/* A gomb eddig az ügyfélkapura vitt, vagyis egy bejelentkező képernyőre
            — miközben a szöveg fölötte azt ígéri, hogy „írd le pár mondatban".
            A főoldali brief gyorssávja pontosan ez: egy mondat, regisztráció
            nélkül. A többi oldal CTA-ja azért mutat az ügyfélkapura, mert ott a
            felirat is adatlapot ígér („Projekt indítása"). */}
        <TransitionLink className="button primary" href="/#projektbrief">
          Ingyenes látványtervet kérek
        </TransitionLink>
      </section>
    </main>
  );
}

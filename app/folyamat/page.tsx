import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { TransitionLink } from "@/components/TransitionLink";
import { ProcessTimeline, type FlowStep } from "@/components/ProcessTimeline";
import { InteractiveFlowStage } from "@/components/InteractiveFlowStage";

export const metadata: Metadata = {
  title: "A közös munka folyamata | ProjectEdge",
  description: "A díjmentes látványtervtől az átadásig: így készül a weboldal, és így fizeti két részletben, a második felét a kész oldal jóváhagyása után.",
  alternates: { canonical: "/folyamat" }
};

const steps: FlowStep[] = [
  {
    number: "01",
    title: "Megismerem",
    copy: "Ír pár sort: mivel foglalkoznak, mi nem működik most, kiket szeretnének elérni. 24 órán belül megkapja a látványtervet és az árajánlatot.",
    tag: "ingyenes, 24 órán belül",
    scene: "brief"
  },
  {
    number: "02",
    title: "Rendet rakok",
    copy: "A szerződés és az előleg után összerakom, milyen oldalak kellenek, és mi hova kerül. Itt dől el, mire nincs szükség, hogy ne fizessen feleslegesen.",
    tag: "az első 1–2 nap",
    scene: "terv"
  },
  {
    number: "03",
    title: "Felépítem",
    copy: "Megépítem, mobilra is, és megírom a szövegeket. Közben az ügyfélkapuban végig látja, hol tartok.",
    tag: "a projekt nagy része",
    scene: "epites"
  },
  {
    number: "04",
    title: "Megnézi és jóváhagyja",
    copy: "Privát előnézeti linken megkapja a kész oldalt, itt kér módosítást. A második részletet csak a jóváhagyása után fizeti, és csak utána élesítem.",
    tag: "Önnél a döntés",
    scene: "jovahagyas"
  },
  {
    number: "05",
    title: "Átadom",
    copy: "A forráskódot, a domaint és minden hozzáférést a saját fiókjaiba adom át. Az első 30 napban díjmentesen javítom, ami csak éles használatban derül ki.",
    tag: "az átadás után is",
    scene: "finomitas"
  }
];

export default function ProcessPage() {
  return (
    <main className="site-shell dark-page">
      <SiteNav />
      <section className="page-hero compact inverse">
        <p className="micro-label">Folyamat</p>
        <h1>Így megy a közös munka, lépésről lépésre.</h1>
        <p className="process-intro">
          Nem a látvánnyal kezdünk. Előbb megértem, mivel foglalkoznak és kiknek, utána jön a
          design és a kód.
        </p>
      </section>
      <section className="proc-list">
        <ProcessTimeline steps={steps} />
      </section>

      {/* Interaktív Két Útvonal Színpad Művészi WebGL Shaderrel és Élő Szimulációval */}
      <InteractiveFlowStage />
      <section className="delivery-times" aria-labelledby="delivery-times-title">
        <div><p className="micro-label">Várható elkészítés</p><h2 id="delivery-times-title">Gyors, de nem kapkodós.</h2><p>Az idő a szerződéstől és a szükséges anyagok beérkezésétől számít. Nagyobb munkánál az ajánlatban pontos ütemtervet adok.</p></div>
        <dl><div><dt>Bemutatkozó oldal</dt><dd>2–4 munkanap</dd></div><div><dt>Céges weboldal</dt><dd>1–3 hét</dd></div><div><dt>Katalógus, egyedi</dt><dd>ütemterv szerint</dd></div></dl>
      </section>
      <section className="cta-band dark">
        <h2>Írjon pár sort, és 24 órán belül megkapja a látványtervet és az árajánlatot.</h2>
        <TransitionLink className="button primary" href="/#projektbrief">
          Ingyenes látványterv és ajánlat
        </TransitionLink>
      </section>
    </main>
  );
}

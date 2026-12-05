import type { ReactElement } from "react";
import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav";
import { OfferPricing } from "@/components/OfferPricing";
import { BriefStage } from "@/components/BriefStage";
import { BuildTower } from "@/components/BuildTower";
import { SolutionBranches, type Branch } from "@/components/SolutionBranches";
import { StackRow } from "@/components/StackRow";
import { LOGO_DESIGN_PRICE, formatHuf } from "@/lib/subscriptions";
import {
  IconGlobe,
  IconKey,
  IconShapes,
  IconDroplet,
  IconPen,
  IconCamera,
  IconLink,
  IconPhone,
  IconBarChart,
  IconReceipt
} from "@/components/icons";

export const metadata: Metadata = {
  title: "Szolgáltatások és árak: céges weboldal, katalógus, egyedi rendszer | ProjectEdge",
  description: "Bemutatkozó oldal, céges weboldal, termékkatalógus és egyedi rendszer egyszeri áron, két részletben fizetve. A forráskód és a hozzáférések az Önéi.",
  alternates: { canonical: "/szolgaltatasok" }
};

const services = [
  ["Új céges weboldal", "Egyedi, mobilra tervezett oldal a cége ajánlatára építve, nem sablonból. Szövegírással, ajánlatkérő űrlappal és keresőbarát alapokkal."],
  ["Meglévő oldal újratervezése", "A régi oldal nem akadály, hanem kiindulás: a tartalmat és a régi címeket áthozom, hogy a Google-helyezés se vesszen el. A domain marad."],
  ["Katalógus és termékoldalak", "Termékkörök, típustáblák, szűrhető katalógus és kereső, a meglévő webshophoz vagy rendszerhez kötve, ha van ilyen."],
  ["Egyedi rendszer", "Belépés, ügyfélkapu, adatbázis, foglalás vagy automatizált folyamat, egyedi fejlesztésként, saját ajánlattal."],
  ["Gondozás az átadás után", "Az első 30 napban díjmentesen javítok minden technikai hibát. Utána, ha kéri, külön díjért figyelem, frissítem és mentem az oldalt."]
];

// Ügyféltípus → megoldás → mire használjuk (az ár a lenti csúszkás becslőben van,
// hogy ne legyen két, egymástól eltérő megjelenésű ár-forrás az oldalon)
const solutions: Array<{
  type: string;
  who: string;
  stack: string;
}> = [
  {
    type: "Most indulnak, vagy egy szép bemutatkozó kell",
    who: "Egyéni vállalkozó, helyi szolgáltató, aki egy gyors, meggyőző oldalt szeretne.",
    stack: "Egyoldalas vagy néhány aloldalas bemutatkozó oldal, felesleges rendszer nélkül. A bemutatkozó szint 179 000 Ft-tól."
  },
  {
    type: "Komoly céges weboldal több aloldallal",
    who: "Működő cég, amely bizalmat épít, ajánlatkérést vár, és ki akar tűnni a versenytársak közül.",
    stack: "Egyedi céges oldal szolgáltatásonkénti aloldalakkal, igény szerint szerkesztőfelülettel (pl. WordPress), hogy az árakat maga frissíthesse. 500 000 Ft-tól."
  },
  {
    type: "Már van oldala, de nem hoz ügyfelet",
    who: "Van működő oldala, de lassú, elavult, vagy nem érkezik rajta megkeresés.",
    stack: "Új oldal épül a helyére, a tartalmat és a régi címeket áthozom. A domain marad, az ár a terjedelemtől függ, ugyanúgy, mint egy új oldalnál."
  },
  {
    type: "Egyedi rendszer, ügyfélkapu, admin",
    who: "Belépés, adatkezelés, kezelőfelület, foglalás vagy automatizált folyamatok kellenek.",
    stack: "Egyedi webalkalmazás adatbázissal, belépéssel és jogosultságkezeléssel. Pont ilyen a ProjectEdge saját ügyfélkapuja is."
  }
];

// A négy megoldás és a két különleges eset a látogató kiindulási helyzete
// szerint van ágakba rendezve. Korábban mind a hat egyetlen, 4100 pixel magas
// szekcióban állt egymás alatt — mindenki elolvasta a másik háromnak szólót is.
const branches: Branch[] = [
  {
    id: "uj",
    label: "Még nincs oldalunk",
    hint: "Most indulunk, vagy nincs online jelenlétünk",
    cards: [solutions[0], solutions[1]],
    extras: []
  },
  {
    id: "van",
    label: "Van, de nem hoz ügyfelet",
    hint: "A régi oldal a kiindulás, a domain marad",
    cards: [solutions[2]],
    extras: [
      {
        title: "Meglévő oldal gondozása",
        copy: "Már van egy működő oldala, és kell valaki, aki figyel rá: frissítés, mentés, mérés, apró javítások, rendszeres jelentés.",
        price: "külön ajánlat szerint"
      }
    ]
  },
  {
    id: "rendszer",
    label: "Egyedi rendszer kell",
    hint: "Belépés, adatbázis, ügyfélkapu, egyedi fejlesztésként",
    cards: [solutions[3]],
    extras: [],
    // Egy webapp nem termék, hanem megbízás: nem űrlapon rendelik meg, hanem
    // beszélgetés után. Ezért itt nincs ár és nincs önkiszolgáló brief,
    // csak egy kapcsolatfelvételi kiút.
    talk: {
      title: "Ehhez saját ajánlat kell.",
      copy: "Egy belépéssel, adatbázissal és jogosultságkezeléssel működő rendszer nagy munka, ezért mindig egyedi ajánlattal és ütemtervvel indul. Írja le, mire van szüksége, és átbeszéljük.",
      cta: "Írok róla"
    }
  }
];

const bring: Array<{ Icon: (props: { size?: number }) => ReactElement; title: string; copy: string }> = [
  { Icon: IconGlobe, title: "Domain", copy: "Ha már van, marad. Ha nincs, írjon két-három névötletet, és segítek a regisztrációban. A domain az Ön nevére és az Ön fiókjába kerül." },
  { Icon: IconKey, title: "Tárhely és hozzáférések", copy: "A tárhely is a saját fiókjába kerül, a díját közvetlenül a szolgáltatónak fizeti. A beállítást elvégzem, az átadáskor minden belépési adatot megkap." },
  { Icon: IconShapes, title: "Logó", copy: `Lehetőleg vektoros (ai/svg/pdf). Ha nincs, letisztult szöveges logót készítek a cégnévből, felár nélkül. Teljes logótervezést ${formatHuf(LOGO_DESIGN_PRICE)} egyszeri felárért kérhet.` },
  { Icon: IconDroplet, title: "Színek, betűtípus", copy: "Ha van arculati kézikönyve, márkaszíne vagy betűtípusa, jelezze. Ha nincs, rám bízhatja." },
  { Icon: IconPen, title: "Szövegek", copy: "A szövegírást az ár tartalmazza, az Ön vázlatából vagy a régi oldalból dolgozom. Ha Ön írja, azt is szívesen átveszem." },
  { Icon: IconCamera, title: "Képek", copy: "A saját fotók sokat dobnak az oldalon. Ha nincs, válogatott fotókkal és termékképekkel oldom meg." },
  { Icon: IconLink, title: "Közösségi linkek", copy: "Facebook, Instagram, LinkedIn, Google Cégprofil — amit ki szeretne tenni." },
  { Icon: IconPhone, title: "Kapcsolat", copy: "A megjelenő e-mail-cím és telefonszám, ahol az ügyfelei elérik." },
  { Icon: IconBarChart, title: "Analytics", copy: "Ha van Google Analytics a régi oldalon, a hozzáférés segít megérteni a számokat. Ha nincs, beállítom." },
  { Icon: IconReceipt, title: "Számlázási adatok", copy: "A szerződéshez és a számlához: cégnév, adószám, székhely." }
];

export default function ServicesPage() {
  return (
    <main className="site-shell light-page">
      <SiteNav />
      {/* A hero korábban egy 57 szavas bekezdéssel indult — a részletek
          (kivásárlás, felújítás, egyedi rendszer) lejjebb, a saját águkban vannak. */}
      <section className="page-hero compact hero-with-tower">
        <div>
          <p className="micro-label dark">Szolgáltatások</p>
          <h1>Annyit építek, amennyi kell.</h1>
          <p>
            Egyszeri díjért, két részletben fizetve. A kész oldalt a forráskóddal és minden
            hozzáféréssel együtt átadom, onnantól az Öné.
          </p>
        </div>
        <BuildTower level={3} />
      </section>

      {/* Korábban öt nagy, váltakozó színű kocka volt, bennük 40 pixeles
          címsorokkal — dobozokként olvasódtak, nem tartalomként. Most egy
          összefüggő lista hajszálvonalakkal, bal oldali sorszámoszloppal. */}
      <section className="service-ledger">
        {services.map(([title, copy], index) => (
          <article className="ledger-row" key={title}>
            <span className="ledger-num">{String(index + 1).padStart(2, "0")}</span>
            <h2>{title}</h2>
            <p>{copy}</p>
          </article>
        ))}
      </section>

      <section className="solutions-section">
        <div className="solutions-head">
          <p className="micro-label dark">Megoldás minden helyzetre</p>
          <h2>Megnézem, hol tart, és pontosan azt ajánlom, ami kell.</h2>
          <p>
            Nem beszélem rá egy összetett rendszerre, ha egy jól felépített bemutatkozó oldal is elég.
            Válassza ki, hol tart most, és csak az Önre vonatkozó részt olvassa el.
          </p>
        </div>

        <SolutionBranches branches={branches} />

        {/* A csomagárak ELŐTT áll: mire a három kártyához ér a szem, már tudja,
            mi van az ár mögött. Utána állva ugyanez csak utólagos magyarázat
            lenne egy számra, amit a látogató addigra elkönyvelt. */}
        <StackRow />

        <OfferPricing />
      </section>

      <section className="bring-section">
        <div className="bring-head">
          <p className="micro-label dark">Mire lesz szükség</p>
          <h2>Ezeket kérdezem meg induláskor.</h2>
          <p>
            A szerződés után ezekre kérdezek rá, de nyugodtan kérjen ajánlatot akkor is, ha még nincs
            meg minden. Ami hiányzik, később pótolható, és sok mindenben segítek.
          </p>
        </div>
        {/* Nyíló lista, nem kártyarács. Tíz tétel van, és a Logó szövege
            ötször hosszabb a többinél — egyforma magasságú kártyákban ez
            sosem áll össze. Így minden sor egyforma, a részlet pedig
            kattintásra nyílik. Rejtett jelölőnégyzettel megy, nem
            JavaScripttel, és több sor is nyitva lehet egyszerre. */}
        <div className="bring-list">
          {bring.map(({ Icon, title, copy }, index) => (
            <div className="bring-row" key={title} style={{ "--row": index } as React.CSSProperties}>
              <input className="bring-switch" id={`bring-${index}`} type="checkbox" />
              <label className="bring-summary" htmlFor={`bring-${index}`}>
                <span className="bring-num">{String(index + 1).padStart(2, "0")}</span>
                <span className="bring-icon" aria-hidden="true"><Icon /></span>
                <strong>{title}</strong>
                <span className="bring-caret" aria-hidden="true" />
              </label>
              <div className="bring-panel">
                <div>
                  <p>{copy}</p>
                </div>
              </div>
              <span className="bring-rule" aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>

      {/* Az árkártyák „Ezt választom” gombjai a #projektbrief horgonyra mutatnak,
          ezért a kérő itt is az oldalon van — korábban a gomb a semmibe vitt,
          a záró sáv pedig fiókot kért az ügyfélkapuban. */}
      <BriefStage />
    </main>
  );
}

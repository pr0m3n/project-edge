/**
 * A munkák EGYETLEN forrása.
 *
 * Korábban ugyanez a lista három helyen élt külön-külön (`WorkDeck` a
 * főoldalon, `LiveWorkBand` és `DemoPicker` a `/munkak` oldalon), és a két
 * utóbbi ketté is vágta őket „élesben futó" és „mintaprojekt" csoportra. Ez a
 * bontás önmaga ellen dolgozott: a látogató megszámolta, hogy csak kettő fut
 * élesben, és abból arra következtetett, hogy nincs több ügyfél.
 *
 * Itt egy lista van, rangsor nélkül. A különbséget nem címke hordozza, hanem
 * maga a link: egy futó oldal a saját domainjére visz, egy bemutató a
 * `/demo/...` útvonalra. Ez igaz marad anélkül, hogy a lap rangsorolná őket.
 *
 * ÚJ MUNKA FELVÉTELE = EGY ELEM EBBEN A TÖMBBEN. A hero csíkja, a rács és a
 * főoldali pakli mind innen olvas, a CSS pedig elemszám-független — nincs
 * beégetett darabszám sehol, és nincs mit átírni utána.
 *
 * A sorrend számít: ez a megjelenés sorrendje mindhárom felületen.
 */

export type Work = {
  id: string;
  name: string;
  /** A kártya fő üzenete: milyen üzleti célt old meg. Ezt olvassa el először. */
  goal: string;
  /** Szakma és hely, ha van értelme. */
  industry: string;
  copy: string;
  /** Külső domain vagy belső `/demo/...` útvonal. */
  href: string;
  /** Külső oldal esetén a link új ablakban nyílik, és a domain a linkfelirat. */
  external: boolean;
  src: string;
  width: number;
  height: number;
  /**
   * Rövid vélemény a kártya aljára. CSAK valódi, az adott ügyféltől kapott
   * mondat kerülhet ide, a nevével és hozzájárulásával — kitalált vélemény
   * nem (fogyasztóvédelmi tilalom, és lebukáskor az összes referenciát viszi).
   */
  quote?: { text: string; name: string; role?: string };
  /**
   * Ugyanabban a címkében egy ellenőrizhető tény, ha nincs ügyfélvélemény.
   * Idézőjel és személynév nélkül jelenik meg, hogy ne lehessen véleménynek nézni.
   */
  fact?: { text: string; caption: string };
};

export const WORKS: Work[] = [
  {
    id: "fablemotion",
    name: "fablemotion",
    goal: "Portfólió ajánlatkéréssel",
    industry: "Motion design",
    copy:
      "Motion design stúdió 3D portfóliója: görgetésre a vázlattól a kész animációig épül fel minden munka.",
    href: "https://fablemotion.hu",
    external: true,
    src: "/work/refs/fablemotion.webp",
    width: 1440,
    height: 900,
    quote: { text: "Nagyon prémium oldal lett, teljesen le vagyok nyűgözve.", name: "Marci" }
  },
  {
    id: "smart-accountancy",
    name: "Smart Accountancy",
    goal: "Árajánlatkérés online",
    industry: "Könyvelőiroda · Sopron",
    copy:
      "Online könyvelőiroda Soprontól Szegedig. Egy havi határidő-menetrend mutatja meg, mi készül el és mikor, és minden szolgáltatás mellett ott az árajánlatkérés.",
    href: "https://sakft.hu",
    external: true,
    src: "/work/refs/smart-accountancy.webp",
    width: 1440,
    height: 900,
    fact: {
      text: "Öt szolgáltatás mintadokumentumokkal, négylépéses ügymenet és árajánlatkérő űrlap.",
      caption: "Élesben · sakft.hu"
    }
  },
  {
    id: "zsongorko",
    name: "Zsongorkő Gyógyszertár",
    goal: "Recept-félretétel telefonon",
    industry: "Gyógyszertár · Pécs",
    copy:
      "Pécsi patika 1999 óta. Élő „most nyitva” jelzés, és mindenhol kéznél egy gomb, ami felhívja a patikát.",
    href: "https://www.zsongorkogyogyszertar.hu",
    external: true,
    src: "/work/refs/zsongorko.webp",
    width: 1440,
    height: 900,
    fact: {
      text: "Egyoldalas bemutató oldal fiókpatikával, szűrésekkel és 12 elfogadott egészségpénztárral.",
      caption: "Élesben · zsongorkogyogyszertar.hu"
    }
  },
  {
    id: "leadscope",
    name: "LeadScope.hu",
    goal: "B2B lead generálás",
    industry: "Értékesítés · SaaS",
    copy:
      "Célzott cégkutatás, személyre szabott megkeresések és mérhető kampányok egyetlen, letisztult rendszerben — több releváns beszélgetésért.",
    href: "https://leadscope.hu",
    external: true,
    src: "/work/refs/leadscope-cover.webp",
    width: 1600,
    height: 908,
    fact: {
      text: "Előfizetéses termék: AI-cégkeresés, e-mail-ellenőrzés és automatikus kiküldés.",
      caption: "Élesben · leadscope.hu"
    }
  },
  {
    id: "checky",
    name: "Checky.hu",
    goal: "Full-stack rendszer",
    industry: "Napi használatban",
    copy:
      "Nem látványterv, hanem naponta használt rendszer. Felület, adatkezelés és háttérfolyamatok — mind egy kézben épült, a tervezéstől az éles indulásig.",
    href: "https://checky.hu",
    external: true,
    src: "/work/refs/checky.webp",
    width: 1440,
    height: 814,
    fact: {
      text: "Kétoldalú piactér: chat, foglalás és átvizsgálási jelentés egy rendszerben.",
      caption: "Élesben · checky.hu"
    }
  },
  {
    id: "autoaesthetik",
    name: "Auto Aesthetik",
    goal: "Telefonhívás a keresőből",
    industry: "Autóápolás · Sopron",
    copy:
      "Kézi autómosó a Sopron Pláza mélygarázsában. Kétnyelvű oldal, végig kéznél lévő telefonszámmal — egyetlen dolgot csinál: hívássá alakítja a keresőből érkezőt.",
    href: "https://autoaesthetik.hu",
    external: true,
    src: "/work/refs/autoaesthetik.webp",
    width: 1440,
    height: 900,
    quote: { text: "Nagyon gyors szolgáltatás, szép eredmény.", name: "Ferenc", role: "tulajdonos" }
  },
  {
    id: "klarhaus",
    name: "Klarhaus",
    goal: "Ajánlatkérés helyi szolgáltatónak",
    industry: "Takarítás · osztrák piac",
    copy:
      "Takarító- és házkarbantartó cég német nyelvű oldala: illusztrált szolgáltatások, húzható előtte–utána csúszka és egy perc alatt kitölthető ajánlatkérő.",
    href: "/demo/klarhaus",
    external: false,
    src: "/work/demos/klarhaus.webp",
    width: 1440,
    height: 900
  },
  {
    id: "laczko-ontozestechnika",
    name: "Laczkó Öntözéstechnika",
    goal: "Webáruház kosárral és pénztárral",
    industry: "Kereskedelem · öntözéstechnika",
    copy: "31 termék változatokkal, szűrhető kategóriák, cikkszám-kereső, kosár, szállításiköltség-számítás és rendelés-visszaigazolás, valódi fizetés nélkül.",
    href: "/demo/laczko-ontozestechnika",
    external: false,
    src: "/work/demos/laczko-ontozestechnika.webp",
    width: 1440,
    height: 900
  },
  {
    id: "szekeres-borhotel",
    name: "Szekeres Borhotel",
    goal: "Szállásfoglalás csomagokkal és programnaptárral",
    industry: "Borhotel · Mór",
    copy: "A foglalósáv a dátumhoz illő csomagokat ajánlja, a heti programnaptár a mai naphoz igazodik, a szobakalkulátor a hétvégi és hétköznapi éjszakákat külön számolja.",
    href: "/demo/szekeres-borhotel",
    external: false,
    src: "/work/demos/szekeres-borhotel.webp",
    width: 1440,
    height: 900
  },
  {
    id: "borsos-keramia",
    name: "Borsos Műszaki Kerámia",
    goal: "Termékkatalógus kereséssel és méretválasztóval",
    industry: "Gyártás · műszaki kerámia",
    copy: "Kereshető katalógus, tégelykereső öntőgéptípus szerint, fűtőpatron-méretválasztó rajzzal és árral, ajánlatkérő listával.",
    href: "/demo/borsos-keramia",
    external: false,
    src: "/work/demos/borsos-keramia.webp",
    width: 1440,
    height: 900
  },
  {
    id: "szendrei-forgacsolo",
    name: "Szendrei Forgácsoló",
    goal: "Ajánlatkérés rajz alapján, méretellenőrzővel",
    industry: "Gyártás · CNC forgácsolás",
    copy: "A nyitókép egy műszaki rajzlap; a méretellenőrző megmutatja, melyik gépen készülhet a darab, a rajz az űrlapon csatolható.",
    href: "/demo/szendrei-forgacsolo",
    external: false,
    src: "/work/demos/szendrei-forgacsolo.webp",
    width: 1440,
    height: 900
  },
  {
    id: "ludanyi-acelszerkezet",
    name: "Ludányi Acélszerkezet",
    goal: "Acélszerkezet-gyártó és CNC-üzem oldala",
    industry: "Acélszerkezet-gyártás · CNC",
    copy: "Méretellenőrző a nyitóképen, iparág szerint szűrhető gyártmánytáblázat és méretarányos géppark-oldal.",
    href: "/demo/ludanyi-acelszerkezet",
    external: false,
    src: "/work/demos/ludanyi-acelszerkezet.webp",
    width: 1440,
    height: 900
  },
  {
    id: "vamos-hajtastechnika",
    name: "Vámos Hajtástechnika",
    goal: "Termékválasztó és ajánlatkérés",
    industry: "Ipar · hajtástechnika",
    copy: "Teljesítményből, fordulatból és tengelyhelyzetből kiszámolja az áttételt és a nyomatékot, és típustáblán mutatja a szóba jöhető hajtóművet.",
    href: "/demo/vamos-hajtastechnika",
    external: false,
    src: "/work/demos/vamos-hajtastechnika.webp",
    width: 1440,
    height: 900
  },
  {
    id: "martonfi-meheszet",
    name: "Mártonfi Méhészet",
    goal: "Rendelőlap és havi mennyiségszámoló",
    industry: "Élelmiszer · méhészet",
    copy: "A kiszerelések egy sorban, árral; otthonra rendelőlap, vendéglátóhelyeknek havi mennyiségszámoló, amely kitölti az ajánlatkérést.",
    href: "/demo/martonfi-meheszet",
    external: false,
    src: "/work/demos/martonfi-meheszet.webp",
    width: 1440,
    height: 900
  },
  {
    id: "bodnar-arnyekolastechnika",
    name: "Bodnár Árnyékolástechnika",
    goal: "Termékoldal ajánlatkérő listával, webshop nélkül",
    industry: "Kereskedelem · árnyékolástechnika",
    copy: "A teraszkalkulátor alaprajzon mutatja, hány kupola fér el; a borítás és a rögzítés összeállítható, és minden ajánlatkérő listára kerül.",
    href: "/demo/bodnar-arnyekolastechnika",
    external: false,
    src: "/work/demos/bodnar-arnyekolastechnika.webp",
    width: 1440,
    height: 900
  },
  {
    id: "galfi-epito",
    name: "Gálfi Építő",
    goal: "Építőipari és pályázatíró cég oldala",
    industry: "Építőipar · pályázatírás",
    copy: "Kattintható építési tábla, szerepkör szerint szűrhető referenciatérkép, mikrocölöp- és mobilkerítés-számoló.",
    href: "/demo/galfi-epito",
    external: false,
    src: "/work/demos/galfi-epito.webp",
    width: 1440,
    height: 900
  },
  {
    id: "gombos-mernokiroda",
    name: "Gombos Mérnökiroda",
    goal: "Ügyfélszerzés szolgáltatónak",
    industry: "Mérnökiroda · értékbecslés",
    copy: "Helyzetválasztó, amelyhez igazodik a mintaszakvélemény és az ajánlatkérő űrlap; ingatlantípusonként módszerválasztóval.",
    href: "/demo/gombos-mernokiroda",
    external: false,
    src: "/work/demos/gombos-mernokiroda.webp",
    width: 1440,
    height: 900
  },
  {
    id: "petho-es-tarsa",
    name: "Pethő és Társa Könyvelőiroda",
    goal: "Díjkalkulátor és adónaptár",
    industry: "Könyvelőiroda",
    copy: "Díjkalkulátor a vállalkozási forma, a bizonylatszám és a létszám alapján, mellette a mai naptól számolt adóhatáridők.",
    href: "/demo/petho-es-tarsa",
    external: false,
    src: "/work/demos/petho-es-tarsa.webp",
    width: 1440,
    height: 900
  },
  {
    id: "opal-palack",
    name: "Opál Palack",
    goal: "Termékkatalógus ajánlatkéréssel",
    industry: "Gyártás · csomagolóipar",
    copy:
      "Minden palack egy sorban, valódi méretarányban: kattintásra a méretei és az ára, onnan egyből ajánlatkérés.",
    href: "/demo/opal-palack",
    external: false,
    src: "/work/demos/opal-palack.webp",
    width: 1440,
    height: 900
  },
  {
    id: "halmos-ugyved",
    name: "Dr. Halmos Kende",
    goal: "Ügyfélszerzés szolgáltatónak",
    industry: "Ügyvédi iroda",
    copy:
      "A nyitóképen „Mi a helyzet?” választó: a látogató a saját élethelyzetét jelöli, és megtudja, melyik jogterület, mit hozzon, és kérhet konzultációt.",
    href: "/demo/halmos-ugyved",
    external: false,
    src: "/work/demos/halmos-ugyved.webp",
    width: 1440,
    height: 900
  },
  {
    id: "negyszem",
    name: "Négyszem Tárgyalók",
    goal: "Foglalás árkalkulátorral",
    industry: "Terembérlés · Budapest",
    copy:
      "A nyitóképen árkalkulátor: létszám és óraszám alapján kiírja, melyik terem kell és mennyibe kerül, és onnan egyből időpontot lehet kérni.",
    href: "/demo/negyszem",
    external: false,
    src: "/work/demos/negyszem.webp",
    width: 1440,
    height: 900
  },
  {
    id: "vandorkor",
    name: "Vándorkör",
    goal: "Útkereső naptárral",
    industry: "Utazási iroda",
    copy:
      "Huszonkét út képeslapokon: indulási naptár, ahol minden pötty egy út, szűrők, keresés, és egy kattintással jelentkezés a kiválasztott útra.",
    href: "/demo/vandorkor",
    external: false,
    src: "/work/demos/vandorkor.webp",
    width: 1440,
    height: 900
  },
  {
    id: "kohegy",
    name: "Kőhegyi Kulturális Központ",
    goal: "Műsor és órarend sok helyszínre",
    industry: "Önkormányzati intézmény",
    copy:
      "Hét művelődési ház egy oldalon: szűrhető műsor naptárba mentéssel, heti órarend idősávokkal, térkép a házakkal és teremkereső létszám szerint.",
    href: "/demo/kohegy",
    external: false,
    src: "/work/demos/kohegy.webp",
    width: 1440,
    height: 900
  },
  {
    id: "bambusz",
    name: "Bambusz Kung-fu Iskola",
    goal: "Jelentkezés órarendből",
    industry: "Sportegyesület",
    copy:
      "Függőleges menüsáv, heti órarend kezdési napokkal: egy órára kattintva látszik a díj és az első alkalom, és onnan egyből lehet jelentkezni.",
    href: "/demo/bambusz",
    external: false,
    src: "/work/demos/bambusz.webp",
    width: 1440,
    height: 900
  },
  {
    id: "erdokapu",
    name: "Erdőkapu Panzió",
    goal: "Szállásfoglalás árkalkulátorral",
    industry: "Vendéglátás",
    copy:
      "A nyitóképen árkalkulátor: dátum, létszám és ellátás alapján kiírja a végösszeget, magától felismeri a csomagárat, és onnan egyből foglalási kérés.",
    href: "/demo/erdokapu",
    external: false,
    src: "/work/demos/erdokapu.webp",
    width: 1440,
    height: 900
  },
  {
    id: "liget",
    name: "Liget Bőrstúdió",
    goal: "Időpontfoglalás",
    industry: "Szépségipar",
    copy:
      "Görgetésre szétnyíló 3D bőrmetszet, ami megmutatja, melyik kezelés meddig hat — és onnan egy kattintással foglalás.",
    href: "/demo/liget-borstudio",
    external: false,
    src: "/work/demos/liget-borretegek.webp",
    width: 1440,
    height: 900
  },
  {
    id: "budai",
    name: "Budai Otthonok",
    goal: "Ingatlankereső",
    industry: "Ingatlan",
    copy:
      "Görgetésre szétnyíló 3D makett, forgatható alaprajz és napfény-számítás minden hirdetéshez.",
    href: "/demo/budai-otthonok",
    external: false,
    src: "/work/demos/budai-otthonok-makett.webp",
    width: 1440,
    height: 900
  },
  {
    id: "veyra",
    name: "Veyra",
    goal: "SaaS és dashboard",
    industry: "Szoftver",
    copy:
      "Egy szalon hete 3D-ben: görgetésre beesnek a foglalások, a lemondott időpontot a várólista tölti be — SaaS landing, ami megmutatja a terméket.",
    href: "/demo/veyra",
    external: false,
    src: "/work/demos/veyra-het.webp",
    width: 1440,
    height: 900
  }
];

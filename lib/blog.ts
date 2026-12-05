/**
 * Blog — tartalom és típusok.
 *
 * Szándékosan nincs MDX vagy külső CMS: a cikkek strukturált blokkokból állnak,
 * így a megjelenés minden posztnál ugyanaz a designrendszer, és a build is
 * teljesen statikus marad. Új cikk = egy új objektum ebben a tömbben.
 *
 * A bekezdésszövegben `**félkövér**` és `[link](/cél)` használható; ezt a
 * `components/blog/RichText.tsx` bontja fel.
 */

export type BlogBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; title: string; text: string }
  /** Kipipálható lista — a látogató végig tudja vezetni magát a saját oldalán. */
  | { type: "checklist"; title: string; intro?: string; items: string[] }
  /** Két oszlop: mi a gyakori hiba és mi helyette a jó megoldás. */
  | { type: "compare"; title: string; rows: Array<{ label: string; bad: string; good: string }> }
  /** Nagy szám + magyarázat: megtöri a szövegtömböt, és megjegyezhető. */
  | { type: "stat"; value: string; label: string; note?: string }
  /** A cikk egyetlen legfontosabb állítása, kiemelve. */
  | { type: "quote"; text: string };

export type BlogPost = {
  slug: string;
  title: string;
  /** Rövid, kereső- és kártyabarát összefoglaló. */
  excerpt: string;
  category: BlogCategory;
  /** ISO dátum — a rendezés és a strukturált adat alapja. */
  publishedAt: string;
  readingMinutes: number;
  /** A cikk fölött megjelenő egy mondat: kinek szól. */
  audience: string;
  blocks: BlogBlock[];
};

export const BLOG_CATEGORIES = ["Konverzió", "Árak és döntés", "Technikai alapok", "SEO"] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

const posts: BlogPost[] = [
  {
    slug: "miert-nem-hoz-ugyfelet-a-szep-weboldal",
    title: "Miért nem hoz ügyfelet a szép weboldal?",
    excerpt:
      "A legtöbb oldal nem azért nem működik, mert csúnya. Azért nem működik, mert a látogató öt másodperc alatt nem érti meg, mivel foglalkozik a vállalkozás, és mit kellene tennie.",
    category: "Konverzió",
    publishedAt: "2026-08-14",
    readingMinutes: 7,
    audience: "Önnek szól, ha van weboldala, tetszik is — de alig érkezik róla megkeresés.",
    blocks: [
      {
        type: "p",
        text: "Sokszor hallom ugyanazt: „csináltattunk egy szép oldalt, de nem történik semmi”. Ez a mondat majdnem mindig igaz — és majdnem mindig ugyanaz mögötte az ok. A szépség és az eredmény két külön dolog: az egyik arról szól, milyen érzést kelt az oldal, a másik arról, hogy a látogató érti-e, hova kerül és mit nyer vele."
      },
      {
        type: "p",
        text: "Az emberek nem olvassák a weboldalakat, hanem **pásztázzák**. Néhány másodperce van arra, hogy három kérdésre válaszoljon: hol vagyok, mit kapok itt, és mi a következő lépés. Ha ebből bármelyik hiányzik, a látogató visszalép — nem azért, mert nem tetszett neki, hanem mert nem érte meg neki gondolkodni rajta."
      },
      {
        type: "quote",
        text: "A szépség és az eredmény két külön dolog. Az egyik arról szól, milyen érzést kelt az oldal — a másik arról, hogy a látogató érti-e, mit nyer vele."
      },
      { type: "h2", text: "A négy leggyakoribb ok" },
      { type: "h3", text: "1. Az első képernyő a cégről szól, nem a látogatóról" },
      {
        type: "p",
        text: "„Üdvözöljük honlapunkon! Cégünk 2011 óta van jelen a piacon.” Ez a mondat a látogató egyetlen kérdésére sem válaszol. Cserélje le arra, amit **ő** nyer: mit csinál, kinek, és mi a látható eredmény."
      },
      {
        type: "compare",
        title: "Ugyanaz a vállalkozás, kétféle első mondattal",
        rows: [
          {
            label: "Villanyszerelő",
            bad: "Cégünk teljes körű villanyszerelési szolgáltatást nyújt.",
            good: "Veszprém és 30 km-es körzete. Hibaelhárítás jellemzően 24 órán belül, fix áras felméréssel."
          },
          {
            label: "Könyvelő",
            bad: "Megbízható partner a pénzügyekben, több évtizedes tapasztalattal.",
            good: "Kisvállalkozásoknak könyvelés havi fix díjért. Ön küldi a számlákat, a NAV-ügyintézést én intézem."
          },
          {
            label: "Fodrász",
            bad: "Modern szalonunk várja kedves vendégeinket.",
            good: "Hajvágás és festés a belvárosban. Foglaljon időpontot online, 30 másodperc alatt."
          }
        ]
      },
      { type: "h3", text: "2. Nincs egyetlen egyértelmű következő lépés" },
      {
        type: "p",
        text: "Ha az oldalon egyszerre van „Kérjen ajánlatot”, „Iratkozzon fel”, „Kövessen minket”, „Töltse le a katalógust” és „Hívjon minket”, akkor a látogató valójában **egyetlen** lépést sem lát. Válasszon egy elsődleges műveletet, és azt ismételje meg következetesen, oldalanként két-három helyen."
      },
      { type: "h3", text: "3. A telefonszám nem kattintható, az űrlap túl hosszú" },
      {
        type: "p",
        text: "Mobilon a látogatók többsége telefonálni akar, nem gépelni. Ha a szám nem `tel:` linkként van kitéve, a látogatónak kézzel kell átmásolnia, és ezen a ponton sokan feladják. Az űrlapnál minden extra mező mérhető kiesés: a név, az email és egy szabad szöveges mező a legtöbb szolgáltatásnál bőven elég, a többit úgyis megkérdezheti a válaszában."
      },
      { type: "h3", text: "4. Semmi nem bizonyítja, hogy ért a dolgához" },
      {
        type: "p",
        text: "A „megbízható”, „profi” és „minőségi” szavak nem bizonyítanak semmit, mert bárki leírhatja őket. Ami bizonyít: konkrét szám, konkrét eset, valódi fotó a saját munkájáról, név szerinti vélemény. Egyetlen valódi ügyfélmondat többet ér, mint három bekezdés önjellemzés."
      },
      {
        type: "callout",
        title: "A leggyakoribb hiba, amit látok",
        text: "Az oldal elmondja, mit CSINÁL a vállalkozás, de nem mondja el, mi a látogató PROBLÉMÁJA. Aki a saját helyzetét nem ismeri fel az első képernyőn, az nem fogja végigolvasni a szolgáltatáslistát."
      },
      {
        type: "checklist",
        title: "Nézze végig a saját oldalát",
        intro:
          "Nyissa meg az oldalát mobilon, és menjen végig ezen a nyolc ponton. Pipálja ki, ami igaz — amit nem tud kipipálni, azon érdemes változtatni.",
        items: [
          "Az első képernyőn látszik, mivel foglalkozik a vállalkozás, és kinek",
          "Az első képernyőn látszik, hol dolgozik (város, körzet, országos)",
          "Van egy darab, egyértelmű gomb a legfontosabb művelettel",
          "A telefonszám kattintható, és mobilon egy koppintásra hív",
          "Az űrlap legfeljebb négy mezőt kér",
          "Van legalább egy valódi referencia, vélemény vagy saját fotó",
          "Az árazásról van információ — akár csak sáv vagy induló ár",
          "Az oldal mobilon 3 másodpercen belül használható"
        ]
      },
      { type: "h2", text: "Mit tegyen holnap reggel?" },
      {
        type: "p",
        text: "Ne az egész oldalt kezdje el újratervezni. Írja át az első képernyő szövegét arra, amit a fenti táblázat jobb oszlopa mutat, tegye kattinthatóvá a telefonszámot, és vegyen ki az űrlapból minden mezőt, ami nélkül is tud válaszolni. Ez a három lépés egy délután alatt megvan, és jellemzően többet hoz, mint egy teljes redesign."
      },
      {
        type: "p",
        text: "Ha kíváncsi rá, az Ön oldalán konkrétan mi akadályozza a megkereséseket, [kérjen egy ingyenes 3 pontos elemzést](/ingyenes-weboldal-audit) — 24 órán belül küldöm, kötelezettség nélkül."
      }
    ]
  },
  {
    slug: "mennyibe-kerul-egy-weboldal",
    title: "Mennyibe kerül egy weboldal? Őszinte árazás, kertelés nélkül",
    excerpt:
      "50 ezertől több millióig minden ár létezik a piacon — és mindegyik mögött más tartalom van. Végigveszem, mit fizet ki valójában, mi szokott kimaradni az ajánlatokból, és miért számít, kié lesz az oldal.",
    category: "Árak és döntés",
    publishedAt: "2026-08-12",
    readingMinutes: 8,
    audience: "Önnek szól, ha most kér ajánlatokat, és nem érti, miért ilyen nagy köztük a különbség.",
    blocks: [
      {
        type: "p",
        text: "A weboldal ára azért mozog ekkora sávban, mert a „weboldal” szó legalább öt különböző terméket jelöl. Egy sablonra ültetett egyoldalas bemutatkozó és egy egyedi, foglalási rendszerrel működő oldal ugyanúgy „weboldal”, csak épp tízszeres a különbség a mögötte lévő munkában."
      },
      { type: "h2", text: "Mit fizet ki valójában?" },
      {
        type: "ul",
        items: [
          "**Gondolkodás:** milyen oldalak kellenek, mi hova kerül, mi a látogató útja. Ez a legkevésbé látható és a leginkább meghatározó rész.",
          "**Szöveg:** valaki, aki érthetően megfogalmazza, mivel foglalkozik a vállalkozása. Sokszor ez a legdrágább hiányzó elem.",
          "**Design:** sablon átszínezése vagy a márkájára épített egyedi rendszer.",
          "**Fejlesztés:** hogy gyors legyen, mobilon is működjön, és az űrlap tényleg megérkezzen.",
          "**Üzemeltetés:** domain, tárhely, SSL, frissítés, mentés, felügyelet — ez sosem egyszeri tétel."
        ]
      },
      {
        type: "callout",
        title: "Az árban a legfontosabb kérdés nem az összeg",
        text: "Hanem az, hogy mi NINCS benne. A domain? A tárhely? A szöveg? A későbbi módosítás? Két ajánlat közül gyakran az olcsóbb kerül többe, mire minden hiányzó tétel előkerül."
      },
      {
        type: "stat",
        value: "5 tétel",
        label: "ennyiből áll össze egy weboldal ára",
        note: "Gondolkodás, szöveg, design, fejlesztés, üzemeltetés. Az ajánlatok jellemzően abban térnek el, hogy ebből mennyi hiányzik."
      },
      { type: "h2", text: "Megvásárolja, vagy havidíjért használja?" },
      {
        type: "p",
        text: "Sok szolgáltató havidíjas csomagot is kínál, ezért érdemes tisztán látni, mi a különbség. A döntés nem arról szól, melyik „olcsóbb”, hanem arról, hogy **kié lesz az oldal**. Havidíjnál kisebb az induló kiadás, cserébe amíg fizet, a rendszer és gyakran a domain is a szolgáltatónál marad. Vásárlásnál az oldal az Öné lesz a forráskóddal, a domainnel és a fiókokkal együtt — és vele együtt az is, hogy később ki gondozza."
      },
      {
        type: "compare",
        title: "Amire érdemes figyelni a konstrukciónál",
        rows: [
          {
            label: "Tulajdon",
            bad: "A forráskód és sokszor a domain is a szolgáltató fiókjában marad",
            good: "A forráskód, a domain és minden hozzáférés az Ön nevére, az Ön fiókjaiba kerül"
          },
          {
            label: "Fizetés",
            bad: "A teljes összeg előre, mielőtt bármit látna a kész oldalból",
            good: "Két részlet: a fele aláíráskor, a másik fele csak a kész oldal jóváhagyása után"
          },
          {
            label: "Kilépés",
            bad: "Hűségidő, és kilépéskor az oldal megszűnik vagy újra kell építeni",
            good: "Ha az oldal az Öné, bármikor másik szakemberre bízhatja"
          },
          {
            label: "Átadás után",
            bad: "Senki nem mondja meg, mi a teendő a tárhellyel és a domainnel",
            good: "Írásban rögzítve, meddig jár ingyenes javítás, és mi kerül utána külön díjba"
          }
        ]
      },
      {
        type: "p",
        text: "Én csak vásárlással dolgozom, mert úgy gondolom, egy vállalkozás weboldala a vállalkozásé legyen. Az árat két részletben kérem: a felét a szerződés aláírásakor, a másik felét akkor, amikor a kész oldalt egy privát előnézeti linken jóváhagyta, még az élesítés előtt. Átadás után 30 napig ingyen javítok minden technikai hibát. Utána a tárhely, a domain és a frissítések az Ön feladatai és költségei, a gondozást pedig külön díjért vállalom."
      },
      { type: "h2", text: "Mire figyeljen az ajánlatokban?" },
      {
        type: "checklist",
        title: "Kérdések, amelyeket minden ajánlatnál érdemes feltenni",
        intro: "Ha ezekre nem kap írásban választ, az árak nem összehasonlíthatók.",
        items: [
          "Benne van a domain és a tárhely? Meddig, és utána mennyi?",
          "Ki írja a szövegeket, és az benne van az árban?",
          "Hány oldal és hány módosítási kör tartozik hozzá?",
          "Mi történik, ha élesítés után javítani kell valamit?",
          "Kinél lesznek a hozzáférések és a forráskód?",
          "Mennyi idő alatt készül el, és mitől csúszhat?",
          "Van-e hűségidő, és hogyan lehet kilépni?"
        ]
      },
      {
        type: "p",
        text: "Nálam az induló árak nyilvánosak: bemutatkozó oldal 179 000 Ft-tól, céges weboldal 500 000 Ft-tól, katalógus, termékoldalak és egyedi funkciók 800 000 Ft-tól. Ezek alanyi adómentes végösszegek. A pontos ár mindig egyedi ajánlatban szerepel, és abban az is benne van, mi tartozik bele és mi nem. Ha kíváncsi rá, mennyibe kerülne az Ön oldala, [kérjen ingyenes látványtervet és árajánlatot](/#projektbrief) — 24 órán belül megkapja."
      }
    ]
  },
  {
    slug: "domain-tarhely-ssl-mi-micsoda",
    title: "Domain, tárhely, SSL: mi micsoda, és kinél legyen?",
    excerpt:
      "Három szó, ami minden ajánlatban ott van, és amitől a legtöbb vállalkozó ideges lesz. Elmagyarázom érthetően, és megmutatom, mikor kerülhet bajba miattuk.",
    category: "Technikai alapok",
    publishedAt: "2026-08-08",
    readingMinutes: 6,
    audience: "Önnek szól, ha most készül az oldala, és nem szeretne később kiszolgáltatott helyzetbe kerülni.",
    blocks: [
      {
        type: "p",
        text: "Ezt a hármat sokan összemossák, pedig három külön dolog, külön számlával és külön kockázattal. Ha egy mondatban kell összefoglalni: a **domain** a cím, a **tárhely** az épület, az **SSL** pedig a bejárati ajtón lévő zár."
      },
      { type: "h2", text: "Domain — a cím" },
      {
        type: "p",
        text: "Ez a `cegnev.hu`. Évente megújítandó, és mindig van egy nyilvántartott **használója** meg egy **kezelője**. Ez a kettő nem ugyanaz, és pont ebből lesz a baj: sok vállalkozó azt hiszi, övé a domain, aztán kiderül, hogy a régi fejlesztő saját fiókjában van, ő pedig nem elérhető."
      },
      {
        type: "callout",
        title: "A legfontosabb mondat ebben a cikkben",
        text: "Kérdezze meg írásban, hogy kinek a nevén és kinek a fiókjában lesz a domain, és mi történik vele, ha megszűnik az együttműködés. Ha erre a kérdésre kitérő választ kap, az önmagában is válasz."
      },
      { type: "h2", text: "Tárhely — az épület" },
      {
        type: "p",
        text: "Itt fut a weboldal. A klasszikus tárhely egy bérelt hely egy szerveren; a modern felhőplatformok (például a Vercel, amit én is használok) ennél rugalmasabbak és gyorsabbak. A látogató szempontjából egy dolog számít: milyen gyorsan jelenik meg az oldal a telefonján."
      },
      {
        type: "ul",
        items: [
          "**Sebesség:** a lassú oldal a Google rangsorában és a látogatónál is veszít.",
          "**Mentés:** legyen automatikus, és tudni kell, hány napra vissza.",
          "**Frissítés:** a rendszereket folyamatosan frissíteni kell, különben biztonsági rés lesz belőlük.",
          "**Rendelkezésre állás:** a kiesés nem elkerülhetetlen ritkaság, hanem kezelendő kockázat."
        ]
      },
      { type: "h2", text: "SSL — a zár" },
      {
        type: "p",
        text: "Ettől lesz `https://` a cím elején és lakat a böngészőben. Ma már nem opció: enélkül a böngészők figyelmeztetést írnak ki a látogatóknak, a Google pedig hátrébb sorol. A jó hír, hogy ingyenes tanúsítványokkal megoldható, és minden rendes szolgáltatónál alapból jár."
      },
      { type: "h2", text: "Céges email — a negyedik, amiről kevesen beszélnek" },
      {
        type: "p",
        text: "Ha van saját domainje, akkor lehet `info@cegnev.hu` címe is. Ez apróságnak tűnik, de a bizalomra mérhető hatása van: egy ajánlatkérés `kovacsjanos78@freemail.hu` címről más benyomást kelt, mint `info@kovacsklima.hu` címről. A legegyszerűbb megoldás az **átirányítás**: a céges címre érkező levél automatikusan a meglévő postafiókjába fut be, nem kell külön fiókot kezelnie."
      },
      {
        type: "checklist",
        title: "Mielőtt aláír, tisztázza ezeket",
        items: [
          "Kinek a nevén lesz a domain, és ki fizeti a megújítást?",
          "Mi történik a domainnel, ha vége az együttműködésnek?",
          "Ki fizeti a tárhelyet, és mennyi az éves díja?",
          "Automatikus-e a mentés, és hány napra visszamenőleg?",
          "Benne van-e az SSL, vagy külön tétel?",
          "Kapok-e céges email címet vagy átirányítást?"
        ]
      },
      {
        type: "p",
        text: "Nálam a domain az Ön nevére és az Ön fiókjába kerül, ahogy a tárhely és a forráskód is: átadáskor minden hozzáférést Ön kap meg. Az első 30 napban ingyen javítok minden technikai hibát. Utána a domain megújítása, a tárhely és a frissítések az Ön feladatai és költségei — ha nem szeretne ezekkel foglalkozni, a gondozást külön díjért vállalom."
      }
    ]
  },
  {
    slug: "helyi-vallalkozas-google-kereses",
    title: "Hogyan találja meg Önt a Google, ha helyben dolgozik?",
    excerpt:
      "A helyi keresés nem ugyanaz, mint az országos SEO. Sokkal kevesebb munkával lehet az első találatok közé kerülni — ha a megfelelő négy dologra figyel.",
    category: "SEO",
    publishedAt: "2026-08-04",
    readingMinutes: 6,
    audience: "Önnek szól, ha egy városban vagy körzetben dolgozik, és onnan várja az ügyfeleket.",
    blocks: [
      {
        type: "p",
        text: "Ha „villanyszerelő Veszprém” vagy „fodrász Budapest 13. kerület” típusú keresésekből várja az ügyfeleket, akkor nem az országos SEO-val kell versenyeznie. A helyi találatok jóval kisebb mezőnyben dőlnek el, és a Google itt egészen konkrét jeleket keres."
      },
      { type: "h2", text: "1. Google Cégprofil — ez a legfontosabb" },
      {
        type: "p",
        text: "A térképes találati doboz, ami a keresés tetején megjelenik, nem a weboldalából jön, hanem a **Google Cégprofilból** (korábban Google Cégem). Ingyenes, és sokkal nagyobb hatása van a helyi megtalálhatóságra, mint bárminek, amit az oldalán csinál."
      },
      {
        type: "ul",
        items: [
          "Töltse ki hiánytalanul: kategória, nyitvatartás, szolgáltatási körzet, telefonszám.",
          "Töltsön fel **saját** fotókat, ne stockot — a valódi munkájáról készült képek jobban teljesítenek.",
          "Kérjen értékeléseket. Ez a legerősebb helyi rangsoroló jel, és a legkevesebben kérik.",
          "Válaszoljon az értékelésekre, a rosszakra is — udvariasan, tényszerűen."
        ]
      },
      { type: "h2", text: "2. Legyen kiírva, hol dolgozik" },
      {
        type: "p",
        text: "Meglepően sok oldalról hiányzik a város neve. Ha a szövege csak annyi, hogy „gyors és megbízható szolgáltatás”, a Google-nek nincs mihez kötnie a helyet. Írja le természetesen a szövegben, hol dolgozik, és sorolja fel a településeket vagy kerületeket, ahová kijár."
      },
      {
        type: "callout",
        title: "Ne vigye túlzásba",
        text: "A településnevek gépies felsorolása („villanyszerelő Veszprém, villanyszerelő Balatonfüred, villanyszerelő Ajka…”) ma már inkább árt. Írja bele mondatokba, ahogy egy embernek magyarázná."
      },
      { type: "h2", text: "3. Sebesség és mobilnézet" },
      {
        type: "p",
        text: "A helyi keresések többsége telefonról indul, gyakran mozgás közben. Ha az oldala lassan tölt be vagy nehezen használható mobilon, azt a Google is méri és a látogató is megérzi. Ez az a pont, ahol a technikai minőség közvetlenül pénzben mérhető."
      },
      { type: "h2", text: "4. Egy oldal minden fő szolgáltatásnak" },
      {
        type: "p",
        text: "Ha háromféle dologgal foglalkozik, ne egy összevont „Szolgáltatásaink” oldalt tegyen ki. Külön oldal mindegyiknek, saját címmel és saját szöveggel — a Google így tudja külön-külön rangsorolni őket, a látogató pedig azt találja meg, amit keresett."
      },
      {
        type: "checklist",
        title: "Helyi láthatóság ellenőrzőlista",
        intro: "Ezek nagy részét egyetlen délután alatt, ingyen elvégezheti.",
        items: [
          "Van kitöltött Google Cégprofilom, saját fotókkal",
          "Legalább 5 valódi értékelésem van, és válaszoltam rájuk",
          "A weboldalon szerepel a város és a szolgáltatási körzet",
          "A telefonszám kattintható, mobilon egy koppintásra hív",
          "Minden fő szolgáltatásomnak van saját oldala",
          "Az oldal mobilon 3 másodperc alatt használható",
          "A nyitvatartás mindenhol ugyanaz (weboldal, Google, Facebook)"
        ]
      },
      {
        type: "p",
        text: "Ha a technikai részén akadt el, [kérjen ingyenes látványtervet és árajánlatot](/#projektbrief) — az alap keresőoptimalizálás minden oldalamban benne van, a mobilos sebességre pedig külön figyelek."
      }
    ]
  }
];

/** Legfrissebb elöl — a listaoldal és a sitemap is ezt a sorrendet használja. */
export const BLOG_POSTS = [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export function blogPost(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}

/** Ajánlott továbbolvasás: azonos kategória előnyben, aztán a legfrissebbek. */
export function relatedPosts(slug: string, limit = 2) {
  const current = blogPost(slug);
  if (!current) return [];
  const others = BLOG_POSTS.filter((post) => post.slug !== slug);
  const sameCategory = others.filter((post) => post.category === current.category);
  return [...sameCategory, ...others.filter((post) => post.category !== current.category)].slice(0, limit);
}

export function formatBlogDate(iso: string) {
  return new Date(iso).toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric" });
}

/**
 * A H2 címekből épül a tartalomjegyzék és a görgetéskövetés, ezért az
 * azonosítót egy helyen képezzük — a listát és a címet is ez köti össze.
 */
export function headingId(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function postHeadings(post: BlogPost) {
  return post.blocks
    .filter((block): block is { type: "h2"; text: string } => block.type === "h2")
    .map((block) => ({ id: headingId(block.text), text: block.text }));
}

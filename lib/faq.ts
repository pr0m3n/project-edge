import { APP_OFFER, OFFER_TIERS, offerFromLabel } from "@/lib/offer";
import { formatHuf } from "@/lib/subscriptions";

/**
 * A főoldal gyakori kérdései — EGY helyen.
 *
 * A főoldal GYIK-blokkja és a chat AI-asszisztensének tudásanyaga is innen
 * olvas, így a bot nem mondhat mást, mint ami az oldalon áll. Ha egy választ
 * átírsz, mindkét helyen egyszerre változik.
 *
 * 2026-12-05 óta a nyilvános ajánlat csak az egyszeri vásárlás (két
 * részletben), és az oldal magáz.
 */
const [presence, business, catalog] = OFFER_TIERS;

export const HOME_FAQS: Array<[question: string, answer: string]> = [
  [
    "Mennyibe kerül a weboldal?",
    `Egyszeri díjért, a terjedelemtől függően. Bemutatkozó oldal ${offerFromLabel(presence)}, több aloldalas céges weboldal ${offerFromLabel(business)}, katalógus vagy egyedi funkciók ${offerFromLabel(catalog)}. A pontos árat a látványterv mellé küldött ajánlatban kapja meg, 24 órán belül. A feltüntetett összeg a végösszeg, áfa nem kerül rá.`
  ],
  [
    "Webalkalmazást, SaaS-t is vállal?",
    `Igen. Belépéssel, adatbázissal, előfizetéses fizetéssel vagy külső rendszerek bekötésével működő alkalmazás ${formatHuf(APP_OFFER.from)}-tól készül, az első működő változattól. Látványterv helyett rövid műszaki tervet küldök, a fizetés mérföldkövenként megy: 30% indításkor, 40% a tesztváltozatnál, 30% az átadáskor. Az üzemeltetésnek, mentésnek és frissítésnek átadás után havidíja van.`
  ],
  [
    "Hogyan fizetek?",
    "Két részletben, banki átutalással. A vételár felét a szerződéskor fizeti előlegként, ez indítja a munkát, és beleszámít a végösszegbe. A másik felét akkor, amikor a kész oldalt privát előnézeti linken átnézte és jóváhagyta. Csak ezután élesítem az oldalt."
  ],
  [
    "Mennyi idő alatt készül el?",
    "A szerződéstől és a szükséges anyagok beérkezésétől számítva egy bemutatkozó oldal jellemzően 2–4 munkanap, egy céges weboldal 1–3 hét. Katalógusnál és egyedi funkcióknál az ajánlatban pontos ütemtervet adok."
  ],
  [
    "Mi van, ha nem tetszik az irány?",
    "Már a szerződés előtt látja az irányt: a látványterv ingyenes, és nem kötelez semmire. Az élesítés előtt pedig a kész oldalt privát linken kapja meg, és addig javítom, amíg jó nem lesz. A második részletet csak a jóváhagyása után kell kifizetnie."
  ],
  [
    "Kié lesz a weboldal?",
    "Az Öné. A teljes díj rendezése után a forráskódot, a domaint és minden hozzáférést a saját fiókjaiba adom át. Nincs havidíj, nincs bezárás: bármikor másik fejlesztővel is dolgozhat rajta."
  ],
  [
    "Szerkeszthetem majd magam?",
    "Igen, ha szeretné. Céges oldalnál és katalógusnál szerkesztőfelületet kap (például WordPress), így az árakat, a híreket és a szövegeket maga frissítheti, és nem kell minden apró módosításért fizetnie."
  ],
  [
    "Kell hozzá saját domain és tárhely?",
    "Igen, ezek a saját fiókjaiba kerülnek, a díjukat közvetlenül a szolgáltatónak fizeti. A regisztrációban és a beállításban segítek, ha még nincs. A domainhez tartozó e-mail-címek (pl. info@cegnev.hu) beállításában is segítek."
  ],
  [
    "Mi van az átadás után?",
    "Az átadástól számított 30 napig díjmentesen javítom a technikai hibákat. Utána a tárhely és a domain díja, a biztonsági frissítések és a későbbi javítások az Ön feladata. Ha ezt nem szeretné magára vállalni, külön díjért továbbra is gondozom az oldalt."
  ]
];

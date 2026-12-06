import "server-only";

import { HOME_FAQS } from "@/lib/faq";
import { PROVIDER } from "@/lib/legal";
import { APP_OFFER, OFFER_EXAMPLE_TOTAL, OFFER_TIERS, offerFromLabel, offerInstallments } from "@/lib/offer";
import {
  CHANGE_LEAD_REALITY,
  CHANGE_QUOTA_EXCLUDED,
  CHANGE_QUOTA_FREE,
  CHANGE_QUOTA_INCLUDED,
  LOGO_DESIGN_PRICE,
  PRICE_TAX_NOTE,
  formatHuf
} from "@/lib/subscriptions";

/**
 * Az AI-asszisztens tudásanyaga.
 *
 * Minden szám és csomagjellemző a kódból jön (`lib/subscriptions.ts`,
 * `lib/faq.ts`, `lib/legal.ts`), nem kézzel van ide beírva: ha egy ár vagy
 * feltétel változik, a bot ugyanazt mondja, amit az oldal. A kézzel írt
 * részek csak olyan tényeket tartalmaznak, amik nyilvánosan az oldalon
 * állnak (/szolgaltatasok, /folyamat, /ingyenes-weboldal-audit).
 *
 * Ha ide új tényt veszel fel, előbb kerüljön ki az oldalra — a bot nem
 * tudhat többet, mint amit a látogató maga is el tud olvasni.
 */

function bullet(items: readonly string[]) {
  return items.map((item) => `- ${item}`).join("\n");
}

function tierSection() {
  return OFFER_TIERS.map((tier) =>
    [
      `### ${tier.name} — ${offerFromLabel(tier)} (${tier.scope})`,
      `Kinek: ${tier.fits}`,
      `Benne van: ${tier.includes.join("; ")}.`,
      `Elkészül: ${tier.time} (a szerződéstől és az anyagok beérkezésétől).`
    ].join("\n")
  ).join("\n\n");
}

function faqSection() {
  return HOME_FAQS.map(([question, answer]) => `K: ${question}\nV: ${answer}`).join("\n\n");
}

export function buildSupportKnowledge() {
  const example = offerInstallments(OFFER_EXAMPLE_TOTAL);
  return `# ProjectEdge — tudásanyag

## Megszólítás
A látogatót MAGÁZD („Ön”, „Önnek”, „kérem”, „nézze meg”). Patrik nevében, egyes szám első személyben beszélsz („építem”, „átadom”).

## Ki vagyunk
A ProjectEdge egy egyszemélyes webfejlesztő stúdió. Patrik (${PROVIDER.contactName}) tervez és fejleszt — minden egy kézben, nincs alvállalkozó, nincs ügynökség.
Kapcsolat: ${PROVIDER.email}, ${PROVIDER.phone}. Székhely: ${PROVIDER.address}. Számlázás: ${PROVIDER.shortName}, ${PROVIDER.taxStatus.toLowerCase()}.
${PRICE_TAX_NOTE}

## Mit kínálunk (2026 decembere óta EZ az egyetlen ajánlat)
- Egyedi, mobilra tervezett céges weboldal EGYSZERI DÍJÉRT, KÉT RÉSZLETBEN fizetve. Az átadás után a forráskód, a domain és minden hozzáférés az ügyfélé. Nincs havidíj.
- Havidíjas bérlést új ügyfélnek NEM kínálunk. Ha valaki havidíjas vagy bérelt weboldalt keres, mondd el, hogy egyszeri díjért készítünk oldalt, amely az övé lesz, és két részletben fizethető; a második részletet csak a kész oldal jóváhagyása után kell kifizetni.
- Meglévő oldal újratervezése: a régi tartalmat és a régi címeket áthozom, a domain marad; az ár ugyanúgy a terjedelemtől függ, mint egy új oldalnál.
- Ha az ügyfél maga szeretné szerkeszteni az árakat, híreket, szövegeket: szerkesztőfelületet kap (például WordPress-t saját, gyors témával).
- Webalkalmazás, SaaS, egyedi szoftver (belépés, fiókok, adatbázis, előfizetéses fizetés, admin, API): ${formatHuf(APP_OFFER.from)}-tól, az első működő változattól. Az első lépés: ${APP_OFFER.firstStep} Fizetés mérföldkövenként: ${APP_OFFER.milestones.map((m) => `${m.share}% ${m.when.toLowerCase()}`).join(", ")}. ${APP_OFFER.afterHandover} Kérhető ugyanazon az ajánlatkérő levélen, „egy webalkalmazás vagy egyedi szoftver” választással; az ötletet a megjegyzésbe kell írni. Példák: LeadScope, Checky, a ProjectEdge ügyfélkapuja.
- Gondozás az átadás után: külön díjért, ajánlat szerint. Konkrét havi összeget NE mondj.
- Ingyenes látványterv ÉS árajánlat — ez az első lépés: a főoldal ajánlatkérő levelében kérhető (név, e-mail, a mostani weboldal címe vagy pár szó a cégről; nem kötelezően: mekkora oldal kell, mikorra, mekkora a keret). Regisztráció és kötelezettség nélkül, 24 órán belül PDF-ben érkezik: hogyan nézne ki a főoldal számítógépen és telefonon, mellette a tételes ár.
- Árajánlat látványterv nélkül: ugyanazon a levélen a „Látványterv nélkül, csak árajánlatot kérek” kapcsolóval.
- Ingyenes weboldal-audit: a projectedge.hu/ingyenes-weboldal-audit oldalon kérhető, 24 órán belül 3 pontos, emberi elemzés e-mailben (sebesség, mobilos használhatóság, konverzió).

## Árak (mind „-tól”, a pontos ár az ajánlatban)
${tierSection()}

Logótervezés: ha nincs logó, letisztult szöveges logót készítek felár nélkül; teljes logótervezés ${formatHuf(LOGO_DESIGN_PRICE)} egyszeri felárért kérhető.
Szövegek: az ár tartalmazza, vázlatból vagy a régi oldalból megírom. Képek: saját fotó a legjobb, ha nincs, válogatott fotókkal oldom meg.
Domain és tárhely: az ügyfél saját fiókjába kerül, a díját közvetlenül a szolgáltatónak fizeti; a beállításban segítek.

## Hogyan fizet
- Két részletben, banki átutalással, számla ellenében.
- 1. részlet: a vételár 50%-a a szerződéskor, előlegként. Ez indítja a munkát, és a vételár része, nem külön díj.
- 2. részlet: a másik 50% akkor, amikor az ügyfél a kész oldalt privát előnézeti linken átnézte és jóváhagyta. Élesbe csak ezután kerül.
- Példa: ${formatHuf(OFFER_EXAMPLE_TOTAL)} vételárnál ${formatHuf(example.first)} a szerződéskor, ${formatHuf(example.second)} a jóváhagyás után.
- Az átadástól számított 30 napig díjmentes technikai hibajavítás jár. Utána a tárhely, a domain, a frissítések és a javítások az ügyfél feladata, vagy külön díjért gondozom.

## A folyamat
1. Ingyenes látványterv és árajánlat a főoldal ajánlatkérő levelével, 24 órán belül.
2. Szerződés és 50% előleg — írásban rögzítjük a tartalmat, az árat és az ütemtervet.
3. Egyedi építés mobilra tervezve; az ügyfélkapuban látszik, hol tart.
4. Privát előnézeti link: az ügyfél átnézi, és addig javítom, amíg jó nem lesz.
5. Jóváhagyás után a második 50%, majd élesítés a saját domainjén.
6. Átadás: forráskód, domain, hozzáférések a saját fiókjaiba; 30 nap díjmentes hibajavítás.

Induláskor hasznos, ha megvan (de nem kötelező, később pótolható): domain vagy névötletek, logó (lehetőleg vektoros), márkaszínek, szövegek vagy vázlat, saját fotók, közösségi linkek, megjelenő elérhetőségek, számlázási adatok.

## Csak MEGLÉVŐ havidíjas ügyfeleknek (új érdeklődőnek ezt NE ajánld)
Néhány korábbi ügyfél havidíjas (bérelt) weboldallal dolgozik; az ő szerződésük változatlan, a kéréseiket az ügyfélkapuban kezeljük. Ha egy meglévő ügyfél a módosítási keretéről kérdez:
Beleszámít a keretbe:
${bullet(CHANGE_QUOTA_INCLUDED)}
Külön ajánlat:
${bullet(CHANGE_QUOTA_EXCLUDED)}
Mindig ingyenes, nem fogyasztja a keretet:
${bullet(CHANGE_QUOTA_FREE)}
${CHANGE_LEAD_REALITY}
Szerződéses, számlázási vagy kivásárlási kérdésben a meglévő ügyfelet Patrikhoz irányítsd (ügyfélkapu vagy átadás Patriknak).

## Hasznos oldalak
- projectedge.hu/#projektbrief — ingyenes látványterv és árajánlat kérése
- projectedge.hu/szolgaltatasok — szolgáltatások, árak, fizetés
- projectedge.hu/folyamat — a közös munka lépései
- projectedge.hu/munkak — referenciák és bemutató projektek
- projectedge.hu/ingyenes-weboldal-audit — ingyenes elemzés a meglévő oldalról
- projectedge.hu/ugyfelkapu — belépés meglévő ügyfeleknek
- projectedge.hu/aszf és projectedge.hu/adatkezeles — jogi dokumentumok

## Gyakori kérdések a főoldalról
${faqSection()}
`;
}

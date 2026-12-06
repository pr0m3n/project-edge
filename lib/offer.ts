import { formatHuf } from "@/lib/subscriptions";

/**
 * A nyilvános oldal EGYETLEN ajánlata 2026-12-05 óta: egyszeri vásárlás,
 * két részletben. A havidíjas bérlés kikerült a nyilvános oldalról (a meglévő
 * bérlők szerződése, az ügyfélkapu és a Stripe-folyamat változatlan).
 *
 * Miért „-tól” árak, és miért nem a régi 179/329/599-es fix csomagok: a valódi
 * eladások (laboreszköz-katalógus, esztétikai klinika, anyagvizsgáló cég)
 * 500 ezer és 2 millió között zárultak, ajánlat alapján. A fix csomagár a
 * kicsi felé horgonyzott, a „-tól” ár viszont kiszűri az 50 ezres igényt, és
 * mellette nem ijeszt el egy 700 ezres ajánlat.
 *
 * FIGYELEM: a `PURCHASE_OPTION_PRICES` (lib/subscriptions) NEM ez. Az az
 * ügyfélkapu és egy adatbázis-trigger beégetett értéke — azt ne írd át ennek
 * a fájlnak a kedvéért (lásd a rent-to-own jegyzetet).
 */

export type OfferTierKey = "bemutatkozo" | "ceges" | "katalogus";

export type OfferTier = {
  key: OfferTierKey;
  name: string;
  from: number;
  /** Rövid terjedelem a név alatt. */
  scope: string;
  /** Kinek való — egy mondat. */
  fits: string;
  includes: string[];
  /** Várható átfutás a szükséges anyagok beérkezésétől. */
  time: string;
  /** Hasonló terjedelmű, megnyitható munka a `lib/works` listából. */
  example: string;
  featured?: boolean;
};

export const OFFER_TIERS: OfferTier[] = [
  {
    key: "bemutatkozo",
    name: "Bemutatkozó oldal",
    from: 179000,
    scope: "1–3 aloldal",
    fits: "Helyi szolgáltatónak, induló vállalkozásnak, akinek egy gyors, meggyőző oldal kell.",
    includes: [
      "Egyedi, mobilra tervezett megjelenés",
      "Szövegírás az Ön vázlatából",
      "Ajánlatkérő űrlap és hívás gomb",
      "Keresőbarát alapbeállítás és látogatottságmérés"
    ],
    time: "2–4 munkanap",
    example: "zsongorko"
  },
  {
    key: "ceges",
    name: "Céges weboldal",
    from: 500000,
    scope: "4–10 aloldal",
    fits: "Működő cégnek, amely szolgáltatásait külön oldalakon mutatja be, és ajánlatkérést vár.",
    includes: [
      "Szolgáltatásonként saját aloldal",
      "Referenciák, rólunk, gyakori kérdések",
      "Szerkesztőfelület, hogy az árakat és híreket maga frissítse",
      "A régi oldal tartalmának és címeinek átköltöztetése"
    ],
    time: "1–3 hét",
    example: "fablemotion",
    featured: true
  },
  {
    key: "katalogus",
    name: "Webáruház, katalógus",
    from: 800000,
    scope: "sok termékoldal, kosár",
    fits: "Kereskedőnek és gyártónak, akinek sok termék, változatok és kosár vagy ajánlatkérő lista kell.",
    includes: [
      "Termékoldalak változatokkal, szűrhető kategóriák",
      "Kereső név és cikkszám szerint",
      "Kosár, szállítási mód, rendelés vagy ajánlatkérő lista",
      "Kapcsolat számlázóval vagy raktárkészlettel"
    ],
    time: "egyedi ütemterv szerint",
    example: "laczko-ontozestechnika"
  }
];

export const OFFER_FROM_PRICE = OFFER_TIERS[0].from;

/**
 * Webalkalmazás, SaaS, egyedi szoftver — NEM negyedik árszint, mert más a
 * logikája: látványterv helyett műszaki terv, két részlet helyett
 * mérföldkövek, és átadás után az üzemeltetésnek van havidíja (ez nem bérlés:
 * a kód az ügyfélé, a díj a szerverért, mentésért, frissítésért jár).
 * Az 1,5 milliós alsó határ a 2026-09-i piackutatás egyedi webalkalmazás-sávja.
 */
export const APP_OFFER = {
  key: "alkalmazas",
  name: "Webalkalmazás, SaaS, egyedi szoftver",
  from: 1500000,
  includes: [
    "Belépés és felhasználói fiókok, jogosultságok",
    "Adatbázis, admin felület, kimutatások",
    "Előfizetéses vagy egyszeri fizetés bankkártyával",
    "Kapcsolat külső rendszerekkel (API, számlázó, CRM)"
  ],
  firstStep: "Látványterv helyett rövid írásos műszaki terv: mi kerül az első változatba, mi jön később, hozzávetőleges árral és ütemezéssel.",
  milestones: [
    { share: 30, when: "Indításkor" },
    { share: 40, when: "A működő tesztváltozatnál" },
    { share: 30, when: "Az átadáskor" }
  ],
  afterHandover: "Az átadás után a forráskód az Öné. A szerver, a mentések, a biztonsági frissítések és a hibajavítás folyamatos munka, ezt havidíjért vállalom, ajánlat szerint.",
  examples: ["leadscope", "checky"]
} as const;

/** Az előleg aránya. Ugyanez az arány fut az ügyfélkapuban (`purchaseAdvance`). */
export const OFFER_ADVANCE_SHARE = 0.5;

/** Példa a két részletre egy kerek összeggel — az oldalon ez teszi kézzelfoghatóvá. */
export const OFFER_EXAMPLE_TOTAL = 600000;

export function offerInstallments(total: number) {
  const first = Math.round(total * OFFER_ADVANCE_SHARE);
  return { first, second: total - first };
}

export function offerTierByKey(key: string | null | undefined) {
  return OFFER_TIERS.find((tier) => tier.key === key) ?? null;
}

export function offerFromLabel(tier: OfferTier) {
  return `${formatHuf(tier.from)}-tól`;
}

/* ── Az ajánlatkérő levél választható mondatrészei ──────────────────────
   A szerver ugyanebből a listából fogad el értéket, így szabad szöveg nem
   kerülhet a levélbe és a ticketbe. */

export const REQUEST_SIZE_OPTIONS = [
  { value: "", label: "még nem tudom pontosan" },
  { value: "bemutatkozo", label: "egy bemutatkozó oldal (1–3 aloldal)" },
  { value: "ceges", label: "egy céges oldal több aloldallal" },
  { value: "katalogus", label: "egy webáruház vagy katalógus" },
  { value: "alkalmazas", label: "egy webalkalmazás vagy egyedi szoftver" }
] as const;

export type RequestSizeKey = Exclude<(typeof REQUEST_SIZE_OPTIONS)[number]["value"], "">;

export function isRequestSize(value: unknown): value is RequestSizeKey {
  return typeof value === "string" && value !== "" && REQUEST_SIZE_OPTIONS.some((option) => option.value === value);
}

export const REQUEST_TIMING_OPTIONS = [
  { value: "", label: "nem sürgős" },
  { value: "honap", label: "egy hónapon belül" },
  { value: "surgos", label: "minél előbb" }
] as const;

export const REQUEST_BUDGET_OPTIONS = [
  { value: "", label: "még nem tudom" },
  { value: "500-alatt", label: "500 ezer forint alatt" },
  { value: "500-1000", label: "500 ezer és 1 millió között" },
  { value: "1000-felett", label: "1 millió felett" }
] as const;

export function optionLabel(options: ReadonlyArray<{ value: string; label: string }>, value: unknown) {
  if (typeof value !== "string" || !value) return null;
  return options.find((option) => option.value === value)?.label ?? null;
}

/* Az árkártyáról az ajánlatkérő levélbe átadott választás. Session storage +
   esemény, ugyanúgy, mint korábban a csomagválasztásnál: a látogató ugyanazon
   az oldalon marad, a `#projektbrief` horgony csak odagörget. */
export const TIER_PRESELECT_KEY = "pe-preselect-tier";
export const TIER_PRESELECT_EVENT = "projectedge:tier-preselected";

export function preselectTier(key: RequestSizeKey) {
  try {
    window.sessionStorage.setItem(TIER_PRESELECT_KEY, key);
  } catch {
    /* privát módban az esemény is elég */
  }
  window.dispatchEvent(new CustomEvent(TIER_PRESELECT_EVENT, { detail: { tier: key } }));
}

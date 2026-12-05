import type { Metadata } from "next";
import { ServiceLanding, type ServiceLandingContent } from "@/components/ServiceLanding";

export const metadata: Metadata = {
  title: "Céges weboldal készítés egyszeri áron, két részletben | ProjectEdge",
  description: "Egyedi céges weboldal készítés 179 000 Ft-tól: a felét a szerződéskor, a felét a kész oldal jóváhagyása után fizeti. Ingyenes látványterv és árajánlat 24 órán belül.",
  alternates: { canonical: "/weboldal-keszites" }
};

const content: ServiceLandingContent = {
  slug: "weboldal-keszites",
  eyebrow: "Céges weboldal készítés · egyszeri áron",
  title: "Weboldal, amely érthetően elmondja, miért Önöket válasszák.",
  lead: "Szöveg, egyedi megjelenés és fejlesztés egy kézben. Egyszeri díjért készül, két részletben fizetve, és az átadás után a forráskóddal és minden hozzáféréssel együtt az Öné.",
  promise: "Nem sablont tölt ki: a cége ajánlatára építem fel az oldalt.",
  audience: ["egyszeri díj, nincs havidíj", "felét csak a jóváhagyás után", "a forráskód az Öné", "30 nap díjmentes hibajavítás"],
  outcomes: [
    { title: "Tiszta ajánlat", copy: "A látogató néhány másodperc alatt megérti, miben segítenek, és mi legyen a következő lépése." },
    { title: "Egyedi megjelenés", copy: "A design a cége arculatához és a célközönségéhez készül, nem egy előre gyártott sablon átszínezése." },
    { title: "Saját tulajdon", copy: "A kész oldalt, a domaint és minden hozzáférést a saját fiókjaiba adom át, dokumentált átadással." }
  ],
  process: [
    { title: "Látványterv és ajánlat", copy: "Ír pár sort, és 24 órán belül megkapja, hogyan nézne ki az oldal, és mennyibe kerülne. Ingyenes, nem kötelez semmire." },
    { title: "Szerződés és előleg", copy: "Írásban rögzítjük a tartalmat, az árat és az ütemtervet. A vételár fele előlegként indítja a munkát." },
    { title: "Jóváhagyás, második részlet, élesítés", copy: "Privát linken átnézi a kész oldalt, addig javítom, amíg jó nem lesz. A második felét csak ezután fizeti, utána élesítem." }
  ],
  faq: [
    ["Mennyi idő alatt készül el?", "Egy bemutatkozó oldal jellemzően 2–4 munkanap, egy céges weboldal 1–3 hét a szerződéstől és a szükséges anyagok beérkezésétől. Nagyobb munkánál az ajánlatban pontos ütemtervet adok."],
    ["Szükséges telefonon egyeztetni?", "Nem. A látványterv, az ajánlat, a szerződés, a visszajelzések és a jóváhagyás is kényelmesen intézhető írásban."],
    ["Kell havidíjat fizetnem?", "Nekem nem. Az oldal az Öné, a tárhely és a domain díját közvetlenül a szolgáltatónak fizeti. Ha az átadás után is szeretné, hogy valaki gondozza az oldalt, ezt külön díjért vállalom."]
  ]
};

export default function WeboldalKeszitesPage() { return <ServiceLanding content={content} />; }

import type { Metadata } from "next";
import { ServiceLanding, type ServiceLandingContent } from "@/components/ServiceLanding";

export const metadata: Metadata = {
  title: "Weboldal újratervezés és WordPress redesign | ProjectEdge",
  description: "Lassú vagy elavult weboldal újratervezése egyszeri áron, két részletben fizetve. A tartalmat és a régi címeket áthozom, a domain marad. Ingyenes látványterv 24 órán belül.",
  alternates: { canonical: "/wordpress-weboldal-ujratervezes" }
};

const content: ServiceLandingContent = {
  slug: "wordpress-weboldal-ujratervezes",
  eyebrow: "Weboldal újratervezés · WordPress redesign",
  title: "A régi weboldalukból ne csak szebb, hanem használhatóbb oldal legyen.",
  lead: "Átnézem a meglévő oldalt, a tartalmat és a működést, majd új oldal épül a helyére. Egyszeri díjért, két részletben fizetve, és az átadás után minden hozzáférés az Öné.",
  promise: "A régi oldal nem akadály, hanem kiindulás: a tartalom és a domain már megvan.",
  audience: ["a domain marad", "a tartalmat áthozom", "a régi címek átirányítva", "igény szerint WordPress-szel"],
  outcomes: [
    { title: "Megőrzött értékek", copy: "A használható tartalom, a domain és a keresőben értékes címek nem vesznek el feleslegesen." },
    { title: "Gyorsabb, tisztább felület", copy: "A mobilnézet, a tartalmi sorrend és a technikai alap együtt kap új szerkezetet." },
    { title: "Biztonságos átállás", copy: "Az élesítés, az átirányítások és a hozzáférések dokumentált folyamatban kerülnek át." }
  ],
  process: [
    { title: "Felmérés és látványterv", copy: "Megadja a mostani oldal címét, és 24 órán belül megkapja, hogyan nézne ki az új, mellé az árajánlatot." },
    { title: "Szerződés és előleg", copy: "Rögzítjük a megtartandó részeket, az árat és az ütemtervet. A vételár fele indítja a munkát." },
    { title: "Újratervezés és átállás", copy: "Elkészítem és privát linken megmutatom. A jóváhagyás után fizeti a második felét, és kontrolláltan élesítem." }
  ],
  faq: [
    ["Maradhat WordPress?", "Igen, ha szeretné, hogy a szövegeket és az árakat maga szerkessze. Ilyenkor saját, gyors témát készítek, nem egy megvásárolt sablont alakítok át."],
    ["Megmaradnak a Google-ben szereplő oldalak?", "Az értékes címeket és tartalmakat feltérképezem, és ahol változnak, átirányítási terv készül, hogy a helyezés ne vesszen el."],
    ["Mennyibe kerül az újratervezés?", "Ugyanúgy, mint egy új oldal: a terjedelemtől függően 179 000 Ft-tól, egyszeri díjért, két részletben. A pontos árat a látványterv mellé küldött ajánlatban kapja meg."]
  ]
};

export default function WordpressRedesignPage() { return <ServiceLanding content={content} />; }

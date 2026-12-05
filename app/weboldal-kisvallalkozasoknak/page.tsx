import type { Metadata } from "next";
import { ServiceLanding, type ServiceLandingContent } from "@/components/ServiceLanding";

export const metadata: Metadata = {
  title: "Weboldal kisvállalkozásoknak 179 000 Ft-tól | ProjectEdge",
  description: "Gyors, mobilbarát weboldal kisvállalkozásoknak egyszeri áron, két részletben fizetve. Az oldal az Öné, havidíj nélkül. Ingyenes látványterv 24 órán belül.",
  alternates: { canonical: "/weboldal-kisvallalkozasoknak" }
};

const content: ServiceLandingContent = {
  slug: "weboldal-kisvallalkozasoknak",
  eyebrow: "Kisvállalkozásoknak · 179 000 Ft-tól",
  title: "Ne Önnek kelljen minden érdeklődőnek ugyanazt elmagyaráznia.",
  lead: "A weboldal bemutatja a szolgáltatását, megválaszolja a gyakori kérdéseket, bizalmat épít, és egyértelműen továbbvezeti az érdeklődőt.",
  promise: "Csak azt építem meg, amire valóban szüksége van, felesleges funkciók és technikai zsargon nélkül.",
  audience: ["egyéni vállalkozóknak", "helyi szolgáltatóknak", "induló márkáknak", "növekvő kisvállalkozásoknak"],
  outcomes: [
    { title: "Profibb első benyomás", copy: "A közösségi profilok mellett lesz egy saját, rendezett felülete, ahol minden fontos információ megtalálható." },
    { title: "Kevesebb ismétlődő kérdés", copy: "A szolgáltatások, a folyamat, az árak és a gyakori kérdések előre tisztázhatók." },
    { title: "Több értelmes érdeklődő", copy: "Az oldal nem csak mutatós: világos ajánlatkérési útvonalat és mérhető eseményeket kap." }
  ],
  process: [
    { title: "Elmondja, mivel foglalkozik", copy: "Nem kell kész marketinganyag. Pár sorban leírja az ajánlatát, és 24 órán belül megkapja a látványtervet és az árajánlatot." },
    { title: "Én rendszerezem", copy: "Összeállítom a tartalmi sorrendet, a vizuális irányt és a szükséges funkciókat. Ekkor fizeti a vételár felét." },
    { title: "Jóváhagyja, és az Öné", copy: "Privát linken átnézi a kész oldalt. A második felét a jóváhagyás után fizeti, utána élesítem és átadom." }
  ],
  faq: [
    ["A szöveget is megírja?", "Igen. Az Ön vázlatából vagy a régi oldalából érthető weboldalszöveget írok, és megszerkesztem a tartalmi sorrendet. Ez benne van az árban."],
    ["Mi van, ha még nincs logóm vagy saját képem?", "Ez nem akadály. Logó nélkül letisztult szöveges logót készítek a cégnévből, a képekhez pedig válogatott fotókkal vagy fotós ajánlással segítek."],
    ["Mennyibe kerül egy kisvállalkozói oldal?", "Egy bemutatkozó oldal 179 000 Ft-tól készül, egyszeri díjért, két részletben fizetve. A pontos árat a látványterv mellé küldött ajánlatban kapja meg. A tárhely és a domain díját külön, a saját fiókjában fizeti."]
  ]
};

export default function KisvallalkozasPage() { return <ServiceLanding content={content} />; }

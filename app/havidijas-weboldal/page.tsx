import { permanentRedirect } from "next/navigation";

/**
 * 2026-12-05 óta a nyilvános oldal nem kínál havidíjas bérlést (a meglévő
 * bérlők szerződése változatlan). A régi, keresőben és hirdetésekben élő cím
 * végleges átirányítással a weboldal-készítési oldalra visz.
 */
export default function HavidijasWeboldalPage() {
  permanentRedirect("/weboldal-keszites");
}

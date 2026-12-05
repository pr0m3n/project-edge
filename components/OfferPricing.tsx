"use client";

import { WORKS } from "@/lib/works";
import { trackEvent } from "@/lib/analytics";
import { PRICE_TAX_NOTE, formatHuf } from "@/lib/subscriptions";
import {
  OFFER_EXAMPLE_TOTAL,
  OFFER_TIERS,
  offerFromLabel,
  offerInstallments,
  preselectTier,
  type OfferTier
} from "@/lib/offer";
import styles from "./OfferPricing.module.css";

/**
 * Árak és fizetés: a régi kétmodelles árazó (`PriceEstimator`) helyett.
 *
 * Két rész, ebben a sorrendben: előbb a fizetés menete (ez a fő érv — a vevő
 * attól fél, hogy előre fizet és rosszat kap, itt látja, hogy a második felét
 * csak a kész oldal jóváhagyása után adja), utána a három „-tól” szint.
 * A kártyák gombja a látványterv-kérő levélbe görget, és előre kitölti benne
 * a terjedelmet.
 */

const example = offerInstallments(OFFER_EXAMPLE_TOTAL);

const STEPS = [
  {
    amount: "0 Ft",
    when: "Az első lépés",
    title: "Látványterv és árajánlat",
    copy: "24 órán belül megkapja PDF-ben, hogyan nézne ki az oldala, és mennyibe kerülne. Nem kötelez semmire.",
    sample: "ingyenes"
  },
  {
    amount: "50%",
    when: "A szerződéskor",
    title: "Előleg, és indul a munka",
    copy: "Írásban rögzítjük a tartalmat, az árat és az ütemtervet. Az előleg a vételár része, nem külön díj.",
    sample: formatHuf(example.first)
  },
  {
    amount: "50%",
    when: "A jóváhagyás után",
    title: "Csak a kész oldalért",
    copy: "Privát linken átnézi a kész oldalt, és addig javítom, amíg jó nem lesz. A második felét csak ezután fizeti, utána élesítem.",
    sample: formatHuf(example.second)
  }
];

function TierExample({ tier }: { tier: OfferTier }) {
  const work = WORKS.find((item) => item.id === tier.example);
  if (!work) return null;
  const domain = work.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return (
    <a
      className={styles.example}
      href={work.href}
      onClick={() => trackEvent("plan_example_opened", { plan: tier.key, work: work.id })}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span className={styles.exampleThumb}>
        <img alt="" height={work.height} loading="lazy" src={work.src} width={work.width} />
      </span>
      <span className={styles.exampleText}>
        <small>Hasonló terjedelemben készült</small>
        <strong>{work.name}</strong>
        <em>{domain} ↗</em>
      </span>
    </a>
  );
}

export function OfferPricing() {
  return (
    <div className={styles.wrap} id="arak">
      <ol className={styles.steps} aria-label="Így fizet">
        {STEPS.map((step, index) => (
          <li className={styles.step} key={step.title}>
            <span className={styles.stepWhen}>
              <b>{String(index + 1).padStart(2, "0")}</b> {step.when}
            </span>
            <strong className={styles.stepAmount}>{step.amount}</strong>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
            <span className={styles.stepSample}>
              {index === 0 ? "Díja:" : `Egy ${formatHuf(OFFER_EXAMPLE_TOTAL)}-os oldalnál:`} <b>{step.sample}</b>
            </span>
          </li>
        ))}
      </ol>

      <div className={styles.tiers}>
        {OFFER_TIERS.map((tier) => (
          <article className={`${styles.tier}${tier.featured ? ` ${styles.featured}` : ""}`} key={tier.key}>
            <p className={styles.tierScope}>{tier.scope}</p>
            <h3>{tier.name}</h3>
            <p className={styles.tierFits}>{tier.fits}</p>
            <p className={styles.tierPrice}>
              <strong>{offerFromLabel(tier)}</strong>
              <span>egyszeri díj, két részletben</span>
            </p>
            <ul>
              {tier.includes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className={styles.tierTime}>
              Elkészül: <b>{tier.time}</b>
            </p>
            <TierExample tier={tier} />
            <a
              className={`button ${tier.featured ? "primary" : "secondary"} ${styles.tierCta}`}
              href="#projektbrief"
              onClick={() => {
                preselectTier(tier.key);
                trackEvent("pricing_plan_selected", { plan: tier.key, model: "purchase" });
              }}
            >
              Ajánlatot kérek
            </a>
          </article>
        ))}
      </div>

      <div className={styles.owned}>
        <div>
          <h3>Az oldal az Öné.</h3>
          <p>
            A teljes díj rendezése után a forráskódot, a domaint és minden hozzáférést a saját
            fiókjaiba adom át. Az átadástól számított 30 napig díjmentesen javítom, ami elromlik.
          </p>
        </div>
        <div>
          <h3>Utána Ön dönt.</h3>
          <p>
            A tárhely és a domain díja, a biztonsági frissítések és a későbbi javítások nincsenek
            benne a vételárban. Ha ezt nem szeretné magára vállalni, külön díjért továbbra is
            gondozom az oldalt.
          </p>
        </div>
      </div>

      <p className={styles.note}>
        A pontos árat a látványterv mellé küldött ajánlatban kapja meg, a terjedelem alapján.{" "}
        {PRICE_TAX_NOTE}
      </p>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ContactButton } from "@/components/ContactButton";
import { trackEvent, trackLeadConversion } from "@/lib/analytics";
import { MOCKUP_DIRECT_EVENT, MOCKUP_DIRECT_REQUEST_KEY } from "@/lib/pricing-model-request";
import {
  REQUEST_BUDGET_OPTIONS,
  REQUEST_SIZE_OPTIONS,
  REQUEST_TIMING_OPTIONS,
  offerTierByKey,
  type OfferTierKey
} from "@/lib/offer";

/**
 * Az ingyenes látványterv-kérés: a főoldal fő ajánlata.
 *
 * A nyitókép kéz-ceruzája itt folytatódik: egy papírlap, rajta balra egy LEVÉL
 * Patriknak, kitölthető mondatokkal (nem űrlap-mezőkkel), jobbra pedig a
 * látogató leendő főoldalának ceruzavázlata. A vázlat címsorába gépelés közben
 * a saját domainje vagy vállalkozása kerül, beküldéskor pedig kiszíneződik.
 *
 * Miért nem „rendes” űrlap: két korábbi változat (üveges kártyák, majd sima
 * mezők + PDF-borító) is sablonosnak hatott. A levél az, ami a hideg
 * kampányban is működik — egy ember ír egy embernek —, a vázlat pedig
 * megmutatja, mit kér, magyarázat nélkül.
 *
 * 2026-12-05: a levél egyben ÁRAJÁNLAT-kérés is (a nyilvános oldal egyetlen
 * ajánlata az egyszeri vásárlás). Három választható mondatrész került bele —
 * terjedelem, határidő, keret —, hogy az ajánlathoz ne kelljen visszakérdezni.
 * Mind elhagyható; az árkártyáról érkezőnél a terjedelem előre ki van töltve.
 * Aki nem kér látványtervet, egyből árajánlatot kérhet (`skipMockup`).
 */

type Props = {
  /** Az árkártyáról érkező terjedelem-választás. */
  tier: OfferTierKey | null;
};

/* ── Ceruzavonalak ───────────────────────────────────────────────────────
   Determinisztikus (seedelt) remegés, hogy a szerver és a böngésző ugyanazt a
   path-ot rajzolja — különben hidratálási eltérés lenne. Minden vonal kétszer
   megy rá, kicsit eltolva: ettől lesz ceruzás, nem vektoros. */
function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function roughLine(x1: number, y1: number, x2: number, y2: number, seed: number) {
  const r = rng(seed);
  const j = (amount: number) => (r() - 0.5) * amount;
  const pass = () => {
    const mx = (x1 + x2) / 2 + j(2.2);
    const my = (y1 + y2) / 2 + j(2.2);
    return `M${(x1 + j(1.6)).toFixed(1)} ${(y1 + j(1.6)).toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${(x2 + j(1.6)).toFixed(1)} ${(y2 + j(1.6)).toFixed(1)}`;
  };
  return `${pass()} ${pass()}`;
}

function roughRect(x: number, y: number, w: number, h: number, seed: number) {
  return [
    roughLine(x, y, x + w, y, seed),
    roughLine(x + w, y, x + w, y + h, seed + 1),
    roughLine(x + w, y + h, x, y + h, seed + 2),
    roughLine(x, y + h, x, y, seed + 3)
  ].join(" ");
}

type Stroke = { d: string; delay: number; tone?: "soft" | "ember" };

/* A vázlat elemei egyszer, modulszinten épülnek fel (seedelt, tehát stabil). */
const SKETCH: Stroke[] = (() => {
  const s: Stroke[] = [];
  let seed = 11;
  let delay = 0;
  const add = (d: string, tone?: Stroke["tone"]) => {
    s.push({ d, delay, tone });
    delay += 0.07;
    seed += 7;
  };
  // böngészőkeret
  add(roughRect(14, 14, 470, 318, seed));
  add(roughLine(14, 42, 484, 42, seed));
  // címsor-sáv: logó + menüpontok
  add(roughRect(30, 52, 34, 14, seed), "soft");
  [300, 340, 380, 420].forEach((x) => add(roughLine(x, 60, x + 26, 60, seed), "soft"));
  // alcím két sora
  add(roughLine(30, 132, 236, 132, seed), "soft");
  add(roughLine(30, 146, 196, 146, seed), "soft");
  // gomb
  add(roughRect(30, 164, 112, 30, seed));
  // kép helye: keret + átló
  add(roughRect(262, 82, 204, 128, seed));
  add(roughLine(262, 82, 466, 210, seed), "soft");
  add(roughLine(466, 82, 262, 210, seed), "soft");
  // három szolgáltatás-kártya
  [30, 182, 334].forEach((x) => {
    add(roughRect(x, 232, 132, 76, seed));
    add(roughLine(x + 12, 254, x + 92, 254, seed), "soft");
    add(roughLine(x + 12, 268, x + 112, 268, seed), "soft");
  });
  return s;
})();

const PHONE: Stroke[] = (() => {
  const s: Stroke[] = [];
  let seed = 401;
  let delay = 1.4;
  const add = (d: string, tone?: Stroke["tone"]) => {
    s.push({ d, delay, tone });
    delay += 0.08;
    seed += 7;
  };
  add(roughRect(392, 178, 104, 200, seed));
  add(roughLine(430, 188, 458, 188, seed), "soft");
  add(roughLine(404, 248, 470, 248, seed), "soft");
  add(roughRect(404, 262, 56, 18, seed));
  add(roughRect(404, 292, 80, 52, seed), "soft");
  return s;
})();

/* A kézírásos megjegyzések nyilai. */
const ARROWS: Stroke[] = [
  { d: "M196 92 C 214 84, 232 90, 246 78", delay: 2.0, tone: "ember" },
  { d: "M150 214 C 162 206, 160 196, 150 190", delay: 2.2, tone: "ember" },
  { d: "M372 368 C 382 360, 388 356, 396 350", delay: 2.4, tone: "ember" }
];

function domainOf(url: string) {
  return url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0];
}

/** Egy beíró mező a mondat közepén, ami a tartalmához nő. */
/** Választható mondatrész: natív <select>, a levél sorába illesztve. */
function Pick(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ReadonlyArray<{ value: string; label: string }>;
  disabled?: boolean;
}) {
  const current = props.options.find((option) => option.value === props.value) ?? props.options[0];
  return (
    <span className="letter-pick">
      <select
        aria-label={props.label}
        className="letter-blank letter-pick-select"
        disabled={props.disabled}
        onChange={(event) => props.onChange(event.target.value)}
        style={{ width: `${current.label.length + 3}ch` }}
        value={props.value}
      >
        {props.options.map((option) => (
          <option key={option.value || "none"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
}

function Blank(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  disabled?: boolean;
  min?: number;
}) {
  const width = Math.max(props.min ?? 6, props.value.length || props.placeholder.length) + 1.5;
  return (
    <input
      aria-label={props.label}
      autoComplete={props.autoComplete}
      className="letter-blank"
      disabled={props.disabled}
      inputMode={props.inputMode}
      onChange={(event) => props.onChange(event.target.value)}
      placeholder={props.placeholder}
      style={{ width: `${width}ch` }}
      type={props.type ?? "text"}
      value={props.value}
    />
  );
}

export function MockupRequestForm({ tier }: Props) {
  const [hasSite, setHasSite] = useState(true);
  const [skipMockup, setSkipMockup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [business, setBusiness] = useState("");
  const [note, setNote] = useState("");
  const [size, setSize] = useState<string>(tier ?? "");
  const [timing, setTiming] = useState("");
  const [budget, setBudget] = useState("");
  const [honeypot, setHoneypot] = useState("");
  /* A kitöltés kezdete: a szerver a túl gyors (robot) beküldést eldobja. */
  const startedAt = useRef(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  /* Az árkártyáról érkező választás a terjedelem-mondatot tölti ki. */
  useEffect(() => {
    if (tier) setSize(tier);
  }, [tier]);

  /* A chat „Egyből ajánlatot kérek” gombja: helyben eseménnyel, másik
     oldalról a sessionStorage-on át kapcsolja át a levelet. */
  useEffect(() => {
    function pickUp() {
      let wanted = false;
      try {
        wanted = window.sessionStorage.getItem(MOCKUP_DIRECT_REQUEST_KEY) === "1";
        window.sessionStorage.removeItem(MOCKUP_DIRECT_REQUEST_KEY);
      } catch {
        /* privát módban az esemény is elég */
      }
      if (wanted) setSkipMockup(true);
    }
    function onRequest() {
      pickUp();
      setSkipMockup(true);
    }
    pickUp();
    window.addEventListener(MOCKUP_DIRECT_EVENT, onRequest);
    return () => window.removeEventListener(MOCKUP_DIRECT_EVENT, onRequest);
  }, []);

  /* A vázlat akkor rajzolódik ki, amikor a lap képernyőre ér — egyszer. */
  useEffect(() => {
    const node = sheetRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setDrawn(true), 0);
      return () => window.clearTimeout(timer);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setDrawn(true);
        observer.disconnect();
      },
      { threshold: 0.25 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const tierName = offerTierByKey(size)?.name ?? null;
  /* Látványterv nélkül, egyből árajánlat. */
  const direct = skipMockup;
  const title = (hasSite ? domainOf(website) : business.trim()) || "Az Ön cége";
  const titleSize = Math.max(15, Math.min(30, (30 * 15) / Math.max(15, title.length)));
  const firstName = name.trim().split(/\s+/).slice(-1)[0] || "";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || (hasSite ? !website.trim() : !business.trim())) {
      setError(hasSite ? "Még hiányzik a neve, a weboldala címe vagy az e-mail-címe." : "Még hiányzik a neve, hogy mivel foglalkoznak, vagy az e-mail-címe.");
      return;
    }
    setLoading(true);
    trackEvent("mockup_request_started", { has_site: hasSite, plan: size || "none", direct });
    try {
      const response = await fetch("/api/latvanyterv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, email, hasSite, website, business, note, size, timing, budget,
          skipMockup: direct, startedAt: startedAt.current, honeypot
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Hiba történt a küldés közben.");
      setSent(true);
      trackEvent("mockup_request_completed", { has_site: hasSite, plan: size || "none", direct, budget: budget || "none" });
      trackLeadConversion("brief");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Váratlan hiba történt. Kérem, próbálja újra.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`letter-sheet${drawn ? " is-drawn" : ""}${sent ? " is-sent" : ""}`} ref={sheetRef}>
      <span aria-hidden="true" className="letter-sheet-under" />
      <div className="letter-paper">
        <span aria-hidden="true" className={`letter-stamp${direct ? " is-off" : ""}`}>
          <b>Ingyenes</b>
          <i>24 órán<br />belül</i>
        </span>
        <div className="letter-col">
          {sent ? (
            <div className="letter-reply" role="status">
              <p className="letter-hello">Kedves {firstName || "Érdeklődő"}!</p>
              <p className="letter-body">
                {direct
                  ? <>Köszönöm, megkaptam. 24 órán belül küldöm az árajánlatot{tierName ? <> ({tierName.toLowerCase()})</> : null}, ide: <strong>{email}</strong>.</>
                  : <>Köszönöm, megkaptam. 24 órán belül küldöm a látványtervet és az árajánlatot PDF-ben, ide: <strong>{email}</strong>.</>}
              </p>
              <p className="letter-body small">Ha közben eszébe jut valami — egy fotó, egy oldal, amely tetszik —, a visszaigazoló levélre válaszolva elküldheti.</p>
              <p className="letter-sign">Patrik</p>
              <ContactButton className="letter-ghost">Addig is kérdeznék valamit</ContactButton>
            </div>
          ) : (
            <form noValidate onSubmit={submit}>
              <p className="letter-hello">Kedves Patrik!</p>

              <p className="letter-body">
                A nevem{" "}
                <Blank autoComplete="name" disabled={loading} label="Az Ön neve" min={10} onChange={setName} placeholder="Kovács Anna" value={name} />
                {hasSite ? (
                  <>
                    , és a(z){" "}
                    <Blank autoComplete="url" disabled={loading} inputMode="url" label="A mostani weboldal címe" min={12} onChange={setWebsite} placeholder="cegunk.hu" value={website} />{" "}
                    oldalunkhoz kérnék {direct ? "egy árajánlatot" : "egy ingyenes látványtervet és árajánlatot"}.{" "}
                    <button className="letter-switch" onClick={() => setHasSite(false)} type="button">Még nincs weboldalunk</button>
                  </>
                ) : (
                  <>
                    , ezzel foglalkozunk:{" "}
                    <Blank disabled={loading} label="Mivel foglalkoznak, és hol?" min={14} onChange={setBusiness} placeholder="laboreszköz-kereskedés Budapesten" value={business} />
                    , és kérnék {direct ? "egy árajánlatot" : "egy ingyenes látványtervet és árajánlatot"}.{" "}
                    <button className="letter-switch" onClick={() => setHasSite(true)} type="button">Van már weboldalunk</button>
                  </>
                )}
              </p>

              {/* A három választható mondatrész: ebből lesz pontos ajánlat
                  visszakérdezés nélkül. Egyik sem kötelező. */}
              <p className="letter-body">
                Ilyen oldal kellene:{" "}
                <Pick disabled={loading} label="Mekkora oldal kellene?" onChange={setSize} options={REQUEST_SIZE_OPTIONS} value={size} />
              </p>

              <p className="letter-body">
                Mikorra:{" "}
                <Pick disabled={loading} label="Mikorra kellene?" onChange={setTiming} options={REQUEST_TIMING_OPTIONS} value={timing} />
              </p>

              <p className="letter-body soft">
                Ennyit szánnánk rá:{" "}
                <Pick disabled={loading} label="Tervezett keret (nem kötelező)" onChange={setBudget} options={REQUEST_BUDGET_OPTIONS} value={budget} />
              </p>

              <p className="letter-mode">
                <button aria-pressed={skipMockup} className="letter-mode-btn" onClick={() => setSkipMockup((value) => !value)} type="button">
                  {skipMockup ? "← Mégis kérek látványtervet is" : "Látványterv nélkül, csak árajánlatot kérek →"}
                </button>
              </p>

              <p className="letter-body">
                {direct ? "Az ajánlatot" : "A tervet és az ajánlatot"} ide küldje:{" "}
                <Blank autoComplete="email" disabled={loading} inputMode="email" label="Az Ön e-mail-címe" min={18} onChange={setEmail} placeholder="anna@cegunk.hu" type="email" value={email} />
              </p>

              <p className="letter-body soft">
                Még annyit:{" "}
                <Blank disabled={loading} label="Megjegyzés (nem kötelező)" min={22} onChange={setNote} placeholder="nem kötelező" value={note} />
              </p>

              {/* Csapda a robotoknak: ember nem látja és nem tölti ki. */}
              <input aria-hidden="true" autoComplete="off" className="letter-trap" onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} type="text" value={honeypot} />

              {error ? <p className="letter-error" role="alert">{error}</p> : null}

              <div className="letter-send">
                <button className="letter-submit" disabled={loading} type="submit">
                  {loading ? "Küldés…" : "Elküldöm"}
                  <svg aria-hidden="true" className="letter-submit-scribble" viewBox="0 0 160 14" preserveAspectRatio="none">
                    <path d="M3 9 C 40 3, 90 13, 157 5" />
                  </svg>
                </button>
                <p className="letter-fine">
                  {direct ? "24 órán belül válaszolok, kötelezettség nélkül." : "24 órán belül, PDF-ben. Ingyenes, és nem kötelez semmire."}
                </p>
              </div>
            </form>
          )}
        </div>

        {/* A vázlat dekoráció: a látogató leendő főoldala ceruzával. */}
        <div aria-hidden="true" className="letter-sketch">
          <svg viewBox="0 0 510 392">
            <g className="sk-fill">
              <rect height="30" rx="3" width="112" x="30" y="164" />
              <rect className="aqua" height="128" width="204" x="262" y="82" />
              <rect className="aqua" height="52" width="80" x="404" y="292" />
              <rect height="18" rx="2" width="56" x="404" y="262" />
            </g>
            {[...SKETCH, ...ARROWS].map((stroke, index) => (
              <path
                className={`sk-line${stroke.tone ? ` ${stroke.tone}` : ""}`}
                d={stroke.d}
                key={index}
                pathLength={1}
                style={{ "--d": `${stroke.delay}s` } as React.CSSProperties}
              />
            ))}
            <rect className="sk-phone-mask" height="198" width="102" x="393" y="179" />
            {PHONE.map((stroke, index) => (
              <path className={`sk-line${stroke.tone ? ` ${stroke.tone}` : ""}`} d={stroke.d} key={`p${index}`} pathLength={1} style={{ "--d": `${stroke.delay}s` } as React.CSSProperties} />
            ))}
            <text className="sk-title" fontSize={titleSize} x="30" y="112">{title}</text>
            <text className="sk-btn" x="86" y="184">Ajánlatkérés</text>
            <text className="sk-title small" x="404" y="232">{title.length > 12 ? `${title.slice(0, 11)}…` : title}</text>
            <text className="sk-note" x="250" y="72">a cég neve, nagyban</text>
            <text className="sk-note" x="96" y="222">egy gomb, mindig kéznél</text>
            <text className="sk-note" x="250" y="380">és telefonon is</text>
          </svg>
          <p className="letter-sketch-cap">{sent ? "Ezt rajzolom meg rendesen." : "Így kezdődik a terve."}</p>
        </div>
      </div>
    </div>
  );
}

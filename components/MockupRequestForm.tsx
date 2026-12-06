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
  type RequestSizeKey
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
  tier: RequestSizeKey | null;
};

/* ── Mintalapok a levél mellett ─────────────────────────────────────────
   2026-12: a korábbi ceruzás drótváz (áthúzott képdoboz, kézírásos nyilak) a
   tulajdonos szerint „AI-os” volt. Helyette azt mutatjuk, amit a látogató
   tényleg kap: egy látványterv-PDF lapjait, a valódi tervek elrendezésével
   (bal oldalt a képernyő, jobbra sötét magyarázó hasáb). A képek a kitalált
   nevű bemutatókból valók, nem ügyfélmunkák. */
const SAMPLE_PAGES = [
  { src: "/work/demos/szekeres-borhotel.webp", no: "01", title: "Nyitókép foglalósávval", copy: "A dátumhoz illő csomagok egy kattintásra." },
  { src: "/work/demos/borsos-keramia.webp", no: "04", title: "Katalógus árral", copy: "Méret, ár és ajánlatkérő lista egy helyen." },
  { src: "/work/demos/gombos-mernokiroda.webp", no: "07", title: "Helyzetválasztó", copy: "Az űrlap ahhoz igazodik, amit kér." }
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
  const isApp = size === "alkalmazas";
  /* A PDF neve a látogató domainjéből vagy cégnevéből — ez az egyetlen,
     ami gépelés közben változik a mintalapokon. */
  const fileBase = (hasSite ? domainOf(website) : business.trim())
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28);
  const fileName = `${fileBase || "az-on-cege"}-${isApp ? "muszaki-terv" : "latvanyterv"}.pdf`;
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
                {direct && !isApp
                  ? <>Köszönöm, megkaptam. 24 órán belül küldöm az árajánlatot{tierName ? <> ({tierName.toLowerCase()})</> : null}, ide: <strong>{email}</strong>.</>
                  : isApp
                    ? <>Köszönöm, megkaptam. 24 órán belül küldöm a rövid műszaki tervet és az árajánlatot PDF-ben, ide: <strong>{email}</strong>.</>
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
                    oldalunkhoz kérnék {isApp ? "egy műszaki tervet és árajánlatot" : direct ? "egy árajánlatot" : "egy ingyenes látványtervet és árajánlatot"}.{" "}
                    <button className="letter-switch" onClick={() => setHasSite(false)} type="button">Még nincs weboldalunk</button>
                  </>
                ) : (
                  <>
                    , ezzel foglalkozunk:{" "}
                    <Blank disabled={loading} label="Mivel foglalkoznak, és hol?" min={14} onChange={setBusiness} placeholder="laboreszköz-kereskedés Budapesten" value={business} />
                    , és kérnék {isApp ? "egy műszaki tervet és árajánlatot" : direct ? "egy árajánlatot" : "egy ingyenes látványtervet és árajánlatot"}.{" "}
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
              {isApp ? (
                <p className="letter-body small">
                  Az ötletet írja le pár sorban lent, a „Még annyit” sorban. Ilyenkor látványterv helyett
                  rövid műszaki tervet küldök: mi kerül az első változatba, mennyibe kerül és mennyi idő.
                </p>
              ) : null}

              <p className="letter-body">
                Mikorra:{" "}
                <Pick disabled={loading} label="Mikorra kellene?" onChange={setTiming} options={REQUEST_TIMING_OPTIONS} value={timing} />
              </p>

              <p className="letter-body soft">
                Ennyit szánnánk rá:{" "}
                <Pick disabled={loading} label="Tervezett keret (nem kötelező)" onChange={setBudget} options={REQUEST_BUDGET_OPTIONS} value={budget} />
              </p>

              {isApp ? null : <p className="letter-mode">
                <button aria-pressed={skipMockup} className="letter-mode-btn" onClick={() => setSkipMockup((value) => !value)} type="button">
                  {skipMockup ? "← Mégis kérek látványtervet is" : "Látványterv nélkül, csak árajánlatot kérek →"}
                </button>
              </p>}

              <p className="letter-body">
                {direct && !isApp ? "Az ajánlatot" : "A tervet és az ajánlatot"} ide küldje:{" "}
                <Blank autoComplete="email" disabled={loading} inputMode="email" label="Az Ön e-mail-címe" min={18} onChange={setEmail} placeholder="anna@cegunk.hu" type="email" value={email} />
              </p>

              <p className="letter-body soft">
                Még annyit:{" "}
                <Blank disabled={loading} label={isApp ? "Az ötlet pár sorban" : "Megjegyzés (nem kötelező)"} min={22} onChange={setNote} placeholder={isApp ? "mit tudjon az alkalmazás, kinek" : "nem kötelező"} value={note} />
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

        {/* Mintalapok: egy látványterv-PDF három oldala, egymásra csúsztatva. */}
        <div aria-hidden="true" className="letter-sample">
          <p className="letter-sample-file">
            <span>{fileName}</span>
            <em>{isApp ? "4–6 oldal" : "12–15 oldal"}</em>
          </p>
          <div className="letter-sample-stack">
            {SAMPLE_PAGES.map((page, index) => (
              <figure className={`letter-sample-page p${index}`} key={page.src}>
                <span className="letter-sample-shot">
                  <img alt="" height={900} loading="lazy" src={page.src} width={1440} />
                </span>
                <figcaption>
                  <b>{page.no} / 14</b>
                  <strong>{page.title}</strong>
                  <small>{page.copy}</small>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="letter-sketch-cap">{sent ? "Ilyen formában érkezik." : "Minta egy korábbi tervből, bemutató cégnévvel."}</p>
        </div>
      </div>
    </div>
  );
}

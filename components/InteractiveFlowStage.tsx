"use client";

import { useState, useRef, type ReactNode } from "react";
import { ShaderBackdrop } from "@/components/ShaderBackdrop";
import {
  IconMessageCircle,
  IconPackage,
  IconWrench,
  IconLock,
  IconCheck,
  IconCode,
  IconShield,
  IconGlobe,
  IconFileText,
  IconServer,
  IconChevronLeft,
  IconChevronRight
} from "@/components/icons";


interface StepDetail {
  number: string;
  title: string;
  shortDesc: string;
  badge: string;
  scene: ReactNode;
}

/* 2026-12-05: a nyilvános oldal egyetlen útvonala az egyszeri vásárlás, két
   részletben. A korábbi „Két útvonal” kapcsoló (bérlés / vásárlás) kikerült;
   a jelenetek stílusa (HUD-kártyák) ugyanaz maradt. */
const PATH_DATA: StepDetail[] = [
  {
    number: "01",
    title: "Látványterv és ajánlat",
    shortDesc: "Ír pár sort a cégéről, és 24 órán belül megkapja, hogyan nézne ki az oldal, és mennyibe kerülne.",
    badge: "0 Ft",
    scene: (
      <div className="stage-hud-card">
        <div className="hud-header">
          <span className="hud-header-icon"><IconFileText size={18} /></span>
          <span className="hud-title">Látványterv + árajánlat</span>
          <span className="hud-badge">PDF-ben</span>
        </div>
        <div className="hud-body">
          <div className="hud-checklist">
            <div className="hud-check-row is-done">
              <span className="hud-check-box"><IconCheck size={13} /></span>
              <span>A főoldal terve számítógépen és telefonon</span>
            </div>
            <div className="hud-check-row is-done">
              <span className="hud-check-box"><IconCheck size={13} /></span>
              <span>Tételes ár a terjedelem alapján</span>
            </div>
            <div className="hud-check-row">
              <span className="hud-check-box is-muted"><IconCheck size={13} /></span>
              <span>Regisztráció és kötelezettség nélkül</span>
            </div>
          </div>
        </div>
        <div className="hud-footer">
          <span className="hud-metric-label">Ennyi idő alatt kapja meg</span>
          <span className="hud-metric-val">24 órán belül</span>
        </div>
      </div>
    )
  },
  {
    number: "02",
    title: "Szerződés és előleg",
    shortDesc: "Írásban rögzítjük a tartalmat, az árat és az ütemtervet. A vételár fele előlegként indítja a munkát.",
    badge: "50%",
    scene: (
      <div className="stage-hud-card">
        <div className="hud-header">
          <span className="hud-header-icon"><IconShield size={18} /></span>
          <span className="hud-title">Szerződés</span>
          <span className="hud-badge">Írásban rögzítve</span>
        </div>
        <div className="hud-body">
          <div className="hud-seal-box">
            <div className="hud-seal-icon"><IconFileText size={24} /></div>
            <div className="hud-seal-text">
              <strong>Tartalom, vételár, határidő</strong>
              <small>Az előleg a vételár része, nem külön díj. Banki átutalással fizeti, számla ellenében.</small>
            </div>
          </div>
          <div className="hud-tag-group">
            <span className="hud-pill hud-pill-ember">Fix ár</span>
            <span className="hud-pill hud-pill-aqua">Ütemterv</span>
          </div>
        </div>
        <div className="hud-footer">
          <span className="hud-metric-label">Első részlet</span>
          <span className="hud-metric-val">A vételár 50%-a</span>
        </div>
      </div>
    )
  },
  {
    number: "03",
    title: "Az oldal egyedi építése",
    shortDesc: "Megépítem mobilra tervezve, gyorsnak, és úgy, hogy könnyű legyen megkeresni Önöket.",
    badge: "Nem sablon",
    scene: (
      <div className="stage-hud-card">
        <div className="hud-header">
          <span className="hud-header-icon"><IconCode size={18} /></span>
          <span className="hud-title">Építés</span>
          <span className="hud-badge">Követhető</span>
        </div>
        <div className="hud-body">
          <div className="hud-code-box">
            <div className="hud-code-line"><IconCheck size={14} /> Egyedi, mobilra tervezett megjelenés, nem sablon</div>
            <div className="hud-code-line"><IconCheck size={14} /> Gyors betöltés és keresőbarát felépítés</div>
            <div className="hud-code-line"><IconCheck size={14} /> Ajánlatkérő és hívás gomb ott, ahol keresik</div>
            <div className="hud-code-line"><IconCheck size={14} /> Igény szerint szerkesztőfelület az árakhoz, hírekhez</div>
          </div>
        </div>
        <div className="hud-footer">
          <span className="hud-metric-label">Időigény</span>
          <span className="hud-metric-val">2 munkanaptól, a terjedelemtől függően</span>
        </div>
      </div>
    )
  },
  {
    number: "04",
    title: "Előnézet és jóváhagyás",
    shortDesc: "Privát linken megnézi a működő oldalt, és addig javítom, amíg jó nem lesz.",
    badge: "Ön dönt",
    scene: (
      <div className="stage-hud-card">
        <div className="hud-header">
          <span className="hud-header-icon"><IconGlobe size={18} /></span>
          <span className="hud-title">Privát előnézet</span>
          <span className="hud-badge">Csak Önnek</span>
        </div>
        <div className="hud-body">
          <div className="hud-preview-mockup">
            <div className="hud-browser-bar">
              <span className="hud-browser-badge"><IconShield size={13} /> Privát link</span>
              <span className="hud-browser-url">preview.projectedge.hu/cegunk</span>
            </div>
            <div className="hud-preview-content">
              <span className="hud-review-pin"><IconCheck size={14} /> Átnézi a kész, kattintható oldalt</span>
              <span className="hud-review-stamp">Csak a jóváhagyásával élesül</span>
            </div>
          </div>
        </div>
        <div className="hud-footer">
          <span className="hud-metric-label">Irányítás</span>
          <span className="hud-metric-val">Önnél a döntés</span>
        </div>
      </div>
    )
  },
  {
    number: "05",
    title: "Második részlet, élesítés",
    shortDesc: "A vételár második felét csak a jóváhagyás után fizeti. Utána élesítem az oldalt a domainjén.",
    badge: "50%",
    scene: (
      <div className="stage-hud-card">
        <div className="hud-header">
          <span className="hud-header-icon"><IconLock size={18} /></span>
          <span className="hud-title">Fizetés a végén</span>
          <span className="hud-badge">Jóváhagyás után</span>
        </div>
        <div className="hud-body">
          <div className="hud-price-breakdown">
            <div className="hud-price-row">
              <span>Szerződéskor már kifizetve:</span>
              <span className="hud-free-pill">50%</span>
            </div>
            <div className="hud-price-row is-highlight">
              <span>Második részlet:</span>
              <span className="hud-highlight-text">Csak a kész oldal jóváhagyása után</span>
            </div>
          </div>
        </div>
        <div className="hud-footer">
          <span className="hud-metric-label">Élesítés</span>
          <span className="hud-metric-val">A teljes díj rendezése után</span>
        </div>
      </div>
    )
  },
  {
    number: "06",
    title: "Átadás, és az Öné",
    shortDesc: "A forráskódot, a domaint és minden hozzáférést a saját fiókjaiba adom át. 30 napig díjmentesen javítok.",
    badge: "Saját tulajdon",
    scene: (
      <div className="stage-hud-card">
        <div className="hud-header">
          <span className="hud-header-icon"><IconServer size={18} /></span>
          <span className="hud-title">Élő oldal</span>
          <span className="hud-badge hud-badge-green">Az Öné</span>
        </div>
        <div className="hud-body">
          <div className="hud-live-metrics">
            <div className="hud-live-metric">
              <span className="hud-lm-val">Átadva</span>
              <span className="hud-lm-lbl">Forráskód és hozzáférések</span>
            </div>
            <div className="hud-live-metric">
              <span className="hud-lm-val">30 nap</span>
              <span className="hud-lm-lbl">Díjmentes hibajavítás</span>
            </div>
            <div className="hud-live-metric">
              <span className="hud-lm-val">Ha kéri</span>
              <span className="hud-lm-lbl">Gondozás külön díjért</span>
            </div>
          </div>
        </div>
        <div className="hud-footer">
          <span className="hud-metric-label">Havidíj</span>
          <span className="hud-metric-val">Nincs</span>
        </div>
      </div>
    )
  }
];

const GUARANTEES = [
  {
    badge: "Látványterv",
    title: "Előbb látja, aztán dönt",
    desc: "A látványterv és az árajánlat ingyenes, és nem kötelez semmire.",
    icon: IconMessageCircle,
  },
  {
    badge: "Forráskód",
    title: "Saját tulajdon",
    desc: "Az átadás után a forráskód, a domain és minden hozzáférés az Öné.",
    icon: IconPackage,
  },
  {
    badge: "Garancia",
    title: "Indulás után is",
    desc: "Az átadástól 30 napig díjmentesen javítom, ami elromlik.",
    icon: IconWrench,
  },
  {
    badge: "Fizetés",
    title: "Két részletben",
    desc: "Felét a szerződéskor, felét a kész oldal jóváhagyása után.",
    icon: IconLock,
  },
];

export function InteractiveFlowStage() {
  /* A CSS az `is-tab-kivasarlas` osztályra színez; egy útvonal maradt. */
  const activeTab = "kivasarlas";
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastWheelTime = useRef(0);

  /* Itt korábban egy `scrollIntoView` futott az aktív lépéskártyára. Két oka
     volt, hogy ki kellett venni:

     1. Már az első rendereléskor lefutott (`activeStepIndex` 0-ról indul), és
        a `block: "nearest"` is elgörgeti az OLDALT, ha a lépéssáv a hajtás
        alatt van — ezért ugrott le magától a /folyamat oldal betöltéskor.
     2. Az `inline: "center"` amúgy sem csinált semmit: a `.stage-steps-list`
        függőleges oszlop (`flex-direction: column`), nem vízszintes sáv, és
        mobilon a `.stage-stepper-track` teljesen rejtett.

     Ráadásul a görgős lépésváltással (`handleWheel`) harcolt: a kerék
     léptetett egyet, az effekt meg visszarántotta az oldalt. A kártyák
     desktopon amúgy is a bal oszlopban állnak, tehát nincs mit láthatóvá
     tenni. */

  const currentData = PATH_DATA;
  const currentStep = currentData[activeStepIndex] || currentData[0];

  const goToStep = (idx: number) => {
    if (idx >= 0 && idx < currentData.length) {
      setActiveStepIndex(idx);
    }
  };

  const handlePrev = () => {
    if (activeStepIndex > 0) {
      goToStep(activeStepIndex - 1);
    }
  };

  const handleNext = () => {
    if (activeStepIndex < currentData.length - 1) {
      goToStep(activeStepIndex + 1);
    }
  };

  // Finom, smooth görgetési élmény a komponens felett
  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 420) return;

    if (e.deltaY > 38) {
      if (activeStepIndex < currentData.length - 1) {
        goToStep(activeStepIndex + 1);
        lastWheelTime.current = now;
      }
    } else if (e.deltaY < -38) {
      if (activeStepIndex > 0) {
        goToStep(activeStepIndex - 1);
        lastWheelTime.current = now;
      }
    }
  };

  // Touch swipe gesztusok kezelése mobilon
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;
    // Vízszintes lapozás érzékelése
    if (Math.abs(deltaX) > 42 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      if (deltaX < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      handleNext();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      handlePrev();
    }
  };

  return (
    <section 
      className={`interactive-stage-section is-tab-${activeTab}`} 
      ref={containerRef}
      onWheel={handleWheel}
    >
      {/* Művészi WebGL Shader háttér */}
      <ShaderBackdrop variant="mesh" />
      <div className="stage-shader-vignette" aria-hidden="true" />

      <div className="stage-container">
        {/* Fejléc: Tiszta, hiteles ProjectEdge stílus */}
        <header className="stage-head">
          <p className="micro-label">Lépésről lépésre</p>
          <h2 className="stage-main-title">
            Az első lépés ingyenes, a második felét a végén fizeti.
          </h2>
          <p className="stage-lead">
            Hat lépés az ajánlatkéréstől az átadásig. Mindegyiknél tudja, mi történik, és mennyit
            fizet. Lapozzon végig rajta.
          </p>
        </header>

        {/* Interaktív Kétoszlopos Mag: Lépéskártyák + Vizuális Színpad */}
        <div className="stage-interactive-core">
          {/* Bal oszlop: Letisztult Lépéskártyák (Asztali nézetben) */}
          <div className="stage-stepper-track">
            <div className="stage-steps-list" role="tablist">
              {currentData.map((step, idx) => {
                const isActive = idx === activeStepIndex;

                return (
                  <button
                    key={step.number}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`stage-step-card ${isActive ? "is-active" : ""}`}
                    onClick={() => goToStep(idx)}
                  >
                    <div className="stage-step-card-lead">
                      <span className="stage-step-num-pill">{step.number}</span>
                      <span className="stage-step-badge">{step.badge}</span>
                    </div>

                    <div className="stage-step-card-main">
                      <span className="stage-step-title">{step.title}</span>
                      <p className="stage-step-short">{step.shortDesc}</p>
                    </div>

                    {isActive && (
                      <div className="stage-step-active-accent" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Jobb oszlop: Vizuális Vászon érintéses húzással és stabil magassággal */}
          <div 
            className="stage-visual-canvas"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            role="region"
            aria-label="Lépés vizuális részletei"
          >
            <div className="stage-canvas-top-bar">
              <div className="stage-canvas-progress-track">
                <div 
                  className="stage-canvas-progress-fill" 
                  style={{ width: `${((activeStepIndex + 1) / currentData.length) * 100}%` }}
                />
              </div>
              <div className="stage-canvas-meta-row">
                <span>Egyszeri vásárlás</span>
                <span className="stage-swipe-hint">Ujjal húzva is lapozható</span>
                <span className="stage-canvas-counter">
                  {currentStep.number} / 0{currentData.length}
                </span>
              </div>
            </div>

            <div className="stage-canvas-content" key={`${activeTab}-${activeStepIndex}`}>
              {/* Mobilon közvetlenül a vászonban mutatjuk a címet és leírást */}
              <div className="stage-mobile-step-banner">
                <div className="stage-mobile-banner-top">
                  <span className="stage-step-num-pill">{currentStep.number}</span>
                  <h3 className="stage-mobile-step-title">{currentStep.title}</h3>
                  <span className="stage-step-badge">{currentStep.badge}</span>
                </div>
                <p className="stage-mobile-step-desc">{currentStep.shortDesc}</p>
              </div>

              {currentStep.scene}
            </div>

            <div className="stage-canvas-footer-nav">
              <button
                type="button"
                className="stage-nav-arrow-btn"
                onClick={handlePrev}
                disabled={activeStepIndex === 0}
                aria-label="Előző lépés"
              >
                <IconChevronLeft size={16} />
                <span>Előző</span>
              </button>

              <div className="stage-canvas-quick-pills" role="tablist" aria-label="Lépés választó">
                {currentData.map((s, i) => (
                  <button
                    key={s.number}
                    type="button"
                    role="tab"
                    aria-selected={i === activeStepIndex}
                    className={`stage-mini-pill ${i === activeStepIndex ? "is-active" : ""}`}
                    onClick={() => goToStep(i)}
                    aria-label={`Ugrás a(z) ${s.number}. lépésre`}
                  />
                ))}
              </div>

              <button
                type="button"
                className="stage-nav-arrow-btn is-next"
                onClick={handleNext}
                disabled={activeStepIndex === currentData.length - 1}
                aria-label="Következő lépés"
              >
                <span>Következő</span>
                <IconChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* 21st.dev stílusú Folyamatos Garancia Szalag (Smooth Marquee) a 4 statikus kártya helyett */}
        <div className="stage-guarantee-ribbon" aria-label="Szolgáltatási garanciák">
          <div className="stage-marquee-window">
            <div className="stage-marquee-track">
              {[...GUARANTEES, ...GUARANTEES].map((item, idx) => {
                const ItemIcon = item.icon;
                return (
                  <div 
                    className="stage-marquee-card" 
                    key={`${item.badge}-${idx}`}
                    aria-hidden={idx >= GUARANTEES.length ? "true" : undefined}
                  >
                    <span className="marquee-badge">{item.badge}</span>
                    <span className="marquee-icon"><ItemIcon size={14} /></span>
                    <strong className="marquee-title">{item.title}</strong>
                    <span className="marquee-sep" aria-hidden="true">·</span>
                    <span className="marquee-desc">{item.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { FormEvent, KeyboardEvent, MouseEvent as ReactMouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { trackEvent, trackLeadConversion } from "@/lib/analytics";
import { MOCKUP_DIRECT_EVENT, MOCKUP_DIRECT_REQUEST_KEY, PRICING_MODEL_EVENT, PRICING_MODEL_REQUEST_KEY } from "@/lib/pricing-model-request";
import { type BotAction, botActionById, sanitizeBotActions } from "@/lib/support-bot/actions";

type ChatMessage = {
  id: string;
  body: string;
  created_at: string;
  sender: "customer" | "admin" | "bot";
  status?: "sending" | "sent" | "error";
  /** Az AI gombjai — csak a friss válaszban jönnek, utána az `actionMap` őrzi. */
  actions?: string[];
};

/**
 * A böngészőben tárolt beszélgetés. AI-beszélgetésnél a név és az email még
 * üres — csak az átadáskor kerül bele, amikor a látogató megadja.
 */
type StoredTicket = {
  email: string;
  id: string;
  name: string;
  token: string;
};

/** `bot` = az AI-asszisztens viszi, Patrik még nem vette át. */
type TicketState = "bot" | "open" | "answered" | "closed";

const initialForm = {
  name: "",
  email: "",
  message: ""
};

const storageKey = "projectedge-support-ticket";
const positionKey = "projectedge-chat-pos";
const greetKey = "projectedge-chat-greeted";
/**
 * Az AI-válaszok gombjai üzenetenként. Nem az adatbázisban vannak (az admin
 * falán nincs rájuk szükség), hanem itt: így újratöltés és oldalváltás után
 * is a helyükön maradnak. Csak az aktuális beszélgetésé.
 */
const actionsKey = "projectedge-support-actions";
type StoredActions = { ticketId: string; map: Record<string, string[]> };

/** A tárolt gombok, csak ismert azonosítókkal. Szerveren és hibánál `null`. */
function readStoredActions(): StoredActions | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = JSON.parse(window.localStorage.getItem(actionsKey) || "null") as StoredActions | null;
    if (!stored || typeof stored.ticketId !== "string" || typeof stored.map !== "object" || !stored.map) return null;
    const map: Record<string, string[]> = {};
    for (const [id, ids] of Object.entries(stored.map)) {
      const clean = sanitizeBotActions(ids);
      if (clean.length) map[id] = clean;
    }
    return { ticketId: stored.ticketId, map };
  } catch {
    return null;
  }
}
const reviewMessage = "Szeretnék egy rövid weboldal-áttekintést kérni. A weboldalam címe: ";

/** Az AI-nak szánt üzenet felső határa — a szerver is ennyit enged. */
const BOT_MESSAGE_LIMIT = 2000;

/** Egykoppintásos kezdőkérdések az üres AI-chatben. */
const STARTER_QUESTIONS = [
  "Mennyibe kerül egy weboldal?",
  "Milyen munkái vannak?",
  "Mennyi idő alatt készül el?",
  "Hogyan kell fizetni?"
];

/** Ennyi ideig marad a telefonos „Folytatjuk?" buborék, ha nem nyúlnak hozzá. */
const PEEK_MS = 14_000;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Odagörget egy elemhez úgy, hogy a rögzített fejléc ne takarja ki. A CSS-ben
 * megadott `scroll-margin-top` (pl. `#arak`) is számít, ha az a nagyobb.
 */
function scrollToElement(element: HTMLElement) {
  const margin = Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
  const nav = document.querySelector<HTMLElement>(".nav-shell");
  const navBottom = nav ? Math.max(0, nav.getBoundingClientRect().bottom) : 0;
  const offset = Math.max(margin, navBottom + 16);
  window.scrollTo({
    top: Math.max(0, element.getBoundingClientRect().top + window.scrollY - offset),
    behavior: prefersReducedMotion() ? "auto" : "smooth"
  });
}

/** Egy rövid fénygyűrű a célon, hogy a szem megtalálja, mire mutatott a gomb. */
function spotlight(element: HTMLElement) {
  element.classList.remove("bot-spotlight");
  // Újraindítja az animációt, ha ugyanarra a gombra kétszer kattintanak.
  void element.offsetWidth;
  element.classList.add("bot-spotlight");
  window.setTimeout(() => element.classList.remove("bot-spotlight"), 2_600);
}

/**
 * A horgony felfedése: az árazó a kért nézetre áll, a telefonon összecsukott
 * blokk (`MobileFold`) kinyílik, aztán görgetés és kiemelés.
 *
 * A `MobileFold` a `hashchange` eseményre nyílik ki — ezért kerül a horgony
 * a címsorba (`replaceState`: nem ugrik, nem kerül új bejegyzés az előzménybe),
 * és ezért küldünk utána egy `hashchange`-et kézzel.
 */
function revealAnchor(anchor: string, pricingModel?: BotAction["pricingModel"]) {
  if (pricingModel) window.dispatchEvent(new CustomEvent(PRICING_MODEL_EVENT, { detail: { model: pricingModel } }));
  const oldURL = window.location.href;
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#${anchor}`);
  window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL, newURL: window.location.href }));

  // Két képkocka: React addig kirajzolja a kinyitott blokkot és az átállt árazót.
  window.requestAnimationFrame(() =>
    window.requestAnimationFrame(() => {
      const element = document.getElementById(anchor);
      if (!element) return;
      scrollToElement(element);
      const panel = anchor === "arak" && pricingModel ? document.getElementById(`pricing-panel-${pricingModel}`) : null;
      spotlight(panel ?? element);
    })
  );
}

/**
 * A bot válaszában a `projectedge.hu/…` hivatkozások kattinthatók. CSAK a
 * saját domain lesz link, relatív útvonalként: a modell szövegéből így sem
 * külső cím, sem `javascript:` nem kerülhet egy `href`-be.
 */
function renderBotText(text: string) {
  const parts = text.split(/((?:https?:\/\/)?(?:www\.)?projectedge\.hu(?:\/[a-z0-9\-/]*)?)/gi);
  return parts.map((part, index) => {
    const match = part.match(/^(?:https?:\/\/)?(?:www\.)?projectedge\.hu(\/[a-z0-9\-/]*)?$/i);
    if (!match) return part;
    const path = (match[1] ?? "/").replace(/\/+$/, "") || "/";
    return (
      <a href={path} key={index}>
        {part.replace(/^https?:\/\//i, "")}
      </a>
    );
  });
}

function formatTime(isoString: string) {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function SendIcon() {
  return (
    <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.4" viewBox="0 0 24 24">
      <path d="M22 2L11 13" />
      <path d="M22 2L15 22L11 13L2 9L22 2Z" />
    </svg>
  );
}

function TypingBubble() {
  return (
    <div aria-label="Az asszisztens válaszol" className="chat-typing-bubble" role="status">
      <span className="chat-typing-dot" />
      <span className="chat-typing-dot" />
      <span className="chat-typing-dot" />
    </div>
  );
}

/**
 * Megvárja, amíg a horgony megjelenik (legfeljebb 4 mp), aztán felfedi.
 * Kell másik oldalra érkezéskor, és akkor is, ha a cél az árazó MÁSIK
 * nézetében van (a vételi opció csak a havidíjas nézetben létezik): ilyenkor
 * előbb átáll az árazó, és a cél csak utána kerül a DOM-ba.
 * A visszaadott függvény leállítja a várakozást.
 */
function waitForAnchor(anchor: string, pricingModel?: BotAction["pricingModel"]) {
  let tries = 0;
  const timer = window.setInterval(() => {
    tries += 1;
    if (document.getElementById(anchor)) {
      window.clearInterval(timer);
      revealAnchor(anchor, pricingModel);
    } else if (tries > 40) {
      window.clearInterval(timer);
    }
  }, 100);
  return () => window.clearInterval(timer);
}

function ArrowIcon({ external }: { external: boolean }) {
  return (
    <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 16 16">
      {external ? <path d="M5.5 10.5L10.5 5.5M6 5.5h4.5V10" /> : <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />}
    </svg>
  );
}

/**
 * Az AI-válasz gombjai. Valódi linkek (`<a href>`): középső kattintással,
 * Ctrl/Cmd-kattintással új lapon is megnyithatók, és a képernyőolvasó is
 * linknek mondja. A sima kattintást a widget kezeli (görgetés, kiemelés).
 */
function ActionRow({
  ids,
  onAction
}: {
  ids: string[];
  onAction: (event: ReactMouseEvent<HTMLAnchorElement>, action: BotAction) => void;
}) {
  const actions = ids.map(botActionById).filter((action): action is BotAction => Boolean(action));
  if (actions.length === 0) return null;
  return (
    <div className="chat-actions">
      {actions.map((action) => (
        <a
          className="chat-action"
          href={action.href}
          key={action.id}
          onClick={(event) => onAction(event, action)}
          {...(action.newTab ? { rel: "noopener", target: "_blank" } : {})}
        >
          <span>{action.label}</span>
          <ArrowIcon external={Boolean(action.newTab)} />
          {action.newTab ? <span className="sr-only"> (új lapon nyílik)</span> : null}
        </a>
      ))}
    </div>
  );
}

/** Egy buborék a falon. A bot üzenete az admin oldalán ül, „AI" jelöléssel. */
function MessageBubble({
  message,
  actions,
  onAction
}: {
  message: ChatMessage;
  actions?: string[];
  onAction: (event: ReactMouseEvent<HTMLAnchorElement>, action: BotAction) => void;
}) {
  const side = message.sender === "customer" ? "customer" : "admin";
  const bubble = (
    <div
      className={`chat-bubble ${side} ${message.sender === "bot" ? "bot" : ""} ${message.status === "sending" ? "sending" : ""}`}
    >
      <p>{message.sender === "bot" ? renderBotText(message.body) : message.body}</p>
      <div className="chat-bubble-time">
        {message.sender === "bot" ? <span className="chat-bot-tag">AI</span> : null}
        {message.sender === "admin" ? <span className="chat-bot-tag human">Patrik</span> : null}
        {formatTime(message.created_at)}
        {message.sender === "customer" && (
          <span>{message.status === "sending" ? " • küldés…" : message.status === "error" ? " • ⚠️ hiba" : " • ✓"}</span>
        )}
      </div>
    </div>
  );
  if (message.sender !== "bot" || !actions?.length) return bubble;
  return (
    <>
      {bubble}
      <ActionRow ids={actions} onAction={onAction} />
    </>
  );
}

export function SupportWidget() {
  const pathname = usePathname();
  const router = useRouter();
  const messagesRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const formStartedAt = useRef(0);

  const [open, setOpen] = useState(false);
  const [entryIntent, setEntryIntent] = useState<"contact" | "review">("contact");
  /**
   * Honnan indult a beszélgetés — a ticket `source` mezőjébe megy, és az
   * adminban ez különbözteti meg a főoldali gyors sávból érkező érdeklődőt a
   * lebegő chatből érkezőtől. A szerver úgyis szűri az értéket, ez itt csak
   * annyit tud, amennyit a megnyitó esemény mondott.
   */
  const [source, setSource] = useState("projectedge.hu");
  const [form, setForm] = useState(initialForm);
  const [reply, setReply] = useState("");
  const [rating, setRating] = useState(0);
  const [ratingComment, setRatingComment] = useState("");
  const [ticket, setTicket] = useState<StoredTicket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [ticketStatus, setTicketStatus] = useState<TicketState>("open");
  const [hasRated, setHasRated] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [notice, setNotice] = useState("");
  const [website, setWebsite] = useState("");

  /** A köszöntő buborék: munkamenetenként egyszer, késleltetve. */
  const [greeting, setGreeting] = useState(false);
  /** Telefonon a gomb lecsukja a chatet; ez a buborék hív vissza bele. */
  const [peek, setPeek] = useState(false);
  const [storedActions, setStoredActions] = useState<StoredActions | null>(readStoredActions);
  /** Másik oldalra navigáláskor ide kerül, hová kell görgetni megérkezés után. */
  const pendingAnchorRef = useRef<{ anchor: string; pricingModel?: BotAction["pricingModel"] } | null>(null);
  /**
   * Az első üzenet két lépésben megy el.
   *
   * Korábban a chat megnyitásakor egy háromsoros űrlap fogadta a látogatót
   * (Neved / Email címed / üzenet), és ez KAPCSOLATI ŰRLAPNAK látszott — mintha
   * ide beírna valamit, aztán majd valaki emailben keresi. Pedig ez egy
   * beszélgetés. Innentől a chat felülete fogad: egy üzenet a stúdiótól és egy
   * beíró mező. A nevet és az emailt csak akkor kérjük, amikor a látogató már
   * megírta, amit akart — ott már van miért megadnia.
   */
  const [draftStage, setDraftStage] = useState<"compose" | "identify">("compose");
  /**
   * Ki válaszol egy ÚJ beszélgetésben: az AI-asszisztens, vagy egyből Patrik.
   *
   * Alapból az AI: regisztráció és email nélkül, azonnal válaszol. Egyből
   * Patrikhoz megy a weboldal-áttekintés kérése és a főoldali gyors sáv (ott a
   * látogató már kész üzenettel érkezik, és Patriktól vár választ), meg az,
   * aki a „Patriknak írnék" gombot választja.
   */
  const [chatMode, setChatMode] = useState<"bot" | "human">("bot");
  /** Az AI éppen válaszol — gépelésjelző, és addig nem küldhető újabb üzenet. */
  const [botThinking, setBotThinking] = useState(false);
  /**
   * Az átadás űrlapja (név + email) látszik-e. Akkor nyílik ki, ha az AI
   * átadást javasolt, vagy a látogató maga kérte Patrikot.
   */
  const [handoffOpen, setHandoffOpen] = useState(false);
  const [handoffInitiator, setHandoffInitiator] = useState<"bot" | "visitor">("bot");
  /** Az átadás megtörtént ebben a munkamenetben — egy rövid visszaigazoló sor. */
  const [handoffDone, setHandoffDone] = useState(false);
  /** Amíg egy AI-kérés fut, a háttérfrissítés nem írhatja felül az üzenetfalat. */
  const botBusyRef = useRef(false);

  // Draggable Chat Head State
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  // Az `active` szándékosan ref és nem state: a pointerdown → pointerup páros
  // egy gyors koppintásnál ugyanabba a React batch-be esik, így a state még a
  // régi értékén állna, és a megnyitás elmaradna.
  // A `drag` hamis érintésnél: telefonon a buborék nem húzható (a
  // hüvelykujj görgetés közben folyton elmozdította), ott csak koppintani lehet.
  const dragStartRef = useRef<{
    startX: number;
    startY: number;
    posX: number;
    posY: number;
    moved: boolean;
    active: boolean;
    drag: boolean;
  }>({
    startX: 0,
    startY: 0,
    posX: 0,
    posY: 0,
    moved: false,
    active: false,
    drag: false
  });

  // Mobile Bottom-Sheet Pull-Down to Close
  const sheetTouchStartRef = useRef<number>(0);

  // Load stored ticket & position
  useEffect(() => {
    formStartedAt.current = Date.now();
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      try {
        setTicket(JSON.parse(stored));
      } catch {
        window.localStorage.removeItem(storageKey);
      }
    }

    try {
      // Érintőképernyőn nincs húzás, tehát egy korábban elmentett pozíció sem
      // érvényes: a buborék mindig a helyén, a sarokban van.
      if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) {
        window.sessionStorage.removeItem(positionKey);
        return;
      }
      const storedPos = window.sessionStorage.getItem(positionKey);
      if (storedPos) {
        const parsed = JSON.parse(storedPos);
        if (typeof parsed.x === "number" && typeof parsed.y === "number") {
          setPos(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  /* ── A köszöntés ───────────────────────────────────────────────────
        Egy kis buborék a chat gomb fölött: „itt vagyok, írj nyugodtan".

        Szándékosan visszafogott: munkamenetenként EGYSZER jelenik meg, 9
        másodperc után (a főoldalon átlagosan 32 másodpercet töltenek, tehát
        ennyi idő alatt már látszik, de nem ugrik az arcába), és magától
        elmegy 13 másodperc múlva. Aki már írt egy ticketet, annak nem jön
        elő — ő nem új látogató, akit meg kell szólítani. ── */
  useEffect(() => {
    if (open || ticket) return;
    let shown = false;
    try {
      shown = window.sessionStorage.getItem(greetKey) === "1";
    } catch {
      /* Privát módban a sessionStorage tiltott lehet — akkor inkább nem
         köszönünk, mint hogy minden oldalváltásnál újra felugorjon. */
      return;
    }
    if (shown) return;

    const timers: number[] = [];
    /* A buborék ne takarja ki a látványterv-kérő levelet: amíg a látogató
       azt tölti ki (a lap a képernyőn van), a köszöntés vár. Telefonon
       pont a küldőgombra csúszott rá. */
    const formInView = () => {
      const sheet = document.querySelector(".letter-sheet");
      if (!sheet) return false;
      const rect = sheet.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    };
    const greet = () => {
      if (formInView()) {
        timers.push(window.setTimeout(greet, 4_000));
        return;
      }
      try {
        window.sessionStorage.setItem(greetKey, "1");
      } catch {
        /* nem baj */
      }
      setGreeting(true);
      timers.push(window.setTimeout(() => setGreeting(false), 13_000));
    };
    timers.push(window.setTimeout(greet, 9_000));
    /* Ha már látszik, és a látogató a levélhez görget, a buborék elmegy. */
    const onScroll = () => {
      if (formInView()) setGreeting(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener("scroll", onScroll);
    };
  }, [open, ticket]);

  const loadMessages = useCallback(async (currentTicket: StoredTicket, silent = false) => {
    if (!silent) setStatus("loading");

    try {
      const response = await fetch(`/api/tickets/${currentTicket.id}`, {
        headers: { "X-Visitor-Token": currentTicket.token }
      });

      if (!response.ok) {
        if (!silent) {
          setStatus("error");
          setNotice("Nem sikerült betölteni a beszélgetést.");
        }
        return;
      }

      const data = await response.json();
      // Futó AI-kérés közben a szerver már látja a látogató üzenetét, a kliens
      // viszont még az optimista másolatát mutatja — egy frissítés most
      // duplán rajzolná ki. A válasz megérkezése úgyis felülírja a falat.
      if (botBusyRef.current) return;
      setMessages((current) => {
        // Keep any pending optimistic messages that haven't synced yet
        const serverMessages: ChatMessage[] = (data.messages ?? []).map((m: ChatMessage) => ({
          ...m,
          status: "sent" as const
        }));
        const pendingOptimistic = current.filter((m) => m.status === "sending");
        const existingIds = new Set(serverMessages.map((m) => m.id));
        const filteredPending = pendingOptimistic.filter((m) => !existingIds.has(m.id));
        return [...serverMessages, ...filteredPending];
      });

      setTicketStatus(data.ticket?.status ?? "open");
      setHasRated(Boolean(data.ticket?.rating || data.ticket?.ratingComment));
      if (!silent) setStatus("idle");
    } catch {
      if (!silent) {
        setStatus("error");
        setNotice("Hálózati hiba történt a beszélgetés betöltésekor.");
      }
    }
  }, []);

  // Poll when open
  useEffect(() => {
    if (!ticket || !open) {
      return;
    }

    loadMessages(ticket, true);
    const interval = window.setInterval(() => loadMessages(ticket, true), 12000);
    return () => window.clearInterval(interval);
  }, [ticket, open, loadMessages]);



  // Smooth Auto-scroll to bottom on message list change
  useEffect(() => {
    if (!open || !messagesRef.current) return;
    const el = messagesRef.current;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth"
    });
    // A `draftStage` is szerepel: az első üzenet elküldésekor két új buborék
    // kerül a falra, és azoknak látszaniuk kell görgetés nélkül. Ugyanígy a
    // gépelésjelző és az átadás utáni visszaigazoló sor.
  }, [messages, open, draftStage, botThinking, handoffDone]);

  // Auto-resize reply textarea
  const handleReplyInput = (value: string) => {
    setReply(value);
    if (replyTextareaRef.current) {
      replyTextareaRef.current.style.height = "auto";
      replyTextareaRef.current.style.height = `${Math.min(replyTextareaRef.current.scrollHeight, 120)}px`;
    }
  };

  // Keyboard accessibility
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("input:not(.honeypot), textarea, button")?.focus();
    });

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  // Open from custom CTA buttons on landing
  useEffect(() => {
    function openFromCallToAction(event: Event) {
      const detail = (event as CustomEvent<{ intent?: "contact" | "review"; message?: string; source?: string }>).detail;
      const nextIntent = detail?.intent === "review" ? "review" : "contact";
      /* A gyors sávból KÉSZ üzenettel érkezünk: a látogató már leírta, mit
         akar, ezért az írómezőt átugorjuk, és rögtön a „hogy szólíthatlak"
         képernyő jön. Enélkül újra kellene gépelnie ugyanazt. */
      const handedMessage = typeof detail?.message === "string" ? detail.message.trim().slice(0, 5000) : "";
      setEntryIntent(nextIntent);
      setChatMode(nextIntent === "review" || handedMessage ? "human" : "bot");
      setSource(detail?.source === "gyorssav" ? "gyorssav" : "projectedge.hu");
      setOpen(true);
      formStartedAt.current = Date.now();
      trackEvent("support_opened", { intent: nextIntent, source: detail?.source === "gyorssav" ? "quick_lane" : "cta" });
      if (!ticket) {
        setForm((current) => ({
          ...current,
          message:
            handedMessage ||
            (nextIntent === "review"
              ? current.message || reviewMessage
              : current.message === reviewMessage
                ? ""
                : current.message)
        }));
        setDraftStage(handedMessage ? "identify" : "compose");
      }
    }

    window.addEventListener("projectedge:open-support", openFromCallToAction);
    return () => window.removeEventListener("projectedge:open-support", openFromCallToAction);
  }, [ticket]);

  /**
   * Érkezés a beszélgetés-folytató magic linkről (`/beszelgetes/…` → `/?chat=open`).
   * A ticket ekkorra már a localStorage-ban van, csak ki kell nyitni a panelt.
   * A paramétert egyből eltávolítjuk, hogy egy frissítés ne nyissa meg újra.
   */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("chat") !== "open") return;
    setOpen(true);
    formStartedAt.current = Date.now();
    trackEvent("support_opened", { intent: "contact", source: "magic_link" });
    params.delete("chat");
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, []);

  /* Megérkezés egy másik oldalra, ahová a gomb vitt: megvárjuk, amíg a cél
     felépül, aztán odagörgetünk. */
  useEffect(() => {
    const pending = pendingAnchorRef.current;
    if (!pending) return;
    pendingAnchorRef.current = null;
    return waitForAnchor(pending.anchor, pending.pricingModel);
  }, [pathname]);

  useEffect(() => {
    if (!peek || open) return;
    const timer = window.setTimeout(() => setPeek(false), PEEK_MS);
    return () => window.clearTimeout(timer);
  }, [peek, open]);

  if (pathname.startsWith("/admin") || pathname.startsWith("/ugyfelkapu")) {
    return null;
  }

  // --- DRAG & DROP LOGIC ---
  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (open) return; // Don't drag while chat is actively open
    const target = e.currentTarget;
    const drag = e.pointerType !== "touch";
    if (drag) target.setPointerCapture(e.pointerId);

    const rect = target.getBoundingClientRect();
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      posX: rect.left,
      posY: rect.top,
      moved: false,
      active: true,
      drag
    };
    if (drag) setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current.active) return;
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;

    if (Math.hypot(dx, dy) > (dragStartRef.current.drag ? 5 : 10)) {
      dragStartRef.current.moved = true;
    }
    // érintésnél a mozdulat csak azt dönti el, hogy koppintás volt-e
    if (!dragStartRef.current.drag) return;

    const nextX = Math.max(12, Math.min(window.innerWidth - 120, dragStartRef.current.posX + dx));
    const nextY = Math.max(12, Math.min(window.innerHeight - 70, dragStartRef.current.posY + dy));
    setPos({ x: nextX, y: nextY });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current.active) return;
    dragStartRef.current.active = false;
    setIsDragging(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (!dragStartRef.current.moved) {
      // Count as a pure click!
      toggleOpen();
      return;
    }
    if (!dragStartRef.current.drag) return;

    // Magnetic Snap to nearest screen edge (left or right)
    const currentX = pos?.x ?? dragStartRef.current.posX;
    const currentY = pos?.y ?? dragStartRef.current.posY;
    const snapToRight = currentX > window.innerWidth / 2;
    const finalX = snapToRight ? window.innerWidth - 110 : 20;
    const finalY = Math.max(20, Math.min(window.innerHeight - 80, currentY));

    const finalPos = { x: finalX, y: finalY };
    setPos(finalPos);

    try {
      window.sessionStorage.setItem(positionKey, JSON.stringify(finalPos));
    } catch {
      // Ignore
    }
  }

  /* A böngésző `pointercancel`-t küld, amikor egy a buborékon kezdett
     érintésből görgetés lesz. Ez nem koppintás: nem nyithat meg semmit. */
  function handlePointerCancel(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragStartRef.current.active) return;
    if (dragStartRef.current.drag) {
      dragStartRef.current.moved = true;
      handlePointerUp(e);
      return;
    }
    dragStartRef.current.active = false;
  }

  function toggleOpen() {
    /* A köszöntésnek nincs több dolga, ha egyszer megnyílt a chat. */
    setGreeting(false);
    setPeek(false);
    if (!open) {
      formStartedAt.current = Date.now();
      trackEvent("support_opened", { intent: "contact", source: "floating_button" });
      setEntryIntent("contact");
      if (!ticket) setChatMode("bot");
      if (!ticket) {
        setForm((current) => ({
          ...current,
          message: current.message === reviewMessage ? "" : current.message
        }));
      }
    }
    setOpen((c) => !c);
  }

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  // --- OPTIMISTIC START CONVERSATION ---
  async function startConversation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setNotice("");

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source, website, startedAt: formStartedAt.current })
      });

      if (!response.ok) {
        setStatus("error");
        setNotice("Nem sikerült elküldeni. Kérem, ellenőrizze az e-mail-címet, vagy próbálja újra.");
        return;
      }

      const data = await response.json();
      const nextTicket: StoredTicket = {
        email: data.ticket.email,
        id: data.ticket.id,
        name: data.ticket.name,
        token: data.ticket.visitorToken
      };

      window.localStorage.setItem(storageKey, JSON.stringify(nextTicket));
      setTicket(nextTicket);
      setMessages((data.messages ?? []).map((m: ChatMessage) => ({ ...m, status: "sent" })));
      setTicketStatus(data.ticket.status ?? "open");
      setHasRated(false);
      setForm(initialForm);
      setDraftStage("compose");
      setSource("projectedge.hu");
      setWebsite("");
      formStartedAt.current = Date.now();
      setStatus("idle");
      trackEvent("support_message_sent", { intent: entryIntent, first_message: true });
      /* Ez a legalacsonyabb küszöbű VALÓDI megkeresés az oldalon: van üzenet,
         név és email, és keletkezett ticket. A konverzió szándékosan ITT sül
         el, nem a gyors sáv küldésénél (`BriefQuickLane`): az csak előtölti a
         chatet, a látogató a „hogy szólíthatlak" képernyőn még elpártolhat.
         Így egy megkeresés egyszer számít, és csak akkor, ha tényleg megvan. */
      trackLeadConversion("chat");
    } catch {
      setStatus("error");
      setNotice("Hálózati hiba. Kérem, próbálja újra.");
    }
  }

  // --- OPTIMISTIC INSTANT REPLY ---
  async function sendReply(event?: FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();
    const messageText = reply.trim();
    if (!messageText) return;
    if (!ticket) {
      // Új AI-beszélgetés: az első kérdés hozza létre a ticketet.
      if (chatMode !== "bot" || botBusyRef.current) return;
      setReply("");
      resetReplyHeight();
      void askBot(messageText);
      return;
    }
    if (ticketStatus === "closed") return;
    if (ticketStatus === "bot") {
      if (botBusyRef.current) return;
      setReply("");
      resetReplyHeight();
      void askBot(messageText);
      return;
    }
    setReply("");
    resetReplyHeight();
    await postHumanMessage(messageText);
  }

  function resetReplyHeight() {
    if (replyTextareaRef.current) {
      replyTextareaRef.current.style.height = "auto";
    }
  }

  /** Üzenet Patriknak — a rendes, emberi beszélgetés útja. */
  async function postHumanMessage(messageText: string) {
    if (!ticket) return;
    const optimisticId = `optimistic-${Date.now()}`;
    const optimisticMsg: ChatMessage = {
      id: optimisticId,
      body: messageText,
      created_at: new Date().toISOString(),
      sender: "customer",
      status: "sending"
    };

    // Instant UI update (0ms lag)
    setMessages((current) => [...current, optimisticMsg]);

    try {
      const response = await fetch(`/api/tickets/${ticket.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Visitor-Token": ticket.token },
        body: JSON.stringify({ body: messageText })
      });

      if (!response.ok) {
        setMessages((current) =>
          current.map((m) => (m.id === optimisticId ? { ...m, status: "error" } : m))
        );
        setNotice("Nem sikerült elküldeni az üzenetet.");
        return;
      }

      const data = await response.json();
      setMessages((current) =>
        current.map((m) => (m.id === optimisticId ? { ...data.message, status: "sent" } : m))
      );
      setNotice("");
    } catch {
      setMessages((current) =>
        current.map((m) => (m.id === optimisticId ? { ...m, status: "error" } : m))
      );
      setNotice("Hálózati hiba küldéskor.");
    }
  }

  /**
   * Kérdés az AI-asszisztensnek. Az első kérdés hozza létre a beszélgetést —
   * név és email nélkül —, a többi ugyanabba megy.
   */
  async function askBot(text: string) {
    const messageText = text.trim().slice(0, BOT_MESSAGE_LIMIT);
    if (!messageText || botBusyRef.current) return;

    const optimisticId = `optimistic-${Date.now()}`;
    setMessages((current) => [
      ...current,
      { id: optimisticId, body: messageText, created_at: new Date().toISOString(), sender: "customer", status: "sending" }
    ]);
    setNotice("");
    botBusyRef.current = true;
    setBotThinking(true);

    try {
      /* A szerver az 1,5 másodpercen belül érkező első üzenetet botnak nézi.
         Egy kezdőkérdésre viszont egy ember is rákoppinthat ennyi idő alatt —
         ő ne kapjon hibát, csak egy pillanattal tovább lássa a gépelésjelzőt. */
      const earlyBy = ticket ? 0 : 1_600 - (Date.now() - formStartedAt.current);
      if (earlyBy > 0) await new Promise((resolve) => window.setTimeout(resolve, earlyBy));

      const response = await fetch("/api/support-bot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(ticket ? { "X-Visitor-Token": ticket.token } : {})
        },
        body: JSON.stringify(
          ticket
            ? { ticketId: ticket.id, message: messageText }
            : { message: messageText, source, website, startedAt: formStartedAt.current }
        )
      });

      if (response.status === 409 && ticket) {
        /* Patrik közben átvette a beszélgetést (vagy lezárta). Az üzenet nem
           veszhet el: a rendes úton megy tovább hozzá. */
        const data = await response.json().catch(() => ({}));
        botBusyRef.current = false;
        setMessages((current) => current.filter((m) => m.id !== optimisticId));
        setTicketStatus(data.status === "closed" ? "closed" : "answered");
        if (data.status !== "closed") await postHumanMessage(messageText);
        return;
      }

      if (response.status === 404 && ticket) {
        /* A tárolt beszélgetés már nem létezik (törölték, vagy lejárt a
           token). Beragadás helyett tiszta lappal indulunk. */
        botBusyRef.current = false;
        resetConversation();
        setReply(messageText);
        setNotice("A korábbi beszélgetés már nem elérhető. Kérem, küldje el újra a kérdését.");
        return;
      }

      if (!response.ok) {
        setMessages((current) => current.map((m) => (m.id === optimisticId ? { ...m, status: "error" } : m)));
        setNotice(
          response.status === 429
            ? "Most túl sok üzenet érkezett. Várjon egy kicsit, vagy írjon Patriknak."
            : "Nem sikerült elküldeni. Kérem, próbálja újra."
        );
        return;
      }

      const data = await response.json();
      if (!ticket && data.ticket) {
        const nextTicket: StoredTicket = { email: "", id: data.ticket.id, name: "", token: data.ticket.visitorToken };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(nextTicket));
        } catch {
          /* Privát módban sem baj: ebben a fülben a beszélgetés így is megy. */
        }
        setTicket(nextTicket);
        setTicketStatus("bot");
        setHasRated(false);
        trackEvent("support_bot_started", { source });
      }
      const incoming: ChatMessage[] = data.messages ?? [];
      setMessages((current) => [
        ...current.filter((m) => m.id !== optimisticId),
        ...incoming.map((m) => ({ ...m, status: "sent" as const }))
      ]);
      const ticketIdForActions = ticket?.id ?? data.ticket?.id;
      const withActions = incoming.filter((m) => m.sender === "bot" && sanitizeBotActions(m.actions).length);
      if (ticketIdForActions && withActions.length) {
        setStoredActions((current) => {
          const map = { ...(current && current.ticketId === ticketIdForActions ? current.map : {}) };
          for (const m of withActions) map[m.id] = sanitizeBotActions(m.actions);
          const next: StoredActions = { ticketId: ticketIdForActions, map };
          try {
            window.localStorage.setItem(actionsKey, JSON.stringify(next));
          } catch {
            /* privát mód: ebben a fülben így is látszanak */
          }
          return next;
        });
      }
      trackEvent("support_bot_message", { handoff: Boolean(data.handoff), actions: withActions.length > 0 });
      if (data.handoff) {
        setHandoffInitiator("bot");
        setHandoffOpen(true);
      }
    } catch {
      setMessages((current) => current.map((m) => (m.id === optimisticId ? { ...m, status: "error" } : m)));
      setNotice("Hálózati hiba. Kérem, próbálja újra.");
    } finally {
      botBusyRef.current = false;
      setBotThinking(false);
    }
  }

  /** A látogató maga kéri Patrikot. */
  function requestHuman() {
    if (ticket && ticketStatus === "bot") {
      setHandoffInitiator("visitor");
      setHandoffOpen(true);
      setNotice("");
      trackEvent("support_handoff_requested", { initiator: "visitor" });
      return;
    }
    /* Még nincs beszélgetés: a megkezdett szöveg átkerül a Patriknak szóló
       üzenetbe, és a megszokott „üzenet → név és email" út indul. */
    setChatMode("human");
    setForm((current) => ({ ...current, message: reply || current.message }));
    setReply("");
    setDraftStage("compose");
    trackEvent("support_handoff_requested", { initiator: "visitor", before_first_message: true });
  }

  /** Név és email az átadáshoz — innentől Patrik viszi a beszélgetést. */
  async function submitHandoff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticket) return;
    setStatus("loading");
    setNotice("");

    try {
      const response = await fetch(`/api/tickets/${ticket.id}/handoff`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Visitor-Token": ticket.token },
        body: JSON.stringify({ name: form.name, email: form.email, initiator: handoffInitiator })
      });

      if (!response.ok) {
        setStatus("error");
        setNotice("Nem sikerült továbbítani. Kérem, ellenőrizze az e-mail-címet, vagy próbálja újra.");
        return;
      }

      const data = await response.json();
      const nextTicket: StoredTicket = {
        ...ticket,
        email: data.ticket?.email ?? form.email,
        name: data.ticket?.name ?? form.name
      };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(nextTicket));
      } catch {
        /* nem baj */
      }
      setTicket(nextTicket);
      setTicketStatus(data.ticket?.status ?? "open");
      setHandoffOpen(false);
      setHandoffDone(true);
      setForm(initialForm);
      setStatus("idle");
      trackEvent("support_handoff", { initiator: handoffInitiator });
      /* Az AI-beszélgetés itt lesz valódi megkeresés: van név, email, és a
         látogató Patriktól vár választ. A kézi chat a ticket létrehozásakor
         jelzi ugyanezt — egy beszélgetés így is csak egyszer számít. */
      trackLeadConversion("chat");
    } catch {
      setStatus("error");
      setNotice("Hálózati hiba. Kérem, próbálja újra.");
    }
  }

  function handleComposerKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendReply();
    }
  }

  /** Az első üzenet megírva — jöhet a név és az email. */
  function goToIdentify(event?: FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();
    if (!form.message.trim()) return;
    setNotice("");
    setDraftStage("identify");
  }

  function handleDraftKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      goToIdentify();
    }
  }

  async function submitRating(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ticket || !rating) {
      setNotice("Kérem, válasszon egy értékelést 1 és 5 között.");
      setStatus("error");
      return;
    }

    setStatus("loading");
    try {
      const response = await fetch(`/api/tickets/${ticket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "X-Visitor-Token": ticket.token },
        body: JSON.stringify({ rating, ratingComment })
      });

      if (!response.ok) {
        setStatus("error");
        setNotice("Nem sikerült menteni az értékelést.");
        return;
      }

      setHasRated(true);
      setStatus("success");
      setNotice("Köszönöm az értékelést!");
    } catch {
      setStatus("error");
      setNotice("Hiba történt az értékelés mentésekor.");
    }
  }

  /**
   * Egy AI-gomb. Új lapos cél (demó, élő ügyféloldal) a böngészőre marad;
   * a többi helyben görget, vagy átvisz a másik oldalra és ott görget.
   * Telefonon a chatlap eltakarná a célt, ezért lecsukódik, és egy kis
   * buborék hív vissza a beszélgetéshez. Asztalon a chat nyitva marad.
   */
  function runBotAction(event: ReactMouseEvent<HTMLAnchorElement>, action: BotAction) {
    trackEvent("support_bot_action", { action: action.id });
    if (action.newTab) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();

    if (action.pricingModel) {
      try {
        window.sessionStorage.setItem(PRICING_MODEL_REQUEST_KEY, action.pricingModel);
      } catch {
        /* helyben az esemény is elég */
      }
    }
    if (action.mockupDirect) {
      try {
        window.sessionStorage.setItem(MOCKUP_DIRECT_REQUEST_KEY, "1");
      } catch {
        /* helyben az esemény is elég */
      }
      window.dispatchEvent(new CustomEvent(MOCKUP_DIRECT_EVENT));
    }
    if (window.matchMedia("(max-width: 640px)").matches) {
      setOpen(false);
      setPeek(true);
    }

    const [path] = action.href.split("#");
    if (action.anchor && document.getElementById(action.anchor)) {
      revealAnchor(action.anchor, action.pricingModel);
      return;
    }
    if (action.anchor && action.pricingModel && document.getElementById("arak")) {
      /* Az árazó itt van, csak a másik nézetében: átállítjuk, és megvárjuk,
         amíg a cél kirajzolódik. */
      window.dispatchEvent(new CustomEvent(PRICING_MODEL_EVENT, { detail: { model: action.pricingModel } }));
      waitForAnchor(action.anchor, action.pricingModel);
      return;
    }
    const hashAnchor = action.href.includes("#") ? action.href.split("#")[1] : null;
    if (path === pathname) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }
    pendingAnchorRef.current = hashAnchor ? { anchor: hashAnchor, pricingModel: action.pricingModel } : null;
    router.push(path || "/");
  }

  function resetConversation() {
    window.localStorage.removeItem(storageKey);
    try {
      window.localStorage.removeItem(actionsKey);
    } catch {
      /* nem baj */
    }
    setStoredActions(null);
    setTicket(null);
    setMessages([]);
    setTicketStatus("open");
    setRating(0);
    setRatingComment("");
    setHasRated(false);
    setNotice("");
    setStatus("idle");
    setReply("");
    setChatMode("bot");
    setHandoffOpen(false);
    setHandoffDone(false);
    formStartedAt.current = Date.now();
  }

  function closePanel() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  // Mobile sheet pull-down handlers
  function handleSheetTouchStart(e: React.TouchEvent) {
    sheetTouchStartRef.current = e.touches[0].clientY;
  }

  function handleSheetTouchMove(e: React.TouchEvent) {
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - sheetTouchStartRef.current;
    if (deltaY > 90) {
      closePanel();
    }
  }

  // Alaphelyzetben nincs inline pozíció: így a `.support-widget` CSS-e (és vele
  // a mobil `env(safe-area-inset-bottom)` szabály) tud érvényesülni. Inline
  // stílust csak akkor adunk, ha a felhasználó elhúzta a buborékot.
  const triggerStyle: React.CSSProperties = pos
    ? {
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        bottom: "auto",
        right: "auto"
      }
    : {};

  /* A gombok a beszélgetéshez tartoznak: más (régi) ticket gombjai nem jönnek elő. */
  const actionMap = ticket && storedActions?.ticketId === ticket.id ? storedActions.map : {};

  /** Az AI-asszisztens viszi-e a beszélgetést (vagy fogja, az első kérdéstől). */
  const botMode = ticket ? ticketStatus === "bot" : chatMode === "bot";

  /* Az átadás űrlapja. Változóban, nem belső komponensként: egy render
     közben definiált komponens minden gépelésnél újra felépülne, és a mező
     elveszítené a fókuszt. */
  const handoffForm = (
    <form className="chat-identify chat-handoff" onSubmit={submitHandoff}>
      <p className="chat-handoff-lead">
        {handoffInitiator === "visitor"
          ? "Patrik személyesen válaszol. Hogyan szólíthatja, és hova írjon, ha épp nincs az oldalon?"
          : "Ezt Patrik veszi át. Hogyan szólíthatja, és hova írjon, ha épp nincs az oldalon?"}
      </p>
      <div className="chat-identify-fields">
        <input
          autoComplete="name"
          autoFocus
          maxLength={120}
          onChange={(e) => updateField("name", e.target.value)}
          placeholder="Az Ön neve"
          required
          value={form.name}
        />
        <input
          autoComplete="email"
          inputMode="email"
          maxLength={160}
          onChange={(e) => updateField("email", e.target.value)}
          placeholder="Az Ön e-mail-címe"
          required
          type="email"
          value={form.email}
        />
      </div>
      <button className="button primary" disabled={status === "loading"} type="submit">
        {status === "loading" ? "Küldés…" : "Átadom Patriknak"}
      </button>
      <small>
        A teljes eddigi beszélgetést megkapja, nem kell újra leírnod.{" "}
        <button className="chat-draft-edit" onClick={() => setHandoffOpen(false)} type="button">
          Inkább kérdezek még
        </button>
      </small>
    </form>
  );

  return (
    <>
      {/* Draggable Chat Trigger Head */}
      <div
        className={`support-widget support-trigger-container ${open ? "open" : ""} ${isDragging ? "dragging" : ""}`}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={triggerStyle}
      >
        <button
          aria-controls="support-dialog"
          aria-expanded={open}
          aria-label={open ? "Chat bezárása" : "Chat megnyitása"}
          className="support-trigger"
          onKeyDown={(event) => {
            // A megnyitást a konténer pointer-eseményei intézik (a húzás miatt),
            // azok viszont billentyűzetről nem keletkeznek. Enter/Space nélkül
            // a chat billentyűzettel elérhetetlen lenne.
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              toggleOpen();
            }
          }}
          ref={triggerRef}
          type="button"
        >
          {/* Korábban csak egy zöld pont volt a narancs körben — telefonon a
              felirat el is tűnik (`font-size: 0`), tehát semmi nem jelezte,
              hogy ez egy chat. Innentől valódi ikon van benne. */}
          <svg aria-hidden="true" className="support-trigger-icon" fill="none" viewBox="0 0 24 24">
            <path
              d="M20.5 11.7c0 4-3.9 7.2-8.7 7.2-1 0-2-.14-2.9-.4L4 20l1.2-3.4c-1-1.2-1.6-2.7-1.6-4.4C3.6 7.7 7.5 4.5 12.3 4.5s8.2 3.2 8.2 7.2Z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
            <circle cx="8.9" cy="11.7" fill="currentColor" r="1.05" />
            <circle cx="12.3" cy="11.7" fill="currentColor" r="1.05" />
            <circle cx="15.7" cy="11.7" fill="currentColor" r="1.05" />
          </svg>
          <span className="support-trigger-label">Chat</span>
          <span className="support-trigger-badge" />
        </button>

        {/* A köszöntés a húzható konténeren BELÜL van, hogy elhúzott gombnál is
            vele maradjon. A rajta lévő koppintás a konténer pointer-eseményein
            keresztül megnyitja a chatet — kivéve a bezáró ×-et, ami leállítja
            az esemény terjedését, különben a bezárás is megnyitná. */}
        {greeting && !open ? (
          <div className="support-greeting" role="status">
            <p>
              <strong>Üdvözlöm, Patrik vagyok.</strong>
              Kérdése van? Az asszisztensem azonnal válaszol, és ha kell, átadja nekem.
            </p>
            <button
              aria-label="Köszöntés bezárása"
              className="support-greeting-close"
              onPointerDown={(event) => {
                event.stopPropagation();
                setGreeting(false);
              }}
              type="button"
            >
              ×
            </button>
          </div>
        ) : null}

        {/* Telefonon az AI-gomb lecsukta a chatet, hogy a cél látszódjon.
            Ugyanúgy működik, mint a köszöntés: a koppintás a konténeren
            keresztül nyitja vissza a beszélgetést. */}
        {peek && !open && !greeting ? (
          <div className="support-greeting support-peek" role="status">
            <p>
              <strong>Vissza a beszélgetéshez</strong>
            </p>
            <button
              aria-label="Buborék bezárása"
              className="support-greeting-close"
              onPointerDown={(event) => {
                event.stopPropagation();
                setPeek(false);
              }}
              type="button"
            >
              ×
            </button>
          </div>
        ) : null}
      </div>

      {/* Modern Glassmorphic / Bottom Sheet Panel */}
      {open ? (
        <div
          aria-labelledby="support-dialog-title"
          className={`support-panel ${botMode ? "bot-mode" : ""}`}
          id="support-dialog"
          ref={panelRef}
          role="dialog"
        >
          {/* Mobile Bottom-Sheet Drag Handle */}
          <div
            className="support-sheet-handle"
            onTouchMove={handleSheetTouchMove}
            onTouchStart={handleSheetTouchStart}
          />

          {/* iOS Style Header */}
          <div
            className="support-head"
            onTouchMove={handleSheetTouchMove}
            onTouchStart={handleSheetTouchStart}
          >
            <div className="support-head-info">
              <div className={`support-avatar ${botMode ? "bot" : ""}`}>
                {botMode ? "AI" : "PE"}
                <span className="support-avatar-online" />
              </div>
              <div className="support-head-titles">
                <strong id="support-dialog-title">
                  {botMode
                    ? "ProjectEdge asszisztens"
                    : ticket
                      ? ticket.name || "ProjectEdge Chat"
                      : entryIntent === "review"
                        ? "Weboldal áttekintés"
                        : "ProjectEdge Chat"}
                </strong>
                <span>
                  <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#00E676" }} />
                  {/* Az érkező üzenetről azonnal megy értesítés, ezért a valóság
                      jellemzően percekben mérhető — nem munkanapokban. */}
                  {ticketStatus === "closed"
                    ? "Beszélgetés lezárva"
                    : botMode
                      ? "AI · azonnal válaszol · Patrik is látja"
                      : "Általában pár percen belül válaszolok"}
                </span>
              </div>
            </div>
            <button
              aria-label="Chat ablak bezárása"
              className="support-head-close"
              onClick={closePanel}
              type="button"
            >
              ×
            </button>
          </div>

          {ticket ? (
            <>
              <div className="chat-meta">
                {botMode ? (
                  <button className="chat-human-link" disabled={handoffOpen} onClick={requestHuman} type="button">
                    Patrikkal beszélnék
                  </button>
                ) : (
                  <span>
                    {ticket.email ? `${ticket.email} · ` : ""}
                    {ticketStatus === "closed" ? "lezárva" : "aktív"}
                  </span>
                )}
                <button onClick={resetConversation} type="button">Új téma</button>
              </div>

              {/* Message Wall */}
              <div aria-live="polite" className="chat-messages" ref={messagesRef}>
                {messages.length === 0 ? (
                  <p className="chat-empty">Beszélgetés betöltése…</p>
                ) : (
                  messages.map((message) => <MessageBubble actions={actionMap[message.id]} key={message.id} message={message} onAction={runBotAction} />)
                )}
                {botThinking ? <TypingBubble /> : null}
                {handoffDone && !botMode ? (
                  <p className="chat-system-note">
                    Átadva Patriknak. A válaszát itt látja, és e-mailben is megkapja{ticket.email ? ` (${ticket.email})` : ""}.
                  </p>
                ) : null}
              </div>

              {botMode && handoffOpen ? (
                handoffForm
              ) : (
                <form className="chat-composer" onSubmit={sendReply}>
                  <textarea
                    disabled={ticketStatus === "closed"}
                    maxLength={botMode ? BOT_MESSAGE_LIMIT : 5000}
                    onChange={(e) => handleReplyInput(e.target.value)}
                    onKeyDown={handleComposerKeyDown}
                    placeholder={
                      ticketStatus === "closed"
                        ? "Ez a beszélgetés lezárult."
                        : botMode
                          ? "Kérdezzen bármit… (Enter a küldéshez)"
                          : "Írjon üzenetet… (Enter a küldéshez)"
                    }
                    ref={replyTextareaRef}
                    rows={1}
                    value={reply}
                  />
                  <button
                    aria-label="Üzenet küldése"
                    className="chat-send-button"
                    disabled={!reply.trim() || ticketStatus === "closed" || botThinking}
                    type="submit"
                  >
                    <SendIcon />
                  </button>
                </form>
              )}

              {/* Rating Section on Closed Ticket */}
              {ticketStatus === "closed" && (
                <form className="support-rating" onSubmit={submitRating}>
                  <strong>{hasRated ? "Köszönöm az értékelést!" : "Hogy tetszett a segítségünk?"}</strong>
                  {!hasRated && (
                    <>
                      <div aria-label="Ügyfélszolgálat értékelése" className="rating-row" role="radiogroup">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            aria-label={`${value} csillag`}
                            className={rating >= value ? "active" : ""}
                            key={value}
                            onClick={() => setRating(value)}
                            type="button"
                          >
                            ★
                          </button>
                        ))}
                      </div>
                      <textarea
                        maxLength={1000}
                        onChange={(e) => setRatingComment(e.target.value)}
                        placeholder="Röviden leírhatja a véleményét…"
                        rows={2}
                        value={ratingComment}
                      />
                      <button className="button secondary" disabled={status === "loading"} type="submit">
                        Értékelés beküldése
                      </button>
                    </>
                  )}
                </form>
              )}
            </>
          ) : botMode ? (
            /* Új beszélgetés az AI-asszisztenssel: se név, se email — a
               látogató egyből kérdezhet. Az első kérdés hozza létre a ticketet. */
            <>
              <div aria-live="polite" className="chat-messages" ref={messagesRef}>
                <div className="chat-bubble admin bot">
                  <p>
                    Üdvözlöm! A ProjectEdge AI-asszisztense vagyok. Kérdezzen bármit az árakról, a fizetésről vagy a
                    folyamatról: azonnal válaszolok, és ha kell, átadom Patriknak.
                  </p>
                  <div className="chat-bubble-time">
                    <span className="chat-bot-tag">AI</span>
                  </div>
                </div>

                {messages.length === 0 && !botThinking ? (
                  <div className="chat-starters">
                    {STARTER_QUESTIONS.map((question) => (
                      <button key={question} onClick={() => void askBot(question)} type="button">
                        {question}
                      </button>
                    ))}
                  </div>
                ) : null}

                {messages.map((message) => (
                  <MessageBubble actions={actionMap[message.id]} key={message.id} message={message} onAction={runBotAction} />
                ))}
                {botThinking ? <TypingBubble /> : null}
              </div>

              <form className="chat-composer" onSubmit={sendReply}>
                <input
                  aria-hidden="true"
                  autoComplete="off"
                  className="honeypot"
                  name="website"
                  onChange={(e) => setWebsite(e.target.value)}
                  tabIndex={-1}
                  type="text"
                  value={website}
                />
                <textarea
                  autoFocus
                  maxLength={BOT_MESSAGE_LIMIT}
                  onChange={(e) => handleReplyInput(e.target.value)}
                  onKeyDown={handleComposerKeyDown}
                  placeholder="Kérdezzen bármit… (Enter a küldéshez)"
                  ref={replyTextareaRef}
                  rows={1}
                  value={reply}
                />
                <button
                  aria-label="Üzenet küldése"
                  className="chat-send-button"
                  disabled={!reply.trim() || botThinking}
                  type="submit"
                >
                  <SendIcon />
                </button>
              </form>
              <p className="chat-bot-footnote">
                AI válaszol, Patrik is látja a beszélgetést. Kérem, érzékeny adatot ne írjon ide.{" "}
                <button onClick={requestHuman} type="button">
                  Inkább Patriknak írok
                </button>
              </p>
            </>
          ) : (
            /* Nem űrlap, hanem CHAT. Ugyanaz az üzenetfal és beíró mező, mint
               futó beszélgetésnél — csak a stúdió üzenete van benne előre.
               A háromsoros „Neved / Email címed / üzenet" űrlap kapcsolati
               űrlapnak látszott, és a látogatók emailes megkeresésre
               számítottak tőle, nem beszélgetésre. */
            <>
              <div className="chat-messages" ref={messagesRef}>
                <div className="chat-bubble admin">
                  <p>
                    {entryIntent === "review"
                      ? "Üdvözlöm! Küldje el a weboldala címét, és leírom, min változtatnék rajta."
                      : "Üdvözlöm, Patrik vagyok. Írja meg, miben segíthetek, nem kell telefonálnia."}
                  </p>
                </div>

                {draftStage === "identify" ? (
                  <>
                    <div className="chat-bubble customer">
                      <p>{form.message}</p>
                      <div className="chat-bubble-time">
                        <button className="chat-draft-edit" onClick={() => setDraftStage("compose")} type="button">
                          módosítom
                        </button>
                      </div>
                    </div>
                    <div className="chat-bubble admin">
                      <p>Megvan. Már csak azt árulja el, hogyan szólíthatom, és hova írjak, ha épp nincs az oldalon.</p>
                    </div>
                  </>
                ) : null}
              </div>

              {draftStage === "compose" ? (
                <form className="chat-composer" onSubmit={goToIdentify}>
                  <textarea
                    autoFocus
                    maxLength={5000}
                    onChange={(e) => updateField("message", e.target.value)}
                    onKeyDown={handleDraftKeyDown}
                    placeholder={
                      entryIntent === "review"
                        ? "A weboldala címe, és miben kér véleményt…"
                        : "Írjon üzenetet… (Enter a küldéshez)"
                    }
                    rows={1}
                    value={form.message}
                  />
                  <button
                    aria-label="Tovább"
                    className="chat-send-button"
                    disabled={!form.message.trim()}
                    type="submit"
                  >
                    <SendIcon />
                  </button>
                </form>
              ) : (
                <form className="chat-identify" onSubmit={startConversation}>
                  <input
                    aria-hidden="true"
                    autoComplete="off"
                    className="honeypot"
                    name="website"
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    type="text"
                    value={website}
                  />
                  <div className="chat-identify-fields">
                    <input
                      autoComplete="name"
                      autoFocus
                      maxLength={120}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="Az Ön neve"
                      required
                      value={form.name}
                    />
                    <input
                      autoComplete="email"
                      inputMode="email"
                      maxLength={160}
                      onChange={(e) => updateField("email", e.target.value)}
                      placeholder="Az Ön e-mail-címe"
                      required
                      type="email"
                      value={form.email}
                    />
                  </div>
                  <button className="button primary" disabled={status === "loading"} type="submit">
                    {status === "loading" ? "Küldés…" : "Üzenet küldése"}
                  </button>
                  <small>Az e-mail-címre csak azért van szükség, hogy a válaszom elérje, ha közben bezárta az oldalt.</small>
                </form>
              )}
              {/* Aki az AI-tól váltott át, egy koppintással visszamehet. A
                  weboldal-áttekintésnél és a gyors sávnál nincs mire visszamenni. */}
              {draftStage === "compose" && entryIntent === "contact" && source !== "gyorssav" ? (
                <p className="chat-bot-footnote">
                  <button
                    onClick={() => {
                      setChatMode("bot");
                      setReply(form.message);
                      updateField("message", "");
                    }}
                    type="button"
                  >
                    Vissza az AI-asszisztenshez
                  </button>
                </p>
              ) : null}
            </>
          )}

          {notice && <p className={`support-notice ${status}`}>{notice}</p>}
        </div>
      ) : null}
    </>
  );
}

import { NextResponse } from "next/server";
import { createServerSupabaseAdminClient } from "@/lib/supabase/server";
import { checkDurableRateLimit, rateLimitResponse, readJsonBody } from "@/lib/api-guard";
import { sendProjectEdgeEmail } from "@/lib/projectedge-email";
import { supportResumePath } from "@/lib/support-link";
import { REQUEST_BUDGET_OPTIONS, REQUEST_SIZE_OPTIONS, REQUEST_TIMING_OPTIONS, optionLabel } from "@/lib/offer";

/**
 * Ingyenes látványterv- és árajánlat-kérés a főoldalról.
 *
 * Ugyanabba a ticket-postaládába fut, mint a chat és a gyorselemzés: az
 * adminban `latvanyterv` forrással jelenik meg, a látogató pedig a
 * visszaigazoló levél gombjával ugyanabban a beszélgetésben folytathatja.
 * Szándékosan NINCS fiók és nincs több lépés: a hideg leveleknél ez az
 * ajánlat hozta a legtöbb igent, és ott is csak egy válasz kellett hozzá.
 */

type MockupPayload = {
  name?: string;
  email?: string;
  hasSite?: boolean;
  website?: string;
  business?: string;
  note?: string;
  /** Terjedelem, határidő, keret — a `lib/offer` listáiból, mind elhagyható. */
  size?: string;
  timing?: string;
  budget?: string;
  /** Aki látványterv nélkül, egyből árajánlatot kér. */
  skipMockup?: boolean;
  startedAt?: number;
  honeypot?: string;
};

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeUrl(url: string) {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

export async function POST(request: Request) {
  const rate = await checkDurableRateLimit(request, "mockup-request", 5, 10 * 60);
  if (!rate.allowed) return rateLimitResponse(rate.retryAfterSeconds);

  const parsed = await readJsonBody<MockupPayload>(request, 8_000);
  if (!parsed.ok) return parsed.response;
  const payload = parsed.data;

  const name = clean(payload.name);
  const email = clean(payload.email).toLowerCase();
  const hasSite = payload.hasSite !== false;
  const website = hasSite ? normalizeUrl(clean(payload.website)) : "";
  const business = clean(payload.business);
  const note = clean(payload.note);
  const startedAt = Number(payload.startedAt);
  // Csak a valódi listákból fogadunk el értéket — szabad szöveg ne kerüljön a levélbe.
  const size = optionLabel(REQUEST_SIZE_OPTIONS, payload.size);
  const timing = optionLabel(REQUEST_TIMING_OPTIONS, payload.timing);
  const budget = optionLabel(REQUEST_BUDGET_OPTIONS, payload.budget);
  const direct = payload.skipMockup === true && payload.size !== "alkalmazas";
  // Webalkalmazásnál látványterv helyett rövid műszaki terv megy ki.
  const isApp = payload.size === "alkalmazas";
  const kind = isApp
    ? "Webalkalmazás: műszaki terv és árajánlat kérése"
    : direct ? "Árajánlat-kérés, látványterv nélkül" : "Ingyenes látványterv- és árajánlat-kérés";

  if (
    clean(payload.honeypot) ||
    !Number.isFinite(startedAt) ||
    Date.now() - startedAt < 1_200 ||
    Date.now() - startedAt > 2 * 60 * 60 * 1_000
  ) {
    return NextResponse.json({ error: "Érvénytelen beküldés." }, { status: 400 });
  }

  if (!name || !email) {
    return NextResponse.json({ error: "Kérem, adja meg a nevét és az e-mail-címét." }, { status: 400 });
  }
  if (hasSite && !website) {
    return NextResponse.json({ error: "Kérem, írja be a mostani weboldaluk címét." }, { status: 400 });
  }
  if (!hasSite && !business) {
    return NextResponse.json({ error: "Kérem, írja le pár szóban, mivel foglalkoznak." }, { status: 400 });
  }
  if (name.length > 120 || website.length > 300 || business.length > 300 || note.length > 2_000) {
    return NextResponse.json({ error: "Túl hosszú mezőérték." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
    return NextResponse.json({ error: "Érvénytelen e-mail-cím." }, { status: 400 });
  }

  const subject = hasSite ? website : business;
  // Magyar névsorrend: a megszólításhoz az utolsó tag a keresztnév („Kovács Anna” → „Anna”).
  const firstName = name.split(/\s+/).slice(-1)[0] || name;
  const lines = [
    kind,
    "",
    hasSite ? `Mostani weboldal: ${website}` : `Még nincs weboldala. Vállalkozás: ${business}`,
    size ? `Terjedelem: ${size}` : null,
    timing ? `Határidő: ${timing}` : null,
    budget ? `Keret: ${budget}` : null,
    direct ? "Látványterv nélkül, egyből árajánlatot kér." : null,
    note ? `Megjegyzés: ${note}` : null
  ].filter((line): line is string => line !== null);
  const ticketMessage = lines.join("\n");

  const supabase = createServerSupabaseAdminClient();
  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .insert({
      name,
      email,
      message: ticketMessage,
      status: "open",
      source: "latvanyterv",
      visitor_token: crypto.randomUUID()
    })
    .select("id, visitor_token")
    .single();

  if (ticketError || !ticket) {
    console.error("Mockup ticket insert failed", ticketError);
    return NextResponse.json({ error: "Nem sikerült elmenteni a kérést. Kérem, próbálja újra." }, { status: 500 });
  }

  await supabase.from("support_ticket_messages").insert({
    ticket_id: ticket.id,
    sender: "customer",
    body: ticketMessage
  });

  const details = [
    { label: "Név", value: name },
    { label: "E-mail", value: email },
    hasSite ? { label: "Weboldal", value: website } : { label: "Vállalkozás", value: business },
    ...(size ? [{ label: "Terjedelem", value: size }] : []),
    ...(timing ? [{ label: "Határidő", value: timing }] : []),
    ...(budget ? [{ label: "Keret", value: budget }] : []),
    ...(note ? [{ label: "Megjegyzés", value: note }] : [])
  ];

  const adminEmail = process.env.RESEND_NOTIFICATION_EMAIL || process.env.RESEND_REPLY_TO || "info@projectedge.hu";
  await sendProjectEdgeEmail({
    to: adminEmail,
    // A „Válasz” gomb egyből az érdeklődőnek írjon, ne a saját címünkre.
    replyTo: email,
    subject: `${direct ? "Új árajánlat-kérés" : "Új látványterv- és ajánlatkérés"}: ${subject} (${name})`,
    eyebrow: direct ? "PROJECTEDGE · AJÁNLATKÉRÉS" : "PROJECTEDGE · LÁTVÁNYTERV-KÉRÉS",
    preheader: `${name}: ${kind.toLowerCase()} — ${subject}`,
    message: `${name} ${direct ? "látványterv nélkül, egyből árajánlatot kért" : "ingyenes látványtervet és árajánlatot kért"}.\n\n${lines.slice(2).join("\n")}`,
    link: "/admin/dashboard",
    linkLabel: "Megnyitás az adminban",
    details,
    tags: [direct ? "Ajánlatkérés" : "Látványterv", "Lead"]
  });

  const visitorDetails = [
    hasSite ? { label: "Weboldal", value: website } : { label: "Vállalkozás", value: business },
    ...(size ? [{ label: "Terjedelem", value: size }] : []),
    { label: "Várható válasz", value: "24 órán belül" }
  ];

  if (isApp) {
    await sendProjectEdgeEmail({
      to: email,
      subject: "Megkaptam a kérését (webalkalmazás)",
      eyebrow: "PROJECTEDGE · MŰSZAKI TERV",
      preheader: `Kedves ${firstName}! 24 órán belül küldöm a műszaki tervet és az ajánlatot.`,
      message: `Kedves ${firstName}!\n\nKöszönöm, megkaptam a kérését. 24 órán belül küldök egy rövid műszaki tervet: mi kerüljön az első működő változatba, mi jöhet később, mennyibe kerül és mennyi idő.\n\nHa az ötlethez van vázlata, mintája vagy egy alkalmazás, amely hasonlót tud, a lenti gombbal elküldheti.`,
      link: supportResumePath(ticket.id, ticket.visitor_token),
      linkLabel: "Beszélgetés megnyitása",
      details: visitorDetails,
      tags: ["Webalkalmazás", "ProjectEdge"]
    });
    return NextResponse.json({ ok: true });
  }

  if (direct) {
    await sendProjectEdgeEmail({
      to: email,
      subject: "Megkaptam az árajánlat-kérését",
      eyebrow: "PROJECTEDGE · ÁRAJÁNLAT",
      preheader: `Kedves ${firstName}! 24 órán belül küldöm az ajánlatot.`,
      message: `Kedves ${firstName}!\n\nKöszönöm, megkaptam az árajánlat-kérését. 24 órán belül válaszolok a pontos ajánlattal és a következő lépéssel.\n\nAz ár egyszeri, és két részletben fizetendő: a felét a szerződéskor, a másik felét a kész oldal jóváhagyása után.\n\nHa van logója, fotója vagy szövege, a lenti gombbal már most elküldheti.`,
      link: supportResumePath(ticket.id, ticket.visitor_token),
      linkLabel: "Beszélgetés megnyitása",
      details: visitorDetails,
      tags: ["Árajánlat", "ProjectEdge"]
    });
    return NextResponse.json({ ok: true });
  }

  await sendProjectEdgeEmail({
    to: email,
    subject: "Megkaptam a látványterv- és ajánlatkérését",
    eyebrow: "PROJECTEDGE · INGYENES LÁTVÁNYTERV",
    preheader: `Kedves ${firstName}! 24 órán belül küldöm a látványtervet és az ajánlatot.`,
    message: hasSite
      ? `Kedves ${firstName}!\n\nKöszönöm, megkaptam a kérését. Átnézem a(z) ${website} oldalt, és 24 órán belül elküldöm erre a címre PDF-ben a látványtervet, vagyis hogy hogyan nézne ki az új főoldaluk telefonon és számítógépen, mellé pedig az árajánlatot.\n\nHa közben eszébe jut valami, amit mindenképp látna benne (fotók, egy oldal, amely tetszik), a lenti gombbal megírhatja.`
      : `Kedves ${firstName}!\n\nKöszönöm, megkaptam a kérését. 24 órán belül elküldöm erre a címre PDF-ben a látványtervet, vagyis hogy hogyan nézne ki a vállalkozásuk főoldala telefonon és számítógépen, mellé pedig az árajánlatot.\n\nHa van logója, fotója vagy egy oldal, amely tetszik, a lenti gombbal elküldheti, és beleteszem a tervbe.`,
    link: supportResumePath(ticket.id, ticket.visitor_token),
    linkLabel: "Beszélgetés megnyitása",
    details: visitorDetails,
    tags: ["Látványterv", "ProjectEdge"]
  });

  return NextResponse.json({ ok: true });
}

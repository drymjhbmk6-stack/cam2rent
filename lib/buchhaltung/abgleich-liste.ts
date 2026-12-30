import { BOOKING_STATUS_CONFIG } from '@/lib/booking-status-labels';
import { deriveInvoiceNumber } from '@/lib/buchhaltung/store-invoice';
import { CATEGORY_LABELS, type EuerData } from '@/lib/buchhaltung/euer-data';
import { isBookingPaid } from '@/lib/buchhaltung/booking-revenue';
import { getBerlinDateString } from '@/lib/timezone';

/**
 * Abgleich-Liste: EINE Zeile pro Buchung bzw. Beleg — zum Vergleichen mit einer
 * anderen Liste (Kontoauszug, Steuerprogramm, Ordner mit Rechnungen).
 *
 * Anders als EÜR/WISO-Export enthaelt sie auch alles, was (noch) NICHT in der
 * EÜR zaehlt — offene Belege, unbezahlte/stornierte Buchungen, Anlagegueter —
 * samt Grund. Die Spalte "In EÜR gezaehlt" kommt 1:1 aus computeEuerData(),
 * ihre Summe entspricht also der EÜR-Ansicht.
 *
 * Pure Funktion (keine DB) → testbar.
 */

export interface AbgleichBooking {
  id: string;
  created_at: string | null;
  customer_name?: string | null;
  product_name?: string | null;
  price_total?: number | null;
  refund_amount?: number | null;
  status?: string | null;
  payment_intent_id?: string | null;
}
export interface AbgleichExpense {
  id: string;
  expense_date: string;
  category: string;
  description?: string | null;
  vendor?: string | null;
  gross_amount?: number | null;
}
export interface AbgleichBeleg {
  id: string;
  beleg_nr?: string | null;
  beleg_datum: string;
  rechnungsnummer_lieferant?: string | null;
  summe_brutto?: number | null;
  status?: string | null;
  verdacht_duplikat_beleg_id?: string | null;
  verdacht_duplikat_dismissed_at?: string | null;
  lieferant?: { name: string | null } | { name: string | null }[] | null;
  positionen?: Array<{
    id: string;
    bezeichnung?: string | null;
    klassifizierung?: string | null;
    kategorie?: string | null;
  }> | null;
  anhaenge?: Array<{ id: string }> | null;
}

export interface AbgleichRow {
  datum: string;
  typ: 'Einnahme' | 'Ausgabe';
  belegnummer: string;
  referenz: string;
  name: string;
  beschreibung: string;
  kategorie: string;
  betrag: number;
  erstattet: number;
  inEuer: number;
  status: string;
  hinweis: string;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const num = (v: unknown) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};
const catLabel = (c: string) => CATEGORY_LABELS[c] || c;

const BELEG_STATUS: Record<string, string> = {
  offen: 'Offen',
  teilweise: 'Teilweise klassifiziert',
  klassifiziert: 'Klassifiziert',
  festgeschrieben: 'Festgeschrieben',
};

export function buildAbgleichRows(input: {
  bookings: AbgleichBooking[];
  invoicePaid: Map<string, boolean>;
  expenses: AbgleichExpense[];
  belege: AbgleichBeleg[];
  euer: EuerData;
}): AbgleichRow[] {
  const rows: AbgleichRow[] = [];

  // ── EÜR-Betraege nachschlagbar machen ────────────────────────────────────
  const incomeByBooking = new Map<string, number>();
  for (const items of Object.values(input.euer.income.items)) {
    for (const it of items) {
      // Item-IDs: "<bookingId>-rental|acc|haftung|shipping|storno"
      const bookingId = it.id.replace(/-(rental|acc|haftung|shipping|storno)$/, '');
      incomeByBooking.set(bookingId, r2((incomeByBooking.get(bookingId) ?? 0) + it.amount));
    }
  }
  const expenseById = new Map<string, number>();
  for (const cat of input.euer.expenses.categories) {
    for (const it of cat.items) expenseById.set(it.id, num(it.amount));
  }
  const usedExpenseIds = new Set<string>();
  const takeExpense = (id: string): number => {
    usedExpenseIds.add(id);
    return expenseById.get(id) ?? 0;
  };

  // ── Einnahmen: eine Zeile pro Buchung ────────────────────────────────────
  for (const b of input.bookings) {
    const inEuer = incomeByBooking.get(b.id) ?? 0;
    const betrag = num(b.price_total);
    const erstattet = Math.max(0, num(b.refund_amount));
    if (betrag <= 0 && inEuer <= 0) continue;
    const cancelled = b.status === 'cancelled';
    const paid = isBookingPaid(
      { status: b.status, payment_intent_id: b.payment_intent_id },
      input.invoicePaid.get(b.id) ?? null,
    );
    let hinweis = '';
    if (inEuer <= 0) {
      hinweis = !paid ? 'Nicht gezählt: noch nicht bezahlt'
        : cancelled ? 'Nicht gezählt: storniert'
          : 'Nicht gezählt: voll erstattet';
    } else if (cancelled) {
      hinweis = 'Storniert – nur der einbehaltene Betrag zählt';
    } else if (Math.abs(betrag - erstattet - inEuer) > 0.01) {
      hinweis = 'Nur teilweise gezählt (z. B. Nachzahlung offen)';
    }
    const pi = b.payment_intent_id ?? '';
    rows.push({
      datum: b.created_at ? getBerlinDateString(new Date(b.created_at)) : '',
      typ: 'Einnahme',
      belegnummer: deriveInvoiceNumber(b.id),
      referenz: pi.startsWith('pi_') ? `${b.id} / ${pi}` : b.id,
      name: b.customer_name ?? '',
      beschreibung: b.product_name ?? '',
      kategorie: 'Buchung',
      betrag,
      erstattet,
      inEuer,
      status: BOOKING_STATUS_CONFIG[b.status ?? '']?.label ?? b.status ?? '',
      hinweis,
    });
  }

  // ── Ausgaben 1: manuelle Ausgaben inkl. Stripe-/PayPal-Gebuehren ─────────
  for (const e of input.expenses) {
    const afa = e.category === 'depreciation';
    rows.push({
      datum: e.expense_date,
      typ: 'Ausgabe',
      belegnummer: '',
      referenz: '',
      name: e.vendor ?? '',
      beschreibung: e.description ?? '',
      kategorie: catLabel(e.category),
      betrag: afa ? 0 : num(e.gross_amount),
      erstattet: 0,
      inEuer: takeExpense(e.id),
      status: 'Gebucht',
      hinweis: afa ? 'Abschreibung – keine Zahlung' : '',
    });
  }

  // ── Ausgaben 2: Belege, eine Zeile pro Rechnung (auch offene) ────────────
  for (const b of input.belege) {
    const pos = b.positionen ?? [];
    const inEuer = r2(pos.reduce((s, p) => s + takeExpense(p.id), 0));
    const lieferant = Array.isArray(b.lieferant) ? b.lieferant[0] : b.lieferant;
    const hinweise: string[] = [];
    if (b.status !== 'festgeschrieben') hinweise.push('Nicht gezählt: Beleg noch nicht festgeschrieben');
    if (pos.length === 0) hinweise.push('Beleg ohne Positionen');
    if (pos.some((p) => p.klassifizierung === 'afa')) hinweise.push('Enthält Anlagegut – zählt über Abschreibung');
    if (pos.some((p) => p.klassifizierung === 'ignoriert')) hinweise.push('Enthält ignorierte Positionen');
    if (b.verdacht_duplikat_beleg_id && !b.verdacht_duplikat_dismissed_at) hinweise.push('Duplikat-Verdacht');
    if ((b.anhaenge ?? []).length === 0) hinweise.push('Keine Datei angehängt');
    const kategorien = [...new Set(pos.map((p) =>
      p.klassifizierung === 'afa' ? 'Anlagegut'
        : p.klassifizierung === 'gwg' ? CATEGORY_LABELS.asset_purchase
          : p.kategorie ? catLabel(p.kategorie) : '').filter(Boolean))];
    rows.push({
      datum: b.beleg_datum,
      typ: 'Ausgabe',
      belegnummer: b.beleg_nr ?? '',
      referenz: b.rechnungsnummer_lieferant ?? '',
      name: lieferant?.name ?? '',
      beschreibung: pos.map((p) => p.bezeichnung).filter(Boolean).join(' | '),
      kategorie: kategorien.join(' | '),
      betrag: num(b.summe_brutto),
      erstattet: 0,
      inEuer,
      status: BELEG_STATUS[b.status ?? ''] ?? b.status ?? '',
      hinweis: hinweise.join('; '),
    });
  }

  // ── Ausgaben 3: Rest aus der EÜR (AfA-Buchungen) → Summe geht auf ────────
  for (const cat of input.euer.expenses.categories) {
    for (const it of cat.items) {
      if (usedExpenseIds.has(it.id)) continue;
      rows.push({
        datum: it.date.slice(0, 10),
        typ: 'Ausgabe',
        belegnummer: '',
        referenz: '',
        name: it.vendor,
        beschreibung: it.description,
        kategorie: cat.label,
        betrag: 0,
        erstattet: 0,
        inEuer: num(it.amount),
        status: 'Gebucht',
        hinweis: cat.category === 'depreciation' ? 'Abschreibung – keine Zahlung' : '',
      });
    }
  }

  return rows.sort((a, b) =>
    a.datum.localeCompare(b.datum)
    || (a.typ === b.typ ? 0 : a.typ === 'Einnahme' ? -1 : 1)
    || a.belegnummer.localeCompare(b.belegnummer));
}

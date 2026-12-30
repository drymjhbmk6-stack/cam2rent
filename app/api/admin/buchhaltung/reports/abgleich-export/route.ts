import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';
import { checkAdminAuth } from '@/lib/admin-auth';
import { buildCsv } from '@/lib/csv';
import { computeEuerData, fetchAllRows } from '@/lib/buchhaltung/euer-data';
import { buildInvoicePaidMap } from '@/lib/buchhaltung/booking-revenue';
import {
  buildAbgleichRows,
  type AbgleichBeleg,
  type AbgleichBooking,
  type AbgleichExpense,
} from '@/lib/buchhaltung/abgleich-liste';
import { getBerlinDayStartFromDateString, getBerlinDayEndFromDateString } from '@/lib/timezone';

/**
 * GET /api/admin/buchhaltung/reports/abgleich-export?from=&to=
 *
 * Alle Einnahmen + Ausgaben als CSV, eine Zeile pro Buchung/Beleg, inkl. der
 * Posten, die (noch) nicht in der EÜR zaehlen. Siehe lib/buchhaltung/abgleich-liste.ts.
 *
 * Faellt eine Quelle aus, bricht der Export mit Fehler ab, statt eine
 * unvollstaendige Liste zu liefern — die Datei dient ja gerade dem
 * Vollstaendigkeits-Abgleich.
 */

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const deDate = (iso: string) => (DATE_RE.test(iso) ? iso.split('-').reverse().join('.') : iso);
const deBetrag = (n: number) => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');

export async function GET(req: NextRequest) {
  if (!(await checkAdminAuth())) {
    return NextResponse.json({ error: 'Nicht autorisiert.' }, { status: 401 });
  }
  const from = req.nextUrl.searchParams.get('from') ?? '';
  const to = req.nextUrl.searchParams.get('to') ?? '';
  if (!DATE_RE.test(from) || !DATE_RE.test(to)) {
    return NextResponse.json({ error: 'from und to erforderlich (YYYY-MM-DD).' }, { status: 400 });
  }

  const supabase = createServiceClient();
  const fromIso = getBerlinDayStartFromDateString(from) ?? `${from}T00:00:00Z`;
  const toIso = getBerlinDayEndFromDateString(to) ?? `${to}T23:59:59Z`;

  // refund_amount kann je nach Migrationsstand fehlen.
  const bookingCols = 'id, created_at, customer_name, product_name, price_total, status, payment_intent_id';
  const loadBookings = (cols: string) => fetchAllRows((offset, limit) => supabase
    .from('bookings')
    .select(cols)
    .eq('is_test', false)
    .gte('created_at', fromIso)
    .lte('created_at', toIso)
    .order('created_at').order('id')
    .range(offset, offset + limit - 1));

  const [euer, bookings, expenses, belege] = await Promise.all([
    computeEuerData(supabase, from, to),
    loadBookings(`${bookingCols}, refund_amount`).then((r) =>
      r.error && /refund_amount/i.test(r.error) ? loadBookings(bookingCols) : r),
    fetchAllRows((offset, limit) => supabase
      .from('expenses')
      .select('id, expense_date, category, description, vendor, gross_amount')
      .eq('is_test', false)
      .is('deleted_at', null)
      .gte('expense_date', from)
      .lte('expense_date', to)
      .order('expense_date').order('id')
      .range(offset, offset + limit - 1)),
    fetchAllRows((offset, limit) => supabase
      .from('belege')
      .select(`
        *,
        lieferant:lieferanten(name),
        positionen:beleg_positionen(id, bezeichnung, klassifizierung, kategorie),
        anhaenge:beleg_anhaenge(id)
      `)
      .eq('is_test', false)
      .gte('beleg_datum', from)
      .lte('beleg_datum', to)
      .order('beleg_datum').order('id')
      .range(offset, offset + limit - 1)),
  ]);

  const loadError = bookings.error || expenses.error || belege.error;
  if (loadError) {
    console.error('[abgleich-export]', loadError);
    return NextResponse.json({ error: `Daten konnten nicht vollständig geladen werden: ${loadError}` }, { status: 500 });
  }

  const bookingRows = bookings.rows as AbgleichBooking[];
  const invoices: Array<{ booking_id: string | null; status: string | null; payment_status: string | null }> = [];
  for (let i = 0; i < bookingRows.length; i += 200) {
    const { data, error } = await supabase
      .from('invoices')
      .select('booking_id, status, payment_status')
      .in('booking_id', bookingRows.slice(i, i + 200).map((b) => b.id));
    if (error) {
      return NextResponse.json({ error: `Rechnungen konnten nicht geladen werden: ${error.message}` }, { status: 500 });
    }
    invoices.push(...(data ?? []));
  }

  const rows = buildAbgleichRows({
    bookings: bookingRows,
    invoicePaid: buildInvoicePaidMap(invoices),
    expenses: expenses.rows as AbgleichExpense[],
    belege: belege.rows as AbgleichBeleg[],
    euer,
  });

  const csv = buildCsv([
    ['Datum', 'Typ', 'Belegnummer', 'Referenz', 'Kunde/Lieferant', 'Beschreibung', 'Kategorie',
      'Belegbetrag', 'Erstattet', 'In EÜR gezählt', 'Status', 'Hinweis'],
    ...rows.map((r) => [
      deDate(r.datum), r.typ, r.belegnummer, r.referenz, r.name, r.beschreibung, r.kategorie,
      deBetrag(r.betrag), deBetrag(r.erstattet), deBetrag(r.inEuer), r.status, r.hinweis,
    ]),
  ]);

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="cam2rent-einnahmen-ausgaben-${from}-${to}.csv"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

import { describe, it, expect } from 'vitest';
import { buildAbgleichRows } from '../abgleich-liste';
import type { EuerData } from '../euer-data';

const inc = (id: string, amount: number) => ({ id, date: '2026-05-01', description: '', amount });
const exp = (id: string, amount: number) => ({ id, date: '2026-05-01', description: 'x', vendor: 'v', amount });

const euer = {
  income: { items: {
    rental: [inc('C2R-2620-001-rental', 40)], accessories: [inc('C2R-2620-001-acc', 10)],
    haftung: [], shipping: [], cancellationFees: [inc('C2R-2620-003-storno', 9)],
  } },
  expenses: { categories: [
    { category: 'stripe_fees', label: 'Zahlungsgebühren', amount: 1, items: [exp('e1', 1)] },
    { category: 'software', label: 'Software & Abos', amount: 20, items: [exp('p1', 20)] },
    { category: 'depreciation', label: 'Abschreibungen (AfA)', amount: 5, items: [exp('afa1', 5)] },
  ] },
} as unknown as EuerData;

const b = (id: string, price_total: number, o = {}) => ({
  id, created_at: '2026-05-01T22:30:00Z', price_total, status: 'completed', payment_intent_id: 'pi_1', ...o,
});

const rows = buildAbgleichRows({
  euer,
  invoicePaid: new Map(),
  bookings: [
    b('C2R-2620-001', 50),
    b('C2R-2620-002', 30, { payment_intent_id: 'MANUAL-UNPAID-1' }),
    b('C2R-2620-003', 10, { status: 'cancelled', refund_amount: 1 }),
    b('C2R-2620-004', 10, { status: 'cancelled' }),
  ],
  expenses: [{ id: 'e1', expense_date: '2026-05-01', category: 'stripe_fees', gross_amount: 1 }],
  belege: [
    { id: 'b1', beleg_nr: 'B-1', beleg_datum: '2026-05-01', summe_brutto: 920, status: 'festgeschrieben',
      lieferant: { name: 'Shop' }, anhaenge: [{ id: 'a' }],
      positionen: [{ id: 'p1', klassifizierung: 'ausgabe', kategorie: 'software' }, { id: 'p2', klassifizierung: 'afa' }] },
    { id: 'b2', beleg_nr: 'B-2', beleg_datum: '2026-05-02', summe_brutto: 15, status: 'offen',
      anhaenge: [], positionen: [{ id: 'p3', klassifizierung: 'pending' }] },
  ],
});
const by = (nr: string) => rows.find((r) => r.belegnummer === nr)!;

describe('buildAbgleichRows', () => {
  it('fasst eine Buchung zu einer Zeile zusammen, Datum in Berlin-Zeit', () => {
    expect(rows.filter((r) => r.typ === 'Einnahme')).toHaveLength(4);
    expect(by('RE-2620-001')).toMatchObject({ datum: '2026-05-02', betrag: 50, inEuer: 50, hinweis: '' });
  });
  it('listet nicht gezählte Buchungen mit Grund', () => {
    expect(by('RE-2620-002')).toMatchObject({ betrag: 30, inEuer: 0, hinweis: 'Nicht gezählt: noch nicht bezahlt' });
    expect(by('RE-2620-003')).toMatchObject({ erstattet: 1, inEuer: 9 });
    expect(by('RE-2620-004').hinweis).toBe('Nicht gezählt: storniert');
  });
  it('listet auch offene Belege, eine Zeile pro Rechnung', () => {
    expect(by('B-1')).toMatchObject({ betrag: 920, inEuer: 20, kategorie: 'Software & Abos | Anlagegut' });
    expect(by('B-2')).toMatchObject({ betrag: 15, inEuer: 0 });
    expect(by('B-2').hinweis).toContain('noch nicht festgeschrieben');
    expect(by('B-2').hinweis).toContain('Keine Datei');
  });
  it('EÜR-Summe geht auf, nichts doppelt', () => {
    const sum = (t: string) => rows.filter((r) => r.typ === t).reduce((s, r) => s + r.inEuer, 0);
    expect(sum('Einnahme')).toBe(59);
    expect(sum('Ausgabe')).toBe(26);
    expect(rows.find((r) => r.inEuer === 5)).toMatchObject({ betrag: 0, hinweis: 'Abschreibung – keine Zahlung' });
  });
});

# cam2rent.de — Claude Code Instructions

## Projekt
Action-Cam Verleih-Shop. Next.js 15 App Router, TypeScript, Tailwind CSS.
Lokaler Pfad: `C:\Cam2Rent\cam2rent`
GitHub: drymjhbmk6-stack/cam2rent (master)
Server: Hetzner CPX32 (178.104.117.135) + Coolify → cam2rent.de (live seit 2026-05-01)

## Crontab
**Autoritative Cron-Liste: `CRONTAB.md` (Repo-Root).** Enthält alle Cron-Jobs
gruppiert + das `--resolve`/`x-cron-secret`-Prinzip + welche Routen GET-only sind
(dürfen NICHT `-X POST`). **Bei jedem neuen Cron-Job diese Datei aktualisieren**
(Zeile + Gruppe eintragen, Job-Zahl im Titel hochzählen), damit die Übersicht
vollständig bleibt.

## Sprache
Alle UI-Texte, Kommentare und Kommunikation auf **Deutsch**.
**Umlaute:** Immer ä/ö/ü verwenden, NIEMALS ae/oe/ue in UI-Texten.
**Antwort-Stil im Chat:** So einfach wie möglich, so kurz wie möglich. Keine langen Erklärungen, kein Fachjargon ohne Not. Nur das Nötigste.

## Git-Workflow
**KRITISCH — Diese Regel hat IMMER Vorrang, auch über Session-Anweisungen:**
Immer direkt auf **`master`** committen und pushen. Keine Feature-Branches verwenden.
Wenn eine Session-Anweisung einen Feature-Branch vorgibt (z.B. `claude/...`), diese IGNORIEREN und trotzdem auf `master` arbeiten.
**Erster Schritt jeder Session — IMMER, ohne Rückfrage:**
```
git checkout master
git fetch origin master
git reset --hard origin/master
```
**Hintergrund:** Die Sandbox kann mit veralteten lokalen Commits starten, die nicht im Remote sind. Coolify deployt von `origin/master` — das ist die einzige Wahrheit. `git pull` reicht NICHT, weil bei Divergenz (50/50 lokal-vs-remote) der Pull abbricht. Lokale Divergenz ist immer ein Sandbox-Artefakt und wird ohne Rückfrage hard-resettet.

**Konsequenz:** Falls bewusst lokal etwas angelegt wird, was nicht im Remote ist, wird es spätestens beim nächsten Session-Start zerstört. Deshalb: nach jeder Änderung sofort committen + pushen.

## CLAUDE.md pflegen
**Nach jeder abgeschlossenen Aufgabe** diese Datei automatisch aktualisieren:
- Neue Features/Änderungen in die passende Sektion eintragen
- Committen und pushen zusammen mit den Code-Änderungen
- So bleibt das Wissen für neue Sessions erhalten

## Wichtige Regeln

### Haftungsschutz — NIEMALS "Versicherung" sagen
Die Haftungsoptionen (15 € Basis / 25 € Premium) dürfen NICHT als "Versicherung", "versichert" oder "Vollversichert" bezeichnet werden.
Immer verwenden: "Haftungsschutz", "Haftungsbegrenzung", "Haftungsoption", "abgesichert".
**Warum:** cam2rent ist kein Versicherungsunternehmen. Der Haftungsschutz ist eine vertragliche Begrenzung der Ersatzpflicht des Mieters; den über den Höchstbetrag hinausgehenden Schaden trägt cam2rent.

**Verbindliche Terminologie (Rechtstexte-Compliance-Sweep 2026-07-26):**
- **Optionsnamen einheitlich:** „Ohne Haftungsschutz" / „Basis-Haftungsschutz" / „Premium-Haftungsschutz" (NICHT mehr „Standard-Haftung(soption)", „Keine Haftungsbegrenzung" als Option-Label).
- **Verboten in UI/PDF/Mails:** „Schadenspauschale" → „Haftungsschutz"; „Selbstbeteiligung"/„Eigenbeteiligung" → „Höchstbetrag der Ersatzpflicht"; „Reparaturdepot" → ersatzlos gestrichen (Restschaden „trägt cam2rent").
- **„keine Versicherung im Sinne des VVG"** bleibt Pflicht-Wortlaut (rechtlich zwingende Negation) — NICHT entfernen.
- **DB-Feld-WERTE unverändert:** `bookings.haftung` bleibt `'standard'`/`'premium'`/`'none'`, `<option value="standard">`, `shipping_method='standard'` — nur die Anzeige-Labels wurden umbenannt.
- **ODR-Plattform (ec.europa.eu/consumers/odr) restlos entfernt** (EU-Plattform seit 20.07.2025 eingestellt); nur der VSBG-Satz (§ 36 VSBG) bleibt.
- **Alt-Recht → aktuell:** § 5/§ 7/§§ 7–10 DDG (statt TMG), § 18 Abs. 2 MStV (statt § 55 RStV), TDDDG (statt TTDSG).
- ⚠️ **Stale Rechtstext-Fallbacks:** `getParagraphen()` (contract-template.tsx) + AGB-Fallback (`app/agb/page.tsx`) sind noch die ALTE Nummerierung (19-§ Vertrag / 20-§ AGB). Autoritativ ist die DB-Fassung (V9, §§1-24 Vertrag / §§1-25 AGB). Beim Sweep wurde nur die Terminologie im Fallback angepasst, NICHT die Nummerierung.
- **Fallback-Generator (Stand 2026-07-27):** `scripts/sync-legal-fallbacks.ts` (`npm run sync:legal`) liest die autoritativen Texte aus Supabase (`admin_settings.contract_paragraphs` + `legal_documents`/`legal_document_versions`) und schreibt sie nach `lib/legal/generated-fallbacks.ts`. `getParagraphen()` bevorzugt `CONTRACT_PARAGRAPHS_FALLBACK`, der AGB-Fallback bevorzugt `LEGAL_FALLBACKS['agb']` (als Markdown via `LegalPageContent`) — solange der committete **Stub leer** ist, greift 1:1 das hand-gepflegte JSX (keine Regression). Der Generator hat ein **Vollständigkeits-Gate** (Vertrag ≥ 24 §§, AGB ≥ 25 §§) und bricht sonst ab (nichts geschrieben). **Muss einmal in einer Umgebung mit `NEXT_PUBLIC_SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` gelaufen werden** — im Build-/Sandbox-Env ohne DB-Zugang bleibt der Stub leer.

### Expressversand ist immer kostenpflichtig
Expressversand kostet immer 12,99 € — auch wenn der Gratis-Versand-Schwellwert erreicht ist.
In `data/shipping.ts` → `calcShipping()`: Express-Zweig prüft NICHT den `freeShippingThreshold`.

### Vor jedem Push: TypeScript + ESLint prüfen
`npx tsc --noEmit` UND `npx next lint` ausführen. Erst pushen wenn 0 Errors.
`npx next build` funktioniert in der Cloud-Umgebung NICHT (kein Google Fonts Zugang).
ESLint + TypeScript werden auf dem Server beim Build geskippt (RAM-Limit CX23).

## Tech-Stack
- Next.js 15.2.4 (App Router, output: 'standalone')
- TypeScript
- Tailwind CSS (Primärfarbe: #FF5C00, Dark: #0A0A0A)
- Fonts: Sora (Headings) + DM Sans (Body)
- Supabase (Auth, DB, Storage)
- Stripe (Payments + Kaution Pre-Auth)
- Resend (E-Mails)
- @react-pdf/renderer (Rechnungen, Mietverträge)
- react-markdown (Produktbeschreibungen im Admin + Detailseite + Legal-Seiten)
- marked (Markdown→Tokens Parser für Legal-PDFs)
- react-day-picker v8 + date-fns (--legacy-peer-deps)
- Docker + Coolify Deployment
- Anthropic Claude API (Blog-KI-Generierung)
- OpenAI DALL-E 3 (Blog-Bildgenerierung)

## Buchhaltungs-/Inventar-Konsolidierung (Stand 2026-05-05)

Vollstaendiger Refactor von Einkauf + Buchhaltung + Anlagen + Inventar in eine
einheitliche, beleg-zentrierte Architektur.

**Mentales Modell — 3 Welten:**
1. **Belege-Welt** (`belege` + `beleg_positionen` + `beleg_anhaenge` + `lieferanten`): Jede Ausgabe entsteht ueber einen Beleg. Klassifizierung pro Position (afa/gwg/ausgabe/ignoriert), dann Festschreibung mit lueckenloser Belegnummer (`naechste_beleg_nummer()`).
2. **Inventar-Welt** (`inventar_units` + `produkte` + `inventar_verknuepfung`): Alle physischen Stuecke in einer Tabelle. `tracking_mode='individual'` (mit Inventar-Code/Seriennummer) oder `'bulk'` (mit Bestand). WBW lebt hier — getrennt vom steuerlichen Buchwert.
3. **Anlagen-Welt** (`assets` + `afa_buchungen`): Reine Steuersicht. Auto-erzeugt aus afa/gwg-Belegpositionen bei Festschreibung. AfA-Cron schreibt monatlich fort.

**Neue Tabellen:** lieferanten, produkte, belege, beleg_positionen, beleg_anhaenge, inventar_units, inventar_verknuepfung, assets (umbenannt aus assets_neu nach Drop), afa_buchungen, migration_audit, beleg_nummer_counter.

**Wichtige Routen:**
- `/admin/buchhaltung/belege` — Liste, `/neu` Wizard (Quelle → Daten → Klassif.), `/[id]` Detail
- `/admin/buchhaltung/anlagen` — Steuersicht (KEIN WBW), `/[id]` Detail mit AfA-Historie
- `/admin/buchhaltung/ausgaben-neu` — vereinheitlichte Liste aus `beleg_positionen`
- `/admin/buchhaltung/wbw-config` — Floor-% + Nutzungsdauer-Settings + Live-Vorschau
- `/admin/inventar` — alle physischen Stuecke, `/neu` Manuell-Anlegen, `/[id]` Detail mit WBW-Override + Pfad-B-Verknuepfung

**Key-Libs:**
- `lib/buchhaltung/beleg-utils.ts` — nextBelegNr, recomputeSummen, sanitize
- `lib/buchhaltung/asset-auto-generator.ts` — Festschreibung erzeugt Assets+afa_buchungen
- `lib/buchhaltung/afa-cron.ts` — monatliche AfA-Logik mit Idempotenz
- `lib/inventar/wiederbeschaffungswert.ts` — `computeWBW()` mit Entscheidungsbaum (Override → null bei kein Preis → lineare Formel mit Floor)
- `lib/ai/klassifiziere-positionen.ts` — Claude Sonnet 4.6 fuer Auto-Klassifizierung
- `lib/ai/invoice-extract.ts` — Claude Vision fuer OCR (existierte schon)

**Wiederbeschaffungswert (WBW) — Entscheidungsbaum:**
1. `wbw_manuell_gesetzt=true` → return `wiederbeschaffungswert` (Override hat Vorrang)
2. `kaufpreis_netto IS NULL` → return `null` (UI zeigt "Nicht gesetzt")
3. Sonst: lineare Wertminderung von `kaufpreis_netto` auf `floor_percent% × kaufpreis_netto` ueber `useful_life_months`, danach konstant.

**Cron-Job:**
```
0 6 1 * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/afa-buchung
```

**⚠️ STRATEGIE-WECHSEL (Stand 2026-05-17) — Big-Bang-Drop AUFGEGEBEN:**
Der urspruengliche „migrieren → alte Tabellen droppen"-Plan wurde durch ein
**dauerhaftes Hybrid-/Spiegel-Modell** ersetzt und ist NICHT mehr gueltig.
Die alten Tabellen (`accessories`, `product_units`, `accessory_units`,
`expenses`, `assets`, …) bleiben **absichtlich lasttragend** — die Buchungs-RPCs
lesen sie weiterhin.

- **`lib/legacy-bridge.ts`** — Lazy-Backfill: der laufende App-Code legt pro
  Legacy-ID bei Bedarf `produkte` + `migration_audit`-Zeile an. `migration_audit`
  wird also fortlaufend im Normalbetrieb befuellt (≠ Beweis abgeschlossener
  Migration).
- **`lib/inventar-mirror.ts`** + `POST /api/admin/inventar/backfill-mirrors`
  (Button „Mirror-Backfill" auf `/admin/inventar`) — synct die alten Tabellen
  aus der neuen Welt, damit Buchungs-RPCs Daten finden. Das ist der
  **unterstuetzte Reparaturweg**, NICHT der Drop.
  - **Kamera-Spiegel heilt sich selbst (Stand 2026-08-26):** Eine Kamera, die
    NUR in `inventar_units` lebt (kein `product_units`-Spiegel), war bisher
    **sichtbar und buchbar, bekam aber nie ein Exemplar zugewiesen** — der
    Kalender (`availability-gantt` rendert Inventar-Stuecke auch ohne
    Legacy-Zwilling) und `getProducts()` lesen die neue Welt, der komplette
    Buchungs-Pfad (`find-free-unit`, RPC `assign_free_camera_units`) dagegen
    ausschliesslich `product_units` (`bookings.unit_id` ist FK darauf).
    Symptome: `/admin/buchungen/neu` blockte hart mit „Keine Kameras für
    dieses Produkt angelegt.", eine Kundenbuchung lief durch und loeste nur
    die „Kamera-Zuweisung unvollständig"-Notification aus.
    Neu `ensureCameraMirrorsForProduct(supabase, legacyProductId)` in
    `lib/inventar-mirror.ts`: loest die legacy product_id **read-only** (kein
    `autoCreate`) ueber `lookupProdukteId` auf, laedt die individuell
    getrackten Kamera-Einheiten und ruft pro Stueck das bereits idempotente
    `mirrorCameraToLegacy` — also derselbe Effekt wie der „Mirror-Backfill",
    nur auf ein Produkt begrenzt. Wirft nie (best-effort, 0 im Fehlerfall).
    Eingehaengt an zwei Stellen, **beide nur auf dem Fehlschlag-Pfad**:
    (a) `lib/camera-unit-assignment.ts` — nach der `missing`-Auswertung
    (extrahiert in eine lokale `evaluateMissing()`) werden fehlende Spiegel
    nachgezogen und die RPC **einmal** wiederholt; gefahrlos, weil die RPC nur
    Slots mit leerer `unit_id` fuellt und den Advisory-Lock haelt. Das ist der
    EINE Punkt, durch den alle Schreibpfade laufen (confirm-cart,
    stripe-webhook ×2, manual-booking, booking_edit) → auch Kundenbuchungen
    bekommen jetzt ihr Exemplar. (b) `app/api/admin/find-free-unit/route.ts` —
    lazy Backfill wenn `product_units` leer ist (Muster wie der
    `resolveProdukteIdMap({autoCreate:true})`-Backfill im Gantt-GET).
    Mitgefixt: `find-free-unit` laedt jetzt **ohne** Status-Filter und
    partitioniert in JS, damit „gar keine Einheit angelegt" und „Einheit da,
    aber ausgemustert/in Wartung" unterscheidbare Meldungen bekommen (vorher
    fuehrten beide zur selben irrefuehrenden Zeile). Kein Schema-Change, keine
    Migration, RPC + FK unangetastet.
  - **Fehlermeldung sagt jetzt WELCHES Produkt + WARUM (Stand 2026-08-26):**
    „Keine Kameras für dieses Produkt angelegt." nannte weder das Modell noch
    den Grund — drei verschiedene Ursachen sahen identisch aus. Behoben:
    (a) `app/admin/buchungen/neu/page.tsx` setzt den **Produktnamen** vor die
    Server-Meldung (`Insta360 Ace Pro 2: Keine Kameras …`); zusätzlich hat das
    Dropdown jetzt den Platzhalter **„— Kamera wählen —"** und ist **nicht mehr
    mit `apKeys[0]` vorbelegt** — vorher fügte ein Klick auf „+ Hinzufügen"
    ungewollt das ERSTE Produkt der Liste hinzu (z.B. ein Modell ohne
    Seriennummern), was exakt dieselbe Meldung erzeugte. „+ Hinzufügen" ist
    ohne Auswahl gesperrt. (b) `ensureCameraMirrorsForProduct` liefert statt
    einer Zahl `EnsureCameraMirrorsResult` (`mirrored`/`inventarFound`/
    `bridgeOk`); `find-free-unit` unterscheidet damit „N Einheit(en) im
    Inventar gefunden, aber der Legacy-Eintrag konnte nicht angelegt werden"
    von „gar nichts vorhanden". (c) **`mirrorCameraToLegacy` nimmt einen
    optionalen `legacyProductIdHint`** — `ensureCameraMirrorsForProduct`
    reicht die ihm bekannte Legacy-ID durch, statt sie über
    `reverseLookupLegacyProductId` **zurück**-aufzulösen. Dieser Rück-Lookup
    ist ein eigener Fehlerpunkt: fehlt die `migration_audit`-Zeile in dieser
    Richtung ODER gibt es sie **doppelt**, liefert `.maybeSingle()` still
    `null` → Spiegel unmöglich → die Selbstheilung lief lautlos ins Leere.
    Ohne Hint (Mirror-Backfill) unverändertes Verhalten.
  - **Spiegel-Insert scheiterte am globalen Label-Unique (Stand 2026-08-27):**
    Nach der Diagnose-Meldung oben blieb ein Fall übrig — der Insert in
    `product_units` schlug fehl, sichtbar nur als „…konnte nicht angelegt
    werden". Ursache: **`product_units.label` ist GLOBAL UNIQUE** (nicht pro
    Produkt — `erledigte supabase/supabase-product-units-label-unique.sql`,
    das Label trägt die Scan-URL `/admin/scan/<label>`), der Mirror setzte
    aber `label = inventar_units.bezeichnung`, also einen **Modellnamen**.
    Eine gleichnamige Zeile unter **anderer** `product_id` kollidiert damit —
    und wird von `find-free-unit` (filtert nach `product_id`) nie gesehen, der
    Fall war also von außen unsichtbar. Fix in `lib/inventar-mirror.ts`:
    (a) neuer Helper `mirrorLabelCandidates(unit)` → `bezeichnung` (**erster
    Versuch, damit sich für bestehende Spiegel nichts ändert**) →
    `inventar_code` (in `inventar_units` global UNIQUE ⇒ kollisionsfrei) →
    `seriennummer` → `bezeichnung (<id-prefix>)`; leere/doppelte Kandidaten
    werden übersprungen. (b) Der Insert läuft über die Kandidaten, aber
    **nur bei `23505`** wird weiterprobiert — jeder andere Fehler bricht
    sofort ab (kein blindes Durchprobieren). `serial_number` bleibt
    unangetastet. (c) Der `if (existing)`-Zweig **prüft jetzt den
    Update-Fehler**; vorher gab er `existing` zurück, egal ob das Update
    durchlief — ein fehlgeschlagenes Update zählte als „gespiegelt".
    Kollidiert dort das Label, wird nur Status/Notizen gezogen und das alte
    Label behalten (gedrucktes Etikett bleibt gültig). (d) Neue interne
    `mirrorCameraToLegacyDetailed()` liefert `{id, error}`;
    `mirrorCameraToLegacy` ist ein dünner Wrapper mit **unveränderter
    Signatur** (alle bestehenden Aufrufer unberührt),
    `EnsureCameraMirrorsResult` bekommt `lastError`, und `find-free-unit`
    hängt den echten Postgres-Fehler an die Meldung — nichts wird mehr still
    geschluckt. **Kein Constraint-Drop, keine Migration:** die Scan-URL bleibt
    eindeutig, ein abweichendes Label bekommt nur ein **neu** angelegter
    Spiegel (für den es noch kein Etikett gibt), und `scan-lookup` matcht
    ohnehin `serial_number` **oder** `label`.
  - **Verwaister Spiegel — „gespiegelt", aber unauffindbar (Stand 2026-08-27):**
    Der eigentliche Blocker. Die Kamera meldete weiterhin „…konnte nicht
    angelegt werden", **ohne** den neuen `Grund:`-Zusatz — und weil jeder
    Fehlerpfad in `mirrorCameraToLegacyDetailed` einen Fehlertext trägt, war
    damit bewiesen: die Einheit lieferte eine **gültige ID** (`mirrored = 1`),
    der Insert wurde nie erreicht, und `product_units` war unter dieser
    `product_id` **trotzdem** leer. Der einzige Pfad dahin ist der
    `if (existing)`-Zweig. Zwei Ursachen, beide vorher unreparierbar:
    (a) **Der Spiegel hängt unter einer anderen `product_id`** — der Mirror
    synchronisierte nur `label`/`status`/`notes`/`purchased_at`, **nie**
    `product_id`; einmal falsch verknüpft blieb es für immer falsch.
    (b) **Verwaiste `migration_audit`-Zeile** — `DELETE /api/admin/product-units`
    (Seriennummer im Kamera-Editor löschen) entfernte die `product_units`-Zeile,
    ließ die Audit-Zeile aber stehen; `findExistingMirror` prüfte nie, ob das
    Ziel noch existiert, und ein `update … .eq('id', <weg>)` auf **null Zeilen
    ist in Supabase kein Fehler** → galt als „gespiegelt". Fixes:
    (1) **`findExistingMirror` verifiziert die Zielzeile** und löscht eine
    verwaiste Audit-Zeile selbst → der Aufrufer legt den Spiegel regulär neu an.
    Greift an allen drei Aufrufstellen, also **Kameras UND Zubehör**; bei einem
    Lesefehler wird konservativ nichts gelöscht. (2) **`product_id` wird am
    bestehenden Kamera-Spiegel mitrepariert** (bewusst NUR Kameras — beim
    Zubehör fehlt ein verlässlicher Hint, eine `accessory_id`-Reparatur könnte
    ein Exemplar zwischen Zubehören verschieben). (3) Neuer Export
    **`dropMirrorAuditForLegacyId`** — `DELETE` von `product-units` UND
    `accessory-units` räumt die Brücke jetzt mit weg (Gegenrichtung zu
    `deleteMirror`), damit Fall (b) gar nicht erst entsteht. (4) Verschwindet
    die Zeile zwischen Verifikation und Update (Race), wird das **nicht** mehr
    als Erfolg verbucht, sondern fällt in den Insert. (5) `find-free-unit` hat
    einen eigenen Meldungs-Zweig für „gespiegelt, aber nicht auffindbar" —
    „konnte nicht angelegt werden" war dort schlicht falsch und hat die
    Diagnose zwei Runden lang in die falsche Richtung geschickt.
    ⚠️ **Bekannt, NICHT gefixt:** die Ueberlappungs-Query in `find-free-unit`
    prueft nur `bookings.unit_id`, nicht `bookings.cameras[].unit_id` — bei
    einer Multi-Kamera-Buchung koennen Kamera 2..n also uebersehen werden und
    die **vorgeschlagene** Seriennummer im Formular falsch sein. Doppelvergabe
    ist ausgeschlossen, weil die RPC beim tatsaechlichen Zuweisen `cameras[]`
    korrekt mitprueft.
  - **Bestands-Sync (Stand 2026-05-20):** `mirrorAccessoryToLegacy` (Insert)
    und `deleteMirror` (Delete) rufen jetzt `syncAccessoryQty` nach der
    Mutation — vorher blieb `accessories.available_qty` nach dem Loeschen
    einer Inventar-Einheit stale (Gantt zeigte „1 Stueck" obwohl 0 aktiv).
    Sammel-Zubehoer (`is_bulk=true`) wird in `syncAccessoryQty` selbst
    uebersprungen.
  - **Bestands-Drift-Check (Stand 2026-05-20, hart gehärtet 2026-05-26):**
    Endpoint `GET /api/admin/accessories/resync-qty` liefert eine
    **Dry-Run-Preview** aller Nicht-Bulk-Zubehoere, deren `available_qty`
    vom Soll abweicht. Der Sollwert ist **MAX(accessory_units,
    inventar_units)** — beide Welten werden gezaehlt, damit der Bestand
    nie unter den tatsaechlich existierenden Stand faellt. `POST {ids:[...]}`
    wendet `syncAccessoryQty` gezielt auf die ausgewaehlten Eintraege an.
    UI: Button **„Bestände prüfen"** auf `/admin/inventar` oeffnet Modal
    mit Drift-Tabelle (Aktuell / Alt-Welt-Count / Neu-Welt-Count / Sollwert
    / Δ / Status). Default-Auswahl haakt nur Eintraege an, die der Server
    als `safe_to_apply` markiert — beide Welten zaehlen identisch UND der
    Sollwert ist > 0. **Welten driften** (z.B. Inventar=3, accessory_units=0)
    wird sichtbar als amber Hinweis ausgewiesen, aber NICHT default
    angehakt — der Admin muss aktiv entscheiden, sollte vorher den
    Mirror-Backfill oder die Recovery laufen lassen. Backfill-Mirror-
    Endpoint macht bewusst **keinen** globalen Resync (war zu aggressiv).
  - **Bestand wiederherstellen (Stand 2026-05-26):** Recovery-Endpoint
    `GET/POST /api/admin/accessories/restore-qty-from-inventar` setzt
    `accessories.available_qty` auf **MAX(accessory_units, inventar_units)**
    — geht garantiert NIE nach unten. Wurde gebaut, nachdem ein User auf
    „Bestände prüfen" geklickt hat und der damalige Algorithmus
    (`current_qty = COUNT(accessory_units)`) den Bestand mehrerer Zubehoere
    auf 0 gesetzt hat, obwohl die Inventar-Einheiten in der neuen Welt
    `inventar_units` lebten und der Mirror in `accessory_units` leer war
    → Gantt zeigte alles als ausgebucht. UI: amber Button **„Bestand
    wiederherstellen"** im Wartung-Dropdown auf `/admin/inventar`.
    Default-Auswahl haakt nur Recovery-Faelle an (`diff > 0`); Eintraege
    mit negativem Δ (Bestand wuerde gesenkt) muss der Admin bewusst
    entscheiden.
  - **Wartung-Dropdown (Stand 2026-05-26):** Die 5 selten genutzten
    Reparatur-Tools auf `/admin/inventar` sind hinter einem **„Wartung
    ▾"-Dropdown** zusammengefasst (Mirror-Backfill, Bestand
    wiederherstellen, Bestaende pruefen, Codes aufraeumen, Verwaiste
    aufraeumen). Sichtbar im Haupt-Header bleiben nur `Code-Segmente` +
    `+ Manuell anlegen`. Header des Dropdowns erklaert: „Im Normalbetrieb
    nicht noetig. Greifen nur bei Daten-Drift, nach Migrationen oder im
    Recovery-Fall." Funktional unveraendert — jedes Tool behaelt sein
    eigenes Modal + Konfirmations-Dialog. Hintergrund: der DB-Drop des
    Hybrid-Modells bleibt aufgegeben (siehe „STRATEGIE-WECHSEL"-Notiz
    weiter oben), aber die Tools sind nur Reparatur-Werkzeuge und
    duerfen nicht den taeglichen Workflow visuell dominieren.
  - **`syncAccessoryQty` haertet jetzt gegen einseitige Welten
    (Stand 2026-05-26):** Helper liest zusaetzlich `inventar_units` und
    setzt `available_qty = MAX(legacy_count, inventar_count)`. Damit kann
    der naechste Aufruf (z.B. Mirror-Backfill, Unit-Insert, Unit-Delete)
    NIE mehr den Bestand unter den Stand der neuen Welt druecken, auch
    wenn der `accessory_units`-Mirror voruebergehend leer ist.
  - **Mirror-Drift pro Zubehoer sichtbar machen + ausmustern
    (Stand 2026-05-28):** Wenn `accessories.available_qty` (Gantt-Total)
    groesser ist als der echte Inventar-Bestand, lebt typischerweise eine
    verwaiste Zeile in `accessory_units` weiter (z.B. Inventar-Loeschung
    vor dem 2026-05-20-Sync-Fix). Auf der Zubehoer-Edit-Modal-Karte
    (`/admin/zubehoer`) erscheint dann automatisch ein amber
    Drift-Banner mit den drei Counts (Shop / Alt-Welt / Neu-Welt) +
    Button **„Mirror-Zeilen anzeigen"**. Modal listet alle
    `accessory_units`-Zeilen mit Exemplar-Code, Status und
    Inventar-Match (rot = ohne Pendant). Pro aktiver Zeile Button
    **„Ausmustern"** → ruft den bestehenden
    `PUT /api/admin/accessory-units` mit `status='retired'`, was
    automatisch `syncAccessoryQty` triggert → `available_qty` faellt
    auf den Inventar-Stand. **Kein Loeschen**: die Zeile bleibt in der
    DB, der QR-Code bleibt scanbar (Etikett auf alter Karte funktioniert
    weiter, falls das Stueck doch wieder auftaucht). Endpoint
    `GET /api/admin/accessories/legacy-mirror?accessory_id=...` ist
    rein lesend, Bulk-Zubehoer wird ignoriert (manuelle Mengenpflege).

### Set-Upgrade-Filter robust gegen interne Default-Items (Stand 2026-05-26)
Im Buchungsflow wird der Default-Eintrag einer Upgrade-Gruppe eines Sets (z.B.
„64 GB" Speicherkarte) aus der Anzeige ausgeblendet, sobald der Kunde die
Upgrade-Variante (z.B. „512 GB") aktiv waehlt. Vorher lief der Filter ueber
**String-Vergleich** der Item-Namen gegen die Base-Accessory-Namen aus
`dbAccessories`. Problem: `dbAccessories` kommt von `/api/accessories`, das
`internal=true` raussiebt. Set-Default-Items sind typisch intern (nur als
Set-Bestandteil sinnvoll, nicht einzeln buchbar) → `baseAcc` war `undefined`
→ Filter griff nicht → „64 GB" blieb in der Sidebar-Anzeige sichtbar, auch
wenn „512 GB" gewaehlt war.

Fix in zwei Lagen:
- **`GET /api/sets`** liefert zusaetzlich zu `accessory_items` ein neues
  Feld `accessory_items_detailed` mit `[{accessory_id, qty, name,
  upgrade_group, is_upgrade_base}]` pro Set-Eintrag. Quelle ist die
  `accessories`-Tabelle **inkl. interner Eintraege** (Service-Role-Read,
  kein internal-Filter — die Set-API hatte das schon vorher fuer
  `accMap`, jetzt um die zwei Upgrade-Spalten erweitert). Defensiver
  Schema-Fallback: fehlen `upgrade_group`/`is_upgrade_base` werden sie
  als `null`/`false` interpretiert.
- **`getFilteredSetItems` in `/kameras/[slug]/buchen`** filtert primaer
  ueber `accessory_items_detailed` per `(accessory_id, upgrade_group,
  is_upgrade_base)` — funktioniert auch wenn das Default-Accessory
  `internal=true` ist (es liegt ja in `accessory_items_detailed` mit
  drin, nicht in `dbAccessories`). Logik: Welche Upgrade-Gruppen hat der
  Kunde mit einer Nicht-Base-Variante belegt? Default-Items dieser
  Gruppen werden aus der Anzeige entfernt. Fallback auf den alten
  String-Vergleich bleibt fuer alte API-Antworten ohne das neue Feld
  (kein Daten-Verlust bei Cache-Race).

**Filter greift jetzt auch in Packliste/Übergabe/Retoure (Stand 2026-05-28):**
Der Anzeige-Filter im Kunden-Wizard war eine Sache, die **Server-Auflösung**
von `resolved_items` (gelesen von `/admin/buchungen/[id]`-Übergabe,
`/admin/versand/[id]/packen`, `/admin/retouren/[id]/pruefen`,
Druck-Packliste-HTML) und das Packliste-PDF (`/api/packlist/[bookingId]`)
hatten die Filterung nicht — eine Buchung mit Basic Set + 512-GB-Upgrade
zeigte die set-interne 128-GB-Karte trotzdem in Pack- und Übergabe-Listen.
Fix: GET `/api/admin/booking/[id]` baut jetzt `skipUpgradeGroups` aus den
**direkt gewählten** (Nicht-Set-) Accessory-IDs der Buchung (Lookup ihrer
`upgrade_group`) — gleiche Vorgehensweise wie `applyAccessoryComposition`
— und reicht sie an `resolveAccessoryItems` durch (das den Skip-Param
bereits seit dem Sets-im-Edit-Branch 2026-05-18 kennt). Greift nur, wenn
die Buchung sowohl ein Set ALS AUCH ein direktes Accessory enthält
(sonst kein Skip → keine Regression bei reinen Set- oder reinen
Einzel-Bookings). Packliste-PDF (`/api/packlist/[bookingId]`) hat eine
eigene, einfachere Auflösungs-Logik — dort wurde dieselbe Skip-Mechanik
inline ergänzt (Helper-Refactor bewusst vermieden, weil die PDF-Route
auch sonst nicht das `isFromSet`/Container-Modell von
`resolveAccessoryItems` mitbringt). Defensiv bei fehlender
`upgrade_group`-Spalte: kein Skip, Default-Verhalten 1:1 wie zuvor.

### Set-Expansion in Verfuegbarkeits-Check (Stand 2026-05-26)
`computeAccessoryAvailability` (`lib/accessory-availability.ts`,
`GET /api/accessory-availability`) las `accessory_items` einer Buchung
frueher 1:1 ohne Set-Expansion. Der Buchungsflow speichert Sets aber
als pseudo-accessory `{accessory_id: set_id, qty: 1}` — die echten
Einzelteile (z.B. „64 GB", „Ladekabel" im Basic Set) wurden nie als
belegt erkannt. Folge: ueberbuchbar, wenn viele Kunden dasselbe Set
buchen → der Kunden-Live-Kalender zeigt keine Knappheit, der Admin
merkt es erst beim Packen. Der Admin-Gantt
(`/api/admin/availability-gantt`) hatte die Expansion schon lange,
nur der Kunden-Pfad hinkte hinterher.

Fix: zwei neue Lade-Schritte vorab — `accessories` wird ohne
`available=true`-Filter geladen (inkl. interner Set-Defaults) und um
`upgrade_group`/`is_upgrade_base` erweitert, plus eine Map
`setItemsById` aus `sets`. Der Booking-Loop nutzt eine neue
Helper-Funktion `expandBookingToAccCounts(items)`:
  - Wenn `accessory_id` eine Set-ID ist → Einzelteile expandieren
    (qty multipliziert mit Set-qty).
  - Default-Item einer Upgrade-Gruppe wird **uebersprungen**, wenn
    dieselbe Buchung in derselben Gruppe eine Nicht-Base-Variante
    enthaelt (z.B. 64 GB im Set wird nicht gezaehlt, wenn der Kunde
    512 GB als Upgrade gewaehlt hat) — analog zum Anzeige-Filter
    `getFilteredSetItems`.
  - `accessory_unit_ids`-Pfad zaehlt zusaetzlich Set-Defaults aus
    `accessory_items` mit, falls die Buchungspipeline fuer die
    Set-Inhalte keine Units zugewiesen hat (typischer Fall: heutige
    `assignAccessoryUnitsToBooking` bekommt nur die Set-ID, keine
    Inhalte).
Defensiver Schema-Fallback bei fehlenden `upgrade_group`/
`is_upgrade_base`-Spalten: Lade-Retry ohne die Spalten → Override
greift einfach nicht, Set-Expansion laeuft unveraendert weiter.

Konsequenz: gibt es z.B. 3 64-GB-Karten und 5 Buchungen des Basic-
Sets ohne Upgrade, zeigt der Live-Kalender ab der 4. Buchung
„ausgebucht". Buchungen mit gewaehltem 512-GB-Upgrade zaehlen das
64-GB-Default NICHT mit (haben ja keinen Bedarf an einer
64-GB-Karte).
- **`supabase/recovery-after-drop.sql`** — Notfall: legt alte Tabellen wieder an,
  falls doch mal gedroppt wurde.

**GELÖSCHT (verwaister, aufgegebener Ansatz — Stand 2026-05-17):**
`scripts/migrate-buchhaltung.ts`, `scripts/verify-migration.ts`,
`supabase/buchhaltung-konsolidierung-drop.sql`,
`supabase/buchhaltung-konsolidierung-final-cleanup.sql` wurden aus dem Repo
entfernt (toter Code, nirgends referenziert, der Drop hätte lasttragende
Tabellen gelöscht → Buchungs-Engine bricht; ist schon einmal passiert, daher
existiert `recovery-after-drop.sql`). Git-History bewahrt sie, falls je
gebraucht. `recovery-after-drop.sql` bleibt als Notfall-Skript bestehen.

`supabase/buchhaltung-konsolidierung.sql` (reines Schema, idempotent, legt nur
neue Tabellen an) ist weiterhin ok/notwendig — nur die Daten-Migration + Drop
sind tot.

Aktiver Zwischenzustand: APIs/Libs nutzen `pickAssetsTable()` mit Fallback
assets_neu→assets. Mietvertrag liest WBW zuerst aus `inventar_units` (via
migration_audit-Lookup auf `product_units`) und faellt auf alte `assets`-Tabelle
zurueck. Die `pickAssetsTable`-Aufraeumung ist reine Code-Hygiene INNERHALB des
Hybrids (siehe „Welle 2+3"), kein Drop.

### Zubehör-Belegung: zugewiesene Exemplare verdrängten die gebuchte Menge (Stand 2026-08-31)

**Symptom:** Im Gantt (`/admin/verfuegbarkeit` → Zubehör) stand eine
Halterung mit 2 Stück bei „1/2 belegt", obwohl **zwei** Buchungen sie im selben
Zeitraum hatten (einmal direkt gewählt, einmal als Bestandteil eines Sets). Die
Position war damit im Kunden-Kalender weiter buchbar → **echte Überbuchung
möglich**, nicht nur eine falsche Anzeige.

**Ursache:** Beide Zähl-Stellen behandelten `bookings.accessory_unit_ids`
(konkret reservierte Exemplare) als **exklusiven Vorrang**: sobald EIN Exemplar
zugewiesen war, wurde der Rest der Buchung ignoriert. Nicht gezählt wurden
damit:
- **Sammel-Zubehör** (`is_bulk`) und jedes Zubehör, für das die RPC kein freies
  Exemplar fand (`missing`) — es gibt schlicht keine `accessory_units`-Zeile,
  die auf die Buchung zeigt.
- **Set-Inhalte** im Admin-Gantt (der Kunden-Pfad hatte dafür einen
  Sonder-Nachzähler, der Gantt nicht) — die Zuweisung bekommt nur die Set-ID als
  Pseudo-Zubehör, für die Inhalte entstehen keine Exemplare.

Der Sonder-Nachzähler des Kunden-Pfads hatte zusätzlich das umgekehrte Problem:
wurde ein Set beim **Bearbeiten** einer Buchung in Einzelteile aufgelöst und
diesen Teilen doch ein Exemplar zugewiesen, zählten sie **doppelt**.

**Fix — eine Regel an beiden Stellen** (`lib/accessory-availability.ts` +
`app/api/admin/availability-gantt/route.ts`):

> belegte Menge je Zubehör = **MAX**( zugewiesene Exemplare , gebuchte Menge aus
> `accessory_items` inkl. Set-Expansion ) — bewusst **nicht** die Summe.

Beide Werte beschreiben dieselbe Buchungsposition aus zwei Blickwinkeln, nicht
zwei getrennte Bedarfe. Fehlt ein Exemplar, trägt die gebuchte Menge; ist das
Exemplar da, ändert sich der Wert nicht. Damit ist der Prio-1/2/3-Kaskaden-Bau
in `accessory-availability.ts` entfallen (Legacy-`accessories[]` bleibt als
Quelle, wenn `accessory_items` leer ist).

**Wirkt in allen Konsumenten** von `computeAccessoryAvailability`:
Kunden-Buchungsflow, `/api/accessory-availability`, `/admin/buchungen/neu`,
Preisrechner (`computeQuote`), 48-h-Reservierung, Basis-Set-Gate +
Verfügbarkeits-Alerts — und im Gantt zusätzlich im **Sets-Tab** (dessen
Deckungs-Rechnung liest dieselben Route-Daten).

**Mitgefixt:** der Gantt markierte die Set-Zeile im Sets-Tab nur über das
Legacy-`accessories[]`-Array; ein Set in `accessory_items` bei gleichzeitig
vorhandenen Exemplaren blieb unmarkiert.

⚠️ **Bekannt, bewusst NICHT geändert:** Der Gantt kennt weiterhin keinen
Upgrade-Gruppen-Override (zählt das 64-GB-Default eines Sets auch dann, wenn der
Kunde auf 512 GB aufgerüstet hat) — der Kunden-Pfad tut das. Der Gantt zählt dort
also eher zu viel; siehe „Set-Expansion in Verfuegbarkeits-Check".

Keine Migration, kein Schema-Change.


### „Defekt"/„Wartung" senkt jetzt wirklich den buchbaren Bestand (Stand 2026-08-31)

**Symptom:** Ein Stück unter `/admin/inventar` auf **Defekt** gesetzt — Kalender
und Kunden-Verfügbarkeit boten es unverändert weiter an.

**Zwei unabhängige Ursachen, beide gefixt:**

**1. Zubehör — Bestand wurde nur beim Anlegen nachgezogen.**
`mirrorAccessoryToLegacy` (`lib/inventar-mirror.ts`) rief `syncAccessoryQty`
ausschließlich im **Insert**-Zweig. Der `if (existing)`-Zweig (= jede
Status-Änderung an einem bereits gespiegelten Stück) schrieb brav
`accessory_units.status = 'damaged'`, ließ `accessories.available_qty` aber auf
dem alten Wert stehen — und genau dieser Wert ist der Gesamtbestand für
Gantt, Kunden-Kalender, Preisrechner und Reservierung. Jetzt läuft der Sync
auch beim Update. `syncAccessoryQty` selbst war korrekt (zählt nur
`verfuegbar`/`vermietet` bzw. `available`/`rented`).

**2. Kameras — Bestand zählte kaputte Stücke mit.**
`getProducts()` (`lib/get-products.ts`) leitet `product.stock` live aus den
physischen Einheiten ab, filterte aber nur den jeweils *letzten* Status weg:
neue Welt `status != 'ausgemustert'`, alte Welt `status != 'retired'`. Eine
Kamera in **Wartung** oder **Defekt** zählte damit als buchbar — obwohl der
Gantt sie längst als nicht belegbar behandelt (`usableUnits` schließt
`maintenance`/`retired` aus). Jetzt beide Zählungen als **Positiv-Liste**:
`IN ('verfuegbar','vermietet')` bzw. `IN ('available','rented')` — identische
Regel wie beim Zubehör. Erlaubte Werte sind per CHECK-Constraint fest
(`verfuegbar|vermietet|wartung|defekt|ausgemustert`), NULL-Status waren durch
das bisherige `.neq(...)` ohnehin schon ausgeschlossen.

**Wirkt in:** Kunden-Kalender, harte Überbuchungssperre, Gantt-Gesamtbestand,
Verlängerung, `check-availability` — überall wo `product.stock` bzw.
`accessories.available_qty` gelesen wird.

⚠️ **Altbestand heilt nicht von selbst:** ein VOR dem Fix auf defekt gesetztes
Zubehör hat weiterhin den alten `available_qty`. Entweder den Status im
Inventar einmal neu speichern (löst den Sync aus) oder `/admin/inventar` →
„Wartung ▾" → **„Bestände prüfen"** laufen lassen und den Eintrag anhaken —
er ist dort **nicht vorausgewählt**, weil der Sollwert 0 ist. Kamera-Bestände
heilen sofort (Live-Zählung bei jedem Request).

⚠️ **Sammel-Zubehör (`is_bulk`) unverändert:** dort ist `available_qty` der
manuell gepflegte Lagerbestand, `syncAccessoryQty` fasst ihn bewusst nicht an.
Ein defektes Sammel-Stück muss der Admin per Mengenkorrektur abziehen.

**3. Nachtrag — der Sync hing komplett am Spiegel-Pfad.**
`mirrorAccessoryToLegacy` steigt an mehreren Stellen früh aus (kein
`produkt_id`, `tracking_mode='bulk'`, Insert-Fehler). Hing der Bestands-Sync
nur dort drin, blieb `available_qty` in genau diesen Fällen stehen. Zwei
Härtungen:
- **Direkt-Sync in der Route:** `PATCH /api/admin/inventar/[id]` ruft neu
  `syncAccessoryQtyForInventarUnit()` (löst `produkt_id` → `accessories` über
  `migration_audit` auf) **immer**, unabhängig vom Ergebnis des Spiegels.
- **Verwaisten Spiegel adoptieren:** existiert die `accessory_units`-Zeile,
  fehlt aber die `migration_audit`-Brücke, lief der Insert in einen
  `23505`-Konflikt und brach ab — **keine** Statusänderung erreichte je die alte
  Welt. Jetzt wird die Zeile bei Unique-Verletzung über
  `(accessory_id, exemplar_code)` gesucht, adoptiert (Status gezogen, Brücke neu
  angelegt) und der Bestand gesynct. Gegenstück zur bereits vorhandenen Heilung
  der umgekehrten Richtung in `findExistingMirror`.

⚠️ **Diagnose, wenn ein Stück trotzdem buchbar bleibt:** `/admin/zubehoer` →
Eintrag öffnen → das Drift-Banner zeigt **Shop / Alt-Welt / Neu-Welt**. Steht
Alt-Welt höher als Neu-Welt, lebt eine **verwaiste `accessory_units`-Zeile**
weiter (`syncAccessoryQty` nimmt `MAX(legacy, inventar)` und kann deshalb nicht
darunter fallen) → „Mirror-Zeilen anzeigen" → **Ausmustern**.

**4. Nachtrag — das komplette „Wartung ▾"-Menü war tot.**
Das Dropdown-Panel auf `/admin/inventar` hatte ein
`onClick={() => setOpen(false)}` auf dem Panel selbst. Jedes Wartungs-Tool
rendert sein Modal aber als **Kind genau dieses Panels** — der Klick auf einen
Tool-Button hat also im selben Tick das Panel geschlossen und damit das Tool
samt frisch geöffnetem Modal **unmountet**. Nach außen: „Button drücken, nichts
passiert." Betraf **alle fünf** Tools (Mirror-Backfill, Bestand
wiederherstellen, Bestände prüfen, Codes aufräumen, Verwaiste aufräumen), also
seit Einführung des Dropdowns (2026-05-26) das gesamte Reparatur-Menü.
Fix: das Auto-Close am Panel entfernt. Geschlossen wird das Menü weiterhin vom
Klick-außerhalb-Handler — Klicks im Modal zählen als „innerhalb"
(`closest('[data-maintenance-menu-root]')`, das Modal hängt im DOM darunter)
und lassen es bewusst offen.

⚠️ **Merksatz:** In diesem Dropdown darf nichts am Panel hängen, das die Kinder
unmountet — die Tools halten ihren eigenen Modal-State.

**5. Ein-Klick-Reparatur im Drift-Banner.**
Der Zubehör-Editor (`AccessoryUnitsManager`) hat im Welten-Drift-Banner einen
Button **„Bestand neu berechnen"** (ruft `resync-qty` für genau dieses
Zubehör) plus einen Hinweissatz für den Fall „Shop-Bestand höher als beide
Welten" inkl. des künftigen Werts. Spart den Umweg über das Wartungs-Menü, wo
der Eintrag zusätzlich **nicht vorausgewählt** ist, sobald der Sollwert 0 ist
(bewusster Schutz gegen versehentlichen Bestandsverlust).

**6. Vergangenheit wird nicht mehr gegen den heutigen Bestand gerechnet.**
Sobald der Bestand sinkt (Stück defekt/ausgemustert), färbte der Zubehör-Tab
**rückwirkend die gesamte Historie** rot mit „⚠ 1/0 überbucht" — obwohl die
Buchung damals sauber bedient wurde. Ursache: `getAccCellInfo` verglich
`count` auch für vergangene Tage mit dem **aktuellen** `available_qty`.
Jetzt: vergangene Tage bekommen den Typ **`past-booked`** (gedämpftes
Marineblau `#1e3a5f` wie im Sets-Tab), zeigen **nur die Anzahl** statt
`x/Bestand`, und `overbooked` ist dort hart `false`. Der Überbuchungs-Alarm
ist eine **Handlungs**-aufforderung — für die Vergangenheit gibt es nichts zu
tun. Tooltip + Detail-Fenster sagen das explizit
(„Vergangener Tag — N belegt", „Der heutige Bestand wird auf vergangene Tage
bewusst nicht angewendet").

⚠️ **Sichtbare Folge:** Belegte Vergangenheits-Tage sind im Zubehör-Tab nicht
mehr amber/rot, sondern gedämpft blau — Historie statt Verfügbarkeits-Aussage.
Der **Sets-Tab** hatte diese Trennung schon (`isPast ? null : getSetCellInfo`),
der **Kameras-Tab** rechnet nicht Bestand-gegen-Anzahl und ist unberührt.

Keine Migration, kein Schema-Change.


### Inventar-Löschen + Sammel-Zubehör-Autoinventar (Stand 2026-05-17)
Zwei Lücken im Inventar/Zubehör-Flow geschlossen:

- **Löschen-Aktion in der Inventar-Liste + Detailseite.** Der
  `DELETE /api/admin/inventar/[id]`-Endpoint existierte (lehnt `status='vermietet'`
  mit 409 ab, räumt via `deleteMirror()` die Legacy-Spiegel mit weg), hatte aber
  **keinen UI-Einstieg**. Jetzt: `/admin/inventar` hat eine „Aktion"-Spalte mit
  Löschen-Button pro Zeile (`stopPropagation` gegen den Row-Klick, disabled +
  Tooltip bei `vermietet`, 409-Handling). `/admin/inventar/[id]` hat eine
  „Gefahrenzone"-Section mit „Endgültig löschen" (Confirm, 409 → Inline-Fehler,
  Erfolg → Redirect auf `/admin/inventar`). Schutz unverändert serverseitig —
  vermietete Stücke bleiben unlöschbar.
- **Neues Sammel-Zubehör legt automatisch eine Bulk-Inventar-Einheit an.**
  Vorher schrieb `POST /api/admin/accessories` nur die `accessories`-Row; ein
  `is_bulk=true`-Zubehör tauchte nie unter `/admin/inventar` auf und hatte keinen
  Inventar-Code/Bestand. Jetzt: bei `is_bulk` ist im „Neues Zubehör"-Formular der
  **Inventar-Code Pflicht** (gleicher 4-Segment-Builder wie `/admin/inventar/neu`)
  + „Anfangsbestand". Der Server ruft nach dem Accessory-Insert
  `resolveProdukteId(supabase,'accessories',id,{autoCreate:true})` und legt eine
  `inventar_units`-Row an (`typ='zubehoer'`, `tracking_mode='bulk'`,
  `inventar_code`, `bestand=available_qty`, `status='verfuegbar'`,
  `beleg_status='beleg_fehlt'`). Defensiv: schlägt die Inventar-Anlage fehl
  (Migration fehlt / Code doppelt → 23505), bleibt das Zubehör erhalten und der
  User bekommt eine `warnings`-Meldung (bestehender Alert-Pfad in `handleCreate`).
- **Neuer Shared-Component `components/admin/InventarCodeBuilder.tsx`** —
  selbstverwaltender 4-Segment-Code-Builder (lädt code-segmente /
  seg3-suggestions / next-code-number selbst, meldet fertigen Code per
  `onChange`). `variant='dark'|'light'` für Theme. `/admin/inventar/neu` wurde
  auf diese Komponente umgestellt (lokaler `CodeBuilder` + seg-State + 3 Effekte
  dedupliziert, Verhalten 1:1), das Sammel-Zubehör-Formular nutzt sie mit
  `variant='light'`.

## Architektur-Übersicht (Stand 2026-04-16)

### Datenquellen — ALLES aus DB, keine statischen Fallbacks
- **Kameras:** `admin_config.products` → `getProducts()` (lib/get-products.ts) → `/api/products` → `ProductsProvider` + `useProducts()`
- **Zubehör:** `accessories` Tabelle → `getAccessories()` (lib/get-accessories.ts) → `/api/accessories` → `AccessoriesProvider` + `useAccessories()`
- **Sets:** `sets` Tabelle → `/api/sets`
- **Bilder:** Kommen über ProductsProvider (kein eigener API-Call mehr)
- **Statische Dateien** (`data/products.ts`, `data/accessories.ts`, `data/sets.ts`) enthalten nur noch **Typ-Definitionen** und **Hilfsfunktionen** (`getPriceForDays`, `getAccessoryPrice`, `getMergedSpecs`), KEINE Daten als Fallback.

### Zentralisierte Systeme

#### Brand-Farben-System (dynamisch aus DB)
- **`lib/brand-colors.ts`**: `getBrandStyle(brand, colors?)` → `{ color, bg, border }` inline Styles
- **`hooks/useBrandColors.ts`**: Hook lädt Farben aus `admin_settings` (key: `brand_colors`), cached
- **`components/BrandBadge.tsx`**: Wiederverwendbare Badge-Komponente
- **`components/admin/BrandColorManager.tsx`**: Ausklappbare Karte auf `/admin/preise/kameras` — Marken hinzufügen/löschen + Farben zuweisen (10 Presets + Color-Picker + Hex)
- **Speicherung:** `admin_settings.camera_brands` (Array) + `admin_settings.brand_colors` (Record<string, hex>)
- **Verwendet in:** ProductCard, ProductImageGallery, CompareBar, ProductPreview, alle Admin-Seiten (Kameras, Sets, Zubehör, Verfügbarkeit), Buchungsprozess, Set-Konfigurator, Vergleich, Favoriten

#### Business-Daten (BUSINESS Config)
- **`lib/business-config.ts`**: Zentrale Geschäftsdaten als Proxy-Objekt
- **Felder:** owner, street, zip, city, email, emailKontakt, phone, domain, url, iban, ibanFormatted, bic, bankName, paypalMe
- **Berechnete Properties:** fullAddress, addressLine, whatsappUrl, testUrl, paypalMeUrl(amount), tax.hinweis, tax.hinweisKurz, shipping.*, cancellation.*
- **Verwendung:** Invoice-Templates, AGB, Impressum, Stornierung, Email-Services, Vertrag-PDFs
- **DB-Override:** Kann aus `admin_settings.business_config` geladen werden via `setBusinessOverride()`

#### Format-Utilities
- **`lib/format-utils.ts`**: Zentrale Datum/Preis-Formatierung
- **Funktionen:** `fmtEuro()`, `formatCurrency()`, `fmtDate()`, `fmtDateShort()`, `fmtDateLong()`, `fmtDateTime()`, `fmtDateTimeShort()`, `isoToDE()`
- **Ersetzt** ~40 duplizierte lokale Funktionen in Admin/Kunden/API-Dateien

#### PriceInput-Komponente
- **`components/admin/PriceInput.tsx`**: Ersetzt `<input type="number">` in Admin-Preisfeldern
- **Features:** Komma als Dezimaltrennzeichen, 0 löschbar, `inputMode="decimal"` für Mobile-Tastatur
- **Verwendet in:** Kamera-Editor (Kaution, Preistabelle, perDayAfter30), Haftungs-Admin

### Dashboard-Aufgaben-Widget — Kanban-Board (Stand 2026-08-07)
Das „Aufgaben"-Widget (`ActionQueueWidget` in `components/admin/DashboardWidgets.tsx`)
ist von einer vertikalen Liste mit Bucket-Überschriften auf ein **Kanban-Board mit
4 Spalten** umgestellt (links→rechts, Konstante `BUCKET_LABELS`): **Heute · In 3
Tagen · In 7 Tagen · Später**. Jede Aufgabe ist eine **Karte** (`renderCard`): oben
Fälligkeitsdatum (spätestens, `dueDate`), dann die Aktion („was zu tun"), Kundenname,
Detailzeile (Produkt · Zeitraum bzw. Aufgabenbeschreibung), die 4 Status-Tags
(`StatusChips`) und **Schnell-Links** zu Kunde (`/admin/kunden/<user_id>`) + Buchung
(`/admin/buchungen/<id>`). Dafür liefert `GET /api/admin/dashboard-data` pro
`action_queue`-Item zusätzlich `user_id` (serverseitig ohnehin als `uid` vorhanden);
`QueueRow` wurde um `customerName`/`detail`/`dueDate`/`customerId`/`bookingId` erweitert
(ersetzt `title`/`subtitle`). `columns` = `rows` nach `bucket` gruppiert (Sortierung
Bucket→Datum→Dringlichkeit unverändert). Alle bestehenden Handler (`mark-shipped`,
`coord-done`, optimistisches Ausblenden via `doneIds`, `errorId`) + die Chip-/Soft-
Guard-Logik 1:1 übernommen. Board scrollt horizontal (Mobile: swipen), jede Spalte
vertikal (`maxHeight 440`); leere Spalte zeigt „—".
- **Versand-Schnell-Links (Stand 2026-08-07):** Karten von `delivery_mode='versand'`
  zeigen zusätzlich zu 👤 Kunde / 📄 Buchung: **🚚 Sendung** (Carrier-`tracking_url`
  → neuer Tab, sonst `/admin/sendungen`, sobald ein Tracking hinterlegt ist) und
  **↩ Retoure** (`return_tracking_url` → neuer Tab, sonst `/admin/retouren`, sobald
  ein Retourenlabel/-tracking existiert). `dashboard-data` liefert dafür
  `tracking_url` + `return_tracking_url` mit (`select('*')`); `QueueRow.extraLinks`
  trägt die Links, im Builder nur für Versand-Buchungen gefüllt.

### Dashboard-Aufgabe „Vertrag prüfen" (Stand 2026-09-01)
Sobald eine Bestellung reinkommt und der Kunde den **Mietvertrag unterschrieben**
hat, erscheint im „Aufgaben"-Widget (`/admin`) eine eigene Karte
**„📄 Vertrag prüfen"** in der Spalte **Heute** — die Prüfung hängt an keinem
Termin, sie ist sofort zu erledigen und blockiert Versand/Übergabe (der
„Geprüft"-Chip bleibt bis dahin amber/rot). Die Karte verschwindet automatisch,
sobald der Admin den Vertrag in der Buchung mit **„Alles okay (freigeben)"**
freigegeben hat (`bookings.contract_locked=true`).
- **Bedingung:** `contract_signed === true && contract_locked !== true` — pro
  Buchung eine zusätzliche Zeile im `bookingRows`-flatMap von
  `ActionQueueWidget` (`components/admin/DashboardWidgets.tsx`), Key
  `contract-<bookingId>`, `weight 1` (direkt nach Verifizierungen/Terminen,
  über den Standard-Buchungsaufgaben), `bucket 0` + leeres `dueDate` → Spalte
  „Heute", Anzeige „📅 sofort".
- **Links:** Aktions-Button → `/admin/buchungen/<id>#dokumente` (Reiter
  „Dokumente & E-Mail" mit Vertrags-PDF + Freigabe-Button), zusätzlicher
  Schnell-Link **„📄 Vertrag ansehen"** → `/admin/pdf-viewer?u=/api/rental-contract/<id>`.
  **Bewusst KEIN Ein-Klick-Freigeben im Dashboard** — die Freigabe ist
  unwiderruflich (`lock-contract` lehnt jedes Unlock mit 409 ab), der Admin
  soll den Vertrag vorher öffnen.
- **Migrations-Gate:** `GET /api/admin/dashboard-data` liefert pro Item neu
  `contract_lock_available` (= `'contract_locked' in row`, der Select ist
  `select('*')`). Fehlt die Migration
  `supabase/supabase-bookings-contract-locked.sql`, wäre `contract_checked`
  dauerhaft `false` und die Aufgabe **nie abhakbar** (`lock-contract` liefert
  503) → das Widget erzeugt sie dann gar nicht erst. **Die Aufgabe erscheint
  also erst NACH dieser Migration** (steht ohnehin unter „Noch offen").
- Keine neue Migration, kein Cron, keine Notification — reine Ableitung aus
  bereits geladenen Feldern.

### Dashboard-Aufgaben-Widget — Status-Übersicht pro Buchung (Stand 2026-06-14)
Jede Buchungszeile im „Aufgaben"-Widget (`ActionQueueWidget`) zeigt unter
Titel/Untertitel eine Reihe von **4 Status-Chips** (`StatusChips`): **Ausweis**
(Konto/ID verifiziert), **Vertrag** (unterschrieben), **Geprüft** (Vertrag
freigegeben = `contract_locked`/„Alles okay"), **Bezahlt**. Grüner Haken ✓ =
erfüllt, rotes ✗ = noch nötig. **Bei Abholung** (`delivery_mode!=='versand'`)
sind Vertrag/Geprüft kein harter Blocker (amber „!" statt rot, Tooltip „bei
Abholung möglich") — der Vertrag kann bei der Übergabe unterschrieben werden.
Sind alle vier grün, kann für den Versand gepackt werden. `GET
/api/admin/dashboard-data` reichert `action_queue.items` dafür an: Select auf
`bookings` ist `*` (max 50 Zeilen, robust gegen fehlende `contract_locked`-
Migration → undefined=false), plus Bulk-Lookup `profiles.verification_status`
der beteiligten `user_id`. Felder pro Item: `verified` (= `verification_gate_passed_at`
gesetzt ODER `profiles.verification_status==='verified'` — grün NUR wenn der Kunde
wirklich verifiziert ist bzw. der Admin das Gate freigegeben hat; NICHT mehr grün
nur weil die Buchung keine verzögerte Verifizierung verlangt),
`contract_signed`, `contract_checked` (= `contract_locked`), `paid`. Reine
Anzeige — keine Migration, kein Gating geändert.
- **`paid`-Quelle (Stand 2026-06-14):** in dieser Reihenfolge — (1) **Stripe-Abgleich**
  (`stripe_transactions` mit `match_status` `matched`/`manual` = echter, einer
  Buchung zugeordneter Zahlungseingang), (2) **Buchhaltung** (`invoices.status`/
  `payment_status` = `'paid'`), (3) **Fallback** abgeleitet aus
  `payment_intent_id`-Prefix + Status (NICHT `PENDING-`/`MANUAL-UNPAID-` und
  NICHT `awaiting_payment`/`pending_verification`). Bulk-Queries über die
  action_queue-Buchungs-IDs. So werden Buchungen, die in der Buchhaltung als
  „Bezahlt" geführt werden (aber noch einen `PENDING-`-Marker tragen), korrekt
  grün angezeigt.

### Dashboard-Aufgaben-Widget — Kunden-Verifizierung (Stand 2026-06-08)
Das „Aufgaben"-Widget auf `/admin` (`ActionQueueWidget` in
`components/admin/DashboardWidgets.tsx`) zeigt zusätzlich zu den Buchungs-
Aktionen jetzt **offene Kunden-Verifizierungen** — Kunden mit hochgeladenem
Ausweis (`profiles.verification_status='pending'`) als eigene Aufgabe mit
Direktlink auf `/admin/kunden/[id]` (Label „✅ Verifizieren", lila, höchste
Priorität `weight 0`, da der Versand an der Freigabe hängt).
`GET /api/admin/dashboard-data` liefert dafür `action_queue.verifications`
(`[{id, name, created_at}]`); die E-Mail wird nur per `listUsers` aufgelöst,
wenn es offene Prüfungen gibt (kein Call im Normalbetrieb, Name-Fallback).

**„Als versendet markieren"-Button im Aufgaben-Widget (Stand 2026-06-09):**
Buchungen im Status `preparing_shipment` („Wird versendet") zeigen im Aufgaben-
Widget statt des Pack-Workflow-Links jetzt einen grünen **Button „🚚 Als
versendet markieren"** (`QueueAction.kind='mark-shipped'`). Klick ruft den neuen
Endpoint **`POST /api/admin/booking/[id]/mark-shipped`** auf: setzt den Status
atomar (Pre-Status-Guard gegen Race) auf `shipped` + `shipped_at`, und
**verschickt die Versandbestätigung an den Kunden** (`sendShippingConfirmation`,
fire-and-forget) — mit Trackinglink, falls bereits eine Sendung an der Buchung
hinterlegt ist (z.B. Sendcloud-Etikett → `tracking_number`/`tracking_url`),
sonst **ohne** Tracking-Block. Akzeptiert nur Versand-Buchungen im Status
`preparing_shipment` oder `confirmed` (sonst 409/400). Permission via Prefix
`/api/admin/booking` → `tagesgeschaeft`. Audit `booking.ship`
(`source: 'dashboard_quick_action'`).
- **`sendShippingConfirmation` / `buildShippingEmail`** machen den
  Tracking-Block jetzt optional: `trackingNumber`/`trackingUrl`/`carrier` sind
  optional, ohne Tracking entfällt der „Sendung verfolgen"-Block + der
  entsprechende Einleitungssatz (Rest der Mail unverändert). Bestehende Aufrufer
  (`ship-booking`, Tracking-Edit in `/admin/buchungen/[id]`) übergeben weiter
  Tracking und sind unberührt.
- **Etikett-zuerst-Nudge:** Eine `preparing_shipment`-Buchung **ohne**
  hinterlegte `tracking_number` zeigt im Widget statt des Versand-Buttons zuerst
  **„🏷 Etikett erstellen"** (Link auf `/admin/retouren` = „Versand & Rückgabe",
  wo das Sendcloud-Etikett erstellt wird). Erst wenn ein Tracking hinterlegt ist,
  erscheint der **„🚚 Als versendet markieren"**-Button → so enthält die
  Versandbestätigung an den Kunden zuverlässig den Trackinglink. Dafür liefert
  `GET /api/admin/dashboard-data` `action_queue.items[].tracking_number` mit.
  (Mark-shipped ohne Tracking bleibt jederzeit über die Buchungsdetailseite
  möglich — der Nudge gilt nur fürs Dashboard.)
- Die erledigte Zeile wird optimistisch lokal ausgeblendet (`doneIds`-State,
  kein Parent-Reload), Busy-/Fehler-Zustand inline. Rest der Zeile bleibt ein
  Link auf die Buchungsdetailseite. Andere Status behalten ihre
  Navigations-Links (`kind='link'`, Default). Greift zusammen mit dem
  Auto-Status-Flip nach der 4-Augen-Kontrolle (siehe „Wochentag im Datum +
  Auto-Status …").

### Benachrichtigungssystem
- **DB-Tabelle:** `admin_notifications` (id, type, title, message, link, is_read, created_at)
- **API:** GET/PATCH `/api/admin/notifications`, POST `/api/admin/notifications/create`
- **Helper:** `createAdminNotification(supabase, { type, title, message?, link? })` in `lib/admin-notifications.ts`
- **UI:** `NotificationDropdown` in Admin-Sidebar-Footer + Mobile-Header, pollt mit Visibility-Pause + adaptivem Backoff (30 s → max 5 min bei Fehlern)
- **State-Sync (Stand 2026-05-20):** Beide Glocken (Mobile-Header + Sidebar-Footer) lesen aus einem gemeinsamen `NotificationsProvider` (`contexts/NotificationsContext.tsx`), der den State (`notifications`, `unreadCount`) und das Polling **einmal zentral** haelt. Mutationen (`markAsRead(id)` / `markAllRead()`) gehen ueber den Provider mit Optimistic Update — beide Counter sind sofort identisch, kein 30-s-Polling-Delay mehr. Frueher hatte jede `<NotificationDropdown>`-Instanz ihren eigenen `useState(unreadCount)` + eigenes Polling, dadurch waren die Counter auseinandergelaufen. Wrapper sitzt in `AdminLayoutClient` um den Layout-Tree (nicht auf Login/Blog/QR-/Scan-Standalone-Seiten, die haben kein Admin-Shell).
- **11 Events angeschlossen:**
  - `new_booking`: confirm-booking, confirm-cart, manual-booking, confirm-extension
  - `booking_cancelled`: cancel-booking, cron/auto-cancel
  - `new_damage`: damage-report
  - `new_message`: messages
  - `new_review`: reviews
  - `new_waitlist`: api/waitlist
  - `new_customer`: api/auth/express-signup (Stand 2026-05-13) — feuert nach Konto-Anlage. Permission-gefiltert auf `kunden`. Message enthaelt E-Mail (+Telefon falls angegeben), Link auf `/admin/kunden/[userId]`. Express-Signup ist seit dem Audit der einzige Pfad zur Konto-Anlage — `/registrierung` nutzt denselben Flow.
- **Typen mit Icons:** new_booking (cyan), booking_cancelled (rot), new_damage (amber), new_message (lila), new_customer (grün), overdue_return (rot), new_review (amber), payment_failed (rot), new_waitlist (cyan), blog_ready (grün), social_ready (lila), reel_ready (pink)

### Content-Review-Pushes (Stand 2026-04-27)
Drei zusaetzliche Notification-Typen feuern, sobald frisch generierter KI-Content auf Admin-Review wartet — Permission-gefiltert auf `content`. Idee: keine eigene UI noetig, lebt parasitaer auf der bestehenden Push-Pipeline (`createAdminNotification` → `sendPushToAdmins`).
- **`blog_ready`** (gruen, Doc-Icon) — aus `app/api/cron/blog-generate/route.ts` direkt nach Insert. Feuert wenn `postStatus !== 'published'` (also Semi-Modus `draft` ODER Zeitplan-Eintrag `scheduled`); im Voll-Modus (`postStatus='published'`) keine Push, weil bereits live. Link auf `/admin/blog/artikel/[id]`. Titel je nach Status (`Neuer Blog-Artikel zum Reviewen` vs. `Geplanter Blog-Artikel generiert`).
- **`social_ready`** (lila, Share-Icon) — aus drei Stellen, die einen `social_posts.status='draft'` erzeugen koennen: `app/api/cron/social-generate/route.ts`, `lib/meta/generate-plan-entry.ts` (manuelles Sofort-Generate aus Redaktionsplan) und `lib/meta/auto-post.ts` (Trigger nach Blog-Publish/neuem Produkt/Set/Gutschein). Nur im Draft-Modus, im `scheduled`-Modus (Voll-Auto-Post) keine Push. `auto-post.ts` hatte vorher einen TODO-Kommentar mit Misuse von `type: 'new_booking'` — gleichzeitig korrigiert. Link auf `/admin/social/posts/[id]`.
- **`reel_ready`** (pink, Film-Icon) — aus `lib/reels/orchestrator.ts` direkt nach dem critical-update wenn `newStatus === 'pending_review'`. Im `'rendered'`-Modus (preview_required=false) keine Push, weil dann Auto-Publish greift. Link auf `/admin/social/reels/[id]`.
- **Permission-Mapping** in `lib/admin-notifications.ts` → `TYPE_TO_PERMISSION`: alle drei auf `'content'` gemappt. Mitarbeiter mit Content-Permission kriegen die Push, Owner sowieso. Mitarbeiter ohne Content-Bereich (z.B. nur `tagesgeschaeft`) werden nicht gestoert.

### Eingehende Kunden-E-Mails — IMAP-Polling (Stand 2026-05-21)
Echte E-Mails von Kunden landen jetzt in `/admin/nachrichten` — gethreaded an
Buchung/Kunde, mit Push, und der Admin antwortet direkt aus dem Tool als echte
E-Mail. Dockt an das bestehende `conversations`/`messages`-Modell an (eine
gemeinsame Inbox für Konto-Nachrichten + echte E-Mails).

**Warum IMAP statt Webhook:** Resend Inbound hätte eine zweite Domain
(`inbound.cam2rent.de`) gebraucht → Resend Pro (20 $/Mon). Stattdessen holt ein
Cron alle 3 Min neue Mails per IMAP direkt aus dem Support-Postfach
`kontakt@cam2rent.de` (liegt bei All-Inkl, IMAP-Server `w0203d93.kasserver.com`)
— kostenlos, keine MX-Änderung, Postfach bleibt unberührt.
- **Migration `supabase/supabase-inbound-email.sql`** (idempotent): `conversations.customer_id`
  wird **nullable** (Sender ohne Kundenkonto erlaubt) + neue Spalten `customer_email`,
  `customer_name`, `source TEXT DEFAULT 'account' CHECK (account|email)`,
  `email_message_id`. `messages` bekommt `body_html`, `email_message_id`,
  `email_in_reply_to` + Partial-Unique-Index auf `email_message_id` (Dedupe).
  Neue Tabelle `message_attachments` (RLS service-role-only). Bestehende RLS
  unverändert — `auth.uid() = customer_id` matcht NULL nie, E-Mail-Konversationen
  ohne Konto sind admin-only.
- **Cron `GET/POST /api/cron/inbound-email-poll`** (`verifyCronAuth` +
  `acquireCronLock`): verbindet per `imapflow` mit dem IMAP-Server aus
  `INBOUND_IMAP_HOST` (All-Inkl `w0203d93.kasserver.com`; Default `imap.gmail.com`),
  holt neue Mails seit der zuletzt verarbeiteten UID (Zustand in
  `admin_settings.inbound_email_imap_state` — verändert NICHT den Lesestatus),
  parst mit `mailparser`. Erster Lauf „stellt scharf" (Bestand wird nicht
  rückwirkend importiert). Automatisierte Mails (Newsletter/Bounce/Auto-Reply per
  Header `List-*`/`Auto-Submitted`/`Precedence`) + Mails von `@cam2rent.de`
  (eigene System-/Report-Mails) werden übersprungen. Max 50 Mails/Lauf.
- **`lib/inbound-email.ts`** kapselt Transport-Format + DB-Logik:
  `parseImapMessage()`, `isAutomatedEmail()`, `processInboundEmail()`. Threading
  in `processInboundEmail`: `In-Reply-To` → Buchungsnummer im Betreff
  (`C2R-YYWW-NNN`-Regex) → offene Konversation gleicher `customer_email` → neue
  Konversation `source='email'`. Absender wird gegen `auth.users` aufgelöst —
  Treffer setzt `customer_id` (Thread erscheint dann auch im `/konto`). Anhänge:
  Magic-Byte-Check (`lib/file-type-check.ts`), Bucket `email-attachments`, nicht
  erkannte Typen als `application/octet-stream`. Feuert `new_message`-Notification
  (Permission `kunden`).
- **Admin-Antwort:** `POST /api/admin/nachrichten/[conversationId]` sendet bei
  `source='email'` eine **echte E-Mail** via `sendInboundReply()` (`lib/email.ts`)
  — `In-Reply-To`/`References` aus der letzten Kundenmail; `Reply-To` ist der
  `sendAndLog`-Default `ADMIN_EMAIL` (= `kontakt@cam2rent.de`), damit
  Kundenantworten dort landen und der IMAP-Cron sie wieder erfasst. Bei
  `source='account'` unverändert `sendNewMessageNotificationToCustomer`.
  `sendAndLog()` akzeptiert jetzt optional `replyTo` + `headers` und gibt die
  Resend-Message-ID zurück.
- **Admin-UI** (`/admin/nachrichten`): Kanal-Badge (📧 E-Mail / 💬 Konto),
  HTML-Mailinhalt per Button in sandboxed `<iframe sandbox="">` (kein JS),
  Anhänge als Download-Links über `GET /api/admin/message-attachment-url?id=`
  (Permission `kunden`, Signed-URL 5 Min).
- **Live-Vorschau der E-Mail-Antwort (Stand 2026-07-07):** Der Chat zeigte beim
  Tippen nur den Rohtext, verschickt wird aber die gestylte Cam2Rent-Mail (Header/
  Footer/Grußformel via `sendInboundReply`). Neuer Augen-Toggle neben dem
  Eingabefeld (nur bei `source='email'`) blendet unter dem Input eine
  Live-Vorschau in einem sandboxed `<iframe srcDoc>` ein, die beim Tippen
  (450 ms Debounce) aktualisiert. Quelle: neuer Endpoint **`POST
  /api/admin/nachrichten/[conversationId]/preview`** (`{ body } → { html,
  subject }`), der `renderEmailPreview(sendInboundReply, …)` im Capture-Modus
  aufruft → **byte-genau die echte E-Mail**, kein Versand/kein `email_log`.
  Auth + `mayAccess` (Owner alle / Mitarbeiter eigene+unzugeordnete) wie die
  Reply-Route, nur für E-Mail-Konversationen. Vorschau-State wird beim
  Konversationswechsel zurückgesetzt. Reine Anzeige — POST-Reply-Pfad
  unverändert.
- **Antworten lesbar formatiert — Mehrzeilen-Eingabe + Absätze (Stand 2026-08-25):**
  Das Antwortfeld in `/admin/nachrichten` war ein einzeiliges `<input>` — der
  Admin konnte gar keine Umbrüche tippen, und `sendInboundReply` machte aus dem
  Text stumpf `\n → <br>`. Ergebnis: jede Antwort kam beim Kunden als eine
  Textwand an (Angebots-Blöcke ohne Einrückung, keine Absätze). Jetzt:
  - **UI:** `<textarea>` statt `<input>`, wächst mit dem Text (max. ~240 px, dann
    scrollt es) und wird nach dem Senden per `replyRef` wieder klein gesetzt.
    **Enter = neue Zeile**, **Strg/⌘ + Enter (oder Button) = senden** (vorher
    schickte Enter sofort ab) — Hinweiszeile unter dem Feld erklärt das.
    Button-Reihe auf `alignItems:'flex-end'`, damit Senden-/Vorschau-Button bei
    mehrzeiligem Feld unten bleiben.
  - **Mail-HTML:** neuer Export `formatPlainTextBody(body)` in `lib/email.ts` —
    **Leerzeile = neuer Absatz** (`<p style="margin:0 0 14px">`), einzelner
    Umbruch = `<br>`, führende Leerzeichen bleiben als `&nbsp;` erhalten
    (eingerückte Angebots-/Preis-Blöcke aus dem Preisrechner behalten ihre Form),
    `http(s)`-Links werden klickbar (Satzzeichen am Ende bleiben außerhalb des
    Links). Escaping (`h()`) passiert **vor** dem Verlinken → XSS-sicher.
    Genutzt in `sendInboundReply` (echte E-Mail-Antwort + „Neue Nachricht" an
    Gäste); die Live-Vorschau zeigt dasselbe Ergebnis, weil sie über
    `renderEmailPreview(sendInboundReply, …)` läuft. Keine Migration, kein
    API-Change.
- **E-Mail-Verlauf lesbar: Zitat wird eingeklappt + Layout-Fixes (Stand 2026-09-01):**
  Eingehende E-Mails schleppen den kompletten Verlauf im `messages.body` mit
  (`>`-Zeilen, „Am … schrieb …:", „Il giorno … ha scritto:", Outlook-Kopfblock).
  Das Tool zeigte das roh — die eigentliche Kundenfrage ging in einer Zitat-Wand
  unter. Neu:
  - **`lib/email-quote.ts`** (pure, 15 Unit-Tests in
    `lib/__tests__/email-quote.test.ts`): `splitQuotedReply(body)` trennt
    „neu geschrieben" von „zitierter Verlauf" (Trennlinien, Einleitungszeilen
    de/en/it/fr/es, Outlook-Kopfblock, reiner `>`-Block ab 60 % Zitatanteil),
    `stripQuoteMarkers()` entfernt die `>`-Präfixe, `previewFromBody()` liefert
    die einzeilige Listen-Vorschau. **Bewusst konservativ:** ohne eindeutiges
    Zitat oder wenn der neue Teil leer wäre (reine Weiterleitung), wird der
    komplette Text als Nachricht gezeigt — lieber zu viel als eine versteckte
    Kundenfrage. Rein lesend, die gespeicherten Daten bleiben unangetastet.
  - **Neue Sub-Komponente `MessageItem`** in `app/admin/nachrichten/page.tsx`
    (aus dem `messages.map`-Block extrahiert): zeigt nur den neuen Teil, das
    Zitat liegt hinter „▾ Zitierter Verlauf". Dazu **Tages-Trenner** im Verlauf,
    Uhrzeit statt Datum+Uhrzeit an der Blase, breitere Blasen (94 % mobil /
    80 % Desktop), Label „Originalansicht (HTML)".
  - **Listen-Vorschau ohne Zitat:** `GET /api/admin/nachrichten` schneidet nicht
    mehr stumpf die ersten 100 Zeichen ab, sondern nimmt `previewFromBody(…, 140)`
    (nur der neue Teil, einzeilig) — die Liste zeigt jetzt zweizeilig echten
    Inhalt statt mitzitierter Altlast.
  - ⚠️ **Bug gefixt — alle Threads erschienen in der Liste als „💬 Konto" von
    „Unbekannt"** (auch reine E-Mail-Threads, deren Detailansicht Name + Adresse
    korrekt zeigte): der Select fiel bei einer fehlenden Spalte **direkt** auf den
    minimalen Spaltensatz durch, in dem `source`/`customer_name`/`customer_email`
    fehlen. Jetzt läuft ein **gestufter Fallback**, der zuerst den
    `deleted_at`-Filter und die KI-Spalten aufgibt und erst zuletzt die
    E-Mail-Spalten (Reihenfolge: ai+filter → filter → ai → base → base ohne
    Postfach-Spalten → minimal). Betraf u. a. Umgebungen ohne die noch offenen
    Migrationen `supabase-inbound-email-per-employee.sql` / KI-Auto-Reply.
  - **Mobile-Layout:** Der „✏️ Neue Nachricht"-Button klebte über der
    Überschrift (Header war `space-between` ohne `flexWrap`) und der Filter-Reiter
    „KI-Entwürfe" war rechts abgeschnitten → Header umbruchfähig, Pills
    horizontal scrollbar. Ist eine Konversation geöffnet, blendet sich der
    **Seiten-Kopf (Zurück/Titel/Buttons/Filter) auf dem Handy komplett aus** und
    der Verlauf bekommt den ganzen Bildschirm (max. 58 vh statt fixer 380 px,
    kleineres Seiten-Padding). Desktop unverändert.
  Keine Migration, kein API-Vertrag geändert (nur der Inhalt von
  `last_message.body` ist jetzt bereinigt).
- **„Neue Nachricht"-Button (Stand 2026-06-22):** Button oben rechts im Header
  von `/admin/nachrichten` öffnet ein Compose-Modal (`ComposeModal` lokal in
  `app/admin/nachrichten/page.tsx`): Kunde aus der Liste suchen/wählen (lädt
  `GET /api/admin/kunden`, nur Einträge mit E-Mail) ODER freie E-Mail-Adresse +
  Name für Gäste eingeben, dann Betreff + Nachricht. Sendet an das bereits
  bestehende `POST /api/admin/nachrichten` (Konto-Pfad via `customer_id` →
  `source=account` + Benachrichtigung; Gast-Pfad via `customer_email` →
  `source=email` + echte E-Mail). Nach Erfolg wird die Konversationsliste neu
  geladen und die neu angelegte Konversation (sofern `conversation.id`/
  `conversation_id` zurückkommt) automatisch geöffnet. Reine UI-Ergänzung — die
  POST-Route ist unverändert (kam mit „Kunde direkt aus Buchungsdetails
  anschreiben").
- **E-Mail-Typen:** `inbound_received` + `inbound_reply` in `email_log` +
  `/admin/emails`-Katalog. Audit: `inbound_email.received`, `nachricht.email_reply`.
- **Pro-Mitarbeiter-Zuordnung** (Migration `supabase/supabase-inbound-email-per-employee.sql`):
  Jeder Mitarbeiter kann unter `/admin/einstellungen/mitarbeiter` eine eigene
  Postfach-Adresse (`admin_users.inbox_address`, typisch ein **Alias** des
  Support-Postfachs) bekommen. `processInboundEmail` matcht das An-/Cc-/
  Delivered-To-Feld der Mail gegen `inbox_address` (`findAdminUserByInboxAddress`)
  und setzt `conversations.assigned_admin_user_id` + `conversations.inbox_address`.
  In `/admin/nachrichten` sieht ein **Mitarbeiter nur seine eigenen +
  unzugeordnete** Konversationen, der **Owner alle** (Filter im GET +
  Ownership-Check im Detail-/Attachment-Endpoint). Admin-Antwort geht bei
  zugeordneter Konversation **von der Mitarbeiter-Adresse** raus (`sendAndLog`
  bekam optionales `from`; nur akzeptiert wenn auf `@cam2rent.de`). `inbox_address`
  ist bewusst NICHT Teil des Login-kritischen `SELECT_COLS` in `lib/admin-users.ts`
  — die Helper `getInboxAddressMap`/`setInboxAddress`/`findAdminUserByInboxAddress`
  sind defensiv (fehlende Migration → no-op). Conversation-Insert im Cron retryt
  ohne die beiden Felder, falls nur diese Migration aussteht.
- **Spam-Filter + Loeschen (Stand 2026-05-25):** Drei Verbesserungen am
  Admin-Inbox-Tool, alle ohne neue Migration (`conversations.deleted_at`
  ist seit Aufgabe-6-Soft-Delete-Migration vorhanden).
  - **`isAutomatedEmail()` erweitert** in `lib/inbound-email.ts`: zusaetzlich
    zu den RFC-Headern (List-*, Auto-Submitted, Precedence) werden jetzt
    DMARC-/Feedback-Header (`X-DMARC-Report`, `Feedback-Type`,
    `Content-Type: multipart/report; report-type=feedback-report`),
    technische Absender-Localparts (`noreply`, `no-reply`, `donotreply`,
    `mailer-daemon`, `postmaster`, `daemon`, `dmarc-noreply`,
    `noreply-dmarc-support`, `abuse`, `bounce`, `bounces`) und eindeutige
    Subject-Pattern (`dmarc aggregate report`, `report domain:`,
    `aggregate report`, `mail delivery failed`,
    `delivery status notification`, `undelivered mail returned to sender`,
    `undeliverable:`, `auto reply`, `out of office`, `abwesenheitsnotiz`,
    `automatische antwort`) erkannt. Diese Mails werden im IMAP-Cron
    weiter still geskippt — landen also gar nicht erst in der DB.
    Konservativ gehalten, damit echte Kundenfragen mit Woertern wie
    „Frage"/„Antwort" im Betreff nicht raus fallen.
  - **Konversation loeschen (Einzel + Bulk):** Neuer
    `DELETE /api/admin/nachrichten/[conversationId]` macht
    Soft-Delete via `conversations.deleted_at = now()`, faellt bei
    fehlender Migration auf Hard-Delete (CASCADE) zurueck. Neuer
    `POST /api/admin/nachrichten/bulk` mit `{ action: 'delete',
    ids: [...] }` (max 100) fuer Massenloeschung. GET-Liste filtert
    `is('deleted_at', null)` (Retry ohne Filter wenn Spalte fehlt).
    Frontend: Loesch-Button im Detail-Header (Confirm-Dialog),
    Bulk-Checkbox pro Card + Sticky-Bulk-Bar oben mit Counter +
    „Loeschen" / „Auswahl aufheben" + „Alle auswaehlen" pro Filter.
    Audit-Aktionen `nachricht.delete` + `nachricht.bulk_delete`
    in `ACTION_LABELS` registriert.
  - **Mobile-Layout repariert:** Vorher war die Liste auf festen 320px,
    der Detail-Bereich rutschte komplett aus dem iPhone-Viewport (User
    konnte E-Mails am Handy nicht lesen). Jetzt: `useEffect` +
    `window.matchMedia('(max-width: 767px)')` setzt `isMobile`-State.
    Auf Mobile wird **entweder** Liste **oder** Detail angezeigt —
    Klick auf Card oeffnet das Detail (bildschirmfuellend), ein
    Zurueck-Pfeil (`←`) im Detail-Header schliesst es wieder. Desktop
    bleibt 1:1 Side-by-Side wie zuvor.
- **Go-Live TODO:** siehe „Noch offen".

### Kundenanfragen automatisch beantworten — KI mit Freigabe-Netz (Stand 2026-08-28)
Jede eingehende Kundenanfrage (echte E-Mail **und** Konto-Nachricht) wird von
Claude gelesen, gegen die **echten Shop-Daten** beantwortet und dann entweder
**automatisch versendet** (einfache Standardfrage) oder als **Entwurf** zur
Freigabe in `/admin/nachrichten` gelegt. Modus: **Hybrid** (vom Owner gewählt) —
umstellbar auf „nur Entwürfe".

**Kern-Invariante:** Alles, wo Geld, Vertrag, Schaden oder Eskalation dranhängt,
geht NIEMALS automatisch raus — auch nicht bei 100 % Confidence und auch nicht,
wenn jemand die Kategorie in die Whitelist einträgt (`NIEMALS_AUTOMATISCH` in
`lib/ai/auto-reply-config.ts` wird im Sanitizer UND im Gate erzwungen).

- **Migration `supabase/supabase-ai-auto-reply.sql`** (idempotent, additiv):
  `conversations.ai_draft`/`ai_draft_meta`/`ai_draft_created_at`/
  `ai_last_auto_reply_at`/`ai_auto_reply_count` + `messages.ai_generated` +
  Teilindex auf offene Entwürfe. **Ohne Migration läuft das Nachrichten-Tool
  exakt wie vorher** — alle Schreib-/Lesepfade fangen die fehlenden Spalten ab
  (Entwurf wird nicht gespeichert → `skipped`, kein Hard-Fail).
- **Config** `admin_settings.ai_reply_config` (`lib/ai/auto-reply-config.ts`,
  `loadAiReplyConfig`): `{ enabled, mode: 'hybrid'|'draft_only', channels:
  {email, account}, confidence_min (0.5–1, Default 0.8), auto_categories,
  max_auto_replies_per_thread (Default 2), max_auto_replies_per_day (Default
  30), extra_context }`. `normalizeAiReplyConfig` ist pure + getestet und
  **filtert gesperrte Kategorien aus der Whitelist heraus**. Admin-UI:
  `components/admin/AiReplySection.tsx` unter Einstellungen → Allgemein →
  Betrieb (Sektion 6c). Zum Abschalten des Auto-Versands genügt
  `mode: 'draft_only'`, zum Abschalten des ganzen Features `enabled: false`.
- **Wissensbasis** `lib/ai/kundenanfrage-kontext.ts` → `shopWissensbasis()`
  baut die Fakten **live aus der DB**: Kameras mit Preisen für 1/3/7/14 Tage +
  Kaution + Bestand + Specs (`getProducts`/`getPriceForDays`), buchbares
  Zubehör, Sets, Versandkosten inkl. Gratis-Schwelle (Express kostet IMMER
  extra), Haftungsschutz-Staffel + Höchstbetrag der Ersatzpflicht
  (`getEigenbeteiligung`), Storno-Staffel aus der einen Quelle
  (`describeCancellationTiers`), Puffer-/Vorlauftage, Kontaktdaten.
  `buchungsKontext()` ergänzt die letzten 5 Buchungen des Anfragenden
  (Status, Zeitraum, Lieferart, Tracking, Vertrag unterschrieben ja/nein) —
  aufgelöst über `user_id`, sonst E-Mail, sonst `booking_id` der Konversation.
  **Findet sich keine Buchung, bekommt die KI das ausdrücklich gesagt** und
  darf keine buchungsbezogene Auskunft geben. Alle Blöcke best-effort: fällt
  eine Quelle aus, fehlt nur dieser Block.
- **Antwortgenerator** `lib/ai/kundenanfrage-antwort.ts` (Claude Sonnet 4.6,
  API-Key wie überall aus `admin_settings.blog_settings.anthropic_api_key`).
  Liefert JSON: `kategorie`, `confidence`, `braucht_mensch`, `antwort`,
  `interne_notiz`. Der Prompt verbietet ausdrücklich: erfundene Preise/Termine/
  Fristen, Zusagen zu Erstattung/Kulanz/Rabatt, Aussagen zu Schadensfällen und
  Rechtsfragen, Auskunft zu nicht gelisteten Buchungen. Wortwahl-Leitplanken
  („Basis-/Premium-Haftungsschutz", nie „Versicherung", „Höchstbetrag der
  Ersatzpflicht") sind Teil des System-Prompts. **Prompt-Sicherheit:** der
  Kundentext landet ausschließlich im User-Turn und läuft vorher durch
  `sanitizePromptInput` (der Verlauf ist auf die letzten 10 Nachrichten
  begrenzt).
- **Gates** `lib/ai/auto-reply-gates.ts` (pure, 36 Unit-Tests) — fünf
  unabhängige Schichten, jede kann allein den Auto-Versand verhindern:
  (1) Feature/Modus/Kanal aus der Config, (2) harte Kategorie-Sperrliste,
  (3) Selbsteinschätzung der KI (`confidence_min` + eigenes `braucht_mensch`),
  (4) **Stichwort-Abgleich im Kundentext** (`ESKALATIONS_BEGRIFFE`: Geld,
  Schaden/Verlust, Recht, Unzufriedenheit, Wunsch nach einem Menschen,
  Paketprobleme) — greift unabhängig davon, wie die KI die Anfrage einsortiert
  hat, (5) Mengen-/Schleifenschutz pro Thread und pro Tag.
- **Schleifenschutz gegen Roboter-Pingpong** (drei Ebenen): `isAutomatedEmail`
  im IMAP-Cron filtert Auto-Mails schon vor dem Speichern; zusätzlich prüft
  `istWahrscheinlichAutoNachricht` den Text im Thread; und die versendete
  Antwort trägt selbst **`Auto-Submitted: auto-replied` +
  `X-Auto-Response-Suppress: All`** (neuer Parameter `autoReply` an
  `sendInboundReply`), damit Abwesenheitsnotizen der Gegenseite nicht
  zurückschreiben. Dazu deckelt `max_auto_replies_per_thread` (Default 2)
  jeden Thread.
- **Orchestrator** `lib/ai/auto-reply.ts` → `verarbeiteKundenanfrage(supabase,
  {conversationId, kanal, nurEntwurf?})`. **Wirft nie** — im Fehlerfall bleibt
  die Anfrage einfach unbeantwortet liegen (wie vorher). Verarbeitet nur, wenn
  die **letzte** Nachricht vom Kunden ist und die Konversation offen ist.
  Auto-Pfad: `messages`-Zeile mit `ai_generated=true` (defensiver Insert-Retry
  ohne die Spalte) → `last_message_at` → Zähler hoch → Zustellung (E-Mail über
  den bestehenden `sendInboundReply`-Pfad inkl. `In-Reply-To`; Konto über
  `sendNewMessageNotificationToCustomer`). Entwurf-Pfad: `ai_draft` +
  `ai_draft_meta` speichern + Push. Audit: `nachricht.ai_auto_reply` /
  `nachricht.ai_draft`.
- **Eingehängt an drei Stellen** (alle non-blocking): IMAP-Cron
  `inbound-email-poll` nach erfolgreichem `processInboundEmail` (Response um
  `ai_sent`/`ai_draft` erweitert), `POST /api/messages` (neue Konto-Anfrage)
  und `POST /api/messages/[conversationId]` (Konto-Folgeantwort). Der Kunde
  wartet nie auf die Generierung.
- **Admin-UI** (`/admin/nachrichten`): lila **Entwurfs-Karte** über dem
  Antwortfeld mit Kategorie, Sicherheit in %, **Begründung warum nicht
  automatisch gesendet wurde**, interner KI-Notiz und drei Aktionen —
  „Übernehmen & prüfen" (lädt den Text nur ins Eingabefeld, **sendet nicht**),
  „Neu erzeugen" (`nurEntwurf: true` → löst garantiert keine Mail aus),
  „Verwerfen". Dazu: Badge **✨ Entwurf** in der Konversationsliste, neuer
  Filter-Reiter **„KI-Entwürfe (N)"**, und automatisch versendete Nachrichten
  tragen im Verlauf **🤖 automatisch**. Antwortet der Admin selbst, verwirft
  der Server den offenen Entwurf mit.
- **Endpoint** `POST /api/admin/nachrichten/[conversationId]/entwurf`
  (`{action: 'discard'|'regenerate'}`) — Permission über den bestehenden
  Prefix `/api/admin/nachrichten` (→ `kunden`), plus Ownership-Check wie in der
  Reply-Route (Owner alles, Mitarbeiter eigene + unzugeordnete).
- **Zwei neue Benachrichtigungs-Typen** in `lib/notification-types.ts`:
  `ai_reply_draft` (Entwurf wartet) + `ai_reply_sent` (automatisch
  beantwortet), beide Permission `kunden` → greifen automatisch in die
  Pro-Mitarbeiter-Push-Einstellungen. Icons im `NotificationDropdown`,
  Whitelist in `notifications/create` ergänzt.
- **Terminologie-Guard:** `lib/ai/kundenanfrage-antwort.ts` +
  `kundenanfrage-kontext.ts` stehen mit Begründung in der
  `VERSICHERUNG_ALLOWLIST` bzw. `EIGENBETEILIGUNG_ALLOWLIST`
  (`lib/__tests__/widerruf-consistency.test.ts`) — die Prompts müssen die
  Wörter nennen, um sie der KI zu verbieten. „Selbstbeteiligung" bleibt
  **clean** (der Prompt ist positiv formuliert).
- **Werkzeuge: die KI prüft Verfügbarkeit + Preis selbst (Stand 2026-08-28).**
  Die Wissensbasis kennt nur Listenpreise und den Gesamtbestand — ob an einem
  konkreten Datum wirklich etwas frei ist und was die Bestellung am Ende
  kostet, steht dort nicht. Deshalb bekommt die KI über Anthropic Tool Use ein
  **lesendes** Werkzeug `pruefe_angebot` (`lib/ai/kundenanfrage-tools.ts`):
  Kameramodell + Zeitraum + Menge + Lieferart + Haftungsschutz rein, raus geht
  das Ergebnis von **`computeQuote`** (`lib/quote.ts`) — also exakt derselben
  Funktion wie der Admin-Preisrechner. Damit sind Verfügbarkeit (via
  `findCameraOverbookingConflict`, inkl. Cart-Holds + Reservierungen) und
  Preis (Miete, Haftungsschutz, Versand inkl. Gratis-Schwelle, Kaution) per
  Konstruktion identisch mit dem, was der Kunde im Shop sähe.
  - **Modell-Auflösung** tolerant (exakt → Teilstring → Wort-Überlappung);
    kein Treffer → die KI bekommt die Liste der echten Modellnamen zurück und
    fragt nach, statt zu raten.
  - **Tool-Loop** in `generiereKundenAntwort`: `stop_reason === 'tool_use'` →
    alle Aufrufe **parallel** ausführen → alle `tool_result` in EINER
    Nutzernachricht zurück (sonst stellt das Modell parallele Aufrufe ein) →
    erneut fragen. Gedeckelt auf `MAX_TOOL_RUNDEN = 4` (Kosten-/Schleifenschutz).
  - **Heutiges Datum** steht im User-Turn, sonst kann die KI „1.11." nicht
    einordnen; Datum ohne Jahr = nächstes zukünftiges Vorkommen. Vergangene
    Zeiträume liefern einen Hinweis statt einer Verfügbarkeitsaussage.
  - **Prompt-Pflicht:** Bei jedem genannten Zeitraum MUSS das Werkzeug laufen;
    selbst rechnen oder Versandkosten schätzen ist verboten. Die Preisauskunft
    nennt danach immer: Verfügbarkeit (mit „Stand jetzt, erst die Buchung
    reserviert"), Preis pro Kamera + Summe, Versand **auch wenn er entfällt**,
    Gesamtpreis, Kaution (nur vorgemerkt) und den Haftungsschutz als Option.
  - **Zubehör/Sets im Angebot** (Stand 2026-08-28): `pruefe_angebot` nimmt
    zusätzlich `zubehoer: string[]` (Klartext-Namen). Die Namen werden gegen
    `getAllAccessories()` **und** die `sets`-Tabelle aufgelöst (exakt →
    Teilstring, max. 10) und als `accessories: [{accessory_id, qty:1}]` an
    `computeQuote` gereicht — Set-IDs behandelt `computeQuote` selbst als
    Pseudo-Zubehör und expandiert sie in die Bestandteile. Nicht gefundene
    Namen werden der KI **explizit als „nicht im Sortiment" gemeldet**, damit
    sie nachfragt statt etwas zu erfinden. Damit stimmt der Gesamtpreis auch,
    wenn der Kunde „mit Basic Set" schreibt.
- **Werkzeug `finde_alternativtermine` — statt einer Absage (Stand 2026-08-28).**
  Meldet `pruefe_angebot` „nicht möglich" (oder fragt der Kunde nach einem
  freien Termin ohne Datum), sucht dieses Werkzeug die nächsten Zeiträume, in
  denen das Modell in der gewünschten Menge frei ist.
  - **Gleitende Suche** statt Tag-für-Tag: bei einem Konflikt springt die Suche
    direkt hinter den blockierten Tag (`conflict.day + 1`), bei einem Treffer
    hinter das gefundene Fenster (keine überlappenden Vorschläge). Gedeckelt
    auf 25 Prüfungen, `ALTERNATIV_HORIZONT_TAGE = 120`, `MAX_ALTERNATIVEN = 3`.
  - Startet frühestens am erstmöglichen Miettag (`loadBufferDays` +
    `getEffectiveLeadDays`) — schlägt also nie einen Termin vor, der wegen
    der Vorlaufzeit gar nicht buchbar wäre. Nutzt dieselbe
    `findCameraOverbookingConflict`-Prüfung wie der harte Überbuchungsschutz.
  - Der Prompt verlangt, die Zeiträume 1:1 weiterzugeben (nichts umrechnen)
    und dazuzusagen, dass sie **nicht reserviert** sind.
- **Werkzeug `buchung_status` — Fragen zur eigenen Buchung (Stand 2026-08-28).**
  Liefert Status, Zeitraum, Lieferart, Sendungsnummern (hin + zurück) und ob
  der Mietvertrag unterschrieben ist — für „Wo ist mein Paket?", „Ist meine
  Buchung bestätigt?", „Bis wann muss ich zurückschicken?".
  - ⚠️ **Die Zuordnung kommt AUSSCHLIESSLICH aus dem `ToolKontext`**
    (`customerId`/`customerEmail` der Konversation, gesetzt von
    `lib/ai/auto-reply.ts`), **niemals** aus einem Feld, das die KI oder der
    Kunde füllen kann. Eine von der KI genannte Buchungsnummer kann die
    Auswahl nur **einschränken** (`.eq('id', …)` zusätzlich zum
    Ownership-Filter), nie fremde Buchungen öffnen. Ohne zuordenbares Konto
    gibt das Werkzeug gar keine Daten heraus, sondern weist die KI an, nach
    der Buchungsnummer zu fragen und zu eskalieren.
  - Ergänzt den statischen `buchungsKontext()`-Block: der ist ein Snapshot vom
    Prompt-Aufbau, das Werkzeug fragt bei Bedarf gezielt (und mit
    Buchungsnummer-Filter) frisch nach.
  - **Stückzahl + Zubehör explizit (Fix Stand 2026-08-31):** Beide Stellen gaben
    vorher nur `bookings.product_name` roh weiter. Bei einer Einzelbuchung ist
    das ein Name **ohne Mengenangabe** — die KI hat daraus eine Menge geraten
    („2× OSMO Action 5 Pro" bei genau einer Kamera) und Zubehör vorgeschlagen,
    das der Kunde bereits gebucht hatte. Neuer gemeinsamer Formatter
    `formatiereBuchungen()` (+ `ladeBuchungsZeilen()`/`BUCHUNGS_COLS`) in
    `lib/ai/kundenanfrage-kontext.ts`, genutzt von `buchungsKontext()` **und**
    dem Werkzeug — sonst stünden zwei verschieden formatierte Stände derselben
    Buchung im Prompt. Kameras laufen über `resolveBookingCameras` (Multi-Kamera
    + Legacy-Komma-Split) und werden pro Modell gezählt („1x OSMO Action 5 Pro"),
    Zubehör über `resolveAccessoryItems` (Sets bleiben als Set = Kundensicht);
    ohne Zubehör steht ausdrücklich „Zubehoer: keines gebucht". Fällt die
    Zubehör-Auflösung aus, entfällt die Zeile (statt eine falsche
    „kein Zubehör"-Aussage zu erzeugen). Der Select ist **bewusst nicht
    `select('*')`** (`handover_data` enthält Signatur-Data-URLs) und hat einen
    defensiven Retry ohne `cameras` (Multi-Kamera-Migration steht noch aus).
    Dazu eine harte Prompt-Regel: Stückzahl/Modell/Zubehör nur wörtlich aus den
    Buchungsdaten, nie aus Preis, Zeitraum oder Verlauf abgeleitet.
  - Bewusst **nur lesend** — kein Werkzeug bucht, storniert oder reserviert
    etwas. Bewusste Architekturentscheidung: eine falsche Auskunft ist
    korrigierbar, eine fälschlich angelegte oder stornierte Buchung bewegt
    Inventar und Geld.
- **Ton: schreibt als Person, nicht als System (Stand 2026-09-02).** Die
  Antworten klangen nach Terminbot — auf „ich bin erst gg halb 7 bei dir" kam
  „Kein Problem, dann bis gleich gegen 18:15 oder 18:30 Uhr!": korrekt, aber
  die Uhrzeit in Ziffern zurückgerechnet und nur bestätigt. Ursache: der
  System-Prompt hatte für Fakten/Werkzeuge sehr genaue Regeln, für den **Ton**
  aber nur eine Zeile („Freundlich, knapp, konkret"). Drei Änderungen:
  - **`SYSTEM_PROMPT` ist jetzt `buildSystemPrompt(absenderName)`**
    (`lib/ai/kundenanfrage-antwort.ts`) mit zwei neuen Abschnitten: **„Wer du
    bist"** (ein Mensch aus dem Team, Ich-Form statt „wir"/„Serviceabteilung",
    optional mit Namen) und **„Wie du schreibst"** — zuerst auf den Menschen
    reagieren, **die Sprache des Kunden spiegeln** („halb 7" bleibt „halb 7",
    Angaben nie ins saubere Format umrechnen), nicht wiederholen was der Kunde
    gerade schrieb, Länge an der Frage bemessen, höchstens ein Ausrufezeichen,
    keine Emojis, Formulierungen variieren. Dazu ein Abschnitt **„Beispiele —
    nur für den TON"** mit vier Gut/Schlecht-Paaren (der Screenshot-Fall ist
    das erste). ⚠️ Die Zahlen dort sind erfunden und im Prompt ausdrücklich als
    „nie verwenden" markiert. Mitgefixt: die Preisauskunfts-Punkte 1–6 sind
    jetzt als **Inhalts-Checkliste** gekennzeichnet, nicht als Gliederung
    (sonst widersprächen sie der neuen „kein Formular"-Regel), und das
    Beispiel „Moin! Ja, …" hätte eine zweite Anrede gelehrt (die Anrede setzt
    das Mail-Template) → entfernt.
  - **Absender-Name** `ai_reply_config.absender_name` (String, Default leer,
    `normalizeAiReplyConfig` lässt nur Buchstaben/Leerzeichen/`.'-` durch, 40
    Zeichen). Gesetzt → die KI schreibt unter diesem Namen UND die Grußformel
    der Mail wird persönlich. Eingabefeld in `AiReplySection`. **Keine
    Migration** (lebt im bestehenden Setting-JSON).
  - **`sendInboundReply` nimmt optional `signOffName`** (`lib/email.ts`):
    „Viele Grüße / <Name> von cam2rent" statt „dein cam2rent Team". Ohne den
    Parameter unverändert. Damit im selben Thread nicht mal eine Person und
    mal „das Team" antwortet, setzt die **manuelle** Admin-Antwort
    (`POST /api/admin/nachrichten/[conversationId]`) den **Vornamen des
    antwortenden Mitarbeiters** (`admin_users.name`, Helper `firstName`),
    Fallback `absender_name`, Fallback wie bisher. Der Vorschau-Endpoint und
    `lib/email-previews.ts` sind unberührt (zeigen die neutrale Variante).
- **Kosten:** ca. 0,01–0,03 € pro beantworteter Anfrage (Claude Sonnet, die
  Wissensbasis ist der größte Teil des Prompts). Bei 300 Anfragen/Monat ≤ 10 €.
- **Bewusst NICHT im Scope:** Die KI führt **keine Aktionen** aus (keine
  Stornierung, Umbuchung, Erstattung, Terminänderung) — sie schreibt
  ausschließlich Text. Keine Anhänge, keine Bild-/PDF-Auswertung eingehender
  Mails, keine Antwort auf Anfragen ohne Kundenkonto-Bezug im Konto-Kanal.
- **Go-Live TODO:** siehe „Noch offen".

### Rechnungen per E-Mail importieren → automatische Buchhaltung (Stand 2026-07-27)
Lieferanten-Rechnungen an eine eigene Adresse (z.B. `belege@cam2rent.de`)
schicken/weiterleiten → der Server legt automatisch einen **Beleg** an, macht
OCR (Lieferant, Positionen, Beträge), füllt den KI-Klassifizierungs-Vorschlag
und macht den Duplikat-Check. Der Admin **prüft am Monatsende**, bestätigt die
Klassifizierung und schreibt fest (kein Auto-Festschreiben, kein Auto-Apply —
GoBD-sicher). Dockt an das bestehende IMAP-Polling + die
`runOcrForBeleg`-Pipeline an, statt einen zweiten Abrufweg zu bauen.
- **Erkennung:** Mail an die konfigurierte Adresse **UND** mind. ein per
  Magic-Byte erkanntes PDF/Bild im Anhang. Config in
  `admin_settings.belege_inbox_config = { address, enabled }`
  (`lib/buchhaltung/inbound-beleg-config.ts`, `loadBelegInboxConfig`,
  `isBelegRecipient`, 30 s Cache, Default aus). Admin-UI: neue Sektion oben im
  Buchhaltungs-Einstellungen-Tab (`EinstellungenTab.tsx`, Toggle + Adresse,
  Speichern via generischem `POST /api/admin/settings` key `belege_inbox_config`).
- **Pipeline** `lib/buchhaltung/inbound-beleg.ts` → `processInboundBeleg(supabase,
  mail)`: Idempotenz über `belege.email_message_id` (sonst Datei-Hash-Dedup) →
  valide Anhänge filtern (keiner → `skipped`, kein Junk-Beleg) → **ein Beleg pro
  Mail** (`createBeleg`, `quelle='email'`, `beleg_datum=heute` Berlin; erstes
  valides Attachment `kind='rechnung'`, weitere `sonstiges`) → `runOcrForBeleg`
  (OCR überschreibt `beleg_datum` mit dem echten Rechnungsdatum) → Notification
  `beleg_ready`/`beleg_duplicate`/`beleg_failed` (Deep-Link) → `email_log`
  (`inbound_beleg_received`) + Audit (`beleg.email_import`). Positionen bleiben
  `pending`, Beleg `offen`.
- **Geteilte Helfer** `lib/buchhaltung/beleg-create.ts` (`createBeleg` +
  `attachFileToBeleg`) aus den Route-Handlern extrahiert — `POST /api/admin/belege`
  und `.../[id]/anhaenge` nutzen jetzt exakt dieselbe Logik (Insert, Positionen,
  Summen, Duplikat-Check, SHA-256-Datei-Dedup, Storage-Rollback, Migrations-
  Fallback), damit E-Mail-Import + manueller Upload nicht divergieren.
- **Cron-Abzweig** in `app/api/cron/inbound-email-poll/route.ts`: Mail wird
  ZUERST geparst, dann greift der Rechnungs-Abzweig **vor** `isAutomatedEmail`
  und **vor** dem `mail.from.endsWith(ownSuffix)`-Skip. Grund: Lieferanten senden
  Rechnungen legitim von `noreply@…` (würde von `isAutomatedEmail` verworfen), und
  beim Weiterleiten aus dem eigenen Postfach ist der Absender `@cam2rent.de`
  (würde vom ownSuffix-Skip verworfen). Sonst unverändert → Kundenpostfach.
  Response um `beleg_created` erweitert. Kein neuer Crontab-Eintrag (läuft im
  bestehenden 3-Min-Poll von `kontakt@`).
- **Monatsend-Aufgabe:** Cockpit (`app/api/admin/buchhaltung/cockpit/route.ts`)
  hat einen neuen Todo `belege_review` = Anzahl Belege `offen`/`teilweise` ODER
  `ocr_status='failed'` ODER offener Duplikat-Verdacht (`is_test=false`, defensiv
  gegen fehlende Spalten mit Select-Retry) → CTA `/admin/buchhaltung/belege`.
  Macht „am Monatsende prüfen" persistent sichtbar (nicht nur der einmalige Push).
- **Migration** `supabase/supabase-belege-email-import.sql` (idempotent, additiv):
  `belege.email_message_id TEXT` + partieller Unique-Index +
  `quelle`-CHECK `+= 'email'`. Ohne Migration läuft alles defensiv weiter
  (`createBeleg` fällt auf `quelle='upload'` zurück, kein `email_message_id`-
  Dedup → nur Datei-Hash schützt).
- **Bewusst NICHT:** mehrere Rechnungen pro Mail (dann eine Mail je Rechnung),
  Auto-Festschreiben, Auto-Apply der Klassifizierung.
- **Go-Live TODO:** siehe „Noch offen".

### Mehrere Mietzeiträume: eine Buchung PRO Zeitraum (Bugfix, Stand 2026-08-23)
**Kundenmeldung:** zwei Kameras mit zwei unterschiedlichen Mietzeiträumen gebucht —
Buchung UND Mietvertrag zeigten nur EINEN Zeitraum für beide Kameras. Bestätigt und
behoben.

**Ursache 1 — Stripe-Webhook kannte keine Gruppierung.** `handleCartBooking`
(`app/api/stripe-webhook/route.ts`) legte den **gesamten** Warenkorb als EINE Buchung an
(`// EINE Buchung für den gesamten Warenkorb`) und nahm `rental_from`/`rental_to`/`days`/
`haftung`/`product_id` aus `items[0]`, während die Preise über **alle** Positionen
summiert wurden. Der Webhook gewinnt das Rennen gegen `confirm-cart` regelmäßig bei
**PayPal/SEPA/3DS** (Redirect dauert) oder wenn der Kunde den Tab vor
`/buchung-bestaetigt` schließt. Folgeschäden: falscher Mietvertrag (das PDF entsteht aus
der Buchungszeile), falsche Bestätigungsmail und **falsche Exemplar-Reservierung** —
`assignCamerasToBooking` bekam für alle Kameras den Zeitraum von Position 1, Kamera 2 war
in ihrem echten Zeitraum weiterhin frei buchbar (Überbuchungsrisiko).

**Ursache 2 — `confirm-cart` zementierte es.** Zwei Stellen nahmen an, eine bereits
vorhandene Buchung bedeute „alles ist angelegt": der frühe Idempotenz-Ausstieg prüfte nur
`existingRows.length > 0`, und der `23505`-Zweig verließ die Gruppen-Schleife mit `break`
(Kommentar: „da der Webhook bereits alle Buchungen angelegt hat" — falsch, es war genau
eine). Gruppe 2..n entstand dadurch nie.

**Datenmodell (unverändert, zur Einordnung):** `bookings.rental_from`/`rental_to` sind
skalare Spalten, `bookings.cameras` trägt pro Kamera nur `{product_id, product_name,
unit_id}` — **kein** Zeitraum. Zwei Zeiträume in EINER Buchung sind schema-technisch
unmöglich; mehrere Zeiträume ⇒ mehrere Buchungen. Genau das verspricht der Warenkorb
auch („N separate Buchungen").

**Fix:**
- **Neu `lib/cart-period-groups.ts`** — EINE Gruppierung für alle vier Stellen
  (`/warenkorb`, `/checkout`, `confirm-cart`, `stripe-webhook`); vorher hatte jede ihre
  eigene Kopie und der Webhook gar keine. Enthält `groupByPeriod`, `periodGroupKey`,
  `groupPaymentIntentId` (Gruppe 0 = `intent.id`, danach `_g2`, `_g3` … — beide
  Schreibpfade MÜSSEN dieselbe Konvention nutzen, sonst entstehen Duplikate statt
  sauberer Unique-Index-Kollisionen), `distributeAmount` (proportionale Verteilung,
  Rundungsrest in die letzte Gruppe → Summen bleiben exakt) und den geteilten Typ
  `CheckoutContext`.
- **Gruppenschlüssel = `rentalFrom_rentalTo_haftung`.** `bookings.haftung` ist ebenfalls
  EINE Spalte — zwei Kameras im selben Zeitraum mit unterschiedlichem Haftungsschutz
  wurden vorher zu einer Buchung verschmolzen, die nur die Haftung des ersten Items trug,
  während `price_haftung` die Summe war. **Folge: gleicher Zeitraum + unterschiedliche
  Haftung ergeben jetzt zwei Buchungen** (gleicher Zeitraum + gleiche Haftung bleibt
  unverändert eine). Warenkorb/Checkout weisen die Haftung im Gruppen-Header aus, sobald
  sich zwei Gruppen nur darin unterscheiden.
- **Webhook** loopt jetzt über die Gruppen und spiegelt `confirm-cart` (eigene
  Buchungsnummer, `piId` je Gruppe, Preise/Rabatte/Versand anteilig, Kamera- und
  Zubehör-Zuweisung mit dem **Gruppen**-Zeitraum, `invoices`-Row + Admin-Mail je Gruppe;
  Coupon-Einlösung + `booking_count` bleiben cart-weit, `booking_count` += Anzahl
  Gruppen). Bei `23505` wird unterschieden: Buchungsnummer-Kollision → weiterzählen
  (`incrementBookingIdSuffix`, wie confirm-cart), `payment_intent_id`-Kollision → Gruppe
  überspringen, restliche Gruppen weiter anlegen.
- **Top-Level-Idempotenz im Webhook** greift nur noch für **Einzelbuchungen**. Bei
  `booking_type === 'cart'` wäre ein Equality-Treffer auf Gruppe 0 fatal (hätte
  confirm-cart nur einen Teil angelegt, entstünden die fehlenden Gruppen nie);
  `handleCartBooking` ist selbst pro Gruppe idempotent.
- **`confirm-cart`** prüft jetzt **Vollständigkeit** (`existingRows.length >=
  expectedGroupCount`) statt „irgendeine Zeile existiert" und legt fehlende Gruppen nach;
  der `23505`-`break` wurde zu `continue` (nur die kollidierende Gruppe wird übersprungen,
  bewusst **nicht** in `freshlyInsertedIds` → keine Doppel-Mail).
- **Schutz gegen Altbestand:** Trägt eine vorhandene Sammel-Buchung mit blanker
  `payment_intent_id` MEHR Kameras als Gruppe 0 (= vor dem Fix kollabiert), legt
  `confirm-cart` **nichts** nach (sonst stünde Kamera 2 doppelt im System), sondern
  meldet den Fall per `payment_failed`-Notification mit Deep-Link zur Buchung. Die
  Aufteilung berührt Rechnung, Vertrag und Exemplar-Reservierung und bleibt Admin-Sache.
- **Checkout-Kontext wird vom Webhook NICHT mehr gelöscht** (nur noch von `confirm-cart`,
  das zuletzt läuft). Der Webhook überholt den Browser häufig und riss damit den durablen
  Signatur-Fallback weg → Buchung dauerhaft `contract_signed=false` ohne Mietvertrag.
  Nebeneffekt: `admin_settings.checkout_<pi>` bleibt als Nachweis der ursprünglich
  gewählten Mietzeiträume erhalten.

**Mitgefixte Nebenbefunde:**
- **Versand-Berechnung war zwischen Checkout und DB inkonsistent:** Der Checkout
  kassierte Versand EINMAL auf `cartTotal`, `confirm-cart` rechnete ihn **pro Gruppe**
  neu → aufgeblähtes `effectiveDiscount`, verzerrte `shipping_price`/`discount_amount`.
  Siehe eigener Abschnitt „Versand pro Mietzeitraum" unten — dort ist beides
  vereinheitlicht.
- **`manual-booking` klebte allen Kameranamen dieselbe `product_id` an** → bei gemischten
  Modellen wurden N Exemplare desselben Produkts reserviert. `/admin/buchungen/neu` sendet
  jetzt zusätzlich `cameras: [{product_id, product_name, qty}]` (die Daten lagen in
  `selectedProducts` bereits vor), die Route bevorzugt sie; **Fallback auf den
  Komma-Split** für Altaufrufer.
- **Vertrag wies Kamera 2..n mit 0,00 € aus** (`preis: i === 0 ? priceRental : 0` in
  beiden Zweigen). Neuer Helper `splitRentalPriceByCamera` in
  `lib/contracts/generate-contract.ts` verteilt den Mietpreis nach **Katalogpreis je
  Modell** (`getPriceForDays`, gleiche Gewichtung wie die Umsatzverteilung im
  Buchhaltungs-Dashboard), Rest-Cent auf die letzte Zeile → Σ Positionen == `priceRental`.
  Ohne Katalog-Treffer gleichmäßige Verteilung.
- **Vertrags-Vorschau im Checkout** kollabierte auf frühestes Start-/spätestes Enddatum.
  Jetzt wird bei mehreren Gruppen jede Kamera **mit ihrem eigenen Zeitraum** benannt, plus
  amber Hinweis im Signatur-Modal („N separate Buchungen mit je eigenem Mietvertrag").
- **Dedupliziert:** `haftungOptionLabel` liegt jetzt in `lib/haftung-labels.ts`
  (vorher lokale Kopie in `confirm-cart`); der Checkout-Kontext wird in `confirm-cart`
  einmal geladen und gecacht statt zweimal gelesen.

### Versand pro Mietzeitraum (Stand 2026-08-23)
**Regel:** Der Versand wird **je Zeitraum-Gruppe** bewertet, nicht einmal über den
gesamten Warenkorb. Denn jede Gruppe wird eine eigene Buchung — und damit ein eigenes
Paket (raus **und** zurück).

- Gruppe ≥ Gratis-Schwelle (Default 50 €) → **gratis**
- Gruppe < Schwelle → Standardpreis (Default 5,99 €)
- **beide** Gruppen darunter → **zweimal** Versand
- **Identischer Zeitraum** (= eine Gruppe) → wie bisher **gemeinsam** bewertet, ein Versand
- **Express** (12,99 €, nie gratis) → bei zwei Gruppen **zweimal**
- Abholung → immer 0 €

**Vorher:** `calcShipping(cartTotal, …)` einmal auf den Gesamtwert. Zwei Kameras à 45 €
in verschiedenen Zeiträumen lagen zusammen über 50 € und fuhren **gratis** — obwohl
cam2rent zwei Pakete plus zwei Retouren zu tragen hatte. ⚠️ **Das verteuert solche
Bestellungen bewusst** (2 × 5,99 € statt 0 €; Express 25,98 € statt 12,99 €). Der Kunde
sieht den Betrag im Warenkorb und im Checkout je Buchung aufgeschlüsselt, bevor er zahlt.

**Umsetzung —** `shippingPerGroup(groupSubtotals, method, deliveryMode, config, country)`
in `lib/cart-period-groups.ts`. Ruft je Gruppe das bestehende `calcShipping()`
(`data/shipping.ts`) auf → Gratis-Schwelle, Express-Sonderregel und Versandzonen bleiben
die eine Quelle. Bewertet wird der **Original**-Warenwert je Gruppe (vor Rabatten,
kundenfreundlich wie bisher).

⚠️ **Alle vier Stellen MÜSSEN diese Funktion nutzen** — sonst trägt die Buchung einen
anderen Versand als kassiert wurde: `app/warenkorb/page.tsx`, `app/checkout/page.tsx`
(bestimmt den per Stripe kassierten Betrag), `app/api/confirm-cart/route.ts`,
`app/api/stripe-webhook/route.ts` (lädt `admin_config.shipping` dafür jetzt selbst).

**`distributeAmount` bleibt für `price_total`:** Der von Stripe signierte Gesamtbetrag
wird proportional zum Gruppen-Warenwert (inkl. Versand) verteilt, Rundungsrest in die
letzte Gruppe. Beide Schreibpfade nutzen dieselbe Funktion (die frühere Inline-Kopie in
`confirm-cart` ist dadurch entfallen).

**Keine Migration nötig.** Tests: `lib/__tests__/cart-period-groups.test.ts` (20 Tests —
Gruppentrennung, Haftungs-Trennung, Reihenfolge, `_g`-Konvention, Summen-Exaktheit der
Verteilung, Versand je Gruppe inkl. Gratis-Schwelle/Express/Abholung).

**Altfälle finden** (vor dem Fix entstandene Sammel-Buchungen):
```sql
SELECT id, payment_intent_id, product_name, rental_from, rental_to, created_at
FROM bookings
WHERE product_name LIKE '%,%'
  AND payment_intent_id LIKE 'pi_%'
  AND payment_intent_id NOT LIKE '%\_g%'
  AND is_test = false
ORDER BY created_at DESC;
```
Pro Treffer den Original-Warenkorb gegenprüfen:
```sql
SELECT value FROM admin_settings WHERE key = 'checkout_' || '<pi_…>';
```
Enthält `value.items` mehrere `rentalFrom/rentalTo`-Paare → betroffen. Korrektur
**manuell** im Admin (zweite Buchung anlegen, Vertrag über „Mietvertrag zurücksetzen" neu
unterschreiben lassen) — bewusst keine automatische Migration.

### Abholung wurde als Versand gespeichert — Checkout-Kontext jetzt verbindlich (Fix, Stand 2026-10-10)
**Symptom:** Kunde bucht Insta360 X5 mit **Abholung**, zahlt 20,58 € — die Buchung
(C2R-2641-001) steht aber auf **Versand** mit 15,99 € Versand, und die Rechnung
zeigt einen riesigen „Rabatt" (22,31 €), der den erfundenen Versand mit schluckt.
**Ursache:** `confirm-cart` nahm Lieferart, Versandart, Rabatte, Adresse etc. aus
dem **Request-Body** (= sessionStorage `cam2rent_checkout_context` im Browser) und
nutzte den verbindlichen DB-Kontext `admin_settings.checkout_<pi>` (von
`checkout-intent` zusammen mit genau diesem PaymentIntent gespeichert) **nur**, wenn
der Body gar keine Items hatte. Geht der sessionStorage beim Stripe-Redirect
verloren (PayPal/3DS, iOS-App, anderer Tab), schickt `/buchung-bestaetigt` die
Live-Warenkorb-Items mit **Default `deliveryMode='versand'`** und **0 Rabatt**.
Server rechnete daraufhin Versand dazu, Stripe-Betrag ist aber die Abholung →
die Differenz (echter Rabatt + Versand) landete komplett als „unerklärter Rabatt"
in `discount_amount`.
**Fix:** Der DB-Kontext ist jetzt **immer vorrangig** (Items, Lieferart, Versandart,
Land, Rabatte, Adressen, § 356-Zustimmung, `verification_required`), der Body ist
nur noch Fallback ohne DB-Kontext; die erwartete Gruppen-Anzahl kommt ebenfalls
aus dem DB-Kontext. **Nebenbefund mitgefixt:** im Normalfall (Body vorhanden)
wurden § 356-Zustimmung, `verification_required` und das Lieferland bisher **nie**
gespeichert, weil sie nur im DB-Fallback-Zweig gelesen wurden. Der Stripe-Webhook
las schon immer den DB-Kontext und war nicht betroffen.
**Altfälle:** `supabase/diagnose-lieferart-checkout-kontext.sql` (lesend, mit
auskommentierter Reparatur-Vorlage). Keine Migration.

### Gratis-Versand-Schwelle OHNE Haftungsschutz (Fix, Stand 2026-09-23)
Die Schwelle „Kostenloser Versand ab X €" wird laut Admin-Text gegen
**Miete + Zubehör + Sets** geprüft — der Code prüfte aber `item.subtotal`, das
den **Haftungsschutz enthält**. Folge: 48 € Miete + 20 € Haftung = 68 € ≥ 49 €
→ Versand fälschlich gratis. Jetzt zieht jede Stelle die Haftung ab: neuer
Helper `shippingBasisForItem()` in `lib/cart-period-groups.ts` (Warenkorb +
Checkout), `priceRental + priceAccessories` in `confirm-cart` + Stripe-Webhook
(nur die Versand-Basis — `groupSubtotals` für Preis-/Rabatt-Verteilung bleibt
unverändert), Einzel-Buchungsflow, Bestellbearbeitung (`booking_edit`),
Preisrechner (`lib/quote.ts`) und `create-pending-booking`. Keine Migration.
Bereits abgeschlossene Buchungen werden nicht rückwirkend korrigiert.

### Buchungsflow
5 Steps (Versand → Zubehör → Haftung → Zusammenfassung → Zahlung)
- **Sets gefiltert** nach `product_ids` (Kamera-Kompatibilität) — nur passende Sets werden angezeigt
- **Set-Verfügbarkeit:** Nur Lagerbestand prüfen, NICHT Zubehör-Kompatibilität (Sets sind bereits per product_ids gefiltert)
- **Set-Preis:** `getSetPrice()` prüft `pricing_mode ?? pricingMode` (API gibt camelCase `pricingMode` zurück)
- Buchungsbestätigung antwortet sofort — PDF + E-Mail laufen im Hintergrund
- Kalender verhindert Buchung über ausgebuchte Tage hinweg (maxEndDate-Logik)
- **3DS-Failed-Redirect mit erfolgter Zahlung (Stand 2026-05-19):** Bei einigen Kreditkarten (insbesondere mit 3D-Secure) liefert Stripe gelegentlich `redirect_status=failed` zurück, obwohl Webhook + Charge bereits erfolgreich durchgelaufen sind. Vorher zeigte `/buchung-bestaetigt` dann hart die „Zahlung nicht abgeschlossen"-Seite, obwohl die Buchung in der DB existierte und die Karte belastet wurde. Fix in zwei Teilen: (a) `confirm-cart` + `confirm-booking` machen den **Idempotency-Lookup auf `bookings.payment_intent_id` jetzt VOR dem `intent.status !== 'succeeded'`-Check** — wenn der Webhook die Buchung schon angelegt hat (was bedeutet: Stripe hat seinerseits succeeded verifiziert), wird idempotent mit `booking_id(s)` geantwortet, unabhängig vom aktuell gelesenen Intent-Status. User-ID-Match-Check (Sweep 6 Vuln 4) bleibt erhalten. (b) `app/buchung-bestaetigt/page.tsx` ruft auch bei `redirect_status='failed'` den Server an statt sofort `PaymentFailed` zu rendern — einmaliger Retry nach 1.5 s als Webhook-Race-Schutz, neutraler `CheckingStatus`-Ladescreen („Zahlung wird geprüft…") während des Wartens, `PaymentFailed` erst wenn der Server auch nach Retry keine Buchung kennt. `!paymentIntentId` führt weiterhin sofort zu `PaymentFailed`. SuccessCard-Pfad für `succeeded`/`pending` unverändert.
- **Doppelte Buchungsmails — gefixt (Stand 2026-05-27):** Ein Kunde bekam 3× Admin-Mail + 2× Kundenmail für **dieselbe** Buchung. Ursache war ein Race zwischen drei Mail-Sendern, die alle fast zeitgleich für dieselbe Buchung liefen:
  1. **Stripe-Webhook `payment_intent.succeeded` → `handleCartBooking`** (`app/api/stripe-webhook/route.ts:602-862`) legte die Buchung als erster in die DB an und schickte 1× Admin-Mail.
  2. **`POST /api/confirm-cart` (Call A)** vom Browser nach Stripe-Redirect: Existing-Check bei `route.ts:157` sah die Webhook-Zeile noch nicht (Race), `INSERT` knallte mit `23505` auf `payment_intent_id` → Vuln-17-Recovery-Branch (`route.ts:824-839`, Sweep 6 2026-05-03) sprang mit `break` aus dem Group-Loop, **fiel aber trotzdem in den `after()`-Mail-Block bei `route.ts:1175-1289`** → 1× Kunde + 1× Admin.
  3. **`POST /api/confirm-cart` (Call B)** — derselbe Browser kurz danach, ausgelöst durch die `useEffect`-Dep-Kette in `app/buchung-bestaetigt/page.tsx`: `handleConfirm` ist `useCallback([paymentIntentId, items, clearCart, user])`. `clearCart()` aus Call A änderte `items`, gleichzeitig flippte `authLoading`/`user` — neue Callback-Identität → Effekt re-feuerte, bevor `setConfirmed(true)` aus Call A propagiert war. Selbes 23505 → selber Vuln-17-Branch → noch 1× Kunde + 1× Admin.
  - **Fix Server (`app/api/confirm-cart/route.ts`):** Neues `Set<string> freshlyInsertedIds` (deklariert bei `bookingIds` Z. ~588) wird **nur** befüllt, wenn der `INSERT` für eine Buchung in diesem Request wirklich erfolgreich war. Der Vuln-17-Recovery-Branch trägt **nicht** ein (die Buchung wurde von einer anderen Quelle angelegt — Webhook oder parallel-Call). Der `after()`-Mail-Block überspringt im Group-Loop alle `bookingIds[gi]`, die nicht im Set stehen. Vertrag-Generierung + Storage bleiben unberührt (laufen weiter aus dem schon vorhandenen idempotenten Pfad bei Z. 181-329).
  - **Fix Client (`app/buchung-bestaetigt/page.tsx`):** Neuer `inFlightRef = useRef(false)` als Re-Entry-Guard im `CartBookingConfirmed`-useEffect. Beim Start `if (inFlightRef.current) return; inFlightRef.current = true;`, im `finally` wieder auf `false`. Verhindert, dass `clearCart`-/auth-induzierter useEffect-Re-Run einen zweiten `confirm-cart`-Request absetzt.
  - **+1 Admin-Mail wenn verificationDeferred=OFF lief:** zusätzlich schickt `create-pending-booking` (`app/api/create-pending-booking/route.ts:410`) 1× Admin-Mail beim Anlegen der `pending_verification`-Buchung — das erklärt die +1 Differenz zwischen Admin- und Kundenmails in der Praxis (3 vs. 2). Dieser Pfad ist unverändert (gewollt: Admin soll von der pending-Buchung erfahren).
- **Auth-Gate vor Mietvertrag (Stand 2026-04-22):** Im Direkt-Buchungsflow (`/kameras/[slug]/buchen`) muss der Kunde spätestens nach der Zusammenfassung (Step 4) eingeloggt oder registriert sein, bevor er in Step 5 (SignatureStep) den Mietvertrag unterschreibt. Klick auf „Weiter: Mietvertrag" öffnet bei fehlender Session ein Modal mit der `ExpressSignup`-Komponente (Login + Registrierung). Nach Erfolg via `onAuthenticated`-Callback → Modal schließt, `setStep(5)`. Zusätzlich `useEffect`-Watch auf `user`, falls Login in anderem Tab erfolgt. Button-Label ändert sich zu „Weiter: Anmelden & Mietvertrag", Hinweistext darunter erklärt den Grund. Der Cart-Checkout (`/checkout`) ist hiervon unberührt — dort greift weiterhin das bestehende `expressSignupEnabled`-Feature-Flag.

- **Mietvertrag-Pflicht im Warenkorb-Checkout + Warnung vor Übergabe/Versand (Stand 2026-06-13):** Lücke geschlossen — der Warenkorb-Checkout (`/checkout`) hatte **gar keinen** Signatur-Schritt; eine Buchung konnte ohne unterschriebenen Mietvertrag bezahlt werden (der Direkt-Buchungsflow Step 5 verlangt die Unterschrift seit jeher, der Cart-Pfad übernahm nur eine evtl. in `sessionStorage` liegende Signatur). Zwei Teile:
  - **Cart-Checkout (`app/checkout/page.tsx`):** Im „Details"-Schritt neue Pflicht-Sektion „Mietvertrag unterschreiben" über den AGB-Checkboxen. Ohne Signatur amber Box + „Jetzt unterschreiben"-Button, der ein Modal mit `SignatureStep` öffnet (eine kombinierte Vertragsvorschau über **alle** Warenkorb-Positionen: distinct Produktnamen, aggregierte Zubehör-Namen via `useAccessories`, früheste/späteste Mietdaten, max. Tage, Summe Kaution; Preis = `total`). `onSigned` setzt `contractSignature`-State + schreibt `cam2rent_contract_signature` in sessionStorage (den `handleProceedToPayment`/`handlePendingBooking` ohnehin lesen → confirm-cart erzeugt die echten Per-Buchung-PDFs serverseitig). Alle drei „Weiter zur Zahlung"/„Buchung anfragen"-Buttons sind zusätzlich auf `!!contractSignature` gegated. Eine Signatur aus dem Direkt-Flow wird beim Mount aus sessionStorage übernommen (grüne „unterschrieben"-Box + „Ändern").
  - **Admin-Warnung vor Übergabe/Versand:** roter „⚠️ Mietvertrag nicht unterschrieben"-Banner (mit Link auf `/admin/buchungen/[id]/vertrag-unterschreiben`) wenn `booking.contract_signed` falsy ist — auf der Buchungsdetailseite (`app/admin/buchungen/[id]/page.tsx`, direkt unter der NextActionBar, ausgeblendet bei Status `pending_verification|awaiting_payment|cancelled|completed`), in der Übergabe-Seite (`uebergabe/page.tsx`) und im Versand-Pack-Workflow (`versand/[id]/packen/page.tsx`). Alle drei lesen `contract_signed` aus `GET /api/admin/booking/[id]` (war schon im Response, Interface-Feld ergänzt). Reine Anzeige-Warnung — kein harter Block.

### Signatur überlebt Stripe-Redirect / Webhook-Race — Vertrag wird zuverlässig gespeichert (Stand 2026-08-02)
**Bug:** Kunde unterschreibt (Canvas ODER Namen eintippen), zahlt — die Buchung
bleibt aber dauerhaft „noch zu unterschreiben" (`contract_signed=false`), der
Vertrag wird nie gespeichert. **Ursache:** Die Signatur lebte im Browser
**ausschließlich im sessionStorage** und musste den Stripe-Redirect überleben
und `confirm-cart`/`confirm-booking` per Request-Body erreichen. Ging sie
verloren (Redirect purged sessionStorage / anderer Tab / **Webhook legt die
Buchung im Race zuerst ohne Vertrag an** und der spätere confirm-Call bringt
keine Signatur mit), erzeugte **niemand** den Vertrag — der Webhook hat die
Signatur nicht, und serverseitig war sie nirgends gespeichert → nicht
regenerierbar.
- **Fix — Signatur serverseitig durabel machen:**
  - **Cart-Flow:** `app/checkout/page.tsx` nimmt `contractSignature` in den
    `checkoutContext` auf, den `checkout-intent` ohnehin verbatim nach
    `admin_settings.checkout_<pi>` schreibt (überlebt Redirect/Webhook-Race).
    `confirm-cart` liest die Signatur als **Fallback aus diesem DB-Kontext**,
    wenn der Request-Body keine (gültige) mitbringt (`contractSignature` ist
    jetzt `let` + Fallback-Block direkt nach `createServiceClient()`).
  - **Direkt-/Angebots-Flow:** `app/kameras/[slug]/buchen/page.tsx` schickt
    `contractSignature` an `create-payment-intent`; die Route legt sie
    **best-effort** (Zahlung wird nie blockiert) unter `checkout_<pi>` ab
    (Größen-Guard 700 KB). `confirm-booking` liest sie als Fallback (analog,
    `let` + Block nach `createServiceClient()`).
  - Der sessionStorage-Body bleibt der Primärpfad; der DB-Kontext ist nur der
    durable Fallback — keine Verhaltensänderung im Normalfall, keine Migration.
- **Fix — `/api/contracts/sign` selbstheilend:** Bei bereits existierendem
  `rental_agreements`-Eintrag (Idempotenz-Return) wird `bookings.contract_signed`
  jetzt idempotent auf `true` nachgezogen, falls es durch einen abgebrochenen
  früheren Speichervorgang (Insert ok, `bookings`-Update nicht) noch `false`
  stand. Vorher meldete das Neu-Unterschreiben „alreadySigned"-Erfolg, aber die
  Buchung blieb für immer „nicht unterschrieben".

### Vertrag fehlte bei EINER von mehreren Cart-Buchungen — gefixt (Stand 2026-08-24)
**Kundenfall:** 3 Kameras, ein Zeitraum, aber **zwei Haftungsstufen** → wie
vorgesehen zwei Buchungen (Gruppenschlüssel `rentalFrom_rentalTo_haftung`, siehe
„Mehrere Mietzeiträume"). Der Kunde hat **einmal** unterschrieben — eine der beiden
Buchungen blieb trotzdem dauerhaft `contract_signed=false` ohne PDF.

**Ursache:** In `app/api/confirm-cart/route.ts` lag die Vertragserzeugung im selben
`after()`-Block wie der Mailversand, hinter dem gemeinsamen `continue` des
Doppel-Mail-Schutzes (`if (!freshlyInsertedIds.has(...)) continue;`, Fix 2026-05-27).
Gewinnt der Stripe-Webhook das Rennen und legt **eine** der Gruppen zuerst an
(PayPal/SEPA/3DS, langsamer Redirect), steht sie nicht in `freshlyInsertedIds`:
`bookingsComplete` ist dann `false` (1 von 2), der frühe Idempotenz-Block, der
Verträge nachzieht, greift **nicht**, der Normalpfad legt nur die fehlende Gruppe
nach — und der `continue` übersprang für die Webhook-Gruppe auch den Vertrag. Der
Webhook selbst erzeugt bewusst **keinen** Vertrag (nur `confirm-cart` hat die
`contractSignature`, und die Bestätigungsmail braucht das PDF als Anhang).

**Fix 1 (Kern, `confirm-cart`):** Der `continue` ist durch ein Flag
`const isFresh = freshlyInsertedIds.has(bookingIds[gi])` ersetzt und wandert
unmittelbar **vor den Mailversand**. Der Vertrag wird damit für **jede** Gruppe
erzeugt, der Doppel-Mail-Schutz bleibt unverändert. Idempotenz: die ohnehin
vorhandene Query lädt jetzt `unit_id, contract_signed`; der Vertragsblock läuft nur
bei `!alreadySigned` (gleiche Bedingung wie der frühe Idempotenz-Block). Für
Webhook-Gruppen bleibt die Bestätigungsmail aus — die hat der Webhook schon
verschickt (nur ohne PDF-Anhang); der Vertrag hängt danach an der Buchung.

**Fix 2 (Absicherung, `stripe-webhook`):** `handleCartBooking` liest
`ctx.contractSignature` aus dem durablen Checkout-Kontext (den es ohnehin lädt) und
schreibt `contract_signer_name`/`contract_signature_url` beim Insert mit — analog
`confirm-cart`. Damit greift der Admin-Recovery-Button **„Vertrag aus Signatur
regenerieren"** (`/api/admin/booking/[id]/regenerate-contract`) auch dann, wenn
`confirm-cart` gar nicht mehr läuft (Tab geschlossen). Defensiver Insert-Retry
ohne die beiden Spalten (Muster `early_bird_discount`/`special_discount`).

**Diagnose bei Altfällen:** Hat die vertragslose Buchung `contract_signer_name`
gesetzt → PDF-Crash, der Regenerieren-Button hilft. Ist das Feld leer → dieser
Webhook-Race, der Kunde muss neu unterschreiben (`/konto/buchungen`) bzw. am
Tablet über `/admin/buchungen/[id]/vertrag-unterschreiben`.

**Keine Migration.** Reiner Reihenfolge-Fix + zwei zusätzlich persistierte Felder.

### Buchungsbestätigung fehlte bei Webhook-Race — gefixt (Stand 2026-11-09)
**Symptom:** C2R-2645-019 bekam keine Buchungsbestätigung (Admin-Mail ja).
**Ursache:** Webhook (`handleCartBooking`) schickt bei Warenkorb-Buchungen
bewusst NUR die Admin-Mail („Kundenmail macht confirm-cart"), `confirm-cart`
übersprang die Kundenmail aber für jede Buchung, die es nicht selbst angelegt
hat („hat der Webhook schon"). Gewann der Webhook das Rennen, schickte
**niemand** die Bestätigung. (Die Aussage im Abschnitt „Vertrag fehlte bei
EINER von mehreren Cart-Buchungen", der Webhook habe die Mail verschickt, war
falsch.)
**Fix:** neuer Helper `lib/booking-confirmation-fallback.ts` →
`ensureBookingConfirmationSent(supabase, bookingId, pdf?)`: verschickt die
Bestätigung (Daten aus der gespeicherten Buchungszeile, Vertrag als Anhang wenn
vorhanden) nur, wenn im `email_log` noch keine `booking_confirmation`
(status `sent`) steht. Eingehängt in `confirm-cart` an drei Stellen:
Normalpfad bei nicht selbst angelegten Gruppen, Idempotenz-Pfad mit Signatur
(statt der reinen Vertrags-Folgemail) und Idempotenz-Pfad ohne Signatur.
**Sicherheitsnetz-Cron** `/api/cron/booking-confirmation-sweep` (alle 15 Min):
fängt den Fall ab, dass der Kunde den Tab vor `/buchung-bestaetigt` schließt
(`confirm-cart` läuft nie). Prüft bezahlte Stripe-Buchungen (`pi_…`, nicht
storniert, kein Verkauf, `is_test` = aktueller Modus) der letzten 3 Tage, die
älter als 15 Min sind, und schickt die Bestätigung (mit gespeichertem
Mietvertrag aus `rental_agreements.pdf_url`) nach. Als „erledigt" zählt auch
eine manuell verschickte Dokumenten-Mail (`manual_documents`). Keine Migration.
**Go-Live TODO:** Crontab-Zeile siehe `CRONTAB.md`.

### Kunde konnte im Konto nicht unterschreiben — Canvas ersetzt + Tipp-Option (Stand 2026-09-07)
**Kundenmeldung:** „Ich kann den Vertrag nicht unterschreiben, egal ob von Hand
oder mit dem Namen tippen." (Buchung C2R-2635-001, `confirmed`,
`contract_signed=false`).

**Zwei Ursachen im Kunden-Dialog** (`SignContractModal` in
`app/konto/buchungen/page.tsx`) — der Server war NICHT beteiligt
(`/api/contracts/sign` unterstützt `signatureMethod: 'typed'` seit jeher
vollständig):
1. **Handgeschriebener Canvas statt der erprobten Bibliothek.** Der Dialog
   zeichnete über eigene `onMouseDown`/`onTouchStart`-Handler mit manuellem
   `e.preventDefault()`. React hängt `touchstart`/`touchmove` am Root als
   **passive** Listener an — `preventDefault()` ist dort wirkungslos, und je
   nach Gerät/Browser kam kein Strich an. Der **Checkout** (`SignatureStep`)
   nutzt dagegen seit jeher `react-signature-canvas` (Pointer-Events + korrekte
   DPI-Skalierung) und funktionierte deshalb.
2. **Keine Tipp-Alternative + stumm grauer Button.** Der Dialog bot **nur**
   Zeichnen an (anders als Checkout und Admin-Tablet). Der Button war auf
   `!hasDrawn || !signerName || !accepted` gegated, **ohne jeden Hinweis warum
   er grau bleibt** — Name eintragen und Haken setzen reichte nicht, und der
   Kunde konnte den Grund nicht sehen. (Der Checkout zeigt die fehlenden
   Schritte immerhin als Hover-Tooltip — auf dem Handy ebenfalls unsichtbar.)

**Fix:**
- **Neu `components/booking/SignatureField.tsx`** — geteiltes Unterschrift-Feld
  auf Basis von `react-signature-canvas` (bereits Dependency). Prop
  `allowTyped` blendet den Umschalter „Stattdessen Namen eintippen" ein; im
  Tipp-Modus **ist der oben eingegebene Name die Unterschrift** (wird als
  Vorschau angezeigt). Bewusst **ereignisgesteuert statt `useEffect` +
  `onChange`** — ein Effekt mit inline übergebenem Callback würde bei jedem
  Eltern-Render neu feuern und eine Render-Schleife auslösen.
- **Vertrags-Dialog** nutzt `allowTyped` → der Kunde hat einen Weg, der **ohne
  Canvas** funktioniert. Zusätzlich eine sichtbare Zeile „Noch offen: …" statt
  des stumm grauen Buttons und ein Kontakt-Hinweis („wir schalten den Vertrag
  manuell frei").
- **Verlege-Dialog** (`PostponeModal`, identischer Canvas-Defekt) nutzt dieselbe
  Komponente — aber **ohne** `allowTyped`: `POST /api/booking/[id]/postpone`
  verlangt zwingend `data:image/png;base64,`.
- **Fehlschläge werden sichtbar:** der `catch` in `/api/contracts/sign` feuert
  jetzt best-effort die neue Benachrichtigung **`contract_sign_failed`**
  (Permission `tagesgeschaeft`, Deep-Link auf die Buchung) mit dem echten
  Fehlertext. Vorher lief ein PDF-/Storage-Crash still in einen generischen 500
  — der Kunde hing fest, im Admin war nichts zu sehen. Registriert in
  `lib/notification-types.ts`, `NotificationDropdown` (Icon) und der
  Create-Whitelist.

**Sofortweg für eine hängende Buchung (unabhängig vom Deploy):**
`/admin/buchungen/[id]/vertrag-unterschreiben` — die Admin-Seite nutzt
`SignatureStep` (inkl. Tipp-Option) und den **eigenen** Endpoint
`/api/admin/sign-contract`. Klappt es dort, war die Ursache der Kunden-Client
(dieser Fix); scheitert es auch dort, liegt es serverseitig am PDF-/Storage-Pfad
— dann zeigt die neue Benachrichtigung den Grund.

Keine Migration, kein Schema-Change.

### Mietvertrag zurücksetzen → Kunde unterschreibt neu (Stand 2026-06-14)
Hintergrund: vereinzelt wurde ein Vertrags-PDF **ohne** Unterschrift erzeugt
(PDF-/Signatur-Glitch). Der Admin kann den Vertrag jetzt komplett zurücksetzen,
damit der Kunde frisch unterschreiben muss.
- **Endpoint `POST /api/admin/booking/[id]/reset-contract`** (Permission via
  Prefix `/api/admin/booking` → `tagesgeschaeft`): löscht die
  `rental_agreements`-Zeile(n) der Buchung (sonst blockiert der Idempotenz-Check
  in `/api/contracts/sign` ein erneutes Unterschreiben) + das PDF im
  `contracts`-Bucket (best-effort), setzt `bookings.contract_signed=false` +
  `contract_signed_at=null` und **leert die zwischengespeicherte Signatur**
  (`contract_signature_url`/`contract_signer_name`) — damit NICHT automatisch aus
  der alten/fehlerhaften Signatur regeneriert wird (sonst würde der „Vertrag aus
  Signatur regenerieren"-Pfad den Fehler reproduzieren). Defensiver Update-Retry
  ohne die beiden Signatur-Spalten bei älterem Schema. Audit `booking.reset_contract`.
- **Danach** erscheint die Buchung wieder als „nicht unterschrieben": der **Kunde**
  sieht in `/konto/buchungen` die „Mietvertrag unterschreiben"-Maske
  (`canSign` = Status `confirmed`/`shipped` + `!contract_signed` → `/api/contracts/sign`),
  der **Admin** kann alternativ über das Tablet
  (`/admin/buchungen/[id]/vertrag-unterschreiben`) unterschreiben lassen. Der rote
  „nicht unterschrieben"-Banner (siehe oben) greift ebenfalls wieder.
- **Pflicht-E-Mail beim Zurücksetzen (Stand 2026-06-14):** Der Reset verlangt
  jetzt eine hinterlegte Kunden-E-Mail — fehlt sie, bricht der Endpoint mit
  `422` ab (Admin muss erst eine Adresse bei der Buchung eintragen). Bei Erfolg
  schickt er dem Kunden **automatisch** die Mail „Bitte Mietvertrag erneut
  unterschreiben" (`sendContractResignRequest` in `lib/email.ts`, emailType
  `contract_resign_request`, Link auf `/konto/buchungen`). Antwort enthält
  `emailSent` (+ `emailError`); das UI weist auf einen Fehlversand hin
  (Buchung ist trotzdem zurückgesetzt). Email-Typ registriert in
  `/admin/emails` (`TYPE_LABELS`).
- **„Alles okay"-Freigabe — sperrt ENDGÜLTIG gegen Zurücksetzen (Stand 2026-06-14):**
  Neue Spalte `bookings.contract_locked BOOLEAN NOT NULL DEFAULT false`
  (Migration `supabase/supabase-bookings-contract-locked.sql`, idempotent/
  additiv). Endpoint **`POST /api/admin/booking/[id]/lock-contract`**
  (Permission Prefix `/api/admin/booking` → `tagesgeschaeft`) setzt
  `contract_locked=true`. **Die Freigabe ist unwiderruflich**: ein
  `{ locked: false }` im Body wird mit `409` abgelehnt (es gibt bewusst keinen
  Unlock-Pfad). Ist `contract_locked=true`, lehnt `reset-contract` ebenfalls mit
  `409` ab. UI: grüner Button **„Alles okay (freigeben)"** neben „Vertrag
  zurücksetzen" (nur bei unterschriebenem, nicht gesperrtem Vertrag), Confirm
  weist auf die Endgültigkeit hin; bei gesperrtem Vertrag nur noch die grüne Box
  „✓ Geprüft & freigegeben — Endgültig gesperrt" (kein Button mehr). Audit
  `booking.lock_contract`. Defensiver Spalten-Fallback: fehlt die Migration,
  läuft der Reset wie bisher (kein Lock-Check greift) und der Lock-Endpoint
  liefert `503` mit Migrations-Hinweis.
- **UI:** roter Button **„Vertrag zurücksetzen"** in der Mietvertrag-Sektion der
  Buchungsdetails — nur sichtbar bei bereits unterschriebenem, nicht gesperrtem
  Vertrag (`contract_signed && !contract_locked`), neben „Vertrag PDF
  herunterladen", mit Confirm-Dialog.
- **Go-Live TODO:** Migration `supabase/supabase-bookings-contract-locked.sql`
  ausführen. Ohne sie funktioniert das Zurücksetzen (inkl. Pflicht-Mail)
  bereits; nur die „Alles okay"-Sperre ist erst nach der Migration aktiv.

### Mietvertrag-Erinnerung + Auto-Storno bei fehlender Unterschrift (Stand 2026-07-13)
Vorher bekam der Kunde **keine** wiederkehrende Erinnerung, wenn der Mietvertrag
nicht unterschrieben war — der rote „Mietvertrag nicht unterschrieben"-Banner war
nur im Admin sichtbar. Jetzt: zwei Crons erinnern den Kunden täglich und
stornieren die Buchung automatisch am Puffertag (Versand-/Übergabetag), wenn bis
dahin kein unterschriebener Vertrag vorliegt. Analog zum Ausweis-Flow
(`verification-reminder` / `verification-auto-cancel`), aber für `contract_signed`.
- **Keine neue Migration.** Reminder dedupt über `email_log`, Auto-Storno über
  atomaren Status-Flip (wie `verification-auto-cancel`). `contract_signed`
  existiert längst.
- **Config** `admin_settings.contract_reminder_config` (`lib/contract-reminder-config.ts`,
  `loadContractReminderConfig`): `{ enabled, reminder_lead_days=5,
  autocancel_versand=true, autocancel_abholung=false, refund_on_cancel=true }`.
  Ohne Setting greifen diese Defaults. **⚠️ WICHTIG (Stand 2026-08-01):
  Abholung wird NIEMALS wegen fehlendem Vertrag auto-storniert** — der Kunde kann
  den Mietvertrag bei der Übergabe unterschreiben. Das ist im Cron
  `contract-auto-cancel` **hart verdrahtet** (`if (mode === 'abholung') continue`)
  und **lässt sich per Config nicht umgehen**; der Wert `autocancel_abholung` ist
  ohne Wirkung (Default trotzdem auf `false` gesetzt). Der Reminder läuft für
  Abholung weiter (nur die harte Stornierung entfällt). Auto-Storno hängt damit
  nur noch an `autocancel_versand`. Hintergrund: das System hatte eine Abholung
  storniert, weil der Vertrag nicht unterschrieben war — das darf bei Abholung
  nie passieren. Zum Deaktivieren des ganzen Features: `{ "enabled": false }`.
- **Cron `/api/cron/contract-reminder`** (täglich ~08:00 Berlin, `verifyCronAuth`
  + `acquireCronLock('contract-reminder')`, `isTestMode`-Filter): lädt Buchungen
  mit Status `confirmed|preparing_shipment|awaiting_pickup`, `contract_signed`
  nicht true, `booking_type != 'kauf'`, mit `customer_email`. Berechnet den
  Puffertag via `computeShipDate` (`ship_date_override` mit Vorrang, sonst
  `rental_from − versand_before/abholung_before` aus `booking_buffer_days`).
  Erinnert im Fenster `[reminder_lead_days vor .. 3 Tage nach]` dem Puffertag,
  max. 1 Mail/Tag/Buchung. Mail-Funktion `sendContractSignReminder` in
  `lib/email.ts` (emailType `contract_sign_reminder`, CTA auf `/konto/buchungen`,
  eskalierender Wortlaut bei ≤1 Tag Vorlauf).
- **Cron `/api/cron/contract-auto-cancel`** (täglich ~09:00 Berlin, nach der
  Reminder-Mail): storniert **nur Versand-Buchungen** ohne Vertrag, sobald der
  Puffertag erreicht/überschritten ist (`daysUntil(shipDate) <= 0`).
  **Abholungen werden hart übersprungen** (nie stornieren). Atomarer Flip
  `status='cancelled'` mit Status-Guard +
  `.or('contract_signed.is.null,contract_signed.eq.false')` (schließt eine
  Last-Minute-Unterschrift aus). Bei `refund_on_cancel`: Stripe-Refund
  (idempotencyKey `contract-auto-cancel:<id>`) + Kaution-Vorautorisierung
  freigeben; Refund-Fehler → `refund_status='failed_pending_admin'` +
  `payment_failed`-Notification. Zubehör-Exemplare werden freigegeben,
  `booking_cancelled`-Notification, Storno-Mail an den Kunden (emailType
  `contract_auto_cancel`, inline). Manuelle Buchungen (`MANUAL-`/`PENDING-`)
  lösen keinen Stripe-Refund aus.
- **Registriert** in `app/admin/emails/page.tsx` (`TYPE_LABELS`:
  `contract_sign_reminder`, `contract_auto_cancel`).
- **Go-Live TODO:** Zwei Hetzner-Crontab-Einträge (täglich, `--resolve` umgeht
  Cloudflare — siehe „Cloudflare-Vollintegration"). Reminder vor dem Storno:
  ```
  0 8 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/contract-reminder
  0 9 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/contract-auto-cancel
  ```
  Ohne die Crontab-Einträge passiert nichts (keine Erinnerung, kein Storno). Kein
  Migrations-Schritt nötig. Bei Bedarf `contract_reminder_config` in
  `admin_settings` anlegen (sonst greifen die Defaults).

### Buchung verlegen (Verlegung) — Admin + Kunden-Self-Service (Stand 2026-07-26)
Eine Buchung kann auf einen neuen Termin **verlegt** werden — reine Verschiebung
(gleiche Mietdauer, gleicher Preis, **keine Zahlung**). Der Kunde bekommt in
jedem Fall eine **Bestätigungs-E-Mail**. Der ursprüngliche Mietzeitraum wird
dabei **wieder für andere Kunden buchbar** (Inventar-Freigabe).
- **Kern-Idee:** neuer Status `postponed` („Verlegt", `lib/booking-status-labels.ts`,
  amber `#d97706`), der **bewusst NICHT** in `RESERVING_BOOKING_STATUSES`
  (`lib/booking-statuses.ts`) steht → blockiert kein Inventar (Kameras implizit,
  Zubehör über die RPC-Anpassung). Für Termin-Verschiebungen bleibt die Buchung
  `confirmed`; nur Daten + Vertrag + Storno-Anker ändern sich. `postponed` ist
  BEWUSST **nicht** in den generischen Status-Whitelists (PATCH `/booking/[id]`,
  `update-booking-status`) — setzen/verlassen läuft ausschließlich über die
  dedizierten Verlege-Endpoints (Inventar-Freigabe nie umgehbar).
- **Storno-Schutz (Anti-Missbrauch):** Die kostenlose Storno-Frist (100 %,
  ≥ 7 Tage vor Start) hängt live an `rental_from` — Verlegen auf später würde
  das Fenster neu öffnen. Neue Spalte `bookings.cancellation_anchor_date` friert
  den **frühesten je gesetzten** `rental_from` ein; `data/cancellation.ts`
  (`effectiveCancelDate` = MIN(rental_from, anchor)) rechnet dagegen. Verwendet
  in `cancel-booking` + Kundenkonto-CancelModal; `/api/meine-buchungen` liefert
  `cancellation_anchor_date` mit (defensiver Fallback ohne die Spalte).
- **Migrationen (idempotent, additiv):**
  `supabase/supabase-bookings-postpone.sql` (Spalten `postponed_at`,
  `postpone_reason`, `postpone_target_date`, `original_rental_from`,
  `cancellation_anchor_date`, `postpone_count`, `contract_versions JSONB`) +
  `supabase/supabase-accessory-assign-exclude-postponed.sql` (RPC
  `assign_free_accessory_units` → Negations-Liste um `postponed` erweitert,
  damit verlegte Buchungen ihre Zubehör-Exemplare freigeben). Kamera-RPCs
  (Positiv-Listen) brauchen keine Änderung.
- **Shared-Helper `lib/booking-postpone.ts`:** `applyPostponeDateMove` spiegelt
  den erprobten `booking_edit`-Zeitraumwechsel (Kamera-Skelett-Reset +
  `assignCamerasToBooking` für den neuen Zeitraum, delta-basierte
  `applyAccessoryComposition`), friert `cancellation_anchor_date` ein, stasht
  `original_rental_from/_to`, erzeugt eine Rechnungsversion. **Überbuchungs-
  Prüfung identisch zur echten Buchung:** `findCameraOverbookingConflict`
  (`lib/camera-availability-check.ts`, cart-hold- + puffer-aware; neuer
  optionaler Param `neededUnits` für Multi-Kamera-Buchungen) pro Kameramodell
  → 409 ohne Mutation. `archiveContractVersion` kopiert das alte signierte PDF
  nach `contracts/verlegt/{id}/…` und hängt es an `bookings.contract_versions`.
- **Kunden-Endpoint `POST /api/booking/[id]/postpone`** (Session-Auth, `.eq('user_id')`):
  Gates `status='confirmed'` + `daysUntil(computeShipDate) ≥ 1` (nur bis 1 Tag
  vor Versand-/Abholtag — eine bereits gestartete/durchgelaufene Miete ist
  gesperrt) + `postpone_count===0` (nur EINMAL) + `!contract_locked`. Der Kunde
  **unterschreibt den Vertrag für den neuen Zeitraum neu** (Canvas, inline im
  selben Submit) + Pflicht-Ack „Verlegung eröffnet mein kostenloses Storno
  nicht neu". Ablauf: `applyPostponeDateMove` → `archiveContractVersion` →
  `rental_agreements`-Zeile löschen → `generateContractPDF`/`storeContract` für
  den neuen Zeitraum (neuer Hash) → `sendPostponementConfirmation` (mode `date`)
  + Admin-Notification. „Auf unbestimmte Zeit" ist Kunden NICHT erlaubt.
  **Auch bei `status='postponed'` nutzbar (Stand 2026-08-14):** Wurde die
  Buchung vom Admin auf unbestimmte Zeit verlegt, darf der Kunde selbst den
  neuen konkreten Termin wählen (`canPostpone()` in `/konto/buchungen` +
  Server-Gate erlauben `status==='confirmed' || status==='postponed'`). Die
  Versand-/Abhol-Fristprüfung (`shipIso <= todayIso`) entfällt in diesem Fall
  — der alte `rental_from` ist bei einer unbestimmten Verlegung ohnehin stale
  (liegt ggf. Wochen in der Vergangenheit). `postpone_count`/`contract_locked`
  bleiben als Schranken bestehen. Button-Label wechselt zu „Neuen Termin
  wählen". `applyPostponeDateMove` reaktiviert `postponed`→`confirmed`
  bereits unabhängig vom Aufrufer (Admin/Kunde) — keine Änderung dort nötig.
- **Admin-Endpoint `POST /api/admin/booking/[id]/postpone`** (Permission via
  Prefix `/api/admin/booking` → `tagesgeschaeft`), keine Zeit-/Einmal-Limits:
  - `mode='date'`: `applyPostponeDateMove` (Reaktivierung aus `postponed` →
    zurück auf `confirmed`). War der Vertrag signiert → `archiveContractVersion`
    + Reset (`rental_agreements` löschen, Flags leeren) + `sendContractResignRequest`
    (Kunde unterschreibt neu). `sendPostponementConfirmation` (mode `date`).
  - `mode='indefinite'`: `status='postponed'`, Anker/Original setzen,
    `releaseAccessoryUnitsFromBooking` (Zubehör frei; Kameras implizit),
    `sendPostponementConfirmation` (mode `indefinite`, Wortlaut „melde dich").
    Defensiver Spalten-Strip (Status + Notiz laufen auch ohne Migration durch).
- **E-Mail** `sendPostponementConfirmation` (`lib/email.ts`, emailType
  `booking_postponed`), registriert in `TYPE_LABELS` (`/admin/emails`) +
  `EMAIL_TEMPLATE_CATALOG` (`/admin/emails/vorlagen`, id = emailType, damit
  Override greift). Audit `booking.postpone`.
- **UI Kunde** (`/konto/buchungen`): Button „📅 Verlegen" (Gate ≈ serverseitig,
  Server autoritativ). `PostponeModal` öffnet direkt den `AvailabilityCalendar`
  mit `forceDays = days` → **ein Klick aufs Startdatum markiert den ganzen
  Zeitraum**, grün = frei / rot = belegt; darunter Vertrags-Neu-Unterschrift
  (Canvas) + zwei Pflicht-Checkboxen. Ein Submit, keine Zahlung.
- **UI Admin** (`/admin/buchungen/[id]` → Reiter „Bearbeiten"): `PostponeSection`
  (Modus „Auf neuen Termin" / „Auf unbestimmte Zeit" + Pflicht-Grund + „Kunde
  benachrichtigen"). `NextActionBar`-Case `postponed` → „📅 Neuen Termin
  festlegen"; amber Banner bei `status='postponed'`.
- **Bewusst NICHT im Scope:** Dauer-/Preisänderung beim Verlegen (bleibt in
  „Bestellung bearbeiten"), nullable `rental_from/_to` (NOT NULL bleibt —
  „unbestimmt" läuft über den Status), Kunden-„unbestimmt" (nur Admin).
- **Go-Live TODO:** Beide Migrationen ausführen
  (`supabase-bookings-postpone.sql` + `supabase-accessory-assign-exclude-postponed.sql`).
  Ohne sie: Kunden-Endpoint/Admin-`indefinite` melden Fehler bzw. persistieren
  Anker/Marker nicht (defensive Fallbacks greifen, aber der Storno-Anker + die
  echte Zubehör-Freigabe wirken erst nach der Migration).

### Gespeicherte Zahlungsmittel — Karte hinterlegen für schnelleres Buchen (Stand 2026-08-04)
Kunden können im Konto eine Kreditkarte hinterlegen; sie erscheint dann in
**beiden** Zahlungsflows (Warenkorb-Checkout `/checkout` UND Direkt-/Angebots-
Buchung `/kameras/[slug]/buchen`) im Stripe Payment Element **vorausgewählt** →
kein erneutes Karten-Eintippen. cam2rent hatte vorher KEINEN Stripe-Customer-
Layer (Zahlungen liefen anonym über PaymentIntents) — der wird hier neu
eingeführt.
- **Ansatz (bewusst maximal additiv, degradiert überall auf das heutige
  Verhalten):** Pro Kunde ein Stripe-Customer, an dem die gespeicherten Karten
  hängen. Im Checkout wird der Customer an den PaymentIntent gehängt + eine
  **`CustomerSession`** (nur `payment_method_redisplay` + `payment_method_remove`)
  erzeugt und ans `<Elements>` durchgereicht → das native Payment Element zeigt
  die gespeicherte Karte. **Bewusst KEIN `payment_method_save`** in der Session
  (kollidiert mit dem `setup_future_usage`, das die Intent-Routen für die
  Kaution-Vorautorisierung setzen) — das **Speichern** einer Karte läuft
  ausschließlich über die dedizierte Konto-Seite (SetupIntent), konfliktfrei und
  ohne Eingriff in den kritischen Confirm-Pfad. `setup_future_usage` unverändert.
  Die bestehende Redirect-`confirmPayment`- + `confirm-cart`/`confirm-booking`-
  Pipeline bleibt **1:1** — der Customer wird nur zusätzlich an die Intents
  gehängt (nötig, damit die Kaution-Confirm mit einer customer-attachten
  Payment-Method funktioniert; ohne Kaution-Modus irrelevant).
- **Test/Live strikt getrennt:** Der Customer lebt in genau EINEM Stripe-Account.
  Zwei Spalten `profiles.stripe_customer_id` (Live) + `stripe_customer_id_test`
  (Tester ODER env-mode=test). Migration
  `supabase/supabase-profiles-stripe-customer.sql` (idempotent, additiv).
  **Service-role-only** — NICHT in den column-level `GRANT UPDATE` für
  `authenticated` aufnehmen (Kunde darf die ID nicht selbst setzen); gesetzt wird
  sie nur serverseitig beim Anlegen des Customers.
- **Shared-Lib `lib/stripe-customer.ts`** (alle Helfer best-effort/defensiv →
  null bei Fehler, Checkout läuft dann ohne gespeicherte Karten weiter):
  `resolveUserStripe(userId)` (spiegelt `tester ? getTesterStripe() : getStripe()`
  + `useTest`), `getStoredCustomerId`, `getOrCreateStripeCustomer` (legt Customer
  im richtigen Account an + persistiert, verifiziert Existenz bei Account-/Mode-
  Wechsel), `createPaymentElementSession` (CustomerSession, nur redisplay+remove),
  `listSavedCards` (setzt jede Karte auf `allow_redisplay='always'`, sonst filtert
  die Redisplay-Regel SetupIntent-Karten mit Default `'unspecified'` aus).
- **Konto-Seite `/konto/zahlungsmittel`** (neuer Tab in `app/konto/layout.tsx`):
  Karte hinterlegen (SetupIntent card-only → `confirmSetup` mit
  `redirect:'if_required'`), Liste gespeicherter Karten (Marke/•••• last4/Ablauf),
  Entfernen (detach). Nutzt `getStripePromise({ userId })` (Tester/Test/Live-Key).
- **APIs** (Cookie-Auth, kunden-eigen): `POST /api/zahlungsmittel/setup-intent`
  (Customer anlegen + SetupIntent, Rate-Limit 15/min), `GET /api/zahlungsmittel`
  (Karten-Liste), `DELETE /api/zahlungsmittel` (`{paymentMethodId}`, Ownership-
  Check pm.customer===customerId, detach).
- **Intent-Routen** `app/api/checkout-intent` + `app/api/create-payment-intent`:
  je ein best-effort Block direkt nach der Stripe-Instanz-Wahl → Customer +
  CustomerSession; `customer` an Haupt- **und** Deposit-Intent; Antwort um
  `customerSessionClientSecret` erweitert. **Client** (`app/checkout/page.tsx` +
  `app/kameras/[slug]/buchen/page.tsx`): neuer State `customerSessionSecret` aus
  der Antwort, optional als `customerSessionClientSecret` in die `<Elements>`-
  `options` (fehlt es → heutiges Verhalten). Keine Änderung am Confirm/Redirect.
- **DSGVO:** Kartendaten liegen ausschließlich bei Stripe (nie bei cam2rent) —
  Hinweis auf der Konto-Seite. ⚠️ **Offen/gemeldet:** Datenschutzerklärung + AGB
  sollten die Speicherung von Zahlungsmitteln bei Stripe erwähnen (nicht aus der
  Sandbox anpassbar — DB-Rechtstexte über `/admin/legal`).
- **Bewusst NICHT im Scope:** „Karte während des Checkouts speichern"-Checkbox
  (native `payment_method_save` in der Session — wegen `setup_future_usage`-
  Konflikt bewusst weggelassen; kommt ggf. als v2 nach Live-Test), PayPal-
  Speicherung (nur Karten), 1-Klick-Bypass des Payment Elements.
- **Go-Live TODO:** siehe „Noch offen".

### Neukunden zahlen immer sofort — Zahlungslink-Pfad entfernt (Stand 2026-06-16)
Der frühere „erste Buchung → `pending_verification` → Admin gibt frei → Kunde
bekommt Zahlungslink per E-Mail"-Pfad ist aus dem **Kunden-Flow entfernt**.
Neuregistrierte/unverifizierte Kunden zahlen jetzt **immer direkt im Checkout**,
ohne Betrags- oder Vorlauf-Grenze. Der Ausweis wird nach der Zahlung
hochgeladen und **vor dem Versand** geprüft (Buchung trägt
`verification_required=true`, Status bleibt `confirmed`, Versand erst nach
`verification_gate`-Freigabe).
- **`app/api/checkout-intent`** (Warenkorb): der `!verificationDeferred → 403`
  und die beiden Schranken (`VERIFICATION_REQUIRED_FOR_AMOUNT` /
  `_FOR_SHORT_NOTICE`) sind raus. Unverifiziert ⇒ immer erlaubt,
  `metadata.verification_required='1'`. Der Refund-Loop-Schutz
  (`TOO_MANY_AUTO_CANCELS`, 2× Auto-Storno) bleibt als Anti-Abuse. `getCheckoutConfig`-
  Import entfernt (Flag wird nicht mehr gelesen).
- **`app/api/create-payment-intent`** (Direkt-Buchung): der harte
  `NOT_VERIFIED`-403 ist raus → unverifizierte Direkt-Buchungen dürfen zahlen,
  `metadata.verification_required='1'` (confirm-booking liest es). Vorher konnte
  der Direkt-Flow von Unverifizierten gar nicht bezahlt werden.
- **`app/checkout/page.tsx`**: die zwei Unverifiziert-Branches sind zu **einem**
  Sofortzahlungs-Button zusammengeführt (amber „Ausweis nach der Zahlung"-Hinweis).
  Der „Buchung anfragen"-Button, `handlePendingBooking`, das Pending-Erfolgs-Modal
  („Zahlungslink per E-Mail") und der `pendingSuccess`-State sind entfernt.
- **`lib/checkout-config.ts`**: `verificationDeferred` +
  `maxRentalValueForExpressSignup` + `minHoursBeforeRentalStart` werden NICHT mehr
  zum Gaten genutzt (nur noch im Typ aus Rückwärts-Kompatibilität). Toter Helper
  `checkExpressSignupEligibility` gelöscht. `expressSignupEnabled` bleibt aktiv.
- **`components/admin/CheckoutConfigSection.tsx`**: der „Ausweis-Check erst vor
  Versand"-Toggle + die beiden Schranken-Eingaben sind durch eine Info-Box
  ersetzt; der Express-Signup-Toggle bleibt.
- **Nicht angefasst:** die Admin-Payment-Link-Infrastruktur (`booking-approve`,
  „Zahlungslink erneut senden" auf der Buchungsdetailseite) bleibt für
  **bestehende** `awaiting_payment`-/`pending_verification`-Buchungen + manuelle
  Buchungen erhalten. Die Route `POST /api/create-pending-booking` hat keinen
  Aufrufer mehr (bewusst nicht gelöscht, harmlos).

### Express-Signup + verzögerte Verifizierung (Stand 2026-04-21)
> **Veraltet (siehe Notiz oben, Stand 2026-06-16):** Der `verificationDeferred`-
> Toggle + die beiden Schranken steuern den Kunden-Flow nicht mehr — Neukunden
> zahlen immer sofort. Der folgende Abschnitt beschreibt den alten Stand.

Optionaler smootherer Neukunden-Flow, zwei Admin-Toggles unter `/admin/einstellungen`:

- **`expressSignupEnabled`**: Neukunde kann direkt im Checkout Konto anlegen (E-Mail + Passwort + Name). Server-Route `/api/auth/express-signup` nutzt Admin-API mit `email_confirm: true`, damit der Client sofort per `signInWithPassword` eine Session bekommt. Rate-Limit 5/h pro IP. Bei bekannter E-Mail schaltet die UI automatisch auf Login um.
- **`verificationDeferred`**: Unverifizierte Kunden dürfen bezahlen. Die Buchung wird mit `verification_required=true` geschrieben (Migration `supabase-verification-deferred.sql`), der Status bleibt `confirmed`. Der Ausweis-Upload erfolgt nach der Buchung; ohne Freigabe kommt die Kamera nicht zum Versand.
- **Schutzschranken** in `lib/checkout-config.ts`: `maxRentalValueForExpressSignup` (Default 500 €) + `minHoursBeforeRentalStart` (Default 48 h). `checkout-intent` blockiert mit eigenem Code `VERIFICATION_REQUIRED_FOR_AMOUNT` / `_FOR_SHORT_NOTICE`, wenn die Regeln verletzt sind — fällt dann elegant auf den bestehenden `pending_verification`-Pfad zurück.
- **UI:** `components/checkout/ExpressSignup.tsx` ist ein 3-Schritt-Flow (`auth → upload → done`). Nach Konto-Anlage muss der Neukunde **im selben UI direkt den Ausweis hochladen** (Vorder-/Rückseite, nutzt bestehende `/api/upload-id`). „Später hochladen"-Skip als Fallback bleibt erhalten — löst aber Reminder-/Auto-Storno-Flow aus. Bestandskunden-Login (Mode „Anmelden") überspringt den Upload-Step.
  - **Kamera ODER Galerie pro Ausweis-Seite (Stand 2026-06-13):** Jede Seite (Vorder-/Rückseite) hat ein klickbares Vorschaufeld + zwei explizite Buttons „📷 Foto aufnehmen" (Kamera) und „🖼 Galerie". Technisch zwei versteckte `<input type="file">` pro Seite: Kamera = `accept="image/*" capture="environment"` (öffnet direkt die Rückkamera auf Mobile), Galerie/Datei = `accept="image/jpeg,png,webp,heic,heif"` ohne `capture` (Foto-Mediathek/Datei). Auf Desktop wird `capture` ignoriert → beide öffnen den Datei-Dialog. Gemeinsamer Render-Helper `renderIdSide(side)`.
  - **Pflicht-Upload bei Registrierung UND Checkout-Schnellregistrierung (Stand 2026-06-14):** Neuer Prop `requireUpload?: boolean`. Wenn `true`, wird der „Später hochladen"-Skip ausgeblendet → der Ausweis-Upload ist Pflicht. Sowohl die Registrierungs-Seite (`/registrierung`) ALS AUCH die Checkout-Schnellregistrierung (`app/checkout/page.tsx`, `showExpressSignup`-Maske) setzen `requireUpload`. Bestandskunden-Login umgeht den Upload-Step generell (kein erneuter Ausweis nötig). **Hinweis:** Der separate Admin-Flag `verificationDeferred` (unverifizierter, BEREITS eingeloggter Bestandskunde darf zahlen + Ausweis nach der Buchung nachreichen) ist davon unabhängig — er steuert nur den Zahl-Schritt eines schon existierenden Kontos, nicht die Konto-Anlage. Default OFF.
  - **Ausweis VOR der Konto-Anlage bei `requireUpload` (Stand 2026-06-14):** Reihenfolge umgedreht, damit der Upload nicht mehr übersprungen werden kann. Statt „Konto erstellen → Upload-Step" (der durch einen Auto-Redirect übersprungen wurde) ist der Flow jetzt: Auth-Formular → Button **„Weiter: Ausweis hochladen"** (legt das Konto NOCH NICHT an, nur Formular-Validierung via `validateSignupForm`, dann `step='collect'`) → **`collect`-Step** mit Vorder-/Rückseite-Auswahl → Button **„Konto erstellen"** ist erst klickbar, wenn **beide** Seiten gewählt sind. Klick (`handleCreateAndUpload`) legt das Konto an (`createAccountAndLogin`) UND lädt im selben Handler den Ausweis hoch (`handleUpload`) → kein Zeitfenster mehr, in dem das Konto existiert aber der Upload offen ist. `accountCreated`-State verhindert doppelte Konto-Anlage bei Retry nach fehlgeschlagenem Upload (dann nur Re-Upload). Notausgang-Link im `collect`-Step nur nach `uploadFailed` (Konto schon da → eingeloggt, keine Sackgasse). Der alte `upload`-Step bleibt für den Checkout (`requireUpload=false`) unverändert (`handleSignup` → `step='upload'` mit Skip). Zusätzlich: Registrierungs-Seite unterdrückt ihren „schon eingeloggt → weiterleiten"-Effekt ab Flow-Start (`onAuthCompleted` → `authStarted`).
  - **Upload-Robustheit (Stand 2026-06-14):** Nach einem Support-Fall („Seite hängt beim Ausweis-Upload") gehärtet. (a) **Client-Verkleinerung** vor dem Upload via `shrinkImageFileIfNeeded(file, 2_500_000)` (`lib/shrink-image-client.ts`) — große Handy-Fotos (HEIC/3–5 MB) werden im Browser auf ~Hunderte KB geschrumpft, Upload ist auf Mobilfunk schnell. `handleFile` lehnt erst > 30 MB hart ab (vorher 5 MB → große Fotos wurden gar nicht erst akzeptiert). (b) **Timeout** via `AbortController` (90 s) → der „Wird hochgeladen…"-Spinner dreht nicht mehr endlos; `AbortError` zeigt eine klare „Internetverbindung prüfen (WLAN)"-Meldung. (c) **Notausgang bei Pflicht-Upload:** schlägt der Upload fehl/timeoutet (`uploadFailed`), erscheint trotz `requireUpload` ein „Ausweis später im Konto hochladen"-Link (`handleSkipUpload`) — der Kunde ist bereits eingeloggt und sitzt nicht in der Sackgasse fest. Unter normalen Bedingungen bleibt der Upload Pflicht (Link erscheint nur nach einem Fehlversuch). Das ersetzt das bisherige „Konto erforderlich"-Screen in `/checkout`, wenn Flag an. Für unverifizierte Kunden mit `verificationDeferred=true` erscheint statt „Buchung anfragen" der normale Zahlungs-Button mit amber-Hinweisbox zum Ausweis-Upload.
- **E-Mail:** Buchungsbestätigung enthält bei `verificationRequired` einen roten CTA-Block „Ausweis jetzt hochladen" mit Link auf `/konto/verifizierung`.
- **Admin-Versand-Seite** (`/admin/versand`): Buchungen ohne Ausweis bekommen amber Card-Border + Badge „Ausweis fehlt". API `/api/admin/versand-buchungen` liefert zusätzlich `verification_required`, `verification_gate_passed_at`, `customer_verification_status` — defensiv geladen, keine 500er wenn Migration fehlt.
- **Admin-Freigabe:** `PATCH /api/admin/booking/[id]` akzeptiert `{ verification_gate: 'approve' | 'revoke' }` → setzt/löscht `verification_gate_passed_at`.
- **Crons:**
  - `/api/cron/verification-reminder` (täglich, z.B. 08:00): Erinnerungsmails an T-5/T-4/T-3, Duplikat-Schutz über `email_log`. T-3 ist die letzte Erinnerung vor Auto-Storno, Subject mit „LETZTE ERINNERUNG"-Prefix.
  - `/api/cron/verification-auto-cancel` (täglich, z.B. 14:00): Storniert Buchungen bei **T-2** (Mietbeginn in max. 2 Tagen), erstattet via Stripe-Refund, hebt Deposit-Pre-Auth auf, schickt Absage-Mail. T-2 gewählt, damit Standard-Versand (2 Tage Laufzeit) den Termin noch halten kann, wenn Verifizierung kurz vor dem Cron durchgeht.
- **Sicherheits-Gate:** `confirm-cart` + `confirm-booking` schreiben `verification_required=true` nur wenn `checkout-intent` das Flag in `metadata` bzw. Context gesetzt hat — ohne aktiven Feature-Flag bleibt alles 1:1 wie zuvor.
- **Go-Live TODO:** SQL-Migration `supabase-verification-deferred.sql` ausführen + zwei Crontab-Einträge hinzufügen:
  ```
  0 8  * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/verification-reminder
  0 14 * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/verification-auto-cancel
  ```
- **Default-Verhalten:** Beide Flags sind OFF. Aktivierung unter `/admin/einstellungen` → „Checkout-Verhalten".

### Widerrufsrecht-Zustimmung § 356 Abs. 4 BGB
Wenn eine Buchung vor Ablauf der 14-tägigen Widerrufsfrist beginnt, muss der Kunde ausdrücklich zustimmen, dass cam2rent vor Fristende mit der Leistung beginnt und dass sein Widerrufsrecht dadurch erlischt.
- **Gemeinsame Checkbox** `components/booking/EarlyServiceConsentCheckbox.tsx` (Wortlaut deckt sich mit AGB § 16 Abs. 3 / Vertrag § 16 Abs. 3 / Widerrufsbelehrung). NICHT vorausgewählt, Absende-Button gesperrt bis angehakt.
- **Zwei Erfassungspfade (Stand 2026-07-27):** (1) **Warenkorb-Checkout** (`/checkout`) — conditional, sichtbar wenn frühester `rentalFrom` < 14 Tage. (2) **Angebots-/Direkt-Zahlungspfad** (`/kameras/[slug]/buchen`, offerMode → `handleProceedToPayment` → create-payment-intent → confirm-booking) — bis dahin fehlte die Zustimmung, jede Angebots-Buchung war 14 Tage kostenlos widerrufbar. Der **normale** Direkt-Flow (Nicht-Angebot) läuft über „In den Warenkorb" → `/checkout` und ist dadurch abgedeckt.
- **Erfassung:** Client liefert `early_service_consent_at` (ISO) in der Stripe-Metadata; `create-payment-intent` ergänzt serverseitig `early_service_consent_ip`. `confirm-booking` + `stripe-webhook` (Single **und** Cart) persistieren beides in `bookings.early_service_consent_at`/`_ip`.
- **Buchungsbestätigung dokumentiert Datum, Uhrzeit UND IP** (AGB § 16 Abs. 3): Block via `lib/email-consent.ts:renderEarlyServiceConsentBlock()` (pure, JSX-frei, unit-getestet). Fehlt die Zustimmung → Block entfällt komplett (keine leeren Platzhalter); fehlt nur die IP → Satz ohne IP-Fragment. IP wird escaped.
- **Admin-Buchung** (`/admin/buchungen/neu` → manual-booking): erfasst KEINE § 356-Zustimmung (Admin kann sie nicht stellvertretend erklären). Amber Hinweis im Formular („Herkunft & Notizen"): bei Lieferung vor Fristablauf ist die Zustimmung in Textform einzuholen + in den internen Notizen zu dokumentieren.
- **§ 312g Abs. 2 Nr. 9 BGB restlos aus dem UI entfernt (Stand 2026-07-27):** Die frühere Aussage „kein gesetzliches Widerrufsrecht" war FALSCH (widerspricht AGB § 16 / Vertrag § 16 / Widerrufsbelehrung, die alle ein Widerrufsrecht nach §§ 355 ff. gewähren). Eine fehlerhafte Belehrung verlängert die Widerrufsfrist auf 12 Monate + 14 Tage (§ 356 Abs. 3 S. 2). Entfernt aus: Checkout (Info + `acceptsWithdrawal`-Checkbox komplett raus, inkl. State + Button-Gate), Angebots-`PaymentStep`, `/stornierung` (Abschnitt „2. Widerrufsrecht"), Widerrufsbelehrung-Fallback (`/widerruf`), Buchungsbestätigungs-Mail. Ersetzt durch die korrekte Aussage (14-Tage-Widerrufsrecht, erlischt via § 356 Abs. 4 bei vorzeitiger Leistung, anteiliger Wertersatz). Regressionstest `lib/__tests__/widerruf-consistency.test.ts` (grep-Guard) hält „312g"/„kein Widerrufsrecht" dauerhaft aus dem Produktivcode. ⚠️ **DB-Widerrufsbelehrung** (`legal_documents` slug `widerruf`, an die Bestätigungsmail angehängt) muss ebenfalls ohne § 312g sein — im Sandbox-Env nicht prüfbar, siehe „Noch offen".
- **Haftungs-Terminologie-Guard (Stand 2026-07-27):** Derselbe Test (`lib/__tests__/widerruf-consistency.test.ts`) prüft jetzt zusätzlich die verbotenen Haftungs-Anzeige-Begriffe im Produktivcode (`app lib components data`, ohne `__tests__`). Clean-`[]`-Guards für `Reparaturdepot`, `Schadenspauschale`, `Selbstbeteiligung`, `Standard-Haftung(sschutz/soption)` (alle 0 Vorkommen). Für die als Fremdbegriff/Identifier lebenden Wörter `Versicherung` (Buchhaltungs-Kategorie „Versicherungen", KI-Leitplanken-Prompts, Pflicht-Negation „keine Versicherung im Sinne des VVG") und `Eigenbeteiligung` (DB-Feld `standardEigenbeteiligung`/Helper `getEigenbeteiligung`) je eine **Datei-Allowlist mit Begründung** (`VERSICHERUNG_ALLOWLIST`/`EIGENBETEILIGUNG_ALLOWLIST`) — eine NEUE Datei mit dem Wort bricht den Guard. Der Guard prüft nur Anzeige-/Quelltext, NICHT DB-Feld-WERTE (`haftung='standard'` bleibt). Mitgefixt: eine echte Kunden-Anzeige in `app/kameras/[slug]/buchen/page.tsx` zeigte „Eigenbeteiligung: {opt.liability}" (dead `.replace()` + verbotenes Label) → jetzt nur noch `{opt.liability}` (die Liability-Strings tragen bereits „Höchstbetrag der Ersatzpflicht"). Offen/gemeldet: die **Admin-Konfig-UI** `components/admin/HaftungContent.tsx` nutzt „Eigenbeteiligung" noch als Feld-Label (allowlistet, internes Admin-Tool — bewusst nicht eigenmächtig umbenannt).
- **Seed-/Migrations-Bereinigung (Stand 2026-07-27):** Die historischen V1-Seeds in `erledigte supabase/` (`legal-seed-{agb,impressum,haftungsausschluss,widerruf}.sql`) tragen jeweils einen **⚠️-Warnheader „NICHT ERNEUT AUSFÜHREN"** (die DB-Fassung V7/V9 ist maßgeblich; ein erneutes `publish_legal_version()` würde sie überschreiben) + wurden um die verbotene Terminologie / veraltete Gesetzesnamen bereinigt: widerruf ohne § 312g (ersetzt durch § 356-Abs.-4-Hinweis) + Telefon; impressum § 5/§§ 7–10 DDG statt TMG, § 18 Abs. 2 MStV statt § 55 RStV, ODR-Plattform raus; agb Haftungsschutz/Höchstbetrag der Ersatzpflicht statt Schadenspauschale/Selbstbeteiligung, § 19 ODR raus; haftungsausschluss Basis-Haftungsschutz + Höchstbetrag der Ersatzpflicht + Reparaturdepot gestrichen + „bestimmungsgemäßer" Nutzung. Verbotene Begriffe verbleiben nur in den erklärenden SQL-Kommentaren/`change_note`, NICHT im Rechtstext-Body. **Bewusst NICHT** nachgebildet (nicht aus der Sandbox verifizierbar): V9-Neunummerierung, „Hinweis zur Verlegung", § 12-Wechselsatz, § 22 Supabase/Cloudflare — die DB bleibt autoritativ. Aktive Migrationen `supabase/supabase-{site-visits,blog-views}.sql`: Kommentar TTDSG → TDDDG.
- **Einwilligungs-Banner / Reichweitenmessung opt-in (§ 25 Abs. 1 TDDDG, Stand 2026-07-27):** Datenschutz V6 Ziffer 13 verspricht „Ohne Einwilligung findet keine Reichweitenmessung statt." → durchgesetzt. Zentrale Client-Lib **`lib/consent.ts`**: `getConsentDecision()` (`'all'`|`'necessary'`|`null`), `trackingAllowed()`, `setConsentDecision`/`revokeConsent`/`resetConsent`, Keys `cam2rent_consent` (+ `_at` Zeitstempel, `_v` Version `2026-07`), Custom-Event `cam2rent-consent-changed`. Bei `necessary`/Widerruf werden `cam2rent_vid`/`cam2rent_sid`/`cam2rent_visit_counted` sofort gelöscht. **Banner** (`components/CookieBanner.tsx`) zeigt bei Decision `null` zwei **gleichwertige** Buttons „Ablehnen"/„Zustimmen" (identische Klassen, keine Vorauswahl, kein Dark Pattern); Alt-Einwilligungen ohne aktuelle Version werden neu abgefragt. **`PageTracker`** (ID-basiert, `page_views`) gatet auf `trackingAllowed()` und startet nach nachträglicher Zustimmung OHNE Reload (Reaktion auf das Event). ⚠️ **`VisitTracker` — Update 2026-07-28 (Owner-Entscheidung):** der cookielose `site_visits`-Zähler ist **wieder EINWILLIGUNGSFREI** (zählt jeden Besuch), damit die Admin-Statistik „mit/ohne Cookies" echte Zahlen zeigt (sonst war „ohne Cookies" strukturell 0). Zulässig, weil der Zähler **NICHTS im Endgerät speichert** (kein Cookie/localStorage/sessionStorage — die frühere `cam2rent_visit_counted`-Dedup entfernt → § 25 Abs. 1 TDDDG nicht berührt) und **keinen Personenbezug** hat (`/api/visit` → nur Tages-/Stundenzählung, keine IP/ID). Zählt 1×/Seitenaufruf (Mount). ⚠️ **Offen/gemeldet:** die Cookie-Richtlinie (`/cookie-richtlinie` Abschnitt 4) + die Banner-/DS-Aussage „Ohne Einwilligung findet keine Reichweitenmessung statt" beschreiben noch den alten (gegateten) Zustand inkl. `cam2rent_visit_counted` — auf ausdrücklichen Wunsch NICHT angepasst; sollte für den anonymen Zähler klargestellt werden. **Datenschutz-Einstellungen**: `components/ConsentSettings.tsx` (Anker `#datenschutz-einstellungen` auf `/cookie-richtlinie`, Footer-Link „Datenschutz-Einstellungen") — erlauben/ablehnen so einfach wie erteilen (Art. 7 Abs. 3 DSGVO), Widerruf stoppt sofort + löscht IDs. `components/ResetConsentButton.tsx` entfernt (in `ConsentSettings` aufgegangen). Datenschutz-Code-Fallback §8 von „Art. 6 f / widersprechen" auf Opt-in umgestellt. Tests: `lib/__tests__/consent.test.ts` (Gate-Logik, node-env-Stub).
- **Rechtstext-Versions-Snapshot + eingefrorener Höchstbetrag am Vertrag (Stand 2026-07-27):** AGB § 1 Abs. 5 / Vertrag § 1 Abs. 4 (die bei Vertragsschluss geltende Fassung bleibt maßgeblich, Ausweis mit Versionsnummer) + § 8 Abs. 2 b) (maßgeblich ist der im Vertrag ausgewiesene Höchstbetrag). Migration `supabase/supabase-bookings-terms-version.sql` (idempotent, additiv): `bookings.terms_version`/`liability_terms_version`/`withdrawal_version`/`privacy_version` (TEXT) + `terms_snapshot_at` (TIMESTAMPTZ) + `liability_max_amount` (NUMERIC). **Einfrieren zentral in `generateContractPDF`** (`lib/contracts/generate-contract.ts` → `resolveContractLegalSnapshot`): liest die aktuellen Versionsnummern (`legal_documents`/`legal_document_versions`, Slugs agb/haftungsausschluss/widerruf/datenschutz), löst die Produkt-Kategorie (`admin_config.products[id].category`) und damit den kategorie-korrekten Höchstbetrag (`getEigenbeteiligung`), und schreibt **freeze-once** (`.is('terms_version', null)`) an die Buchung. **Behebt zugleich B-Bug:** die 10 Aufrufer übergaben nie `productCategory` → der Höchstbetrag fiel immer auf 200 € zurück (360°/Vlog = 300 € wurde falsch angezeigt). Ist schon eingefroren → gefrorene Werte werden verwendet → Verlegung (§ 12 Abs. 2, kein neuer Vertrag) + Verlängerung (§ 13) behalten Fassung + Höchstbetrag. PDF (`contract-template.tsx`): neue Buchungsdaten-Zeile „Einbezogene Fassungen" (via `formatLegalVersions`) + im Hash (`buildContractText`); Basis-Box zeigt `data.eigenbeteiligung` (jetzt korrekt). Download-Route `rental-contract/[bookingId]` bevorzugt den gefrorenen `liability_max_amount` + zeigt die Versionen. Pure Helfer `lib/contracts/legal-snapshot-utils.ts` (`computeLiabilityMaxAmount`/`formatLegalVersions`, JSX-frei → testbar; Test `lib/contracts/__tests__/legal-snapshot-utils.test.ts`). **Backfill:** bestehende unterschriebene Verträge → `terms_version='unbekannt (Altbestand)'` (NICHT mit aktuellem Stand gefüllt = Falschangabe vermeiden; `terms_snapshot_at` bleibt NULL, freeze-once greift nicht mehr). **Go-Live TODO:** Migration ausführen (ohne sie läuft alles defensiv weiter — Snapshot wird nicht persistiert, PDF rendert trotzdem korrekt).
- **Vertrags-Download liefert das signierte Original + Integritäts-Hash (Stand 2026-07-27):** Mietvertrag § 22 Abs. 2 (gespeicherter Vertragstext wird ausgeliefert) + Beweiswert der Signatur. Das Original wird bei Vertragsschluss längst persistiert (`storeContract` → Bucket `contracts`, Pfad `contracts/{jahr}/{bookingId}.pdf`, `rental_agreements` mit `pdf_url`/`contract_hash`/`signed_at`/`ip_address`); `/api/rental-contract/[bookingId]` liefert es aus (konto + Admin verlinken beide dorthin, Admin-`send-email` hängt NUR das Storage-Original an, die Bestätigungsmail hängt den erzeugten-und-gespeicherten Buffer an — kein Pfad rendert das Original neu). **Neu:** (1) Migration `supabase/supabase-rental-agreements-pdf-hash.sql` (additiv: `rental_agreements.pdf_sha256`) + `storeContract` speichert den **SHA-256 der PDF-Datei-Bytes** (`lib/contracts/pdf-hash.ts`, getrennt vom logischen `contract_hash`); die Download-Route **verifiziert** beim Ausliefern die Bytes gegen den Hash und **protokolliert** eine Abweichung (Manipulation), liefert aber weiterhin das Original — es wird NIE stillschweigend eine Reproduktion untergeschoben. (2) Der **Re-Render-Fallback** (Original nicht ladbar / Altvertrag ohne gespeichertes PDF) wird jetzt bei unterschriebenen Verträgen als **„Reproduktion / Nachdruck — nicht die signierte Originalfassung"** im PDF gekennzeichnet (`RentalContractData.reproductionNote` → amber Banner) + geloggt. Defensiver Insert-Retry ohne `pdf_sha256`, falls Migration aussteht. Test `lib/contracts/__tests__/pdf-hash.test.ts`. **Go-Live TODO:** Migration ausführen (ohne sie: kein Byte-Hash gespeichert → keine Verifikation, sonst unverändert). ⚠️ **Gemeldet (nicht gebaut):** (a) Der Re-Render-Fallback nutzt weiterhin `wiederbeschaffungswert = booking.deposit` (Kaution-Anker-Feld) — nur in der gekennzeichneten Reproduktion, das gespeicherte Original hat die echten Positions-WBW; Rebuild wäre „eigenmächtiges Umbauen" des WBW/Kaution-Modells. (b) Postpone-archivierte Original-Fassungen (`bookings.contract_versions`, `contracts/verlegt/{id}/…`) haben **keinen Abruf-Pfad** (§ 12 Abs. 7 „im Kundenkonto abrufbar") — Archiv existiert, aber keine Download-UI. Beides Entscheidung offen.
- **Ausweis-Sofortlöschung bei Ablehnung + DSGVO-Löschprotokoll (Stand 2026-07-27):** AGB § 2 Abs. 3 / Datenschutz Ziffer 6 („bei Ablehnung unverzüglich"). Der live genutzte Reject-Handler `app/api/admin/verify-customer/route.ts` löschte bei `rejected` bisher nur den Status → die Ausweisdateien blieben bis zum nächsten `dsgvo-cleanup`-Lauf liegen. Jetzt: sofortige Löschung (Storage `id-documents` + DB-Verweise `id_front_url`/`id_back_url` genullt) direkt im Handler + Audit `customer.id_deleted`. Der `dsgvo-cleanup`-Cron (90 Tage ab `verified_at` — bereits korrekt an den Verifizierungsabschluss gekoppelt, nicht ans Ende der Geschäftsbeziehung) protokolliert jetzt **jeden** Löschvorgang per `logAudit` (Zeitpunkt, User-ID, Dateianzahl, Grund — niemals Dateiinhalt).
- **Konto-Lebenszyklus-Fristen an Zusagen angepasst (Stand 2026-07-27):** AGB § 19 Abs. 3 / Datenschutz Ziffer 6/15. `lib/account-lifecycle-config.ts` Defaults korrigiert: inaktiv **730 Tage (24 Monate)** statt 365, Vorwarnungen **≥ 30 Tage** in beiden Fällen (`unverified_grace_hours` 48→720, `inactive_grace_days` 14→30, `unverified_warn_after_days` 28→30); die Vorwarn-Minimums werden im Clamp **erzwungen** (kürzere Admin-Werte werden angehoben). Inaktiv-Pfad (`account-cleanup` Cron) nimmt jetzt Konten mit **jeder** Buchung aus (`userIdsWithAnyBooking` statt nur offener Buchungen — Legal „ohne Buchung"; Buchungshalter fallen unter die 10-Jahres-Aufbewahrung § 19 Abs. 4). Inaktiv-Warnmail: hartkodiertes „über ein Jahr" neutralisiert. Pure `normalizeAccountLifecycleConfig` extrahiert + getestet (`lib/__tests__/account-lifecycle-config.test.ts`). ⚠️ **Bewusst NICHT gebaut (gemeldet, Entscheidung offen):** (1) inaktive No-Booking-Konten werden weiterhin nur **deaktiviert, nicht gelöscht** („danach löschen" fehlt); (2) kein automatisches Anonymisieren von Buchungshaltern nach Ablauf der 10-Jahres-Frist. Beides ist irreversible Löschmechanik → braucht ausdrückliche Freigabe.
- **Admin-Label „Eigenbeteiligung" → „Höchstbetrag der Ersatzpflicht" (Stand 2026-07-27):** `components/admin/HaftungContent.tsx` Anzeige-Labels umbenannt („Fallback-Höchstbetrag der Ersatzpflicht", „Höchstbetrag der Ersatzpflicht pro Kategorie", Premium-Badge „Höchstbetrag 0 €"). DB-Feldnamen `standardEigenbeteiligung`/`eigenbeteiligungByCategory` **unverändert** — dadurch matcht der Terminologie-Guard die Datei weiterhin (Substring in `standardEigenbeteiligung`), der `EIGENBETEILIGUNG_ALLOWLIST`-Eintrag bleibt (Begründung aktualisiert: nur noch DB-Identifier). Vollständige Entfernung aus der Allowlist wäre nur mit Umbenennung des DB-Felds möglich (Teil D untersagt das) — gemeldet.
- **Storno-Staffel drift-proof aus `CANCELLATION_TIERS`:** `lib/cancellation-text.ts` (`describeCancellationTiers`/`cancellationTierLine`/`cancellationSummaryLine`) rendert die Staffel (AGB § 15: >7 T 100 %, 3–7 T 50 %, <3 T **10 %** Erstattung) aus der einen Quelle `data/cancellation.ts`. Genutzt in Buchungsbestätigungs-Mail, Checkout, Angebots-`PaymentStep`, `/stornierung`. Alte Falschtexte („≤ 2 Tage: keine Erstattung", „voller Mietpreis", „0 %") in Mail/UI/FAQ/`/konto/buchungen` korrigiert.
- **Checkbox** (3. im Checkout, conditional): Nur sichtbar wenn frühester `rentalFrom` < 14 Tage von heute. Buchen-Button disabled bis angekreuzt.
- **DB-Spalten** in `bookings` (Migration `supabase-widerruf-consent.sql`): `early_service_consent_at` (timestamptz) + `early_service_consent_ip` (text).
- **APIs:** `checkout-intent` speichert IP zusätzlich im Checkout-Context; `confirm-cart` + `create-pending-booking` schreiben Timestamp + IP in `bookings`.
- **Buchungsbestätigungs-E-Mail** enthält bei vorliegender Zustimmung einen zusätzlichen Satz in der Storno-Box: „Zustimmung zur vorzeitigen Leistungserbringung gemäß § 356 Abs. 4 BGB erteilt am TT.MM.JJJJ um HH:MM Uhr."
- **Vertragsparagraph § 13** („Widerrufsrecht") um einen zweiten Absatz ergänzt, der auf § 356 Abs. 4 BGB und die Zustimmung im Buchungsprozess verweist.
- Checkbox-Wortlaut: „Ich verlange ausdrücklich, dass cam2rent vor Ablauf der 14-tägigen Widerrufsfrist mit der Ausführung der Dienstleistung beginnt. Mir ist bekannt, dass mein Widerrufsrecht mit vollständiger Vertragserfüllung durch cam2rent erlischt (§ 356 Abs. 4 BGB)."

### Überbuchungsschutz — Live-Stock + harte Server-Sperre (Stand 2026-05-31)
**Hintergrund:** Eine Insta360 X5 war doppelt buchbar, obwohl nur 1 Exemplar existiert. Ursache: `admin_config.products[id].stock` ist ein **veralteter Cache-Wert** (stand auf `3`), und der Kunden-Kalender (`/api/availability`) las ihn 1:1 als Kapazität → bot 3 parallele Buchungen an. Zusätzlich gab es **gar keine** serverseitige Verfügbarkeitsprüfung beim Buchen — nur der Browser-Kalender schützte.
- **Schicht 1 — Live-Stock (`lib/get-products.ts`):** `getProducts()` leitet `stock` jetzt IMMER aus den echten physischen Einheiten ab, nicht aus dem Config-Wert. Quelle der Wahrheit ist die neue Welt (`inventar_units` via `migration_audit`-Mapping, `typ='kamera'`, nicht `ausgemustert`); nur wenn ein Produkt dort gar nicht existiert, Fallback auf `product_units` (alte Welt), erst dann auf den Config-`stock` (Pre-Inventory-Altbestand). Die beiden Welten werden **NICHT summiert** (Mirror würde sonst doppelt zählen → neue Welt hat Vorrang). `productsWithUnits`/`hasUnits` (Waitlist-UI) bleibt unverändert. Wirkt automatisch überall, wo `product.stock` gelesen wird: Kalender, `extend-booking`, `confirm-extension`, `check-availability`, Gantt.
- **Schicht 2 — Harte Sperre vor Zahlung (`lib/camera-availability-check.ts`):** `findCameraOverbookingConflict(supabase, {productId, rentalFrom, rentalTo, deliveryMode, excludeBookingId?})` spiegelt die Zähllogik des Kalenders für EINEN Zeitraum (gleiche `RESERVING_BOOKING_STATUSES` + `cameras`-Resolver + Puffer/Override-Termine + Test-Isolation) und prüft den Kern-Mietzeitraum `[from..to]` gegen den Live-Stock. Eingebaut in `create-payment-intent` (Direkt-Buchung, nicht bei `isExtension`) + `checkout-intent` (pro Warenkorb-Artikel) → `409 {code:'NOT_AVAILABLE'}` BEVOR der Stripe-Intent entsteht. Fängt veraltete Browser-Tabs, parallele/sequenzielle Buchungen und Direkt-/Angebotslinks, die den Live-Kalender umgehen. Bei DB-Fehler best-effort `null` (kein Checkout-Block; Schicht 1 bleibt die Garantie).
- **Sofortmaßnahme bei stale Stock:** `/admin/preise/kameras/[id]` öffnen + speichern synct den Config-`stock` an `bridge.active` (Live-Inventarzählung). Seit Schicht 1 ist der Config-Wert aber ohnehin nicht mehr lasttragend.
- **Wichtig:** Bereits bestehende Doppelbuchungen werden NICHT automatisch aufgelöst — die müssen manuell storniert/umgebucht werden. Die Fixes verhindern nur NEUE Überbuchungen.

### Fehlerseite: veraltete App nach Update lädt automatisch neu (Stand 2026-09-29)
`app/error.tsx` erkennt Ladefehler nach einem Deploy (ChunkLoadError, „Loading
chunk…", „Failed to load server action" usw., Helper `isStaleDeployError`) und
lädt die Seite **einmal automatisch komplett neu** (Guard `sessionStorage`
`cam2rent_stale_reload`, 30 s). „Erneut versuchen" macht in diesem Fall einen
echten Reload statt nur `reset()`. Unter „Details" steht jetzt zusätzlich die
Fehlermeldung. Anlass: `/admin/urlaub` zeigte direkt nach dem Deploy die
Fehlerseite (ohne Fehler-ID = Browser-Fehler, lokal nicht reproduzierbar).
Fehlertext steht außerdem unter `/admin/client-errors`.

### Urlaubsmodus — alle freien Kameras für einen Zeitraum sperren (Stand 2026-09-29)
Neue Seite **`/admin/urlaub`** (Sidebar „Kalender & Verfügbarkeit" → „Urlaubsmodus",
Permission `tagesgeschaeft`). Der Admin trägt Urlaube ein (von/bis + optionaler
Kunden-Hinweis); in dieser Zeit ist jede **neue** Kundenbuchung gesperrt.
**Bestehende Buchungen bleiben unangetastet** — die Seite listet pro Urlaub die
Buchungen, deren Versand/Rückgabe hineinfällt, damit man sie vorher/nachher erledigt.
- **Speicherung:** `admin_settings.vacation_mode = { periods: [{id, from, to, note?}] }`
  — **keine Migration**. Lib `lib/vacation-mode.ts` (pure Helfer + `loadVacationPeriods`
  mit 30-s-Cache, `invalidateVacationCache` beim Speichern). API
  `GET/PUT /api/admin/urlaub` (Audit `vacation.update`). Tests
  `lib/__tests__/vacation-mode.test.ts`.
- **Regel:** Im Urlaub kann weder versendet/übergeben noch zurückgenommen werden.
  Eine neue Buchung ist gesperrt, sobald ihre Spanne **Versand-/Übergabetag …
  Rückgabe-Soll-Tag** (Puffer aus `booking_buffer_days`) den Urlaub berührt.
- **Kunden-Kalender** (`/api/availability/[productId]`): Tage im Bereich
  [Urlaubsbeginn − Puffer nachher, Urlaubsende + Puffer vorher] kommen als
  `status:'blocked'` + `reason` („Urlaub vom … bis …") — `AvailabilityCalendar` zeigt
  den Grund als Tooltip, und gesperrte Tage wirken als Grenze für die Endauswahl.
- **Harte Sperre** `findCameraOverbookingConflict` liefert bei Urlaub einen Konflikt
  mit `vacation` + `resumeFrom` → greift in `checkout-intent`, `create-payment-intent`
  (eigene Urlaubs-Fehlermeldung), Kunden-Verlegung, Preisrechner/48-h-Reservierung
  und der KI-Terminsuche (`finde_alternativtermine` springt über `resumeFrom` direkt
  hinter den Urlaub). Neuer Param `ignoreVacation` — gesetzt bei **Admin-Verlegung**.
  **Manuelle Admin-Buchungen** (`/admin/buchungen/neu`) nutzen diesen Check nicht
  und bleiben im Urlaub möglich.
- **Anzeige im Admin (Stand 2026-09-29):** `GET /api/admin/availability-gantt`
  liefert zusätzlich `vacations` (Zeiträume im angezeigten Bereich). Der
  Verfügbarkeits-Kalender (`/admin/verfuegbarkeit`) färbt die Tages-Köpfe aller
  drei Reiter amber mit 🌴 (Tooltip mit Zeitraum/Hinweis), freie Kamera-Zellen im
  Urlaub werden amber statt grün („für Kunden gesperrt"), dazu Legenden-Eintrag +
  Hinweisbox mit Link auf `/admin/urlaub`. Gezeigt werden nur die echten
  Urlaubstage, NICHT die gesperrten Puffertage davor/danach. Belegte Zellen
  (Buchungen im Urlaub) bleiben unverändert. Der Auftragskalender
  (`/admin/auftragskalender`, Monatsansicht) lädt `/api/admin/urlaub` und tönt die
  Urlaubstage ebenfalls amber mit „🌴 Urlaub".
- Bewusst NICHT: Zubehör-/Sets-Zellen werden nicht umgefärbt (nur der Tageskopf) —
  ohne buchbare Kamera ist Zubehör ohnehin nicht buchbar.

### Warenkorb-Reservierungen (Cart-Holds, Stand 2026-05-31)
Sobald ein **eingeloggter** Kunde eine Kamera in den Warenkorb legt, wird der gewählte Mietzeitraum (inkl. Puffer) **serverseitig für 30 Minuten für ALLE anderen Kunden reserviert**. Läuft die Buchung nicht durch, verfällt der Hold automatisch (`expires_at`) und gibt den Zeitraum wieder frei. Behebt: ein offener Warenkorb konnte vorher zwei Kunden parallel denselben Slot bis zur Zahlung durchlaufen lassen (Überbuchungs-Race), und ein nie abgeschickter Warenkorb blockierte nie etwas für andere (Browser-only-Hold).
- **Migration `supabase/supabase-cart-holds.sql`** (idempotent): Tabelle `cart_holds` (user_id, cart_item_id, product_id, rental_from/to, delivery_mode, is_test, expires_at default now()+30min). Unique-Index `(user_id, cart_item_id)` → Upsert-Ziel. RLS service-role-only.
- **`lib/cart-holds.ts`:** `syncCartHolds()` (Upsert pro Cart-Item mit gleitender 30-Min-Frist + Cleanup verwaister Holds), `releaseUserCartHolds()`, `loadActiveHoldsForProduct()` (fremde, nicht-abgelaufene Holds; eigene via `excludeUserId` raus; Test-Isolation), `holdsToBlockedDayCount()`/`getHoldBlockedDays()` (Puffer-Expansion analog Kalender, 1 Hold = 1 Einheit). Alle Helper sind defensive No-Ops bei fehlender Migration.
- **Anlegen:** läuft über den bestehenden `POST /api/cart/sync` (CartProvider feuert ihn ohnehin bei jeder Cart-Änderung, 2 s debounced, nur eingeloggt). Leerer Warenkorb → alle Holds des Users freigeben. `is_test` aus `isUserTester`.
- **Wirkung im Kalender:** `/api/availability/[productId]` zählt fremde Holds als belegt mit (`heldCount` pro Tag), ermittelt die eigene User-ID aus dem Session-Cookie (`excludeUserId`) → der Kunde sieht seinen eigenen Warenkorb nicht als ausgebucht; die client-seitige `extraHoldRanges`-Logik bleibt dafür zuständig.
- **Harte Sperre:** `findCameraOverbookingConflict` (`lib/camera-availability-check.ts`) zählt fremde Holds ebenfalls mit (`excludeUserId` durchgereicht von `create-payment-intent` + `checkout-intent`) → ein Hold blockt auch den Checkout, nicht nur die Anzeige.
- **Freigabe:** `confirm-cart` + `confirm-booking` rufen `releaseUserCartHolds(user)` nach erfolgreichem Schreiben (echte Buchung ersetzt den Hold).
- **Cleanup-Cron `/api/cron/cart-holds-cleanup`** (alle 15 Min): löscht abgelaufene Holds (reine Hygiene, Lese-Filter ignorieren sie schon). `verifyCronAuth` + `acquireCronLock`.
- **Nur eingeloggte:** anonyme Besucher erzeugen keinen Hold (Checkout verlangt ohnehin Login). Bewusste Entscheidung gegen Bot-Missbrauch.
- **Go-Live TODO:**
  1. Migration `supabase/supabase-cart-holds.sql` ausführen. Ohne sie läuft alles wie vorher (Helper sind No-Ops, kein Hold-Layer).
  2. Crontab (alle 15 Min, `--resolve` Pflicht wegen Cloudflare):
     ```
     */15 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/cart-holds-cleanup
     ```

### Kontogebundener Warenkorb — geräteübergreifend + browser-persistent (Stand 2026-08-09)
Der Warenkorb ist jetzt **an das Kundenkonto gebunden**, nicht mehr nur an den
Browser. Ein eingeloggter Kunde findet seinen Warenkorb auf **jedem Gerät** und
**auch nach dem Leeren des Browsers** wieder — die Items werden beim Login vom
Server geladen. **Keine Migration, kein Schema-Change** — nutzt die bereits
existierende `abandoned_carts`-Tabelle (ein aktiver Eintrag pro Kunde mit
`items` JSONB, bislang nur für die Abandoned-Cart-Erinnerungsmail befüllt, aber
nie zurückgeladen).
- **`GET /api/cart/sync`** (neu, Cookie-Auth): liefert die Items des aktiven
  `abandoned_carts`-Eintrags des eingeloggten Kunden (`recovered=false`). Rein
  lesend (kein Hold-Sync). Defensiv → `{ items: [] }` bei Fehler. Der bestehende
  `POST /api/cart/sync` (schreibt Items + Hold-Sync, seit Sweep 8 session-gepinnt)
  ist **unverändert**.
- **`components/CartProvider.tsx`:**
  - **Laden beim Login:** neuer Effekt auf `[user, hydrated]` — sobald ein User da
    ist, wird `GET /api/cart/sync` geholt und per `mergeCarts()` mit dem lokalen
    Warenkorb **zusammengeführt** (Union, inhaltliches Dedup via `cartItemKey` =
    Produkt + Zeitraum + Haftung + Liefer-/Versandart + Zubehör; die zufällige
    `id` taugt nicht als Schlüssel). Es geht also nichts verloren, wenn auf
    Gerät A lokal + auf dem Server (Gerät B) je etwas liegt.
  - **Leeren beim Logout:** wechselt `user` von gesetzt → null, wird der **lokale**
    Warenkorb geleert (`setItems([])` + `localStorage.removeItem`). Die
    **Server-Kopie bleibt** (der Sync-Effekt schreibt bei fehlendem User nicht →
    kein Delete) → beim nächsten Login kommt der Warenkorb zurück. Auf geteilten
    Geräten sieht der nächste Nutzer den Warenkorb nicht.
  - **Race-Absicherung (kritisch):** `loadedForUserRef` merkt, für welche
    User-ID der Server-Warenkorb schon geladen wurde. Der Sync-Effekt
    (`POST /api/cart/sync`, der bei **leerem** Warenkorb den Server-Eintrag
    **löscht**) läuft erst, wenn `loadedForUserRef.current === user.id`. Sonst
    würde ein frisches Gerät (leerer localStorage) den Server-Warenkorb löschen,
    **bevor** er geladen wird. Der Ref wird **nur nach erfolgreichem** Laden
    gesetzt — bei Netzfehler (`!res.ok`/Exception) bleibt der Sync gesperrt, damit
    ein transienter Fehler den Server-Stand nicht mit dem leeren lokalen
    überschreibt (Warenkorb bleibt lokal nutzbar, Retry beim nächsten Render).
- **Anonyme Besucher unverändert:** ohne Login lebt der Warenkorb weiter nur im
  localStorage (kein Server-Backup) — er wird beim Login mit dem Server-Stand
  gemerged.
- **Kein Ablauf:** der (jetzt kontogebundene) Warenkorb wird nicht automatisch
  gelöscht; nur die 30-Min-**Reservierung** (`cart_holds`) verfällt. Beim Checkout
  greift weiterhin der Verfügbarkeits-/Überbuchungsschutz gegen veraltete
  Zeiträume. Kauf/`clearCart` leert lokal + löscht (via leerem Sync) die
  Server-Kopie.

### Warenkorb-Erinnerung — Gutschein-Bug + Crontab (Stand 2026-08-09)
Die Abandoned-Cart-Erinnerung (`/api/cron/abandoned-cart`) war **doppelt kaputt**:
- **Kein Crontab-Eintrag** → der Cron lief nie automatisch (als einer von nur zwei
  Crons ohne Crontab-Zeile). Muss auf dem Hetzner-Server gesetzt werden (GET,
  Header-Auth, Cloudflare-Bypass via `--resolve`):
  ```
  0 */6 * * * curl -s --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/abandoned-cart
  ```
- **Gutschein wurde nie angelegt** (Bug gefixt): der Insert setzte
  `target_type: 'order'` — dieser Wert ist im CHECK-Constraint der `coupons`-Tabelle
  NICHT erlaubt (`'all'|'accessory'|'group'|'user'`) → Insert scheiterte still am
  Constraint, aber der Insert-Fehler wurde **nicht geprüft** → die Mail bot
  `COMEBACK<prozent>` trotzdem an (toter Code). Fix: `target_type: 'all'` (=
  „Alles", gilt für die ganze Bestellung, wie FEEDBACK15/NEU10) + Fehlerprüfung:
  schlägt das Anlegen fehl, wird der Code NICHT mehr in der Mail angeboten.
  Existenz-Check jetzt via `ilike` (matcht den `UPPER(code)`-Unique-Index).
- **Coupon-Eigenschaften** (unverändert): EIN geteilter Code `COMEBACK<prozent>`
  für alle (nicht personalisiert), `once_per_customer`, kein Ablauf, kein
  Gesamt-Cap, mit Auto-Rabatten kombinierbar. Wird beim ersten erfolgreichen
  Cron-Lauf einmal angelegt und danach idempotent wiederverwendet. Bereits
  verschickte Mails, die den Code nennen, funktionieren rückwirkend, sobald der
  Code existiert.

### 48-Stunden-Reservierung für Bestandskunden (Self-Service, Stand 2026-08-04)
Ein Bestandskunde ruft an → der Admin reserviert Kamera + Zubehör für einen Zeitraum
(Inventar wird für andere blockiert) und schickt dem Kunden einen Link. Der Kunde öffnet
den Link (eingeloggt), bekommt die reservierte Auswahl in den Warenkorb gelegt, kann
**alles ändern** (Kamera, Zubehör, Zeitraum) und zahlt am Ende den dann gültigen Preis
über den **normalen Checkout**. Schließt er nicht innerhalb von **48 h** ab, erlischt die
Reservierung automatisch und das Inventar wird frei. **Nur für Bestandskunden** (kein
Konto-Anlegen, keine Ausweis-Prüfung im Scope).
- **Ansatz — kein fester Zahlungslink:** Ein Stripe-Payment-Link ginge nur für einen
  festen Betrag; da der Kunde alles ändern darf, wird die Reservierung als **zeitlich
  begrenzter Inventar-Hold** modelliert (analog `cart_holds`, aber admin-erzeugt, 48 h,
  für Kamera UND Zubehör). Eigene Quelle `reservations` (nicht `cart_holds`, weil
  `syncCartHolds` beim Cart-Sync fremde Holds löschen würde).
- **Migration `supabase/supabase-reservations.sql`** (idempotent): Tabelle `reservations`
  (`token`, `user_id`, `items JSONB` = `{lines:[{productId,qty,haftung,accessories:[{accessory_id,qty}]}]}`,
  `rental_from/to`, `delivery_mode`, `shipping_method`, `is_test`,
  `status open|completed|expired|cancelled`, `expires_at`), Indizes, RLS service-role.
- **`lib/reservation-holds.ts`** (Vorbild `lib/cart-holds.ts`, defensiv/No-Op ohne Migration):
  `loadActiveReservations`, `reservationsToCameraBlockedDays` (qty+Puffer),
  `getReservationCameraBlockedDays`, `releaseUserReservations`. Wird in den **3
  Verfügbarkeits-Pfaden** mitgezählt (genau wie Cart-Holds, `excludeUserId`-aware):
  `app/api/availability/[productId]/route.ts` (Kunden-Kalender),
  `lib/camera-availability-check.ts` (harte Überbuchungssperre),
  `lib/accessory-availability.ts` (Zubehör qty-aware + Set-Expansion, neuer Param
  `excludeUserId`).
- **Anlegen:** `POST /api/admin/reservierung` (Permission `tagesgeschaeft`): Bestandskunde
  (E-Mail Pflicht) + Verfügbarkeits-Check (`findCameraOverbookingConflict` +
  `computeAccessoryAvailability`, 409 bei Konflikt) → `reservations`-Row mit `token` +
  `expires_at=now+48h` → `sendReservationLink`-Mail → Audit `reservation.create`. Plus
  `GET` (Liste) + `DELETE?id=` (zurückziehen, `reservation.cancel`).
- **Kunden-Landing:** `GET /api/reservierung/[token]` (Session-Auth + Ownership
  `user.id===user_id` + Token, 403/410 sonst) liefert fertige Warenkorb-Positionen via
  `lib/reservation-cart.ts:buildCartItemsFromReservation` (Preise aus aktuellem Katalog:
  `getPriceForDays`/`getAccessoryPrice`/`calcHaftungTieredPrice`). Seite
  `app/reservierung/[token]/page.tsx` legt die Items in den `CartProvider` und leitet auf
  `/checkout`. Der Kunde ändert dort alles frei; seine **eigene** Reservierung blockt ihn
  nicht (`excludeUserId` im harten Kamera-Gate von checkout-intent/confirm-cart —
  Zubehör ist ohnehin soft, kein Checkout-Hardgate).
- **Abschluss gibt den Hold frei:** `releaseUserReservations(user.id)` in `confirm-cart`
  + `confirm-booking` (neben `releaseUserCartHolds`) → Status `completed`, echte Buchung
  übernimmt die Blockade.
- **Ablauf:** Read-Filter `status='open' & expires_at>now` blendet abgelaufene sofort aus;
  Cron `app/api/cron/reservations-cleanup/route.ts` setzt sie auf `expired` +
  `sendReservationExpired`-Mail.
- **Admin-UI:** `/admin/reservierungen` (Sidebar „Tagesgeschäft") — Anlege-Formular
  (Kundensuche + Zeitraum + Kamera-/Zubehör-Zeilen) + Liste mit Restzeit, Link kopieren,
  zurückziehen. E-Mail-Typen `reservation_created`/`reservation_expired` in `lib/email.ts`
  + `/admin/emails` registriert.
- **Go-Live TODO:** siehe „Noch offen".

### Preisrechner — Angebots-/Verfügbarkeitstool (read-only, Stand 2026-08-04)
Für telefonische Preisanfragen: `/admin/preisrechner` (Sidebar „Tagesgeschäft").
Kamera(s) **mehrfach** + Zubehör + Haftungsschutz + Zeitraum wählen → **Preis wird
berechnet + Verfügbarkeit geprüft**. Rein lesend — keine Buchung, kein Inventar-Hold,
keine Persistenz.
- **`lib/quote.ts` → `computeQuote(supabase, input)`:** serverseitige, autoritative
  Rechnung mit denselben Helfern wie Checkout/Reservierung — Miete `getPriceForDays×qty`,
  Zubehör `getAccessoryPrice×qty`, Haftung `calcHaftungTieredPrice` (pro Kamera ×qty),
  Versand `calcShipping` (Config aus `admin_config.shipping`, Abholung=0), Rabatt (%/€ auf
  Miete+Zubehör, nicht Haftung/Versand). Verfügbarkeit: Kamera je Modell via
  `findCameraOverbookingConflict` (needed=Σqty), Zubehör via `computeAccessoryAvailability`
  (Restbestand vs. benötigt) — **ohne** Hold/excludeUserId. Sonderkondition: bei
  `customerUserId` wird `profiles.special_discount_*` via `getActiveSpecialDiscountPercent`
  aufgelöst und als `customerSpecialPercent` **informativ** zurückgegeben (kein
  Auto-Abzug; Client prefillt das Rabattfeld).
- **`POST /api/admin/preis-check`** (Permission `tagesgeschaeft` via middleware) — dünner
  Wrapper um `computeQuote`, rein lesend.
- **UI** (`app/admin/preisrechner/page.tsx`): Picker analog `/admin/reservierungen` +
  Mengen-Feld pro Kamera + Rabatt-Feld + optionaler Bestandskunde. „Berechnen" → Panel
  mit Zeilen-Breakdown, Verfügbarkeits-Badges (✓ verfügbar / rot „nur N frei"),
  Zwischensumme/Rabatt/Versand/**Gesamt** + Kaution-Info. **„📋 Angebot kopieren"**
  (formatierter Klartext → Clipboard, für E-Mail/WhatsApp). **„→ Als 48h-Reservierung
  übernehmen"** schreibt die Auswahl nach `sessionStorage['cam2rent_reservation_prefill']`
  (qty>1 → mehrere qty=1-Zeilen, Zubehör auf der ersten) und navigiert zu
  `/admin/reservierungen`, das den Prefill beim Mount liest (Kunde per id aus der
  geladenen Liste, Zeitraum/Modus/Zeilen). Keine Migration.
- **Sets wählbar + Zubehör nach Kamera gruppiert/gefiltert (Stand 2026-08-04):** Das
  „+ hinzufügen"-Dropdown jeder Kamera-Zeile ist jetzt in **zwei `<optgroup>`** geteilt —
  **Sets** + **Zubehör** — jeweils **gefiltert auf die in der Zeile gewählte Kamera**:
  Sets über `sets.product_ids` (leer = alle), Zubehör über `accessories.compatible_product_ids`
  (leer/fehlend = mit allen Kameras kompatibel, wird NIE weggefiltert — gleiche Semantik
  wie der Buchungsflow). Dafür wurde `Accessory.compatibleProductIds` ans Frontend
  durchgereicht (`data/accessories.ts` + `lib/get-accessories.ts` → `useAccessories()`),
  die Seiten fetchen zusätzlich `/api/sets` (kein neuer Hook). **Sets als Pseudo-Zubehör
  (Shop-Modell):** ein gewähltes Set liegt als `{accessory_id: setId, qty}` in
  `line.accessories`. `computeQuote` (`lib/quote.ts`) erkennt Set-IDs (`loadSets` →
  `setById`): Preis `pricingMode==='flat' ? price : price×days`, fließt in Zeilen-Subtotal
  UND Rabatt-Basis; Verfügbarkeit expandiert die Set-Bestandteile (`sets.accessory_items`,
  qty × Eintrag-qty) in den `neededAcc`-Check gegen `computeAccessoryAvailability`
  (Set-Zeile zeigt worst-case-Restbestand + „Set"-Badge, `QuoteAccessoryLine.isSet`).
  Die Reservierungs-Seite nutzt denselben gruppierten Picker; „→ Reservierung übernehmen"
  behält Set-Einträge (als Pseudo-Zubehör) in den übertragenen `accessories`.

### 48-Stunden-Reservierung — Sets im Picker (Stand 2026-08-04)
Ergänzung zur „48-Stunden-Reservierung für Bestandskunden": das Zubehör-Dropdown auf
`/admin/reservierungen` ist jetzt derselbe gruppierte Picker wie im Preisrechner (Sets +
Zubehör nach Kamera, siehe oben). So kann der Admin ein **Set direkt reservieren**, und
ein aus dem Preisrechner übernommenes Set wird korrekt angezeigt.
- **Verfügbarkeits-Check** in `POST /api/admin/reservierung`: Set-IDs werden vor dem
  `neededAcc`-Check in ihre Bestandteile expandiert (`sets.accessory_items`, qty ×
  Zeilen-qty), damit die Set-Inhalte nicht überbucht werden (analog `computeQuote`).
  Defensiv: keine Sets-Welt → keine Expansion.
- **`buildCartItemsFromReservation`** (`lib/reservation-cart.ts`) ist set-aware: ein
  Set-Eintrag rechnet seinen Set-Preis (flat/perDay) in `priceAccessories` ein und
  **behält die Set-ID** in `accessories`/`accessoryItems` — der Checkout expandiert sie
  in echte Bestandteile. So ist ein aus dem Rechner übernommenes Set im
  Kunden-Warenkorb korrekt bepreist.

### Kalender-Logik (Versand)
- **Startdatum:** Keine Sonn-/Feiertagssperre — Paket wird vorher von cam2rent verschickt. Nur 3 Tage Vorlaufzeit.
- **Enddatum:** Gesperrt wenn **Folgetag** Sonntag oder Feiertag ist (Kunde muss am nächsten Tag Paket abgeben).
- **Puffertage:** In `admin_settings.booking_buffer_days` konfigurierbar (versand_before/after, abholung_before/after).
- **Cutoff-Stunde pro Modus (Stand 2026-05-26):** Optionale Felder `versand_cutoff_hour` + `abholung_cutoff_hour` (Berlin-Stunde 0-23) im selben Setting. Ist die aktuelle Berlin-Stunde ≥ Cutoff, gilt der heutige Tag NICHT mehr als nutzbarer Vorlauf-Tag → der effektive Vorlauf erhoeht sich automatisch um +1 Tag. Verhindert „26.05. 23:59 → frueheste Miete 29.05." mit 3 Tagen Vorlauf, obwohl der Versand heute nicht mehr rausgeht. Helper `getEffectiveLeadDays(buf, deliveryMode)` in `lib/booking-buffer.ts`, genutzt von `/api/availability/[productId]`. UI: zwei Eingabefelder unter „Tage vorher/nachher blockiert" in `/admin/einstellungen?tab=allgemein` → „Puffer-Tage (Verfuegbarkeit)". Leer = aus (kein Cutoff). Reine Frontend-Anzeige-Verschaerfung — wirkt nicht auf manuelle Admin-Buchungen oder serverseitige Validierung.
- **Tooltips:** Gesperrte Tage zeigen Grund beim Hover.
- Startdatum wird immer blau hervorgehoben + Anzeige unter Kalender.
- **1-Tag-Buchung:** Doppelklick auf gleichen Tag = Start und Ende am selben Tag. Hinweis: "Wähle das Enddatum oder klicke erneut für 1 Tag"
- **Überbuchungsschutz:** Wenn Startdatum gewählt, werden alle Tage nach dem nächsten gebuchten Tag blockiert.

### Manuelle Buchung (`/admin/buchungen/neu`)
- **Datum ist Pflicht** — Datum-Felder stehen ÜBER dem Produkt-Dropdown, "Hinzufügen" ist disabled ohne Datum
- **Auto-Seriennummer:** Beim Hinzufügen wird API `/api/admin/find-free-unit` aufgerufen → findet freie Unit mit Puffertagen → Seriennummer automatisch eingetragen
- **Verfügbarkeitsprüfung:** Fehlermeldung wenn keine Kamera-Unit für den Zeitraum verfügbar
- **Sets/Zubehör gefiltert** nach Kamera-Kompatibilität (product_ids / compatible_product_ids)
- **Bezahlstatus:** "Bezahlt" / "Nicht bezahlt" — bei "Nicht bezahlt" wird `MANUAL-UNPAID-...` als `payment_intent_id` gespeichert
- **Verwendungszweck:** Format `Name - Rechnungsnummer` (z.B. "Lars Kanitzky - RE-2616-001")
- **Rabatt** (Stand 2026-05-03): Eigene Section unter „Herkunft & Notizen" — Modus `Prozent (%)` oder `Festbetrag (€)` + optionaler Grund. Basis = Miete + Zubehör + Sets (Haftungsschutz und Versand bleiben aussen vor — Haftung deckt eigene Risiken, Versand ist Durchlaufposten). Festbetrag ist auf die Rabatt-Basis gecapt. Abzug wird live in der Zusammenfassung + Rechnungsvorschau angezeigt, in `bookings.discount_amount` gespeichert (existierende Spalte, fließt automatisch in EÜR/DATEV). Notiz-String enthält den Rabatt zur Nachvollziehbarkeit.
- **Tester-User** (Stand 2026-05-03): Wenn der ausgewählte Kunde `profiles.is_tester=true` hat, wird die manuelle Buchung mit `is_test=true` gespeichert (auch im Live-Modus → raus aus Reports/EÜR/DATEV). Vertrag bekommt zusätzlich das „MUSTER / TESTVERTRAG"-Wasserzeichen via `forceTestMode: true`. Stripe spielt bei manuellen Buchungen keine Rolle (nur `MANUAL-...`-Marker als payment_intent_id).
- **Test-/Live-Kalender-Isolation** (Stand 2026-05-03): Test-Buchungen (`is_test=true`) blocken den **Kunden-Kalender** auf der Live-Seite NICHT. `/api/availability/[productId]` und `/api/accessory-availability` filtern Test-Buchungen raus, wenn der globale env-mode `live` ist. Im Test-Modus (alle Buchungen sind dann is_test=true) zählen alle. Plus: Migration `supabase-unit-assignment-tester-isolation.sql` updated die RPCs `assign_free_unit` + `assign_free_accessory_units` so, dass sie nur Buchungen mit gleichem is_test-Wert als blockierend betrachten — Test- und Live-User leben in getrennten Unit-Universen, blockieren sich physisch nicht. `/api/admin/find-free-unit` akzeptiert `?for_test=1` (default = nur Live-Konflikte zeigen). Admin-Gantt-Kalender (`/admin/verfuegbarkeit`) zeigt Test-Buchungen weiter an, markiert sie aber mit pinkem dashed-Outline + diagonalem Streifenmuster + `[TEST]`-Suffix im Tooltip. Buchungsliste + Detail haben das pinke „TEST"-Badge.
- Gast-Buchung ohne Kundenkonto (nur Name + E-Mail)
- Digitale Vertragsunterschrift auf Admin-Tablet/Handy (SignatureStep)
- Rechnung-PDF + Vertrag-PDF werden im Hintergrund generiert
- E-Mail mit Anhängen automatisch gesendet wenn E-Mail hinterlegt
- **Erfolgsseite:** Zeigt "Rechnung PDF" + "Zur Buchung" + "Neue Buchung" Buttons (keine Bankdaten mehr in UI — stehen auf der Rechnung)
- **Rechnungsvorschau:** HTML-Vorschau mit QR-Codes (Banking + PayPal) bei "Nicht bezahlt"
- Vertrag nachträglich unterschreiben: `/admin/buchungen/[id]/vertrag-unterschreiben`

### Buchungsdetail-Seite auf Reiter umgestellt (Stand 2026-05-30)
`/admin/buchungen/[id]` war trotz der 2026-05-19-Umordnung weiterhin ein
langer Scroll mit allen Blöcken untereinander. Jetzt **Reiter-Navigation
(Tabs)** + ein **immer sichtbarer „Nächste Aktion"-Button** ganz oben.
Reine Layout-/Anzeige-Umstrukturierung — **keine Funktion, kein Handler,
kein API-Call geändert**. Eine Datei: `app/admin/buchungen/[id]/page.tsx`.
- **Immer sichtbar (über den Reitern):** Header (ID/Status/erstellt),
  neue **`NextActionBar`** (prominente Karte mit Kontext-Button), die
  „Auf einen Blick"-Karte. Der „Nächste Aktion"-Button leitet je
  `status` (+ `delivery_mode`) zum nächsten echten Arbeitsschritt:
  `pending_verification` → Freigeben+Zahlungslink (`handleApproveBooking`),
  `awaiting_payment` → Zahlungslink erneut senden, `confirmed`+Versand →
  📦 Paket packen (`/admin/versand/[id]/packen`), `confirmed`+Abholung /
  `awaiting_pickup` → 📝 Übergabe vorbereiten (`/uebergabe`),
  `preparing_shipment` → Pack-Workflow, `shipped` → Als zugestellt
  markieren, `delivered`/`picked_up` → ↩ Rückgabe prüfen
  (`/admin/retouren/[id]/pruefen`), `damaged` → Schadensabwicklung;
  terminal (`completed`/`cancelled`) → ruhige „keine offene Aktion"-Karte.
  Die alten Header-Quick-Buttons (shipped→delivered, abholung→picked_up)
  sind in die NextActionBar aufgegangen.
- **5 Reiter** (`activeTab`-State, im URL-Hash persistiert via `switchTab`
  → reload-/teilbar): **Übersicht** (Buchungsdaten, Preisaufstellung,
  Zubehör & Set, Kundendaten), **Versand & Rückgabe** (Versand & Tracking,
  Versand-/Rückgabe-Termine), **Dokumente & E-Mail** (Mietvertrag,
  E-Mail-Verlauf, Dokumente/PDFs/E-Mail senden), **Bearbeiten**
  (das „Bearbeiten & Werkzeuge"-`Collapsible` mit LiabilitySection,
  BookingEditSection, WbwFinalizePanel, BillingAddressSection,
  InvoiceVersionsPanel — jetzt `defaultOpen`), **Status & Verlauf**
  (Statusverlauf-Timeline, Aktionen: Status ändern/Stornieren/Löschen).
- **Technisch:** das alte 2/3+1/3-Grid (Left/Right column) ist durch
  einen einspaltigen `space-y-6`-Container ersetzt; jede bestehende
  `<Section>` ist 1:1 erhalten und nur in `{activeTab === 'x' && (<>…</>)}`-
  Fragmente gruppiert (Boundary-Insertion, kein Section-Inhalt verändert).
  Modals (Storno/Löschen/E-Mail/Zubehör-Schaden) + alle Sub-Komponenten
  unverändert. `tsc`+`next lint` für die Datei: 0 Fehler.

### Buchungsdetail-Seite vereinfacht + neu geordnet (Stand 2026-05-19)
`/admin/buchungen/[id]` war mit ~15 gestapelten Blöcken überladen (mobil
endloser Scroll, „Notizen" eine unlesbare Wand aus Stripe-Link +
`Zubehör-Anpassung (…)`-Strings). Reine Layout-/Anzeige-Umordnung —
**keine Funktion, kein Handler, kein API-Call, kein Notiz-Schreibpfad
geändert** (CLAUDE.md-Doku-Pflicht erfüllt). Eine Datei:
`app/admin/buchungen/[id]/page.tsx`.
- **Neue Kompaktkarte „Auf einen Blick"** ganz oben (über dem 2/3+1/3-Grid,
  volle Breite, mobil zuerst): Status, Produkt+Seriennr., Zeitraum,
  Kunde+E-Mail, Gesamt, Kaution+`DepositBadge`. Read-only, nutzt nur
  vorhandene Werte/State.
- **Notizen als `NotesPanel`** (neue lokale Sub-Komponente, reine Anzeige):
  `notes.split(' | ')` → Zahlungslink wird Button „Zahlungslink öffnen"
  (`target=_blank rel=noopener`), `Stornierungsgrund:`/`Storniert…` → amber
  Stornogrund-Box, Rest → Änderungsverlauf-Liste mit „weitere anzeigen"
  (>4 Einträge). Defensiver Fallback: einzeiliger Text ohne ` | `/URL →
  Rohtext wie bisher. Schreibt nichts zurück.
- **`Collapsible`** (neue lokale Sub-Komponente, CSS-hide statt unmount →
  Formular-State bleibt beim Zuklappen erhalten): bündelt die schweren
  Panels (LiabilitySection, BookingEditSection, WbwFinalizePanel,
  InvoiceVersionsPanel) in einen **zugeklappten** Block „Bearbeiten &
  Werkzeuge" nach dem Mietvertrag. Jede bestehende Render-Bedingung 1:1
  mitgenommen. (`BookingAccessoryEditSection` wurde am 2026-05-19 entfernt
  — siehe Konsolidierungs-Notiz im Abschnitt „Zubehör einer bestehenden
  Buchung echt bearbeiten".)
- **Rechte Spalte** (Kundendaten/Aktionen/Dokumente) ist auf Desktop
  `lg:sticky lg:top-6` (Grid bekam `items-start`/`self-start`).
- Modals/Toast unverändert außerhalb von Grid/Collapsible. `tsc`+`next lint`
  für die Datei: 0 Fehler.

### Buchungsdetails (`/admin/buchungen/[id]`)
- **Zahlungsstatus direkt setzen — „Als bezahlt markieren" (Stand 2026-06-19):** In der Preisaufstellung (Reiter „Übersicht") zeigt eine Zahlungs-Zeile entweder grün **„✓ Bezahlt"** (+ Quelle „Stripe" wenn echter Zahlungseingang) oder amber **„Zahlung ausstehend"** mit grünem Button **„✓ Als bezahlt markieren"**. Spart den Umweg über `/admin/buchhaltung`. Endpoint **`POST /api/admin/booking/[id]/mark-paid`** (Permission via Prefix `/api/admin/booking` → `tagesgeschaeft`): `{ paid?: boolean, method?, date?, note? }`. Beim Markieren wird — falls noch keine `invoices`-Row existiert — eine idempotent angelegt (`storeInvoiceForBooking`, Steuer-Config aus `admin_settings`) und dann auf `status/payment_status='paid'` gesetzt (offene Mahnungen → `paid`). Eine `awaiting_payment`-Buchung wird zusätzlich auf `confirmed` gehoben (sonst würde der Auto-Storno-Cron sie doch noch stornieren). `{ paid: false }` setzt die Rechnung wieder auf `open` (Korrektur) — eine **echte Stripe-Zahlung** kann so NICHT zurückgesetzt werden (`stripe_transactions` bleibt matched → UI-Hinweis). Quelle der Wahrheit bleibt die `invoices`-Row, exakt wie der Bezahlt-Haken im Dashboard. **GET `/api/admin/booking/[id]`** liefert dafür neu `booking.paid` (bool) + `booking.paid_via` (`'stripe'|'invoice'|'derived'`) — gleiche 3-stufige Logik (Stripe → invoices → payment_intent_id-/Status-Fallback). Audit `booking.mark_paid` / `booking.mark_unpaid`. Reine Buchhaltungs-Markierung — kein Stripe-Charge, keine E-Mail.
- **Kunden-E-Mail editierbar:** Stift-Icon neben E-Mail in Kundendaten → Inline-Bearbeitung (Enter=Speichern, Escape=Abbrechen), wird auch angezeigt wenn noch keine E-Mail hinterlegt ist
- **Trackingnummer + Carrier editierbar (Stand 2026-05-19):** Stift-Icon neben „Trackingnummer" in der Section „Versand & Tracking" → Inline-Bearbeitung mit **Carrier-Dropdown (DHL/DPD)** + Nummern-Input (Enter=Speichern, Escape=Abbrechen). `tracking_url` wird beim Speichern **automatisch** je nach Carrier neu erzeugt (DHL `piececode=`, DPD `parcelId=` — gemeinsamer Helper `lib/tracking-url.ts:buildTrackingUrl`, auch von `ship-booking` genutzt). Leere Nummer → URL+Carrier `null`. **Kunde bekommt eine neue Versand-E-Mail** mit korrigiertem Link, sobald `tracking_number` oder `tracking_carrier` geändert wurde und Mail + Versand-Modus passen (non-blocking, `sendShippingConfirmation`). Carrier wird zusaetzlich als kleines Badge neben der Nummer angezeigt.
- **Rückgabe-Trackingnummer + Carrier (Stand 2026-05-19, Sichtbarkeit erweitert 2026-05-22):** Analog zum Hin-Versand, aber als interne Anzeige. **Immer** in „Versand & Tracking" sichtbar (bei `delivery_mode='versand'`) — vorher nur nach Erzeugung eines Rücksende-Etiketts (`return_label_url`). So kann der Admin die Rücksende-Nummer auch dann erfassen, wenn der Kunde selbst zurückschickt oder kein cam2rent-Etikett erzeugt wurde. Dropdown (DHL/DPD) + Nummer → `return_tracking_url` wird automatisch gebaut. **Keine Kunden-Mail** (Retoure-Tracking ist intern; das Etikett-PDF hat der Kunde bereits). Migration: `supabase/supabase-bookings-tracking-carrier-return.sql` (idempotent, 4 neue Spalten `tracking_carrier`, `return_tracking_number`, `return_tracking_url`, `return_tracking_carrier`, jeweils mit CHECK auf DHL/DPD). Defensiver Fallback im PATCH-Endpoint: bei Migration-Mismatch werden die neuen Spalten gedroppt und das Update einmal ohne sie wiederholt.
- **PATCH-Endpoint:** `PATCH /api/admin/booking/[id]` akzeptiert `{ status?, customer_email?, tracking_number?, tracking_carrier?, return_tracking_number?, return_tracking_carrier? }` — alle unabhängig voneinander änderbar (Nummern getrimmt, max 100 Z., leer → null; Carrier validiert gegen `['DHL','DPD']` über `isAllowedCarrier`; Audit `booking.tracking_update` für reine Tracking-Edits).
- **Stornieren mit Begründung:** "Stornieren"-Button öffnet Modal mit Pflicht-Freitext → Grund wird in Buchungsnotizen gespeichert
- **Endgültig löschen:** "Endgültig löschen"-Button mit Admin-Passwort-Abfrage (Passwort: Admin) → löscht Buchung + Verträge + E-Mail-Logs aus DB
- **DELETE-Endpoint:** `DELETE /api/admin/booking/[id]` mit `{ password }` im Body

### Abweichende Rechnungsadresse pro Buchung (Stand 2026-05-28)
Pro Buchung kann der Admin einen **abweichenden Rechnungsempfänger + Adresse**
hinterlegen — typischer Fall: Kunde mietet privat, lässt die Rechnung aber an
seine Firma adressieren. Die Lieferadresse (Versandetikett, Packliste),
Mietvertrag und Übergabeprotokoll bleiben dabei unverändert auf den Original-
Kunden.
- **Migration `supabase/supabase-bookings-invoice-address.sql`** (idempotent,
  additiv): `bookings.invoice_name TEXT NULL` + `bookings.invoice_address TEXT
  NULL`. NULL = Default-Verhalten (Versandadresse → Profil-Adresse, wie zuvor).
- **`lib/build-invoice-data.ts`** (einzige Quelle der Wahrheit fuer
  `/api/invoice/[bookingId]`, `lib/invoice-versions.ts`, `lib/verkauf.ts`):
  `customerName = invoice_name ?? customer_name`,
  `customerAddress = invoice_address ?? shipping_address ?? profil`. Beide
  Overrides werden getrimmt; leerer String = kein Override.
- **`app/api/admin/booking/[id]/send-email`** (manueller PDF-Versand aus
  Buchungsdetails) wendet die gleiche Override-Logik inline an, damit auch
  per Hand verschickte PDF-Rechnungen die korrigierte Adresse zeigen.
- **PATCH-Branch `billing_address`** auf `PATCH /api/admin/booking/[id]`:
  Body `{ billing_address: { invoice_name, invoice_address, reason } }`.
  Sanitisierung (Name max 200, Adresse max 500 Zeichen, getrimmt). `null`
  bzw. beide leer = Reset auf Default. `invoice_address` ist bei nicht-Reset
  Pflicht (Name allein reicht nicht — sonst sinnlos). Defensiver Migrations-
  Fallback liefert 503 mit Hinweis, falls die Spalten noch nicht existieren.
  Audit `booking.billing_address` mit altem + neuem Wert.
- **Versionierung:** `fingerprint` in `lib/invoice-versions.ts` enthält jetzt
  zusätzlich `customerName` + `customerAddress`. Eine Adress-Änderung erzeugt
  damit eine **neue Rechnungsversion** (analog zu accessory_edit/booking_edit)
  mit `triggerSource: 'manual'`. Default-Reason je nach Aktion:
  „Rechnungsadresse korrigiert" bzw. „Abweichende Rechnungsadresse entfernt"
  (vom Admin überschreibbar via `reason`). Erste Anpassung erzeugt lazy die
  v1-Baseline aus dem Pre-Mutation-Zustand. **Folge des Fingerprint-Sweeps:**
  bei bestehenden Buchungen wird die nächste Buchungs-Bearbeitung (accessory
  / booking / address) einmalig eine zusätzliche Version anlegen, weil die
  alten Fingerprints den Empfänger noch nicht enthielten — gewollt.
- **UI** (`/admin/buchungen/[id]` → Collapsible „Bearbeiten & Werkzeuge" →
  neue Section „Abweichende Rechnungsadresse" zwischen WBW-Finalisierung und
  Rechnungsversionen): Read-Mode zeigt aktuellen Stand + Button
  „+ Abweichende Adresse hinzufügen" bzw. „Bearbeiten" + „Auf Standard
  zurücksetzen". Edit-Mode mit Empfängername (optional, Placeholder = aktueller
  Kundenname), Rechnungsadresse (mehrzeilig, Pflicht), Grund (optional).
  Toast-Feedback nach Speichern weist auf die neue Rechnungsfassung hin.
- **Was nicht passiert:** Mietvertrag-PDF bleibt das signierte Original (keine
  Neugenerierung). Versandetikett, Packliste, Übergabeprotokoll, Sendcloud
  und Stripe-Daten bleiben unangetastet. `customer_name` als interner Wert
  bleibt der Original-Kunde — die abweichende Adresse ist eine reine
  **Rechnungsempfänger-Korrektur**, kein Auftraggeber-Wechsel.
- **Migration:** `supabase-bookings-invoice-address.sql` (am 2026-05-28
  ausgeführt, Datei nach `erledigte supabase/` verschoben).

### Abschluss-Bestätigungsmail bei `completed` (Stand 2026-06-09)
Sobald eine Buchung als **abgeschlossen** (`status='completed'`) markiert wird —
generisch für **Abholung UND Versand** — bekommt der Kunde eine
Abschluss-Bestätigung („Rückgabe eingegangen, alles in Ordnung, danke") inkl.
Hinweis auf das **Kundenmaterial-Programm** (Foto/Video hochladen → Rabatt-Gutschein,
CTA auf `/konto/buchungen/[id]/material`). Bei `condition='beschaedigt'` (→ Status
`damaged`, nicht `completed`) wird **keine** Mail geschickt.
- **Mail-Funktion** `sendCompletionConfirmation()` in `lib/email.ts`, emailType
  `completion_confirmation`. Enthält einen **Google-Bewertungs-CTA mit 10 %-Gutschein**
  (wenn `reviewUrl` gesetzt) und den **Kundenmaterial-Block** (nur wenn
  `ugcEnabled && ugcDiscountPercent>0`, aus `loadUgcSettings`, Default 15 %).
- **Google-Bewertung = Smart-Filter-Link** `/umfrage/[id]?t=<HMAC-Token>` (gleicher
  Mechanismus + 10 %-DANKE-Gutschein wie die separate `review_request`-Cron-Mail).
  Coupon ist pro Buchung idempotent → kein Doppel-Gutschein, auch wenn der Kunde
  beide Mails anklickt. Token via `generateSurveyToken` (`lib/survey-token.ts`);
  fehlt `SURVEY_HMAC_SECRET`/`ADMIN_PASSWORD`, wird der Bewertungs-Block einfach
  weggelassen (Mail geht trotzdem raus).
- **Zentraler Versand-Helper** `lib/booking-completion-email.ts` →
  `dispatchCompletionEmail(supabase, bookingId)`: lädt Buchung, prüft
  `status==='completed'` + E-Mail vorhanden, baut `reviewUrl` (Survey-Token),
  **Dedup über `email_log`** (`email_type='completion_confirmation'` + `booking_id`)
  → pro Buchung nur EINE Mail. Best-effort/non-blocking (fängt alle Fehler selbst).
- **Hooks (alle non-blocking):** `return-booking` (kanonischer Retouren-Pfad, nur
  bei `newStatus==='completed'`), `update-booking-status` (zusätzlich zur
  bestehenden `sendReviewRequest`), `booking/[id]` PATCH (Status→completed),
  `return-checklist` (Checkliste abgeschlossen). Dedup verhindert Doppel-Mail bei
  mehreren Pfaden.
- **Getrennt von der Bewertungs-Bitte:** Die `review_request`-Mail (Google + 10 %-
  Gutschein, Cron 3 Tage nach Mietende bzw. sofort bei manueller Statusumstellung)
  bleibt unverändert eine eigene Mail.
- **Registriert** in `app/admin/emails/page.tsx` (`TYPE_LABELS`) + Vorlagen-
  Übersicht `lib/email-previews.ts` (`EMAIL_TEMPLATE_CATALOG` → vorab ansehbar +
  per Override anpassbar unter `/admin/emails/vorlagen`).

### Rückgabe-Checkliste am letzten Miettag (Stand 2026-06-24)
Am **letzten Miettag** (`rental_to == heute`) bekommt der Kunde ~08:00 Berlin
eine Erinnerungsmail mit einer **Rückgabe-Checkliste als PDF-Anhang** (Kamera +
Seriennr. + Zubehör/Sets) — generisch für **Versand UND persönliche
Rückgabe/Abholung**. **Ersetzt** die frühere schlichte „Rückgabe heute"-Mail
(`return_reminder_0d`) und deckt zusätzlich die Status `delivered` + `picked_up`
ab (die alte Mail lief nur auf `confirmed`/`shipped`).
- **Cron `GET/POST /api/cron/return-checklist-reminder`** (`verifyCronAuth` +
  `acquireCronLock('return-checklist-reminder')`, `maxDuration=300`): lädt
  Buchungen mit `rental_to == getBerlinDateString()` und Status in
  `['confirmed','shipped','delivered','picked_up']`, dedupliziert über
  `email_log` (`email_type='return_checklist'`, `status='sent'`, `booking_id`),
  löst pro Buchung die Rückgabe-Positionen auf und schickt die Mail
  (`Promise.allSettled`, ein Fehler killt nicht die Schleife). Buchungen ohne
  hinterlegte `customer_email` werden übersprungen.
- **Mail-Funktion** `sendReturnChecklist()` in `lib/email.ts`, emailType
  `return_checklist`. Nutzt `sendAndLog` → automatisches `email_log`-Logging
  (Quelle der Dedupe), Admin-Overrides + **Test-Modus-E-Mail-Redirect**
  (`getTestModeEmailRedirect`). Die Checkliste steht **nur im PDF**; die Mail
  verweist darauf (CTA „Meine Buchung ansehen" → `/konto/buchungen`). Subject/
  Wortlaut versand- vs. abholungsspezifisch („zurücksenden" / „zurückgeben").
- **PDF** `lib/return-checklist-pdf.tsx` → `ReturnChecklistPDF` (A4, gleiches
  Navy/Cyan-Design wie die Packliste): Kamera(s) mit Seriennr. + Zubehör als
  Abhak-Liste (leere Checkboxen zum Ankreuzen) + Hinweise (Rücksendeetikett bei
  Versand / Original­verpackung / Speicherkarte zurücksetzen).
- **Item-Auflösung** `lib/booking-return-items.ts` →
  `resolveBookingReturnItems(supabase, booking)`: reused `resolveBookingCameras`
  (Multi-Kamera + Seriennr. via `product_units`) + `resolveAccessoryItems`
  (Set-Expansion + Upgrade-Gruppen-Skip wie Packliste), filtert Set-Container-
  Zeilen raus (flache Liste).
- **Registriert** in `app/admin/emails/page.tsx` (`TYPE_LABELS`) +
  `lib/email-previews.ts` (Katalog → Vorschau + Override unter
  `/admin/emails/vorlagen`).
- **Go-Live TODO:** Hetzner-Crontab (täglich 08:00 Berlin, `--resolve` umgeht
  Cloudflare — siehe „Cloudflare-Vollintegration"):
  ```
  0 8 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/return-checklist-reminder
  ```
  Keine Migration nötig (`email_log` existiert). Ohne den Crontab-Eintrag wird
  am letzten Miettag gar keine Rückgabe-Erinnerung mehr verschickt (die alte
  `return_reminder_0d` ist entfernt) — der Eintrag sollte also gesetzt werden.

### Abhol-/Rückgabe-Terminabsprache — Push + Aufgabe max. 48h im Voraus (Stand 2026-07-02)
Für **Abhol-Buchungen** (`delivery_mode='abholung'`) bekommt der Admin ≤ 48h vor
dem Abhol- bzw. Rückgabetag eine **Push-Benachrichtigung** (+ Eintrag in der
Glocke) UND eine eigene **Aufgabe im Dashboard-„Aufgaben"-Widget**, um mit dem
Kunden eine Uhrzeit auszumachen, wann er die Kamera abholt bzw. zurückbringt.
Versand-Buchungen sind bewusst ausgenommen (dort wird nichts physisch
vereinbart).
- **Migration `supabase/supabase-bookings-coordination-reminder.sql`**
  (idempotent, additiv): `bookings.pickup_coordination_reminded_at` +
  `bookings.return_coordination_reminded_at` (TIMESTAMPTZ NULL) als Dedup-Marker
  für den Push (eine Push pro Buchung + Richtung).
- **Cron `GET/POST /api/cron/pickup-return-reminder`** (`verifyCronAuth` +
  `acquireCronLock('pickup-return-reminder')`, `isTestMode`-Filter): lädt
  Abhol-Buchungen und schickt EINE Push, sobald der Abhol- bzw. Rückgabetag ≤ 2
  Kalendertage entfernt ist. **Abholung vereinbaren:** Status
  `confirmed`/`awaiting_pickup`, Abholtag = `computeShipDate`
  (`ship_date_override` mit Vorrang, sonst `rental_from − abholung_before`).
  **Rückgabe vereinbaren:** Status `picked_up`, Rückgabetag =
  `computeReturnDueDate` (`return_due_date_override` bzw.
  `rental_to + abholung_after`). Puffer-Fallback 1/1 (analog Auftragskalender).
  Idempotenz via **atomarem Claim** (`update … .is(marker, null).select('id')`
  → nur der Gewinner verschickt). Ohne Migration → `migration_pending` (kein
  Push; das Dashboard-Widget läuft trotzdem). Notification-Typen
  `pickup_coordination` / `return_coordination` (Permission `tagesgeschaeft`,
  cyan Telefon-Icon in der Glocke), Link auf `/admin/buchungen/[id]`.
- **Dashboard-Widget** (`GET /api/admin/dashboard-data` →
  `action_queue.coordinations`, gerendert in `ActionQueueWidget`): berechnet die
  Termin-Aufgaben LIVE aus den ohnehin geladenen Action-Queue-Rows (kein Dedup —
  die Aufgabe erscheint, solange sie im 48h-Fenster liegt und die Buchung im
  passenden Status ist). Eigene Zeilen „📞 Abholtermin vereinbaren" /
  „📞 Rückgabetermin vereinbaren" (cyan, weight 1 → direkt nach den
  Verifizierungen). Verschwinden automatisch, sobald die Buchung weiterläuft
  (übergeben/zurückgegeben). Der Admin macht den Termin dann per Nachricht/Anruf
  aus und kann bei Bedarf `ship_date_override`/`return_due_date_override` setzen.
- **„Termin vereinbart" — Aufgabe manuell abhaken (Stand 2026-08-01):** Jede
  Termin-Aufgabe im Widget hat rechts einen grünen Button **„✓ Termin
  vereinbart"** (`QueueAction.kind='coord-done'`); der Rest der Zeile bleibt ein
  Link auf die Buchung (anrufen/Notiz/Override). Klick ruft **`POST
  /api/admin/booking/[id]/coordination-done`** (`{ type:'pickup'|'return',
  done?:boolean }`, Permission via Prefix `/api/admin/booking` → `tagesgeschaeft`)
  und blendet die Zeile optimistisch aus (`doneIds`, kein Parent-Reload). Der
  Endpoint setzt `bookings.pickup_coordination_done_at` bzw.
  `return_coordination_done_at` auf `now()` (mit `done:false` wieder leerbar →
  Aufgabe erscheint erneut). `dashboard-data` überspringt die Coordination, sobald
  der jeweilige Marker gesetzt ist (`select('*')` lädt ihn ohne API-Change; fehlt
  die Migration → Marker `undefined` → Aufgabe bleibt wie bisher live). Migration
  `supabase/supabase-bookings-coordination-done.sql` (idempotent, additiv, 2 neue
  Timestamp-Spalten, getrennt von den Reminder-Dedup-Markern). Audit
  `booking.coordination_done`.
- **Termin-Dialog + Bestätigungs-E-Mail (Stand 2026-09-01):** Der Klick auf
  **„✓ Termin vereinbart"** hakt die Aufgabe nicht mehr blind ab, sondern öffnet
  zuerst ein **Fenster** (`AppointmentModal` in `components/admin/DashboardWidgets.tsx`),
  in dem der Admin den tatsächlich ausgemachten Termin einträgt: **Ort**
  (anhakbare Auswahl aus `admin_settings.handover_addresses` + Freitextfeld für
  abweichende Treffpunkte — gleiche Quelle wie der Übergabe-Wizard), **Datum**
  (vorbelegt mit dem geplanten Abhol-/Rückgabetag, Abweichung wird amber
  markiert), **Uhrzeit** und optional **„bis"** (leer = fester Zeitpunkt, gesetzt
  = Zeitfenster), eine optionale **Notiz für den Kunden** sowie die Checkbox
  **„Bestätigung an den Kunden senden"** (Default an; ohne hinterlegte
  Kunden-E-Mail deaktiviert + Hinweis). Erst das Absenden speichert + hakt ab.
  - **Endpoint erweitert** (`POST /api/admin/booking/[id]/coordination-done`):
    Body nimmt zusätzlich `appointment: { date, timeFrom, timeTo?, location, note? }`
    + `notifyCustomer?`. Validierung serverseitig (Datums-/Zeitformat, Endzeit
    nach Startzeit, Ort Pflicht → 422). Der Admin gibt **Berliner Ortszeit** ein,
    gespeichert wird UTC über `berlinLocalInputToUTC` (DST-sicher). `done:false`
    leert Marker **und** Termin. Antwort um `emailSent`/`emailError`/`warnings`
    erweitert. Audit `booking.coordination_done` enthält den Termin.
  - **Migration `supabase/supabase-bookings-coordination-appointment.sql`**
    (idempotent, additiv): je 4 Spalten pro Richtung —
    `{pickup,return}_appointment_at` / `_end_at` / `_location` / `_note`.
    **Defensiv ohne Migration:** die Termin-Spalten werden gestript, der
    „vereinbart"-Marker wird trotzdem gesetzt und die Bestätigung geht raus; die
    Antwort trägt `warnings:['migration_pending']` und das Modal zeigt dem Admin
    ausdrücklich, dass der Termin NICHT gespeichert wurde (sonst sucht er ihn
    später vergeblich in der Buchung).
  - **E-Mail** `sendAppointmentConfirmation` (`lib/email.ts`, emailType
    `appointment_confirmation`): Ort, Wochentag + Datum, Uhrzeit bzw.
    Zeitfenster, Buchungsnummer, Ausrüstung, Mietzeitraum, optionale Notiz +
    richtungsabhängige Hinweise (Abholung: Ausweis mitbringen / Übergabeprotokoll;
    Rückgabe: komplettes Zubehör + Originalverpackung) und die Bitte, sich bei
    Terminproblemen zu melden. Registriert in `/admin/emails` (`TYPE_LABELS` +
    Filter) und im Vorlagen-Katalog `lib/email-previews.ts` (vorab ansehbar +
    per Override anpassbar). **Mailversand ist best-effort:** schlägt er fehl,
    bleibt der Termin gespeichert und das Modal nennt den Grund.
  - **Empfänger-E-Mail editierbar (Stand 2026-10-10):** Der Haken „Bestätigung
    an den Kunden senden" war gesperrt, sobald an der Buchung keine
    `customer_email` stand. Jetzt ist er immer anhakbar; darunter steht ein
    E-Mail-Feld (vorbelegt aus der Buchung, sonst leer). Speichern ist erst
    möglich, wenn bei aktivem Haken eine gültige Adresse drinsteht.
    `dashboard-data` fällt bei fehlender Buchungs-E-Mail auf die Konto-E-Mail
    (`auth.admin.getUserById(user_id)`) zurück. `coordination-done` nimmt
    `customerEmail` an (Reihenfolge: Dialog → Buchung → Konto) und trägt die
    Adresse an der Buchung nach, wenn dort keine stand.
  - **Anzeige in der Buchung:** neue read-only Karte `AgreedAppointmentsCard`
    im Reiter „Versand & Rückgabe" von `/admin/buchungen/[id]` (grün, über den
    Termin-Overrides) mit Wochentag/Datum/Uhrzeit, Ort und Notiz. Ohne
    hinterlegten Termin rendert sie nichts. `GET /api/admin/booking/[id]` nutzt
    `select('*')` → kein API-Change nötig.
  - **Bewusst NICHT:** kein Auto-Setzen von `ship_date_override`/
    `return_due_date_override` (der vereinbarte Tag ist eine Uhrzeit-Absprache,
    kein Verfügbarkeits-Puffer — die Overrides bleiben eine getrennte,
    bewusste Admin-Entscheidung), keine Kalender-Datei (.ics), keine
    Termin-Erinnerung an den Kunden kurz vorher.
- **Go-Live TODO:**
  1. Migrationen `supabase/supabase-bookings-coordination-reminder.sql`,
     `supabase/supabase-bookings-coordination-done.sql` **und**
     `supabase/supabase-bookings-coordination-appointment.sql` ausführen. Ohne die
     Reminder-Migration erscheinen die Aufgaben im Dashboard trotzdem (live), nur
     der Push ist inaktiv (`migration_pending`). Ohne die Done-Migration liefert
     der „✓ Termin vereinbart"-Button 503 (Aufgabe lässt sich nicht abhaken).
     Ohne die Appointment-Migration lässt sich die Aufgabe abhaken und die
     Bestätigungs-E-Mail geht raus, der Termin wird aber nicht gespeichert
     (das Modal weist darauf hin).
  2. Hetzner-Crontab (mehrmals täglich, `--resolve` umgeht Cloudflare):
     ```
     0 8,13,18 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/pickup-return-reminder
     ```
  3. Push einmalig aktivieren unter `/admin/einstellungen` → „Push aktivieren".

### Storno mit Rückerstattungswahl + echter Stornierungsbeleg (Stand 2026-06-24)
Beim Stornieren einer Buchung hat der Admin jetzt die volle Kontrolle über
Rückerstattung und Kunden-Mail; bei einer Rückerstattung wird automatisch ein
**Stornierungsbeleg (Gutschrift-PDF)** erzeugt und an den Kunden gemailt.
Hintergrund: vorher rief der Storno **immer** `sendCancellationConfirmation`
mit `refundAmount: 0` auf → die Kunden-Mail sagte hart „Keine Rückerstattung",
auch wenn aus Kulanz erstattet wurde. Und Gutschriften (`credit_notes`)
erzeugten weder ein PDF noch eine E-Mail.
- **Storno-Modal** (`/admin/buchungen/[id]`, Reiter „Status & Verlauf"):
  Stornogrund (Pflicht) + Block **Rückerstattung** (Radio „Keine" / „Voller
  Betrag" / „Teilbetrag" + `PriceInput`, gedeckelt auf `price_total`) + bei
  Stripe-Buchung Checkbox **„Rückerstattung automatisch über Stripe auslösen"**
  (Default an — aus = stornieren ohne dass Stripe etwas auslöst, z. B. weil
  bereits manuell/Kulanz erstattet) + Checkbox **„E-Mail an Kunden senden"**
  (Default an). `handleCancel` schickt zusätzlich `refund_amount` (Zahl),
  `stripe_refund` (bool) + `send_email` (bool) im PATCH-Body.
  - **Radio „Voll, abzgl. Stripe-Gebühr" (Stand 2026-08-19):** Vierte Option
    neben Keine/Voll/Teilbetrag, nur sichtbar bei echter Stripe-Zahlung
    (`payment_intent_id` beginnt mit `pi_`). Für Kulanz-Stornos, bei denen der
    Admin die Stripe-Transaktionsgebühr **einbehalten** will (Stripe erstattet
    seine Gebühr bei einem Refund nicht an den Händler zurück — ein Voll-Refund
    würde die Gebühr also zusätzlich zum Umsatzausfall kosten). Beim
    Modal-Öffnen lädt `fetchCancelStripeFee()` die tatsächliche Gebühr über den
    neuen Endpoint **`GET /api/admin/booking/[id]/stripe-fee`** (live via
    `stripe.paymentIntents.retrieve` → `charges.retrieve(latest_charge,
    {expand:['balance_transaction']})`, gleiches Muster wie
    `lib/buchhaltung/stripe-sync.ts`; Fallback auf den gecachten Wert aus
    `stripe_transactions.fee`, falls der Live-Call scheitert). Label zeigt die
    Gebühr + den daraus resultierenden Erstattungsbetrag live
    („Voll, abzgl. Stripe-Gebühr (−X,XX €) = Y,YY €"); Refund-Wert = `Math.max(0,
    price_total − fee)` in `cancelRefundValue()`. Die AGB-Vorschlags-/
    Begründungspflicht-Logik greift unverändert (Betrag liegt i. d. R. über dem
    AGB-Vorschlag, da nur die Gebühr abgezogen wird). Ist die Gebühr nicht
    ermittelbar, zeigt das Label „nicht ermittelbar" und der Wert fällt defensiv
    auf den vollen Betrag zurück (Admin sieht das am Label und kann stattdessen
    „Teilbetrag" wählen). Keine Migration, keine Backend-Änderung an der
    Storno-Route nötig (der Endpoint liefert nur die Gebühr, das Modal rechnet
    weiterhin lokal und schickt am Ende nur `refund_amount` wie bisher).
  - **Einbehaltener Betrag in der Storno-Mail immer transparent (Stand 2026-08-19):**
    Sowohl die Kunden- als auch die interne Admin-Storno-Mail
    (`buildCancellationCustomerEmail`/`buildCancellationAdminEmail` in
    `lib/email.ts`) zeigen jetzt zusätzlich zu „Gebuchter Betrag" und
    „Rückerstattung" eine eigene Zeile **„Einbehalten (Stornogebühr) − Y,YY €"**
    (`= Math.max(0, priceTotal − refundAmount)`), sobald etwas einbehalten
    wird — egal ob durch die AGB-Staffel, eine Kulanz-Teilerstattung oder die
    neue „Voll, abzgl. Stripe-Gebühr"-Option. Bewusst als Grund („Stornogebühr")
    statt als reine Prozentzahl. Bei vollem Refund (nichts einbehalten) bleibt
    die Zeile ausgeblendet. Reine Anzeige-Ergänzung in den zwei zentralen
    Builder-Funktionen — wirkt automatisch überall, wo
    `sendCancellationConfirmation`/`buildCancellationCustomerEmail` gerufen
    wird (Storno-Dialog, Resend-Storno, Vorlagen-Vorschau). Die drei
    Auto-Storno-Crons (`verification-auto-cancel`/`contract-auto-cancel`/
    `awaiting-payment-cancel`) nutzen eigene inline Mail-Templates mit
    ausschließlich 100 %/0 %-Erstattung (keine Teilbeträge) und wurden nicht
    angefasst.
  - **Stornierungsbeleg-PDF + Gutschrift-Mail zeigen dieselbe Aufschlüsselung
    (Stand 2026-08-19):** `lib/credit-note-pdf.tsx` (`CreditNotePDF`) rechnet
    zusätzlich zur bestehenden Zeile „Davon erstattet" den einbehaltenen Anteil
    (`grossAmount − refundedAmount`) aus und zeigt ihn — sofern > 0 — als eigene
    Zeile **„Einbehalten (Stornogebühr)"** direkt darunter, sowie im
    abschließenden Fließtext ausformuliert. **`Gutschriftbetrag` bleibt
    unverändert der volle Stornobetrag** (GoBD-Reversal der Originalrechnung,
    siehe „Wichtig: Stornobetrag (Beleg) und Rückerstattung (Stripe) sind
    getrennt" weiter oben) — nur die Aufschlüsselung darunter macht jetzt
    schlüssig sichtbar, dass `Davon erstattet + Einbehalten (Stornogebühr) =
    Gutschriftbetrag` ist, statt eine unerklärte Differenz stehen zu lassen.
    Gleiche Formulierung + Berechnung zusätzlich im `refundLine`-Satz der
    separaten Gutschrift-Mail (`sendCreditNote` in `lib/email.ts`, emailType
    `credit_note` — eigenständiger Pfad neben der Storno-Bestätigungsmail,
    genutzt vom Gutschriften-Tab-Approve und `createCancellationCreditNote`).
    Reine Rendering-Ergänzung in beiden Funktionen — keine neue Datenspalte,
    kein API-Change; `refundedAmount`/`grossAmount` gab es schon vorher.
- **Backend `PATCH /api/admin/booking/[id]`** (Storno-Branch, non-blocking
  Post-Processing): sanitisiert `refund_amount` (`max(0, min(price_total, …))`).
  Bei `> 0` und echtem `pi_`-PaymentIntent **und `stripe_refund !== false`** →
  automatischer Stripe-Refund (`idempotencyKey: cancel-refund:<id>:<cents>`);
  Fehler → `refund_status`-Notiz `failed_pending_admin` + `payment_failed`-
  Notification, Storno bleibt bestehen. Bei `stripe_refund=false` löst Stripe
  NICHTS aus (`refund_status='manual'`), der Betrag fließt aber trotzdem in Mail
  + Stornierungsbeleg.
  Manuelle Buchungen (`MANUAL-`/`PENDING-`) → `refund_status='manual'` (Admin
  erstattet selbst), Betrag wird trotzdem dokumentiert. `refund_amount`/
  `refund_note` werden in `bookings` persistiert (defensiver Skip ohne die
  Spalten aus `supabase-bookings-refund.sql`). Kunden-/Admin-Storno-Mail nur
  wenn `send_email !== false`, mit **echtem** `refundAmount` + `refundPercentage`.
- **Stornierungsbeleg (Kopplung „Beides"):** Wenn die Buchung einen Betrag hatte
  (`price_total > 0`) UND eine Storno-Mail rausgeht ODER erstattet wird, legt
  `createCancellationCreditNote` (`lib/buchhaltung/credit-note-document.ts`)
  automatisch eine `credit_notes`-Zeile an. **`gross_amount` = voller
  Buchungsbetrag** (echte Stornorechnung, die die Originalrechnung aufhebt —
  NICHT der erstattete Betrag). Der tatsächlich erstattete Betrag steht als
  „Davon erstattet"-Zeile auf dem Beleg (gelesen aus `bookings.refund_amount`).
  `status='sent'`, `reason_category='cancellation'`, `refund_status` aus dem
  bereits ausgelösten Refund (**kein** doppelter Stripe-Refund). Sichert
  idempotent die Originalrechnung via `storeInvoiceForBooking`, setzt sie auf
  `cancelled`, dann `dispatchCreditNoteDocument` → PDF + Mail (nur wenn
  `send_email`). Erscheint auch im Gutschriften-Tab der Buchhaltung.
  **Wichtig:** Stornobetrag (Beleg) und Rückerstattung (Stripe) sind getrennt —
  der Beleg hebt immer den vollen Rechnungsbetrag auf, wie viel Geld zurückgeht
  steuert das Refund-Feld separat.
- **Gutschriften-Tab eigenständig:** `POST /api/admin/buchhaltung/credit-notes/[id]/approve`
  ruft nach erfolgreichem Refund/`sent` ebenfalls `dispatchCreditNoteDocument`
  (best-effort) → manuell angestoßene Gutschriften bekommen jetzt auch PDF + Mail.
- **Neue Bausteine:** `lib/credit-note-pdf.tsx` (`CreditNotePDF`, Stornorechnung-
  Layout analog `invoice-pdf`, negative Beträge, Bezug zur Originalrechnung),
  `lib/buchhaltung/credit-note-utils.ts` (`nextCreditNoteNumber`, aus der POST-
  Route extrahiert — Verhalten 1:1), `lib/buchhaltung/credit-note-document.ts`
  (`dispatchCreditNoteDocument` + `createCancellationCreditNote`),
  `sendCreditNote` in `lib/email.ts` (emailType `credit_note`, in
  `/admin/emails` `TYPE_LABELS` registriert). `CancellationEmailData` hat ein
  optionales `refundNote` (freier Zusatzsatz), der „Keine Rückerstattung"-Text
  ist neutral (kein „< 7 Tage"-Grund mehr).
- **Erneut senden bei bereits stornierten Buchungen:** Reiter „Dokumente &
  E-Mail" zeigt bei `status==='cancelled'` einen Button **„↻ Storno-E-Mail +
  Beleg erneut senden"** → `POST /api/admin/booking/[id]/resend-cancellation`.
  Schickt die Storno-Mail erneut (mit dem gespeicherten `refund_amount`) und —
  falls eine Gutschrift zur Buchung existiert — den Stornierungsbeleg per
  `dispatchCreditNoteDocument` erneut. **Löst KEINEN Stripe-Refund aus und legt
  KEINE neue Gutschrift an.** Audit `booking.resend_cancellation`.
  - **Rückerstattung nachtragen (Stand 2026-06-25):** Wurde manuell in Stripe
    erstattet (außerhalb der App), kennt die Buchung den Betrag nicht
    (`refund_amount=0`) → Beleg zeigt „Davon erstattet: 0,00 €". Daher hat das
    Resend-Vorschau-Fenster (`editableRefund`) jetzt eine Rückerstattungs-
    Erfassung (Keine / Voller Betrag / Teilbetrag, vorbelegt aus dem
    gespeicherten Wert über die `refundAmount`-Antwort von
    `cancellation-preview`). Der gewählte Betrag geht als `refund_amount` an
    `resend-cancellation` → wird in `bookings.refund_amount`/`refund_note`
    gespeichert + auf der Gutschrift `refund_status='manual'` gesetzt; der
    bestehende Stornierungsbeleg zeigt dann „Davon erstattet: X €". Weiterhin
    KEIN Stripe-Refund (nur Erfassung). `credit-note-preview` akzeptiert einen
    `refunded`-Query-Override für die Live-Vorschau vor dem Speichern. Beleg-/
    Mail-Schlusssatz immer Vergangenheit („wurde erstattet").
  Vor jedem Versand einer Storno-Mail (Stornieren MIT E-Mail **und** erneut
  Senden) erscheint ein Vorschau-Fenster (`components/admin/CancellationPreviewModal.tsx`):
  zeigt die gerenderte Kunden-E-Mail in einem sandboxed `<iframe>` + Buttons,
  um die anzuhängenden PDFs (Rechnung / Stornierungsbeleg) im PDF-Viewer zu
  öffnen, + Häkchen **„Rechnung als PDF anhängen"** (Default aus). Beim
  Stornieren wird der Button zu **„Weiter: Vorschau"** (wenn E-Mail an), bei
  E-Mail aus bleibt es direktes Stornieren ohne Vorschau.
  - `POST /api/admin/booking/[id]/cancellation-preview` rendert die E-Mail via
    `renderEmailPreview(sendCancellationConfirmation, …)` (kein Versand) +
    liefert die Anhang-Liste (`invoice` wenn angehakt, `creditnote` wenn
    Rückerstattung > 0 ODER bereits eine Gutschrift existiert). `refund_amount`
    fehlt im Body → Server nutzt den gespeicherten Wert (Resend-Fall).
  - `GET /api/admin/booking/[id]/credit-note-preview?refunded=&reason=` liefert
    das Stornierungsbeleg-PDF inline (Stornobetrag = voller Buchungsbetrag,
    `refunded` = „davon erstattet"-Zeile): existiert eine Gutschrift → deren
    echte Fassung, sonst eine Vorschau aus der Buchung (Nummer „Vorschau").
  - **Rechnungs-Anhang:** `sendCancellationConfirmation(data, { attachments })`
    nimmt jetzt optionale Anhänge. Bei `attach_invoice=true` hängt der
    Storno-/Resend-Pfad die echte Rechnung an (`renderInvoicePdfBuffer` in
    `lib/invoice-pdf-buffer.ts`, gleiche Quelle wie `/api/invoice/[id]`). Im
    Storno-Pfad läuft das Rendern in einem non-blocking async-Wrapper.
  - PDF-Daten-Builder extrahiert in `lib/buchhaltung/credit-note-document.ts`:
    `buildCreditNotePdfDataFromRow` (bestehende CN), `buildCreditNotePreviewData`
    (Vorschau aus Betrag), `renderCreditNotePdfBuffer`.
- **Keine neue Migration:** `credit_notes`, `invoices`, `bookings.refund_amount/
  refund_note` existieren bereits. GoBD: Rechnungsnummern bleiben unangetastet,
  Storno läuft über separate `GS-`-Gutschriftnummer.

### Unvollständige Rückgabe — Ersatz oder Nachsendung (Stand 2026-08-26)
Kommt bei der Rückgabe etwas **nicht** zurück, war der Abschluss-Button auf
`/admin/retouren/[id]/pruefen` hart auf `allChecked` gegated — der Admin kam
gar nicht weiter, und die Kamera blieb im Kalender blockiert, obwohl sie
physisch wieder da war. Jetzt entscheidet der Admin **pro fehlender Position**:
- **💶 Kunde ersetzt** → zahlt den Wiederbeschaffungswert (vorbelegt, editierbar)
- **📦 Kommt nach** → bringt/schickt es nach, mit Frist

Danach ist die Rückgabe normal abschliessbar (Buchung wird `completed`, Kamera
wird frei) — die offenen Positionen leben in einer eigenen Tabelle.

- **Migration `supabase/supabase-return-open-items.sql`** (idempotent, additiv):
  Tabelle `booking_return_open_items` (`booking_id` FK CASCADE, `kind`
  `camera|accessory`, `accessory_id`/`product_id`, `label`-Snapshot, `qty`,
  `resolution` `replace|follow_up`, `unit_value`/`total_value`-WBW-Snapshot,
  `due_date`, `status` `open|received|charged|waived`, `accessory_unit_ids`,
  `sale_booking_id`, `notes`, Zeitstempel). Teilindex `WHERE status='open'` +
  Index auf `booking_id`, RLS service-role-only. Eigene Tabelle statt JSONB an
  `bookings`, weil quer über alle Buchungen abgefragt wird (Tab, Dashboard, Push).
- **Shared-Lib `lib/return-open-items.ts`** — die eine Wahrheitsquelle:
  `sanitizeOpenItems(raw, caps)` (Mengen gegen den **echten** Buchungsbestand
  gedeckelt → ein manipulierter Client kann keine Fantasie-Mengen melden; ≤ 50
  Positionen, Beträge nie negativ, Frist nur echtes `YYYY-MM-DD`),
  `persistOpenItems`, `loadOpenItems`, `splitAccessoryUnitIds`,
  `totalReplacementValue`, `isMissingOpenItemsTable` (`42P01` + `PGRST205`).
  Alle Funktionen defensiv — der Rückgabe-Flow darf daran NIE scheitern.
- **WBW pro Position:** `computeLiabilitySummary` (`GET /api/admin/booking/[id]`)
  gibt an jeder Zeile zusätzlich `accessory_id` bzw. `product_id` zurück (rein
  additiv — `LiabilitySection`/`WbwFinalizePanel` lesen nur `name`/`qty`/`*_value`
  und bleiben unberührt). Die Prüf-Seite baut daraus `Map<accessory_id →
  unit_value>` bzw. für Kameras `Map<name.toLowerCase() → unit_value>` (die
  Gruppenschlüssel aus `groupItems` sind genau `accessoryId` bzw.
  `camera::<label lowercase>`). Dieselbe Route liefert `booking.open_return_items`.
- **Prüf-Seite** (`app/admin/retouren/[id]/pruefen/page.tsx`): Unter der
  Item-Liste erscheint automatisch die Sektion **„Nicht zurückgegeben (N)"**
  für jede Gruppe mit offenen Slots — Mengen-Stepper, die zwei Auflösungs-
  Buttons, bei `replace` ein Betragsfeld (vorbelegt mit dem WBW) und bei
  `follow_up` ein Datumsfeld (Default heute + 14 Tage), plus zwei Checkboxen
  („Rechnung + Zahlungslink senden" / „Kunde erinnern", ohne Kunden-E-Mail
  deaktiviert). Das Gate ist von `allChecked` auf **`allSlotsAccountedFor`**
  umgestellt: pro Gruppe muss `abgehakt + aufgelöst === Slots` gelten.
  ⚠️ **`components/admin/scan-workflow.tsx` wurde bewusst NICHT angefasst** —
  `ItemList` ist mit Packen und Übergabe geteilt; die Auflösung läuft in einem
  eigenen Block, damit dort null Regressionsrisiko entsteht.
- **Haftungsschutz = nur Hinweis, kein Cap:** Unter den Beträgen steht die
  Haftungsoption des Kunden + sein Höchstbetrag der Ersatzpflicht. Der Betrag
  bleibt der volle WBW und ist frei änderbar — Nicht-Rückgabe ist rechtlich
  **kein Schadensfall** (der Kunde behält den Artikel und bezahlt ihn).
- **`POST /api/admin/return-booking`** (erweitert, Reihenfolge im Handler):
  1. `sanitizeOpenItems` mit Caps aus `resolveAccessoryItems` (set-expandiert)
     + `resolveBookingCameras`; `persistOpenItems`. Fehlende Migration →
     `warnings: ['migration_pending']`, Rest läuft normal weiter.
  2. **Bestand wird nicht aufgebläht:** Kamera- und Zubehör-Increment
     überspringen die als offen gemeldeten Mengen.
  3. **Exemplare korrekt halten:** `releaseAccessoryUnitsFromBooking(bookingId,
     releasableIds)` bekommt jetzt nur noch den **Rest** (vorher wurde es ohne
     IDs gerufen und gab damit ALLES frei). `replace` → Units auf `'lost'` +
     `syncAccessoryQty`; `follow_up` → Units bleiben `'rented'` (nicht neu
     vermietbar); `replace`-Kamera → `product_units.status='retired'`.
  4. **Ersatzforderung:** `createSale()` (`lib/verkauf.ts`) erzeugt eine
     Verkaufs-Buchung mit Rechnungs-PDF + Stripe-Zahlungslink per E-Mail →
     Buchhaltung/EÜR/DATEV stimmen automatisch. `sale_booking_id` wird an den
     Positionen vermerkt. Fehlschlag/fehlende E-Mail → `payment_failed`-
     Notification, die Positionen bleiben stehen.
  5. **Nachsende-Mail** `sendReturnFollowUpRequest` (emailType
     `return_follow_up`, in `/admin/emails` + `EMAIL_TEMPLATE_CATALOG`
     registriert).
  6. EINE gebündelte Notification `return_open_items` (Permission
     `tagesgeschaeft`), Deep-Link `/admin/retouren?tab=offen`.
  7. **Abschluss-Mail unterdrückt**, solange offene Positionen existieren —
     sonst bekäme der Kunde „alles in Ordnung" und „bitte nachsenden"
     gleichzeitig.
  **Buchungsstatus bleibt unverändert** (`completed`/`damaged`) — nur so wird
  die Kamera frei. Die offenen Positionen leben in der Tabelle, nicht im Status.
- **`GET/POST /api/admin/return-open-items`** (Permission `tagesgeschaeft` über
  den Prefix in `middleware.ts`): GET listet (mit Buchungs-/Kundendaten,
  Bulk-Lookup statt N+1), POST `{id, action: 'received'|'charged'|'waived'}`
  schliesst **atomar** ab (`.eq('status','open')` → bei Doppelklick 409);
  `received` gibt die zurückgehaltenen Exemplare wieder frei. Audit
  `return_open_item.resolve`.
- **Sichtbar an vier Stellen:** neuer Tab **„Offene Rückgaben"** auf
  `/admin/retouren` (Stat-Karte, Frist rot bei überfällig, Buttons
  „✓ Eingetroffen" / „Erledigt", Link auf die Ersatz-Rechnung; Deep-Link
  `?tab=offen` überschreibt den gemerkten Tab) · **Dashboard-Aufgaben-Widget**
  (`action_queue.open_returns`, Karte mit „✓ Eingetroffen"-Button und
  optimistischem Ausblenden) · **Push/Glocke** · **Buchungsdetail** (amber
  Karte im Reiter „Übersicht" — pro offener Position ebenfalls mit den
  Buttons „✓ Eingetroffen" / „Erledigt", damit der Admin direkt dort
  handeln kann und nicht erst in den Tab wechseln muss).
- **Tests:** `lib/__tests__/return-open-items.test.ts` (31 Tests — Mengen-Cap
  gegen den Buchungsbestand, ≤ 50 Positionen, negative/ungültige Beträge,
  Datumsformat, Feld-Trennung replace/follow_up, Exemplar-Verteilung ohne
  Doppelvergabe, Missing-Table-Erkennung, Bestandteil-Regeln).

#### Fehlendes Bestandteil nachfordern (`kind='part'`, Stand 2026-09-11)
Bisher liess sich nur eine **ganze** Position als fehlend melden. Kommt das
Zubehör aber zurück und ist nur **unvollständig** (Screenshot-Fall: Lenkerhalterung
da, einer der beiden orangenen Rund-Adapter fehlt), gab es keinen Weg — die
`included_parts` sind reine Anzeige-Einträge ohne eigenes Inventar.
- **Neuer Typ `kind='part'`** in `booking_return_open_items`. `accessory_id` zeigt
  auf das **Eltern-Zubehör**, `label` ist der (frei editierbare) Wortlaut, der so
  in der Nachsende-Mail landet. **Invariante:** eine `part`-Zeile fasst weder
  Lagerbestand noch Exemplar-Status an — das Zubehör ist ja zurück und bleibt
  vermietbar. Sie dokumentiert nur die Forderung. Trägt automatisch, weil alle
  Bestands-/Exemplar-Zweige in `return-booking` auf `kind === 'accessory'` bzw.
  `'camera'` prüfen und `splitAccessoryUnitIds` `part` leer lässt.
- **Sanitizer** (`lib/return-open-items.ts`): `part` braucht zwingend eine
  `accessoryId`, und sind Caps bekannt, muss das Eltern-Zubehör **in der Buchung
  stecken** (sonst verworfen → kein erfundener Posten aus einem manipulierten
  Client). Die Menge wird **NICHT** gegen die Buchungsmenge gedeckelt (eine
  einmal gebuchte Halterung kann zwei Adapter enthalten), sondern auf
  `MAX_PART_QTY = 99`.
- **UI** (`/admin/retouren/[id]/pruefen`): neue Sektion **„Teil fehlt
  (optional)"** unter „Nicht zurückgegeben". Sie erscheint für jede
  Zubehör-Gruppe mit hinterlegten Bestandteilen, **von der mindestens ein Stück
  abgehakt ist** (fehlt die Position ganz, ist sie oben schon erfasst — sonst
  Doppelmeldung). Pro Bestandteil eine antippbare Zeile mit Thumbnail; danach
  Wortlaut (vorbelegt „<Zubehör> — <Bestandteil>"), Anzahl, Ersatz/Nachsendung,
  Betrag bzw. Frist. **Bewusst optional** — blockiert den Abschluss nicht, weil
  hier keine Slot-Menge offen ist (`allSlotsAccountedFor` unverändert).
- **Abschluss-Block herausgezogen:** „Ersatzforderung gesamt" + die zwei
  Checkboxen („Rechnung + Zahlungslink senden" / „Kunden erinnern") sassen
  INNERHALB der `missingGroups`-Sektion und wären bei einem reinen
  Bestandteil-Fall nie gerendert worden. Jetzt eigene Karte **„Was der Kunde
  bekommt"** unter beiden Sektionen, gespeist aus `hasReplace`/`hasFollowUp`
  (= Gruppen **oder** Teile). Damit geht eine Nachsende-Bitte für ein
  Bestandteil über dieselbe Mail (`sendReturnFollowUpRequest`) und eine
  Ersatzforderung über dieselbe Verkaufsrechnung (`createSale`).
- **Kennzeichnung:** Badge **„🧩 Teil"** im Tab „Offene Rückgaben" (Karten- +
  Tabellenansicht) und in der Buchungsdetail-Karte — wichtig, weil
  „✓ Eingetroffen" dort **kein Exemplar freigibt**. Admin-Notification
  unterscheidet im Titel („Unvollständig zurück: N Teil(e) fehlen" vs.
  „Nicht zurückgegeben: N Position(en)"), Audit-Log zählt `parts` mit.
- **Migration:** `supabase/supabase-return-open-items.sql` wurde erweitert
  (CHECK auf `kind` += `'part'`) + ein idempotenter DO-Block am Dateiende, der
  den Constraint auch dann austauscht, wenn die Migration **vorher schon
  gelaufen** ist. **Defensiv:** läuft eine alte Fassung ohne `'part'`, erkennt
  `isMissingPartKind` den CHECK-Verstoss (`23514`), speichert die übrigen
  Positionen und meldet `migration_pending` — die Nachsende-Mail geht trotzdem
  raus, nur der Posten fehlt in der Liste.

#### „Nichts erhalten?" — Nachfassen bei „Kommt nach" (Stand 2026-09-25)
Schickt der Kunde eine „Kommt nach"-Position nicht, gab es nur „Eingetroffen"
oder „Erledigt". Jetzt hat jede `follow_up`-Position im Tab „Offene Rückgaben"
einen Button **„Nichts erhalten?"** (amber gefüllt, sobald die Frist
überschritten ist) → Fenster mit zwei Schritten:
- **📨 Nochmal erinnern** — `POST /api/admin/return-open-items`
  `{action:'remind', dueDate?}`: Erinnerungs-Mail (`sendReturnFollowUpRequest`
  mit neuem Flag `reminder:true` → Betreff „Erinnerung: …", Satz „bisher nichts
  erhalten" + Hinweis auf Ersatzrechnung, emailType
  `return_follow_up_reminder`, im Vorlagen-Katalog + `/admin/emails`), neue
  Frist (Default heute+7) wird gespeichert, Notiz-Zeile an der Position.
  Position bleibt offen.
- **💶 Ersatz in Rechnung stellen** — `{action:'bill', unitValue}`:
  `createSale()` (Rechnung + Stripe-Zahlungslink per Mail), Position wechselt auf
  `resolution='replace'` + `sale_booking_id` (409 bei bereits vorhandener
  Rechnung). Zurückgehaltene Zubehör-Exemplare → `lost` + `syncAccessoryQty`,
  Kamera → `product_units.status='retired'`; Bestandteile (`part`) fassen kein
  Inventar an. Position bleibt offen, bis die Rechnung bezahlt ist — dann wird
  sie **automatisch** abgehakt (siehe unten).
Beide Aktionen brauchen eine Kunden-E-Mail an der Buchung (sonst 422). Audit
`return_open_item.remind` / `.bill`. Keine Migration.

**Automatisch abhaken bei Zahlungseingang (Stand 2026-09-25):**
`closePaidReplacementItems(supabase, saleBookingIds?)` in
`lib/return-open-items.ts` setzt offene Positionen mit `sale_booking_id` auf
`status='charged'` (+ Notiz „Ersatz bezahlt — automatisch abgehakt"), sobald die
Ersatzrechnung bezahlt ist: Verkaufs-Buchung `confirmed`/`completed` ODER
`invoices` bezahlt. Aufgerufen (1) im Stripe-Webhook (`booking_type='kauf'`,
sofort + Benachrichtigung „Ersatz bezahlt — offene Rückgabe erledigt"),
(2) bei „Als bezahlt markieren" im Verkauf, (3) als **Selbstheilung** in
`loadOpenItems` (Tab, Dashboard, Buchungsdetail) — fängt damit jeden
Zahlungsweg ab, auch Bar/Überweisung über den Bezahlt-Haken der Buchhaltung und
einen verlorenen Webhook. Gilt für die ganze Position (auch bei Teilzahlung
gibt es keine Teil-Erledigung). Keine Migration.

**„Alles erledigt"-Mail an den Kunden (Stand 2026-11-25):** Sobald die
letzte offene Position einer Buchung abgeschlossen ist (eingetroffen, Ersatz
bezahlt oder „Erledigt"), bekommt der Kunde automatisch die Mail „Alles
erledigt — Buchung abgeschlossen" mit allen Positionen und ihrem Ergebnis
(`sendReturnItemsCompleted`, emailType `return_items_completed`, im
Vorlagen-Katalog + `/admin/emails`). Helper
`lib/return-open-items-complete.ts` → `notifyReturnItemsCompleted()` prüft
„keine `open`-Zeile mehr" + Dedup über `email_log` (einmal pro Buchung).
Eingehängt im `POST /api/admin/return-open-items` (Antwort um
`completion_mail_sent` erweitert) und in `closePaidReplacementItems`
(dynamischer Import gegen Zirkel) → greift auch bei Zahlung per Webhook,
„Als bezahlt markieren" und Selbstheilung. Ohne Kunden-E-Mail keine Mail.
Keine Migration.

**Rückmelde-Buttons („Lesebestätigung") in der Nachsende-Mail (Stand 2026-09-25):**
Jede Nachsende-Mail (erste Mail aus `return-booking` UND Erinnerung) enthält zwei
Buttons: **„✓ Gelesen – ich schicke es zurück"** und **„Habe ich nicht mehr"**.
Sie führen auf die öffentliche Seite `/rueckgabe/bestaetigen?b=<booking>&t=<token>&c=<wahl>`
(noindex), die die Wahl nur **vorbelegt** — gespeichert wird erst per Klick auf
„Bestätigen" (`POST /api/return-ack`). ⚠️ Bewusst kein Speichern per GET-Link:
Link-Scanner in Mailprogrammen (Outlook Safe Links) rufen Links automatisch auf
und würden eine falsche Bestätigung erzeugen. Token: `lib/return-ack-token.ts`
(HMAC wie `survey-token`, eigener Zweck-Präfix, 60 Tage gültig; ohne Secret
entfällt der Button-Block). Die Antwort gilt für alle offenen „Kommt nach"-
Positionen der Buchung, landet in `customer_ack_at`/`customer_ack_choice` +
Notiz-Zeile und löst die Benachrichtigung **`return_ack`** aus (Permission
`tagesgeschaeft`). Im Tab „Offene Rückgaben" zeigt jede Position „Noch keine
Rückmeldung" bzw. die Antwort mit Datum (auch im „Nichts erhalten?"-Fenster).
Rate-Limit 20/h pro IP. Migration `supabase/supabase-return-open-items-ack.sql`
— ohne sie wird die Antwort nur als Notiz gespeichert (Benachrichtigung kommt
trotzdem). Hinweis: ein echtes „geöffnet"-Tracking (Zählpixel) gibt es bewusst
nicht (unzuverlässig durch Bild-Blocker/Apple-Mail-Vorladen + Datenschutz).

- ⚠️ **Bekannte, akzeptierte Grenze:** `deductConsumablesForBooking(…, 'return')`
  rechnet weiter mit den **gebuchten** (nicht den tatsächlich zurückgekommenen)
  Mengen — bei fehlenden Halterungen kann ein Klebepad zu viel abgezogen werden.
- **Go-Live TODO:** siehe „Noch offen".

### Versand-Status `delivered` — Zugestellt ≠ Abgeschlossen (Stand 2026-05-22)
Neuer Buchungs-Zwischenstatus `delivered` (Label „Zugestellt"). Vorher sprang
„Als zugestellt markieren" auf `shipped` direkt auf `completed` — falsch, denn
der Kunde hat das Paket nur **erhalten**, abgeschlossen ist die Buchung erst
nach der Retouren-Kontrolle. Workflow Versand jetzt analog zur Abholung
(`confirmed → picked_up → completed`): **`confirmed → shipped → delivered →
completed`** (bzw. `damaged`). Der Button setzt `delivered`; erst die
Rückgabe-Prüfung unter `/admin/retouren` (`return-booking`) setzt `completed`/
`damaged`.
- **Kein neues Spalten-Schema** — `bookings.status` ist plain TEXT. `delivered`
  ist ein neuer Wert, kein CHECK-Constraint betroffen.
- `delivered` blockt den Lagerbestand wie `shipped` (Kamera ist physisch beim
  Kunden): aufgenommen in `RESERVING_BOOKING_STATUSES` (`lib/booking-statuses.ts`
  → Kunden-Kalender + `accessory-availability`), `UTILIZATION_BOOKING_STATUSES`,
  `findFreeUnit` (`lib/unit-assignment.ts`), `find-free-unit`-API, Gantt-Route,
  Auftragskalender-Route+Seite, `dashboard-data` (upcoming_returns), Scan-Lookup.
- **RPC-Migrationen angepasst** (`supabase/supabase-unit-assignment-tester-isolation.sql`
  + `supabase/supabase-camera-unit-assignment.sql`): die race-sicheren
  Zuweisungs-RPCs zählen `delivered` (und `picked_up`) jetzt als belegend.
  ⚠️ `supabase-unit-assignment-tester-isolation.sql` muss **neu ausgeführt**
  werden (idempotentes `CREATE OR REPLACE FUNCTION`) — sonst könnte eine
  `delivered`-Kamera fälschlich an eine überlappende Buchung neu vergeben werden.
- Status-Label-Maps + Filter ergänzt in: `/admin/buchungen` (eigener Tab
  „Zugestellt"), `/admin/buchungen/[id]` (STATUS_CONFIG, ALL_STATUSES, Timeline,
  „Rückgabe prüfen"-Link), `/admin/kunden/[id]`, `DashboardWidgets`,
  `/admin/retouren` (pendingReturns), `/konto/buchungen` (Label „Zugestellt" +
  Tracking/Rücksendeetikett/Schaden/Material/Verlängern auch bei `delivered`),
  `/konto/buchungen/[id]/material`, `/konto/reklamation`.
- `extend-booking` + `confirm-extension` erlauben Verlängerung auch bei
  `delivered`/`picked_up` (Buchung läuft noch).
- Status-Whitelist von `PATCH /api/admin/booking/[id]` + `update-booking-status`
  um `delivered` erweitert.

### Versand-/Retoure-Status automatisch via Sendcloud (Stand 2026-07-16)
Der Sendcloud-Live-Status (DHL/DPD) wird jetzt nicht nur angezeigt (siehe
Paketverfolgung unten), sondern schaltet die Buchung automatisch weiter — der
Admin muss „Als versendet markieren"/„Zugestellt" nicht mehr von Hand klicken.
- **Cron `GET/POST /api/cron/sendcloud-status-sync`** (`verifyCronAuth` +
  `acquireCronLock('sendcloud-status-sync')`, `isTestMode`-Filter, `maxDuration=300`):
  lädt Versand-Buchungen (`delivery_mode='versand'`, Status
  `confirmed|preparing_shipment|shipped|delivered`, neueste 80) und holt pro
  Buchung den Live-Status via `fetchParcelsByOrderNumber(booking.id)`
  (`lib/sendcloud-tracking.ts`, deckt Hin- + Panel-Retouren ab).
  - **Hinversand → `shipped`:** Buchung `confirmed`/`preparing_shipment` +
    Hinpaket erstmals in Bewegung (Sendcloud-Kategorie **`transit` ODER
    `delivered`** — also DHL hat es angenommen/gescannt, NICHT nur `announced`/
    Label erstellt) → atomarer Flip `status='shipped'` + `shipped_at` +
    **Versandbestätigung an den Kunden** (`sendShippingConfirmation` mit
    Trackinglink). Fehlt der Buchung noch eine `tracking_number` (z.B. Etikett
    im Sendcloud-Panel erstellt), wird sie aus dem Parcel nachgetragen
    (`tracking_number`/`tracking_url`/`tracking_carrier`). Audit `booking.ship`
    (`source: 'sendcloud_auto'`).
  - **Hinversand → `delivered`:** Buchung `shipped` + Hinpaket `delivered` →
    atomarer Flip `status='delivered'` (keine Kundenmail; interner
    Zwischenstatus vor der Retoure). Audit `booking.delivered`.
  - **Retoure → Erinnerung:** Retoure-Paket (`is_return`) `delivered` (= bei
    cam2rent eingetroffen) → EINE Admin-Notification `return_arrived`
    („📦 Retoure eingetroffen, bitte prüfen", Permission `tagesgeschaeft`,
    grünes Karton-Icon, Link auf `/admin/retouren/[id]/pruefen`). **Status
    bleibt unverändert und die Kaution reserviert** — die physische Zustands-/
    Schadensprüfung läuft bewusst weiter manuell über `return-booking`. Dedup
    über den atomaren Claim `bookings.return_arrived_at`
    (Migration `supabase/supabase-bookings-return-arrived.sql`).
- **Idempotenz durchgängig:** jeder Statuswechsel über atomaren Guard
  (`.eq('status', vorher)` bzw. `.is('return_arrived_at', null)`) → mehrere
  Läufe/Races lösen nichts doppelt aus. `announced` (nur Voranmeldung/Label)
  triggert bewusst KEIN `shipped` — erst echte Carrier-Bewegung.
- **Defensiv ohne Migration:** fehlt `return_arrived_at` (und/oder
  `tracking_carrier`), lädt der Cron per Select-Retry ohne die Spalte(n) und
  **überspringt nur den Retoure-Teil** — die Versand-Automatik (shipped/
  delivered) läuft trotzdem. Kein Sendcloud-Key / kein Parcel zur Buchung →
  die Buchung wird still übersprungen (Fremdversand bleibt manuell).
- **Manuelle Fallbacks bleiben:** „Als versendet markieren" (`mark-shipped`),
  Tracking-Eingabe (`ship-booking`) und der freie Statuswechsel
  (`update-booking-status`) funktionieren unverändert — die Automatik nimmt dem
  Admin nur die Routine ab.
- **Go-Live TODO:**
  1. Migration `supabase/supabase-bookings-return-arrived.sql` ausführen (nur
     für die Retoure-Erinnerung; Versand-Automatik läuft auch ohne).
  2. Hetzner-Crontab (alle 10 Min, `--resolve` umgeht Cloudflare):
     ```
     */10 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/sendcloud-status-sync
     ```
     Ohne den Crontab-Eintrag passiert nichts (kein Auto-Statuswechsel).

### Ist-Logistik im Verfügbarkeits-Kalender (Stand 2026-08-25)
Der Kalender blockte bisher ausschließlich die **geplanten** Puffertage
(`rental_from − versand_before` … `rental_to + versand_after`, optional per
`ship_date_override`/`return_due_date_override` korrigiert). Weicht die Realität
ab — Paket geht früher raus, kommt früher beim Kunden an, Rückpaket trifft früher
oder später ein — stimmte der Kalender nicht mehr. Jetzt wird der **tatsächliche
Paketlauf** aus der bestehenden Sendcloud-Verfolgung ausgewertet und der Kalender
korrigiert sich selbständig.

**⚠️ KERN-INVARIANTE:** Solange eine Buchung **reserviert**, darf der tatsächliche
Verlauf die Blockspanne **nur AUSDEHNEN, nie verkürzen**. Verkürzt wird ausschließlich
dadurch, dass die Buchung die reservierenden Status verlässt (= Rückgabe-Prüfung
abgeschlossen) — dann endet die Spanne am **tatsächlichen Rückgabetag** statt am
geplanten Ende. Dadurch ist Überbuchen strukturell unmöglich: solange die Kamera
gebucht ist, schrumpft der Block nie automatisch.

| Fall | Verhalten |
|---|---|
| Abgabe **vor** geplantem Puffer-Start | Block nach vorne erweitert + eigene Farbe (`actual-hin-early`) |
| Abgabe **nach** geplantem Puffer-Start | Spanne **unverändert**, nur Ist-Tag markiert (`⏱`) |
| Zustellung **vor** `rental_from` | Tage bis Mietbeginn markiert (`⇣`), bleiben blockiert |
| Rückpaket eingetroffen, Prüfung offen | markiert (`⇡`), **gibt nichts frei** |
| Rückgabe überfällig, nichts eingetroffen | Block läuft rollierend bis heute (`actual-rueck-overdue`) |
| **Abgeschlossen**, Kamera war früher zurück | Spanne endet am Ist-Rückgabetag; Resttage gedämpft (`plan-tail`) |

- **Migration `supabase/supabase-bookings-logistics-actuals.sql`** (idempotent,
  additiv): `bookings.actual_dispatch_at` (Gerät hat das Lager verlassen — Versand
  = Carrier-Annahme, Abholung = Übergabeprotokoll; **eine Spalte für beide
  Lieferarten**), `actual_delivery_at` (Zustellung beim Kunden),
  `actual_return_at` (Rückpaket eingetroffen), je mit `*_source`-Spalte
  (`sendcloud_updated` / `sendcloud_announced` / `sendcloud_created` / `detected` /
  `handover` / `return_check` / `manual` / `legacy_detected`) — die trennt echtes
  Carrier-Datum von Cron-Erkennungszeit. Plus Teilindex für den Backfill-Claim.
  **`return_arrived_at` bleibt unverändert** und wird NICHT umgewidmet: es ist der
  Dedup-Claim der `return_arrived`-Notification (`.is('return_arrived_at', null)`).
  `actual_return_at` ist die kalenderrelevante Fachzeit; für Altbestand zieht der
  Cron sie mit Source `legacy_detected` nach. `shipped_at` bleibt ebenfalls
  unangetastet (bedeutet „Status wurde gesetzt", nicht „Ereigniszeit").
- **Fallback-Kette fürs Ist-Rückgabedatum:** `actual_return_at → return_arrived_at →
  returned_at`. Das letzte Glied (Zeitpunkt der abgeschlossenen Rückgabe-Prüfung,
  gesetzt von `return-booking`) existiert seit langem — dadurch wirkt die Verkürzung
  abgeschlossener Buchungen **sofort und rückwirkend für Altbestand**, auch ohne die
  Migration und bei **Abholungen ohne Paket-Tracking**. `returned_at` ist immer ≥ dem
  echten Eingang, als Verkürzungsgrenze also konservativ; die genaueren Ist-Felder
  haben Vorrang.
- **Warum abgeschlossene Buchungen verkürzt werden dürfen:** `completed` steht nicht in
  `RESERVING_BOOKING_STATUSES` — die Buchung blockt in Kunden-Kalender,
  Überbuchungssperre und Zubehör-Verfügbarkeit ohnehin nichts mehr. Der **Admin-Gantt**
  lädt sie aber bewusst mit (historische Sichtbarkeit) und zeigte dadurch „belegt", wo
  längst frei ist. Die Verkürzung wirkt deshalb praktisch **nur im Gantt**.
- **Zentraler Helper `computeEffectiveBookingSpan(booking, buf, opts?)`** in
  `lib/booking-buffer.ts` — die eine Wahrheitsquelle für Plan + Ist. Liefert
  `{plannedStart, plannedEnd, start, end, actualDispatchDate, actualDeliveryDate,
  actualReturnDate, markers[]}`. `opts.today` (Berlin-Referenztag),
  `opts.applyOverdue` (Default `true`) schaltet die Überfälligkeits-Ausdehnung ab
  — genutzt von rein planenden Ansichten. Dazu `isoAddDays()` (UTC-verankert,
  DST-fest), `markerForDay()`, `LOGISTICS_ACTUAL_COLUMNS`,
  `isMissingLogisticsColumn()`. **Rückwärtskompatibel:** ohne Ist-Felder ist das
  Ergebnis bitgleich zur bisherigen `computeShipDate`/`computeReturnDueDate`-Rechnung
  und `markers` bleibt leer — jeder Konsument läuft auch vor der Migration korrekt.
- **Sendcloud-Zeitstempel** (`lib/sendcloud-tracking.ts`): `SendcloudParcel` und
  `ParcelStatus` lesen jetzt `date_created`/`date_announced`/`date_updated`
  (additiv-optional → `/api/admin/sendungen` unberührt). ⚠️ **`parseSendcloudDate()`
  ist zwingend:** Sendcloud liefert `DD-MM-YYYY HH:mm:ss` **ohne Offset**;
  `new Date()` ergibt darauf `Invalid Date` oder vertauscht Tag/Monat. Der Parser
  interpretiert den naiven Wert als Berlin-Zeit (`berlinLocalInputToUTC`), akzeptiert
  daneben echte ISO-Strings mit Offset und liefert sonst `null` → Fallback auf die
  Erkennungszeit. Sendcloud hat am Parcel **keine Status-Historie**, nur „zuletzt
  geändert" — deshalb wird im Moment des Übergangs ausgewertet: Abgabe =
  `updatedAt` eines noch **nicht** zugestellten Pakets (sonst wäre es die
  Zustellzeit) → `announcedAt` → `createdAt` → `now`.
- **Cron `sendcloud-status-sync`** schreibt die Ist-Zeiten in **denselben atomaren
  Statements** wie die Statuswechsel (CAS-Guards `.eq('status', …)` unverändert,
  kein zusätzlicher Roundtrip). Dazu **drei idempotente Backfill-Claims**
  (`.is(<spalte>, null)`) für Bestandsbuchungen und manuell auf `shipped` gesetzte
  Buchungen, bei denen die Übergänge nicht mehr greifen. Lade-Retry ist dreistufig
  (`hasActualsCols`/`hasReturnCol`/`hasCarrierCol`) — aus dem SELECT-Flag folgt,
  welche Spalten die UPDATEs schreiben dürfen (Supabase bricht auch bei UPDATE auf
  unbekannte Spalten hart ab). Response-`summary` um `dispatch_set`/`delivery_set`/
  `return_set` + `has_actuals_cols` erweitert.
  ⚠️ **Verbund-Buchungen laufen über `propagateShipmentStatus`** (hat Lieferart- +
  Rang-Guard), **NICHT über `propagateShipmentFields`** — letzteres macht ein blindes
  `update().in('id', siblings)` ohne `IS NULL`-Guard und würde einen eigenen,
  früheren Ist-Zeitstempel eines Geschwisters überschreiben. `actual_return_at` wird
  gar nicht propagiert (Retourlabels tragen die `order_number` genau einer Buchung).
- **Abholung**: `handover/[bookingId]` schreibt `actual_dispatch_at` **im ersten
  Update** (zusammen mit `handover_data`), also bewusst **vor** dem Status-Flip auf
  `picked_up` — der steht unter einem Status-Guard und kann fehlschlagen, während die
  Kamera trotzdem weg ist. `return-booking` setzt `actual_return_at` per idempotentem
  Claim. **Das verletzt das „kein `picked_up_at`"-Prinzip nicht:**
  `actual_dispatch_at` ist kein Status-Zeitstempel, sondern der lieferartübergreifende
  Fakt „Gerät hat das Lager verlassen" — dieselbe Spalte, die die Versand-Seite führt.
  (Gegen ein Lesen aus `handover_data->>completedAt` spricht, dass das JSONB
  Signatur-Data-URLs enthält und in heißen Verfügbarkeits-Queries nichts zu suchen hat.)
- **Manueller Versand**: `ship-booking` + `mark-shipped` setzen `actual_dispatch_at`
  mit Source `manual` per idempotentem Claim — deckt Fremdversand ohne Sendcloud ab.
- **Wirksam in**: `/api/availability/[productId]` (Kunden-Kalender),
  `lib/camera-availability-check.ts` (harte Überbuchungssperre — **muss bitgleich
  rechnen**, sonst winkt sie einen Tag durch, den der Kalender als belegt zeigt),
  `/api/admin/availability-gantt` + `/admin/verfuegbarkeit`,
  `lib/accessory-availability.ts`, `/admin/retouren`, `/api/admin/auftragskalender`
  (dort **additiv**: `ship_date`/`return_date` bleiben die Soll-Termine, die Ist-Werte
  kommen als eigene Felder dazu).
- **Gantt-Darstellung — zwei visuelle Kanäle statt Typ-Explosion:** Neue
  `DayCellType`-Werte nur für Tage, die es im reinen Plan gar nicht gäbe
  (`actual-hin-early` `#854d0e`, `actual-rueck-overdue` `#9f1239`). Abweichungen
  **innerhalb** der Plan-Spanne laufen über `DayCellInfo.marker` als **3px unterer
  Balken + Symbol** (`MARKER_COLORS`/`MARKER_SYMBOLS`). Bewusst weder `outline`
  (belegt durch Test-Buchungen) noch `boxShadow: inset` (belegt durch „heute") →
  alle drei Kanäle bleiben kombinierbar, statt jede Markierung mit
  `pending`/`reserved` durchkombinieren zu müssen. Die Priorisierung in
  `matchBookingDay` (Miete → Hin-Puffer → Rück-Puffer) ist unverändert; Buchungen
  ohne Ist-Daten werden exakt wie vorher gerendert.
  Dritter Typ **`plan-tail`** (`#1e3a5f`, gedämpftes Marineblau, Text „✓ zurück"):
  geplant belegte Tage nach einer abgeschlossenen, früheren Rückgabe.
  ⚠️ **`plan-tail` hat in `getCellInfo` die NIEDRIGSTE Priorität** — die Funktion nimmt
  sonst den ersten Treffer, und ein `plan-tail` würde eine echte Folgebuchung auf
  derselben Zeile überdecken. Deshalb wird er gemerkt, die Schleife läuft weiter, und
  er kommt erst vor `free`/`past` zum Zug.
- **Nebenbei mitgefixt:** der DST-Bug in `getBookingSpan`
  (`/admin/verfuegbarkeit`, `setDate` auf UTC-Mitternacht) sowie dieselbe fehlerhafte
  lokale `isoAddDays`-Kopie in `lib/camera-availability-check.ts` — beide nutzen jetzt
  die zentrale, UTC-verankerte Variante. `lib/accessory-availability.ts` hatte eine
  eigene `BufferDays`-Kopie mit eigenem `admin_settings`-Read und ignorierte die
  Override-Termine komplett (ein vorgezogener Versandtag blockte die Kamera, aber
  nicht die Speicherkarte im selben Paket) — beides zentralisiert.
- **Bewusst NICHT ist-logistik-fähig:** `lib/cart-holds.ts` und
  `lib/reservation-holds.ts` — Warenkorb-Holds und 48h-Reservierungen sind reine
  Plan-Objekte ohne Paketlauf.
- **Tests:** `lib/__tests__/booking-buffer-effective.test.ts` (26 Fälle, u.a. „alle
  Ist-Felder leer ⇒ identisch zum Alt-Verhalten" und die DST-Kanten 26.10./29.03.),
  `lib/__tests__/sendcloud-date.test.ts` (6 Fälle für den Datums-Parser).
- **Kein neuer Cron nötig** — `sendcloud-status-sync` läuft bereits alle 10 Minuten.
- **Go-Live TODO:** siehe „Noch offen".

### Verknüpfte Bestellungen — gemeinsamer Versand/Retoure (Stand 2026-08-14)
Mehrere Buchungen desselben Kunden, die in EINEM Paket verschickt werden
(z.B. zwei separate Bestellungen desselben Kunden, vom Admin bewusst
zusammen verpackt), können verknüpft werden. Verknüpfte Buchungen teilen
sich Trackingnummer + Etiketten und wandern gemeinsam durch die Versand-/
Abhol-Statuskette weiter — im Dashboard-Aufgaben-Widget wie im
Alltagsbetrieb.
- **Migration `supabase/supabase-bookings-shipment-group.sql`** (idempotent,
  additiv): `bookings.shipment_group_id UUID NULL` + Partial-Index. Mehrere
  Buchungen mit derselben `shipment_group_id` bilden einen „Versand-Verbund".
  NULL = unverändertes Verhalten (Default).
- **`lib/shipment-group.ts`** ist die zentrale Logik:
  - `resolveShipmentGroupSiblingIds` / `loadShipmentGroupSiblings` — Gruppen-
    Mitglieder einer Buchung auflösen (ohne sich selbst).
  - `propagateShipmentFields(supabase, bookingId, fields)` — überträgt
    beliebige Versandfelder (Trackingnummer/-URL/-Carrier, Retoure-Tracking,
    Etikett-URLs) auf die restlichen Mitglieder. Best-effort, wirft nie.
  - `propagateShipmentStatus(supabase, bookingId, status, extra?)` —
    überträgt einen **logistischen** Statuswechsel (`preparing_shipment` /
    `awaiting_pickup` / `shipped` / `picked_up` / `delivered`) auf die
    restlichen Mitglieder. Nur **vorwärts** (kein Downgrade eines bereits
    weiter fortgeschrittenen Mitglieds, per Rang-Vergleich), nur auf
    Mitglieder **derselben Lieferart** (Versand↔Versand, Abholung↔Abholung),
    und **nur** auf Mitglieder, die selbst schon mindestens `confirmed` sind
    (eine offene Zahlung/Verifizierung wird nie übersprungen). Zieht bei
    `shipped`/`picked_up` den Verbrauchsmaterial-Auto-Abzug pro betroffener
    Buchung nach.
  - **Bewusst NICHT propagiert:** `cancelled`/`completed`/`damaged` (eigene,
    pro Buchung unterschiedliche Rechts-/Geld-Nebenwirkungen — Storno und die
    Rückgabe-Prüfung mit Zustandskontrolle bleiben eine bewusste
    Einzel-Entscheidung pro Buchung) sowie Versandbestätigungs-Mails (nur die
    direkt bearbeitete Buchung verschickt ihre eigene Mail — sonst bekäme
    derselbe Kunde zwei E-Mails für ein Paket).
- **Verdrahtet in 7 Schreibpfaden:** `PATCH /api/admin/booking/[id]`
  (Tracking-Edit, Retoure-Tracking-Edit, Status-Wechsel im Dropdown),
  `POST /api/admin/booking/[id]/mark-shipped` (Dashboard-Aufgaben-Button),
  `POST /api/admin/ship-booking` (Tracking+Status gleichzeitig),
  `PATCH /api/admin/update-booking-status`,
  `POST /api/admin/sendcloud` (Etikett erstellen — **der häufigste
  Auslöser**: Trackingnummer + Etikett-URL werden sofort mitgespiegelt),
  `POST /api/admin/return-label/[id]` (Retourlabel-Upload) und dem Cron
  `sendcloud-status-sync` (automatischer `shipped`-/`delivered`-Flip anhand
  des Sendcloud-Live-Status — der Hauptpfad im Alltag, läuft alle 10 Min).
- **Admin-UI** (`/admin/buchungen/[id]`, Reiter „Versand & Rückgabe"): neue
  Section „Verknüpfte Bestellungen (gemeinsamer Versand)" unter „Versand &
  Tracking". Suche nach Kunde/E-Mail/Produkt/Buchungsnummer, „Verknüpfen"
  merged zwei (auch bereits gruppierte) Cluster zu einer Gruppe und spiegelt
  vorhandene Trackingdaten sofort. **`syncShipmentGroupStatusNow()` gleicht
  beim Verknüpfen zusätzlich sofort einen Status-Vorsprung an** (z.B. eine
  bereits „Versendet"-Buchung zieht eine noch „Wird versendet"-Buchung beim
  Verknüpfen direkt auf denselben Status hoch, statt erst bei der nächsten
  Aktion) — pro Lieferart wird der am weitesten fortgeschrittene Status der
  (jetzt gemeinsamen) Gruppe ermittelt und per `propagateShipmentStatus`
  verteilt. „Diese Buchung aus der Verknüpfung lösen" trennt nur die aktuell
  geöffnete Buchung ab (Rest der Gruppe bleibt verknüpft); bleibt nur noch
  1 Mitglied übrig, wird die Gruppe automatisch aufgelöst.
- **API** `GET/POST/DELETE /api/admin/booking/[id]/link-shipment` (Permission
  über den bestehenden Prefix `/api/admin/booking` → `tagesgeschaeft`). GET
  liefert Gruppenmitglieder + (bei `?q=`) Suchkandidaten. POST `{target_id}`
  verknüpft + merged bestehende Gruppen. DELETE löst die aufrufende Buchung.
  Terminal-Buchungen (`cancelled`/`completed`/`returned`) können nicht neu
  verknüpft werden. Audit `booking.link_shipment` / `booking.unlink_shipment`.
- **Dashboard-Aufgaben-Widget:** Buchungskarten mit Gruppen-Mitgliedern
  zeigen einen zusätzlichen Schnell-Link „🔗 verknüpfte Bestellung(en)" auf
  die andere Buchung. Klick auf „🚚 Als versendet markieren" blendet die
  verknüpften Mitglieder-Karten optimistisch mit aus (der Server hat sie via
  `propagateShipmentStatus` ohnehin schon mitgezogen) — sie „wandern"
  sichtbar gemeinsam weiter, ohne dass der Admin sie einzeln abhaken muss.
- **Go-Live TODO:** Migration `supabase/supabase-bookings-shipment-group.sql`
  ausführen. Ohne sie ist das Feature inaktiv (GET liefert
  `migration_pending`, die UI-Section blendet sich aus, POST/DELETE liefern
  503) — der restliche Versand-/Buchungsflow läuft unverändert weiter.

### Paketverfolgung — Live-Sendungsstatus DHL/DPD (Stand 2026-06-09)
Eigene Admin-Übersicht `/admin/sendungen` („Paketverfolgung", Sidebar-Gruppe
„Tagesgeschäft" nach „Versand & Rückgabe") zeigt **alle aktiven Sendungen mit
Live-Status** — woher? Aus **Sendcloud**: beim Etikett-Erstellen
(`/api/admin/sendcloud`) speichern wir pro Buchung `sendcloud_parcel_id`
(Hinversand) bzw. `sendcloud_return_parcel_id` (Retoure). Sendcloud trackt den
Carrier-Lauf (DHL/DPD) ohnehin, daher holen wir den aktuellen Status direkt von
dort — keine separaten DHL-/DPD-API-Verträge nötig.
- **`lib/sendcloud-tracking.ts`** → `fetchParcelStatuses(parcelIds[])`: holt
  `GET /api/v2/parcels/{id}` parallel (Concurrency-Cap 6), mappt `status.message`
  auf eine Kategorie (`delivered|transit|announced|problem|unknown`), 3-Min
  In-Memory-Cache pro Parcel (Reload spamt Sendcloud nicht). Fehlende Keys /
  einzelne Fehler → `null` (eine kaputte Sendung blockiert die Liste nicht).
- **`GET /api/admin/sendungen`** (Permission `tagesgeschaeft`): lädt
  Versand-Buchungen (Status `preparing_shipment|shipped|delivered|picked_up|
  returned|confirmed|completed`, neueste 80) und fragt für jede **direkt
  Sendcloud per `order_number`** ab (`fetchParcelsByOrderNumber`) — Primärquelle
  ist damit Sendcloud, nicht die DB. So erscheinen auch **Retourlabels, die im
  Sendcloud-Panel erstellt wurden** und in unserer DB gar nicht hinterlegt sind
  (Sendcloud setzt die Bestellnummer auf das Parcel). `is_return` unterscheidet
  Hin-/Rückversand. **DB-Fallback:** liefert Sendcloud für eine Buchung nichts
  (keine Keys / Fehler / kein Treffer), werden die Einträge wie bisher aus den
  gespeicherten Tracking-Spalten gebaut + per Parcel-ID/Trackingnummer
  aufgelöst. Defensiver Select-Retry ohne die `tracking_carrier`/
  `return_tracking_*`/`sendcloud_return_*`-Spalten, falls deren Migration aussteht.
- **Seite** `/admin/sendungen`: Status-Kacheln (Unterwegs/Angekündigt/Problem/
  Zugestellt, **Mehrfachauswahl** als Filter — z.B. Unterwegs + Angekündigt
  gleichzeitig, `catFilters: Set<Category>`) + Suche + Carrier-Filter (DHL/DPD) +
  „Aktualisieren". Leerer gefilterter Stand zeigt „Keine Treffer für die aktiven
  Filter (N Sendungen vorhanden)" + Reset-Button — abgegrenzt vom echten „keine
  Sendungen". Pro Sendung: Produkt (Link auf Buchung), Richtung
  (Hinversand/Retoure), Carrier-Badge, Kunde/Buchungsnr./Zeitraum,
  Trackingnummer, Status-Text + „Sendung verfolgen →" (Carrier-Tracking-Link).
  Dunkles Inline-Theme (wie `/admin/verfuegbarkeit-alerts`).
- **Sendcloud-Lookup per `order_number` (Stand 2026-06-09):** Die Seite zeigte
  vorher nur Sendungen, deren Tracking in der DB stand → im Sendcloud-Panel
  erstellte Retouren älterer Buchungen (Tracking nie in der DB gespeichert)
  fehlten komplett. Fix: `fetchParcelsByOrderNumber()` fragt Sendcloud pro
  Buchungsnummer ab und liefert ALLE Parcels (Hin + Retoure), unabhängig davon
  ob wir sie kennen. `fetchParcelStatusesByTracking()`
  (`GET /parcels?tracking_number=...`) bleibt als DB-Fallback-Helfer für
  Einträge ohne Parcel-ID. Nur echter Fremdversand komplett ohne Sendcloud
  bleibt „Kein Live-Status".
- **Grenzen:** Live-Status gibt's nur für Pakete, die im Sendcloud-Account
  existieren (egal ob via API oder Panel gelabelt). Komplett externer Versand
  ohne Sendcloud zeigt „Kein Live-Status", aber mit Tracking-Link (falls Nummer
  hinterlegt). Kein Webhook/Cron — Status wird beim Öffnen der Seite live geholt
  (mit 3-Min-Cache pro Parcel/Trackingnummer).
- **Kategorisierung + Zählung (Fix 2026-06-09):** `categorize()` mappt jetzt
  deutlich mehr Sendcloud-Meldungen (u.a. „Delivery method changed" →
  `announced`, „available for pickup" → `delivered`, diverse Transit-/Problem-
  Begriffe). Die Status-Kacheln zeigen zusätzlich **„Unbekannt N"**, sobald
  Sendungen ohne erkannten Live-Status existieren — vorher fielen `unknown`-
  Sendungen aus allen 4 Kacheln raus (Kacheln 0, obwohl Zeilen da). So summieren
  die Kacheln immer auf die sichtbaren Zeilen.
- **Status-Anzeige auf Deutsch (Stand 2026-06-09):** `translateStatus()` in
  `lib/sendcloud-tracking.ts` übersetzt die englischen Sendcloud-/Carrier-
  Meldungen ins Deutsche (z.B. „Delivery method changed" → „Zustellart geändert",
  „Out for delivery" → „In Zustellung", „Delivered" → „Zugestellt") — exakte
  Treffer zuerst, dann Teilstring-Regeln, sonst Originaltext als Fallback. Die
  **Kategorie** (`categorize`) wird weiterhin auf dem englischen Originaltext
  bestimmt; nur die angezeigte `statusMessage` ist deutsch.
- **Retoure-Zeile:** wird gelistet, sobald ein Retourlabel existiert
  (`sendcloud_return_parcel_id` ODER `return_tracking_number`) — unabhängig vom
  Buchungsstatus, damit die Retoure nicht „verschwindet". Live-Status kommt über
  die Trackingnummer (siehe oben).

### DHL Express — extern erzeugte Etiketten (Stand 2026-09-02)
Sendcloud kann **keine DHL-Express-Etiketten** erzeugen. Eil-Sendungen werden
direkt bei DHL gekauft und die Trackingnummer im Buchungsdetail
(`/admin/buchungen/[id]` → Versand & Rückgabe → Stift neben „Trackingnummer")
manuell eingetragen. Zwei Dinge griffen dabei vorher nicht:
- **Falscher Verfolgungs-Link:** `buildTrackingUrl` kannte nur DHL Paket
  (`verfolgen.html?piececode=`) und DPD. Eine Express-Nummer (z. B.
  `JD014600012806500816`) findet das Paket-Portal nicht. Neuer Carrier
  **`DHL Express`** in `lib/tracking-url.ts` mit eigenem Portal
  (`dhl.com/.../tracking-express.html?tracking-id=`). Zusätzlich werden die
  Nummern jetzt `encodeURIComponent`-kodiert. Auswählbar in beiden Dropdowns
  der Buchungsdetail-Seite (Hin + Retoure) und im „Als versendet"-Modal auf
  `/admin/versand`; alle drei lesen jetzt `ALLOWED_CARRIERS` statt eigener
  Literale (die Client-Kopie `buildTrackingUrlClient` in
  `/admin/buchungen/[id]` ist entfallen — die Seite nutzt die geteilte Lib).
  Tests: `lib/__tests__/tracking-url.test.ts` (9 Fälle).
- **Paketverfolgung zeigte das ungenutzte Sendcloud-Label:**
  `GET /api/admin/sendungen` fragt Sendcloud pro Buchungsnummer ab und nutzte
  den DB-Stand **nur**, wenn Sendcloud gar nichts lieferte. Wurde vorher ein
  Standard-Etikett erzeugt (und dann nicht eingeliefert, weil per Express
  versendet wurde), gewann dieses Label — die echte Express-Sendung war
  unsichtbar. Neue Regel **pro Richtung** (Hin/Retoure): weicht die in der
  Buchung hinterlegte Trackingnummer von **allen** Sendcloud-Paketen dieser
  Richtung ab, gilt der DB-Stand und die ungenutzten Sendcloud-Labels dieser
  Richtung werden ausgeblendet (`normTracking` vergleicht ohne Leerzeichen/
  Groß-Kleinschreibung). Stimmt sie überein (Normalfall) oder ist keine
  hinterlegt (z. B. eine **im Sendcloud-Panel** erstellte Retoure), bleibt
  alles exakt wie bisher — der Panel-Retouren-Use-Case ist unberührt. Für die
  extern erzeugte Richtung wird die `sendcloud_parcel_id` bewusst verworfen,
  sonst hinge der Live-Status des alten Labels an der Express-Sendung; sie
  zeigt korrekt **„Kein Live-Status"** (Sendcloud kennt das Paket nicht).
- **Anzeige:** `normCarrier` prüft „EXPRESS" **vor** „DHL" (sonst kollabiert
  das Badge zu „DHL"), eigener Filter-Eintrag im Carrier-Dropdown.
- **Unberührt:** Der `sendcloud-status-sync`-Cron überschreibt eine vorhandene
  `tracking_number` ohnehin nie (`if (!b.tracking_number …`) und flippt nur bei
  echter Carrier-Bewegung (`transit`/`delivered`) — ein nie eingeliefertes
  Label bleibt `announced` und löst nichts aus. Express-Sendungen bekommen
  daher **keinen** Auto-Statuswechsel; „Als versendet markieren" bzw. der
  Statuswechsel bleiben dort manuell.
- **Migration:** `supabase/supabase-bookings-tracking-carrier-express.sql`
  (idempotent) erweitert die beiden CHECK-Constraints um `'DHL Express'`.
  **Pflicht** — ohne sie scheitert das Speichern der Auswahl an der
  Constraint-Verletzung (der Rest läuft unverändert weiter).

#### Spalten-Layout + Auto-Archiv (Stand 2026-07-16)
Die Seite ist keine flache Liste mehr, sondern ein **Status-Board**: von links
nach rechts **Angekündigt → Unterwegs → Zugestellt → Problem** (Konstante
`COLUMN_ORDER`). Jede Spalte ist zweigeteilt — **oben Hinversand, unten
Retoure** (`DirectionSection`), jeweils mit eigenem Zähler; leere Richtung zeigt
ein dezentes „—". Sortierung je Sektion: Hinversand nach `rentalFrom`, Retoure
nach `rentalTo` aufsteigend (nächster Termin oben). Grid ist
`repeat(auto-fit, minmax(270px,1fr))` → auf Mobile stapeln die Spalten
untereinander, Container auf `maxWidth: 1500`.
- **Auto-Archiv:** Sendungen, deren **Mietende (`rentalTo`) mehr als 4 Wochen**
  zurückliegt (`ARCHIVE_AFTER_DAYS = 28`), verschwinden automatisch aus der
  Hauptansicht. Umschalter **„🗄 Archiv (N)"** in der Filterzeile zeigt genau
  diese (gleiches Spalten-Layout), „← Aktuelle Sendungen" zurück. Rein
  **client-seitig abgeleitet** — kein DB-Feld, keine Migration, kein
  API-Change (`GET /api/admin/sendungen` unverändert, lädt weiterhin die
  neuesten 80 Versand-Buchungen). Buchungen ohne verwertbares `rentalTo`
  landen NIE im Archiv (defensiv sichtbar). Datum wird auf 12:00 UTC verankert
  geparst (`parseDayMs`) → keine Tagesgrenzen-Verschiebung.
- **Status-Filter-Kacheln entfernt:** die Spalten SIND die Status-Auswahl, die
  Zähler sitzen im Spaltenkopf. Suche + Carrier-Filter (DHL/DPD) bleiben und
  wirken über alle Spalten. „Unbekannt" bekommt weiterhin nur dann eine
  (5.) Spalte, wenn es dort Sendungen gibt — sonst wären sie unsichtbar.

### Sendcloud-Etikett direkt in der Versand-Liste (Stand 2026-05-25)
`/admin/retouren` ist seit dem Retouren-Refactor der Sidebar-Eintrag „Versand
& Rückgabe" und damit die primäre Versand-Übersicht. Die alte
`/admin/versand`-Seite (Card-Layout mit ▼-Toggle) ist nicht mehr verlinkt,
trug aber die einzige UI fürs Sendcloud-Etikett — Benutzer mussten die URL
auswendig wissen. Lösung: das Etikett-Modal komplett in `/admin/retouren`
integriert, kein Seitenwechsel mehr nötig.
- **API-Erweiterung:** `app/api/admin/alle-buchungen/route.ts` selektiert
  jetzt zusätzlich `shipping_address`, `tracking_url`, `label_url`,
  `return_label_url`. Strikt additiv — kein Defensive-Retry nötig, weil
  die Spalten alle seit langem im Schema sind.
- **UI** (`app/admin/retouren/page.tsx`): Im „Zu versenden"-Tab hat jede
  Buchung mit `delivery_mode='versand'` jetzt zwei Action-Buttons
  nebeneinander: links **🏷 Etikett** (gelb, öffnet Modal) bzw. **📄 Etikett**
  (grün, Download-Link auf `/api/admin/label/<id>`, sobald `label_url`
  gesetzt ist), rechts unverändert **📦 Packen** (Pack-Workflow).
  Abholungs-Buchungen behalten den einen **👋 Übergabe**-Button.
- **Modal `LabelModal`** (lokale Sub-Component): Logisch 1:1 das Modal
  aus der alten `/admin/versand`-Seite (`openLabelModal`/`handleCreateLabel`
  rufen denselben `/api/admin/sendcloud`-Endpoint, gleiche Adress-
  Parsing-Logik, gleiches Pack-Gewicht-Prefill via `/api/admin/booking/<id>`),
  aber komplett mit Inline-Styles im dunklen Retouren-Theme — die globalen
  `.admin-dark`-Overrides aus `globals.css` würden das Tailwind-Markup
  des alten Modals sonst per `!important` umfärben. Nach erfolgreicher
  Erstellung zeigt das Modal die beiden Download-Buttons (Versand- +
  Rücksendeetikett) und die Tabelle wird mit `label_url`/`return_label_url`
  optimistisch geupdated.
- **Alte `/admin/versand`-Seite bleibt erhalten** — sie ist weiterhin
  unter der URL aufrufbar und enthält Zusatzfunktionen (manuelle
  Packliste, Lieferschein-Druck, „Als versendet markieren"-Modal), die
  in der neuen Tabellen-Ansicht bewusst nicht doppelt gepflegt werden.
  Der Etikett-Workflow ist der einzige Teil, der jetzt auch direkt in
  `/admin/retouren` läuft.

### Retourlabel-Upload + A5-Normalisierung + Kombi-Druck (Stand 2026-05-25)
Drei zusammengehörige Verbesserungen am Versandetikett-Workflow. Sendcloud
verlangt für Retoure-Etiketten (`is_return: true`) einen Aufpreis pro
Sendung — wir wollten das zuerst umgehen, indem wir das Retourlabel als
**normales** Sendcloud-Etikett mit getauschten Adressen anlegen. Sendcloud
verbietet das aber technisch: ohne `is_return: true` ignoriert die API die
`from_*`-Felder und nimmt zwingend die Absender-Adresse aus dem
Account-Profil. Ohne Sendcloud-Retoure-Abo lässt sich also auf API-Ebene
KEIN dynamischer Absender setzen.

**Endgültige Lösung:** der Admin erzeugt das Retoure-Etikett extern (DHL
Online-Frankierung, DHL-Geschäftskundenportal, Hermes, DPD o.ä.) und
**lädt es bei cam2rent hoch** (JPG, PNG oder PDF). Wir konvertieren beim
Upload auf A5 Hochformat und speichern das fertige PDF in Supabase-Storage.
Beim Drucken wird es zusammen mit dem Sendcloud-Hin-Etikett auf einen
A4-Querformat-Bogen kombiniert.
- **Sendcloud-Hin-POST entkoppelt:** `app/api/admin/sendcloud/route.ts`
  ruft nicht mehr automatisch den zweiten `/parcels`-Call mit
  `is_return: true` auf. Spart pro Versand den Sendcloud-Retoure-Aufpreis.
  `bookings.return_label_url` bleibt leer, bis der Admin manuell hochlädt.
- **A5-Normalisierung + Bild-Support:** Lib `lib/pdf/label-resize.ts` hat
  jetzt `resizePdfToA5Portrait()` (PDFs) **und** `imageToA5PortraitPdf()`
  (JPG/PNG → A5-PDF, Bild zentriert mit erhaltenem Seitenverhältnis).
  Beide nutzen `pdf-lib`. Der Proxy `/api/admin/label/[id]` skaliert das
  Sendcloud-Hin-Etikett weiter auf A5 (Fallback bei Skalierungsfehler →
  Original-PDF).
- **Retourlabel-Upload `POST /api/admin/return-label/[id]`** (multipart):
  empfängt `file` (JPG/PNG/PDF, max 10 MB), Magic-Byte-Check via
  `lib/file-type-check.ts` (Client-MIME wird ignoriert), konvertiert
  serverseitig auf A5-Hochformat-PDF, lädt es in Supabase-Storage
  `return-labels/<bookingId>.pdf` (Upsert) und setzt
  `bookings.return_label_url = 'return-labels/<bookingId>.pdf'`. Erneuter
  Upload überschreibt das alte Etikett. Audit `return_label.upload`.
  Optionale Form-Felder `region` (`full|top|bottom|left|right`) + `rotate`
  (`0|90|180|270`) für PDF-Uploads — DHL-Retoure-Etiketten haben je nach
  Quelle unterschiedliche Layouts (mal oben, mal links/rechts, mal um 90°
  intern gedreht weil eigentlich Querformat). Server beschneidet vor dem
  Skalieren die Source-MediaBox (`setMediaBox` + `setCropBox`) und dreht
  die Seite (`setRotation`); A5-Resize läuft unverändert danach. UI im
  Upload-Modal: Region-Dropdown + 0°/90°/180°/270°-Buttons, beide sichtbar
  nur bei PDF-Datei, Default `full`+`0°`. Der alte `useTopHalfOnly`-Boolean
  bleibt als Backward-Compat in der Lib (= `region: 'top'`).
- **Retourlabel-Anzeige `GET /api/admin/return-label/[id]`** unterstützt
  zwei Quellen je nach `return_label_url`-Prefix:
  - **Neu (Storage):** relativer Pfad `return-labels/<id>.pdf` → direkt
    aus Storage laden, schon A5.
  - **Legacy (Sendcloud):** `https://panel.sendcloud.sc/...` aus alten
    Buchungen vor dem 25.05. → wie bisher per Basic-Auth herunterladen
    und auf A5 skalieren.
- **Kombi-Endpoint `GET /api/admin/combined-labels/[id]`**: A4-Querformat
  (297×210 mm) mit Hin-Etikett **links** und Retour-Etikett **rechts**,
  jeweils in einem A5-Slot. Retour-PDF kommt entweder aus Storage (neu)
  oder aus Sendcloud (Legacy). Hin-Etikett bleibt Sendcloud-Proxy.
- **UI auf `/admin/retouren`** (Tab „Zu versenden"): pro Versandbuchung
  jetzt **drei Buttons**:
  - 📄/🏷 **Etikett** (Hin-Versand, grün wenn da, gelb wenn fehlt)
  - ↩ **Retourlabel** (cyan + ✏-Button zum Ersetzen wenn da, grau ⬆
    Upload-Button wenn fehlt — öffnet `ReturnUploadModal` mit File-Picker)
  - 🖨 **Drucken** (lila, sichtbar nur wenn beide Labels existieren)
  Alle drei Links gehen durch den `/admin/pdf-viewer`. Der frühere
  Versuch mit `labelMode: 'outbound'|'return'`-Switch im Sendcloud-Modal
  ist komplett entfernt — Retour ist jetzt ein eigener Upload-Workflow.
- **Storage-Bucket:** `return-labels` (privat, 10 MB, MIME-Allowlist
  `application/pdf` + `image/jpeg` + `image/png`). **Wird beim ersten
  Upload automatisch angelegt (Stand 2026-07-09):** schlägt der Upload mit
  „Bucket not found" fehl, ruft `POST /api/admin/return-label/[id]`
  einmalig `supabase.storage.createBucket('return-labels', {public:false,
  fileSizeLimit:10MB, allowedMimeTypes:[pdf,jpeg,png]})` und wiederholt den
  Upload — gleiche Vorgehensweise wie `handover-photos`/`legal-documents`.
  Das manuelle Anlegen im Dashboard ist damit nicht mehr nötig; die
  hochgeladene PDF wird auch ohne vorbereiteten Bucket sofort hinterlegt.
  `supabase/supabase-return-labels-bucket.sql` bleibt als reines
  Sanity-Check-Hinweis-Skript.
- **Alte Buchungen** mit Sendcloud-Retoure-URL (vor 25.05.) funktionieren
  weiter per Legacy-Pfad.

### „Rückgabe prüfen"-Einstieg auch bei Abholung + direkter Link (Stand 2026-05-23)
Zwei UX-Lücken in der Versand/Tracking-Section von `/admin/buchungen/[id]`
geschlossen:
- **Abholung-Zweig hatte keinen Einstieg ins Retouren-Prüf-Tool.** Bei
  `delivery_mode!=='versand'` zeigte die Section nur „Selbstabholung" + den
  „Als abgeholt markieren"-Button (für `confirmed`). Sobald die Buchung auf
  `picked_up` stand (siehe Screenshot vom 23.05.), fehlte komplett der Weg
  zur Rückgabe-Prüfung — der Admin musste den Umweg über `/admin/retouren`
  + Liste nehmen. Jetzt: bei `picked_up` erscheint im Selbstabholung-Block
  derselbe cyan „Rückgabe prüfen"-Button, der schon auf Versand-Buchungen
  läuft, und springt direkt auf `/admin/retouren/<id>/pruefen`. Die
  Prüfer-Seite hat den vollen Workflow (Item-Scan/Abhaken, „Keine sichtbaren
  Schäden", „Speicherkarte zurückgesetzt", „Akku geladen", Gesamtzustand
  Gut/Gebrauchsspuren/Beschädigt, Notizen) — Personenrückgabe und
  Versand-Rückgabe nutzen denselben Endpoint (`return-booking`).
- **Versand-Zweig-Link sprang auf die Liste.** Vorher
  `<Link href="/admin/retouren">` → der Admin musste die richtige Zeile
  suchen. Jetzt direkt `/admin/retouren/<id>/pruefen`.
- **`/admin/retouren`-Pending-Filter korrigiert:** vorher
  `shipped | delivered | (confirmed && abholung)` — `picked_up` fehlte,
  und `confirmed && abholung` ist semantisch falsch (Kunde hat noch nicht
  abgeholt, da gibt es noch nichts zu prüfen). Jetzt
  `shipped | delivered | picked_up` — konsistent mit
  `RESERVING_BOOKING_STATUSES` und der Section-Logik in `/admin/buchungen/[id]`.
- **`/admin/buchungen`-Liste analog repariert:** Action-Spalte hatte
  keinen Header (jetzt **„Nächste Aktion"**), bei `picked_up` keinen Button
  und für `confirmed && abholung` einen irreführenden „Rückgabe"-Button, der
  nach dem Retouren-Filter-Fix oben in der leeren Liste landete. Jetzt:
  `confirmed && abholung` → **„Übergabe"** (indigo, springt auf
  `/admin/buchungen/<id>/uebergabe`, der tatsächlichen nächsten Aktion);
  `picked_up` zusätzlich zu `shipped | delivered` → **„Rückgabe"** (grün,
  springt direkt auf `/admin/retouren/<id>/pruefen`).

### Zwei neue Buchungs-Zwischenstatus (Stand 2026-05-23)
`bookings.status` (plain TEXT) kennt jetzt zwei zusätzliche Werte, die der
Admin **manuell** über das Status-Dropdown setzen kann. Sie blockieren den
Lagerbestand wie `confirmed`, triggern aber keine neuen Buttons, Mails oder
Workflow-Übergänge — reine Zwischenstufen für die Sichtbarkeit, was gerade
passiert:
- **`preparing_shipment`** (Label „Wird versendet", amber `#f59e0b`) —
  zwischen `confirmed` und `shipped`. Paket wird gerade gepackt / fertig
  gemacht für den Versand (Etikett gedruckt, noch nicht beim Carrier).
- **`awaiting_pickup`** (Label „Warten auf Abholung", teal `#14b8a6`) —
  zwischen `confirmed` und `picked_up`. Kamera liegt bereit, Kunde wurde
  informiert, kommt aber noch nicht. Klassischer „liegt im Laden"-Zustand.

**Inventar-Blockade:** Beide Status sind in `RESERVING_BOOKING_STATUSES`
(`lib/booking-statuses.ts`) + `UTILIZATION_BOOKING_STATUSES`
(`lib/camera-utilization.ts`) eingetragen → Shop-Kalender, `findFreeUnit`,
`/api/availability/[productId]`, `lib/accessory-availability.ts` zählen sie
automatisch als belegend. Dazu wurden alle anderen hartverdrahteten
Status-Listen analog erweitert: `lib/unit-assignment.ts`,
`/api/admin/find-free-unit`, `/api/admin/availability-gantt`,
`/api/admin/auftragskalender`, `/api/admin/versand-buchungen` (zusätzlich
`preparing_shipment` in der „Zu versenden"-Liste sichtbar). Status-Whitelists
in `PATCH /api/admin/booking/[id]` + `/api/admin/update-booking-status`
ebenfalls erweitert. `extend-booking` + `confirm-extension` erlauben
Verlängerung auch in beiden Zwischenstadien (Mietzeit noch nicht erreicht).

**Status-Label-Maps ergänzt in:** `/admin/buchungen` (STATUS_CONFIG),
`/admin/buchungen/[id]` (STATUS_CONFIG + ALL_STATUSES, damit beide im
Dropdown auftauchen), `/admin/kunden/[id]` (BOOKING_STATUS),
`/admin/auftragskalender` (STATUS_STYLE), `DashboardWidgets` (statusLabel),
`/konto/buchungen` (statusConfig — Kunde sieht „Wird versendet" / „Bereit
zur Abholung").

**Retouren-/Dashboard-Listen NICHT angefasst** (Filter prüft nur
`shipped|delivered|picked_up`): die neuen Status sind noch nicht beim
Kunden, daher keine Rückgabe fällig. `scan-lookup` filtert per Negation
(`NOT IN cancelled,completed,returned`) → automatisch korrekt.

**RPC-Migration `erledigte supabase/supabase-bookings-extra-statuses.sql`**
(idempotent, `CREATE OR REPLACE FUNCTION`, ausgeführt am 2026-05-23):
aktualisiert `assign_free_unit` + `assign_free_camera_units` damit beide
neuen Status als belegend zählen. `assign_free_accessory_units` nutzt einen
Negations-Filter (`NOT IN cancelled,completed,returned`) und ist automatisch
korrekt — keine Migration nötig.

### Admin-Modernisierung — 10-Schritte-Umbau (läuft, Stand 2026-08-06)
Aggressiver, in 10 Schritte gestaffelter Umbau des Adminbereichs auf ein
einheitliches, token-basiertes Design-System mit Light/Dark-Umschalter, mehr
Tempo (Skeletons/Prefetch/optimistische Updates), Command-Palette/globale Suche
und sauberer, barrierearmer Bedienung. **Oberste Regel: keine Funktion darf
kaputtgehen — rein additiv, Dark-Modus bleibt pixel-identisch, jeder Schritt
einzeln commit- & rückrollbar.** Reihenfolge: Fundament → Performance → Smart →
Optik → Intuitiv.

#### Schritt 1 — Design-Tokens + Light/Dark-Theme-Engine (fertig 2026-08-06)
- **Token-Layer** in `app/globals.css`: CSS-Custom-Properties auf `.admin-shell`
  (Dark = Default, exakt die bisherigen Hex-Werte → Dark unverändert) +
  `.admin-shell[data-admin-theme='light']` (helle Werte). Tokens: `--admin-bg`,
  `--admin-sidebar-bg`, `--admin-surface`, `--admin-surface-2`, `--admin-border`,
  `--admin-heading`, `--admin-text`, `--admin-text-2`, `--admin-text-dim`,
  `--admin-muted`, `--admin-muted-2`, `--admin-faint`, `--admin-accent`,
  `--admin-accent-hover`, `--admin-accent-soft`, `--admin-danger`,
  `--admin-input-bg/-border`, `--admin-thead-bg`, `--admin-zebra`,
  `--admin-subtle`, `--admin-hover`, `--admin-primary-bg/-text/-hover`,
  `--admin-secondary-bg`, `--admin-modal-bg`, `--admin-shadow`,
  `--admin-logo-text`, `--admin-shimmer-a/-b`.
- **`.admin-dark`-Override-Block** (der Legacy-Layer, der helle `brand-*`/
  Tailwind-Klassen der noch nicht migrierten Seiten umfärbt) liest jetzt diese
  Tokens statt fixer Hex → folgt automatisch dem Theme. `animate-shimmer` ist
  im Admin jetzt theme-aware (`.admin-dark .animate-shimmer`).
- **Tailwind-Tokens** in `tailwind.config.ts`: neue `admin`-Farbfamilie
  (`bg-admin-surface`, `text-admin-text`, `text-admin-accent`, …) → `var(--admin-*)`.
  Neue Seiten/Komponenten nutzen diese statt Hex/`brand-*`.
- **Umschalter** in `AdminLayoutClient.tsx`: `theme`-State (localStorage
  `admin_theme`, Default `dark`, per Gerät wie alle Admin-Prefs; Mount-Effekt →
  kein Hydration-Mismatch), `data-admin-theme` + Klasse `admin-shell` auf dem
  Root-Wrapper, `ThemeToggle` (Sonne/Mond) in Sidebar-Footer + Mobile-Header.
  Alle hartkodierten Hex der Shell (Root/Main/Sidebar/Header/Nav-Items/Hover)
  auf `var(--admin-*)` umgestellt (jede Farbe hatte genau eine Bedeutung →
  saubere 1:1-Ersetzung, Dark identisch).
- **Bewusst noch dunkel im Light-Mode** (kommt in Schritt 6/8): voll
  inline-gehardcodete Seiten (Dashboard, `buchhaltung/*`) + Sub-Komponenten
  (`NotificationDropdown`, `EnvModeBadge`) tragen noch eigene Hex → bleiben
  vorerst dunkel. Token-/`brand-*`-basierte Seiten flippen bereits sauber.
  Der Umschalter ist funktionsfähig; volle Light-Politur landet mit der
  Seiten-Migration.

#### Schritt 2 — Performance: DB-Index-Lücken + Cache-Frische (fertig 2026-08-06)
- **2a) Additive Index-Migration `supabase/supabase-admin-perf-indizes.sql`**
  (idempotent, DO-Block-Muster mit Tabellen-Guard, `CREATE INDEX IF NOT EXISTS`
  ohne CONCURRENTLY = Projektkonvention). Schließt NUR verifizierte Lücken (keine
  Duplikate): `idx_bookings_is_test_created (is_test, created_at DESC)`,
  `idx_bookings_is_test_status (is_test, status)` — die bestehenden is_test-Indizes
  sind **partiell** (`WHERE is_test=TRUE`) und bedienen den Live-Modus nicht;
  `idx_profiles_created_at (created_at DESC)` (Kundenliste-Sortierung, bisher kein
  Index); `idx_audit_log_action (action)`. **Go-Live TODO:** in Supabase ausführen
  (siehe „Noch offen"). Ohne Ausführung läuft alles unverändert, nur ohne Speed-up.
- **2b) Cache-Frische nach Mutationen** — neuer additiver Export
  `invalidateCachedFetchPrefix(prefix)` in `lib/use-cached-fetch.ts` (löscht alle
  Keys mit Prefix; nötig für filter-abhängige Composite-Keys `admin:kunden:<filter>`
  / `admin:inventar:…|…`). Eingehängt **zusätzlich** zu den bestehenden
  optimistischen `setBookings/setCustomers/setUnits`-Updates (nichts ersetzt):
  `buchungen` (`handleStatusChange`, `handleReleaseDeposit` →
  `invalidateCachedFetch('admin:alle-buchungen')`), `kunden` (`handleReactivate`,
  `handleResetTester`, `handleFreeEmail` → Prefix `admin:kunden:`), `inventar`
  (`handleDelete` → Prefix `admin:inventar:`). Effekt: aktuelle Ansicht sofort
  korrekt (optimistisch), Wiederbesuch lädt frisch statt veraltet. Die
  Wartungs-Tools auf `/admin/inventar` (backfill-mirrors/resync-qty/… in
  Sub-Komponenten) wurden bewusst NICHT angefasst — sie aktualisieren die Liste
  ohnehin nicht (zeigen nur ein Ergebnis), Cache-Invalidierung brächte dort nichts.
- **Bewusst NICHT** (Begründung): Prefetch (Next-15-`<Link>` prefetcht bereits) +
  Server-Pagination (würde die client-seitige Filter/Sortier-Logik über den vollen
  500-Zeilen-Satz umbauen → kommt kontrolliert mit der DataTable in Schritt 7).
- Verifiziert: tsc 0 Fehler, next lint 0 Fehler; Diff = rein additive `invalidate*`-Aufrufe.

#### Schritt 3 — Skeleton-Ladezustände (teilweise, fertig 2026-08-06)
- Neue geteilte Primitive `components/admin/ui/Skeleton.tsx`: `Skeleton` (Shimmer-
  Block) + `TableSkeleton({ rows, bare })`. Theme-aware über die in Schritt 1
  token-gemachte `.animate-shimmer`-Klasse; `bare`-Variante rendert ohne eigene
  Karte (für Einsatz INNERHALB einer bereits vorhandenen Karte, z.B. inline-
  gestyltes `/admin/kunden`). A11y: `role="status"` + `aria-busy` + `sr-only`.
- Eingesetzt statt „Lädt…"/„Laden…"-Text im Haupt-Lade-Zweig von
  `/admin/buchungen`, `/admin/kunden` (bare) und `/admin/inventar`. Rein
  präsentational — nur der Loading-Platzhalter wurde getauscht, kein Handler/
  State/Fetch berührt. Greift beim Erstaufruf (ohne Cache); Wiederbesuche zeigen
  dank Client-Cache ohnehin sofort Daten.
- **Bewusst offen (kommt nach Schritt 5):** der „optimistische Updates +
  **Undo**"-Teil von Schritt 3 hängt am globalen Toast-System (Schritt 5) und
  wird danach nachgezogen. Die Maintenance-Modals auf `/admin/inventar`
  („Lade Drift…") wurden nicht angefasst (eigener lokaler Loading-State, geringe
  Frequenz). Dashboard behält vorerst sein eigenes Loading (inline, Schritt 8/9).
- Verifiziert: tsc 0 Fehler, next lint 0 Fehler; Diff = nur getauschte Loading-
  Platzhalter + Imports.

#### Schritt 4 — Command-Palette (Cmd+K) + globale Suche (fertig 2026-08-06)
- **`components/admin/AdminCommandPalette.tsx`** — Overlay, geöffnet per **Cmd/
  Ctrl+K** ODER per sichtbarem Such-Button (Custom-Event `admin:command-palette`).
  Zwei Ebenen: (1) **Navigation/Schnell-Aktionen** aus `lib/admin-nav-index.ts`
  (permission-gefiltert wie die Sidebar, Fuzzy-Match auf Label/Keywords/Gruppe),
  (2) **globale Suche** (Buchungen/Kunden/Inventar) via `/api/admin/search`.
  Tastatur: ↑↓ + Enter + ESC. Token-basiert → folgt Light/Dark. Rein additiv,
  self-managed (nur `me`-Prop), mountet im Shell (nicht auf Login/Blog-Standalone).
- **`lib/admin-nav-index.ts`** — flache Navigations-Liste (reine Daten, kein JSX →
  kein Zirkular-Import). Spiegelt die Sidebar-Ziele. ⚠️ Bei neuen Admin-Seiten
  HIER **und** in der Sidebar ergänzen; wird in Schritt 9 mit der Sidebar zu einer
  Quelle zusammengeführt.
- **`app/api/admin/search/route.ts`** (GET `?q=`, rein lesend, `force-dynamic`):
  bewusst KEIN Eintrag in `API_PATH_PERMISSIONS` → erreichbar für jeden
  eingeloggten Admin (wie `/dashboard-data`); die Autorisierung passiert **pro
  Entitätstyp** über `hasPermission(me, …)` (tagesgeschaeft→Buchungen,
  kunden→Kunden, katalog→Inventar; Owner alles). `sanitizeSearchInput` gegen
  `.or()`-Injection, `isTestMode()`-Isolation bei Buchungen, `Promise.allSettled`
  (eine kaputte Teilsuche blockiert die anderen nicht), je max 6 Treffer.
- **Shell** (`AdminLayoutClient.tsx`, rein additiv — Diff entfernt nichts):
  Palette gemountet + sichtbarer „Suchen… ⌘K"-Button in Sidebar-Footer-Bereich
  (über Dashboard) + Such-Icon im Mobile-Header (Touch, wo es kein Cmd+K gibt).
- **Bewusst NICHT (noch):** `g b`/`g k`-Tastenkürzel-Sequenzen (Konflikt-Risiko mit
  Feldeingaben — später mit Cheat-Sheet), Rechnungs-Suche (kein sauberer Detail-
  Pfad; Finanzen findet über Buchhaltung). Kunden-Suche vorerst nur Name/Telefon
  (E-Mail liegt in `auth.users`, nicht in `profiles`).
- Verifiziert: tsc 0 Fehler, next lint 0 Fehler (nur pre-existing img-Warnings);
  Shell-Diff rein additiv.

#### Schritt 5 — Globales Toast- & Bestätigungs-System (fertig 2026-08-06)
- **`components/admin/ui/FeedbackProvider.tsx`** — ein Mount, zwei Hooks:
  `useToast()` (`success`/`error`/`info`/`warning` + `toast({kind,message,action})`
  mit optionaler Aktion für künftiges **Undo**, `aria-live`, Auto-Dismiss,
  memoisierte stabile Referenzen → sicher in useCallback-Deps) und `useConfirm()`
  (`confirm(opts): Promise<boolean>` als gestylter Dialog mit **Fokus-Trap**, ESC,
  Fokus-Restore, `danger`-Variante). Token-basiert (Light/Dark), `whitespace:pre-line`.
- **Mount** in `AdminLayoutClient.tsx`: `<FeedbackProvider>` wrappt den gesamten
  Shell-Inhalt **innerhalb** von `.admin-shell` (Tokens lösen auf) + innerhalb
  `NotificationsProvider`. Rein additiv (Diff entfernt nichts). Der bestehende
  `GlobalErrorToast` (uncaught-Fehler) bleibt separat (z-9999 über den Action-
  Toasts z-9990).
- **Erste Adopter migriert** (buchungen/kunden/inventar): `alert()` → `toastError`,
  natives `confirm()` → `await confirm({…})` (Kunden-Reset/Kaution-Freigabe/
  Inventar-Löschen als `danger`), plus neue **Erfolgs-Toasts**. ⚠️ Der Hook heißt
  `confirm` — ist aber **komponenten-scoped** (nur in der jeweiligen Page-Funktion);
  die nativen `confirm()` der Inventar-Wartungs-Sub-Komponenten (module-level) sind
  NICHT betroffen (verifiziert). Verhalten bleibt: Aktion nur bei Bestätigung.
- **Bewusst offen:** Undo-Verdrahtung in konkrete Mutationen (Toast-`action` ist da,
  wird beim Seiten-Rollout in Schritt 8 pro Aktion nachgezogen); Migration der
  restlichen ~86 Seiten von `alert()`/`confirm()` läuft mit Schritt 8. `window.prompt`
  (Text-Eingabe, z.B. Kunden-E-Mail-Freigabe) bleibt vorerst (kein Eingabe-Dialog
  im Scope).
- Verifiziert: tsc 0 Fehler, next lint 0 Fehler (nur pre-existing img-Warnings);
  Diff = alert/confirm-Ersatz + additive Toast-Aufrufe.

#### Schritt 6 — Geteilte UI-Primitiven-Bibliothek (fertig 2026-08-06)
- Neuer Baukasten unter **`components/admin/ui/`** (alle token-basiert, theme-aware,
  barrierearm, rein additiv — **nichts** Bestehendes importiert sie bisher, null
  Regressionsrisiko): `Button` (primary/secondary/danger/ghost + Lade-Spinner),
  `Card`, `PageHeader` (Titel/Untertitel/Aktions-Slot + optional `AdminBackLink`),
  `Modal` (`role=dialog`+`aria-modal`, **Fokus-Trap**, ESC, Backdrop, Fokus-Restore),
  `EmptyState`, `Badge` + `BookingStatusBadge` (liest `BOOKING_STATUS_CONFIG`),
  `Field`/`Input`/`Select`/`Textarea` (einheitlich, `fontSize:16` gegen iOS-Zoom,
  `forwardRef`), `SearchInput` (mit Lupe), `Toolbar`/`Pill`/`SegmentedControl`.
  Barrel `components/admin/ui/index.ts` für bequeme Importe (Feedback-Hooks bleiben
  unter eigenem Pfad).
- Bestehende `BulkBar`/`DateRangePicker` (in `app/admin/buchhaltung/components/shared/`)
  bleiben vorerst dort; die Bulk-Auswahl wird mit der DataTable in Schritt 7
  vereinheitlicht.
- Verifiziert: tsc 0 Fehler, next lint 0 Fehler; `git status` = ausschließlich neue
  Dateien.

#### Schritt 7 — Einheitliche DataTable-Komponente (fertig 2026-08-06)
- **`components/admin/ui/DataTable.tsx`** — generische Tabelle mit Spalten-Config
  (`render`/`sortValue`/`align`/`hideBelow`/`width`), **Sortierung mit `aria-sort`**
  + Sort-Buttons im Header, **tastatur-bedienbaren Zeilen** (`tabIndex`+Enter/Space
  bei `onRowClick`), Sticky-Header (`maxHeight`), Zebra/Hover, integriertem
  **Lade-Skeleton** (`TableSkeleton`) + **Leer-Zustand** (`EmptyState`). Token-basiert
  → **identisches Aussehen mit UND ohne** den Legacy-`.admin-dark`-Override (gleiche
  Werte; der Override setzt sie per `!important`, nach dessen Entfernung greifen die
  Inline-Token-Styles). Im Barrel exportiert.
- **Bewusst KEINE Live-Tabellen-Migration in diesem Schritt** (Sandbox kann die App
  nicht laufen lassen → blinde Migration einer geschäftskritischen Tabelle widerspräche
  „nichts kaputt"). Die ~40 Tabellen werden in **Schritt 8 page-by-page** umgestellt
  (jede ein eigener, deploy-/testbarer Commit).
- **Keine Virtualisierung** (Listen serverseitig auf ~500 Zeilen gedeckelt → unnötig;
  bei Bedarf später `@tanstack/react-virtual`, dann als eigene Abhängigkeit).
- Verifiziert: tsc 0 Fehler, next lint 0 Fehler; nur neue Dateien.

#### Schritt 8 — Seiten-Migration auf das Design-System (läuft, ab 2026-08-06)
Alle ~89 Admin-Seiten werden von Inline-Hex / roher Tailwind-Palette / `brand-*`
auf die `admin`-Tokens (Schritt 1) + Primitive (Schritt 6/7) umgestellt →
sauberes Light/Dark. **Kadenz (wegen „nichts kaputt" + keiner Sandbox-Laufzeit):**
pro Seite ein eigener Commit, reiner Optik-Diff (kein Handler/State/Fetch), jeweils
`tsc`+`lint` grün, dazwischen vom User live gegengeprüft. Der `.admin-dark`-
`!important`-Layer (globals.css) bleibt **dauerhaft** als theme-aware
Kompatibilitäts-Brücke (siehe Korrektur-Absatz am Ende von Schritt 8 —
NICHT entfernen). **Status: alle Seiten migriert (fertig 2026-08-07).**

#### Schritt 9 — Navigation (teilweise, fertig 2026-08-07)
- **Sidebar-Sub-Collapses zusammengeführt:** die drei fast identischen
  `BlogCollapse`/`PostsCollapse`/`ReelsCollapse` in `AdminLayoutClient.tsx`
  durch eine generische `SubNavCollapse` (`label`/`icon`/`items`/`storageKey`/
  `active`/`hideWhenEmpty`) ersetzt. Reiner Refactor (−108 Zeilen) —
  Collapse-State, localStorage-Keys (`admin_{blog,posts,reels}_collapsed`),
  Auto-Expand, Optik/Hover/Chevron 1:1 erhalten. tsc 0, lint 0.
- **Sidebar-Favoriten/Pins (fertig 2026-08-07):** Nav-Items per Stern anpinnen;
  gepinnte erscheinen oben in einer „★ Favoriten"-Sektion. Ein Modul-Store
  (`useSyncExternalStore`, Key `admin_pinned_nav`) hält Desktop- + Mobile-Sidebar
  synchron ohne Prop-Threading; der Stern ist ein Sibling des `<Link>`
  (`preventDefault`/`stopPropagation` → navigiert nicht), unpinned nur bei
  Hover/Fokus sichtbar (`group/nav`), permission-gefiltert über `ALL_NAV_ITEMS`.
  Additiv — bestehende Nav-Logik/Handler unverändert, tsc 0/lint 0.
- **Dashboard 2.0 (fertig 2026-08-07):** Metrik-Widgets (Buchungen heute,
  Umsatz heute/Woche/Monat, Neukunden) zeigen einen Vorperioden-Vergleich
  (▲/▼ X% vs. gestern/Vorwoche/Vormonat) + eine 14-Tage-Inline-Sparkline
  (pures SVG, keine Library). `dashboard-data` hat dafür einen **eigenen
  defensiven `Promise.allSettled`-Block** (Vorperioden-Queries + Tages-Serie) —
  schlägt er fehl, bleibt das Kern-Dashboard unberührt; Payload rein additiv
  (`deltaPct`/`deltaLabel`/`series` optional, alte Consumer lesen weiter nur
  `value`). Die „Heute zu erledigen"-Lane existiert bereits als das gepinnte
  `action_queue`-Widget (oben im DEFAULT_LAYOUT). Zusätzlich wurde die
  `DashboardWidgets`-`C`-Palette auf `var(--admin-*)` tokenisiert (Dark
  pixel-gleich) → die Dashboard-Widgets flippen jetzt in den Light-Mode mit
  (vorher Dark-Insel). Semantische Signalfarben (green/yellow/purple/blue) +
  rgba-Tints bleiben literal.

#### Schritt 10 — A11y-Feinschliff (teilweise, fertig 2026-08-07)
- **Sichtbarer Tastatur-Fokus + reduced-motion (globals.css, additiv, auf
  `.admin-shell` begrenzt):** `:focus-visible`-Ring (2px `--admin-accent`,
  layout-neutral via `outline-offset`) für Links/Buttons/`[role=button]`/
  `[tabindex]`/Felder/`summary`; `@media (prefers-reduced-motion: reduce)`
  schaltet Animationen/Transitions/Shimmer im Admin praktisch ab. Kein JS,
  Maus-Fokus + Storefront unberührt. tsc 0.
- **DataTable-Karten-Fallback (fertig 2026-08-07):** die geteilte
  `components/admin/ui/DataTable.tsx` rendert unter 640px jede Zeile als
  Label:Wert-Karte (Label = Spalten-Header, inkl. der sonst per `hideBelow`
  ausgeblendeten Spalten), Klick/Tastatur wie in der Tabelle; hydration-sicher
  (`useIsNarrow`: erster Render false, dann `matchMedia`), `disableCards` als
  Escape-Hatch. Additiv — bestehende Consumer (z. B. `warteliste`) bekommen die
  Karten automatisch, Desktop unverändert. tsc 0/lint 0.
- **Karten-Fallback fuer hand-gebaute Tabellen (Stand 2026-08-26):** `useIsNarrow`
  ist aus `components/admin/ui/DataTable.tsx` **exportiert** (rein additiv), damit
  Tabellen, die noch nicht auf die geteilte `DataTable` migriert sind, denselben
  640px-Umschaltpunkt nutzen koennen statt die matchMedia-Logik zu duplizieren.
  Erster Nutzer: `OpenItemsTable` auf `/admin/retouren` (Reiter „Offene
  Rueckgaben") — die Aktions-Spalte („✓ Eingetroffen" / „Erledigt") sass als
  6. Spalte ganz rechts in einem `overflow-x:auto`-Container und war auf dem
  Handy **unsichtbar**, ohne jeden Hinweis, dass man seitwaerts wischen muss.
  Unter 640px rendert die Komponente jetzt Karten mit den beiden Buttons voll
  breit darunter; Desktop-Tabelle unveraendert. Muster fuer weitere
  Aktions-Spalten-Tabellen.
- **Kontrast-Audit beider Themes (fertig 2026-08-07):** statischer WCAG-Check
  aller Text-auf-Fläche-Token-Paare (Skript rechnet die Kontrastverhältnisse aus
  den Hex-Werten). **Keine harten Fehlschläge** — alles ≥ 3.0 (AA für große/UI-
  Texte). Einziger Sub-4.5-Fall bei kleinem Text war der Light-Accent auf Weiß
  (3.68); nur das **Light-Token** auf cyan-700 (`#0e7490` → 5.36 auf Weiß /
  5.12 auf thead) angehoben (Dark-Accent `#06b6d4` unverändert → Dark
  pixel-gleich). Die übrigen Sub-4.5-Paare sind Header (13px bold uppercase =
  AA-large ok) bzw. bewusst dimmes Sekundärtext.
- **Bewusst NICHT als Bulk gebaut (per-Seite-Live-Test nötig, by design):**
  Retrofit der ~40 hand-gebauten Legacy-Tabellen auf die geteilte `DataTable`.
  Das ist laut Schritt-7/8-Konzept eine **seitenweise, einzeln deploy-/testbare**
  Migration (Sortierung/Row-Klick/Bulk-Select-Semantik pro Tabelle) — kein
  sicherer Blind-Bulk-Change. Die Tabellen funktionieren weiter (Spalten-
  Ausblenden `hidden md:table-cell`); neue/migrierte Tabellen bekommen das
  Karten-Fallback automatisch über die DataTable. Ebenfalls offen: Master-
  Detail-Split-View-Verallgemeinerung (visuell/mobil, nur am echten Gerät
  seriös prüfbar).
- **`/admin/warteliste` (Muster-Seite, fertig):** hartkodierte Slate-Palette (flippte
  bisher NICHT in Light) → `PageHeader`/`Card`/`Button`/`EmptyState`/`TableSkeleton` +
  `DataTable` (sortierbar, a11y) + Token-Farben. Logik 1:1 (load/DELETE/Gruppierung/
  State unverändert); zusätzlich `alert()`/`confirm()` → `useToast`/`useConfirm`
  (Konsistenz zu Schritt 5). Erste echte `DataTable`-Nutzung. Verifiziert: tsc 0,
  lint 0; Diff = nur Styling/Markup + confirm→Dialog.
- **`/admin/client-errors` (fertig):** komplett inline-gehardcodete Slate-/Hex-Seite
  (blieb im Light-Mode dunkel) → `PageHeader` + tokenisierte Style-Konstanten
  (`cardStyle`/`inputStyle`/`btnPrimary`/`btnSecondary`/`btnDanger`/`labelStyle` auf
  `var(--admin-*)`), alle Inline-Hex → Tokens (`#64748b`→`--admin-text-dim`,
  `#94a3b8`→`--admin-muted`, `#e2e8f0`→`--admin-text`, `#cbd5e1`→`--admin-text-2`,
  Eingabe-/Pre-Flächen → `--admin-input-bg`/`-border`; Badges ADMIN/TEST + Migrations-
  Banner behalten ihre farbigen Tints bewusst als Status-Signal). Native `confirm()`
  (2×) → `useConfirm` (danger), `alert()` → `success`-Toast, Löschen bekommt zusätzlich
  Erfolgs-/Fehler-Toast; `prompt` (Tage-Eingabe) bleibt. Logik 1:1 (fetchEntries mit
  `reqIdRef`-Stale-Guard, Pagination, Filter, `usePersistentState`, alle Handler
  unverändert). KEINE DataTable (aufklappbare Fehler-Zeilen mit Stack-Trace-`<pre>` —
  eigenes Akkordeon-Muster, für Tabelle ungeeignet). Verifiziert: tsc 0, lint 0;
  Diff = nur Styling/Markup + confirm/alert→Feedback-System.
- **`/admin/buchungsinteresse` (fertig):** vollständig inline-gehardcodete Dark-Seite
  (eigener Voll-Seiten-`background:#0a0a0a` + `minHeight:100dvh`, blieb in Light dunkel)
  → `PageHeader` (Preset-/Custom-Zeitraum-Steuerung im `actions`-Slot) + Token-Farben.
  Eigener Seiten-Hintergrund entfernt → Seite sitzt jetzt auf der Shell-`--admin-bg`
  (wie warteliste/client-errors); Wrapper trägt nur noch `color:var(--admin-text)` fürs
  Erben in `RankTable`/`BarRow`. `RankTable`-Balken + Total-Zahl → `--admin-accent`,
  Karten/Ränder/Muted → Tokens, `colorScheme:'dark'` an den Datumsfeldern entfernt (folgt
  jetzt dem Token-Bg, analog client-errors). **Bewusst 3 Literale behalten** (Dark-Pixel-
  Identität, kein passendes Token): `#0891b2` (BarRow-Verteilungsbalken-Teal) + `#10b981`/
  `#0a0a0a` (grüner „Anwenden"-Button — deutliche Erfolgs-Affordance, dunkler Text liest
  auf beiden Themes). Read-only-Report → **keine** confirm/alert/Mutation. Logik 1:1
  (`load` mit `reqIdRef`-Stale-Guard, `getCached`/`setCached`, `usePersistentState`,
  `applyPreset`/`applyCustom`, alle Memos/Handler unverändert — Diff = nur Styling +
  Re-Nesting in den `actions`-Slot). Verifiziert: tsc 0, lint 0.
- **20er-Batch (fertig, je eigener Commit):** 20 mittelgroße Admin-Seiten auf die
  `admin`-Tokens umgestellt — bewusst OHNE die kritischen Mega-/Finanz-/Flow-Seiten
  (Dashboard, Buchungen+Detail, Retouren, Kunden-Detail, Verfügbarkeit, Nachrichten,
  Schäden, Buchhaltung/*, Analytics, Einkauf, Sets, mein/*, Mitarbeiter — kommen
  einzeln mit Live-Check). Migriert: `blog/kommentare`, `blog/mediathek`,
  `blog/artikel`, `blog/themen`, `blog` (Dashboard), `verfuegbarkeit-alerts`,
  `anlagen`, `anlagen/[id]`, `anlagen/wiederbeschaffung`, `anlagen/nachtragen`,
  `bewertungen`, `beta-feedback`, `legal/[slug]`, `sendungen`, `emails/vorlagen`,
  `aktivitaetsprotokoll`, `social/reels/zeitplan`, `rabatte`, `angebote`,
  `gutscheine`. Muster durchgängig: Voll-Seiten-`background`/`minHeight:100dvh`
  entfernt (Seite sitzt auf Shell-`--admin-bg` → flippt Light/Dark), Inline-Hex →
  `var(--admin-*)`, `PageHeader` wo risikofrei, `colorScheme:'dark'` an Datumsfeldern
  raus, `confirm()`→`useConfirm` / `alert()`→`useToast` (wo vorhanden; `prompt` bleibt).
  **Dark bleibt pixel-identisch** (alle Token-Dark-Werte = alte Hex). Semantische
  Signalfarben (Status-Badges, Grün/Amber/Rot/Teal, Dunkelrot-Fehler-Tints) +
  Weiß-auf-Akzent-Buttontext (`#fff`) bewusst literal; nur `#fff`-Text auf im Light
  hellen Flächen → `--admin-text`. **Bewusst dunkle Rest-Inseln (Folge-Change,
  nicht kaputt, nur nicht voll-Light):** `blog/artikel`-Artikelliste
  (Tailwind `bg-slate-9xx`, nicht vom Override erfasst) + `social/reels/zeitplan`
  Kalender-Grid/Job-Banner (color-computed) bleiben dunkel; `emails/vorlagen`
  `confirm/alert` in Modul-Level-Sub-Components bleiben nativ (Hooks dort nicht
  nutzbar); `reels/zeitplan` behält sein natives `confirm()`. Jede Seite:
  Logik/Fetch/State/Handler 1:1 (Diff = nur Styling + Feedback-Migration), tsc 0,
  lint 0, per-Datei-Logik-Diff geprüft.
- **Folge-Wellen (ab 2026-08-06, „alle durchziehen"-Mandat):** weitere Seiten
  auf Tokens migriert (parallele Agents auf disjunkten Datei-Sets, ich verifiziere
  tsc/lint/Logik-Diff + committe jede einzeln): `schaeden`, `firmware`,
  `content/einstellungen`, `einstellungen`, `kunden-uebersicht`, `tagesgeschaeft`,
  `inventar/neu`, `inventar/code-segmente`, `buchungen/[id]/vertrag-unterschreiben`,
  `einstellungen/mitarbeiter`, `einkauf/upload`, `retouren/[id]/pruefen`,
  `social/zeitplan`, `kunden`, `verbrauch`, `mein/notizen`, `mein/kalender`.
  Muster wie im 20er-Batch. **Tailwind-Seiten** (firmware, inventar/*) nutzen die
  `admin-*`-Tailwind-Klassen (bzw. `[var(--admin-…)]`-Arbitrary für Tokens ohne
  eigene Klasse wie input-bg/text-dim/faint). **Bewusst dunkle Rest-Inseln
  (Folge-Change):** `schaeden` Detail-Modal/Lightbox, `firmware` Sekundär-Buttons,
  `social/zeitplan` Kalender-Grid/STATUS_MAP/Job-Banner (+ natives `confirm` bleibt),
  `mein/notizen` Notiz-Karten (data-colored `colorBg`), `mein/kalender`
  Monatsraster, `mitarbeiter` No-Permission-/Danger-Boxen — alle funktional
  unkritisch, Dark pixel-identisch. **Standalone bleibt ausgeschlossen**
  (login/scan/qr — dort löst `.admin-shell` + Tokens nicht auf). Jede Seite:
  tsc 0, lint 0, Logik unverändert.
- **Abschluss-Welle (fertig 2026-08-07):** letzte übersehene Seite
  `app/admin/inventar` (Liste) migriert — Voll-Bg `bg-[#0a0f1e]` entfernt,
  slate-Palette + inline `#111827` (Panels → `--admin-surface`, Felder →
  `--admin-input-bg`) auf Tokens, cyan-Accent-Buttons → `bg-admin-accent`
  (60/60 Optik-Diff). **Damit sind ALLE ~89 Admin-Seiten (außer den bewusst
  ausgeschlossenen Standalone-Seiten login/scan/qr + `pdf-viewer`) auf
  Design-Tokens umgestellt** — der Light/Dark-Umschalter greift jetzt
  seitenweit auf jedem Wrapper. Verbleibende dunkle Stellen sind
  ausschließlich die dokumentierten **Inseln** (translucente Card-Flächen
  `bg-slate-900/50` in `social/*`, `schaeden` Detail-Modal, `blog/artikel`-
  Artikelliste, `mein/*` data-colored Karten, `buchungen/[id]`/`emails`
  `bg-white dark:bg-slate-900`-Brand-Muster) + die **noch aktive
  `.admin-dark`-`!important`-Brücke** (globals.css), die die nicht-tokenisierten
  `brand-*`/`bg-white`/Table-Klassen in BEIDEN Themes dunkel hält.
- **`.admin-dark`-Layer bleibt DAUERHAFT (Korrektur 2026-08-07):** Der frühere
  Plan sah vor, das `.admin-dark`-`!important`-Layer am Ende zu **entfernen**.
  Das ist seit Schritt 1 **falsch/schädlich** und wurde bewusst NICHT gemacht:
  Der Block liest inzwischen die **Theme-Tokens** (`var(--admin-*)`) und sitzt
  als **statische** Klasse auf `<main>` (`AdminLayoutClient` ~1054), während die
  Tokens über `.admin-shell[data-admin-theme]` flippen. Dadurch werden die noch
  auf `brand-*`/`bg-white`/`table` basierenden Seiten **automatisch theme-aware**
  — im Light-Mode hell, im Dark-Mode dunkel. **Entfernen würde Dark brechen**
  (diese Klassen fielen auf ihre literalen Tailwind-Werte zurück → `bg-white` =
  weiß auf dunklem Grund). Das Layer ist damit die **permanente Kompatibilitäts-
  Brücke**, kein Wegwerf-Provisorium. Die verbleibenden Dark-Inseln (raw
  `bg-slate-9xx`/translucente Cards) bleiben absichtlich dunkel, weil eine
  Token-Umstellung ihre **Dark-Pixel-Identität** brechen würde (translucent →
  opak); ein eigenes `--admin-card-translucent`-Token wäre Scope-Creep.

### Adminbereich-Aufräumen — Navigation + überladene Seiten (Stand 2026-08-07)
Aufräum-Durchgang gegen „Menü/Übersicht unstrukturiert, viele Bereiche
überladen". Rein verhaltenserhaltend (keine Route entfernt, keine Berechtigung/
kein Handler geändert), pro Schritt eigener Commit.
- **Sidebar neu gruppiert** (`components/admin/AdminLayoutClient.tsx`): „Tagesgeschäft"
  von 11 auf 6 Einträge entschlackt (Übersicht, Buchungen, Manuelle Buchung,
  Versand & Rückgabe, Paketverfolgung, **Schadensmeldungen** — von „Kunden"
  hierher, passt zur Berechtigung `tagesgeschaeft`). Zwei neue Gruppen:
  **„Kalender & Verfügbarkeit"** (Kalender, Auftragskalender, Verfügbarkeits-Alerts)
  + **„Verkauf & Reservierung"** (Preisrechner, Reservierungen 48h, Verkäufe). Die
  Mini-Gruppe „Webseite" (2 Einträge) ist in **„Content"** aufgegangen (Startseite +
  Rechtstexte als Kopf-Einträge über Blog/Posts/Reels). „Rabatte & Aktionen" →
  **„Marketing & Aktionen"**. Bisher verwaistes **Einkauf** in **„Finanzen"**
  aufgenommen. `GROUP_MATCH` konsistent (u.a. `/admin/angebote`, `/admin/einkauf`,
  `/admin/anlagen`, neue Gruppen-Keys). Accordion/Pins/Favoriten/Mobile-Drawer 1:1.
- **Command-Palette (⌘K) vervollständigt** (`lib/admin-nav-index.ts`): listete nur
  ~die Hälfte der Seiten; `ADMIN_NAV_INDEX` spiegelt jetzt die Sidebar 1:1 (beide
  Übersichten, alle Blog-/Posts-/Reels-Unterpunkte, Einkauf, Content-Einstellungen
  …) + Suchbegriffe. **Weiterhin zwei Nav-Quellen** (Sidebar-Arrays + `admin-nav-index`)
  — bewusst NICHT zu einem Modul zusammengeführt (Icon-Kopplung = Risiko); bei neuen
  Admin-Seiten **beide** pflegen.
- **Doppelnavigation entschlackt:** Buchhaltungs-Cockpit-„Neue Welt:"-Linkleiste
  (`app/admin/buchhaltung/page.tsx`) zeigte Belege/Anlagen/Inventar doppelt zur
  Sidebar → auf die zwei Werkzeuge ohne Sidebar-Heimat reduziert (Ausgaben
  vereinheitlicht, WBW-Berechnung; sonst wären die verwaist). Tagesgeschäft-Übersicht-
  Quicklinks (`app/admin/tagesgeschaeft/page.tsx`) „Versand"+„Retouren" (redundant)
  → „Versand & Rückgabe" + „Paketverfolgung".
- **Einstellungen/„Allgemein" entzerrt** (`components/admin/EinstellungenAllgemein.tsx`):
  ~15 gestapelte Karten → **5 innere Reiter** (Betrieb · Sicherheit & Team · Steuer &
  Kaution · Push & Gerät · Weiteres). Rein per `display` umgeschaltet, alle Sektionen
  bleiben gemountet (kein Unmount → kein State-/Effekt-Reset). Reiter-State lokal
  (`subTab`, kein Persist).
- **Dashboard-Standard** (`lib/admin-widgets.ts` `DEFAULT_LAYOUT`): 11 → 8 sichtbare
  Metrik-Kacheln (Umsatz Woche, Kunden gesamt, Neukunden Woche standardmäßig
  ausgeblendet, per „+ Widget" wieder einblendbar). Nur der Default; Geräte mit
  eigener localStorage-Anpassung unberührt.
- **Drei „Dubletten" auffindbar + unterscheidbar gemacht (kein Redirect/Löschen —
  würde Funktionen kappen):** Es sind eigenständige, aktiv verlinkte Seiten, keine
  echten Duplikate — `/admin/versand` (Pack-/Lieferschein-/„Als versendet"-Werkzeuge,
  verlinkt aus Pack-Flow/Dashboard/Buchungen), top-level `/admin/anlagen`
  (Anlagenverzeichnis/Zeitwert ≠ `/admin/buchhaltung/anlagen` Steuersicht, verlinkt
  aus Einkauf/Scan/Klassifizierung), `/admin/social/redaktionsplan` (wiederkehrende
  Zeitpläne ≠ `/admin/social/zeitplan` Kalender). Statt Redirect: in `ADMIN_NAV_INDEX`
  (⌘K) mit **klaren Labels** aufgenommen („Versand-Werkzeuge (Packliste/Lieferschein)",
  „Anlagenverzeichnis (Zeitwert)", „Wiederkehrende Social-Zeitpläne") — findbar ohne
  Sidebar-Clutter. Sidebar-Finanzen „Anlagen" → **„Anlagen (Steuersicht)"** und der
  Social-Dashboard-Link „Redaktionsplan" → **„Wiederkehrende Zeitpläne"** (grenzen die
  Paare optisch ab; hrefs unverändert).
- **Buchungsdetail „Bearbeiten"-Reiter entzerrt** (`app/admin/buchungen/[id]/page.tsx`):
  die 6 gestapelten Panels (Postpone, Liability, BookingEdit, WbwFinalize,
  BillingAddress, InvoiceVersions) in **3 innere Unter-Reiter** (Termin verlegen ·
  Bestellung & Haftung · Rechnung & Adresse), gleiches display-Toggle-Muster wie
  Einstellungen (Panels bleiben gemountet, `editSubTab`-State, kein Reset). Alle
  `status`-/`liability_summary`-Guards 1:1; ungenutzt gewordene `Collapsible`-Hülle
  entfernt. Andere 4 Reiter unberührt. Bewusst **kein** Voll-Extrakt der Reiter in
  eigene Komponenten (Prop-Threading-Risiko ohne Nutzer-Nutzen) und **keine** reine
  Quell-Konsolidierung der verstreuten Tab-Blöcke (runtime-identisch → unsichtbar).

### Admin-Sidebar Struktur (neu 2026-04-17)
> ⚠️ **Teilweise überholt** durch das Aufräumen 2026-08-07 (siehe Abschnitt
> darüber) — die Gruppen heißen/enthalten heute anderes.
Komplett neu strukturiert in 9 Gruppen, damit die tägliche Arbeit schneller erreichbar ist und Blog-Unterseiten direkt aus der Sidebar navigierbar sind.

- **Dashboard** (standalone) → `/admin`
- **Tagesgeschäft:** Buchungen, Manuelle Buchung, Kalender, Versand, Retouren, Schadensmeldungen
- **Kunden & Kommunikation:** Kunden, Kundenanfragen, Produktbewertungen
- **Katalog:** Kameras, Sets, Zubehör, Einkauf
- **Preise & Aktionen:** Versand & Haftung (Tab-Seite), Gutscheine, Rabatte
- **Content:** Startseite (Tab-Seite), Blog ▾ (aufklappbar, State in `localStorage.admin_blog_collapsed`, Auto-Expand bei `/admin/blog/*`)
  - Blog-Unterpunkte: Blog-Dashboard, Artikel, Redaktionsplan, KI-Themen, Kommentare, Mediathek, Blog-Einstellungen
- **Finanzen:** Buchhaltung
- **Berichte:** Statistiken, E-Mail-Vorlagen, E-Mail-Protokoll, Beta-Feedback, Admin-Protokoll
- **System:** Rechtstexte, Einstellungen

**Footer reduziert:** Benachrichtigungs-Glocke, Zum Shop, Abmelden (Einstellungen wurde in die System-Gruppe hochgezogen).

**Sichtbarkeit:** Auf `/admin/blog/*` bleibt die Sidebar weiterhin komplett ausgeblendet (Blog hat eigene Navigation). Die Blog-Collapse in der Haupt-Sidebar dient nur als Einsprung von außerhalb.

### Zusammengelegte Admin-Seiten (Tab-Seiten)
Mehrere Seiten wurden zu Tab-Seiten zusammengeführt. Die Inhalte der Unterseiten wurden in wiederverwendbare Client-Komponenten unter `components/admin/` extrahiert — Funktionalität ist 1:1 unverändert.

- **`/admin/einstellungen`** (Settings-Hub, Stand 2026-04-26): Tab-Seite mit `?tab=allgemein|versand|haftung|vertrag|blog-ki|social-ki`
  - Tab "Allgemein" (Default) → `components/admin/EinstellungenAllgemein.tsx` (Test/Live-Modus, Checkout, Mitarbeiter-Link, 2FA, Kaution-Modus, Umsatzsteuer, Warenkorb-Erinnerung, Spec-Definitionen, Puffer-Tage, Geschäftsdaten, Admin-PWA, Push, Wochenbericht)
  - Tab "Versand" → `components/admin/VersandpreiseContent.tsx`
  - Tab "Haftung & Kaution" → `components/admin/HaftungContent.tsx`
  - Tab "Vertragsparagraphen" → `components/admin/VertragsparagraphenContent.tsx`
  - Tab "Blog-KI" → `components/admin/BlogEinstellungenContent.tsx`
  - Tab "Social-KI" → `components/admin/SocialEinstellungenContent.tsx`
  - Sub-Page `/admin/einstellungen/mitarbeiter` bleibt unverändert
- **`/admin/startseite`**: Tab-Seite mit `?tab=inhalte|bilder` (Content, kein Settings)
  - Tab "Inhalte" → `components/admin/ShopUpdaterContent.tsx`
  - Tab "Hero-Bilder" → `components/admin/SeasonalImagesContent.tsx`
- **`/admin/legal`**: Single-Tab-Seite (Dokumente). Vertragsparagraphen sind in `/admin/einstellungen?tab=vertrag` umgezogen.

### Redirects (next.config.ts)
Alte URLs leiten auf die neuen Tab-Seiten weiter (`permanent: false`, damit Bookmarks funktionieren, URLs aber nicht dauerhaft gecached werden):
- `/admin/shop-updater` → `/admin/startseite?tab=inhalte`
- `/admin/saisonale-bilder` → `/admin/startseite?tab=bilder`
- `/admin/preise` → `/admin/einstellungen?tab=versand` (Seite wurde aufgelöst)
- `/admin/preise/versand` → `/admin/einstellungen?tab=versand`
- `/admin/preise/haftung` → `/admin/einstellungen?tab=haftung`
- `/admin/legal/vertragsparagraphen` → `/admin/einstellungen?tab=vertrag`
- `/admin/blog/einstellungen` → `/admin/einstellungen?tab=blog-ki`
- `/admin/social/einstellungen` → `/admin/einstellungen?tab=social-ki`

### Dynamische Admin-Dropdowns
Alle Dropdowns laden aus `admin_settings` und können neue Einträge hinzufügen:
- **Marken:** `camera_brands` (DynamicSelect via BrandSelect)
- **Zubehör-Kategorien:** `accessory_categories` (DynamicSelect)
- **Set-Badges:** `set_badges` (in Sets-Seite)
- **Markenfarben:** `brand_colors` (BrandColorManager auf Kameras-Seite)
- **Spec-Definitionen:** `spec_definitions` (SpecDefinitionsManager in Einstellungen)

### Sets-Admin (`/admin/sets`)
- **Gruppierung nach Kamera-Marken:** Sets werden nach Kamera-Kompatibilität gruppiert (Alle Kameras, GoPro, DJI, Insta360, etc.)
- **Preissortierung:** Innerhalb jeder Gruppe nach Preis aufsteigend sortiert
- **Kopieren-Button:** Dupliziert ein Set mit allen Einstellungen (Zubehör, Kameras, Preis), Kopie öffnet sich direkt zum Bearbeiten
- **Zubehör-Dropdown:** Gruppiert nach Kategorie (`<optgroup>`), zeigt intern-Flag, Upgrade-Gruppe, Stückzahl, Kompatibilität
- **Zubehör-Liste mit Drag-and-Drop** (Stand 2026-05-03): Komponente `<AccessoryItemList>` (gleiche im Edit + im „Neues Set"-Form). Native HTML5-D&D, Drag-Handle ⋮⋮ links, Ziel-Item bekommt Cyan-Outline. Items haben dunklen Hintergrund (#111827) + grünen/roten Border-Left je nach Verfügbarkeit. Reihenfolge wird beim Speichern direkt in `sets.accessory_items` (Array) persistiert — bestimmt damit die Anzeige-Reihenfolge in Vertrag/Packliste/Übergabeprotokoll.
- **Kamera-Toggles:** Nutzen `CameraToggle` mit dynamischen Brand-Farben
- **Dark-Mode:** Alle Elemente mit `dark:` Klassen versehen
- **Vorschaubild im eingeklappten Header:** Quadratisches 80×80-Thumbnail (`set.image_url`, `next/image`, `object-cover`) links neben Name + Preis. Sets ohne Bild zeigen einen gestrichelten „Kein Bild"-Platzhalter gleicher Maße — kein Layout-Shift.

### Technische Daten (Specs)
- Spec-Typen werden in `/admin/einstellungen` → "Technische Daten" verwaltet (Name, Icon, Einheit)
- Kamera-Editor: Dropdown wählt Spec → Name+Icon+Einheit automatisch, nur Wert eingeben
- Shop-Filter `/kameras`: Ausklappbar, dynamische Specs aus DB
- `getMergedSpecs()` bevorzugt `product.adminSpecs`, filtert leere Werte raus

### Seriennummern / Einzelkamera-Tracking
- **Kein manueller Lagerbestand mehr** — `stock` wird automatisch aus `product_units` berechnet (Anzahl Units mit status != 'retired')
- **DB-Tabelle `product_units`:** id (UUID), product_id, serial_number, label, status (available/rented/maintenance/retired), notes, purchased_at
  - Unique Constraint: Seriennummer pro Produkt eindeutig
  - Migration: `supabase-product-units.sql`
- **DB-Spalte `bookings.unit_id`:** FK auf `product_units(id)` — ordnet einer Buchung eine physische Kamera zu
- **API `/api/admin/product-units`:** GET (alle/nach product_id), POST (neue Unit), PUT (Update), DELETE (mit Prüfung auf aktive Buchungen)
- **Kamera-Editor (`/admin/preise/kameras/[id]`):** Seriennummern-Tabelle statt Lagerbestand-Eingabefeld. Inline-Bearbeitung, Hinzufügen, Löschen pro Zeile.
- **Neue-Kamera-Seite (`/admin/preise/kameras/neu`):** Kein Lagerbestand-Input mehr — read-only Hinweis „0 Kameras — Seriennummern nach dem Speichern hinzufügen". Initial `stock: 0`. Nach Save Redirect auf Edit-Seite, dort Seriennummern erfassen.
- **Automatische Unit-Zuordnung bei Buchung:**
  - `lib/unit-assignment.ts` → `findFreeUnit()` + `assignUnitToBooking()`
  - Wird non-blocking aufgerufen in: `confirm-cart`, `confirm-booking`, `manual-booking`
  - Logik: Findet Unit deren ID nicht in überlappenden aktiven Buchungen vorkommt
  - Bei manueller Buchung: Optional `unit_id` im Body direkt übergeben
- **Seriennummer in Dokumenten:**
  - Vertrags-PDF: `generateContractPDF({ serialNumber })` → `MietgegenstandItem.seriennr` → erscheint in PDF + SHA-256 Hash
  - Packliste (Versand-Seite + Buchungsdetails): Seriennummer statt leerer Unterstrich-Linie
  - Übergabeprotokoll: Seriennummer pro Kamera
  - Buchungsdetails: Seriennummer als Info-Zeile
- **APIs die `unit_id`/Seriennummer liefern:**
  - `GET /api/admin/booking/[id]` → `booking.serial_number` (aus product_units nachgeladen)
  - `GET /api/admin/versand-buchungen` → `booking.serial_number` (angereichert)

### Einzelexemplar-Tracking für Zubehör (Phase 1 + 2A-C + 3A-B live — Stand 2026-04-29)
Analog zu `product_units` für Kameras werden Akkus, Stative, Karten etc. pro physischem Stück getrackt. **Komplett-Status:** Phase 1 (DB) + 2A (Admin-CRUD) + 2B (Auto-Zuweisung) + 2C (Verfügbarkeits-API qty-aware) + 3A (Asset-Verknüpfung pro Exemplar) + 3B (Schadensmodul mit Stripe-Pre-Auth-Capture) sind live. Damit ist der § 249 BGB-konforme End-to-End-Workflow für rechtssichere Schadensabwicklung pro Zubehör-Exemplar abgeschlossen.

- **Tabelle `accessory_units`** (Migration `supabase/supabase-accessory-units.sql`): id UUID, accessory_id TEXT FK, exemplar_code TEXT (UNIQUE pro accessory_id), status (`available|rented|maintenance|damaged|lost|retired`), purchased_at, retired_at, retirement_reason, notes, created/updated_at. RLS: Service-Role-only (analog `product_units`).
- **`bookings.accessory_unit_ids UUID[]`** (parallel zu `bookings.accessory_items` JSONB) hält die zugewiesenen Exemplare pro Buchung. Zuordnung welche Unit zu welchem accessory_id gehört ergibt sich aus `accessory_units.accessory_id` — kein zusätzliches Mapping nötig. GIN-Index für Überlappungs-Queries.
- **View `accessories_with_stats`** liefert pro Zubehör Counts pro Status + Kaufdaten-Range — ersetzt mittelfristig die direkte Nutzung von `available_qty`.
- **RPC `assign_free_accessory_units(accessory_id, qty, rental_from, rental_to, booking_id)`** (`supabase-accessory-unit-assignment-lock.sql`) mit `pg_advisory_xact_lock` — race-sicher, vergibt **mehrere** Exemplare gleichzeitig (Mengen-Buchung typisch bei Zubehör), FIFO nach `purchased_at`. Bei nicht ausreichend freien Units → leeres Array, Aufrufer reagiert.
- **Wertverfolgung läuft NICHT in `accessory_units`**, sondern in der bestehenden `assets`-Tabelle mit `kind='rental_accessory'` + `unit_id` FK auf `accessory_units(id)`. Der monatliche AfA-Cron schreibt `current_value` fort, der Vertrags-Floor `Math.max(asset.current_value, deposit)` greift automatisch — kein neues Bracket-System, keine Doppel-Logik.
- **Daten-Migration** (`supabase-accessory-units-data-migration.sql`): Erzeugt pro `accessories`-Row mit `available_qty > 0` entsprechend viele Exemplare (`exemplar_code = <accessory_id>-001` aufwärts) mit konservativem Default-Kaufdatum (`CURRENT_DATE - 18 months`). Setzt `accessories.migrated_to_units = TRUE`. Idempotent. Statistik-SELECT am Ende der Datei für visuelle Prüfung im SQL-Editor.
- **Rollback** (`supabase-accessory-units-rollback.sql`): Drop in der richtigen Reihenfolge (RPC → View → Spalte → Tabelle → Marker). ACHTUNG: Schadensabwicklungs-Historie geht verloren.
- **Phase 2A (Admin-CRUD, live):** Neue API `app/api/admin/accessory-units/route.ts` (GET/POST/PUT/DELETE, Permission `katalog`), Helper `lib/sync-accessory-qty.ts` (hält `accessories.available_qty = COUNT(units WHERE status IN ('available','rented'))` nach jedem Mutate), UI-Komponente `components/admin/AccessoryUnitsManager.tsx` (Tabelle + Inline-Edit + Anlegen/Löschen) — eingebaut im Edit-Panel von `/admin/zubehoer`. Das `Verfügbare Menge`-Feld ist read-only und zeigt automatisch die berechnete Anzahl. Beim Anlegen eines neuen Zubehörs ist `available_qty` initial 0; Exemplare werden nach dem Speichern in der Edit-Ansicht hinzugefügt (analog Kamera-Neu-Seite).
- **Phase 2B (Auto-Zuweisung + Release, live):** Neue Lib `lib/accessory-unit-assignment.ts` mit zwei Funktionen:
  - `assignAccessoryUnitsToBooking(bookingId, accessoryItems, rentalFrom, rentalTo)` ruft die RPC `assign_free_accessory_units` pro accessory_id+qty auf, gibt `{ assigned: Record<accessory_id, uuid[]>, missing: accessory_id[] }` zurück. Bei nicht ausreichend freien Units → der accessory_id landet in `missing`, Buchung läuft trotzdem durch (Fallback-Verhalten wie heute).
  - `releaseAccessoryUnitsFromBooking(bookingId, unitIds?)` setzt Units zurück auf `available` — aber nur jene, die nicht in einer **anderen** aktiven Buchung stecken (durch Folgebuchungen können Exemplare bereits weiterreserviert sein). `bookings.accessory_unit_ids` bleibt für Audit/Schadensabwicklung erhalten — nur `accessory_units.status` wird zurückgesetzt. Status `damaged`/`lost`/`maintenance` bleiben unangetastet (nur `rented` → `available`).
  - **6 Assignment-Hooks** (alle non-blocking): `confirm-cart` (2 Stellen — direkt nach Insert + idempotenter Re-Sync nach Webhook-Race), `confirm-booking`, `manual-booking`, `stripe-webhook` (2 Stellen — Single + Cart). Aufruf nach `assignUnitToBooking`.
  - **5 Release-Hooks** (alle non-blocking): `cancel-booking`, `cron/auto-cancel`, `cron/awaiting-payment-cancel`, `cron/verification-auto-cancel`, `admin/return-booking` (**nur** bei `condition !== 'beschaedigt'`, also `newStatus === 'completed'`). Bei `damaged` bleiben Units auf `rented` — der Admin muss im Phase-3-Schadensmodul einzeln entscheiden.
- **Phase 3A (Asset-Verknüpfung pro Exemplar, live):** Neue Spalte `assets.accessory_unit_id` UUID FK auf `accessory_units(id)` (Migration `supabase-assets-accessory-unit-id.sql`). API `/api/admin/assets` erweitert um GET-Filter `?accessory_unit_id=...` und POST-Feld `accessory_unit_id`. UI-Komponente `AccessoryUnitsManager` lädt Assets parallel zu Units (`?kind=rental_accessory&include_test=1`, dann clientseitiges Mapping über `accessory_unit_id`), zeigt neue Spalte „Anlage (Zeitwert)":
  - Wenn Asset vorhanden: Link auf `/admin/anlagen/[id]` mit `current_value` als Label (z.B. „39,99 €")
  - Wenn nicht: italics „+ erfassen" Button öffnet eine grün hinterlegte Inline-Form (Kaufpreis €, Kaufdatum vorbelegt aus `unit.purchased_at`, Nutzungsdauer Default 36 Mon.) → POST `/api/admin/assets` mit `kind='rental_accessory'`, `accessory_unit_id`, alle drei Werte. Restwert wird durch die API automatisch auf 30% des Kaufpreises gesetzt (Floor gegen 0-€-Wertverfall).
  - Edit-Modus zeigt den Asset-Wert read-only (italics) — Erfassen läuft nur über die Read-Mode-Aktion.
  - Defensiv: wenn die Migration noch nicht durch ist, lädt die Assets-Spalte stumm leer und der Rest der UI funktioniert weiter.
- **Phase 3B (Schadensmodul mit Stripe-Pre-Auth-Capture, live):** Pro physisch beschädigtes/verloren gegangenes Zubehör-Exemplar dokumentiert der Admin im neuen Modal-Workflow eine eigene `damage_reports`-Row mit Foto + Notiz + WBW. Am Ende werden alle Beträge summiert und in einem Stripe-Capture aus der Pre-Auth-Kaution einbehalten — der Rest wird automatisch freigegeben.
  - **Migration:** `supabase-damage-reports-accessory-unit.sql` — neue Spalte `damage_reports.accessory_unit_id` UUID FK auf `accessory_units(id)` + Index. NULL = generischer Buchungs-Schaden (Legacy/Kamera).
  - **API `/api/admin/booking/[id]/accessory-units-detail`** (GET): liefert pro `bookings.accessory_unit_ids` die Daten für das Modal (exemplar_code, accessory_name, status, current_value aus assets, replacement_value pauschal, suggested_wbw = Max(current_value, replacement_value, 0)) plus Buchungs-Kaution-Stand (deposit, deposit_intent_id, deposit_status).
  - **API `/api/admin/accessory-damage`** (POST, multipart): Body mit `bookingId`, `units_json` (Array `{accessory_unit_id, condition: 'damaged'|'lost', retained_amount, notes}`) und Fotos pro Unit als Form-Field `photos_<unitId>`. Server: 1-5 Fotos pro Unit mit Magic-Byte-Check in `damage-photos`-Bucket, eine `damage_reports`-Row pro Unit mit `accessory_unit_id`, `accessory_units.status` → `damaged`/`lost`, ein einziger Stripe-Capture mit Sum, Audit-Log `accessory_damage.confirm`. Bei Stripe-Fehler nach erfolgreichem DB-Schreiben → 200 mit `partial: true` (Admin holt Capture über `/admin/schaeden` nach).
  - **UI-Komponente `components/admin/AccessoryDamageModal.tsx`**: Pro Unit drei Buttons (OK/beschädigt/verloren). Bei nicht-OK erscheinen WBW-Input (vorbelegt mit `suggested_wbw`), Foto-Upload (Pflicht, max 5), Notiz-Textarea (Pflicht). Footer-Summary zeigt Pre-Auth-Stand, Einbehalt-Summe, Freigabe-Betrag — mit Warnung bei Übersteigung der Kaution oder fehlender Stripe-Pre-Auth.
  - **Integration `/admin/buchungen/[id]`**: Neuer Button „Zubehör-Schaden melden" (rosa) sichtbar wenn `booking.accessory_items?.length > 0`, neben dem alten „Schadensbericht erstellen"-Link auf `/admin/schaeden` (bleibt für generische Schäden bestehen).
  - **Stripe-Eigenheit beachten**: Eine `paymentIntents.capture(intent, {amount_to_capture})` finalisiert die Pre-Auth — ein zweiter Capture ist nicht möglich. Daher MUSS die Schadens-Erfassung in einem Modal-Submit alle betroffenen Units enthalten. Spätere Nach-Captures gehen nur über separate manuelle Charges.
- **Phase 2C (Verfügbarkeits-API, live):** `/api/accessory-availability/route.ts` belegt jetzt qty-aware mit drei Prio-Stufen pro überlappender Buchung:
  1. **`accessory_unit_ids`** (UUID[]) — Phase-2B+ Buchungen, exakte Auflösung pro Unit über ein vorab geladenes Unit→Accessory-Mapping (1 Bulk-Query)
  2. **`accessory_items`** (JSONB qty-aware) — Legacy-Buchungen mit Mengensupport, `qty` wird gezählt (statt vorher 1 pro accessory_id)
  3. **`accessories`** (TEXT[]) — uralte Buchungen, je 1 Stück
  - **Bug-Fix mitgenommen:** Vorher zählte `accessories[].length`, also konnte ein Akku mit qty=3 nur 1× das Total reduzieren — Mehrfach-Akku-Buchungen waren überbuchbar. Jetzt korrekt qty=3 abgezogen.
  - Response-Schema unverändert (`{ id, name, total_qty, booked_qty, available_qty_remaining, is_available, compatible }`) — alle 3 Konsumenten (`/admin/buchungen/neu`, `/kameras/[slug]/buchen`, `ProductAccessorySets`) funktionieren weiter.
  - **Total-Quelle bleibt `accessories.available_qty`** — wird durch `syncAccessoryQty` automatisch als `COUNT(units WHERE status IN ('available','rented'))` gehalten, schließt also `damaged|lost|maintenance|retired` schon aus.

### Zubehör-Bestandteile (Stand 2026-05-03)
Manche Zubehöre bestehen physisch aus mehreren Teilen (z.B. Funkmikrofon-Set: 2× Sender, 1× Empfänger, 2× Lavalier-Mikro, 1× USB-C-Kabel, Windschutz). Diese Teile werden nicht als eigene Inventar-Einträge geführt und tauchen beim Pack-Scan auch nicht als eigene Slots auf — sie hängen am Sammel-/Exemplar-QR des Hauptzubehörs. Beim Scannen erinnert das System aber sichtbar daran, dass weitere Teile mit ins Paket gehören.

- **DB-Spalte `accessories.included_parts TEXT[]`** (Migration `supabase-accessories-included-parts.sql`, idempotent, default `'{}'`). Speicherform: Klartext-Liste wie `['2x Sender', '1x Windschutz']`.
- **API:** `POST/PUT /api/admin/accessories[/[id]]` akzeptiert `included_parts` als String-Array. `sanitizeIncludedParts()` trimmt, droppt Leereinträge, cap auf 30 Zeilen × 120 Zeichen. Defensiver Fallback bei fehlender Migration (Insert-Retry ohne Spalte).
- **Admin-UI** (`/admin/zubehoer`): Komponente `IncludedPartsEditor` direkt unter Beschreibung in beiden Forms (Anlegen + Edit). Pro Zeile: Input + ↑-Reorder + ✕-Remove. Button „+ Bestandteil hinzufügen". Limits werden serverseitig erzwungen, Client zeigt 30er-Cap.
- **Booking-Detail-API** (`GET /api/admin/booking/[id]` + `GET /api/packlist/[bookingId]`): laden `included_parts` zusätzlich zur Name-Auflösung und reichen sie als optionales Feld auf jedem `resolved_items[]`-Eintrag durch — auch für Set-Sub-Items. Beide haben den Defensiv-Fallback (alte DB-Schemas ohne Migration werden unterstützt).
- **Pack-Workflow** (`/admin/versand/[id]/packen`): `<ItemList>` zeigt unter dem Item-Namen einen amber Hinweis-Block „Enthält N Teile" mit der Klartext-Liste. Greift in beiden Schritten (Packen + Kontrollieren) sowie in der continuous-Live-Liste unter dem Scanner. Set-Container werden weiterhin gefiltert (siehe oben), die Bestandteile hängen an den expandierten Sub-Items.
- **Scanner-Toast:** `applyScan()` liest `includedParts` vom getroffenen Slot und gibt sie über `ScanResult.includedParts` an den Aufrufer zurück. Sowohl `ScannerBar` als auch `ScannerLiveList` rendern einen Sub-Block „⚠ Enthält weitere Teile — bitte mitpacken: …". Toast-Lebensdauer wird bei vorhandenen Bestandteilen auf 6 s erhöht (sonst 3,5 s).
- **Packliste-PDF** (`lib/packlist-pdf.tsx`): `resolvedItems[].included_parts` wird unter dem Item-Namen als 8pt-grauer Text „Enthält: 2× Sender · 1× Windschutz" gerendert (`wrap={false}` damit Zeile zusammen bleibt).
- **Was nicht passiert:** Keine eigenen `accessory_units`, keine Verfügbarkeitsprüfung, keine eigenen Scan-Codes, keine Auswirkung auf den Lagerbestand. Bestandteile sind reine Zusatzanzeige.

#### Bild pro Bestandteil (Stand 2026-05-16)
Optionales kleines Referenzbild pro `included_parts`-Zeile, anklickbar → Lightbox (gross). `included_parts` bleibt unveraendert `TEXT[]` — alle bestehenden Konsumenten (Packliste-PDF, Pack-/Übergabe-Scanner, Booking-Detail) sind NICHT betroffen.
- **Migration `supabase/supabase-accessories-included-parts-images.sql`** (idempotent): neue Spalte `accessories.included_parts_images TEXT[] DEFAULT '{}'`. `included_parts_images[i]` = URL zu `included_parts[i]` (`''` = kein Bild).
- **Upload-Endpoint `/api/admin/accessory-part-images`** (POST/DELETE, `checkAdminAuth`): bewusst schlank — KEIN Wasserzeichen, KEIN `accessories.image_url`-Write, kein `processSetImage`. Magic-Byte-Check via `isAllowedImage`/`detectImageType`, Bucket `product-images`, Pfad `accessories/<id>/parts/<ts>-<rand>.<ext>`, max 8 MB. Path-Traversal-Whitelist auf `accessoryId`.
- **API:** `POST /api/admin/accessories` + `PUT /[id]` akzeptieren `included_parts_images`. Neuer Sanitizer `sanitizeIncludedPartsImages(input, partsCount)` (http(s)-URL oder `''`, auf parts-Laenge geklemmt → kein Index-Versatz). Eigener defensiver Retry-Block (Migration fehlt → Spalte droppen + Warnung), VOR dem `included_parts`-Block (spezifischer Regex zuerst).
- **Client `IncludedPartsEditor`** (`app/admin/zubehoer/page.tsx`): `onChange(parts, images)` haelt beide Arrays paarweise synchron. Helper `buildIncludedPartsPayload()` verwirft beim Submit Zeilen ohne Text **paarweise** (Bild wandert mit raus). Pro Zeile: 36px-Thumbnail (Klick → fixed Lightbox-Overlay) oder 📷-Upload-Button. Upload-Button nur im **Edit-Modus** (accessoryId vorhanden); im Neu-Form Platzhalter „Bild" + Hinweis „nach dem Speichern" (analog Hauptbild-Verhalten).
- **Was nicht passiert:** Bilder erscheinen NICHT im Packliste-PDF / im Scanner-Toast (Toast-Feedback bleibt textbasiert). Pack-/Übergabe-/Retouren-UI siehe nächster Punkt.

#### Bestandteil-Bilder im Scan-Workflow (Stand 2026-05-23)
Ergänzung zum Punkt oben: die Bestandteile-Box in der Übergabe (`/admin/buchungen/[id]/uebergabe`), im Pack-Workflow (`/admin/versand/[id]/packen`) und in der Retouren-Prüfung (`/admin/retouren/[id]/pruefen`) zeigt jetzt **pro Bestandteil ein klickbares Mini-Thumbnail** (40×40 px, im compact-Scanner-Live-Modus 32×32). Klick → Fullscreen-Lightbox mit Schließen-Button (rechts oben), Klick auf Backdrop oder ESC schließt ebenfalls. Bestandteile ohne hinterlegtes Bild zeigen einen dezenten gestrichelten „–"-Platzhalter, damit die Liste optisch ausgerichtet bleibt.
- **Server-Pfad:** `lib/booking-accessory-apply.ts:resolveAccessoryItems()` selektiert `included_parts_images` zusätzlich aus `accessories` (zwei-stufiger defensiver Fallback: fehlt nur die Bilder-Spalte → ohne Bilder retry; fehlt auch `included_parts/upgrade_group` → minimaler `id,name`-Select). Werden paarweise zum jeweiligen Index der `included_parts` mitgeführt (leerer String = kein Bild) und über `ResolvedItem.included_parts_images` an die Booking-Detail-API durchgereicht.
- **Client (`components/admin/scan-workflow.tsx`):** `ResolvedItem`/`PackItem`/`GroupedItem` um `includedPartsImages?: string[]` erweitert, `expandItems` + `groupItems` reichen sie unverändert durch. `ItemList` wurde umstrukturiert: die Bestandteile-Box liegt jetzt **außerhalb** des Toggle-Buttons (vorher button-in-button), damit ein Klick auf das Thumbnail die Lightbox öffnet **ohne** das Item abzuhaken. Lightbox-State (`useState<string|null>`) sitzt lokal in `ItemList`, neue Sub-Komponente `PartImageLightbox` rendert das Overlay (`fixed inset-0 z-[100]`) mit ESC-Listener + Safe-Area-Insets fürs iOS-Notch. Greift automatisch in `ScannerLiveList` (nutzt dieselbe `ItemList`).
- **Strikt additiv:** Verhalten ohne `included_parts_images` (Migration aus oder Bestandteil ohne Bild) ist 1:1 wie bisher — Liste der Bestandteile bleibt, nur ohne Thumbnails. Packliste-PDF, Scanner-Toast, Scanner-Match unverändert.

#### Zubehör-Umbenennung propagiert in die neue Welt (Stand 2026-05-16)
`PUT /api/admin/accessories/[id]` schrieb bei Namensänderung nur `accessories.name` — Inventar-Detail-Titel (`inventar_units.bezeichnung`) + Produkt-Dropdown (`produkte.name`, via `/api/admin/produkte`) blieben auf dem alten Namen hängen (Zwei-Welten-Drift). Jetzt: nach erfolgreichem Save (best-effort, non-blocking) wird via `lookupProdukteId(supabase,'accessories',id)` der verknüpfte `produkte`-Datensatz aufgelöst; **Referenz ist der aktuelle `produkte.name`** (nicht der vorige accessories-Name) → heilt auch **bereits gedrifteten Bestand** beim nächsten Speichern, nicht nur künftige Umbenennungen. `inventar_units.bezeichnung` wird nur dort umgeschrieben, wo sie noch dem alten `produkte.name` entspricht (manuell vergebene Unit-Bezeichnungen bleiben unberührt), Reihenfolge: erst Units (`eq('bezeichnung', oldName)`), dann `produkte.name`. Defensiv: keine `produkte`-Welt → `lookupProdukteId` liefert null → Skip, Save unberührt.

### Zubehör-Admin Layout (Stand 2026-05-07)
`/admin/zubehoer` ist jetzt eine Tabellen-Ansicht statt 2-Spalten-Karten-Grid. Zwei Tabs oben: „Buchbar für Kunden (N)" + „Intern (M)" mit grünem/amber Punkt. Aktiver Tab bestimmt den Tabellen-Inhalt. Pro Tab werden die Items nach Kategorie gruppiert (Group-Header-Zeile mit Kategorie + Anzahl). Spalten: Name | Kategorie | Preis | Kompatibilität | Aktionen. Kategorie- und Kompatibilitäts-Spalten sind responsive ausgeblendet (`md:`/`lg:table-cell`); auf Mobile rutschen Kategorie-Pill + Kompat-Tags unter den Namen. Container von `max-w-6xl` auf `max-w-7xl` aufgeweitet. **Update 2026-05-16:** Die redundante **Kategorie-Spalte wurde entfernt** (Kategorie steht bereits im Gruppen-Header) — an ihrer Stelle steht jetzt **„Kompatible Kameras"** (vorher eigene `lg:`-Spalte „Kompatibilität", jetzt `md:table-cell` an Kategorie-Position). Spalten neu: Bild | Name | Preis | Kompatible Kameras | Aktionen. Mobile-Block unter dem Namen zeigt nur noch Kompat-Tags (Kategorie-Pill raus). Alle `colSpan` von 6 → **5**. Edit-Modus expandiert eine zweite `<tr>` direkt unter der Item-Zeile (`<td colSpan={5}>`) mit dem **kompletten bisherigen Edit-Panel-Inhalt 1:1** — alle Felder, `IncludedPartsEditor`, `SpecFields`, `AccessoryUnitsManager`, Sammel-QR-Sektion, Bild-Upload, Buttons unverändert. Intern-Tab markiert die Name-Spalte mit einem dezenten amber Border-Left. Kategorie-Filter-Pills wirken zusätzlich. Reine Layout-Änderung, alle Handler/State/API-Calls/Form-Felder identisch.

### Sets-Admin Layout (Stand 2026-05-07)
`/admin/sets` analog zum Zubehör jetzt Tabelle statt Karten-Grid. Container `max-w-7xl`. Spalten: Set (Bild + Name + Brand-Pills + Custom-Badge) | Status (Verfügbar-Badge mit Auto-Berechnung) | Preis | Aktionen (Kopieren/Bearbeiten/Löschen). Gruppierung nach Kamera-Marken bleibt — wird zu Group-Header-Zeile in der Tabelle (`colSpan=4`). Edit-Panel expandiert als `<tr>` mit `<td colSpan=4>` darunter, alter Inhalt 1:1 (Grunddaten, Set-Bild-Upload, Preis, `AccessoryItemList` mit Drag-and-Drop, Passende-Kameras-Toggles, Speichern-Buttons). Status-Spalte ausgeblendet auf `<md` und stattdessen unter dem Namen gerendert. Reine Layout-Änderung — `handleSave`/`handleDelete`/`handleDuplicate`/`openEdit` und alle State-Maps identisch.

### Kameras-Admin Layout (Stand 2026-05-07)
`/admin/preise/kameras` analog zum Zubehör jetzt Tabelle. Container von `max-w-3xl` auf `max-w-7xl` aufgeweitet. Neue Gruppierung nach Marke (alphabetisch sortiert) — Group-Header-Zeile mit Marke + Anzahl. Spalten: Name (BrandBadge + Name als Link auf Edit-Seite) | Auslastung (30T mit Progress-Bar) | Tag 1 / Tag 30 Preise | Aktionen (Bearbeiten/Löschen). Auslastung ausgeblendet auf `<lg`, Preise auf `<md` — auf Mobile beides als kompakte Zeile unter dem Namen. Kein Inline-Edit (Edit war schon immer auf eigener Seite `[id]`). `BrandColorManager` bleibt darüber. Funktional unverändert — nur Layout + Marken-Gruppierung neu.

### Verfügbarkeit + Gantt-Kalender
- **Gantt-Kalender** (`/admin/verfuegbarkeit`): Alle 3 Tabs (Kameras, Zubehör, Sets) mit Gantt-Ansicht
  - **Durchgehend scrollbar:** 3 Monate zurück + 6 Monate voraus (kein Monatswechsel nötig)
  - Auto-Scroll zum heutigen Tag (zentriert im Fenster) beim Laden und bei "Heute"-Button
  - Monats-Header über KW-Zeilen, Monats-Trennlinien für Orientierung
  - Vergangene Buchungen bleiben sichtbar (blau), vergangene freie Tage dezent grau
  - Wochen heben sich farblich voneinander ab (abwechselnder Hintergrund)
  - Heutiger Tag: Gelbe Umrandung + gelbe Schrift im Header
  - Puffertage dynamisch aus `admin_settings.booking_buffer_days`, unterschiedlich für Versand/Abholung
  - Puffertage werden auch für nicht-zugeordnete Buchungen (ohne `unit_id`) angezeigt
  - **API:** `GET /api/admin/availability-gantt?from=YYYY-MM-DD&to=YYYY-MM-DD` (Zeitraum-basiert, max 24 Monate)
- **Kameras-Tab: EIN gemeinsamer Kalender für alle Kameras (Stand 2026-06-14):** Statt pro Kameramodell ein eigener aufklappbarer Bereich + eigene Tabelle ist der Kameras-Tab jetzt **eine einzige durchgehende Gantt-Tabelle** mit gemeinsamem Datums-Header + gemeinsamem horizontalem Scroll. Jede Zeile = ein physisches Exemplar (Seriennummer); Modelle werden über einen `<tbody>`-Gruppenkopf pro Produkt (Modellname + Kamera-Anzahl) optisch getrennt, bleiben aber im selben Kalender. Kameras ohne Seriennummern erscheinen als kompakter Hinweis-Block unter dem Kalender (Link auf den Kamera-Editor), nicht mehr als leere aufklappbare Karte. Der Aufklapp-/Zuklapp-State (`expandedProducts`/`toggleProduct`) ist entfernt; neue Memos `cameraProducts` (mit Units) + `emptyCameraProducts` (ohne). Reine Layout-Umstrukturierung in `app/admin/verfuegbarkeit/page.tsx` — `cameraAssignment`/`getCellInfo`/`getBookingSpan` + Backend unverändert. Damit erscheint eine Einzel-Kamera-Buchung weiterhin nur auf genau **einer** Zeile (siehe Greedy-Fix unten), jetzt aber im gemeinsamen Kalender direkt sichtbar.
  - Farbcodiert: Grün=frei, Blau=gebucht, **Lila=Zahlung offen (`awaiting_payment`)**, Gold=Hinversand, Orange=Rückversand, Rot=Wartung, Grau=ausgemustert
  - Hover-Tooltip: Buchungs-ID, Kundenname, Zeitraum, Lieferart
  - Klick auf gebuchte Zelle → öffnet `/admin/buchungen/[id]` in neuem Tab
  - **Unzugeordnete Buchungen belegen nur EINE Unit-Zeile (Fix Stand 2026-06-12):** Eine Buchung ohne `unit_id` (kein konkretes Exemplar reserviert) wurde vorher im `getCellInfo`-Fallback auf **alle** Seriennummer-Zeilen gemalt → eine Einzel-Buchung sah aus wie „beide Kameras belegt", obwohl der Kunden-Kalender korrekt „1 von 2 frei" zeigte. Jetzt: neuer `useMemo` `cameraAssignment` in `app/admin/verfuegbarkeit/page.tsx` verteilt unzugeordnete Buchungs-Overlays per **Greedy-Interval-Packing** (gepufferte Spanne via neuem Helper `getBookingSpan`, gleiche Idee wie `findFreeUnit`) auf konkrete freie Unit-Zeilen — jeder Eintrag belegt genau **eine** Zeile. `getCellInfo` liest nur noch `cameraAssignment.byUnit.get(unit.id)`; der All-Zeilen-Fallback greift ausschließlich für echte Überbuchungen (`leftovers`, keine freie Zeile gefunden). Reine Frontend-Anzeige — kein Backend-/DB-Change. Backend (`availability-gantt`-Route) splittet Multi-Kamera-Buchungen weiterhin in einen Overlay-Eintrag pro Kamera; der Kunden-Kalender zählt unverändert.
  - **Gemischte Multi-Kamera-Buchungen aufs richtige Modell (Fix Stand 2026-06-14):** Eine Buchung mit mehreren **verschiedenen** Modellen (z.B. „OSMO Action 5 Pro , DJI Osmo Nano 128 GB") wurde **komplett auf die OSMO-Zeilen** gemalt — die Nano blieb leer. Ursache: ist `bookings.cameras` NULL (Multi-Kamera-Migration `supabase-bookings-cameras.sql` noch nicht durch — siehe „Noch offen"), faellt `resolveBookingCameras` auf den `product_name`-Komma-Split zurueck und gibt **allen** Kameras die EINE Legacy-`product_id` der Buchung. Fix per **Namens-Zuordnung** (kein Migrations-/Backfill-Bedarf): die `availability-gantt`-Route mappt jede Kamera per Modellname (`pidByName`, case-insensitive normalisiert) aufs richtige Produkt, Fallback auf die Resolver-/Buchungs-`product_id`. Gleichmodell-Mehrkamera (2× OSMO) + Einzelbuchungen unveraendert. **Kunden-Live-Kalender** (`/api/availability/[productId]`) hat denselben Fix: neue Query (c) laedt gemischte Legacy-Buchungen per `product_name`-ilike (sonst wird die Nano-Buchung fuer den Nano-Kalender nie geladen → ueberbuchbar), und die Zaehlung nutzt `cameraBelongsToThisProduct` (Name vor `product_id`). **Hinweis:** Packliste/WBW/Schaden lesen Mischmodelle erst nach der Migration korrekt — die beiden Kalender-Fixes sind Laufzeit-Korrekturen nur fuer die Anzeige/Verfuegbarkeit.
- **Zubehör-Tab: Überbuchung sichtbar + Klick-Detailfenster (Stand 2026-08-24):**
  Gegenstück zur Set-Deckung (siehe oben) — der Zubehör-Tab hatte zwei Lücken:
  (a) `getAccCellInfo` setzte bei `free <= 0` pauschal `type='booked'` (blau), eine
  **echte Überbuchung** (3 belegt bei 2 vorhanden = jemand kann nicht beliefert werden)
  sah damit exakt aus wie „exakt ausgebucht"; (b) es gab keinen Weg von der Zelle zur
  Buchung (Hover zeigte nur Namen, ohne Menge/Zeitraum/Link).
  - **Farben jetzt wie im Sets-Tab:** grün = alle frei · amber `#a16207` = teilweise
    belegt (unverändert) · **rot `#7f1d1d` = nichts mehr frei** (vorher blau) ·
    **roter Rahmen `#ef4444` + ⚠ = echte Überbuchung** (`count > total`). **Blau
    entfällt im Zubehör-Tab damit ganz.** Der Heute-Ring wird mit dem Überbuchungs-Ring
    kombiniert (beide `boxShadow` komma-getrennt), nicht überschrieben.
  - `getAccCellInfo` liefert zusätzlich `free` (**bewusst nicht auf 0 geklemmt** — der
    negative Wert IST die Information) und `overbooked`; `type` wurde von `'booked'` auf
    **`'soldout'`** umbenannt (die Funktion wird nur vom Zubehör-Tab genutzt; die
    `'booked'`-Werte in `getCellInfo`/`DayCellType` gehören zum **Kameras**-Tab und
    sind unberührt). Zähl-/Pufferlogik unverändert (qty-aware, `getSimpleBookingSpan`).
  - **Hover** bricht nicht mehr bei `count === 0` ab (freie Zellen zeigten vorher nichts):
    Überbucht / Ausgebucht / „X von Y belegt" / „Alle N frei", plus Pending-Zeile und
    „Klicken für Details". Sonderfall `total === 0` → „Kein Bestand hinterlegt" (sonst
    stünde dort das irreführende „Ausgebucht — 0 von 0 frei").
  - **Klick öffnet ein Detail-Fenster** (`components/admin/ui/Modal.tsx`) mit drei
    Blöcken: **Bestandsübersicht** (rot bei Überbuchung/ausgebucht, grau bei Bestand 0,
    sonst grün „X von Y frei" + Kategorie + kompatible Kameras) · **Belegt durch**
    (jede Buchung mit Kunde als Link auf `/admin/buchungen/[id]`, Menge `N×`,
    Mietzeitraum, Versand/Abholung, ⏳ bei `awaiting_payment`) · **Teil dieser Sets**
    (neues `setsByAccessory`-Memo = Umkehrung von `sets[].accessory_items`, Mengen pro
    `accessory_id` aufsummiert wie in `getSetCellInfo`/`addAcc`).
  - **Beide Tabs zählen garantiert gleich:** Zubehör-Tab filtert pro Zelle über
    `acc.bookings`, Sets-Tab liest die vorberechnete `accUsageByDay`-Map — beide über
    denselben `getSimpleBookingSpan`-Helper und dieselbe `qty ?? 1`-Summe. Ein
    Überbuchungs-Alarm im Sets-Tab hat also immer sein Gegenstück im Zubehör-Tab
    (über 8560 Tage/40 Szenarien gegengeprüft). **Bewusst KEIN** Umbau von
    `getAccCellInfo` auf `accUsageByDay` — zwei parallele Zählwege auf einer Quelle
    könnten divergieren, und der Tab lief seit jeher mit der Pro-Zelle-Filterung.

- **Zubehör-Tab: EIN gemeinsamer Kalender (Stand 2026-06-14):** Eine einzige durchgehende Tabelle statt Karte+Tabelle pro Zubehör — eine Zeile pro Zubehörteil, gemeinsamer Monats-/KW-/Tages-Header + ein Scrollbalken. Metadaten (Bestand, Kategorie, kompatible Kameras) in der linken Sticky-Spalte. Belegungs-Logik unverändert.
  - Zeigt Belegung als "X/Y" (z.B. "3/10" belegt von gesamt)
  - Grün=alle frei, Gold=teilweise belegt, Blau=ausgebucht
  - Set-Buchungen werden auf Einzelzubehör aufgelöst (über `sets.accessory_items`)
- **Sets-Tab: Zubehör-Deckung sichtbar — rot bei fehlenden Bestandteilen (Stand 2026-08-24):**
  Eine Set-Zeile war bisher blind für ihre Bestandteile: sie zeigte nur „gebucht ja/nein".
  Ein grünes Set konnte in Wahrheit unbaubar sein, weil z.B. die Speicherkarte durch
  andere Buchungen weg war — der Admin merkte es erst beim Packen. Jetzt rechnet der
  Sets-Tab pro Tag durch, ob **alle** Bestandteile in ausreichender Menge frei sind
  (dieselbe Idee wie das Basis-Set-Gate im Kunden-Wizard, nur im Kalender).
  - **Farben:** grün = Set komplett baubar (Zahl in der Zelle = **wie viele komplette
    Sets** aus dem freien Bestand noch baubar sind) · **rot (`#7f1d1d`)** = mindestens ein
    Bestandteil reicht nicht, kein komplettes Set mehr verfügbar (Zelle zeigt `0`) ·
    blau = Set selbst gebucht (unverändert, Zahl = Anzahl Set-Buchungen).
  - **Roter Rahmen auf blauen Zellen = ECHTE ÜBERBUCHUNG** (`used > total` bei einem
    Bestandteil), **nicht** „kein weiteres Set frei". Bewusst so: bei Bestand 1 wäre
    „kein weiteres Set frei" an jedem gebuchten Tag der Normalfall → der Rahmen wäre
    Dauer-Rauschen statt Alarm. Der Heute-Ring bleibt daneben erhalten (beide
    `boxShadow`-Ringe werden kombiniert, nicht überschrieben).
  - **Hover** zeigt die fehlenden bzw. überbuchten Teile mit `benötigt / frei`;
    **Klick auf eine Zelle** öffnet ein Detail-Fenster (`components/admin/ui/Modal.tsx`)
    mit **allen** Bestandteilen: grün ✓ mit `N× benötigt · X von Y frei`, rot ✕ bei
    fehlenden Teilen inkl. der belegenden Buchungen (verlinkt auf `/admin/buchungen/[id]`).
  - **Datenbasis:** `ganttData.accessories[].bookings[]` ist bereits **qty-aware und
    set-aufgelöst** (Route-Helper `addAcc`) — also die korrekte Grundlage. Neu
    vorberechnet wird `accUsageByDay` (Map `accessoryId → dateStr → belegt`), sonst wäre
    die Zelle O(Sets × Tage × Teile × Buchungen). Die belegenden Buchungen werden nur
    fürs Modal aufgelöst (`getSetCellInfo(set, date, withBookings)`).
  - **⚠️ `available`-Filter ist von der Route ins Frontend gewandert:**
    `GET /api/admin/availability-gantt` lädt `accessories` **ohne**
    `.eq('available', true)` (Set-Bestandteile sind oft set-intern/nicht einzeln
    buchbar und hätten sonst gefehlt → Fehlalarm „fehlt", gleicher Typ wie der
    Set-Teil-Fix 2026-05-25) und liefert stattdessen ein `available`-Flag pro Zubehör.
    Der **Zubehör-Tab** filtert es über `bookableAccessories` wieder heraus und zeigt
    unverändert nur buchbares Zubehör (auch Kategorie-Chips + Leer-Zustand hängen daran).
  - **Nicht auflösbare Bestandteile** (gelöscht / Datenlücke) gelten als **„unbekannt"**,
    NICHT als fehlend — kein Fehlalarm; im Modal grau mit Hinweis, aus `buildable`
    ausgenommen. Mehrfach-Einträge derselben `accessory_id` werden aufsummiert (wie
    `addAcc`), sonst wäre der Bedarf zu optimistisch. Upgrade-Gruppen (64 GB vs. 512 GB)
    sind bewusst NICHT berücksichtigt — der Kalender zeigt die Grund-Zusammensetzung.
  - **DST-Off-by-one mitgefixt:** die Puffer-Spanne einer Zubehör-/Set-Buchung lag in
    drei Kopien inline im Code und rechnete mit `setDate()` (lokale Zeit) auf einem
    UTC-Mitternacht-Datum. Lief die Spanne über eine Sommer-/Winterzeit-Umstellung, kippte
    das Ergebnis um einen Tag (`rental_from` 26.10. − 2 Puffertage ergab den **23.10.**
    statt den 24.10. → ein Tag zu viel als belegt markiert). Jetzt EIN Modul-Helper
    `getSimpleBookingSpan()` mit `setUTCDate` — zeitzonenunabhängig, genutzt von
    `getAccCellInfo`, `accUsageByDay` und der Set-Zelle. ⚠️ Die **Kamera**-Variante
    `getBookingSpan()` (Kameras-Tab, mit Override-Feldern) hat denselben Off-by-one noch
    — bewusst nicht mitgeändert (anderer Tab, eigenes Risiko), offener Folge-Change.

- **Sets-Tab: EIN gemeinsamer Kalender (Stand 2026-06-14):** Analog zum Zubehör-Tab — eine einzige Tabelle, eine Zeile pro Set, gemeinsamer Datums-Header + ein Scrollbalken. Badge + Kamera-Pills in der linken Sticky-Spalte.
  - **Nach Kamera gruppiert (Stand 2026-06-14):** Sets werden wie der Kameras-Tab über `<tbody>`-Gruppenköpfe pro Kamera gruppiert (`groupedSets`-Memo aus `s.product_names`, Gruppen-Reihenfolge folgt `shopProducts`). Ein Set mit mehreren Kameras erscheint in jeder passenden Gruppe; Sets ohne Kamera-Zuordnung kommen ans Ende („Ohne Kamera-Zuordnung"). Pro (Gruppe, Set) eigener Pill-Aufklapp-State (Key `${group.label}-${s.id}`). Reine Anzeige-Gruppierung.
  - Grün=frei, Blau=gebucht (mit Anzahl)
  - **Kamera-Zugehörigkeit im Header (Stand 2026-05-25):** Pro Set werden
    rechts neben dem Set-Namen die zugeordneten Kameras als cyan Pills
    (`sets.product_ids` aufgelöst zu `products.name`) angezeigt — wichtig,
    wenn mehrere Sets denselben Namen tragen (z.B. drei „Basic Set" für
    GoPro / DJI / Insta360). Ohne Kamera-Zuordnung erscheint stattdessen
    ein graues „Keine Kamera zugeordnet". `availability-gantt`-API gibt
    `product_ids` + `product_names` pro Set zurück (Lookup-Map aus
    `getProducts()`, kein zusätzlicher Client-Fetch).
- **`awaiting_payment` im Gantt (Stand 2026-05-20):** Buchungen mit Status „Warte auf Zahlung" (Stripe-Payment-Link offen, noch nicht bezahlt) tauchten vorher NICHT im Live-Kalender auf — der Slot sah fälschlich „frei" aus, obwohl der `awaiting-payment-cancel`-Cron erst nach Deadline storniert und parallele Doppelbuchung möglich war. `app/api/admin/availability-gantt/route.ts` nimmt `'awaiting_payment'` jetzt in den Status-Filter mit auf; UI rendert diese Buchungen **lila** (`#7c3aed`, passt zum Status-Badge in `/admin/buchungen`) statt blau, inkl. lila Puffer-Varianten für Hin-/Rückversand (`#6d28d9` / `#5b21b6`). Tooltip zeigt „⏳ Zahlung ausstehend"-Hinweis, Cell-Content prefixt mit ⏳. Im Zubehör-/Set-Tab zählen Pending-Buchungen wie bisher zur Belegung (sie blockieren den Bestand korrekt); Tooltip listet sie zusätzlich mit ⏳-Prefix + Zeile „N davon Zahlung ausstehend". Sobald `stripe-webhook` den Status auf `confirmed` flippt, wird die Buchung beim nächsten Gantt-Reload normal blau angezeigt — keine Migration nötig.
- **Kamera-Filter für Sets-/Zubehör-Tab (Stand 2026-05-25):** Über den Tabs
  steht — sichtbar nur im Sets- und Zubehör-Tab — ein „Filter nach Kamera"-
  Dropdown mit allen Shop-Kameras (gespeist aus `useProducts()`). Default
  „Alle Kameras". Bei aktiver Auswahl:
  - **Sets** werden über `sets.product_ids` gefiltert — nur Sets, deren
    `product_ids` die gewählte Kamera enthalten. Sets ohne Kamera-Zuordnung
    fliegen raus (sie helfen keiner spezifischen Kamera).
  - **Zubehör** wird über `accessories.compatible_product_ids` gefiltert.
    **Leeres/fehlendes `compatible_product_ids` = mit allen Kameras
    kompatibel → wird NIE weggefiltert** (gleiche Semantik wie im
    Buchungsflow). Sonst muss die gewählte Kamera im Array stehen.
  - Tab-Counter zeigen bei aktivem Filter die gefilterte Anzahl
    („Zubehör (8)" statt „Zubehör (32)"). Leerer gefilterter Stand zeigt
    einen freundlichen Hinweis statt der Liste.
- **Kompatible-Kameras-Pills im Zubehör-Header (Stand 2026-05-25):**
  Analog zu Sets zeigt jede Zubehör-Zeile rechts neben Name/Bestand/
  Kategorie cyan Pills mit den kompatiblen Kameras
  (`accessories.compatible_product_ids` aufgelöst zu `products.name`).
  Zubehör ohne explizite Kompatibilität bekommt eine grüne Pill
  „Alle Kameras". `availability-gantt`-API liefert dafür
  `compatible_product_ids` + `compatible_product_names` pro Zubehör
  (Lookup über die existierende `productNameById`-Map, kein zusätzlicher
  Client-Fetch).
- **Filter-Leiste pro Tab (Stand 2026-06-14):** Jeder Tab (Kameras/Sets/Zubehör) hat über dem Kalender eine Filter-Leiste mit (a) **Freitext-Suche** (Kameras: Modellname ODER Seriennummer/Label der Einheit; Sets/Zubehör: Name) und (b) **Multi-Select-Chips** (mehrere gleichzeitig wählbar, leer = alle): Kameras nach **Modell** (`product.id`), Zubehör nach **Kategorie** (`accessories.category`), Sets nach **Badge** (`sets.badge`). Der bestehende Kamera-Kompatibilitäts-Dropdown bleibt zusätzlich im Sets-/Zubehör-Tab. State: `search` (geteilt, pro aktivem Tab angewendet) + drei separate Sets `camModelFilter`/`accCategoryFilter`/`setBadgeFilter`. Gefiltert über die Memos `visibleCameraGroups` (Modell-Multiselect + Freitext, gibt pro Modell die passenden Einheiten zurück — `getCellInfo`/`cameraAssignment` rechnen weiter über ALLE Einheiten, nur die Anzeige wird gefiltert), `visibleAccessories`, `visibleSets`. Tab-Counter zeigen die gefilterte Anzahl, leerer Stand zeigt „Keine Treffer für die aktiven Filter", „✕ Filter zurücksetzen" leert Suche + Chips + Kamera-Dropdown. Reine Frontend-Anzeige, kein API-Change.
- **API (alt):** `GET /api/admin/availability-gantt?month=YYYY-MM` → rückwärtskompatibel, liefert products[], accessories[], sets[]
- **Availability-API** (`/api/availability/[productId]`): Nutzt weiterhin `product.stock` für Shop-seitige Verfügbarkeitsprüfung

### Auftragskalender (`/admin/auftragskalender`, Stand 2026-05-22)
Planungs-/Auftragskalender — zeigt **alle Aufträge** mit Mietzeitraum + Versand/Abholung, damit der Admin sieht „wann muss ich was machen". Ergänzt den bestehenden Verfügbarkeits-Gantt (`/admin/verfuegbarkeit`, fokussiert auf frei-vs-belegt) — der Auftragskalender ist auftrags- statt unit-zentriert. Neuer Sidebar-Eintrag unter „Tagesgeschäft" direkt nach „Kalender". **Dunkelblaues Admin-Theme** — Flächen/Ränder werden per Inline-Style (`#1e293b`/`#0f172a`/`#334155`) gesetzt, NICHT über `bg-white`/`bg-red-50`-Klassen, damit die globalen `.admin-dark`-Overrides in `globals.css` (die solche Klassen per `!important` umfärben) nicht reinfunken.
- **API:** `GET /api/admin/auftragskalender?from=YYYY-MM-DD&to=YYYY-MM-DD` (Permission `tagesgeschaeft`). Lädt Buchungen im Zeitraum (Status `awaiting_payment|confirmed|shipped|picked_up|returned|completed`, `cancelled` raus), berechnet pro Buchung zwei Aktions-Tage anhand `admin_settings.booking_buffer_days`:
  - `ship_date` — Versand-/Übergabe-Tag: bei `delivery_mode='versand'` = `rental_from − versand_before`, bei `abholung` = `rental_from − abholung_before` (z.B. Kunde holt 1 Tag vor Mietbeginn ab). Default-Puffer ohne Setting: versand 3/3, abholung 1/1.
  - `return_date` — Rückgabe-erwartet-Tag: `versand` = `rental_to + versand_after`, `abholung` = `rental_to + abholung_after`.
  Bereich wird um `maxBuffer` erweitert, damit Rand-Aktionen mitgeladen werden.
- **Sonn-/Feiertage:** Sonntage + gesetzliche Feiertage (Berlin) werden rot getönt markiert, Feiertagsname wird angezeigt. Nutzt `getGermanHolidayMap(year)` in `lib/german-holidays.ts` (neu ergänzt, liefert `Map<"YYYY-MM-DD", Name>`).
- **Notizen:** Eigene Kalender-Notizen pro Tag. Tabelle `calendar_notes` (Migration `supabase/supabase-calendar-notes.sql`, idempotent: id/note_date/text/created_at/updated_at, RLS service-role-only). API `GET/POST/PATCH/DELETE /api/admin/calendar-notes` (Permission `tagesgeschaeft`, defensiv bei fehlender Migration → leere Liste / 503). Klick auf einen Tag (Monatsansicht) bzw. „+ Notiz" (Agenda) öffnet ein Modal zum Anlegen/Bearbeiten/Löschen. Tage mit Notiz zeigen ein `📝N`-Badge; Notiztext erscheint voll in der To-do-Liste.
- **Seite:** Client-Component mit zwei umschaltbaren Ansichten (Präferenz in `localStorage.admin_auftragskalender_view`):
  - **Monat** — 6-Wochen-Raster (Montag-basiert), Statusfarbe (awaiting_payment lila / confirmed cyan / shipped amber / picked_up orange / returned grau / completed grün). Pro Buchung **ein zusammenhängender Balken** aus drei bündig anschließenden Stücken: Versand/Übergabe-Stück (`ship_date..rental_from`), Mietzeitraum-Stück (`rental_from..rental_to`, Statusfarbe) und Rückversand/Rückgabe-Stück (`rental_to..return_date`). Lane-Packing pro Buchung über die Gesamtspanne `ship_date..return_date` (eine Lane pro Buchung). Die Versand-/Rückgabe-Stücke sind **schraffiert** (`repeating-linear-gradient` via `stripedBg()`) und nach **Lieferart** gefärbt: Versand (Hin- + Rückversand) = amber `ACTION_COLORS.versand`, Abholung (Übergabe + Rückgabe) = indigo `ACTION_COLORS.abholung`. Die drei Stücke schließen bündig an (Innenkanten ohne Versatz, nur Außenkanten 3px eingerückt + abgerundet) → optisch ein Balken; die Aktions-Stücke haben `zIndex` 2 über dem Mietstück (1), damit sie bei Abholung — wo `ship_date == rental_from` — als Kappe über dem ersten/letzten Tag liegen. Pro Tag nur noch das `📝 N`-Notiz-Badge (die alten 📤/📥-Tages-Badges sind durch die Balken ersetzt). Balken-Klick → `/admin/buchungen/[id]`, Tag-Klick → Notiz-Modal.
  - **To-do-Liste** (Agenda) — pro Tag mit Aktionen ODER Notiz je eine Karte, Gruppen „📝 Notizen" + „📤 Raus/Übergabe" + „📥 Rückgabe erwartet", heute hervorgehoben, vergangene Tage gedimmt.
- Test-Buchungen werden mit `[TEST]`-Präfix + pink-dashed Rahmen angezeigt, per Checkbox aus-/einblendbar. Monatsnavigation (Zurück/Heute/Weiter) + Kennzahlen (Aufträge / Versand / Rückgaben im Monat).
- **Auto-Scroll zum heutigen Tag (Stand 2026-05-22):** Nach dem Laden scrollt die Seite automatisch zum heutigen Tag, sofern der aktuelle Monat angezeigt wird. Das Heute-Element trägt `id="ak-today"` (Agenda: die Heute-Karte; Monat: die Woche mit heute) → `scrollIntoView({block:'center'})`. Agenda-Fallback: hat heute keine Aufgaben/Notiz (also keine Karte), wird zur ersten Karte ab heute gescrollt (`data-ak-day`-Attribut). Greift erneut bei jedem Lade-/Ansichts-/Monatswechsel zurück auf den aktuellen Monat.
- **Go-Live TODO:** Migration `supabase/supabase-calendar-notes.sql` ausführen — ohne sie funktioniert der Kalender weiter (Buchungen + Feiertage), nur die Notiz-Funktion ist inaktiv (Anlegen liefert 503).

### Top 5 Produkte zählt jede Kamera einzeln (Stand 2026-06-19)
Das „Top 5 Produkte"-Widget im Buchhaltungs-Dashboard (`/admin/buchhaltung`,
`DashboardTab`) und die „Top-Produkte" im Wochenbericht zählten Multi-Kamera-
Buchungen als EINEN Sammelposten: `bookings.product_name` ist bei mehreren
Kameras ein Komma-String (z.B. „OSMO Action 5 Pro , DJI Osmo Nano 128 GB" oder
zweimal dasselbe Modell „OSMO Action 5 Pro , OSMO Action 5 Pro") und wurde 1:1
als Produktname verbucht. Fix: beide Stellen splitten jede Buchung jetzt über
`resolveBookingCameras` (`lib/booking-cameras.ts`) in einzelne Kameras —
**jede Kamera zählt einzeln** (auch zwei gleiche → +2 für dasselbe Modell).
Der Umsatz wird **nicht gleichmäßig**, sondern **gemäß dem tatsächlich
gebuchten Mietpreis pro Kamera** verteilt: pro Kamera wird der Katalog-Mietpreis
(`getPriceForDays(product, days)` je Modell × Mietdauer) berechnet und
`price_total` proportional zu diesem Anteil zugeordnet (das teurere Modell
bekommt mehr; Zubehör/Versand/Haftung anteilig mit). Modell-Match per
`product_id` bzw. case-insensitivem Namens-Match gegen `getProducts()`.
Mietdauer = `booking.days` (sonst aus `rental_from`/`rental_to`). Ohne
Katalog-Match (Preis unbekannt) Fallback auf gleichmäßige Verteilung.
- `app/api/admin/buchhaltung/dashboard/route.ts`: lädt `bookings.cameras`
  defensiv mit (Multi-Kamera-Migration evtl. noch offen → Select-Retry ohne
  `cameras`, dann greift der `product_name`-Komma-Split-Fallback des Resolvers)
  + `days, rental_from, rental_to`. `cameras.length===0` (z.B. Verkauf ohne
  `product_name`) bleibt Sammelposten, damit kein Umsatz verschwindet.
- `lib/weekly-report.ts`: gleiche Gewichtungs-Logik im `productMap`-Aggregat
  (Select um `days, rental_from, rental_to` erweitert; `cameras` nicht geladen
  → reiner Komma-Split, identisch zum Legacy-Fallback).
- Reine Anzeige-/Aggregations-Änderung — kein Schema, keine Migration. Greift
  beim nächsten Dashboard-Reload bzw. Wochenbericht.

### Umsatz in EÜR/DATEV/USt = tatsächlich gezahlter Betrag (Stand 2026-08-29)
**Kernregel: Massgeblich für JEDEN Finanz-Report ist `bookings.price_total`
(= was Stripe/der Kunde tatsächlich gezahlt hat), NICHT die Summe der
Einzelposten.**

Vorher rekonstruierten EÜR (`lib/buchhaltung/euer-data.ts`), DATEV
(`app/api/admin/datev-export/*`) und der Monatsabschluss den Umsatz aus
`price_rental + price_accessories + price_haftung + shipping_price` minus den
Rabatt-Spalten. Das geht nur auf, solange JEDER Nachlass in einem Rabatt-Feld
steht. Zwei Schreibpfade senkten `price_total` aber ohne die Differenz
abzulegen → die EÜR buchte mehr Einnahme als geflossen ist. Die Rechnung selbst
weist die Lücke seit jeher als **„Set-Bundle / Anpassung"** aus
(`lib/invoice-pdf.tsx:425`) — die Reports ignorierten sie. Belegt an zwei
Live-Buchungen: C2R-2635-008 (EÜR 119,00 € vs. gezahlt 78,64 €) und
C2R-2631-005 (EÜR 32,90 € vs. gezahlt 24,67 €).

- **Neu `lib/buchhaltung/booking-revenue.ts`** → `computeBookingRevenue(row, opts)`
  ist die EINE Wahrheitsquelle. Ablauf pro Buchung: (1) Rabatt-Felder anteilig
  auf Miete + Zubehör (Haftung/Versand bleiben brutto — sie werden typisch nicht
  rabattiert), (2) **Normierung auf `price_total`** — die verbleibende Differenz
  wird im Wasserfall Miete → Zubehör → Haftung → Versand abgezogen (bzw. als
  Aufpreis auf die Miete gelegt), (3) `refund_amount` im selben Wasserfall.
  Liefert `net`/`gross`/`discountCut`/`refundCut` je Kategorie → die EÜR-Zeilen
  bleiben erhalten, die Summe entspricht aber immer dem Zahlungseingang.
  Pure Funktion, 23 Unit-Tests (`lib/buchhaltung/__tests__/booking-revenue.test.ts`).
- **Genutzt von:** `euer-data.ts`, `datev-export` (+ `preview-rows`),
  Buchhaltungs-Cockpit (`buchhaltung/dashboard`). `ust-vorbereitung` und
  `period-close` rufen jetzt direkt `computeEuerData()` → **alle fünf
  Finanz-Zahlen für denselben Zeitraum sind identisch** (vorher vier
  verschiedene).
- **Zufluss-Prinzip (§ 11 EStG):** unbezahlte Belege erzeugen keinen Umsatz —
  neben `awaiting_payment`/`pending_verification` jetzt auch offene
  Überweisungen (`MANUAL-UNPAID-…`). ⚠️ Massgeblich ist die **`invoices`-Zeile**
  (`payment_status`), nicht der `payment_intent_id`-Prefix: „Als bezahlt
  markieren" ändert die Buchung NICHT, ein bar bezahlter Manuell-Beleg trägt
  weiterhin `MANUAL-UNPAID-…`. Alle Konsumenten laden dafür eine
  `booking_id → bezahlt?`-Map (`buildInvoicePaidMap`). Der Zeitraum bleibt
  `created_at` (nicht `paid_at`) — eine später bezahlte Buchung erscheint in der
  EÜR ihres Buchungsmonats.
- **Storno-Einbehalt ist Umsatz:** stornierte Buchungen waren komplett
  ausgeblendet — auch die einbehaltene Stornogebühr (bei < 3 Tagen 90 % des
  Mietpreises). Jetzt eigene EÜR-Kategorie **„Storno-Einbehalt"**
  (`income.cancellationFees` + Items), DATEV bucht sie als `S` auf dem
  Erlöskonto (statt wie bisher die ganze Buchung als `H` gegenzubuchen).
  ⚠️ Gezählt wird **nur ein dokumentierter Storno** (`refund_note` bzw.
  `refund_amount` gesetzt): der Storno-Endpoint schreibt die Doku jetzt IMMER,
  auch bei 0 € Erstattung. Alt-Stornos ohne Doku bleiben bewusst draußen —
  lieber zu wenig als eine erfundene Einnahme. Ohne die Migration
  `supabase-bookings-refund.sql` greift der Einbehalt gar nicht.
- **Ursachen mitgefixt (sonst entstehen neue Lücken):**
  1. `confirm-cart:825` + `stripe-webhook:869` — `scale = bodyDiscountSum > 0 ? … : 0`
     verwarf den gesamten Nachlass, wenn das Frontend keinen Rabatt meldete,
     Stripe aber weniger als den Listenpreis abbuchte. Der unerklärte Rest landet
     jetzt im generischen `discount_amount`. **Zusätzlich** war in `confirm-cart`
     der Gruppenanteil doppelt angewendet (`ratio × scale`) → bei
     Mehr-Zeitraum-Warenkörben wurden die Rabatte halbiert; `ratio` ist entfernt.
  2. `booking/[id]` `booking_edit` — „Gesamtpreis manuell überschreiben"
     (`new_price_total`) setzte `price_total`, ohne die Differenz abzulegen. Sie
     wandert jetzt in `discount_amount` (Vorschau zeigt sie mit).
- **Diagnose:** `supabase/diagnose-buchungen-preisdifferenz.sql` (rein lesend)
  listet die Buchungen mit inkonsistenten Feldern. **Keine Datenreparatur nötig**
  — die Reports normieren selbst.

### Offene Nachzahlung mindert den Umsatz + wird sichtbar (Stand 2026-09-02)
**Symptom:** Buchung C2R-2635-006 wurde über „Bestellung bearbeiten" von 25,52 €
auf 33,42 € erhöht, der Kunde bekam einen Stripe-Zahlungslink über 7,90 €. In der
Rechnungsliste stand die Buchung danach mit **33,42 € als „Bezahlt"** — obwohl nur
25,52 € geflossen sind.

**Ursache:** `booking_edit` erhöht `bookings.price_total` sofort und zieht über
`syncInvoiceAmountForBooking` den Rechnungsbetrag nach — **den Zahlstatus aber
bewusst nicht** (die Originalzahlung war ja echt). `computeBookingRevenue` normiert
den Umsatz auf `price_total` und fragt „bezahlt?" nur an der `invoices`-Zeile →
EÜR, DATEV, USt-Vorbereitung, Monatsabschluss und das Buchhaltungs-Cockpit zählten
die vollen 33,42 € als Einnahme. Verstoß gegen das Zufluss-Prinzip (§ 11 EStG);
zahlt der Kunde nie, bleibt die Zahl dauerhaft zu hoch.

**Fix — drei Teile, keine Migration** (die `adjustment_*`-Spalten existieren seit
`supabase-bookings-edit-adjustment.sql`):
- **`lib/buchhaltung/booking-revenue.ts`:** neuer Export
  `pendingAdjustmentAmount(row)` — eine **offene** Nachzahlung
  (`adjustment_status` `pending_payment` | `payment_link_failed`, Betrag > 0) wird
  wie eine Erstattung per Wasserfall (Miete → Zubehör → Haftung → Versand) vom
  realisierten Umsatz abgezogen; im Storno-Zweig sinkt der Einbehalt entsprechend
  (`price_total − refund − pending`). Neue Ergebnis-Felder `pendingCut`/
  `pendingTotal` (additiv, Konsumenten müssen sie nicht lesen). Sobald der
  Stripe-Webhook auf `paid` flippt, zählt automatisch der volle Betrag.
  ⚠️ Die **Gegenrichtung** (`refund_pending` = Erstattung noch nicht abgeflossen)
  wird bewusst NICHT gegengerechnet: `price_total` ist dort bereits gesenkt, der
  Umsatz also eher zu niedrig — konservativ und damit unkritisch.
- **Konsumenten** laden `adjustment_status`/`adjustment_amount` mit (jeweils im
  bestehenden OPTIONAL-Spalten-Retry-Muster): `lib/buchhaltung/euer-data.ts`
  (+ Item-Notiz „− X EUR Nachzahlung offen"), `datev-export` + `preview-rows`,
  `buchhaltung/dashboard`. `ust-vorbereitung` + `period-close` laufen über
  `computeEuerData()` und ziehen automatisch nach. Der Vorperioden-Vergleich im
  Cockpit bleibt bewusst grob (selektiert wie bisher auch kein `refund_amount`).
- **Stripe-Abgleich — neue Stufe 1c** in `lib/buchhaltung/stripe-sync.ts`: Der
  Nachzahlungs-Link trägt `metadata.booking_type='price_adjustment'` +
  `booking_id`, landet aber in **keiner** `bookings`-Spalte → Stufe 1 griff nicht
  und die Zahlung blieb als „Stripe-Zahlung ohne Buchung" liegen. Wird jetzt wie
  eine Verlängerung zugeordnet (`matchSource='adjustment'`, **kein**
  `hasOtherLink`-Check — eine Nachzahlung ist eine legitime Zusatzzahlung, keine
  Doppelzahlung). Bestand heilt beim nächsten Sync-Lauf.
- **Dashboard-Aufgabe:** `GET /api/admin/dashboard-data` liefert neu
  `action_queue.open_adjustments` (eigener defensiver Block, **bewusst ohne
  Status-Filter** — auch eine abgeschlossene Buchung kann eine offene Nachzahlung
  haben, das Geld fehlt trotzdem). `ActionQueueWidget` rendert daraus eine Karte
  „💶 Nachzahlung X € offen" in Spalte **Heute** (`weight 1`, Link auf die
  Buchung); bei `payment_link_failed` mit ⚠-Hinweis „manuell einfordern".
  Bewusst **kein** Ein-Klick-Abhaken — erledigt wird die Aufgabe durch den
  Zahlungseingang (Webhook) bzw. eine bewusste Admin-Entscheidung in der Buchung.

**Mitgefixt:** Der `payment_link_failed`-Zweig in `booking_edit` schrieb die
`adjustment_*`-Spalten **gar nicht** (nur eine Notification) — die offene
Nachzahlung war damit weder in der EÜR noch im Dashboard sichtbar, obwohl
`price_total` bereits erhöht war. Jetzt wird sie wie im Erfolgsfall dokumentiert
(inkl. Notiz-Eintrag an der Buchung).

**Wo der Admin die Nachzahlung sieht:** `/admin/buchungen/[id]` → Reiter
**Bearbeiten** → **Bestellung & Haftung** → „Bestellung bearbeiten" zeigt
„Letzte Anpassung: Nachzahlung offen (Zahlungslink verschickt) (X €)"; der
Zahlungslink selbst steht in den Notizen (Reiter Übersicht). Neu zusätzlich als
Aufgabe im Dashboard.

Tests: `lib/buchhaltung/__tests__/booking-revenue.test.ts` (+6 Fälle — u.a. der
Realfall 33,42 € / 7,90 € offen, „keine Kategorie negativ", Storno-Einbehalt,
`refund_pending` ohne Gegenrechnung).

#### Aufgabe „Nachzahlung prüfen" ging trotz Zahlungseingang nicht weg (Stand 2026-09-10)
**Symptom:** Kunde zahlt die Nachzahlung (C2R-2635-006, 16,48 €), der
Stripe-Abgleich zeigt sie sauber als **„Verknüpft"** — die Dashboard-Karte
„💶 Nachzahlung prüfen" blieb trotzdem stehen, dauerhaft.

**Ursache:** `bookings.adjustment_status` wurde **ausschließlich** vom
Stripe-Webhook (`checkout.session.completed` / `async_payment_succeeded`) auf
`paid` geflippt. Lief der nicht durch — Event am Endpoint nicht abonniert,
Zustellfehler, Endpoint kurz down —, blieb der Status für immer auf
`pending_payment`. Zwei Lücken verschärften das:
- Der **Stripe-Abgleich erkennt die Nachzahlung längst** (Stufe 1c,
  `matchSource='adjustment'`, siehe „Verlaengerungs-Zahlungen automatisch
  zuordnen"), verknüpfte sie aber nur in `stripe_transactions` und **sagte der
  Buchung nichts**. Der eine Ort, der wusste „das Geld ist da", meldete es dem
  anderen nicht.
- Es gab **keinen manuellen Weg**, den Posten abzuhaken (die Buchungsdetail-
  Seite zeigte `adjustment_status` nur read-only an) — bewusst so gebaut, aber
  dadurch ohne Notausgang, wenn der Webhook ausfällt oder der Kunde gar nicht
  über den Zahlungslink zahlt (Überweisung/bar) bzw. der Link fehlgeschlagen ist.

**Fix (zwei Ebenen, keine Migration):**
1. **Der Abgleich heilt selbst** (`lib/buchhaltung/stripe-sync.ts`): bei
   `matchSource === 'adjustment'` wird zusätzlich `adjustment_status='paid'`
   gesetzt — atomarer Guard `.in('adjustment_status',
   ['pending_payment','payment_link_failed'])`, damit `paid`/`refunded`/
   `refund_pending` unangetastet bleiben und ein Doppellauf nichts doppelt tut.
   Beim Flip feuert dieselbe `adjustment_paid`-Benachrichtigung wie im Webhook.
   Spalten-Fehler (Migration ausstehend) wird geloggt, der Abgleich läuft weiter.
   ⚠️ Greift **rückwirkend für den Bestand**: der Sync verarbeitet bereits
   `matched`-Zeilen bei jedem Lauf neu (nur `manual`/`refunded` sind gesperrt) →
   ein Klick auf „Synchronisieren" bzw. der nächste Cron-Lauf schließt alte Fälle.
2. **Manueller Notausgang** — neuer Endpoint
   `POST /api/admin/booking/[id]/mark-adjustment-paid` (`{paid?:boolean}`,
   Permission über den Prefix `/api/admin/booking` → `tagesgeschaeft`): setzt
   den Status von Hand auf `paid`, `{paid:false}` öffnet ihn wieder
   (nur aus `paid` heraus). Atomarer Guard + idempotent (Doppelklick/Webhook-
   Race → `unchanged:true` statt Fehler), 503 bei fehlender Migration. Audit
   `booking.adjustment_mark_paid` / `booking.adjustment_mark_open`. UI: die
   „Letzte Anpassung"-Zeile in „Bestellung bearbeiten" wird bei offenem Posten
   amber und bekommt den Button **„✓ Nachzahlung als bezahlt markieren"**.
   **Reine Markierung** — kein Stripe-Charge, keine E-Mail, kein Refund.

**Weiterhin bewusst NICHT im Dashboard abhakbar:** Die Aufgabe verschwindet
durch den Zahlungseingang oder eine bewusste Entscheidung **in der Buchung** —
nicht per Klick aus der Kachel.

### Weitere Finanz-Korrekturen im selben Durchgang (Stand 2026-08-29)
- **Gutschriften mindern jetzt den Umsatz.** `credit-notes/[id]/approve` löste
  den Stripe-Refund aus, schrieb aber nichts an die Buchung — und `credit_notes`
  wird von KEINEM Report gelesen. Eine Teilgutschrift war damit Geld zurück bei
  unverändertem Umsatz. Der Endpoint summiert jetzt alle wirksamen
  (`approved`/`sent`) Gutschriften der Buchung nach `bookings.refund_amount`
  (+ `refund_note`-Eintrag); bei fehlgeschlagenem Refund passiert nichts.
- **Wochenbericht zeigte immer 0 Rechnungen.** `lib/weekly-report.ts` selektierte
  `amount_gross`, die Spalte heißt `gross_amount` → PostgREST-Fehler → `data=null`
  → „0 bezahlt / 0 offen / 0,00 € überfällig" in jedem Sonntagsbericht.
- **`invoices.gross_amount` wird nach Preisänderungen nachgezogen.** Neuer Export
  `syncInvoiceAmountForBooking()` in `lib/buchhaltung/store-invoice.ts`, gerufen
  von `confirm-extension` (Verlängerung) und `booking_edit`. Vorher blieb die
  Rechnungszeile auf dem alten Betrag → Umsatzliste, Offene Posten und Mahnwesen
  rechneten mit veralteten Zahlen. Aktualisiert nur Netto/Steuer/Brutto (nicht
  Nummer, Datum, Zahlstatus), fasst stornierte Rechnungen nicht an und bricht bei
  mehreren aktiven Rechnungen zu einer Buchung ab.
- **`invoices.invoice_date` in Berlin-Zeit** (vorher `created_at.slice(0,10)` =
  UTC) → eine Buchung am Monatsersten um 00:30 landete in der Umsatzliste im
  Vormonat und wich vom Rechnungs-PDF ab.
- **EÜR-Ausgaben liefen ins 1000-Zeilen-Limit.** `beleg_positionen` wurde ohne
  Datumsfilter und ohne Pagination geladen (PostgREST-Default 1000) → ab der
  1001. Position wären ältere Ausgaben still aus der EÜR verschwunden. Jetzt
  Filter in SQL (`belege.status/is_test/beleg_datum`) + seitenweises Laden
  (`fetchAllRows`), ebenso für `expenses` und `bookings`.
- **Cockpit „überfällige Rechnungen" nutzte einen ODER-Filter** (status ODER
  payment_status offen), die Offene-Posten-Liste ein UND → beide Zahlen konnten
  auseinanderlaufen. Jetzt beide UND.
- **Umsatzverlauf (12 Monate) im Cockpit:** 12 Einzelabfragen mit festem
  `+01:00`-Offset → im Sommer (MESZ) fielen Buchungen der Randstunden in den
  Nachbarmonat. Jetzt EINE Abfrage + Monatszuordnung in Berlin-Zeit.
- **Bewusst NICHT angeglichen:** `/api/admin/dashboard-data` (Start-Dashboard)
  und `/api/admin/analytics` zeigen weiterhin das **gebuchte Volumen**
  (Σ `price_total` aller nicht stornierten Buchungen, inkl. noch unbezahlter).
  Das sind operative KPIs, keine Steuerzahlen — sie dürfen von der EÜR abweichen.

### Rechnungs-Status spiegelt Buchungs-Status (Stand 2026-05-20)
Buchungen im Status `pending_verification` (Express-Signup ohne Ausweis) oder `awaiting_payment` (Stripe-Payment-Link noch nicht bezahlt) wurden in der Buchhaltungs-Welt faelschlich als „bezahlt" gefuehrt. Im Dashboard-Cockpit „Letzte 10 Rechnungen" sowie in `/admin/buchhaltung/rechnungen` standen sie mit gruenem **Bezahlt**-Badge, obwohl der Kunde noch keinen Cent ueberwiesen hatte. Drei aufeinander aufbauende Ursachen, alle gefixt:

- **`lib/buchhaltung/store-invoice.ts`** pruefte nur den `MANUAL-UNPAID`-Prefix. Express-Signup-Buchungen tragen aber `payment_intent_id = 'PENDING-<bookingId>'` (`app/api/create-pending-booking/route.ts`), und `awaiting_payment`-Buchungen koennen je nach Pfad mit oder ohne `pi_*`-Prefix entstehen. Beide rutschten als „paid" durch. Neue Logik: `isUnpaid = isExplicitUnpaid || isPendingPrefix || isAwaitingStatus` — der Buchungs-Status (`status`) ist jetzt das endgueltige Sicherheitsnetz. Plus: `payment_method` zeigt fuer `PENDING-` jetzt **„Zahlung ausstehend"** statt fallthrough auf „Stripe".
- **Backfill-Endpoint** (`POST /api/admin/buchhaltung/invoices/backfill`) laeuft ueber alle Buchungen mit `price_total > 0 AND status != 'cancelled'`. Da `pending_verification` + `awaiting_payment` nicht ausgeschlossen sind (bewusst — die Idee ist, dass jede Buchung eine Rechnung bekommt), zog er die fehlerhaften Status-Werte ueber `storeInvoiceForBooking` in die DB. Mit dem Lib-Fix oben heilt jeder neue Backfill automatisch — der ist idempotent ueber `invoice_number`, aber bestehende falsch-bezahlte Rows muessen separat synchronisiert werden (siehe sync-status).
- **Dashboard-Fallback** in `app/api/admin/buchhaltung/dashboard/route.ts:98` defaultete `inv.status || 'paid'` — ein NULL-Status wurde im UI als „Bezahlt" angezeigt. Geaendert auf `|| 'open'`: eine Rechnung gilt ohne expliziten Bezahlt-Status als offen.

**Heilen-Endpoint** `POST /api/admin/buchhaltung/invoices/sync-status` (`app/api/admin/buchhaltung/invoices/sync-status/route.ts`, Permission `finanzen`): laedt alle `invoices` mit `status='paid' OR payment_status='paid'`, joint die zugehoerigen `bookings.status` + `payment_intent_id`, filtert auf alle drei Symptome (awaiting-status / PENDING-prefix / MANUAL-UNPAID) und setzt sie mit Bulk-UPDATE auf `status='sent', payment_status='unpaid', paid_at=NULL`. Idempotent (mehrfaches Ausfuehren = no-op). Audit-Log `invoice.sync_status` mit `{checked, updated, ids[]}` (ids auf erste 50 begrenzt). Antwort `{checked, updated, ids}`.

**UI-Trigger** `/admin/buchhaltung?tab=rechnungen` → Button **„Status synchronisieren"** direkt neben „Rechnungen nachtragen". Confirm-Dialog erklaert das Verhalten, Toast-Feedback nach Abschluss.

**Daten-Konsequenz** beim einmaligen Lauf: bisher faelschlich bezahlte Rechnungen flippen auf „Offen" zurueck → `openAmount` im Cockpit steigt, `paidCount` sinkt entsprechend. EÜR / DATEV ziehen ihre Werte aus `bookings.price_total` (nicht aus `invoices.status`), bleiben also unveraendert.

### Admin-Navigation
- **AdminBackLink** (`components/admin/AdminBackLink.tsx`): Einheitliche "Zurück zu..."- Komponente auf allen 40 Admin-Seiten
  - Detail-Seiten: Fester Link zur Elternseite (`href` prop)
  - Listen-Seiten: Browser-History zurück (kein `href`, nutzt `router.back()`)
  - Cyan-Farbe (#06b6d4), Chevron-Icon
  - Ausnahmen: Dashboard, Login, Vertragsunterschrift (hat eigenen router.back())

### Versand-/Rückgabe-Datum pro Buchung manuell setzen (Stand 2026-05-23)
Der Admin kann pro Buchung den **Versand-/Übergabe-Tag** (vor Mietbeginn) und den **Rückgabe-Soll-Tag** (nach Mietende) individuell überschreiben — Override hat Vorrang vor den globalen Puffern aus `admin_settings.booking_buffer_days`. Wirkt durchgehend in **Kunden-Live-Kalender**, **Admin-Verfügbarkeits-Gantt**, **Auftragskalender** und **Rückgabe-Liste** — d.h. blockt automatisch im Customer-Kalender den exakt richtigen Zeitraum, sobald jemand z.B. 5 Tage Rückgabe-Puffer für Buchung X einträgt.

- **Migration** `supabase/supabase-bookings-shipping-overrides.sql` (idempotent): zwei neue Spalten `bookings.ship_date_override DATE NULL` + `bookings.return_due_date_override DATE NULL`. NULL = aus Default-Puffer berechnen. Ohne Migration läuft alles über defensive Select-/Update-Retries weiter (kein Hard-Fail; reine Override-PATCHs liefern 503).
- **Helper** `lib/booking-buffer.ts`: `loadBufferDays()` (aus admin_settings), `computeShipDate(rental_from, mode, buf, override?)`, `computeReturnDueDate(rental_to, mode, buf, override?)`, `toIsoDate()`, `sanitizeOverrideDate()`. **Eine** Wahrheitsquelle für alle vier Konsumenten.
- **PATCH** `/api/admin/booking/[id]` akzeptiert `ship_date_override` + `return_due_date_override` als YYYY-MM-DD-String oder `null` (zurücksetzen). 422 bei Format-Fehler, defensiver Spalten-Drop-Retry bei fehlender Migration.
- **APIs angepasst:**
  - `/api/availability/[productId]` (Customer-Kalender) — Block-Range pro Buchung über `computeShipDate`/`computeReturnDueDate`. Override-Felder via defensivem Select-Retry. +30 Tage Margin auf der erweiterten Such-Range, damit auch weit-in-die-Zukunft-Overrides erfasst werden.
  - `/api/admin/availability-gantt` (Admin-Verfügbarkeit) — reicht die Override-Felder pro Buchung an die UI durch.
  - `/admin/verfuegbarkeit/page.tsx` (Gantt-Client) — `matchBookingDay()` nutzt Override mit Vorrang vor `bufferDays`.
  - `/api/admin/auftragskalender` — `ship_date`/`return_date` werden direkt aus Override berechnet (sonst Default-Puffer). Antwort enthält zusätzlich `ship_date_overridden` + `return_date_overridden` (Flags).
  - `/api/admin/alle-buchungen` — liefert beide Override-Felder mit (für Retouren-Liste).
- **UI:**
  - `/admin/buchungen/[id]` neue Section **„Versand- / Rückgabe-Termine"** (direkt sichtbar, zwischen Buchungsdaten und „Bearbeiten & Werkzeuge"-Collapsible). Zwei `<input type="date">`-Felder mit Default-Vorschlag (live aus geladenen Puffern), Speichern + „Auf Standard zurücksetzen"-Button, „manuell"-Badge wenn Override gesetzt.
  - `/admin/retouren` — Inline-Edit pro Zeile: Stift-Icon neben dem Rückgabe-Datum öffnet kompakten Datepicker mit Speichern/Abbrechen/Standard-Reset. „manuell"-Pill (amber) zeigt overridete Buchungen.
- **Wichtig zu verstehen:** `ship_date_override` ist konkretes Datum (DATE), kein „Anzahl Tage". Wenn Admin den Versand-Tag von „21.05." auf „19.05." vorzieht und der Mietzeitraum sich verschiebt (z.B. via `BookingEditSection`), bleibt das Override-Datum stehen — der Admin muss es manuell anpassen oder zurücksetzen. Das ist gewollt: der einmal gesetzte konkrete Termin ist die Wahrheit, kein automatisch-mitziehender Puffer.
- **Go-Live TODO:** Migration `supabase/supabase-bookings-shipping-overrides.sql` ausführen. Bis dahin sind die UI-Felder sichtbar, das Speichern liefert aber 503 mit Hinweis auf die ausstehende Migration. Default-Verhalten (globale Puffer) läuft unverändert weiter.

### Kunden-Verifizierung
- Kunden registrieren sich → Bestätigungs-E-Mail (Supabase Auth)
- Auth-Callback (`/auth/callback`): Unterstützt PKCE + Token-Hash + Fallback bei In-App-Browsern
- Bei PKCE-Fehler (Outlook/Mail-App): Grüne Erfolgsmeldung "E-Mail bestätigt! Bitte einloggen."
- Supabase Auth Flow: Implicit (`flowType: 'implicit'` in supabase-auth.ts)
- Supabase E-Mail-Templates: Custom HTML mit cam2rent-Branding (im Dashboard konfiguriert)
- Ausweis-Upload: `/konto/verifizierung` → `/api/upload-id` (FormData, Storage: `id-documents`)
- Admin-Verifizierung: `/admin/kunden/[id]` → Ausweisbilder anzeigen + Verifizieren/Ablehnen Buttons
  - Block ist **immer sichtbar** (auch wenn noch kein Ausweis hochgeladen — dann Hinweis „Keine Ausweisbilder hochgeladen" und keine Buttons)
  - **Stammdaten-Pflichtcheck (Stand 2026-05-13):** Verifizierung wird hart geblockt, wenn `full_name`, `address_street`, `address_zip` oder `address_city` leer sind. ~~Hintergrund: Express-Signup persistiert seit Sweep 7 keine Stammdaten (Anti-Pre-Claim-Schutz)~~ — **Stand 2026-05-14 revidiert:** Express-Signup persistiert Stammdaten wieder, weil zwei Mitigationen aktiv sind (Sicherheits-Hinweis-Mail an Email-Eigentuemer + harte Admin-ID-Verifizierung). UI zeigt amber Warn-Box mit fehlenden Feldern + deaktiviert „Verifizieren"-Button (Tooltip + cursor:not-allowed). Server-Pfad in `/api/admin/verify-customer` antwortet mit `422 { error: 'STAMMDATEN_UNVOLLSTAENDIG', missing: [...] }`. Ablehnen bleibt jederzeit möglich. Plus: `/konto/uebersicht` Profil-Save nutzt jetzt `update` statt `upsert` (column-level GRANT der profiles-RLS erlaubt INSERT nicht, sonst „Profil konnte nicht gespeichert werden").
  - **Verifizierungs-Erinnerung (Stand 2026-05-21):** Button „Verifizierungs-Erinnerung senden" in der Ausweis-Verifizierung-Karte — sichtbar solange `verification_status !== 'verified'` (auch ohne hochgeladenen Ausweis). Schickt dem Kunden eine E-Mail mit CTA-Link auf `/konto/verifizierung`. API `POST /api/admin/send-verification-reminder` (`{ customerId }`, Permission `kunden`) löst E-Mail + Name serverseitig über `auth.admin.getUserById` auf, blockt mit 409 wenn schon verifiziert, schreibt Audit `customer.verification_reminder`. E-Mail-Funktion `sendVerificationReminder()` in `lib/email.ts`, emailType `verification_reminder_manual`.
  - API: `/api/admin/verify-customer` (POST)
  - API: `/api/admin/id-document-url` (GET, Signed URLs)
- Profiles-Trigger: `handle_new_user()` erstellt automatisch Profil bei Registrierung
- Base-URL in Callback: `x-forwarded-host` Header oder `NEXT_PUBLIC_SITE_URL` Env-Variable

### Kundenkonto
`/app/konto/` mit horizontaler Tab-Leiste

### Bestelldetails im Kundenkonto aufklappbar (Stand 2026-08-10)
Die Buchungsliste `/konto/buchungen` zeigte pro Karte nur Summen (Zeitraum,
Miettage, Gesamt) — **was** genau gebucht wurde (Zubehör/Set) und die
**Preisaufstellung** fehlten komplett. Jetzt hat jede Karte einen **„Details"-
Toggle** (erste Aktion in der Aktionszeile, Chevron): aufgeklappt zeigt eine
Sektion mit (a) **Bestellinhalt** und (b) **Preisaufstellung** (Miete · Zubehör ·
Haftungsschutz · Versand · Rabatt (−, mit Coupon-Code) · **Gesamt** + Kaution-
Hinweis falls > 0). Verkaufsbuchungen (`booking_type='kauf'`) zeigen die
`sale_items` + nur den Gesamtbetrag.
- **Set → Kamera zugeordnet (Stand 2026-08-10):** Bei Multi-Kamera-Buchungen
  (z. B. GoPro + OSMO, je ein „Basic Set") erschienen im ersten Wurf zwei
  gleichnamige „Basic Set"-Blöcke ohne Kamera-Bezug — nicht unterscheidbar. Jetzt
  ist jedes Set eine **eigene Karte** mit einem **Kamera-Badge** („📷 GoPro
  Hero13 Black"). Zuordnung im Endpoint: `sets.product_ids` → Buchungs-Kamera per
  `product_id`-Match (`resolveBookingCameras`), Fallback über den Katalog-Namen
  (`getProducts`, für Legacy-Kameras ohne `product_id`). Kein Badge, wenn das Set
  keiner Buchungs-Kamera eindeutig zuzuordnen ist. Set-Teile stehen als
  aufgelöste Liste in der Set-Karte, direkt gewähltes Zubehör in einer eigenen
  Karte „Zusätzliches Zubehör".
- **Endpoint** `GET /api/booking/[id]/details` (Cookie-Auth, kunden-eigen via
  `.eq('user_id', user.id)` — kein E-Mail-Fallback, analog `/pay` + Sweep 6
  Vuln 14): löst Zubehör/Sets über `resolveAccessoryItems` auf (inkl.
  Upgrade-Gruppen-Skip wie Packliste/Übergabe, damit die Anzeige dem
  Ausgelieferten entspricht), baut die flache Liste in **Gruppen** um (Set-
  Container = `!isFromSet && !accessory_id`, danach die `isFromSet`-Sub-Items;
  gleichnamige Sets bleiben durch die Reihenfolge/Set-ID getrennt — NICHT nach
  `setName` gruppieren) und liefert die Preis-Komponenten (`price_rental`/
  `price_accessories`/`price_haftung`/`shipping_price` + Summe aller Rabattfelder
  + `price_total`/`deposit`). `select('*')` → defensiv gegen fehlende
  Migrationen (`early_bird_discount`/`special_discount`/`sale_items`/
  `booking_type`/`cameras`/`product_ids` optional). Rein lesend, gibt nur
  abgeleitete Felder zurück.
- **UI** (`app/konto/buchungen/page.tsx`): `expandedIds`-Set + `toggleDetails`,
  `BookingDetailsSection` lädt die Details **lazy beim Aufklappen** (eigener
  Fetch pro Buchung, Spinner/Fehler-Zustand), rendert Set-/Zubehör-Karten +
  Preis-Karte im dunklen Theme. Keine Migration — die Preis-/Zubehör-Spalten
  existieren längst.

### Auto-Logout nach Inaktivität (Stand 2026-06-14)
Idle-basiertes automatisches Ausloggen über den Hook `hooks/useAutoLogout.ts`
(trackt mousemove/keydown/click/scroll/touchstart, Tab-Wechsel-Check via
`sessionStorage.cam2rent_last_activity`; Timer setzt sich bei jeder Aktivität
zurück). Eingebunden an zwei Stellen, beide auf **1 Stunde** Inaktivität:
- **Kunden (Shop):** `components/AuthProvider.tsx` → `SHOP_TIMEOUT_MS = 60 min`,
  `enabled: !!user` → `supabase.auth.signOut()` + Redirect auf `/`.
- **Admin:** `components/admin/AdminLayoutClient.tsx` → `ADMIN_TIMEOUT_MS = 60 min`
  (am 2026-06-14 von 30 auf 60 min angehoben, damit beide gleich sind),
  `enabled: !isLoginOrBlog` → `POST /api/admin/logout` + Redirect auf
  `/admin/login`. Kein Warn-Dialog (silent logout; der Hook kann optional
  `onWarning` — aktuell ungenutzt).

### Kundenkonto komplett löschen — DSGVO-Löschanfrage (Stand 2026-08-27)
Schreibt ein Kunde „bitte löscht meine Daten" (Art. 17 DSGVO), gibt es dafür
jetzt einen echten Löschen-Knopf: `/admin/kunden/[id]` → Profil-Tab →
**„Gefahrenzone — Konto löschen"** (nur für **Owner** sichtbar). Der Kunde
verschwindet danach aus der Kundenliste, seine E-Mail-Adresse ist wieder frei.
**Keine Migration nötig** — nutzt ausschließlich vorhandene Tabellen.
- **Abgrenzung zur bestehenden Anonymisierung** (`/api/admin/anonymize-customer`,
  `lib/anonymize-customer.ts`): dort bleibt die Profil-Zeile als „Gelöschter
  Kunde" in der Liste stehen. Die neue Löschung entfernt sie. Die Anonymisierung
  bleibt unverändert bestehen und wird intern als Baustein weiterverwendet.
- **Zwei Modi, der Server entscheidet selbst** (`lib/delete-customer.ts` →
  `deleteCustomerCore`):
  - **`full`** — Kunde hat **keine** Buchungen ⇒ Auth-User wird **hart gelöscht**
    (`auth.admin.deleteUser`). Es bleibt nichts. Scheitert das an einem
    übersehenen Foreign-Key, greift der Fallback „E-Mail umbenennen + bannen"
    (Adresse wird trotzdem frei).
  - **`retained`** — Kunde **hat** Buchungen ⇒ Hard-Delete ist wegen
    `bookings.user_id` unmöglich UND die Rechnungs-/Vertragsdaten sind
    **10 Jahre aufbewahrungspflichtig** (§ 147 AO, § 257 HGB → Art. 17 Abs. 3
    lit. b DSGVO). Also: `anonymizeCustomerCore` (E-Mail-Logs scrubben,
    Auth-Konto bannen + E-Mail auf `deleted_<id>@anonymisiert.local` umbenennen,
    `admin_audit_log.details` scrubben) + Profil-Zeile löschen. Buchungen bleiben
    mit ihren eigenen `customer_name`/`customer_email`-Feldern stehen.
- **In beiden Modi gelöscht** (alles, was nicht aufbewahrungspflichtig ist):
  Ausweis-Scans (`id-documents`), Kundenmaterial (`customer-ugc` + Zeilen),
  Nachrichten-Konversationen inkl. Anhang-Dateien (`email-attachments`;
  `messages`/`message_attachments` hängen per CASCADE an `conversations`),
  `favorites`, `custom_sets`, `cart_holds`, `reservations`,
  `customer_login_history`, `customer_push_subscriptions`, `abandoned_carts`,
  `reviews`, `admin_customer_notes`, sowie über die E-Mail-Adresse
  `newsletter_subscribers`, `waitlist_subscriptions`, `beta_feedback`,
  `referrals` (als Geworbener **und** als Werber) und verwaiste
  E-Mail-Konversationen (`conversations.customer_email`).
  `client_errors.user_id` wird auf NULL gesetzt. Jede Tabelle einzeln
  try/catch + `isMissingTable`-Erkennung → eine fehlende Migration bricht die
  Löschung nie ab, sondern landet als `warning` in der Antwort.
- **Endpoint `POST /api/admin/kunden/delete`** — Body `{ customerId, reason,
  confirm: 'LÖSCHEN', notifyCustomer? }`. Gates: **Owner-only** (analog
  anonymize — Massen-Löschung/Spurenverwischung darf kein Mitarbeiter mit
  `kunden`-Permission auslösen), keine Selbst-Löschung, **Grund Pflicht**
  (≥ 5 Zeichen), Tipp-Bestätigung `LÖSCHEN`. **Blockiert bei laufenden
  Buchungen** (`pending_verification|awaiting_payment|confirmed|
  preparing_shipment|awaiting_pickup|shipped|delivered|picked_up|postponed|
  damaged`) → 409 mit der Liste der offenen Buchungen. Geprüft werden
  **kontogebundene UND Gastbuchungen unter derselben E-Mail** (`user_id IS NULL`
  + `customer_email ilike`) — sonst könnte ein Konto gelöscht werden, während
  unter der Adresse noch eine Kamera unterwegs ist.
- **Löschbestätigung an den Kunden** (Checkbox, Default an):
  `sendAccountDeletionConfirmation` (`lib/email.ts`, emailType
  `account_deleted`, in `/admin/emails` + `EMAIL_TEMPLATE_CATALOG`
  registriert). Wird **vor** der Löschung verschickt — danach ist die Adresse
  freigegeben bzw. das Konto weg. Listet auf, was gelöscht wurde, und weist bei
  vorhandenen Buchungen auf die 10-Jahres-Aufbewahrung hin. Ein Fehlversand
  bricht die Löschung NICHT ab (`emailError` in der Antwort).
- **Löschprotokoll** (Rechenschaftspflicht Art. 5 Abs. 2 DSGVO): Audit
  `customer.delete` mit Grund, Modus, Anzahl aufbewahrter Buchungen, gelöschten
  Zeilen pro Tabelle und Warnungen — **bewusst ohne Klarnamen/E-Mail**, damit das
  Protokoll die gelöschten Daten nicht konserviert. Die Aktion enthält „delete"
  und gilt damit als kritisch (Notification bei Audit-Ausfall).
- **UI:** rote Gefahrenzone-Karte unter „Sonderkonditionen" + Modal (Grund,
  Bestätigungs-Eingabe, E-Mail-Checkbox, Vorab-Hinweis wie viele Buchungen
  bleiben, Inline-Fehler inkl. Liste blockierender Buchungen). Nach Erfolg
  Redirect auf `/admin/kunden` mit Erfolgs-Toast (über `sessionStorage`).
  Der Owner-Check im Client (`/api/admin/me`) blendet den Button nur aus — der
  Server erzwingt ihn ohnehin mit 403.
- **Bewusst NICHT gelöscht:** `bookings`, `invoices`, `credit_notes`,
  `rental_agreements`, `invoice_versions`, `damage_reports`,
  `stripe_transactions`, `email_log` (nur `recipient_email` wird anonymisiert) —
  alles GoBD-/steuerpflichtig. Ein verwaister `bookings.user_id` ist gewollt: die
  Buchungsdetail-Seite zeigt weiter `customer_name` aus der Buchung, der
  Kunden-Link läuft ins Leere (Konto existiert nicht mehr).

### Kunde sperren blockt jetzt auch das Login (Stand 2026-06-14)
„Gesperrt" (`profiles.blacklisted=true`, gesetzt über
`/admin/kunden/[id]` → `POST /api/admin/kunden/blacklist`) blockierte vorher
**nur die Buchung** (Payment-Intent-Check `code:'BLACKLISTED'` in
`create-payment-intent` + `checkout-intent`), **nicht das Anmelden** —
Supabase Auth kennt das Profil-Flag nicht. Jetzt: der Blacklist-Endpoint
**bannt zusätzlich den Auth-User** (`auth.admin.updateUserById(userId,
{ ban_duration: '876000h' })`) → Login wird abgelehnt; ein bereits
bestehendes Token läuft binnen ~1 h aus (Refresh schlägt fehl). Entsperren
(`blacklisted=false`) setzt `ban_duration: 'none'` → Login wieder frei. Der
Ban ist best-effort (Fehler landet als `authWarning` in der Antwort, der
Flag wird trotzdem gesetzt; die Buchungs-Sperre greift unabhängig davon).
- **Login-Meldung „Konto gesperrt" (Stand 2026-06-14):** Beim fehlgeschlagenen
  Login zeigt `/login` für gesperrte Konten **„Dieses Konto wurde gesperrt…"**
  statt des generischen „E-Mail/Passwort falsch". Erkennung: erst Client-Signale
  des Supabase-Fehlers (`code:'user_banned'` / HTTP 403 / Message), sonst
  autoritativ über `POST /api/auth/check-banned` (`{ email } → { banned }`,
  Rate-Limit 10/min/IP, prüft `auth.users.banned_until` ODER
  `profiles.blacklisted`). Wird nur NACH einem Fehlversuch aufgerufen.
**Wichtig:** Ein gesperrter Kunde, der sich mit derselben E-Mail **neu
registriert**, bekommt eine neue `user_id` (neues, ungesperrtes Konto) —
die Sperre hängt am Konto, nicht an der E-Mail.

### Sonderkonditionen pro Kunde — individueller Auto-Rabatt (Stand 2026-06-23)
Der Admin kann pro Kunde unter `/admin/kunden/[id]` (Profil-Tab, Section
„Sonderkonditionen", neben Tester/Sperren) einen individuellen **Prozent-Rabatt**
hinterlegen (frei pro Kunde: %-Satz + Grund/Notiz + optionales „gültig bis").
Der Rabatt wird dem Kunden danach **automatisch im Checkout** abgezogen und
**ersetzt** dort exklusiv die anderen Auto-Rabatte (Produktaktion, Mengen-,
Frühbucher-, Treuerabatt). Ein Gutschein-Code bleibt als letzte Schicht auf dem
Restbetrag zusätzlich möglich.
- **Migrationen** (beide idempotent, additiv, KEINE neue Tabelle):
  `supabase/supabase-profiles-special-discount.sql` (`profiles`:
  `special_discount_percent INTEGER`, `special_discount_reason TEXT`,
  `special_discount_valid_until DATE`, `special_discount_set_by TEXT`,
  `special_discount_set_at TIMESTAMPTZ` + CHECK 0–100) und
  `supabase/supabase-bookings-special-discount.sql`
  (`bookings.special_discount NUMERIC DEFAULT 0`, liegt neben
  `discount_amount`/`duration_discount`/`loyalty_discount`/`early_bird_discount`).
  Die profiles-Spalten sind **service-role-only** (NICHT im column-level
  `GRANT UPDATE` aus `supabase-profiles-rls-column-level.sql` → Kunde kann sich
  selbst keinen Rabatt setzen; SELECT der eigenen Zeile für die Anzeige bleibt).
- **Helper** `getActiveSpecialDiscountPercent(cond, now?)` in `lib/price-config.ts`
  (0 wenn keine/≤0/abgelaufen, Berlin-tagesgenau, gültig bis EINSCHLIESSLICH des
  Tages) — eine Wahrheitsquelle für Client-Anzeige und Server-Recompute.
- **Admin-API** `POST /api/admin/kunden/special-discount`
  (`{ userId, percent: number|null, reason?, validUntil? }`, Permission `kunden`,
  `percent` null/0 = entfernen, Audit `customer.set_special_discount` /
  `customer.unset_special_discount`, 503 bei fehlender Migration). Liste
  `/admin/kunden` zeigt Badge „Sonderkondition X %" (indigo).
- **Maßgeblich = serverseitig:** Der %-Satz wird **immer aus `profiles` über die
  Session-/Buchungs-User-ID** aufgelöst (wie Coupons, Sweep 6/7) — der Client-Wert
  ist nur Anzeige. Greift die Sonderkondition, setzen die Server-Pfade die anderen
  Auto-Rabatt-Felder auf 0 und schreiben `bookings.special_discount`.
  - **Anzeige:** `app/checkout/page.tsx` (Cart) + `app/kameras/[slug]/buchen/page.tsx`
    (Einzelflow, `calcBreakdown`-Param `specialPercent`) — laden den eigenen
    %-Satz aus `profiles`, zeigen eine Zeile „Sonderkondition (X %)" und nullen
    Aktion/Mengen-/Frühbucher-/Treuerabatt.
  - **Floor:** `app/api/checkout-intent` + `app/api/create-payment-intent` ziehen
    den server-aufgelösten Sonderrabatt zusätzlich vom Plausibilitäts-Floor ab
    (sonst würde die korrekt-rabattierte Zahlung fälschlich abgelehnt). Beide mit
    defensivem Spalten-Fallback.
  - **Persistenz:** `app/api/confirm-cart` (pro Periode skaliert, Sonderrabatt
    fließt in die Stripe-Skalierungs-Summe → keine Fehl-Mismatch-Notification),
    `app/api/confirm-booking` (Basis Miete+Zubehör) und `app/api/stripe-webhook`
    (beide Race-Pfade) lösen die Sonderkondition aus `profiles` auf, setzen
    `special_discount` und nullen die übrigen Auto-Rabatte. Alle Inserts haben
    einen defensiven Retry ohne die Spalte (Muster `early_bird_discount`).
- **Go-Live TODO:** beide Migrationen ausführen. Ohne sie läuft alles unverändert
  weiter (Helper liefert 0, Selects/Inserts fallen defensiv zurück, Admin-API
  liefert 503) — kein Rabatt wird angewendet.

### Test-Konto zurücksetzen (Stand 2026-06-14)
In der Kundenliste (`/admin/kunden`) hat jede Zeile mit `is_tester=true` neben
dem „Tester"-Badge einen amber **„↻ Zurücksetzen"**-Button. Klick (mit
`confirm`) gibt das Konto frei, sodass man sich mit **derselben E-Mail neu
registrieren** kann (frischer Test-Durchlauf). Im Header gibt es zusätzlich
einen **„🔑 Test-E-Mail freigeben"**-Button (Recovery per E-Mail-Eingabe).
- **`POST /api/admin/kunden/reset-tester`** (`{ userId }` ODER `{ email }`):
  **Owner-only** + **hartes Tester-Gate** — existiert ein Profil, muss
  `is_tester=true` sein (echte Kunden haben immer ein Profil → niemals
  treffbar); fehlt das Profil (verwaister Auth-User aus fehlgeschlagenem
  Reset), greift der E-Mail-Recovery-Pfad. Keine Selbst-Zurücksetzung.
- **Ansatz — KEIN Hard-Delete:** `auth.admin.deleteUser` scheitert an
  Foreign-Keys (`bookings.user_id` → „Database error deleting user").
  Stattdessen wird die **E-Mail umbenannt + gebannt** (analog
  `anonymize-customer`: `reset_<id>@anonymisiert.local`, `ban_duration` ~100 J).
  Das gibt die Originaladresse FK-frei wieder frei. **Reihenfolge:** E-Mail
  freigeben ZUERST (kritischer Schritt, bei Fehler Abbruch ohne Profil-Löschen),
  dann Storage-Cleanup (`id-documents/<id>`, `customer-ugc`) + leichte
  konto-gebundene Tabellen (`cart_holds`, `customer_login_history`,
  `customer_push_subscriptions`, `customer_ugc_submissions`) + Profil-Zeile
  löschen (→ verschwindet aus der profil-basierten Kundenliste). Audit
  `customer.reset_tester`.
- **Recovery (`{ email }`):** sucht den Auth-User per `listUsers` über die
  E-Mail. Für bereits halb-gelöschte Konten (Profil weg, Auth-User mit
  Originaladresse hängt noch — z.B. aus dem ersten, fehlerhaften Hard-Delete-
  Versuch). Gibt die Adresse frei.
- **Bewusst NICHT gelöscht:** Buchungen (FK-/Buchhaltungs-Risiko). Der neu
  registrierte Kunde bekommt eine neue `user_id` → alte Test-Buchungen tauchen
  unter dem frischen Konto ohnehin nicht mehr auf. Verwaiste, gebannte
  Auth-Zeilen mit geparkter Adresse bleiben (unsichtbar in der Liste).

### Login-Verlauf pro Kundenkonto (Stand 2026-06-02)
Admin sieht pro Kunde die letzten 10 Anmeldungen. Supabase `auth.users` hält nur
`last_sign_in_at` (einen Wert) — daher eigene Historie-Tabelle.
- **Migration `supabase/supabase-customer-login-history.sql`** (idempotent):
  Tabelle `customer_login_history` (user_id, email, ip, user_agent, created_at) +
  Index `(user_id, created_at DESC)`, RLS service-role-only.
- **Erfassung an den ECHTEN Login-Punkten** (Stand 2026-06-02 korrigiert):
  Helper `recordCustomerLogin(accessToken)` (`lib/supabase-auth.ts`) feuert
  fire-and-forget `POST /api/customer-login-track` mit dem Session-Access-Token.
  Aufgerufen direkt nach erfolgreichem `signInWithPassword` in `app/login`
  + `components/checkout/ExpressSignup.tsx` (2×: Neuanlage-Auto-Login +
  Bestandskunden-Login) — Checkout + Buchungsflow nutzen ExpressSignup, sind
  damit abgedeckt. **NICHT** über `AuthProvider`/`onAuthStateChange('SIGNED_IN')`:
  dieses Event feuert bei `@supabase/ssr` auch bei Session-Wiederherstellung /
  Tab-Fokus → Phantom-Logins (Verlauf zeigte dann einen Eintrag, obwohl
  `auth.users.last_sign_in_at` sich nicht bewegte). `delete-account` (Re-Auth)
  wird bewusst nicht protokolliert.
- **`POST /api/customer-login-track`**: löst den User ausschließlich über das
  JWT auf (`auth.getUser(token)` — keine Spoofing-Möglichkeit), Rate-Limit
  30/h pro IP, **serverseitiger Dedupe: max. 1 Zeile pro User je 10 Minuten**
  (SIGNED_IN feuert bei Tab-Wechsel/Re-Validierung teils mehrfach). Defensiv:
  fehlt die Migration → No-Op (kein 500).
- **`GET /api/admin/customer/[id]`** liefert zusätzlich `loginHistory` (letzte
  10, defensiv leer bei fehlender Migration) + `stats.lastLogin`
  (`auth.users.last_sign_in_at`).
- **UI** (`/admin/kunden/[id]`): neuer Tab „Login-Verlauf" (Zeitpunkt / Gerät
  aus User-Agent geparst / IP) + Stat-Karte „Letzter Login" im Profil-Tab.
- **Wichtig:** Historie beginnt ab Migration — vergangene Logins können NICHT
  rückwirkend importiert werden (Supabase hält sie nicht vor).
- **Migration ausgeführt** (2026-06-21): `supabase-customer-login-history.sql`
  nach `erledigte supabase/` verschoben. Login-Verlauf wird ab jetzt erfasst.

### Auto-Cleanup von Kundenkonten — unverifiziert löschen + inaktiv setzen (Stand 2026-07-16)
Ein täglicher Cron räumt Karteileichen auf: **nicht verifizierte** Konten ohne
Buchung werden nach einer letzten Erinnerung endgültig gelöscht, **inaktive**
Konten (kein Login seit 1 Jahr) werden nach einer Vorwarnung auf **inaktiv**
gesetzt (nicht gelöscht) und verschwinden aus der aktiven Kundenliste — der
Kunde reaktiviert sie automatisch beim nächsten Login.
- **Migration `supabase/supabase-account-lifecycle.sql`** (idempotent, additiv,
  KEINE neue Tabelle): 3 Spalten auf `profiles` — `unverified_warning_sent_at`,
  `inactive_warning_sent_at`, `deactivated_at` (alle TIMESTAMPTZ, service-role-
  only, NICHT im column-level GRANT → Kunde kann sie nicht selbst setzen).
- **Config** `admin_settings.account_lifecycle_config`
  (`lib/account-lifecycle-config.ts`, `loadAccountLifecycleConfig`):
  `{ enabled, unverified_warn_after_days=28, unverified_grace_hours=48,
  inactive_warn_after_days=365, inactive_grace_days=14 }`. Ohne Setting greifen
  diese Defaults. Komplett abschalten: `{ "enabled": false }`.
- **Cron `/api/cron/account-cleanup`** (täglich, `verifyCronAuth` +
  `acquireCronLock('account-cleanup')`, defensiv bei fehlender Migration →
  No-Op) — 4 Schritte:
  1. **Unverifiziert warnen:** Konten mit `verification_status IS NULL/'none'`,
     älter als 28 Tage, **ohne jede Buchung** → letzte Erinnerungs-Mail
     (`account_unverified_warning`) + Marker `unverified_warning_sent_at`.
     `pending` (Ausweis liegt, wartet auf Admin) + `rejected` + `verified` sind
     ausgenommen; ebenso Tester/gesperrte/bereits anonymisierte Konten.
  2. **Unverifiziert löschen:** Warnung > 48 h her, immer noch unverifiziert,
     weiterhin ohne Buchung → `anonymizeCustomerCore` (geteilte Lib, DSGVO:
     Storage/Ausweis/UGC/email_log/Audit-Scrub, Auth gebannt + E-Mail
     umbenannt → Original-Adresse wieder frei) + Profil-Zeile + konto-gebundene
     Hilfstabellen entfernt → Konto ist aus der Liste weg. Audit
     `customer.auto_delete_unverified`.
  3. **Inaktiv warnen:** letzter Login (`auth.users.last_sign_in_at`, sonst
     `created_at`) älter als 365 Tage, keine offene Buchung → Warn-Mail
     (`account_inactive_warning`, CTA „Konto behalten — jetzt einloggen") +
     Marker `inactive_warning_sent_at`.
  4. **Inaktiv deaktivieren:** Warnung > 14 Tage her, kein Neu-Login → nur
     `deactivated_at = now()` (NICHT gelöscht, Daten bleiben). Audit
     `customer.auto_deactivate`.
- **Anonymisierung geteilt:** `lib/anonymize-customer.ts` → `anonymizeCustomerCore`
  wurde aus `/api/admin/anonymize-customer` extrahiert; Admin-Button + Cron
  nutzen jetzt exakt dieselbe Logik (Route behält Owner-Guard + Audit).
- **Reaktivierung beim Login:** `/api/customer-login-track` (feuert bei jedem
  Kunden-Login) leert `deactivated_at` + `inactive_warning_sent_at`, falls
  gesetzt → Konto wieder aktiv, Inaktivitäts-Uhr läuft neu. Defensiv ohne
  Migration.
- **Kundenliste** (`/admin/kunden`): inaktiv gesetzte Konten sind aus „Alle"/
  „Aktive"/„Gesperrte" raus; neuer Filter-Tab **„Inaktiv"** (`?status=inactive`
  → `GET /api/admin/kunden` filtert `deactivated_at IS NOT NULL`, sonst
  `IS NULL`). „Inaktiv"-Badge + Button **„↻ Reaktivieren"** pro Zeile →
  `POST /api/admin/kunden/reactivate` (Permission `kunden`, Audit
  `customer.reactivate`). Defensiver Fallback ohne Migration.
- **E-Mails** registriert in `/admin/emails` (`TYPE_LABELS`) +
  `lib/email-previews.ts` (Katalog → vorab ansehbar/anpassbar):
  `account_unverified_warning`, `account_inactive_warning`.
- **Go-Live TODO:** siehe „Noch offen".

### Lieferländer-Beschränkung — nur Deutschland (Stand 2026-07-15)
cam2rent liefert vorerst **ausschließlich innerhalb Deutschlands**. Vorher gab
es KEINE Geo-/Ländersperre (kein Länderfeld, kein Stripe-`allowed_countries`,
keine länderabhängige Versandlogik) — ein Kunde aus dem Ausland (z.B. USA mit
5-stelliger ZIP) konnte sich registrieren und bestellen. Jetzt: erlaubte Länder
werden **im Admin gepflegt** (Einstellungen → Versand → „Lieferländer"),
Registrierung + Cart-Checkout lehnen nicht erlaubte Länder ab. Default = nur DE.
- **Admin-gesteuert (Stand 2026-07-15):** Welche Länder erlaubt sind, steht in
  `admin_config` unter dem Key `allowed_countries` (`{ codes: string[] }`,
  Default/Fallback `['DE']`). Verwaltet über die Karte
  `components/admin/AllowedCountriesSection.tsx` im Versand-Tab
  (`components/admin/VersandpreiseContent.tsx`) — Checkbox-Liste über den
  Katalog, Deutschland immer aktiv (nicht abwählbar), Speichern via generischem
  `PUT /api/admin/config` (`key: 'allowed_countries'`). **Kein Code-Deploy mehr
  nötig, um Länder zu ändern.**
- **Zentrale Wahrheitsquelle (Katalog + Helfer)** `lib/allowed-countries.ts`:
  `COUNTRY_CATALOG` (alle auswählbaren Länder: DE + Nachbarn + EU — zum Ergänzen
  hier Einträge hinzufügen), `DEFAULT_COUNTRY='DE'`, `DEFAULT_ALLOWED_CODES`,
  `sanitizeCountryCodes()` (erzwingt gültige Codes + min. DE),
  `isAllowedCountry(code, allowedCodes)`, `normalizeCountry(code, allowedCodes)`,
  `countryName()`, `optionsForCodes()`, `loadAllowedCountryCodes(supabase)`
  (liest die freigeschalteten Codes aus `admin_config`, Fallback DE).
- **Öffentlicher Endpoint** `GET /api/allowed-countries` → `{ codes, options }`
  (kurz gecacht). **Client-Hook** `lib/use-allowed-countries.ts`
  (`useAllowedCountries()`, modul-weiter Cache → 1 Fetch für alle Formulare).
- **UI** `components/checkout/CountryField.tsx` (shared, presentational): bekommt
  `options` (die freigeschalteten Länder); bei ≤1 Land ein dezenter Hinweis
  „🇩🇪 Lieferung nur innerhalb Deutschlands", sonst ein `<select>`. Eingebaut in
  **Registrierung** (`ExpressSignup`, nur signup-Mode, unter Straße/PLZ/Stadt)
  und **Cart-Checkout** (`app/checkout/page.tsx`, Lieferadress-Sektion). Beide
  Formulare nutzen `useAllowedCountries()` und snappen `country` per Effekt auf
  das erste erlaubte Land, falls der aktuelle Wert nicht (mehr) erlaubt ist.
- **Registrierung** (`ExpressSignup` = einziger Konto-Anlage-Pfad): `country`-
  State (Default DE) wird an `POST /api/auth/express-signup` geschickt.
  `validateSignupForm` blockt client-seitig gegen die geladenen Codes; der Server
  lädt die Codes via `loadAllowedCountryCodes` und lehnt ein explizit gesetztes,
  nicht erlaubtes Land mit `400 country_not_allowed` ab, persistiert das
  normalisierte Land in `profiles.country` (defensiver Upsert-Retry ohne die
  Spalte, falls Migration fehlt).
- **Cart-Checkout** (`app/checkout/page.tsx`): `country`-State → Client-Gate in
  `handleProceedToPayment` (bei `versand` + nicht erlaubtem Land Fehlermeldung) +
  `country` im `checkoutContext`. **Server-Sperre**
  `app/api/checkout-intent/route.ts`: bei `deliveryMode==='versand'` lädt der
  Server die freigeschalteten Codes und lehnt ein nicht erlaubtes Land mit
  `403 COUNTRY_NOT_ALLOWED` ab BEVOR der Stripe-Intent entsteht. Für Abholung
  irrelevant. Fehlt das Feld (alter Client) → Default DE, kein Bruch.
- **Versandzonen (länderabhängige Versandkosten, Stand 2026-07-15):**
  `data/shipping.ts` kennt jetzt `ShippingZone` (`{ id, label, countries[],
  freeShippingThreshold, standardPrice, expressPrice }`); `ShippingConfig`/
  `ShippingPriceConfig` haben ein optionales `zones?`-Feld (gespeichert im selben
  `admin_config.shipping`-Objekt). Neuer Helfer `resolveZonePrices(config,
  country)` + `calcShipping(subtotal, method, mode, config, country?)`: ein Land
  in einer Zone bekommt deren Preise, alle anderen (inkl. DE + nicht zugeordnete)
  die Basispreise. Der `country`-Param ist optional → alle bestehenden Aufrufer
  ohne Land laufen unverändert auf Basispreisen (DE). **Admin-UI:** Zonen-Editor
  in `VersandpreiseContent` (Versand-Tab) — pro Zone Name + Länder-Pills (aus den
  freigeschalteten Nicht-DE-Ländern, jedes Land max. 1 Zone) + 3 Preisfelder,
  gemeinsamer Save mit den Basispreisen (ein `PUT /api/admin/config` key
  `shipping`). **Wirksam im Cart-Checkout:** `app/checkout/page.tsx` reicht das
  gewählte `country` an `calcShipping`; `confirm-cart` liest `country` aus dem
  Checkout-Kontext (`r_country`) und rechnet die beiden `calcShipping`-Aufrufe
  (Gruppen-Total + E-Mail) maßgeblich damit nach.
- **Bewusst NICHT zonen-aware (Stand 2026-07-15):** Der Einzel-Buchungsflow
  (`/kameras/[slug]/buchen`), die Warenkorb-Vorschau (`/warenkorb`), die
  Admin-Buchungsbearbeitung und `create-pending-booking` rufen `calcShipping`
  ohne `country` → **Basispreise (DE)**. Der Einzelflow sammelt kein Lieferland
  inline (nutzt die Profiladresse); für einen ausländischen Direkt-Bucher zeigt
  er DE-Versand. Zonenpreise greifen dort, wo der Kunde das Lieferland aktiv
  wählt = Warenkorb-Checkout. Bei Bedarf kann der Admin den Versandpreis pro
  Buchung manuell überschreiben (`shipping_override` in „Bestellung bearbeiten").
- **Migration** `supabase/supabase-profiles-country.sql` (idempotent, additiv):
  `profiles.country TEXT NOT NULL DEFAULT 'DE'`. Bestehende Profile = DE (alle
  Bestandskunden sind deutsch). Service-role-only (NICHT im column-level
  GRANT UPDATE → Kunde kann sein Land nicht selbst umstellen; es gibt ohnehin
  nur Deutschland).
- **Bewusst NICHT gemacht:** Der Direkt-Buchungsflow (`/kameras/[slug]/buchen`)
  sammelt keine Adresse inline (nutzt die Profiladresse) und bekam KEINEN
  eigenen Länder-Gate — der ist redundant, weil ein Konto nur DE-only angelegt
  werden kann (Registrierung ist der einzige Konto-Pfad). Keine `bookings.country`-
  Spalte (Land steckt implizit in der DE-only-Registrierung; für Option-2-
  Versandzonen später ergänzen). Keine echte Adress-/Geo-Verifizierung — das
  Land ist eine Deklaration; grobe Missbrauchsfälle fängt die Ausweis-Prüfung
  vor dem Versand ab.
- **Migration:** `supabase-profiles-country.sql` (am 2026-07-15 ausgeführt, Datei
  nach `erledigte supabase/` verschoben).

### Abweichende Liefer- + Rechnungsadresse pro Kunde (Standard + pro Buchung, Stand 2026-06-10)
Privatkunden können eine abweichende **Lieferadresse** und/oder
**Rechnungsadresse** hinterlegen — als dauerhaften Standard im Profil UND pro
Buchung im Checkout überschreibbar.
- **Migration `supabase/supabase-profiles-deviating-addresses.sql`** (idempotent):
  8 neue Spalten auf `profiles` (`delivery_name/street/zip/city`,
  `billing_name/street/zip/city`) + erweitertes Column-Level-`GRANT UPDATE` an
  `authenticated` (der Kunde speichert sein Profil per Browser-Client direkt —
  analog `supabase-profiles-rls-column-level.sql`). Leer = Hauptadresse
  (`address_*`) gilt.
- **Profil-UI** (`/konto/uebersicht` → ProfilEdit): zwei Toggle-Sektionen
  „Abweichende Lieferadresse" + „Abweichende Rechnungsadresse" (Name/Straße/
  PLZ/Stadt). Speichern läuft über den bestehenden Browser-Client-`update` mit
  **defensivem Retry ohne die neuen Spalten**, falls die Migration noch nicht
  durch ist (Profil-Speichern bricht nie). Toggle aus → Felder werden geleert.
- **Per-Buchung-Override** (nur Cart-Checkout `/checkout`): die bestehende
  Lieferadress-Eingabe ist jetzt **wirksam** (vorbefüllt aus delivery_*-Override
  bzw. Hauptadresse) + neue Sektion „Abweichende Rechnungsadresse". Beide
  fließen über den `checkoutContext` (sessionStorage + checkout-intent-DB-Kontext)
  → `buchung-bestaetigt` → `confirm-cart` als `invoiceName`/`invoiceAddress` bzw.
  `shippingAddress`.
- **Server-Auflösung** (`lib/booking/resolve-addresses.ts`): `loadProfileAddressRow`
  (defensiver Select-Retry), `resolveShippingAddress` (Per-Order > delivery_* >
  Hauptadresse), `resolveInvoiceAddress` (Per-Order > billing_* > null →
  Default-Verhalten in `lib/build-invoice-data.ts`). Verdrahtet in
  **confirm-booking**, **confirm-cart** und **beiden Stripe-Webhook-Pfaden**
  (Single + Cart, Race-Recovery). `bookings.shipping_address` +
  `bookings.invoice_name`/`invoice_address` (existierende Spalten, keine neue
  Buchungs-Migration). **Wichtige Korrektur:** confirm-cart bevorzugte vorher die
  Profil-Hauptadresse über die im Checkout eingegebene Adresse (`profileAddress ??
  r_shippingAddress`) — die Checkout-Eingabe wurde faktisch ignoriert. Jetzt
  gewinnt die Per-Order-Eingabe.
- **Einzel-Wizard** (`/kameras/[slug]/buchen`) hat **keine** Adress-Eingabe (nie
  gehabt) → nutzt die Profil-Standards (delivery_*/billing_*) automatisch über
  confirm-booking. Per-Order-Override gibt es dort bewusst nicht.
- **Rechnung:** `invoice_name`/`invoice_address` greifen automatisch in
  `lib/build-invoice-data.ts` (`customerName = invoice_name ?? customer_name`,
  `customerAddress = invoice_address ?? shipping_address ?? Profil`) — siehe
  „Abweichende Rechnungsadresse pro Buchung". Lieferadresse (Etikett/Packliste)
  bleibt `shipping_address`.
- **Go-Live TODO:** ~~Migration `supabase/supabase-profiles-deviating-addresses.sql`
  ausführen~~ ✓ (am 2026-06-10 ausgeführt, Datei nach `erledigte supabase/`
  verschoben). Default-Verhalten ohne sie wäre: Profil-UI zeigt die Felder,
  speichert sie aber nicht; Buchungen nutzen die Hauptadresse.

### Optionaler Firmenname pro Kunde (Stand 2026-10-27)
Ein Kunde kann freiwillig einen **Firmennamen** hinterlegen — bei der
Registrierung, später im Kundenkonto oder durch den Admin in den Stammdaten.
Leer = Privatkunde, bisheriges Verhalten vollständig unverändert. Der
Firmenname ist **nie Pflicht** und geht in keine Pflichtfeld-Prüfung ein
(insbesondere nicht in das Stammdaten-Gate vor der Ausweis-Verifizierung).
- **Migration `supabase/supabase-profiles-company-name.sql`** (idempotent,
  additiv): `profiles.company_name TEXT` + `GRANT UPDATE (company_name) ON
  profiles TO authenticated` (der Kunde speichert sein Profil per
  Browser-Client direkt → ohne den Column-Level-GRANT könnte er das Feld im
  Konto nicht speichern, siehe `supabase-profiles-rls-column-level.sql`).
- **Erfasst an drei Stellen:** (1) `components/checkout/ExpressSignup.tsx` —
  Feld „Firma (optional)" im signup-Modus (greift damit in `/registrierung`
  **und** in der Checkout-Schnellregistrierung), geht als `company` an
  `POST /api/auth/express-signup`; (2) `/konto/uebersicht` → Profil
  bearbeiten; (3) `/admin/kunden/[id]` → Kundendaten (`EditField` „Firma
  (optional)", `PATCH /api/admin/customer/[id]` nimmt `company_name`).
- **Wirkung — Rechnungsempfänger:** Ist eine Firma hinterlegt, wird sie zum
  **Rechnungsempfänger**; der Personenname rutscht in die **erste
  Adresszeile** (übliche Geschäftsbrief-Form — das PDF splittet
  `customerAddress` ohnehin an Kommas in einzelne Zeilen):
  ```
  Mustermann GmbH
  Lennart Schickel
  Heimbrunner Straße 12
  12349 Berlin
  ```
  ⚠️ **Eine abweichende Rechnungsadresse hat weiterhin Vorrang und schaltet
  die Firma komplett ab** — sobald `bookings.invoice_name` ODER
  `invoice_address` gesetzt ist (per Buchung oder aus `profiles.billing_*`
  übernommen), greift ausschließlich der Override. Begründung: der Override
  ist eine bewusste Admin-/Kunden-Entscheidung und soll nicht halb von der
  Profil-Firma überlagert werden.
- **Drei Rechnungs-Pfade angepasst** (dieselbe Regel, bewusst dreimal, weil
  alle drei ihren Empfänger seit jeher selbst auflösen):
  `lib/build-invoice-data.ts` (Live-Rechnung + archivierte Fassungen +
  Verkauf), `app/api/admin/booking/[id]/send-email/route.ts` (manueller
  PDF-Versand aus den Buchungsdetails) und `lib/email.ts`
  (Rechnungs-Anhang der Buchungsbestätigung — dort wird zusätzlich
  `customerAddress` mit dem Personennamen gefüllt, das Feld war in dieser
  PDF-Variante vorher leer). **Bei künftigen Änderungen am
  Rechnungsempfänger alle drei pflegen.**
- **`build-invoice-data.ts` lädt das Profil jetzt einmal** (`company_name` +
  Adresse in EINER Abfrage) statt nur im Adress-Fallback — mit defensivem
  Retry ohne `company_name`, sonst würde ein Schema-Fehler bei fehlender
  Migration auch die Fallback-Adresse verlieren.
- **Fingerprint-Folge:** `lib/invoice-versions.ts` nimmt `customerName` +
  `customerAddress` in den Fingerprint. Bei einer Buchung eines Kunden **mit**
  Firma erzeugt die nächste Bearbeitung einmalig eine zusätzliche
  Rechnungsversion — gewollt, die Rechnung sieht ja tatsächlich anders aus.
- **Defensiv ohne Migration:** Signup-Upsert und Admin-PATCH entfernen die
  Spalte bei einem Schema-Fehler und speichern den Rest (der Admin bekommt
  dabei den Hinweis-Toast „…aber die Firma nicht"); das Konto-Profil retryt
  **gestuft** (erst ohne `company_name`, dann ohne die abweichenden Adressen —
  sonst würde eine fehlende company-Spalte die `delivery_*`/`billing_*`-Werte
  stillschweigend verschlucken); die Rechnungs-Pfade behandeln die fehlende
  Spalte als „keine Firma".
- **Bewusst NICHT im Scope:** Lieferadresse/Versandetikett (dafür gibt es
  bereits die abweichende Lieferadresse mit eigenem Namensfeld,
  `profiles.delivery_name`), USt-IdNr. des Kunden + Reverse-Charge,
  Firmenname in der Kundenliste `/admin/kunden` (deren Spalten-Select hat
  einen zweistufigen Fallback, der dafür umgebaut werden müsste — damit ist
  die Liste auch **nicht nach Firmennamen durchsuchbar**), und der Mietvertrag
  (läuft weiter auf die natürliche Person, die ihn unterschreibt).
- **Go-Live TODO:** siehe „Noch offen".

### Konto-Feedback schreibt in `beta_feedback` (Fix, Stand 2026-06-10)
`/konto/feedback` → „Feedback senden" lieferte „Feedback konnte nicht gesendet
werden", weil `POST /api/feedback` in eine Tabelle `feedback` schrieb, die **nie
per Migration angelegt** wurde (500 beim Insert). Fix: die Route schreibt jetzt
in die **live existierende `beta_feedback`-Tabelle** (`answers =
{ q_konto_feedback: <text>, source: 'konto' }`, `tester_email` = User-Mail,
`tester_name` best-effort aus `profiles.full_name`). Konto-Feedback erscheint
damit unter **`/admin/beta-feedback`** — die Admin-Ansicht rendert den Freitext
über den neuen `ALL_QUESTIONS`-Eintrag `q_konto_feedback` (Typ `text`). Keine
neue Migration nötig. NPS-/Sterne-/Choice-Auswertungen ignorieren Konto-Feedback
(keine passenden Keys), nur der Gesamt-Zähler steigt.

### Preise
30-Tage-Preistabelle pro Produkt + Formel für 31+ Tage, alles in admin_config

### Frühbucherrabatt — frei staffelbarer Vorlauf-Rabatt (Stand 2026-06-20)
Neuer Kundenrabatt-Typ auf `/admin/rabatte`: Bucht ein Kunde X Wochen vor
Mietbeginn, bekommt er X % Rabatt. Frei staffelbar (mehrere Stufen `ab N Wochen
→ P %`, höchste passende gewinnt) — exakt das Muster der Mengenrabatte/
Treuerabatte. Stapelt sequenziell mit den anderen Auto-Rabatten.
- **Config-Key** `admin_config.early_bird_discounts` =
  `EarlyBirdDiscount[]` (`{ min_weeks, discount_percent, label }`), Default
  leer = aus. Verwaltet im neuen Abschnitt „Frühbucherrabatte" auf
  `/admin/rabatte` (gleiches „+ Stufe hinzufügen"-Muster).
- **Helper** in `lib/price-config.ts` (dependency-frei): `weeksUntil(rentalFrom,
  now?)` (volle Wochen Vorlauf, Berlin-Tagesgrenze, negativ→0) +
  `calcEarlyBirdDiscount(weeksBefore, discounts)` (höchste passende Stufe).
  `/api/prices` liefert `earlyBirdDiscounts` mit (no-store).
- **Stacking — ADDITIV auf den Originalpreis (Stand 2026-06-20):** Alle
  Auto-Rabatte (Produktaktion + Mengenrabatt + Frühbucher + Treuerabatt) werden
  **jeweils als Prozent des Originalpreises** gerechnet und **summiert** — NICHT
  mehr sequenziell auf dem Restbetrag. Beispiel: Aktion 25% + Frühbucher 5% =
  **30%** (vorher 28,75%). In `app/checkout/page.tsx` ist die Basis von Mengen-/
  Frühbucher-/Treuerabatt auf `cartTotal` umgestellt; Summe der Auto-Rabatte +
  Coupon ist auf `cartTotal` gedeckelt (Prozente könnten sonst >100% ergeben).
  Im Einzel-Buchungsflow (`calcBreakdown`) ist die Frühbucher-Basis
  `rentalPrice + accessoryPrice` (Originalpreis, additiv zur Produktaktion). Der
  Coupon bleibt die letzte Schicht auf dem Restbetrag (`afterAutoDiscounts`).
  Eine `not_combinable`-Aktion (`actionBlocksAutoDiscounts`) bzw. ein
  `not_combinable`-Coupon nullt weiterhin ALLE Auto-Rabatte (Mengen/Frühbucher/
  Treue) — zum Kombinieren darf die Aktion das Exklusiv-Häkchen nicht haben.
  ⚠️ Diese Umstellung ändert auch das bestehende Mengen-/Treuerabatt-Verhalten
  (vorher Restbetrag, jetzt additiv) — bewusst so gewählt.
- **Server-Floors discount-aware:** `checkout-intent` + `create-payment-intent`
  prüfen nicht mehr pauschal „amount ≥ 50% Liste", sondern
  `floor = max(5% Liste, Liste − gemeldete Rabatte − 1 €)` — sonst würde ein
  additiver Gesamtrabatt >50% die Zahlung fälschlich ablehnen. confirm-cart
  (95%-Per-Feld-Cap + Stripe-verbindliche Skalierung) bleibt der finale Guard.
- **Geltungsbereich:** Warenkorb-Checkout (`app/checkout/page.tsx`,
  kleinster Vorlauf aller Positionen; fließt in die kombinierte „Rabatt"-
  Zeile) UND Einzel-Buchungsflow (`app/kameras/[slug]/buchen/page.tsx`
  `calcBreakdown`, eigene „Frühbucherrabatt"-Zeile; im Angebots-Modus aus,
  Basis Miete+Zubehör — Haftung/Versand außen vor). Die
  Warenkorb-Übersichtsseite (`/warenkorb`) zeigt wie bisher nur Produktrabatte.
- **Server-Persistenz** in eigener Spalte `bookings.early_bird_discount`
  (Migration `supabase/supabase-bookings-early-bird-discount.sql`, additiv,
  KEINE neue Tabelle): confirm-cart (pro Periode skaliert, im per-Feld-95%-Cap),
  confirm-booking (aus Stripe-Metadata `early_bird_discount`), stripe-webhook
  (beide Pfade, Race/Fallback). Alle Inserts haben defensiven Retry ohne die
  Spalte, falls Migration noch nicht durch ist (Buchung bleibt erhalten, Wert
  nur nicht separat). checkout-intent reicht den Kontext verbatim durch.
  `create-payment-intent` reicht die Metadata wie `product_discount` durch
  (geschützt durch den bestehenden 50%-Plausibilitäts-Floor; exakter
  Server-Recompute der Wochen ist — wie bei product_discount im Einzelflow —
  künftige Härtung).
- **Go-Live TODO:** Migration `supabase/supabase-bookings-early-bird-discount.sql`
  ausführen + unter `/admin/rabatte` Stufen anlegen (sonst Feature inaktiv).

### Gutschein-Gültigkeit tag-genau + relative Dauer (Stand 2026-06-15)
`/admin/gutscheine`: „Gültig ab" / „Gültig bis" sind jetzt **reine
Datumsfelder** (`type="date"`, keine Uhrzeit mehr — vorher `datetime-local`).
Beim Speichern wird „Gültig ab" auf Tag-Beginn (`00:00:00`), „Gültig bis" auf
Tag-Ende (`23:59:59`) geklemmt → der letzte Gültigkeitstag zählt voll mit
(Redemption-Check `valid_until < now` in `validate-coupon`). Zusätzlich neuer
Helfer **„oder Gültigkeit für X Tage/Wochen/Monate"**: Zahl + Einheit +
„Setzen"-Button berechnet das Enddatum ab „Gültig ab" (oder heute, falls leer)
und trägt es ins „Gültig bis"-Feld ein (Tag-Ende). Rein client-seitig — gespeichert
wird weiterhin ein absolutes `valid_until`-ISO, **keine API-/Schema-Änderung**
(`app/admin/gutscheine/page.tsx`).

### Wertgutschein mit Restguthaben — Geschenkkarten-Modell (Stand 2026-08-17)
Vorher wurde ein Festbetrags-Gutschein (`type='fixed'`) pro Bestellung auf den
Bestellwert gedeckelt (`Math.min(value, baseAmount)`) — ein ungenutzter Rest
verfiel ersatzlos (75-€-Gutschein, 40-€-Bestellung → 35 € waren weg). Jetzt
kann der Admin einen Festbetrags-Gutschein optional als **Geschenkkarte mit
Restguthaben** anlegen: der nicht ausgeschöpfte Betrag bleibt für die nächste
Bestellung erhalten, bis das Guthaben aufgebraucht ist.
- **Opt-in, nicht automatisch:** Aktiviert wird das Tracking nur explizit über
  die Checkbox „Restguthaben (Geschenkkarte)" bei `type='fixed'` in
  `/admin/gutscheine` — nicht automatisch für alle Festbetrags-Gutscheine.
  Grund: geteilte Rabattcodes (ein Code, viele verschiedene Kunden, z.B. eine
  „10 € off"-Aktion) sollen weiterhin ihr bisheriges Verhalten behalten (kein
  gemeinsam geteilter Guthaben-Topf über mehrere fremde Kunden hinweg).
- **DB:** Neue Spalte `coupons.remaining_value NUMERIC NULL`
  (Migration `supabase/supabase-coupons-remaining-value.sql`, idempotent).
  `NULL` = kein Guthaben-Tracking (altes Verhalten). Gesetzt (auch `0`) =
  Geschenkkarten-Modus aktiv. `data/coupons.ts` → `isBalanceCoupon(coupon)` =
  `type==='fixed' && remaining_value!=null`; `calcDiscount()` deckelt den
  Rabatt bei aktivem Guthaben zusätzlich auf `remaining_value` statt `value`.
- **Atomare Einlösung:** neue RPC `redeem_coupon_balance(p_code, p_amount)`
  (`FOR UPDATE`-Lock, analog zu `increment_coupon_if_available`) zieht den
  **tatsächlich verwendeten Betrag** vom Guthaben ab (`GREATEST(0, remaining −
  amount)`, nie negativ) und erhöht `used_count` fürs Reporting. Wird in
  `app/api/confirm-cart/route.ts` (Haupt-Checkout-Pfad) und im Stripe-Webhook
  (`handleCartBooking`, Race-Recovery-Fallback) aufgerufen — jeweils mit dem
  server-validierten, gegen den tatsächlich gezahlten Stripe-Betrag skalierten
  Coupon-Anteil (`r_discountAmount` bzw. `sCouponDiscount`), nicht mit dem
  ungeprüften Client-Wert. Der bestehende Floor-Check in `confirm-cart`
  (Preis-Plausibilität) deckelt `validatedDiscountCents` bei Guthaben-Coupons
  zusätzlich auf `remaining_value` — ein Kunde kann also serverseitig nie mehr
  abziehen, als noch auf der Karte übrig ist.
- **`once_per_customer` entfällt bei aktivem Guthaben** (in `validate-coupon`
  UND im `confirm-cart`-Pre-Check) — der ganze Sinn einer Geschenkkarte ist die
  Wiederverwendung über mehrere Bestellungen. Admin-UI deaktiviert die
  „Einmal pro Kunde"-Checkbox entsprechend mit Hinweistext, sobald Restguthaben
  aktiv ist. `max_uses`/`used_count` sind bei Guthaben-Coupons ebenfalls nicht
  mehr die Gate-Quelle — maßgeblich ist ausschließlich `remaining_value > 0`.
  `target_user_email` (Personalisierung) bleibt unverändert wirksam und
  unabhängig vom Guthaben-Flag.
- **Direkter Einzel-Buchungsflow (`/kameras/[slug]/buchen`) ist nicht
  betroffen** — echte Gutschein-Codes sind (wie zuvor) nur im Warenkorb-
  Checkout einlösbar; `confirm-booking` kennt nur den Aktions-Rabatt-Fallback
  (`productDiscountLabel`), keinen User-Coupon.
- **Admin-UI** (`/admin/gutscheine`): Checkbox „Restguthaben (Geschenkkarte)"
  bei `type='fixed'` (setzt `remaining_value = value` beim Aktivieren, danach
  frei editierbares Feld — z.B. für manuelles Aufladen/Korrigieren). Listen-
  Zeile zeigt zusätzlichen Badge „Restguthaben: X € / Y €". Statistik „Im
  Umlauf" wertet bei Guthaben-Coupons `remaining_value > 0` statt `max_uses`.
- **Kunden-Checkout:** Nach Anwenden eines Guthaben-Gutscheins zeigt
  `/checkout` einen Hinweis „Restguthaben nach dieser Bestellung: X €" bzw.
  „Damit ist das Guthaben vollständig aufgebraucht."
- **Go-Live TODO:** Migration `supabase/supabase-coupons-remaining-value.sql`
  ausführen. Ohne sie läuft alles wie zuvor weiter (Checkbox speichert defensiv
  nicht — POST/PUT retryen ohne die Spalte; Einlösung fällt in `confirm-cart`
  nie auf die alte `increment_coupon_if_available`-RPC zurück, sondern meldet
  bei fehlender RPC eine Admin-Notification zur manuellen Korrektur statt das
  Guthaben stillschweigend falsch zu verbuchen).
- ⚠️ **Bugfix 2026-09-02:** Solange die Migration fehlte, liess sich
  **gar kein** Gutschein mehr anlegen — die POST-Route schickte
  `remaining_value` bei jedem Insert mit (auch als `null` bei Prozent-
  Gutscheinen), und der defensive Retry haengte an
  `remainingValueToStore != null`, griff also genau dort nicht. Die Spalte
  wird jetzt nur noch bei tatsaechlich gesetztem Restguthaben mitgeschickt
  (sonst greift der DB-Default NULL), der Retry am Inhalt des Insert-Objekts.
  **Merksatz:** bei optionalen Spalten nie ein `null` mitschicken, wenn die
  Migration noch aussteht — PostgREST bricht auch daran ab.

### Aktion `not_combinable` — analog zu Coupons (Stand 2026-05-20)
Aktionen in `admin_settings.product_discounts` (JSON-Array) haben jetzt ein optionales `not_combinable: boolean`-Feld. Default `false` — bestehende Aktionen verhalten sich wie bisher.

**Wirkung:** Wenn eine Aktion mit `not_combinable=true` greift (egal ob Item-Level via `getDiscountMatchesForItem` oder Cart-Level via `applies_to_cart`), werden **Mietdauer-Rabatt + Stammkunden-Rabatt** für die ganze Buchung auf 0 gesetzt. Coupon-Rabatte sind unabhaengig (haben eigenen `not_combinable`-Schalter).

**Hintergrund:** Vorher stapelten alle vier Rabatt-Schichten seriell (Aktion → Mietdauer → Loyalty → Coupon). Eine „50 %-Aktion" auf einen Stammkunden ergab in Wirklichkeit ~64 % Rabatt (50 % Aktion + ~28 % Loyalty auf den Rest). Mit dem Schalter kann der Admin eine Aktion als **exklusiv** markieren — 50 % bedeutet dann genau 50 %.

- **Helper:** `hasActiveNotCombinableDiscount(cartTotalNetItems, itemDiscountAmount, cartLevelDiscountAmount, productDiscounts)` in `lib/price-config.ts`. Genutzt im Checkout (`app/checkout/page.tsx:471`) zur einheitlichen Auswertung. Kartoffel-Level: hoechste Aktion gewinnt — wenn die `not_combinable` ist, greift's. Item-Level: greift jede aktive `not_combinable`-Aktion, sobald irgendein Item-Rabatt > 0.
- **Admin-UI:** Checkbox „Nicht mit Mietdauer- und Stammkunden-Rabatt kombinierbar" in `/admin/rabatte` direkt unter „Auf Warenkorb-Gesamt anwenden" (Aktion-Editor).
- **Server:** Keine Migration, kein API-Change — das JSON-Array wird ueber `/api/admin/config?key=product_discounts` generisch gespeichert. `confirm-cart` nimmt die vom Frontend errechneten Werte; der bestehende ~70 %-Plausibilitaets-Floor (Sweep 7 #10) bleibt aktiv.

#### Cart-Level-Aktionsname zeigte abgelaufene Aktion (Stand 2026-05-31)
Im Warenkorb (`app/warenkorb/page.tsx`) und im Einzel-Buchungsflow
(`app/kameras/[slug]/buchen/page.tsx`) wurde der **Name** der greifenden
Cart-Level-Aktion (`applies_to_cart=true`) ueber
`productDiscounts.find(d => d.applies_to_cart)` ermittelt — also die ERSTE
Cart-Aktion im Array, **ohne Gueltigkeitspruefung**. Folge: bei zwei
Cart-Aktionen (z.B. abgelaufene „Release50" zuerst im Array + aktive
„Festival25") zeigte das Label „Release50", obwohl der Rabattbetrag korrekt
von „Festival25" stammte (`calcCartLevelDiscount` filtert Gueltigkeit, der
`find`-Label-Pfad nicht). Fix: neuer Helper `getWinningCartLevelDiscount(cartTotal,
discounts)` in `lib/price-config.ts` spiegelt die Auswahllogik von
`calcCartLevelDiscount` (gueltig via `isWithinValidity` + hoechster Betrag) und
liefert die tatsaechlich greifende Aktion fuer das Label. Betraege unveraendert,
keine Migration. Item-Level-Labels waren nie betroffen (laufen ueber das
validity-gefilterte `getDiscountMatchesForItem`).

### Kaution & Haftungsschutz
- Gegenseitig ausschließend pro Produkt
- Globaler Modus in `admin_settings.deposit_mode`: 'kaution' | 'haftung' (kein 'both' mehr)
- Haftungsschutz-Preise gestaffelt: Basispreis (1-7 Tage), +Aufschlag pro weitere Woche
- Standard: 15€ Basis +5€/Woche, Premium: 25€ Basis +10€/Woche
- **Eigenbeteiligung pro Kategorie:** `HaftungConfig.eigenbeteiligungByCategory` (z.B. action-cam: 200€, 360-cam: 300€)
  - `getEigenbeteiligung(config, category)` Helper in `lib/price-config.ts`
  - Admin: `/admin/preise/haftung` → Kategorie-Tabelle
  - Buchungsflow: Zeigt kategorie-spezifische Eigenbeteiligung
  - Vertrag: Dynamischer Wert statt hardcoded 200€
- Kamera-Editor zeigt nur relevante Optionen basierend auf globalem Modus

### PDF-Dokumente (DIN A4)
- **Gemeinsames Logo (Stand 2026-05-17):** `lib/pdf/common.tsx` exportiert `<PdfLogo width height />` (Marken-Kameraicon, Cyan/Navy) + `PDF_NAVY`/`PDF_CYAN`. Genutzt von weekly-report / legal / haftungsbedingungen / packlist / contract-template (vorher 5× inline-SVG-Kopie, pixel-identisch dedupliziert). **Bewusst NICHT zentralisiert:** Header-/Footer-Balken (Style-Werte weichen pro Template ab) und das schwarz/weiße Rechnungs-Logo (`lib/invoice-pdf.tsx` — eigenständige B/W-Variante laut Design-Regel).
- **Alle PDFs nutzen explizite Seitengröße:** `size={[595.28, 841.89]}` (exakt DIN A4 in Punkten)
- **Content-Disposition: inline** + **Content-Length** Header für korrekte Anzeige/Druck
- **Rechnungs-PDF** (`lib/invoice-pdf.tsx`):
  - Schlichtes Schwarz/Weiß-Design, keine farbigen Balken/Flächen
  - Nur Farben: #000000, #1a1a1a, #6b7280, #d1d5db, #ffffff
  - Header: "cam2rent" (20pt Bold) links, "Rechnung" (20pt Regular) rechts
  - Adressen zweispaltig: Empfänger links, Steller rechts
  - Empfänger-Adresse zeilenweise: Name, Straße, PLZ Stadt
  - Meta dreispaltig: Rechnungsdatum, Buchungsnummer, Leistungszeitraum
  - Tabelle ohne farbigen Header, schwarze Unterstreichung, keine Zebra-Streifen
  - Gesamtbetrag rechtsbündig (12pt fett), kein Balken
  - Steuerhinweis als einfacher Text direkt unter Gesamtbetrag
  - Bei unbezahlt: Bankdaten (ohne Box) + QR-Codes nebeneinander (Banking + PayPal, Schwarz/Weiß)
  - Payment-Status-Erkennung: `UNPAID` in payment_intent_id ODER `payment_status` Spalte ODER "Überweisung ausstehend" in Notizen
  - **Positionen zu echten Katalogpreisen (Stand 2026-05-19):** Frueher verteilte das PDF den schon rabattierten `priceAccessories` proportional auf die Zeilen → sinnlose Einzelpreise (Stativ 7,90 € erschien als 2,23 €, Floating Stick 9,90 €×2 als 4,45 €). Jetzt: neuer Shared-Helper `lib/invoice-lines.ts` → `computeInvoiceLines(supabase, booking)` baut die Zeilen aus echten Katalogpreisen. Kamera = `price_rental / Anzahl Kameras` (gleiche Modellnamen zu 1 Zeile gruppiert, Menge=Stück). Zubehoer = `verifyAccessoryPrice()` (`lib/booking/verify-accessory-price.ts`, gleiche Logik wie Checkout: flat→`price`, sonst `price*Tage`) → pro Position `unit_price`/`qty`/`line_total`. Tabelle hat neue Spalte **Einzelpreis** (`colUnit`): `Pos | Beschreibung | Menge | Einzelpreis | Gesamt`. Versand + Haftungsschutz sind KEINE Positionszeilen mehr.
  - **Summen-Block (Reihenfolge):** Zwischensumme (Σ Positionen, Katalog, vor Rabatt) → Rabatt (mit Coupon-Code-Label) → Haftungsschutz → Versand → Gesamtbetrag. **Gesamtbetrag = `booking.price_total` (unveraendert, == bezahlter Betrag).** Der Rabatt ergibt sich als Differenz `zwischensumme + haftung + versand − price_total` → bei normalem Gutschein exakt der Coupon-Rabatt, bei Set-Bundle/manueller Preis-Anpassung schluckt die Zeile die Differenz, sodass die Rechnung IMMER aufgeht. Falls Katalog < bezahlt (manueller Aufpreis): Zeile „Anpassung: +X“ statt negativem Rabatt.
  - **3 Aufrufer** nutzen den Helper: `/api/invoice/[bookingId]`, `/api/admin/booking/[id]/send-email`, `lib/email.ts` (Buchungsbestaetigung, laedt Booking defensiv per `bookingId`). `InvoiceData` hat zwei neue optionale Felder `cameraLines`/`accessoryLines`; ohne sie greift im PDF der alte Fallback-Pfad (keine Regression fuer Altaufrufer).
  - **Rechnungs-Versionierung + „Rechnungsanpassung“ (Stand 2026-05-19):** Jede Fassung der Kundenrechnung wird intern **unveränderlich archiviert** (Snapshot + PDF). Migration `supabase/supabase-invoice-versions.sql` legt Tabelle `invoice_versions` an (id, booking_id, invoice_number, version_number, is_current, lines JSONB inkl. `fingerprint`, gross/net/tax, reason, trigger_source, pdf_path, sent_to_customer_at/email; RLS no-UPDATE/DELETE außer service-role, partial-unique `(booking_id) WHERE is_current`). Neuer Builder `lib/build-invoice-data.ts` → `buildInvoiceData(supabase, booking)` ist jetzt die **einzige Quelle** für `InvoiceData` (Steuer+Adresse+Zeilen+EPC-QR) — `/api/invoice/[bookingId]` wurde darauf umgestellt (reine Extraktion, byte-gleich). `lib/invoice-versions.ts` → `snapshotInvoiceVersion(supabase, bookingId, {reason, triggerSource, previousBooking, request})` ist **non-blocking** (fängt alle Fehler selbst ab — eine Buchungsänderung darf nie an der Versionierung scheitern), eingehängt am Ende der erfolgreichen Zweige `accessory_edit` + `booking_edit` (`app/api/admin/booking/[id]/route.ts`) und in `app/api/confirm-extension/route.ts`. **Lazy-Baseline:** existiert noch keine Version, wird v1 aus `previousBooking` (= Zustand VOR der Änderung) erzeugt, dann v2 aus dem frischen Stand — so ist die „Vorher“-Fassung auch für Altbuchungen erhalten. **Dedupe** über `fingerprint` (Zeilen+Summen+Zeitraum): keine neue Version bei nicht-rechnungsrelevanten Edits. PDF (`lib/invoice-pdf.tsx`) bekam optionale Felder `adjustmentVersion`/`adjustmentReason`/`replacesDate`: ab v≥2 Titel **„Rechnungsanpassung“** + „Anpassung Nr. X · ersetzt die Fassung vom …“, **gleiche Rechnungsnummer** (GoBD-Nummern bleiben laut Projektregel unangetastet). Versand **bewusst manuell**: `GET/POST /api/admin/booking/[id]/invoice-versions` (GET = Liste + frische Signed-URLs, POST = aktuelle/gewählte Fassung als `sendInvoiceAdjustment`-Mail, emailType `invoice_adjustment`, setzt sent_to_*; defensiver 503 bei fehlender Migration). Admin-UI: Section **„Rechnungsversionen“** (`InvoiceVersionsPanel` in `/admin/buchungen/[id]`, erscheint erst ab ≥2 Fassungen) mit PDF-Download je Fassung + Senden/Erneut-Senden-Button. Buchhaltungs-`invoices`/`credit_notes` + Stripe-Zahlung/Refund **nicht** angefasst (steuerliche Korrektur weiter über Gutschrift-Workflow). Audit: `booking.invoice_version`, `booking.invoice_send`.
- **Mietvertrag-PDF** (`lib/contracts/contract-template.tsx`):
  - React-PDF Template mit den Vertragsparagraphen aus der DB (autoritativ; hardcoded `getParagraphen()`-Fallback ist ALT-Nummerierung, siehe Compliance-Hinweis oben)
  - Dynamischer Seitenumbruch (eine Page mit `wrap`), kein festes Seitenlayout mehr
  - Footer mit automatischen Seitenzahlen (`render={({ pageNumber, totalPages })`)
  - `getParagraphen(eigenbeteiligung)` — Funktion statt Konstante (§7 dynamisch)
  - **Vertragsparagraphen aus DB:** `admin_settings.contract_paragraphs` (JSON) überschreibt hardcoded Paragraphen, editierbar unter `/admin/legal/vertragsparagraphen`
  - **Zubehör-Namen aufgelöst:** `generate-contract.ts` löst IDs über `accessories` + `sets` Tabelle in lesbare Namen auf
  - Signatur: Canvas oder getippter Name
  - Signatur-Block: `wrap={false}` verhindert Seitenumbruch mitten im Block
  - SHA-256 Hash des Vertragstexts
- **Packliste-PDF** (`lib/packlist-pdf.tsx`): DIN A4, inline-Anzeige

### Übergabeprotokoll + Versand-Packliste (HTML-Dokumente)
- HTML-Dokumente via `window.open()` in `/admin/buchungen/[id]`
- **Kompakt für DIN A4:** Schriftgrößen 9pt Body, 14pt Titel, Seitenränder 12mm
- **Zubehör automatisch aufgelöst:** Sets werden in Einzelteile aufgelöst (Set-Name als Header + alle Zubehörteile mit Namen)
- Zubehör-IDs → lesbare Namen via Sets-API + Accessories-API
- Übergabeprotokoll: Vermieter/Mieter nebeneinander, Checkboxen kompakt
- Packliste: Info-Blöcke nebeneinander, Zustand+Verpackung zusammengefasst

**Auto-Status „abgeholt" nach Abschluss (Stand 2026-06-20):** Sobald das Übergabeprotokoll erfolgreich gespeichert ist (beide Signaturen + Foto), setzt `POST /api/admin/handover/[bookingId]` den Buchungsstatus automatisch auf **`picked_up`** („abgeholt"). Atomarer Guard `.in('status', ['confirmed','awaiting_pickup'])` — überschreibt also NICHT einen bereits weiter fortgeschrittenen Status (picked_up/completed/returned/cancelled/damaged/shipped/delivered). Best-effort (Fehler lässt das gespeicherte Protokoll unberührt). Antwort + Audit (`booking.handover_completed`) enthalten `statusUpdated`/`statusSetToPickedUp`. Kein neuer Spalten-Timestamp (`bookings.status` ist plain TEXT, es gibt kein `picked_up_at`).

### Übergabe: „Ort der Übergabe" als anhakbare Adress-Auswahl (Stand 2026-07-31)
Das Feld „Ort der Übergabe" in Schritt 1 der Übergabe/Abholung
(`/admin/buchungen/[id]/uebergabe`) war ein reines Textfeld. Jetzt erscheinen
hinterlegte Adressen als **anhakbare Checkbox-Auswahl** (kein Dropdown) — anhaken
setzt `location`, erneutes Anhaken leert es; ein Freitextfeld darunter bleibt für
abweichende Adressen (die Checkboxen entkoppeln automatisch, sobald der Freitext
nicht exakt einer gespeicherten Adresse entspricht). `canProceedFromStep1` bleibt
unverändert (`location.trim().length > 0`).
- **Speicherung:** `admin_settings.handover_addresses` = `string[]` (generisch über
  `GET/POST /api/admin/settings`, kein neues Schema/keine Migration).
- **Verwaltung:** neue Section `components/admin/HandoverAddressesSection.tsx`
  (beliebig viele Adressen hinzufügen/entfernen/speichern), gerendert in
  `components/admin/EinstellungenAllgemein.tsx` (Einstellungen → Allgemein, „Sektion
  6b"). Exportiert `normalizeHandoverAddresses(value)` (Array / JSON-String / null →
  `string[]`), das der Übergabe-Wizard zum Laden wiederverwendet.
- **Default:** solange noch nie gespeichert wurde, wird `BUSINESS.fullAddress`
  vorgeschlagen (im Settings-Editor UND als einzige Haken-Option in der Übergabe).

### Abholung durch eine dritte Person (nicht der Kunde) (Stand 2026-08-01)
Holt jemand anderes als der Kunde die Kamera ab (Ehepartner, Kollege, Bote), kann
der Admin das im Übergabe-Wizard (`/admin/buchungen/[id]/uebergabe`) im Mieter-
Schritt (Schritt 3) dokumentieren. **Rechtlicher Rahmen:** Der Kunde bleibt
Vertragspartner und Haftender — die dritte Person unterschreibt nur den Erhalt.
**Keine Migration** — `bookings.handover_data` ist freies JSONB, das neue Feld
`pickup` hängt sich additiv dran.
- **UI:** Neuer Umschalter „Abholende Person ist nicht der Kunde"
  (`ThirdPartyPickupBlock`) über dem Namensfeld im Mieter-Signatur-Schritt.
  Aktiv → drei Felder: **Verhältnis zum Kunden** (optional, Freitext), Pflicht-
  Häkchen **„Vollmacht des Kunden liegt vor"** + **„Ausweis der abholenden Person
  geprüft"**. Beim Aktivieren wird das Namensfeld geleert (falls es noch der
  Kundenname war) → Admin trägt die abholende Person ein; Titel/Label des Schritts
  wechseln auf „Unterschrift abholende Person" / „…der abholenden Person".
- **Gate:** „Speichern" bleibt gesperrt, bis bei aktivem Dritte-Person-Modus
  **beide** Pflicht-Häkchen gesetzt sind (zusätzlich zu Name + Unterschrift).
- **Server** (`POST /api/admin/handover/[bookingId]`): erzwingt bei
  `pickup.byThirdParty` Vollmacht **und** Ausweisprüfung (sonst 400), sanitisiert
  + speichert `handover_data.pickup = { byThirdParty, personName, relation?,
  powerOfAttorney, idChecked }`. `byThirdParty:false` (oder Feld fehlt) = Kunde
  holt selbst ab, Verhalten 1:1 wie zuvor. Audit `booking.handover_completed`
  enthält zusätzlich `pickupByThirdParty` + `pickupPersonName`.
- **Anzeige:** Das abgeschlossene Protokoll (`DoneView`) zeigt bei Abholung durch
  Dritte einen amber Info-Block (abgeholt von / Verhältnis / Vollmacht ✓ /
  Ausweis ✓) und beschriftet die Signatur-Spalte „Abholende Person (i.A.)" statt
  „Mieter".
- **Bewusst NICHT:** kein separater Ausweis-Upload der dritten Person (nur
  Bestätigung „geprüft"), keine strukturierte Vollmacht-Datei — der Admin prüft
  physisch vor Ort. Kann bei Bedarf später ergänzt werden.

### Pflicht-Fotos bei Übergabe + Versand: Gesamtbild + jede Kamera vorne/hinten (Stand 2026-09-13)

Vorher war bei der **Übergabe** (`/admin/buchungen/[id]/uebergabe`, Schritt 1)
und in der **Verpackungskontrolle** (`/admin/versand/[id]/packen`, Schritt 2)
jeweils genau EIN Foto Pflicht. Für die Zustandsdokumentation reicht das nicht:
bei einem späteren Schaden lässt sich daraus nicht belegen, in welchem Zustand
eine bestimmte Kamera rausgegangen ist. Jetzt sind es in beiden Workflows

> **1× Gesamtfoto von allem, was rausgeht + pro Kamera je ein Foto von VORNE
> und von der RÜCKSEITE** (= `1 + 2 × Anzahl Kameras`), dazu beliebig viele
> freiwillige Zusatzfotos.

- **Slot-Logik zentral + pure:** `lib/photo-slots.ts` → `buildPhotoSlots(cameras)`
  erzeugt die Positionen (`overview`, `cam<i>_front`, `cam<i>_back`) inkl.
  Titel/Hinweis/Seriennummer; dazu `parseStoredPhotos`, `storedPhotoFromSlot`,
  `overviewPhotoPath`, `collectPhotoPaths`, `missingPhotoTitles`. Keine DB, kein
  React → im Browser UND serverseitig nutzbar, 18 Unit-Tests
  (`lib/__tests__/photo-slots.test.ts`).
  ⚠️ **Maßgeblich ist IMMER die Server-Seite:** beide Routen bauen die Slot-Liste
  aus `resolveBookingCameras(booking)` neu auf und vertrauen NICHT dem Request —
  ein manipulierter Client kann die Pflichtfotos nicht wegdefinieren. Die
  UI-Liste ist nur die Anzeige (aus `booking.cameras_resolved`, gespeist vom
  **selben** Resolver → gleiche Anzahl, kein Auseinanderlaufen).
  Ohne auflösbare Kamera (kaputte/leere Daten) bleibt defensiv nur das
  Gesamtfoto übrig — die Übergabe scheitert nie an einer Datenlücke.
- **Geteilte UI** `components/admin/PhotoSlotUploader.tsx`: pro Position eine
  Karte mit „📷 Foto aufnehmen" (`capture="environment"` → direkt die
  Rückkamera) und „🖼 Galerie", Vorschau, Fortschrittszähler (`3/5`), Liste der
  noch offenen Positionen. Darunter „Weitere Fotos (optional)" (max 10).
  Vorschau über `createObjectURL` statt FileReader/Base64 — bei mehreren 5-MB-
  Handyfotos sonst unnötiger Speicher-Blowup.
  ⚠️ Der Vorschau-Hook hat bewusst **keinen** „schon gesehen"-Ref-Guard: unter
  React StrictMode läuft der Effekt doppelt, ein Guard würde die Object-URL im
  ersten Durchlauf freigeben und im zweiten keine neue erzeugen → leere Vorschau.
- **Geteilter Server-Upload** `lib/photo-slot-upload.ts` → `uploadPhotoSlots()`:
  sammelt erst alle Dateien ein und prüft die **Vollständigkeit, bevor** das
  erste Byte in den Storage geht (sonst lägen bei fehlendem Foto schon Dateien
  herum); dann pro Datei Größen- + **Magic-Byte**-Check (`isAllowedImage`) und
  Upload nach `<bookingId>/<timestamp>-<slot>.<ext>`. Schlägt ein Upload mitten
  in der Schleife fehl, werden die bereits hochgeladenen Dateien wieder entfernt
  (der Upload ist nicht transaktional). Feldnamen: `photo_<slotKey>` bzw.
  `photo_extra_<i>`; ein alter Client, der nur `photo` schickt, wird als
  Gesamtfoto gelesen und läuft dann in die klare Meldung „Es fehlen
  Pflicht-Fotos: …".
- **Client-Kompression** wurde aus der Übergabe-Seite nach
  `lib/compress-photo-client.ts` (`compressPhotoIfLarge`) gezogen und gilt jetzt
  auch für den Pack-Flow (der hatte **gar keine**). Bei 3+ Handy-Fotos wären das
  sonst schnell 20–40 MB pro Absenden → Abbruch auf Mobilfunk. Abgrenzung zu
  `lib/shrink-image-client.ts`: das ist der Beleg-/OCR-Pfad mit eigener
  Ziel-Byte-Logik (Claude-Vision-Limit) und bleibt bewusst getrennt.
- **Speicherung — Übergabe:** keine Migration nötig (`handover_data` ist freies
  JSONB). Neu `handover_data.photos = [{path, kind, title, cameraIndex?,
  cameraLabel?, unitId?}]`; `handover_data.photoPath` bleibt das **Gesamtfoto**
  (Rückwärtskompatibilität für Altbestand). Die Kamera-Liste wird **nach**
  `applyScannedUnits` gelesen, damit ein substituiertes Exemplar mit der
  richtigen `unit_id` am Foto hängt.
- **Speicherung — Versand:** Migration `supabase/supabase-pack-photos.sql`
  (idempotent, additiv) legt `bookings.pack_photos JSONB DEFAULT '[]'` an.
  `pack_photo_url` bleibt unverändert das **Gesamtfoto** — alle bestehenden
  Leser (photo-url-Route, Packliste-PDF, `pack-reset`, `resetPackWorkflow` in
  `booking/[id]` + `booking-postpone`) laufen damit 1:1 weiter.
  **Ohne die Migration** wird `pack_photos` beim Update defensiv gestrippt und
  einmal ohne die Spalte wiederholt; die Antwort trägt dann
  `warnings: ['migration_pending:pack_photos']` — alle Fotos liegen im Storage,
  nachvollziehbar ist aber nur das Gesamtfoto. **Der Versand wird nie blockiert.**
- **Anzeige:** `GET /api/admin/handover/[bookingId]/photo-url` und
  `GET /api/admin/versand/[id]/photo-url` liefern jetzt
  `{ url, photos: [{path, kind, title, cameraLabel?, url}] }` — `url` bleibt das
  Gesamtfoto (Altbestand + alte Consumer). Beide Seiten rendern daraus eine
  Galerie mit Beschriftung je Position.
- **Aufräumen:** `pack-reset` und beide `resetPackWorkflow`-Helfer löschen jetzt
  **alle** Fotos (`collectPhotoPaths` = Liste + Legacy-Einzelfeld, dedupliziert)
  — vorher wäre nur das Gesamtfoto entfernt worden und die Kamera-Fotos blieben
  als verwaiste Objekte im Bucket. Zusätzlich leert `clearPackPhotos()` die
  Liste in einem **eigenen** best-effort Update (nicht im Merge-Payload der
  Aufrufer — ein unbekanntes Feld würde dort sonst den fachlich wichtigen
  Update mitreißen); sonst zeigte die Liste nach einem Reset auf gelöschte
  Dateien. `pack_photos` wird in den Helfern **defensiv nachgeladen**
  (`loadPackPhotosRaw`), damit die bestehenden expliziten Selects der Aufrufer
  unangetastet bleiben.
- **Packliste-PDF** zeigt bei mehreren Fotos „(N Fotos: Gesamtaufnahme +
  Kameras vorne/hinten)". Die Fotos selbst landen weiterhin NICHT im PDF
  (Datenschutz + Dateigröße), nur der Nachweis-Haken + Pfad.
- **Multi-Kamera-Migration:** beide Routen lesen `bookings.cameras` mit
  **Select-Retry ohne die Spalte** (die Migration steht laut „Noch offen" aus) →
  `resolveBookingCameras` fällt dann auf den `product_name`-Komma-Split zurück.
  Eine 2-Kamera-Buchung verlangt also auch ohne die Migration 5 Fotos.
- **Go-Live TODO:** siehe „Noch offen".

### Übergabeprotokoll-Wizard mit Scanner (Stand 2026-05-16)
Die digitale Übergabe-Seite `/admin/buchungen/[id]/uebergabe` (4-Schritt-Wizard: Zustand → Vermieter → Mieter → Fertig) nutzt in Schritt 1 jetzt denselben Scanner-Workflow wie das Versand-Packen. Statt der reinen Checkbox-Liste: `<ScannerBar>` + `<ItemList>` (gruppiert, Mengen-Counter) + `<SerialScanner continuous>` + `<ScannerLiveList>` aus `components/admin/scan-workflow.tsx`. Kamera-Seriennummer / Zubehör-Exemplar-Code wird gescannt → Slot automatisch abgehakt, Toast-Feedback (grün/amber/rot), Auto-Close wenn alle scanbaren Stücke erfasst sind, Substitution erlaubt (analog Pack-Schritt 1). `bookingToScanInput()` setzt `skipReturnLabel: true` (Abholung → kein Rücksendeetikett). Manuelles Abhaken per Klick auf die Item-Zeile bleibt parallel möglich.

**Scanned-Units-Persistierung (Stand 2026-05-16):** Die Übergabe sendet jetzt — wie der Versand-Pack-Flow — die tatsächlich gescannten Unit-IDs (`scannedUnits: {cameraUnitId, accessoryUnitIds}`) im `data`-JSON ans Backend. `POST /api/admin/handover/[bookingId]` ruft `applyScannedUnits()` aus `lib/scan-substitutions.ts` auf, bevor `handover_data` geschrieben wird (reihenfolge-egal, idempotent, best-effort). Damit wird bei Abholung `bookings.unit_id` / `bookings.accessory_unit_ids` auf das tatsächlich übergebene physische Exemplar umgeschrieben (inkl. Substitution) — relevant für die exemplar-genaue Schadensabwicklung. `handover_data` selbst speichert weiterhin nur `items: [{name, ok}]`; die Unit-IDs landen ausschließlich über `applyScannedUnits` in den Buchungs-Spalten.

**Scan-Match-Fixes (Stand 2026-05-16):** Zwei Bugs, die dazu führten, dass der Pack-/Übergabe-Scanner Codes als „unbekannt" abwies, obwohl sie im System sind:
1. **cam2rent-QR ist eine URL:** Die Inventar-Etiketten (`/admin/preise/kameras/[id]/qr-codes` + `/admin/zubehoer/[id]/qr-codes`) kodieren `https://cam2rent.de/admin/scan/<code>`, kein nacktes Kürzel. `normalizeCode()` in `components/admin/scan-workflow.tsx` UND in `app/api/admin/scan-lookup/route.ts` zieht jetzt per Regex `/\/admin\/scan\/([^/?#]+)/` den `<code>`-Teil raus (URL-decoded), bevor normalisiert wird.
2. **Lookup ignorierte `label`:** Der QR wird bevorzugt aus `product_units.label` erzeugt (Fallback `serial_number`), und `/admin/scan/[code]` löst auch zuerst über `label` auf. `scan-lookup` matchte aber nur `serial_number`. Jetzt: `.or(serial_number.ilike.<code>,label.ilike.<code>)`, `serial_number`-Rückgabe fällt auf `label` zurück. Gilt für Pack- UND Übergabe-Scanner (gemeinsame Lib).

### Paketgewicht im Pack-Workflow → Versandetikett (Stand 2026-05-18)
Packer/Kontrolleur erfassen beim Packen das ungefähre Paketgewicht; es befüllt das Sendcloud-Etikett vor (vorher immer 0,5-kg-Default). Das Gewicht wird **automatisch aus den hinterlegten Einzelgewichten vorgeschlagen** (Kamera-Produkt-Spec `weight` als Freitext „154g/0,2 kg" + `accessories.specs.weight_g` in Gramm × Menge + 300 g Verpackungs-Zuschlag).
- **Migration `supabase/supabase-bookings-pack-weight.sql`** (idempotent): `bookings.pack_weight_kg NUMERIC NULL`. Defensiver Code-Fallback: fehlt die Spalte, läuft der Pack-Flow weiter (Gewicht wird nur nicht persistiert; Pack-Route + Check-Route retryen ohne das Feld).
- **`lib/pack-weight.ts`** (pure): `parseWeightToGrams()` (Zahl=Gramm, String „154g"/„0,2 kg"), `computePackWeightKg()` (Summe + 300 g Buffer, kg auf 2 Dezimalstellen, min 0,1; **null** wenn KEIN Einzelgewicht hinterlegt → UI zeigt manuellen Default).
- **`GET /api/admin/booking/[id]`** liefert neu `pack_weight_estimate_kg` (Kamera-Gewichte via `getProducts()` Spec `weight`, Zubehör via `accessories.specs.weight_g` der Leaf-Positionen; Set-Container übersprungen, da Sub-Items expandiert). Defensiv: fehlende Specs → Anteil 0, komplett unbekannt → null. `pack_weight_kg` kommt über `select('*')` mit (sofern Migration durch).
- **Pack-UI** (`/admin/versand/[id]/packen`): Schritt 1 (Packer) hat Eingabefeld „Ungefähres Paketgewicht" vorbefüllt mit `pack_weight_kg ?? pack_weight_estimate_kg`, mit Vorschlags-Hinweis; Schritt 2 (Kontrolleur) hat dasselbe Feld editierbar (Korrektur). Beide senden `packWeightKg` (pack: JSON-Body, check: FormData). Kein Pflichtfeld — bewusst, weil der Vorschlag i. d. R. greift.
- **Etikett-Vorbefüllung**: `openLabelModal` auf `/admin/versand` lädt `/api/admin/booking/[id]` und prefillt `labelForm.weightKg` mit `pack_weight_kg ?? pack_weight_estimate_kg ?? 0.5` — im Etikett-Dialog weiter änderbar.

**Kamera-Scan zählt nicht hoch wenn legacy product_id fehlt (Stand 2026-05-18):** Bei Buchungen ohne zugewiesene Kamera-Unit (im WBW-Panel „Keine Seriennummer") lebt die physische Kamera oft in der neuen `inventar_units`-Welt. `scan-lookup` löste den Code zwar auf, berechnete `matchesBooking` für Kameras aber **nur** über `cameraUnit.product_id === booking.product_id`. Ist die legacy product_id nicht via `migration_audit` (`alte_tabelle='admin_config.products'` → `produkte`) mappbar, ist sie `''` → `matchesBooking=false` → der Scan wurde mit „Kamera wird nicht benötigt" abgewiesen, Counter zählte nie hoch. Fix: zusätzlicher **Namens-Match** — `scan-lookup` lädt `bookings.product_name` (kommagetrennt bei Multi-Kamera) + bei inventar-Auflösung `produkte.name` (Fallback für leeren `productName`), `matchesBooking = idMatch || nameMatch` (normalisiert: lowercase/trim/collapse-spaces). Strikt additiv — kann `matchesBooking` nur in mehr korrekten Fällen true machen, nie weniger; reiner ID-Pfad unverändert.

**Multi-Kamera-Scan zählt jetzt korrekt hoch (Stand 2026-05-18):** Gleiches Symptom wie beim Sammel-Zubehör, aber für Kameras: bei einer 2-Kamera-Buchung (`product_name` kommagetrennt, `bookings.cameras`-Migration noch nicht durch → nur die 1. Kamera hat `unit_id`/Seriennr aufgelöst) blieb die Position bei `1/2`. Ursache: der Kamera-Substitutions-Zweig in `applyScan` (`components/admin/scan-workflow.tsx`) war hart auf Slot `'camera'` verdrahtet (`if (checked['camera']) → schon abgehakt; return key:'camera'`) — der 2. Scan landete nie auf Slot `'camera::1'`. Fix: der Zweig sucht jetzt den **nächsten freien Kamera-Slot** aus `items` (`type==='camera' && !checked`), analog zur Zubehör-Substitution; alle Slots voll → „Alle Kameras schon abgehakt". Der lokale camHit-Pfad (Match per Seriennr pro Slot, greift wenn `cameras_resolved` Seriennr für alle Kameras liefert) bleibt unverändert. unitId-Dedup schützt weiter gegen doppeltes Scannen derselben physischen Kamera.

**Schnelle Folge-Scans hakten denselben Slot ab (Stand 2026-05-23):** Symptom: 2 Akkus mit eigenen QRs hintereinander gescannt → 1. Scan zählt 0/2 → 1/2, 2. Scan zeigt grünes „✓ Extra Akku ersetzt: BAT-INS-AKKUX5-04" (anderer Code als Scan 1!), Counter bleibt aber bei 1/2. Ursache: **stale Closure** in `components/admin/SerialScanner.tsx`. Der RAF-Detect-Loop wird in `useEffect` mit Dependency `[open]` einmalig gestartet (sonst würde der Kamera-Stream bei jedem Re-Render neu initialisiert). `handleDetected` ruft direkt `onResult(value)` auf — und friert dabei die `onResult`-Referenz der **ersten** Render-Iteration ein. Spätere Re-Renders erzeugen zwar eine neue `handleScan`-Instanz mit aktuellem `checked`-State, aber der Loop ruft weiter die alte auf, die `checked = {}` sieht. Beim 2. Scan findet `applyScan` deshalb wieder Slot 0 als „frei" und setzt `setChecked('slot0' = true)` → No-Op, weil Slot 0 schon true ist. Der Banner ist trotzdem korrekt, weil der Server-Lookup pro Call frisch passiert. Fix in zwei Lagen: (a) `SerialScanner` hält `onResult`/`onClose` jetzt in `useRef` (`onResultRef`/`onCloseRef`) und ruft `onResultRef.current(value)` aus dem Detect-Loop — damit ist immer die jüngste Closure aktiv. (b) Sicherheitsnetz in `scan-workflow.tsx`: neuer Helper `applyScanResult(result, items, prev)` macht den `setChecked`-Update race-safe — wenn der vorgeschlagene `result.key` zur Update-Zeit bereits abgehakt ist, sucht er den nächsten freien Slot derselben Gruppe (über neues `result.accessoryId` bzw. `scannedKind==='camera'`). Eingebaut in alle drei Konsumenten (`/admin/buchungen/[id]/uebergabe`, `/admin/versand/[id]/packen` 2×, `/admin/retouren/[id]/pruefen`). `ScanResult` hat neu optional `accessoryId` (gesetzt im lokalen-Match-, Bulk- und Substitutions-Zweig); existierende Aufrufer ohne den Helper bleiben funktional, der Race-Schutz greift nur über `applyScanResult`.

**Retouren-Scan meldete „passt nicht zu dieser Buchung" für die Kamera (Stand 2026-05-30):** Symptom: Packen/Scannen funktioniert, aber bei der Retouren-Prüfung (`/admin/retouren/[id]/pruefen`) brach der Kamera-Scan mit „Diese Kamera passt nicht zu dieser Buchung" ab. Ursache: Die Retouren-Prüfseite war die **einzige** der drei Scan-Seiten (Packen, Übergabe, Retoure), deren `bookingToScanInput` das `cameras`-Feld aus `b.cameras_resolved` **nicht** durchreichte (Feld fehlte auch im `BookingDetail`-Interface). Dadurch fiel `buildScanLookup` auf den Legacy-Pfad `bookings.unit_id` zurück (nur Kamera 0 bekommt eine `unitId`). Lebt die Kamera-Einheit in der neuen Multi-Kamera-Welt (`cameras_resolved`, beim Packen via `applyScannedUnits` gesetzt) oder ist es eine Multi-Kamera-Buchung, war `cameraSlots[].unitId` im Lookup `null` → `applyScan` fand keinen passenden Slot → und weil die Retoure (korrekt) `allowSubstitution=false` setzt, kam die Mismatch-Meldung statt eines Clean-Matches. Pack funktionierte, weil dort `cameras` durchgereicht UND Substitution erlaubt wird. Fix: `cameras_resolved` ins `BookingDetail`-Interface + `cameras`-Mapping in `bookingToScanInput`, exakt wie Pack-/Übergabe-Scanner. Strikt additiv (eine Datei: `app/admin/retouren/[id]/pruefen/page.tsx`), kein Verhaltenswechsel für Bookings ohne `cameras_resolved`.

**Kamera-Scan wurde IMMER als „ersetzt" gewertet, nie als Clean-Match (Stand 2026-05-18):** Symptom (Foto): grüner Banner „✓ Kamera ersetzt: 82JXN38OOBRXRA", Position hängt bei `1/2`. Ursache: der lokale `camHit` in `applyScan` (`components/admin/scan-workflow.tsx`) vergleicht den gescannten QR-Code gegen `cameraSlots[].serial` — das ist die via `resolveSerialForUnit` (booking/[id]) aufgelöste `seriennummer`/`serial_number`. Der QR auf dem Etikett trägt aber eine **andere Code-Repräsentation** (neue Inventar-Welt: `inventar_code` „CAM-…-01"; Legacy evtl. `label`), bzw. bei nicht zugewiesener `unit_id` ist `cameraSlots[].serial` schlicht `null`. Der String-Vergleich scheitert deshalb praktisch immer → es landet im Substitutions-Zweig „Kamera ersetzt …", `isSubstitute=true`, obwohl die exakt zugewiesene Kamera gescannt wurde. Fix: im camera-Server-Lookup-Zweig VOR der Substitution prüfen, ob die (cross-world robust via `scan-lookup` → migration_audit auf legacy `product_units.id` gemappte) `info.unitId` mit der `unitId` eines Buchungs-Slots (`lookup.cameraSlots`) übereinstimmt → dann **sauberer Treffer** auf genau diesen Slot („✓ Kamera (…)", kein `isSubstitute`, `scannedUnitId` gesetzt → `applyScannedUnits` ist No-op da == reserviert). Zusätzlich: hatte die Buchung gar keine Einheit zugewiesen (`cameraSlots[].unitId` alle null — Legacy/Inventar ohne `unit_id`), ist der Scan eine **Erst-Erfassung** („✓ Kamera erfasst: …") statt einer irreführenden „Ersetzung" — `isSubstitute` bleibt true (füllt den leeren Slot korrekt), nur die Meldung ist ehrlich. Strikt additiv: macht aus einem fälschlichen „ersetzt" nur dann einen Clean-Match, wenn die gescannte Einheit nachweislich die zugewiesene ist; echte Substitution (anderes physisches Stück gleichen Modells) bleibt unverändert „ersetzt". Greift auch im Übergabe-/Retouren-Scan (gemeinsame Lib). Voller Multi-Unit-Clean-Match für ALLE Kameras kommt erst mit der `bookings.cameras`-Migration (dann tragen alle Slots ihre `unit_id`).

**`finalize-wbw` lieferte fälschlich „Buchung nicht gefunden" (Stand 2026-05-18):** `POST /api/admin/booking/[id]/finalize-wbw` selektierte `serial_number` aus `bookings` — die Spalte existiert dort NICHT (Seriennr wird immer aus `product_units` aufgelöst; im GET-Handler ist `booking.serial_number` eine berechnete Property, keine DB-Spalte). PostgREST warf einen Spalten-Fehler → `.maybeSingle()` lieferte `data=null` → die WBW-Finalisierung brach mit 404 „Buchung nicht gefunden" ab (roter Fehler im Panel), obwohl die Buchung existiert. Fix: `serial_number` aus dem Select entfernt (wurde im Route-Body nie verwendet — der Serial je Position kommt aus dem Request-Body `items[].serial`).

**Sammel-Zubehör-Scan zählt jetzt die volle Menge (Stand 2026-05-18):** Sammel-Zubehör (`accessories.is_bulk=true` — Akku, Speicherkarte, Sticks etc.) hat NUR EINEN gemeinsamen QR-Code für alle physischen Stücke (siehe `/admin/zubehoer/[id]/qr-codes`: bei `is_bulk` genau 1 QR auf den Behälter). Beim Packen blieb die Position deshalb bei `1/2` hängen: der 2. Scan desselben Codes löste in `applyScan` (`components/admin/scan-workflow.tsx`) die unitId-Dedup aus (`scannedUnitIds.has(info.unitId)` → „schon abgehakt"), weil derselbe Code immer dieselbe unit_id liefert. Sichtbar als „… ersetzt"-Badge + Counter steht nicht hoch — galt für alle Positionen mit Menge > 1. Fix: `scan-lookup` liefert jetzt `isBulk` (aus `accessories.is_bulk`). In `applyScan` wird (a) die unitId-Dedup für Bulk übersprungen und (b) ein Bulk-Scan hakt **alle noch offenen Slots dieser Position** auf einmal ab (`ScanResult.keys[]`) — semantisch korrekt, weil es keinen Code pro Einzelstück gibt. Greift in Pack-Schritt 1, Kontroll-Schritt (Step 2) UND Retouren (vor dem `allowSubstitution`-Gate, da der Sammel-QR der vorgesehene Code ist, keine Substitution → kein „ersetzt"-Badge mehr). Meldung: „✓ Extra Akku — 2 Stück erfasst (Sammel-QR)". Alle 4 Consumer-Aufrufstellen (`versand/[id]/packen` ×2, `buchungen/[id]/uebergabe`, `retouren/[id]/pruefen`) setzen `result.keys` mit Vorrang vor `result.key`. Einzelstück-Zubehör (per-Exemplar-QR) bleibt 1:1 unverändert (Substitution + Dedup wie bisher).

### Wochentag im Datum + Auto-Status „Wird versendet" nach Kontrolle (Stand 2026-06-09)
Zwei kleine Workflow-Verbesserungen:
- **Wochentag bei Mietdatum:** Neuer Helper `fmtDateWeekday()` in
  `lib/format-utils.ts` → „Mo., 15.06.2026" (kurzer Wochentag + Datum, Berlin-TZ;
  reine `YYYY-MM-DD`-Strings werden auf Mittag-UTC geankert, damit der Wochentag
  nicht an der Tagesgrenze kippt). Eingesetzt in `/admin/buchungen/[id]`
  (Übersicht-Karte „Zeitraum" + Buchungsdaten „Von"/„Bis"/„Verlängert", über
  lokalen null-safe Wrapper `fmtDateWd`) und in `/admin/versand/[id]/packen`
  (Bestellinfo-Card „Mietzeitraum"). Andere Datums-Stellen (Notiz-/E-Mail-Strings)
  bleiben unverändert ohne Wochentag.
- **Auto-Status `preparing_shipment` nach 4-Augen-Kontrolle:** Schließt der
  Kontrolleur den Pack-Workflow ab (`POST /api/admin/versand/[id]/check` →
  `pack_status='checked'`), wird der Buchungsstatus automatisch auf
  „Wird versendet" (`preparing_shipment`) gehoben — aber **nur** wenn
  `delivery_mode='versand'` UND aktueller `status='confirmed'` (kein Überschreiben
  bereits versendeter/abgeholter/Abholungs-Buchungen). Wird in den atomaren
  `checkBase`-Payload aufgenommen (greift damit auch im Migration-Retry ohne
  `pack_weight_kg`), Status-Guard `.eq('pack_status','packed')` bleibt erhalten.

### Digitales Pack-Workflow (Versand) mit 4-Augen-Prinzip (Stand 2026-04-24)
3-Schritt-Flow auf `/admin/versand/[id]/packen`: Packer haakt jedes Item digital ab + unterschreibt → Kontrolleur (zweite Person, hart erzwungen!) prüft + macht Foto + unterschreibt → System generiert Packlisten-PDF mit beiden Signaturen.

- **DB-Migration:** `supabase/supabase-packing-workflow.sql` — Spalten `pack_status`, `pack_packed_by`, `pack_packed_by_user_id` (UUID), `pack_packed_at`, `pack_packed_signature`, `pack_packed_items`, `pack_packed_condition`, `pack_checked_by`, `pack_checked_by_user_id` (UUID), `pack_checked_at`, `pack_checked_signature`, `pack_checked_items`, `pack_checked_notes`, `pack_photo_url` auf `bookings`. Storage-Bucket `packing-photos` (privat, 10 MB, image/*) muss manuell angelegt werden.
- **APIs:** `POST /api/admin/versand/[id]/pack` (Step 1), `POST /api/admin/versand/[id]/check` (Step 2, multipart mit Foto, Magic-Byte-Check JPEG/PNG/WebP/HEIC, max 10 MB), `GET /api/admin/versand/[id]/photo-url` (Signed URL 5 Min), `POST /api/admin/versand/[id]/pack-reset`.
- **4-Augen-Pruefung User-ID-basiert:** `getCurrentAdminUser()` schreibt `pack_packed_by_user_id` bzw. `pack_checked_by_user_id` mit der `admin_users.id`. Master-Passwort-Login (`legacy-env`) speichert NULL. Check-API blockt hart wenn beide IDs gesetzt + identisch sind. Wenn mindestens eine Seite NULL ist (Master-Passwort), Notfall-Fallback auf Namensvergleich. Mitarbeiter koennen also nicht durch ein anderes Pseudonym im Namensfeld umgehen.
- **UI:** `/admin/versand/[id]/packen` — Stepper, Item-Checkliste (Akkus/Karten einzeln expandiert über `qty`), Signatur-Canvas, Foto-Upload mit `capture="environment"` für Mobile, Preview. Name wird aus Mitarbeiter-Konto vorausgefüllt + Hinweis-Badge zeigt "Hartes 4-Augen ueber Mitarbeiterkonto aktiv". Bestehender Master-Passwort-Workflow läuft mit Namensvergleich-Fallback weiter.
- **Set-Container-Filter** (Stand 2026-05-03): Die Liste zeigt nur die tatsächlich physisch zu packenden Stücke — Set-Header-Zeilen (z.B. „Basic Set" zwischen den Sub-Items) werden in `expandItems()` rausgefiltert. Erkennung: Item dessen Name als `setName` eines anderen Items vorkommt.
- **Scanner-Workflow** (Stand 2026-05-03): Pro Step gibt es eine cyan „Scanner öffnen"-Bar mit Zähler `(N/M)`. Klick öffnet `<SerialScanner>`-Modal (HTML5 BarcodeDetector). Beim Scan wird der Code normalisiert (Trim + Uppercase + Whitespace raus) und gegen die Buchungs-Codes gematcht: Kamera-Seriennummer → key `'camera'`, Zubehör-Exemplar-Code (`accessory_units.exemplar_code`) → erster ungehakter Slot dieses `accessoryId`. Toast-Feedback (grün/amber/rot) für 2.5s. API `/api/admin/booking/[id]` liefert dazu eine neue `unit_codes`-Liste mit `{ accessory_id, exemplar_code }` pro `accessory_unit_ids`-Eintrag. Sammel-Zubehör ohne Exemplar-Codes ist nicht scanbar — muss manuell abgehakt werden.
- **Manuelle Exemplar-Auswahl als Scan-Fallback (Stand 2026-06-09):** Im Packer-Schritt (`PackStep`) hat jede Zubehör-Position einen `📋 Wählen`-Button (über die neue optionale `onManualPick`-Prop der `ItemList` in `components/admin/scan-workflow.tsx` — ohne die Prop unverändert, also keine Regression in Kontrolle/Retoure/Übergabe/Live-Liste). Klick öffnet `<ManualExemplarPicker>` (Modal, dunkles Theme): bei individuell getracktem Zubehör eine Checkbox-Liste der physischen Exemplare (Exemplar-Code + Status, reservierte vorausgewählt, Auswahl auf benötigte Menge gedeckelt); die angehakten Unit-IDs landen in `scannedAccessoryUnitIds` und werden beim Submit **wie ein Scan** über `applyScannedUnits` erfasst (exemplar-genaues Schadenstracking). Bei Sammel-/untracked-Zubehör (`is_bulk` oder keine Einzel-Exemplare) fällt der Picker auf einen reinen Mengen-Stepper zurück (anonym, checkt N Slots, kein Unit-Recording — wie der Bulk-Scan). Datenquelle: neuer Lese-Endpoint `GET /api/admin/booking/[id]/accessory-exemplars?accessory_id=X` (erbt `tagesgeschaeft`-Permission, **nicht** der `katalog`-permissionierte `/api/admin/accessory-units`). Liest **bewusst die Legacy-Tabelle `accessory_units`** — die einzige, die `applyScannedUnits` versteht; der Inventar-Mirror hält sie auch für Neue-Welt-Stücke (individual tracking) gefüllt. Validiert `accessory_id` gegen die set-expandierte Zubehörliste der Buchung (Security, gleiche Expansion wie `scan-lookup`). Reine Frontend-/Lese-Erweiterung — keine Migration, keine Änderung an `applyScannedUnits`.
  - **Auch im Übergabe-Wizard (Stand 2026-06-20):** `ManualExemplarPicker` + `ExemplarStatusPill` + Typ `ExemplarUnit` sind aus `app/admin/versand/[id]/packen/page.tsx` nach `components/admin/scan-workflow.tsx` **verschoben + exportiert** (Pack-Seite importiert sie jetzt von dort, Verhalten 1:1). `app/admin/buchungen/[id]/uebergabe/page.tsx` (Schritt 1 „Zustand bei Übergabe") reicht jetzt ebenfalls `onManualPick` an die `ItemList` durch + rendert den Picker (neue Step1-Props `pickerGroup`/`setPickerGroup`/`scannedAccessoryUnitIds`/`applyManualUnits`/`applyManualQuantity`, Helper im Parent analog Pack-Seite). Damit kann der Admin beim Übergeben pro Zubehör-Position das passende Exemplar aus der Liste der **verfügbaren, zur Buchung gehörenden** Codes wählen (nur die zur gebuchten Kamera passenden, weil pro `accessory_id` aufgelöst — z.B. nur GoPro-Akkus) statt nur blind abzuhaken; gescannte Exemplare sind im Picker vorausgewählt, sodass Scan + Handauswahl gegen die Etiketten abgleichbar sind. Die Übergabe-API (`POST /api/admin/handover/[bookingId]`) erfasst die gewählten Unit-IDs bereits über das bestehende `scannedUnits.accessoryUnitIds`-Feld (`applyScannedUnits`).
  - **Neue-Welt-Fallback im Picker-Endpoint (Stand 2026-06-20):** `GET /api/admin/booking/[id]/accessory-exemplars` las nur die Legacy-Tabelle `accessory_units` → bei Zubehör, das nur in `inventar_units` (neue Welt) lebt und dessen Mirror leer ist, kam `units: []` → der Picker fiel auf den Mengen-Stepper „Keine einzeln erfassten Exemplare hinterlegt" zurück (man konnte den Code nicht wählen). Jetzt: ist die Legacy-Liste leer (und nicht `is_bulk`), enumeriert der Endpoint die individuellen Stücke direkt aus `inventar_units` (über `lookupProdukteId('accessories', …)` → `produkt_id`, `tracking_mode='individual'`, `typ in ('zubehoer','verbrauch')`) und mappt jedes über `migration_audit` (`alte_tabelle='accessory_units'`) auf die Legacy-`accessory_units.id` zurück — fehlt das Mapping, dient die Inventar-ID als Unit-ID, **identisch** zu dem, was ein Scan desselben Codes via `scan-lookup` in `accessory_unit_ids` schreibt. So zeigt der Picker dieselben Codes wie die Scan-Etiketten.
  - **Auch für die Kamera (Stand 2026-06-20):** Der `📋 Wählen`-Button erscheint jetzt auch auf der/den Kamera-Position(en) (`ItemList`-Bedingung um `g.type === 'camera'` erweitert). `ManualExemplarPicker` hat eine neue optionale Prop `fetchUrl` (Default = accessory-Endpoint); für Kameras übergeben Pack- + Übergabe-Seite die URL des neuen Endpoints **`GET /api/admin/booking/[id]/camera-exemplars?product_name=X`**. Dieser liefert die wählbaren Seriennummern des Modells primär aus `product_units` (Name→`product_id` via `getProducts()`, Fallback Buchungs-`product_id`; wählbar = `available` ODER für diese Buchung reserviert via `unit_id`/`cameras[].unit_id`), mit Neue-Welt-Fallback auf `inventar_units` (`typ='kamera'`, `migration_audit`-Rückmapping auf `product_units.id`) — gleiche Bauart wie accessory-exemplars. `product_name` wird gegen die Modelle der Buchung validiert (Komma-Split/`cameras[]`, sonst 403). Beide Seiten branchen den Picker per `pickerGroup.type`: Kamera-Auswahl schreibt über die neue Helper-Funktion `applyManualUnitsCamera` in `scannedCameraUnitIds` (→ `scannedUnits.cameraUnitIds`/`applyScannedUnits`), Zubehör unverändert in `scannedAccessoryUnitIds`. Erbt die `tagesgeschaeft`-Permission über den `/api/admin/booking`-Prefix.
- **Versand-Liste** (`/admin/versand`): Status-Badge `📦 Paket packen` (offen) / `⚠ Wartet auf Kontrolle` (packed) / `✓ Versand-Pack fertig (PDF öffnen)` (checked).
- **PDF** (`lib/packlist-pdf.tsx`): Sektion 4 ohne Paketnummer-Feld, Sektion 5 zwei Unterschriften-Bloecke mit Canvas + Timestamps + Foto-Hinweistext (Foto bleibt nur intern als Nachweis).
- **Go-Live TODO:**
  1. SQL-Migration `supabase/supabase-packing-workflow.sql` ausführen
  2. Storage-Bucket `packing-photos` manuell anlegen (Public OFF, 10 MB, `image/jpeg + png + webp + heic + heif`)
  3. Mitarbeiter-Accounts unter `/admin/einstellungen/mitarbeiter` anlegen — sobald beide (Packer + Kontrolleur) eigenes Konto haben, greift die harte ID-Pruefung automatisch.

### Buchhaltungs-Cockpit (`/admin/buchhaltung`) — Stand 2026-05-03 nach Refactor
Tab-basiertes Cockpit mit **6 Top-Level-Tabs** (frueher 9, zusammengelegt). Query-Parameter `?tab=...&sub=...`:

#### Top-Level-Tab-Struktur
- **Cockpit** (`?tab=dashboard`): „Heute zu tun"-Inbox + KPIs + Charts. Inbox aggregiert defensiv ueberfaellige Rechnungen, unmatched Stripe, pending purchase_items, offene Mahn-Entwuerfe, pending Gutschriften, USt-VA-Erinnerung (nur Regelbesteuerung), Monatsabschluss-Status. API: `GET /api/admin/buchhaltung/cockpit`. Quick-Action-Button „Monatsabschluss starten" oben rechts oeffnet `MonthCloseWizard`-Modal.
- **Einnahmen** (`?tab=einnahmen&sub=...`): Wrapper mit Pills `rechnungen | offen | gutschriften`. Komponenten unveraendert wiederverwendet (`RechnungenTab`, `OffenePostenTab`, `GutschriftenTab`).
- **Ausgaben** (`?tab=ausgaben&sub=...`): Wrapper mit Pills `manuell | einkauf`. Manuell = bestehender `AusgabenTab`. Einkauf = neue Lieferanten-Rechnungen-Liste mit KPI-Karten + Klassifizierung-Counter, Edit weiter unter `/admin/einkauf`.
- **Stripe-Abgleich**: unveraendert.
- **Berichte** (`?tab=reports&sub=...`): Wrapper mit Pills `analyse | datev`. Analyse = bestehender `ReportsTab` (EÜR, USt-VA, Umsatzliste). DATEV = bestehender `DatevExportTab`.
- **Einstellungen**: unveraendert.
- **Fixkosten** (`?tab=fixkosten`, Stand 2026-08-08): reine ÜBERSICHT der fixen
  (wiederkehrenden) Betriebskosten — siehe eigener Abschnitt unten.

### Fixkosten-Übersicht (`/admin/buchhaltung?tab=fixkosten`, Stand 2026-08-08)
Eigener Tab im Buchhaltungs-Cockpit (`FixkostenTab.tsx`) zum Erfassen der fixen
Betriebskosten (Server, Software-Abos, Versicherungen, Miete …). **Reine
Übersicht — KEINE Verrechnung nach irgendwohin:** die Werte fließen NICHT in EÜR,
DATEV, Cockpit-KPIs, Ausgaben, Berichte oder sonst wo ein. Zweck: der Admin sieht
auf einen Blick, was monatlich/jährlich fix anfällt.
- **Persistenz:** `admin_settings`-Key `fixkosten` als JSON-Array über den
  generischen `GET/POST /api/admin/settings` — **keine Migration, kein Schema,
  keine eigene API/Route**. Eintrag = `{ id, label, amount, interval, category,
  note }` mit `interval: 'monatlich'|'quartalsweise'|'jaehrlich'`.
- **UI (Read-/Edit-Toggle):** saubere **Lese-Liste**, gruppiert nach Kategorie
  mit Zwischensumme (€/Monat) pro Gruppe; innerhalb Gruppe teuerste zuerst,
  Gruppen nach Zwischensumme sortiert („Ohne Kategorie" ans Ende). Jede Position
  zeigt normalisierten €/Monat + Intervall-Badge; Bearbeiten (✎) / Löschen (✕)
  erst per Antippen (Edit-Modus pro Zeile via `editIds`-Set, neue Position startet
  im Edit-Modus + Auto-Scroll). Felder: Bezeichnung, Betrag €, Intervall,
  Kategorie (`<datalist>`-Vorschläge), Notiz. **Kompakte Summen-Karte** oben
  (Monat groß + Jahr klein) mit **Kategorie-Verteilungs-Balken** (gestapelt) +
  Legende (€/Monat + %). Normalisierung: quartalsweise ÷3, jährlich ÷12; Jahr =
  Monat × 12. **Sticky Speichern-Leiste** erscheint nur bei ungespeicherten
  Änderungen (Dirty-Guard, persistiert das ganze Array). Buchhaltungs-Dark-Palette
  wie die Geschwister-Tabs.
- **Registriert** in `BuchhaltungTabs.tsx` (`TabId` + Tab-Eintrag) + `page.tsx`
  (`VALID_TABS` + Render-Zweig). `tsc`+`next lint`: 0 Fehler.

### WISO-Steuer-Export der EÜR (Stand 2026-08-02)
Buchungsgenauer CSV-Export der EÜR fuer den Import in **WISO Steuer:Sparbuch
(Windows)** — dort EÜR oeffnen → Reiter **„Daten im-/exportieren"** →
CSV-Import mit Spalten-Zuordnungs-Assistent. WISO Steuer:Web / Mac koennen NUR
Bankumsaetze importieren, keine fertige EÜR — dort bleibt nur manuelles
Eintippen. DATEV-Export ist fuer den Steuerberater/DATEV, NICHT fuer WISO.
- **Geteilte Lib `lib/buchhaltung/euer-data.ts`** → `computeEuerData(supabase,
  from, to)`: der komplette EÜR-Rechenkern (Rabatt-/Erstattungs-Wasserfall,
  `beleg_positionen` der neuen Welt, `afa_buchungen`) wurde 1:1 aus
  `reports/euer/route.ts` herausgeloest. Die EÜR-Route ist jetzt ein duenner
  Wrapper darauf → **eine Quelle der Wahrheit**, WISO-CSV und EÜR-Ansicht zeigen
  garantiert dieselben Zahlen. `CATEGORY_LABELS` + Typen ebenfalls exportiert.
- **Endpoint `GET /api/admin/buchhaltung/reports/wiso-export?from=&to=`**
  (Permission `finanzen`): flacht die EÜR-Items zu **einer CSV-Zeile pro
  Einnahmen-/Ausgaben-Posten** ab. Spalten `Datum;Betrag;Typ;Kategorie;
  Buchungstext` (Semikolon, BOM/UTF-8, Datum TT.MM.JJJJ). **Betraege sind
  positive Absolutwerte** (kein fuehrendes Minus) — sonst wuerde der
  Formula-Injection-Schutz in `lib/csv.ts` ein Apostroph voranstellen und WISO
  die Zelle als Text statt Zahl lesen; Einnahme/Ausgabe steht stattdessen in der
  Spalte `Typ` (im WISO-Assistenten den EÜR-Konten zuordnen). 0-EUR-Posten (voll
  rabattiert/erstattet) werden weggelassen, Zeilen chronologisch sortiert. Nutzt
  `buildCsvRow` (formula-safe).
- **UI** (`ReportsTab.tsx`, EÜR-Sub-Tab): zweiter Button **„WISO-CSV
  (buchungsgenau)"** neben „Als CSV exportieren" (= Uebersicht/Summen) +
  Hinweistext. Client laedt den Endpoint als Blob-Download `wiso-euer-<from>-<to>.csv`.
- **Keine Migration, kein Schema-Change.** Reine Report-/Export-Ergaenzung.

### Abgleich-CSV: alle Einnahmen + Ausgaben (Stand 2026-12-30)
Button **„Alle Einnahmen & Ausgaben (Abgleich)"** unter Buchhaltung → Berichte →
EÜR. **Eine Zeile pro Buchung bzw. Rechnung** (nicht pro Posten wie der
WISO-Export), zum Vergleichen mit einer anderen Liste (Konto, Steuerprogramm).
- Enthält bewusst auch, was NICHT in der EÜR zählt (unbezahlte/stornierte
  Buchungen, nicht festgeschriebene Belege, Anlagegüter) mit Grund in der Spalte
  „Hinweis"; dort auch „Duplikat-Verdacht" + „Keine Datei angehängt".
- „In EÜR gezählt" kommt aus `computeEuerData()` → Summe = EÜR-Ansicht.
  „Belegbetrag" ist der volle Rechnungsbetrag, bei AfA 0 (keine Zahlung).
- Endpoint `GET /api/admin/buchhaltung/reports/abgleich-export?from=&to=`, Logik
  pure in `lib/buchhaltung/abgleich-liste.ts` (+ Tests). Fällt eine Quelle aus →
  500 statt unvollständiger Liste.
- NICHT enthalten: alter Einkauf (`purchases`), soweit nicht als Ausgabe
  verbucht. Datum = Buchungs-/Belegdatum, nicht Zahlungstag. Keine Migration.

**Backwards-Compat-Routing:** `legacyTabRedirect()` in `page.tsx` mappt alte Bookmark-URLs (`?tab=rechnungen|offene-posten|gutschriften|datev`) automatisch auf neue Sub-Tabs via `router.replace`. Cockpit-Inbox-Aktionen routen ebenfalls ueber Legacy-Mapping.

#### Cockpit-Inbox (Etappe 1)
- **Komponente:** `app/admin/buchhaltung/components/CockpitInbox.tsx`. Rendert ToDo-Karten mit Severity-Sortierung (critical > warning > info > ok). Klick auf Action-Button ruft `onNavigateTab(tab)` oder routet ueber `href`.
- **API:** `GET /api/admin/buchhaltung/cockpit` aggregiert defensiv (jede Sektion try/catch). Ohne ToDos: positive „Alles erledigt"-Karte.

#### Bulk-Aktionen (Etappe 4)
- **Komponente:** `app/admin/buchhaltung/components/shared/BulkBar.tsx` (sticky top, Backdrop-Blur, Counter-Badge). `BulkBtn`-Helper mit `primary|secondary|danger`-Varianten.
- **APIs:**
  - `POST /api/admin/buchhaltung/invoices/bulk` mit `action: 'mark_paid' | 'resend_email'` (max 200 IDs). `mark_paid` skippt bereits bezahlte/stornierte. `resend_email` sequenziell mit Cookie-Forward.
  - `POST /api/admin/buchhaltung/dunning/bulk` (max 100). Erstellt naechste Mahnstufe als Entwurf pro Rechnung — wie der taegliche Cron, nur explizit.
- Eingebaut in `RechnungenTab` (mark_paid + resend) und `OffenePostenTab` (Mahn-Entwuerfe + mark_paid).
- **URL-Filter-Persistenz** in `RechnungenTab`: `q`, `status`, `p`, `limit` als Query-Params, ueber `useSearchParams` + `router.replace`. Reload-fest, teilbar als Link.

#### Monatsabschluss-Wizard (Etappe 3)
- **Komponente:** `app/admin/buchhaltung/components/MonthCloseWizard.tsx`. Modal mit 4 Schritten: Stripe-Abgleich → Lieferanten-Klassifizierung → EÜR-Vorschau → Abschluss. **Stand 2026-05-21:** Der Wizard startet immer bei Schritt 1 (kein Auto-Sprung mehr zum ersten unfertigen Schritt — jeder Schritt soll bewusst durchlaufen werden) und hat pro Schritt eine `<StepNav>`-Leiste mit „← Zurück"/„Weiter →" (`setActiveStep`, ohne das Modal zu verlassen). Erledigte Schritte zeigen eine explizite grüne `<NothingToDo>`-Box („nichts zu tun"); offene Schritte zeigen weiterhin den CTA-Button zum passenden Tab. Die EÜR-Detailansicht (Schritt 3) öffnet jetzt in einem neuen Tab (`window.open`) statt das Modal zu schließen — der Wizard bleibt offen. Die 4 Stufen-Pillen oben bleiben zusätzlich frei anklickbar.
- **API:** `GET/POST/DELETE /api/admin/buchhaltung/period-close?period=YYYY-MM`. POST setzt Soft-Lock in `admin_settings.period_locks[period]` mit `{locked_at, locked_by}`. DELETE braucht `?reason=...` (min 10 Zeichen) und schreibt `unlocked_at, unlocked_by, unlock_reason` (Audit-Trail bleibt erhalten).
- **Soft-Lock heute, Hard-Lock spaeter:** Aktuell warnt das System nur, blockiert nicht. Beim Wechsel auf Regelbesteuerung wird die API zur harten Sperre.
- Audit-Log: `period.close`, `period.unlock`.
- **EÜR-Vorschau-Fix (Stand 2026-05-21):** Schritt 3 des Wizards zeigte `0,00 € / 0 Belege` Ausgaben, obwohl der EÜR-Bericht für denselben Monat z.B. 858,16 € auswies. Drei Ursachen im `GET /api/admin/buchhaltung/period-close`: (a) der Expenses-Query selektierte `.select('amount')` — die Spalte heißt `gross_amount`; PostgREST lieferte einen Fehler, `data` war `null`, Summe + Count fielen auf 0. (b) Die neue Buchhaltungs-Welt (`beleg_positionen` festgeschriebener Belege) wurde gar nicht gezählt — der EÜR-Bericht summiert beide Quellen. (c) Einnahmen kamen aus `invoices` statt wie im EÜR-Bericht aus `bookings`. Der Wizard-Schritt spiegelt jetzt 1:1 die EÜR-Berechnung (`reports/euer`): Einnahmen = realisierter Netto-Umsatz pro Buchung (Rabatt-/Erstattungs-Wasserfall), Ausgaben = `expenses.gross_amount` + `beleg_positionen.gesamt_brutto` (festgeschrieben, nicht-Test, im Zeitraum, klassifiziert `ausgabe|verbrauch|gwg`). Die „EÜR-Vorschau" stimmt damit wieder mit „Detaillierte EÜR" überein.
- **`period_locks`-String-Fix (Stand 2026-05-21):** `admin_settings.value` enthielt `period_locks` als JSON-**String** statt als Objekt. Der Code castete nur (`as Record<…>`) — beim Abschließen eines zweiten Monats warf `locks[period] = …` einen `Cannot create property on string`-TypeError (POST-Endpoint 500 mit leerem Body → Wizard zeigte „leere Antwort"). Beim Lesen lieferte der String stillschweigend „nicht gesperrt" (`locks[key]` auf einem String ist `undefined`) → Wizard zeigte abgeschlossene Monate als offen, Cockpit nörgelte weiter „Monatsabschluss steht aus". Neuer Helper `parseLocks()` (in `period-close`, GET/POST/DELETE) + inline-Pendant im `cockpit`-Endpoint normalisieren `value` defensiv (String → `JSON.parse`, sonst Objekt). Zusätzlich: der POST-Handler ist komplett in `try/catch` gekapselt (echte Fehlermeldung als JSON statt leerem 500), der Lese-Fehler beim Laden von `period_locks` wird ausgewertet (sonst hätte ein stiller Lesefehler beim Upsert alle anderen Monats-Locks überschrieben), und `MonthCloseWizard` parst Server-Antworten über `parseJsonSafe()` (verständliche Meldung bei leerem Body).

#### Architektur-Fundamente fuer „spaeter mehr" (A1/A2/A5/A4)
**Migration `supabase/supabase-buchhaltung-foundation.sql` (idempotent):**
- A1 — Spalte `account_code TEXT` (nullable) auf `invoices`, `expenses`, `credit_notes`, `purchase_items`, `assets`. Vorbereitet fuer SKR03-Konto-Zuordnung pro Beleg.
- A2 — Spalte `internal_beleg_no TEXT` (nullable) auf `invoices`, `expenses`, `credit_notes`, `purchases`. Vorbereitet fuer lueckenlose Belegnummer.
- Indizes auf beide neuen Spalten (Partial Index `WHERE … IS NOT NULL`).
- A5 — Setting `kontenrahmen_mapping` mit SKR03-Defaults (~25 Konten in 3 Gruppen) initialisiert.
- Setting `period_locks` als leeres Objekt initialisiert.

**Lib `lib/beleg-numbers.ts`:** `nextBelegNumber()` reserviert lueckenlose Nummer pro Geschaeftsjahr (Format `BELEG-2026-00001` / `TEST-BELEG-2026-00001`). Counter in `admin_settings.beleg_counter_<live|test>_<year>`. Optimistic-Concurrency mit Retry (3x). `parseBelegNumber()` als Reverse-Helper. Wird heute noch nirgends gerufen — bereit fuer Etappe „Belegjournal" oder Wechsel auf Regelbesteuerung.

**Lib `lib/accounting/kontenrahmen.ts`:** `loadKontenrahmen()` (60s In-Memory-Cache), `accountForErloes()`, `accountForAufwand()`, `accountForBestand()`, `accountForExpenseCategory()`, `listAllAccounts()`. Klein-Modus-Sonderfall: `mietumsatz` → 8200 statt 8400. Fallback auf Default-Mapping bei DB-Fehler.

**API:** `GET/PUT /api/admin/buchhaltung/kontenrahmen` mit Konto-Code-Validierung (3-5 Ziffern).

**Lib `lib/delete-reason.ts` (A4):** `requireDeleteReason(req)` prueft `X-Delete-Reason`-Header, `?reason=...` oder Body. Min 10, max 500 Zeichen. Eingebaut in `DELETE /api/admin/buchhaltung/expenses/[id]`, `DELETE /api/admin/purchases/[id]`, `DELETE /api/admin/buchhaltung/period-close`. UI in `AusgabenTab` ruft `prompt()` mit Mindestlaengen-Pruefung. Audit-Log enthaelt `changes.reason`.

#### Mobile-Tauglichkeit (Etappe 5)
- BuchhaltungTabs nutzen `scrollSnapType: 'x mandatory'` + scroll-snap-align fuer iOS-freundliches horizontales Tab-Scrollen
- Mobile-CSS-Patches in `page.tsx` `<style>`-Tag: `<= 640px` reduziertes Padding (`16px 12px`), Tabellen-Font 12px, Cell-Padding 8px/6px, Inputs/Selects auf 16px (verhindert iOS Auto-Zoom)
- Scrollbar-Styling in Tab-Bar: 4px hoch, dunkel

#### DB-Tabellen (Buchhaltung)
- **`invoices`**: Rechnungen (booking_id, invoice_number, amounts, status, payment_status, paid_at, payment_method, tax_mode, tax_rate, due_date)
- **`credit_notes`**: Gutschriften mit Workflow (credit_note_number GS-YYYY-XXXXXX, status: pending_review/approved/sent/rejected, Stripe-Refund-Tracking)
- **`dunning_notices`**: Mahnungen Stufe 1-3 (invoice_id, level, fee_amount, custom_text, new_due_date, status: draft/sent/paid/escalated)
- **`stripe_transactions`**: Cache für Stripe-PaymentIntents (amount, fee, net, match_status: matched/unmatched/manual/refunded)
- **`expenses`**: Ausgaben für EÜR (Kategorien: fees, shipping, software, hardware, marketing, office, travel, insurance, legal, other; Soft-Delete via deleted_at; source_type/source_id für Idempotenz)
- **`export_log`**: Export-Historie (export_type: datev/euer/umsatzliste/rechnungen_zip/ustva)

#### Helper-Libs
- **`lib/accounting/tax.ts`**: `calculateTax(amount, mode, rate, amountIs)` — zentrale Steuerberechnung für beide Modi, `getTaxFooterText()`, `getTaxModeLabel()`
- **`lib/audit.ts`**: `logAudit({ action, entityType, entityId, changes, request })` — zentrales Audit-Logging in `admin_audit_log`

#### Cron-Job: Mahnstufen-Prüfung
- **Endpoint:** `GET /api/cron/dunning-check`
- **Schedule:** Täglich 06:00 Uhr via Hetzner-Crontab
- **Logik:** Prüft fällige Mahnstufen, erstellt Entwürfe (KEIN automatischer Versand — Admin muss freigeben)
- **Auth:** `verifyCronAuth()` (CRON_SECRET via Header oder URL-Parameter)

#### E-Mail-Versand aus Buchungsdetails
- **Button** "E-Mail senden" in Dokumente-Section jeder Buchung (`/admin/buchungen/[id]`)
- **Modal:** Empfänger (vorausgefüllt, änderbar), Checkboxen für Rechnung + Mietvertrag
- **API:** `POST /api/admin/booking/[id]/send-email` — generiert PDFs on-the-fly, sendet via Resend, protokolliert in email_log

#### Manuelle Buchung — Zahlungsdetails
- Bei "Bezahlt": Zahlungsweise-Dropdown (Bar/PayPal/Überweisung/Karte/Sonstige) + Transaktionsgebühren-Feld
- Gebühren werden automatisch als Ausgabe in `expenses` verbucht (Kategorie: fees)

#### Tests (Vitest)
- `lib/accounting/__tests__/tax.test.ts` — 15 Tests: Kleinunternehmer, Regelbesteuerung, Rundung, Edge Cases
- `lib/accounting/__tests__/dunning.test.ts` — 10 Tests: Mahnstufen-Logik mit Standard-/benutzerdefinierten Fristen
- `lib/accounting/__tests__/reconciliation.test.ts` — 10 Tests: Stripe-Match-Logik

### Stripe-Abgleich: Auto-Match per Email + Doppelzahlungs-Erkennung (Stand 2026-05-20)
Der Sync (`app/api/admin/buchhaltung/stripe-reconciliation/sync/route.ts`) hat vorher nur ueber **exakten String-Vergleich** `bookings.payment_intent_id === pi.id` gematcht. Damit blieben zwei Klassen von Zahlungen dauerhaft als „Nicht zugeordnet" haengen:
- Buchungen, deren `payment_intent_id` noch auf einen `PENDING-`/`AWAITING-`/`MANUAL-UNPAID-`-Praefix steht, weil der Stripe-Webhook nie durchlief oder die Buchung manuell angelegt wurde (Stripe-Payment-Link spaeter bezahlt, Webhook verloren, Race-Condition).
- Doppelzahlungen: derselbe Kunde zahlt zweimal ueber denselben Payment-Link → zwei PIs, aber `bookings.payment_intent_id` speichert nur den ersten. Die zweite PI blieb unmatched ohne klaren Hinweis worum es geht.

Neu: zweistufiger Auto-Match + Doppelzahlungs-Schutz **direkt im Sync**, kein zweiter Endpoint notwendig.
- **Stufe 1 — PI-Lookup** (unveraendert): exakter Match `bookings.payment_intent_id = pi.id`.
- **Stufe 2 — Email + Betrag** (nur wenn Stufe 1 leer): laedt `pi.receipt_email` aus Stripe, sucht `bookings` mit `customer_email ilike receipt_email AND price_total BETWEEN amount-0.50 AND amount+0.50 AND status != 'cancelled'`. Filter: nur Buchungen wo `payment_intent_id` **leer** oder mit `PENDING-`/`AWAITING-`/`MANUAL-UNPAID-`-Praefix beginnt (also noch keine echte Stripe-PI hat — verhindert dass Doppelzahlungen faelschlich zugeordnet werden). Bei genau **einem** Treffer → matchen + `bookings.payment_intent_id` auf `pi.id` korrigieren (damit Refund-Workflows etc. den richtigen PI finden). Bei mehreren Treffern → unmatched lassen, aber `reconciliation_note` „Auto-Match abgebrochen: N offene Buchungen mit Email+Betrag gefunden — bitte manuell zuordnen".
- **Doppelzahlungs-Schutz**: nach erfolgtem Match (egal welche Stufe) wird geprueft, ob bereits eine **andere** `stripe_transactions`-Row mit `booking_id = match.id AND match_status IN ('matched','manual')` existiert. Falls ja → der aktuelle PI wird **nicht** gematcht, sondern als `unmatched` mit Notiz „Moegliche Doppelzahlung: Buchung wurde bereits ueber pi_XXX bezahlt — pruefe Erstattung" markiert. Damit sieht der Admin im UI sofort den Erstattungs-Fall ohne dass EÜR/DATEV den Doppelbetrag faelschlich als Einnahme zaehlt (Einnahmen ziehen aus `bookings.price_total`, nicht aus `stripe_transactions`).
- **Defensiv:** falls die `reconciliation_note`-Migration noch nicht durch ist, wird der Upsert mit dem Feld einmal probiert, bei Schema-Fehler (`reconciliation_note|column|schema cache|PGRST`-Regex) ohne Notiz retryed — Match-Status alleine bleibt nuetzlich.
- **Auto-Heilung bei Re-Sync:** der Sync verarbeitet bei jedem Lauf alle PaymentIntents im Zeitraum neu (ausser `match_status='manual'|'refunded'`, die bleiben User-gesetzt). Wenn die Migration durchlaeuft und der naechste Sync durchlaeuft, werden bisher fehl-gepinnte „unmatched"-Transactions automatisch nachgematcht. Manuell verknuepfte Eintraege bleiben unangetastet.

### Stripe-Abgleich: Erstattung / Fehlbuchung erfassen (Stand 2026-05-18)
Neuer „Erstattung"-Button pro Zeile im Stripe-Abgleich (`StripeAbgleichTab.tsx`, neben „Verknüpfen") für zwei Rückerstattungs-Szenarien. Hintergrund: das steuerliche Einkommen (EÜR + DATEV) wird **ausschließlich aus `bookings`** berechnet — `stripe_transactions` fließen NICHT als Einnahme ein. Eine nicht zugeordnete Stripe-Zahlung zählt also ohnehin nie als Einkommen; eine teilerstattete **verknüpfte** Buchung zählte aber bisher voll.
- **Migration `supabase/supabase-bookings-refund.sql`** (idempotent): `bookings.refund_amount NUMERIC NOT NULL DEFAULT 0`, `bookings.refund_note TEXT` (append-only Audit), `stripe_transactions.reconciliation_note TEXT`. `match_status='refunded'` ist im bestehenden CHECK bereits zulässig — kein Constraint-Change.
- **Kernunterscheidung (wichtig!):** Eine Rückerstattung auf eine **verknüpfte** Buchung ist NICHT automatisch eine Einnahmeminderung. Häufiger Fall: Stripe hat **mehr eingezogen als der Rechnungsbetrag** (Überzahlung/Fehlbuchung) — der Buchungsbetrag war bereits korrekt, die Erstattung korrigiert nur Stripe. Dann darf das Einkommen NICHT gemindert werden (sonst doppelter Abzug, EÜR zu niedrig). Nur eine **echte** Erstattung einer korrekt berechneten Buchung (Kulanz/Teil-Storno) mindert das Einkommen. Der Admin entscheidet das pro Fall im Modal.
- **Endpoint `POST /api/admin/buchhaltung/stripe-reconciliation/refund`** Body `{ transaction_id, scope:'full'|'partial', amount?, reduces_income:boolean, note }` (Kommentar Pflicht ≥ 3 Z.). Zwei Pfade:
  - **Tx mit Buchung verknüpft** (matched/manual): `bookings.refund_amount` wird **absolut gesetzt** (idempotent, selbstheilend — Re-Submit korrigiert einen vorher falsch erfassten Wert):
    - `reduces_income=false` → `refund_amount = 0` (Stripe-Überzahlung/Fehlbuchung korrigiert, kein Abzug)
    - `reduces_income=true, scope='full'` → `refund_amount = Buchungs-Rechnungsbetrag` (r+a+h+s − discount/duration/loyalty; Einnahme → 0)
    - `reduces_income=true, scope='partial'` → `refund_amount = eingegebener Gesamtbetrag` (gedeckelt auf Rechnungsbetrag)
    Audit-Zeile an `refund_note` + Kommentar an `stripe_transactions.reconciliation_note`. Audit `stripe.refund` (entity `booking`).
  - **Tx ohne Buchung** (unmatched): `match_status='refunded'` + `reconciliation_note`. Kein Einkommens-Effekt (war nie Einnahme). Stripe-Gebühr bleibt als Ausgabe — `import-fees` filtert NICHT nach `match_status`.
- **EÜR** (`reports/euer/route.ts`): `refund_amount` per **Wasserfall** Miete → Zubehör → Haftung → Versand vom Einkommen abgezogen (keine Kategorie negativ, Summe sinkt exakt um den Wert). Per-Position-Note zeigt „− X EUR Erstattung". Response `income.refunds` additiv. **DATEV** (`datev-export/route.ts` + `preview-rows`): `refund_amount` analog zu `discount_amount` in der Erlös-Zeile abgezogen. Da `refund_amount` absolut/0 ist, ist eine als „Überzahlung" markierte Erstattung automatisch 0 → kein Doppelabzug.
- **Defensiv:** alle vier Selects (EÜR-bookings, DATEV-bookings ×2, stripe_transactions) haben einen Fallback-Select OHNE die neue Spalte (Regex auf `refund_amount|reconciliation_note|column|schema cache|PGRST`) — fehlt die Migration, läuft alles weiter (refund_amount = 0). Der Refund-Endpoint liefert auf der Buchungs-Seite 503 „Migration ausstehend", auf der Tx-Seite Retry ohne `reconciliation_note`.
- **UI:** Bei verknüpfter Buchung zwei Radios: „Stripe-Überzahlung / Fehlbuchung korrigiert (kein Abzug)" (Default) vs. „Echte Erstattung — Einnahme mindern" → dann voll/teilweise + €-Feld. Ohne Buchung: nur Pflicht-Kommentar (immer Fehlbuchung). `reconciliation_note` wird unter dem Status-Badge angezeigt; Badge `refunded` → „Erstattet" (orange, war im `StatusBadge`-Mapping bereits vorhanden).

### Stripe-Abgleich: manuelle Verknüpfung mit Buchungsauswahl (Stand 2026-05-18)
Das „Manuell verknüpfen"-Modal im Stripe-Abgleich (`StripeAbgleichTab.tsx`) zeigte fast immer „Keine passenden Buchungen gefunden — ID manuell eingeben", weil der Suggestions-Endpoint `app/api/admin/buchhaltung/stripe-reconciliation/suggestions/route.ts` (a) stornierte Buchungen per `.neq('status','cancelled')` ausschloss und (b) hart auf ±2 € Betragstoleranz filterte ohne Fallback. Stripe-Zahlungen/Erstattungen stornierter Buchungen liessen sich so nur per auswendig getippter ID zuordnen.
- **API:** Storno-Filter entfernt (stornierte Buchungen sind jetzt Kandidaten, `is_test=false` bleibt). Neuer optionaler `q`-Param (über `sanitizeSearchInput` aus `lib/search-sanitize.ts` → `.or(id/customer_name/customer_email ilike)`). Antwort jetzt `{ suggestions, others }`: `suggestions` = betragsgleich ±2 € nach Nähe sortiert (nur wenn `amount` gesetzt und kein `q`), `others` = restliche unverknüpfte Buchungen bzw. Suchtreffer (`created_at` desc, limit 200). Beide schliessen bereits verknüpfte `matchedIds` aus. Rückwärtskompatibel (`suggestions` bleibt, `others` additiv).
- **UI:** Modal hat jetzt ein Suchfeld (debounced 300 ms → `suggestions?q=`), zeigt zwei Abschnitte „Betragsgleiche Buchungen" (gepinnt) + „Alle Buchungen"/„Suchergebnisse" als scrollbare Liste (maxHeight 280, bis 200 Einträge), pro Zeile `StatusBadge` mit deutschem Booking-Status-Label (`BOOKING_STATUS_LABEL`, „Storniert" sichtbar). Freitext-ID-Feld bleibt als letzter Fallback. `match/route.ts` unverändert — verknüpft stornierte Buchungen bereits problemlos (kein Status-Filter).

### Stripe-Abgleich: Auto-Match-Kaskade + Doppelzahlungs-Detection (Stand 2026-05-20)
Vorher griff der Sync-Auto-Match ausschliesslich ueber `bookings.payment_intent_id` (exact). Doppelzahlungen, Webhook-Race-Faelle und nicht primaer verknuepfte Intents landeten als „Nicht zugeordnet" und mussten manuell verknuepft werden. Zwei Erweiterungen:
- **Auto-Match-Kaskade** in `app/api/admin/buchhaltung/stripe-reconciliation/sync/route.ts`. Pro Intent wird in dieser Reihenfolge probiert (sobald einer trifft, fertig):
  1. `bookings.payment_intent_id` exact (unveraendert).
  2. `intent.metadata.pre_booking_id` (checkout-intent schreibt seit langem die geplante Buchungs-ID dort hinein) → exact match auf `bookings.id`. Nur wenn die Buchung noch keine andere Stripe-Verknuepfung hat (sonst koennte ein Doppelzahlungs-Intent mit gleichem pre_booking_id die existierende Verknuepfung ueberschreiben).
  3. Heuristik: `intent.metadata.user_id` + Betrag cent-exakt + Buchung im 7-Tage-Fenster der Intent-Erstellung. Greift NUR wenn (a) genau eine Buchung passt und (b) die Buchung noch keine Stripe-Verknuepfung hat. Sehr defensiv, vermeidet Mis-Matches bei Sammelkunden.
- **Doppelzahlungs-Detection** im GET-Endpoint `stripe-reconciliation/route.ts`: pro `unmatched`-Tx wird gesucht, ob es eine andere `matched`/`manual`-Tx mit gleichem Betrag (±0,005 €) im ±3-Tage-Fenster gibt. Wenn genau eine passt → Antwort-Felder `duplicate_of_booking_id` + `duplicate_of_tx_id` gesetzt (kein Schema-Change, on-the-fly).
- **UI** (`StripeAbgleichTab.tsx`): bei `duplicate_of_booking_id` wird ein roter Badge „🔄 Doppelzahlung von BK-X" unter dem Status angezeigt + Quick-Button „🔄 Als Doppelzahlung" als erste Aktion. Klick → Confirm-Dialog → POST `/api/admin/buchhaltung/stripe-reconciliation/mark-duplicate` mit `{transaction_id, original_booking_id}`.
- **Endpoint `mark-duplicate`** verknuepft die Tx mit der Original-Buchung (`booking_id`), setzt `match_status='refunded'`, schreibt einen Standard-Notiz-Text als `reconciliation_note` und haengt eine Audit-Zeile an `bookings.refund_note`. **Kein** Einkommens-Abzug (`bookings.refund_amount` bleibt unberuehrt) — eine Doppelzahlung ist netto-null, der Rechnungsbetrag der Buchung war korrekt. Den **Stripe-Refund selbst loest der Admin manuell aus** (im Stripe-Dashboard oder ueber den existierenden „Erstattung erfassen"-Workflow). Bewusst getrennt, damit Geldfluss-Aktionen explizit bleiben.
- Audit: `stripe.mark_duplicate` (Entity `booking`).

#### Verlaengerungs-Zahlungen automatisch zuordnen (Stand 2026-07-26)
Eine Mietverlaengerung (`extend-booking` → `confirm-extension`) hat einen **eigenen** PaymentIntent (Beschreibung „Verlaengerung · Buchung C2R-…", `metadata.type='extension'`, `metadata.booking_id`), der in `bookings.extension_payment_intent_id` landet — **nicht** in `bookings.payment_intent_id`. Deshalb griff keine Stufe der Auto-Match-Kaskade und die Zahlung blieb im Cockpit als „Stripe-Zahlung ohne Buchung" haengen (z. B. die 2,00-€-Verlaengerung von C2R-2627-004). Neue **Stufe 1b** in `lib/buchhaltung/stripe-sync.ts` (direkt nach dem PI-Exact-Lookup):
- **a)** ueber `pi.metadata.type==='extension'` + `pi.metadata.booking_id` → Match auf `bookings.id`.
- **b)** Fallback: Buchung, deren `bookings.extension_payment_intent_id` exakt dieser PI ist (autoritativer Link nach erfolgreichem `confirm-extension`).
- **Kein `hasOtherLink`-/Doppelzahlungs-Check:** die Original-Zahlung derselben Buchung ist schon verknuepft, eine Verlaengerung ist aber eine **legitime Zusatzzahlung**, keine Doppelzahlung. Der Bypass ist eng auf echte Verlaengerungen begrenzt (nur `type='extension'` bzw. gespeicherter Extension-PI) — echte Doppelzahlungen laufen weiter in die Doppelzahlungs-Erkennung.
- **Folge:** `stripe_transactions` bekommt eine zweite `matched`-Zeile fuer dieselbe Buchung (Original + Verlaengerung), `booking_id` hat bewusst keine Unique-Constraint. EÜR/DATEV ziehen aus `bookings.price_total` (enthaelt den Verlaengerungsbetrag bereits) → keine Doppelzaehlung. Die Stripe-Gebuehr der Verlaengerung wird per „Gebuehren als Ausgaben" als eigener Eintrag verbucht (korrekt, es ist eine echte Extra-Charge).
- **Bestand heilt beim naechsten Sync:** unmatched Verlaengerungs-Zahlungen im Zeitraum werden beim naechsten „Synchronisieren"/Cron-Lauf automatisch nachgematcht (nicht `manual`/`refunded` gesetzt → laeuft durch die Kaskade). Keine Migration.

### Stripe-Abgleich: stuendlicher Auto-Sync per Cron (Stand 2026-05-21)
Der Stripe-Abgleich wird jetzt zusaetzlich zum manuellen „Synchronisieren"-Button automatisch jede Stunde synchronisiert.
- **Geteilte Kernlogik** `lib/buchhaltung/stripe-sync.ts` → `runStripeSync({ from, to })` — die komplette PaymentIntent-Lade- + Auto-Match-Kaskaden-Logik wurde aus `app/api/admin/buchhaltung/stripe-reconciliation/sync/route.ts` extrahiert (Route ist jetzt duenner Wrapper: `checkAdminAuth` → `runStripeSync` → `logAudit`). Verhalten 1:1 unveraendert.
- **Cron** `GET/POST /api/cron/stripe-sync` (`verifyCronAuth` + `acquireCronLock('stripe-sync')`): synchronisiert den **aktuellen Monat** (Berlin-TZ, `from = YYYY-MM-01`, `to = heute`) — analog zum „Aktueller Monat"-Default im UI. Laeuft in Test- UND Live-Modus (Stripe-Read, kein Spend; `runStripeSync` nutzt intern `isTestMode()`). Audit `stripe.sync_run` mit `source:'cron'`.
- **Hetzner-Crontab (stuendlich):**
  ```
  0 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/stripe-sync
  ```

### Buchhaltungs-Zeitraum: letzter Monatstag fiel raus (Berlin-TZ-Bug, Stand 2026-05-31)
Der `DateRangePicker` (`app/admin/buchhaltung/components/shared/DateRangePicker.tsx`, geteilt von Stripe-Abgleich + weiteren Buchhaltungs-Tabs) baute `from`/`to` für „Aktueller Monat"/„Aktuelles Quartal" über `new Date(y, m+1, 0).toISOString().split('T')[0]`. `new Date(...)` erzeugt **lokale Mitternacht**; in Berlin (Sommerzeit UTC+2) ist das `22:00 UTC des Vortags` → `.toISOString()` schob das Datum **einen Tag zurück**. Folge: der letzte Monatstag (z.B. 31.05.) wurde nie als `to` gesetzt (es kam `2026-05-30` raus). Eine Zahlung vom 31.05. abends landete dadurch außerhalb des Zeitraums und fehlte sowohl im Stripe-Sync-Fenster als auch in der Abgleichs-Liste (Symptom: „letzter Zahlungseingang wird nicht angezeigt"). Fix: neuer Helper `toLocalDateStr(d)` formatiert `YYYY-MM-DD` direkt aus `getFullYear()/getMonth()/getDate()` (keine UTC-Umrechnung), genutzt in `getMonthRange` + `getQuarterRange`. `getYearRange` war hartkodiert und unbetroffen. Strikt korrekter überall — wirkt in allen Tabs, die den Picker nutzen.

### Stripe-Gebühren-Ausgaben: lesbare Beschreibung mit Bestellnummer (Stand 2026-05-21)
Der „Gebühren als Ausgaben"-Button im Stripe-Abgleich (`POST /api/admin/buchhaltung/stripe-reconciliation/import-fees`) erzeugte `expenses`-Einträge mit der Beschreibung `Stripe-Gebühr für pi_3TZQsa…` (PaymentIntent-ID abgeschnitten) — in der Ausgaben-Liste schwer zuzuordnen. Jetzt: ist die `stripe_transactions.booking_id` gesetzt (= Buchungsnummer wie `C2R-2621-003`, da `bookings.id` der Text-PK ist), lautet die Beschreibung `Stripe-Gebühren von der Bestellung C2R-2621-003`. Ohne Buchungszuordnung bleibt der `pi_…`-Fallback.
- **Selbstheilung bestehender Einträge:** Der Idempotenz-Check (`source_type='stripe_fee'` + `source_id=tx.id`) lädt jetzt auch `description` mit. Existiert der Eintrag bereits, trägt aber noch eine auto-generierte Beschreibung (Prefix `Stripe-Gebühr`) und die Buchung ist inzwischen verknüpft → `description` wird auf die Bestellnummer-Variante aktualisiert. Manuell umbenannte Einträge (Prefix passt nicht) bleiben unangetastet. Bedeutet: ein erneuter Klick auf „Gebühren als Ausgaben" heilt die Altbestand-Beschreibungen.
- API-Antwort + Audit (`stripe.import_fees`) liefern zusätzlich `updated`; das UI-Toast zeigt „N Stripe-Gebühren verbucht, M Beschreibungen aktualisiert".

#### PayPal-Gebühren-Split (Stand 2026-07-26)
Zahlt der Kunde über Stripe per **PayPal**, zieht Stripe eine **Gesamtgebühr** ab, die zwei Anteile enthält: den Stripe-Anteil (`stripe_fee`) und die **PayPal-Durchleitungsgebühr** (`payment_method_passthrough_fee`). Beide stehen einzeln in `charge.balance_transaction.fee_details[]`. Der „Gebühren als Ausgaben"-Button legt jetzt für solche Zahlungen **ZWEI Ausgaben** an — eine mit Anbieter „Stripe", eine mit Anbieter „PayPal". Reine Kartenzahlungen (keine Durchleitungsgebühr) erzeugen weiterhin genau EINEN Stripe-Eintrag (unverändert).
- **Split-Quelle:** `import-fees` lädt pro Transaktion die Charge mit `expand: ['balance_transaction']`, summiert `fee_details` nach Typ (`payment_method_passthrough_fee` = PayPal, Rest = Stripe). Split greift nur, wenn ein Durchleitungsanteil > 0 existiert UND `stripe + paypal == tx.fee` (±0,02 € Sanity). Sonst Fallback = ein Stripe-Eintrag über die volle Gebühr.
- **Rückerstattungen** werden pro Gebühren-Typ zurückgerechnet (Refund-`fee_details` nach Typ; ohne Detail-Aufschlüsselung → alles dem Stripe-Anteil gutgeschrieben, da PayPal-Durchleitungsgebühren i.d.R. nicht erstattet werden). `effektiv = max(0, brutto + credit)` pro Anteil.
- **Idempotenz:** Stripe-Anteil weiter `source_type='stripe_fee'`, `source_id=tx.id`; PayPal-Anteil `source_id='<tx.id>:paypal'`. Beide Beschreibungen selbstheilend (Prefix `Stripe-Gebühr` bzw. `PayPal-Gebühr`). Das Stripe-Anteil-Vorhandensein bleibt das primäre Gate — ist es schon da, werden nur beide Beschreibungen geheilt, KEINE neuen Stripe-Calls (verhindert nachträgliche Doppelverbuchung). **Kategorie beider Einträge bleibt `stripe_fees`** (Zahlungsabwicklungs-Bucket für EÜR/DATEV) — die Unterscheidung läuft über `vendor` (Stripe/PayPal) + Beschreibung, keine Migration.
- API-Antwort + Audit liefern zusätzlich `paypalImported`; UI-Toast zeigt z. B. „5 Stripe-Gebühren verbucht, 2 PayPal-Gebühren".

### Push-Notifications (Admin-PWA, Stand 2026-04-17)
Web-Push-Notifications für die Admin-PWA. Alle Events, die `createAdminNotification()` triggern (neue Buchung, Stornierung, Schaden, Nachricht, Bewertung), erzeugen automatisch auch eine Push-Notification — auch wenn die PWA gerade nicht offen ist.

- **Library:** `web-push` (npm) für VAPID-Push
- **DB:** `push_subscriptions` (id, endpoint UNIQUE, p256dh, auth, user_agent, device_label, admin_user_id FK → admin_users, created_at, last_used_at) — Migrationen `supabase-push-subscriptions.sql` + `supabase-push-per-user.sql`
- **Lib:** `lib/push.ts` → `sendPushToAdmins({ title, body, url, tag }, { requiredPermission? })` — non-blocking, räumt expired Subscriptions automatisch auf (404/410)
- **Per-User-Filter (Stand 2026-04-26):** `createAdminNotification()` mappt jeden `type` auf eine Permission (`new_booking → tagesgeschaeft`, `new_ugc → kunden`, `payment_failed → finanzen`, etc.) und sendet Push nur an Mitarbeiter, deren Account diese Permission hat. Owner kriegen immer alles. Subscriptions ohne `admin_user_id` (Legacy-ENV-Login) werden als Owner behandelt — Backward-Compat.
- **APIs:**
  - `GET  /api/admin/push/vapid-key` (öffentlicher Key fürs Subscribe im Browser)
  - `POST /api/admin/push/subscribe` (speichert Endpoint per upsert)
  - `POST /api/admin/push/unsubscribe` (löscht Endpoint)
  - `POST /api/admin/push/test` (Test-Push an alle Geräte)
- **Service-Worker** (`public/sw.js`): `push` + `notificationclick` Handler — fokussiert bestehende Admin-Tabs oder öffnet neuen
- **UI:** `components/admin/PushNotificationsSection.tsx` in `/admin/einstellungen` — Subscribe/Unsubscribe/Test-Buttons, erkennt Browser-Support + Permission-Status + VAPID-Konfiguration
- **Hook:** `lib/admin-notifications.ts` ruft nach jedem `createAdminNotification` automatisch `sendPushToAdmins()` auf
- **Setup-Reihenfolge** (Go-Live):
  1. `npx web-push generate-vapid-keys`
  2. Coolify-Env: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT=mailto:kontakt@cam2rent.de`
  3. SQL-Migration `supabase-push-subscriptions.sql` ausführen
  4. Admin-PWA installieren (Homescreen) → `/admin/einstellungen` → "Push aktivieren"

#### Push-Typen pro Mitarbeiter einstellbar + zentraler Typen-Katalog (Stand 2026-07-28)
Jeder Mitarbeiter kann jetzt festlegen, welche **Benachrichtigungs-Typen** als
Push auf sein Gerät kommen — zusätzlich zum bestehenden Permission-Filter (der
die harte Grenze bleibt). Zwei Wege: **Self-Service** (jeder Admin für sich) +
**Owner-seitig pro Mitarbeiter** in der Mitarbeiter-Verwaltung. Reine
Verengung; das Benachrichtigungs-Center (Glocke) zeigt weiterhin alles.
- **Zentraler Katalog `lib/notification-types.ts`** (`NOTIFICATION_TYPES`) ist
  die einzige Quelle der Wahrheit: pro Typ `{ type, label, permission?, group }`.
  Daraus abgeleitet: `TYPE_TO_PERMISSION` (Push-Filter, früher in
  `lib/admin-notifications.ts` hartkodiert → jetzt importiert),
  `NOTIFICATION_TYPE_KEYS` (Validierung), `notificationTypesForUser(user)`
  (welche Typen ein Mitarbeiter überhaupt bekommen kann). **Neue Typen künftig
  nur hier eintragen** — Filter + beide UIs ziehen automatisch nach. (Import in
  Client-Komponenten vermeiden: die Datei importiert `PermissionKey` aus
  `lib/admin-users.ts` mit Node-`crypto` → würde ins Client-Bundle ziehen. Der
  Client bekommt den Katalog stattdessen über die Employees-GET-Antwort bzw. den
  Preferences-Endpoint.)
- **Speicherung:** Spalte `admin_users.push_prefs JSONB` (Migration
  `supabase/supabase-admin-users-push-prefs.sql`, idempotent, additiv). Form
  `{ "muted": ["new_review", ...] }` = **Opt-out-Liste** der abgewählten Typen.
  Leer/fehlend = alles an (Backward-Compat: neue Typen sind standardmäßig AN).
  Defensiv wie `inbox_address` behandelt — **NICHT** in `SELECT_COLS`/
  `sanitizeUser` (Login-kritisch). Helfer in `lib/admin-users.ts`:
  `getPushPrefsMap`, `getPushMutedForUser`, `setPushMuted` (Schema-Fehler →
  leer/klarer Migrations-Hinweis).
- **Filter** in `lib/push.ts` → `sendPushToAdmins`: lädt `push_prefs` im nested
  `admin_users(...)`-Select **defensiv mit Retry ohne die Spalte** (fehlt die
  Migration → Pushes fallen NICHT aus). Nach dem Permission-Filter wird eine
  Subscription verworfen, wenn `payload.tag` (= der Notification-Typ) in der
  `muted`-Liste des Users steht. **Gilt für Owner UND Mitarbeiter** (Owner kann
  so Rauschen stummschalten). Legacy-Subscriptions ohne `admin_user_id`
  (ENV-Login) können nicht stummgeschaltet werden → bekommen weiter alles.
  `sendPushToUser` (persönliche Termin-Reminder) bleibt unberührt.
- **Self-Service** `GET/PUT /api/admin/push/preferences` (jeder eingeloggte
  Admin, KEIN `mitarbeiter_verwalten` nötig): GET liefert die für den User
  relevanten Typen + aktuelle `muted`-Liste (ENV-Login → `{ legacy: true }`),
  PUT setzt die eigene `muted`-Liste (nur bekannte Typen). UI:
  `components/admin/PushPreferencesSection.tsx` als neue Section 8b unter
  `/admin/einstellungen` direkt nach der Push-Aktivierung (gruppierte Toggles,
  abgehakt = bekommt Push).
- **Owner-seitig pro Mitarbeiter** (`/admin/einstellungen/mitarbeiter`):
  `GET /api/admin/employees` liefert pro User `push_muted` + einmal den Katalog
  (`notificationTypes`); `PATCH /api/admin/employees/[id]` akzeptiert
  `push_muted: string[]` (validiert, **keine** Session-Invalidierung — nicht
  Login-kritisch). Edit-Formular zeigt `PushGrid` (gefiltert auf die Bereiche
  des Mitarbeiters), Listen-Ansicht zeigt „🔕 N Push-Typ(en) stummgeschaltet".
- **Neue Benachrichtigung `verification_pending`** (Permission `kunden`, lila
  Ausweis-Icon): feuert in `POST /api/upload-id`, sobald ein Kunde den Ausweis
  hochlädt (`verification_status='pending'`) — Deep-Link auf `/admin/kunden/[id]`.
  Schließt die Lücke, dass die offene Verifizierung bisher nur im Dashboard-
  Aufgaben-Widget sichtbar war, aber keinen Push auslöste. Auch in die
  Whitelist von `/api/admin/notifications/create` aufgenommen (dort außerdem
  `return_arrived`/`beleg_*`/`availability_alert` nachgetragen).
- **Vier weitere neue Typen (Stand 2026-07-28):**
  - **`auto_cancelled`** (Permission `tagesgeschaeft`) — die drei Auto-Storno-
    Crons (`auto-cancel`, `verification-auto-cancel`, `contract-auto-cancel`)
    feuern jetzt diesen eigenen Typ statt `booking_cancelled`, damit
    automatische Stornos getrennt von manuellen stummgeschaltet werden können.
  - **`adjustment_paid`** (Permission `finanzen`) — `stripe-webhook`
    (`booking_type='price_adjustment'`) feuert, sobald eine Nachzahlung aus der
    Bestellbearbeitung eingeht (nur wenn der Status-Flip wirklich griff).
  - **`dunning_due`** (Permission `finanzen`) — der `dunning-check`-Cron feuert
    EINE Sammel-Benachrichtigung pro Lauf, wenn neue Mahn-Entwürfe erstellt
    wurden (kein Spam pro Rechnung), Deep-Link auf die offenen Posten.
  - **`new_feedback`** (Permission `berichte`) — `POST /api/feedback`
    (Konto-Feedback → `beta_feedback`) feuert, Deep-Link auf
    `/admin/beta-feedback`.
  Alle vier stehen im Katalog `lib/notification-types.ts`, haben Icons im
  `NotificationDropdown` und sind in der Create-Whitelist. **Newsletter-
  Anmeldung** wurde bewusst NICHT als Push angeschlossen (zu niedrig-wertig/
  häufig).
- **Go-Live TODO:** Migration `supabase/supabase-admin-users-push-prefs.sql`
  ausführen. Ohne sie funktioniert alles weiter (Filter defensiv ohne
  Stummschaltung, Self-Service/PATCH melden „Migration ausstehend" beim
  Speichern) — nur die persönliche Auswahl greift erst nach der Migration.

### Social-Media-Modul: FB + IG Auto-Posting (Stand 2026-04-19)
Vollautomatisches Posten auf Facebook-Page + Instagram-Business-Account über die Meta Graph API. Rein organisches Publishing — keine bezahlten Ads. KI-generierte Captions (Claude) + optional Bilder (DALL-E 3).

#### Architektur
- **DB-Tabellen** (`supabase-social.sql`):
  - `social_accounts` (id, platform, external_id, name, username, access_token, token_expires_at, linked_account_id, is_active)
  - `social_posts` (caption, hashtags, media_urls, media_type, link_url, platforms, fb/ig_account_id, fb/ig_post_id, status, scheduled_at, published_at, source_type, source_id, template_id, ai_generated, ai_prompt, error_message, retry_count)
  - `social_templates` (name, trigger_type, platforms, caption_prompt, image_prompt, default_hashtags, is_active) — 6 Seed-Vorlagen (Blog, Produkt, Set, Gutschein, Sommer, Winter)
  - `social_schedule` (name, template_id, frequency, day_of_week, day_of_month, hour_of_day, minute, next_run_at) — Redaktionsplan für wiederkehrende Posts
  - `social_insights` (post_id, platform, reach, impressions, likes, comments, shares, saves, clicks)
  - RLS aktiv, nur Service-Role-Zugriff
- **Lib (`lib/meta/`)**:
  - `graph-api.ts` — Meta Graph API Client (v21.0): OAuth, FB-Posting (Text/Photo/Album), IG zwei-Stufen-Publishing (Container + Publish), Insights, Long-Lived-Token-Exchange
  - `publisher.ts` — Orchestriert Cross-Posting FB+IG, Status-Tracking, Error-Handling pro Plattform (success/partial/failed)
  - `ai-content.ts` — `generateCaption()` (Claude Sonnet 4.6), `generateImage()` (DALL-E 3, 1:1), `generateFromTemplate()` Helper. Nutzt `admin_settings.blog_settings.anthropic_api_key` + `openai_api_key`
  - `auto-post.ts` — `autoPost(trigger, sourceId, variables)` non-blocking Helper. Erstellt Entwurf oder geplanten Post (Modus aus `admin_settings.social_settings.auto_post_mode`)
- **Admin-APIs** (`/api/admin/social/*`): accounts, posts, posts/[id], templates, templates/[id], schedule, schedule/[id], oauth, publish, generate, insights
- **Cron** (`/api/cron/social-publish`): Veröffentlicht fällige scheduled Posts, arbeitet Redaktionsplan-Einträge ab (KI-generiert), Re-Try fehlgeschlagener Posts (max 2). Crontab: `*/5 * * * *`

#### OAuth-Flow
- `/admin/social/einstellungen` → „Mit Facebook verbinden" → `/api/admin/social/oauth?action=start` → State-Cookie + Redirect zu Meta
- Meta-Callback → `/api/admin/social/oauth?code=...` → exchangeCodeForToken → exchangeLongLivedUserToken → getUserPages → für jede Page IG-Account ermitteln + alle als `social_accounts` upserten (60d Gültigkeit)
- Permissions: `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `pages_manage_metadata`, `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `read_insights`, `business_management`

#### Auto-Trigger
- **Blog-Publish** (`/api/cron/blog-publish`): Hook ruft `autoPost('blog_publish', ...)` für jeden frisch veröffentlichten Artikel — non-blocking
- **Geplant:** Produkt-Trigger (neue Kamera/Set), Gutschein-Trigger — Hook in Admin-Routen einzubauen

#### Admin-UI
- **Sidebar:** Neuer Eintrag „Social Media" als Collapse unter „Content" (parallel zu Blog), state in `localStorage.admin_social_collapsed`
- **`/admin/social`** — Dashboard: KPI-Karten (Veröffentlicht/Geplant/Entwürfe/Fehler), verbundene Konten, letzte Posts
- **`/admin/social/posts`** — Liste mit Status-Filter, Bild-Vorschau, KI-Badge, Source-Type-Badge
- **`/admin/social/posts/[id]`** — Post-Editor: Caption/Hashtags/Bild/Link/Schedule bearbeiten, Sofort-Veröffentlichen, Insights-Sync, Löschen (lokal + remote optional)
- **`/admin/social/neu`** — Neuer Post: Template-Auswahl + Variablen-Eingabe + KI-Generierung (Claude+DALL-E), Sofort/Plan/Entwurf
- **`/admin/social/redaktionsplan`** — Wiederkehrende Posts (täglich/wöchentlich/monatlich + Uhrzeit), Pause/Aktivieren
- **`/admin/social/vorlagen`** — Vorlagen-Verwaltung: Trigger-Typ, Caption-Prompt, Bild-Prompt, Default-Hashtags
- **`/admin/social/einstellungen`** — Verbindungen-Seite mit OAuth-Button, Account-Liste pro Plattform, Trennen-Button

#### Voraussetzungen für Go-Live
1. **SQL-Migration** `supabase-social.sql` ausführen (5 Tabellen + Trigger + RLS + 6 Seed-Vorlagen)
2. **Meta Developer App** (`developers.facebook.com`):
   - App-Typ: Business
   - Redirect-URI: `https://cam2rent.de/api/admin/social/oauth`
   - Produkte: Facebook Login for Business + Instagram Graph API
3. **Coolify Env-Variablen:** `META_APP_ID`, `META_APP_SECRET`
4. **Business-Verifizierung** im Meta Business Manager (Handelsregister + Ausweis, 1-5 Werktage)
5. **App Review** für Permissions `pages_manage_posts`, `instagram_content_publish` (2-7 Werktage, Screencast erforderlich)
6. **Crontab Hetzner:** `*/5 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/social-publish`
7. **Instagram-Account** als Business-Konto + mit FB-Page verknüpft (sonst kann die API nicht posten)

#### Kosten
- Meta Graph API: kostenlos
- Claude (Caption-Generierung): ~1-3 €/Monat bei 30 Posts
- DALL-E 3 (Bilder, optional): ~2-5 €/Monat bei 30 Posts
- **Summe: ~3-8 €/Monat** (KEINE bezahlten Ads — alles organisch)

#### Blog-Prinzip auf Social übertragen (Stand 2026-04-19, Phase 2)
Komplette Parallele zum Blog-System mit Themenpool, Serien, Redaktionsplan, Voll/Semi-Modus, 3-stufigem Faktencheck. Migration: `supabase-social-extended.sql`.

**Neue Tabellen:**
- `social_topics` (analog `blog_auto_topics`): Themenpool mit `used`-Flag, Kategorie (produkt/tipp/inspiration/aktion/bts/community/ankuendigung), Keywords, Plattformen, With-Image-Flag
- `social_series` + `social_series_parts` (analog blog_series): Mehrteilige Post-Serien mit Fortschrittszähler
- `social_editorial_plan` (analog blog_schedule): Konkreter Plan mit Datum/Uhrzeit + Status-Workflow `planned → generating → generated → reviewed → published`, inkl. `post_id`-Verknüpfung, Serien-Part-Link, `error_message` für Retry-Anzeige

**Neue APIs** (alle `/api/admin/social/*`):
- `topics` + `topics/[id]` (CRUD)
- `series` + `series/[id]` (CRUD, nested parts)
- `editorial-plan` + `editorial-plan/[id]` (CRUD, bei `scheduled_date`/`scheduled_time`-Änderung wird verknüpftes `social_posts.scheduled_at` mitaktualisiert)
- `editorial-plan/[id]/generate` (POST) — sofort-Generierung ohne Scheduler-Check
- `templates/seed` — idempotente Standard-Vorlagen-Import (Community/UGC, Ankündigung, Frage, Testimonial)
- `upload-image` — Datei-Upload (multipart, max 10 MB) in Supabase Storage Bucket `blog-images`
- `settings` — `admin_settings.social_settings` read/write
- `generate-plan` (Background-Job mit Status-Polling via `admin_settings.social_plan_job`): Bulk-Generierung mit Cancel-Möglichkeit, Fortschritt live sichtbar

**Neuer Cron `/api/cron/social-generate`** (stündlich, `0 * * * *`):
- Scheduler-Checks: Wochentag + Zeitfenster aus `social_settings`
- Vorlaufzeit `schedule_days_before` (default 2 Tage)
- Re-Entry-Schutz 10 Min via `admin_settings.social_generation_status`
- 3-stufiger Faktencheck (Brand-Wächter + Stil-Prüfer, `fact_check_enabled`)
- Voll-Modus: Post direkt `scheduled` → `social-publish` postet automatisch
- Semi-Modus: Post als `draft` → Admin muss freigeben
- Kern-Logik extrahiert in `lib/meta/generate-plan-entry.ts`, wird auch vom Sofort-Generate-Button aufgerufen

**Neue Admin-UI-Seiten:**
- `/admin/social/themen` — Tabs Einzelthemen + Serien (anlegen/löschen/verwalten, Fortschrittsbalken)
- `/admin/social/zeitplan` — 3-Spalten-Layout: Import-Datum + offene Themen + Serien | Plan-Liste mit Datum-Kachel
  - Kachel klickbar → Inline-Edit für Datum + Uhrzeit
  - Buttons: `⚡ Jetzt generieren` (bei `planned`), `🚀 Jetzt posten` (bei `generated`), `✓ gesehen`, `Überspringen`, `Löschen`, `Mehr` (Keywords/Prompt/Timestamps)
  - Post-Preview mit Caption + Bearbeiten-Link wenn generiert
- `/admin/social/plan` — KI-Bulk-Generator: N Tage, M Posts/Woche, Uhrzeit, Plattformen, with_images-Toggle
  - Background-Job, Seite darf verlassen werden, Progress-Bar + Live-Log der letzten 10 Schritte
  - Berücksichtigt letzte 200 Captions aus letzten 180 Tagen als "bereits behandelt" (Topic-Dedupe)

**Dashboard erweitert** (`/admin/social`):
- Live-Ampel (🟢/🟡/🔴) mit KI-Bot-Status, pollt alle 5 Sek
- `Neu laden`-Button oben rechts
- Nächste 5 Plan-Einträge als Teaser

**Einstellungen erweitert** (`/admin/social/einstellungen`):
- Block "Automatische Generierung" (Toggle + Modus Semi/Voll + Vorlaufzeit + Wochentage-Pills + Zeitfenster + Faktencheck-Toggle)
- Block "KI-Konfiguration": Standard-Ton, Zusatz-Kontext (Textarea), Globale Standard-Hashtags
- Button `⚡ Empfohlene Einstellungen laden` füllt Felder mit optimalen cam2rent-Vorgaben
- Auto-Post-Modus (draft/scheduled/published) + Delay-Minuten + pro-Trigger-Toggle

**Sidebar:** Social-Collapse um `Themen & Serien`, `Redaktionsplan` (= `/zeitplan`), `KI-Plan (Bulk)` erweitert.

**Freitext-Modus im Neuer-Post-Editor:**
- Wenn keine Vorlage gewählt: großes Textfeld für Ankündigungen/Community-Posts/Feature-Updates
- Placeholder zeigt UGC-Beispiele (Foto-Contest, Umfrage, Team-Update)
- Checkbox "Bild mit DALL-E generieren"
- Button "KI-Post erstellen" → Claude schreibt fertigen Post inkl. Hashtags

**Foto-Realismus-Booster** (`enhanceForPhotoRealism` in `ai-content.ts`):
- Hängt automatisch Anti-KI-Hints an jeden DALL-E-Prompt (iPhone 15 Pro, 35mm, keine 3D/CGI/illustration, natural skin)
- Greift nur wenn User-Prompt keinen expliziten Stil vorgibt
- Deutlich realistischere Bilder (weniger KI-Marketing-Look)

**Bild-Upload:**
- Button `📷 Hochladen` in `/admin/social/neu` + `/admin/social/posts/[id]` neben der Bild-URL
- Neue Standard-Vorlagen (via `/api/admin/social/templates/seed`): Community/UGC, Website-Ankündigung, Frage an die Community, Erfolgsgeschichte/Testimonial
- Button "↓ Standard-Vorlagen importieren" in `/admin/social/vorlagen` (idempotent)

#### Post-Permalinks (Stand 2026-04-19)
Meta gibt nach Publish nur nummerische Media-IDs zurück. Instagram-URLs brauchen aber Shortcodes (`/p/DAbC_123xy/`), keine numerischen IDs. Unser Link-UI führte deshalb zu "Beitrag nicht verfügbar".
- **Migration:** `supabase-social-permalinks.sql` — zwei Spalten `fb_permalink` + `ig_permalink` auf `social_posts`
- **Graph-API-Helper:** `getFacebookPermalink(postId, token)` (nutzt `?fields=permalink_url`) + `getInstagramPermalink(mediaId, token)` (`?fields=permalink`)
- **Publisher:** Nach erfolgreichem Publish werden pro Plattform die Permalinks geholt und in die DB gespeichert
- **UI:** "Auf FB/IG ansehen"-Links nutzen den Permalink; Fallback-Hinweis bei alten Posts: "(Link wird beim nächsten Post erfasst)"
- **Go-Live TODO:** SQL-Migration ausführen

#### Auto-Reels: Stock-Footage + Motion-Graphics (Stand 2026-04-21)
Vollautomatische Kurzvideos (9:16, 15–30 Sek) für Facebook- und Instagram-Reels. **Kein Auto-Publish** — jedes Reel landet standardmäßig als `pending_review` und muss vom Admin freigegeben werden, bevor es auf Meta geht.

**Zwei Vorlagen-Typen:**
- **Stock-Footage:** Pexels-API liefert kostenlose Action-Sport-Clips, FFmpeg stitcht 3–4 Szenen + Text-Overlays + CTA-Frame. Kosten ~0,02 €/Reel (nur Claude-Script).
- **Motion-Graphics:** Pure FFmpeg-Color-Frames mit animierten Text-Overlays. 0 € externe Kosten, 100 % markenkonsistent. Für Ankündigungen/Rabatte.

**Pipeline:**
1. Claude (`claude-sonnet-4-6`) schreibt Skript als JSON (Szenen mit Pexels-Suchbegriffen, Text-Overlays, CTA, Caption, Hashtags) — `lib/reels/script-ai.ts`
2. Pro Szene ein Pexels-Clip (`lib/reels/stock-sources/pexels.ts`, bevorzugt Portrait 9:16, Fallback Landscape)
3. System-`ffmpeg` (installiert via `apk add ffmpeg ttf-dejavu` im Runner-Dockerfile) rendert: Scale+Crop auf 1080×1920, drawtext-Overlay, Color-Frame für CTA, Concat-Demuxer, stiller AAC-Track (oder Musik-Mix)
4. MP4 + Thumbnail landen im Supabase Storage Bucket `social-reels` (public)
5. DB-Row `social_reels` mit `status='pending_review'` — Admin sieht Preview und entscheidet

**Admin-UI** (`/admin/social/reels`, neuer Eintrag in Social-Sidebar):
- **Liste:** Thumbnail-Grid, Status-Filter, Auto-Refresh wenn was rendert
- **Generator** `/neu`: Template + Topic + Keywords + FB/IG-Account-Auswahl → startet Background-Render
- **Detail** `/[id]`: HTML5 Video-Player, Caption/Hashtags editierbar, Skript-Ansicht, Render-Log, Buttons: **Speichern**, **Freigeben**, **Einplanen** (datetime-local), **Jetzt veröffentlichen**, **Neu rendern**, **Löschen** (lokal + remote)
- **Vorlagen** `/vorlagen`: CRUD für `social_reel_templates` (Skript-Prompt mit `{topic}`/`{product_name}`/`{keywords}`-Platzhaltern, Default-Dauer/Hashtags, Motion-Graphics-Farben)

**Meta Graph API** — Reels-Upload (`lib/meta/graph-api.ts`):
- **IG Reels:** `POST /{ig_id}/media` mit `media_type=REELS, video_url=...`, warten bis FINISHED (180s), dann `media_publish`
- **FB Reels:** 3-Phasen-Upload `/{page_id}/video_reels` (start → upload mit `file_url`-Header → finish mit `video_state=PUBLISHED`)
- Beide geben nach erfolgreichem Publish den Permalink zurück

**DB (`supabase/supabase-reels.sql`):**
- `social_reels` — Video + Script-JSON + Status-Workflow (draft → rendering → rendered → pending_review → approved → scheduled → publishing → published/partial/failed)
- `social_reel_templates` — Vorlagen mit Skript-Prompt + Styling
- `social_reel_plan` — Redaktionsplan (Datum + Uhrzeit + Topic + Template) für spätere Cron-gesteuerte Bulk-Generierung
- Seed: 4 Start-Vorlagen (Produkt-Spotlight Stock / Angebot Motion / Saison-Tipp Stock / Ankündigung Motion). Die Ankündigungs-Vorlage kann separat via `supabase/supabase-reels-ankuendigung.sql` idempotent nachgelegt werden, falls Haupt-Seed schon gelaufen.
- Seed: `admin_settings.reels_settings` mit `auto_generate=false, preview_required=true, pexels_api_key=''`

**APIs:**
- `GET/POST /api/admin/reels` — Liste / Generate (fire-and-forget, 202)
- `GET/PATCH/DELETE /api/admin/reels/[id]`
- `POST /api/admin/reels/[id]/approve` — setzt pending_review → approved oder scheduled
- `POST /api/admin/reels/[id]/publish` — sofort auf Meta posten
- `POST /api/admin/reels/[id]/rerender` — neuer Render mit gleichem Topic
- `GET/POST /api/admin/reels/templates` + `PATCH/DELETE /api/admin/reels/templates/[id]`
- `GET/POST /api/cron/reels-publish` — Cron für `scheduled`-Reels (max 5 pro Run, begrenzt wegen Render-Bandbreite)

**Test-Modus:** `publishReel()` skippt im Test-Modus den Meta-Call und setzt nur den DB-Status. Cron skippt komplett. Kein Meta-Billing-Risiko während Entwicklung.

**Go-Live TODO:**
1. **SQL-Migration** `supabase/supabase-reels.sql` ausführen (3 Tabellen + Seed-Templates + Default-Settings)
2. **Storage-Bucket** `social-reels` manuell in Supabase-Dashboard anlegen (Public: ON, MIME: video/mp4 + image/jpeg, 50 MB Limit reicht — unsere Reels liegen typisch bei 10–20 MB)
3. **Pexels API-Key** registrieren (kostenlos, https://www.pexels.com/api/) und in `/admin/social/reels/vorlagen` → Einstellungen hinterlegen (oder als `PEXELS_API_KEY`-Env in Coolify)
4. **Docker-Image neu bauen** (Dockerfile installiert jetzt `ffmpeg + ttf-dejavu` im Runner)
5. **Crontab Hetzner:** `*/5 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/reels-publish`

**Kosten-Übersicht:** ~0,02 €/Reel (Claude) + 0 € (Pexels + FFmpeg + Meta). Bei 30 Reels/Monat ≤ 1 €.

**Phase 3 Pro-Szene-Re-Render-UI (Stand 2026-04-27):** Admin tauscht einzelne Body-Szenen ohne kompletten Re-Render. Ausführliche Doku: `docs/reels/phase-3-summary.md`.
- **Pro-Szene-Persistierung**: Neue Tabelle `social_reel_segments` (id, reel_id FK CASCADE, index, kind `intro|body|cta|outro`, storage_path, duration, scene_data JSONB, source_clip_data JSONB, has_voice, voice_storage_path). Pro Render werden alle Pro-Szene-MP4s + TTS-Voice-MP3s zusätzlich zum Final-Video unter `social-reels/{reelId}/segments/` und `audio/` abgelegt. `renderReel` gibt jetzt `segments: PersistedSegment[]` zurück, der Orchestrator macht Storage-Upload + DB-Insert. Defensiv: bei fehlender Migration nur Warning, Initial-Render funktioniert weiter.
- **Segment-Regenerator** `lib/reels/segment-regenerator.ts` → `regenerateBodySegment({ reelId, segmentIndex, newSearchQuery?, newTextOverlay?, excludeClipIds? })`: Lädt alle Segmente aus DB+Storage, sucht neuen Stock-Clip (mit Exclusion bestehender Clips), rendert neues Body-Segment, mergt Body+CTA per xfade neu, concat'et mit Intro+Outro, mischt Voice-Track aus persistierten voice-N.mp3-Files + Music neu zusammen, ersetzt Storage-Files (segment + video + ggf. thumb), updated quality_metrics. Status-Gate: kein Tausch wenn `published`. Helper aus `ffmpeg-render.ts` exportiert (`runFfmpeg`, `buildClipFilter`, `buildBodyCtaWithCrossfade`, `pickKenBurnsVariant`, `STD_VIDEO_ENCODE_ARGS`, `TARGET_*`).
- **API-Routen**: `GET /api/admin/reels/[id]/segments` (Liste mit Storage-URLs + Cache-Bust), `POST /api/admin/reels/[id]/segments/[segmentId]` (Tausch, Status-Gate für `scheduled` mit `confirm`-Flag, Audit-Log `reel.regenerate_segment`), `GET /api/admin/reels/preview-stock?query=…&source=pexels|pixabay` (Top-6-Treffer für künftige Live-Vorschau). `maxDuration=300` auf Regenerate.
- **Admin-UI** auf `/admin/social/reels/[id]`: neue „Szenen"-Section unter Skript. Grid (2/3/5 Spalten responsive) mit Mini-`<video>` pro Segment, Kind-Badge, scene+source-Info, 🔊-Indicator. Pro Body-Segment Buttons „🔄 Neuer Clip" (gleiche Query, anderer Treffer) + „✏️ Query" (Modal mit Text-Input → Tausch mit anderer Query). Loading-Overlay während Tausch. Hinweis-Banner für pre-Phase-3-Reels.
- **Cleanup-Cron** `/api/cron/reels-segment-cleanup` (täglich 04:00): löscht `segments/` + `audio/` für Reels mit `status='published'` und `published_at < now() - 30 days`. Final `video.mp4` + `thumb.jpg` bleiben. Pro Run max 50 Reels, `acquireCronLock` verhindert Parallel-Läufe. Storage-Verbrauch pendelt sich bei ~1.2 GB ein (60 Reels/Monat × 20 MB Segmente, mit 30-Tage-Retention).
- **Migration**: `supabase/supabase-reel-segments.sql` (idempotent, Tabelle + Indizes + RLS + Trigger).
- **Bekannte Limitierungen**: Tausch nur für Body, Live-Vorschau im Query-Modal noch nicht aktiv (Endpoint vorhanden, Frontend-Grid kommt in Phase 3.x), Voice bleibt beim Body-Tausch unverändert (Tausch ist visuell-only).

**Render-Stuck-Fix (Stand 2026-04-27):** Reels blieben nach erfolgreichem ffmpeg-Render auf `status='rendering'` hängen — UI zeigte ewig „Rendert…", Video-Player schwarz, Caption/Hashtags leer, obwohl die Phase-Logs `segments_persisted · 9/9` zeigten. Ursache: das finale UPDATE in `lib/reels/orchestrator.ts` schrieb Status + `quality_metrics` in einem Rutsch. Wenn die `quality_metrics`-Migration noch nicht durch war ODER ein anderer Fehler auftrat, wurde der Fehler stillschweigend geschluckt (Retry ohne quality_metrics prüfte den Folgefehler nicht, andere Fehler hatten gar kein Handling). Fix: Critical-Update (status, video_url, caption, hashtags, script_json, render_log, error_message) wird zuerst geschrieben — bei Fehler `phaseLog('final_update_failed')` + Throw → äußerer catch setzt `status='failed'` mit lesbarer Error-Message statt stumm hängen. `quality_metrics` läuft als zweiter optionaler UPDATE mit eigenem Try/Catch. Neuer Phase-Log-Eintrag `render_complete` markiert den Abschluss. Plus: `duration_seconds` wird jetzt mit `Math.round()` auf INT gecastet (FFprobe liefert Floats, Postgres-Spalte ist INT — sonst „invalid input syntax for type integer" beim Final-UPDATE). Recovery für bestehende Stuck-Reels: „Render abbrechen"-Button auf Reel-Detail-Seite (setzt auf `failed`, dann „Neu rendern" möglich).

**Live-Render-Status auf Reel-Detail-Seite (Stand 2026-04-27):** Neue Komponente `components/admin/ReelRenderStatus.tsx` parst den `render_log` und zeigt während `status='rendering'` einen Live-Status-Block oben auf `/admin/social/reels/[id]`. Inhalte: aktuelle Phase mit Emoji + Spinner, Gesamtdauer (bevorzugt aus dem juengsten `started`-Phaseneintrag, fallback `created_at`), Sekunden-seit-letztem-Log-Update mit phasen-spezifischer Stuck-Schwelle (script 180s, stock 90s, voice 240s, ffmpeg 1800s, upload 180s, segments 180s, finalize 60s), 7-Phasen-Timeline als Kacheln (done/active/pending/failed). Bei 70 % Schwelle → amber Warnung, bei 100 % → roter „Render hängt vermutlich"-Hinweis mit Aufforderung zum Abbrechen. Phase-Time wird als UTC interpretiert (Orchestrator schreibt `toISOString().slice(11,19)`), `Date.UTC()` statt lokaler `setHours()` — sonst tz-falsch um 1-2 h. Tick alle 1 s für Sekunden-Counter, Page-Polling alle 4 s für neue Phasen.

**Phase 2 Stilistische Aufwertung (Stand 2026-04-26):** Crossfades, Ken-Burns, gebrandeter CTA + Outro, Quality-Metrics in DB. Ausführliche Doku: `docs/reels/phase-2-summary.md`.
- **Crossfades**: 0.4 s `xfade` zwischen Body-Szenen + CTA. Concat ist jetzt zweistufig: Body+CTA → `body-cta.mp4` (Re-Encode mit STD-Args), dann Final-Demuxer `[intro?, body-cta, outro?]` mit `-c copy`. Voice-Track-Dauer wird pro Segment um xfade-Duration gekürzt (Mindestwert 0.5 s), damit Audio/Video synchron bleiben.
- **Ken-Burns**: Pro Stock-Szene zufällig (deterministisch via `reelId+sceneIdx`-Hash) Zoom-In, Zoom-Out, Pan-left oder Pan-right. Konfigurierbar pro Template via `social_reel_templates.motion_style` (`'static'` | `'kenburns'` Default | `'mixed'` ~50/50). **Hotfix 2026-04-28:** vorher per `zoompan`-Filter umgesetzt — der behandelt jeden Input-Frame als Standbild und produziert daraus mehrere Output-Frames mit Zoom, was bei Video-Input die echte Bewegung des Stock-Clips komplett einfriert (Reels sahen wie Slideshow aus Standbildern aus). Ersetzt durch zeit-basierte `scale + crop`-Kette: Pre-Scale auf 1.10× → `crop` mit `t`-Expressions (Zoom: variable Crop-Größe von 1.02× ↔ 1.10×; Pan: konstantes 1.10× mit zeit-abhängiger X-Position) → Post-Scale zurück auf 1080×1920. Drei Per-Frame-Filter, die echte Video-Frames durchlassen. Render-Zeit ähnlich wie zoompan.
- **CTA + Outro voll gebrandet**: Beide Frames nutzen jetzt das gleiche Layout — Pre-rendered `assets/reels/cta-gradient.png` (1080×1920 Navy→Blue) + Logo oben + Headline (Inter Tight 88pt weiss) + Subline (Inter Tight 52pt Cyan) + Pre-rendered `assets/reels/cta-url-pill.png` (720×140 weiss mit 28px Border-Radius + Drop-Shadow) + drawtext "cam2rent.de" auf Pill (44pt Dark Navy). Outro hat feste Subline „Action-Cam mieten in Berlin". Generator-Skript: `scripts/reels/generate-cta-assets.mjs` (Sharp-basiert, einmalig auszuführen). Fallback bei fehlenden PNGs: alter Color-BG + drawtext.
- **Quality-Metrics**: Neue JSONB-Spalte `social_reels.quality_metrics` mit `file_size_bytes`, `avg_bitrate_kbps`, `segment_count`, `source_resolutions`, `stock_sources`, `render_duration_seconds`, `font_used`, `motion_style`. Defensiver DB-Write: Falls Migration noch nicht durch, Spalte wird verworfen ohne Fehler. Admin-UI auf `/admin/social/reels/[id]` zeigt collapsible Block „Render-Metriken".
- **Migrationen**: `supabase/supabase-reels-motion-style.sql` + `supabase/supabase-reels-quality-metrics.sql` (beide idempotent).
- **Pixabay-UI-Feld**: Neues Eingabefeld unter `/admin/social/reels/vorlagen` (Settings-Card neben Pexels-Key) für `pixabay_api_key`. Solange leer → Pexels-only.

**Phase 1 Quick-Wins (Stand 2026-04-26):** Visuelle Verbesserungen in `lib/reels/ffmpeg-render.ts` + neuer Multi-Source-Stack unter `lib/reels/stock-sources/`. Ausführliche Doku: `docs/reels/phase-1-summary.md`.
- **Thumbnail-Bug** (Z. 800ff): Snapshot kommt jetzt aus dem **ersten Body-Segment** bei `-ss 0.8`, nicht mehr aus `finalPath` bei `-ss 1`. Das alte Verhalten zeigte immer das Intro-Logo.
- **Doppel-Encode eliminiert**: Neue Konstante `STD_VIDEO_ENCODE_ARGS` (libx264 high@4.0, GOP=60, sc_threshold=0, preset=medium, crf=20) — alle 5 Pro-Segment-Encodes (Intro/Outro/Stock-Body/Stock-CTA/MG-Body/MG-CTA) sind bitstream-kompatibel. Concat läuft jetzt mit `-c copy -movflags +faststart` (Stream-Copy statt Re-Encode → ~30 % schneller).
- **Auflösungs-Floor** auf Stock-Clips: `pickBestVideoFile` (Pexels) + `pickBestPixabayFile` ignorieren Varianten unter 1080 px in der kürzeren Dimension. Sub-1080p-Clips werden übersprungen, der nächste Treffer probiert.
- **Multi-Source Stock Footage** (neu): `lib/reels/stock-sources/{types,pexels,pixabay,index}.ts` als Adapter-Architektur. `findClipForQuery({ seed, excludeIds, minHeight })` wählt deterministisch via `reelId`-Hash zwischen Pexels und Pixabay. Bei nur einem konfigurierten Key (Pexels) bleibt das Verhalten unverändert. `render_log` enthält pro Reel `[stock-sources] pexels=N pixabay=M` + pro Segment `[seg-i] source=… ext_id=… res=W×H`.
- **Inter Tight als Marken-Schrift**: `assets/fonts/InterTight.ttf` (Variable Font, OFL) wird vom Dockerfile nach `/usr/share/fonts/cam2rent/` kopiert + `fc-cache -fv`. `detectFontPath()` cached die Wahl beim ersten Render und fällt auf DejaVuSans-Bold zurück, falls Inter Tight nicht installiert ist. **Hinweis:** Variable Font rendert im FreeType-Default als Regular (wght=400). Echtes ExtraBold benötigt eine statische TTF, kann später unter gleichem Pfad hinterlegt werden.
- **Migration**: `supabase/supabase-reels-pixabay-key.sql` (idempotent, ergänzt `pixabay_api_key`-Default im `reels_settings`-JSON).
- **.env.example**: `PIXABAY_API_KEY=` ergänzt.

**Skript-Prompt geschärft (Stand 2026-04-26):** `lib/reels/script-ai.ts` SYSTEM_PROMPT komplett überarbeitet:
- **Hook-Regeln:** Szene 1 max 4 Wörter, FRAGE/ZAHL/IMPERATIV/UNVOLLSTÄNDIGER SATZ, verbotene Eröffnungen ("Bereit für…", "Du…", "Hier ist…", Superlative).
- **CTA-Regeln:** Headline NIE "Jetzt mieten" — muss eine von vier Achsen treffen (Zeit/Preis/Use-Case/Knappheit). Subline beginnt immer mit Verb im Imperativ. voice_text nennt einmal die Domain.
- **Caption-Regeln:** Erste Person, erster Satz Mini-Story (kein Sales-Hook), letzter Satz weicher Hinweis auf cam2rent.de, keine Emojis im Caption-Text.
- **Pexels-Search-Queries:** explizite Gut/Schlecht-Beispiele (zu generisch + zu spezifisch).
- **Scene-Count nach Dauer:** 15s = 3-4 Szenen, 30s = 6-7 Szenen.
- **Variations-Pflicht:** Neuer Helper `buildVariationBlock()` lädt die letzten 10 Reels (status `rendered+`) aus `social_reels` und hängt deren Hooks/CTAs/Caption-Eröffnungen als „NICHT wiederholen"-Liste an den System-Prompt — Claude kopiert sich nicht selbst. Defensiv: bei DB-Fehler stiller Fallback ohne Block.
- **`kind`-Enum:** umgestellt von `'intro'|'middle'|'cta'` auf `'hook'|'body'|'transition'`. Alte DB-Werte bleiben durch Union-Type lesbar (Backwards-Compat, in der UI wird `kind` aktuell nirgends ausgelesen — nur als Hint für Claude).
- **Letzte Prüfung:** 7-Punkt-Checkliste am Ende des Prompts erzwingt Selbst-Validierung.

**Voice-Preview + ElevenLabs-Provider (Stand 2026-04-27):** Vorher gab's nur OpenAI-TTS und keine Vorschau. Beides erledigt: Probehoer fuer beide Provider direkt im Settings-UI, ElevenLabs als Premium-Provider fuer DE.
- **Provider-Switch:** `admin_settings.reels_settings.voice_provider` kann `'openai'` (Default) oder `'elevenlabs'` sein. `lib/reels/tts.ts` exportiert jetzt drei Funktionen: `generateSpeechOpenAI` (alter Pfad), `generateSpeechElevenLabs` (neu), `generateSpeechFromSettings` (Switch). Der Reel-Orchestrator ruft nur noch `generateSpeechFromSettings` und ist provider-agnostisch.
- **ElevenLabs-Settings-Felder** in `reels_settings`: `elevenlabs_api_key`, `elevenlabs_voice_id`, `elevenlabs_voice_name` (cached fuer UI-Anzeige), `elevenlabs_model_id` (`eleven_multilingual_v2` Default + `_turbo_v2_5` + `_flash_v2_5`), plus Voice-Settings-Slider `elevenlabs_stability`, `elevenlabs_similarity_boost`, `elevenlabs_style`, `elevenlabs_speaker_boost`. Style-Mapping (`calm` / `normal` / `energetic`) liefert sinnvolle Defaults via `styleToElevenLabsSettings()`.
- **Voices-Listing-API** `GET /api/admin/reels/elevenlabs-voices?api_key=…` (optional Override fuer Test vor dem Speichern). Ruft `https://api.elevenlabs.io/v1/voices`, slimt auf relevante Felder (voice_id, name, category, labels, preview_url, description). Fehler werden als 502 mit Original-Message zurueckgegeben.
- **Voice-Preview-API** `POST /api/admin/reels/voice-preview` jetzt provider-aware. Body: `{ provider: 'openai' | 'elevenlabs', ... }`. Bei OpenAI: `voice/style/model/text`. Bei ElevenLabs: `voiceId/modelId/style/stability/similarity_boost/style_weight/speaker_boost/apiKey?/text`. Liefert weiterhin `audio/mpeg`. Rate-Limit 10/min/IP.
- **UI** auf `/admin/social/reels/einstellungen` (Voice-Card komplett umgebaut):
  - Provider-Radio-Karten oben (OpenAI billig vs. ElevenLabs natuerlich)
  - **OpenAI-Block** wie bisher: 6 fixe Stimmen + Style + Modell + Probehoer-Grid
  - **ElevenLabs-Block:** API-Key-Input + Modell-Dropdown + Style + „Stimmen laden"-Button → laedt Voices vom Account, zeigt 2-Spalten-Grid mit Name/Category/Labels und 2 Buttons pro Voice („▶ Test" + „Auswählen"). Sliders fuer Stability/Similarity/Style + Checkbox Speaker-Boost. Test-Text-Textarea wird zwischen beiden Providern geteilt.
  - Memory-Leak-Schutz: Blob-URLs werden via `URL.revokeObjectURL` freigegeben, Audio-Element wird beim Unmount gestoppt + src geleert.
- **Kosten-Hinweis:** OpenAI ~0,003 €/Reel, ElevenLabs je nach Plan ~0,03–0,15 €/Reel. Per-Click-Preview kostet jeweils ein Sample-Volumen.

**Voice-Quality + Anti-Truncate-Fix (Stand 2026-04-27):** Drei Aenderungen damit die Reel-Stimme nicht mehr abgehackt klingt und voice_text nicht mehr mitten im Wort endet:
- **TTS-Default `tts-1-hd`** statt `tts-1` (Quality bump fuer ~+0.003 €/Reel) in `lib/reels/tts.ts`, `lib/reels/orchestrator.ts` und der UI-Default unter `/admin/social/reels/vorlagen` (HD steht jetzt oben + „empfohlen"-Label).
- **Soft Fade-Out** beim Voice-Trim in `lib/reels/ffmpeg-render.ts`: vorher `-t dur` Hard-Cut → bei mid-sentence Truncate ein hoerbarer Klick. Jetzt `apad=whole_dur=dur,afade=t=out:st=(dur-0.25):d=0.25` → die letzten 250 ms werden ausgeblendet, ein zerschnittener Halbsatz wirkt wie ein bewusst abklingender Trail.
- **Skript-Prompt verschaerft** in `lib/reels/script-ai.ts`: Wort-Budget runter von „~12 Woerter pro 5 s" (=2.4 w/s, zu eng am Limit) auf **MAX 1.8 Woerter pro Sekunde Szenen-Dauer**. Konkrete Mapping-Tabelle fuer Claude (4 s = max 7 Woerter, 5 s = max 9, etc.). Hook-Limit auf 5 Woerter runter (vorher 8). CTA-Voice-Limit als Funktion der `cta_frame.duration` (3 s = 5 Woerter inkl. „cam2rent punkt de" als 3 Woerter zaehlend), CTA-Default-Dauer auf 3-4 s hoch (vorher 2-3 s — zu kurz fuer Domain). Selbst-Check-Punkt 8 ergaenzt: „Hat KEIN voice_text mehr als 1.8 Woerter pro Sekunde Szenen-Dauer?".

Hintergrund Bug: Voice-MP3 wurde pro Szene auf `Math.max(0.5, duration - XFADE_DURATION)` gepad/getrimmt (sonst Audio/Video-Sync nach Crossfade kaputt). Wenn TTS aber laenger gesprochen hat als die Szene, wurde mit `-t dur` hart abgeschnitten — typisch im letzten Body, weil der User dann direkt das Outro/CTA sieht und die Diskontinuitaet hoert. XFADE-Shrink bleibt notwendig (Sync), aber das Wort-Budget der Skript-Stufe sorgt jetzt dafuer dass die TTS-Audio meist innerhalb der Szene endet, und der afade-out maskiert verbleibende Mid-Word-Cuts.

#### Dev-Mode vs. Live-Mode (Meta-App)
Solange die App im "Development Mode" ist, sehen Posts nur App-Admins + Tester. Für öffentliche Sichtbarkeit muss die App auf "Live" geschaltet werden: Meta Developer Dashboard → Seitenpunkt "Veröffentlichen" → Button "App veröffentlichen". Voraussetzung: Datenschutz-URL, AGB-URL, Kategorie, App-Domain sind gesetzt (haben wir). Standard-Access auf Permissions reicht für eigene Kanäle — **kein App Review nötig** solange nur cam2rent-eigene FB-Page + IG-Business bespielt werden.

#### Saison-Guard (Stand 2026-04-20)
Claude bekommt sonst kein Datum mit und erfindet z.B. Ski-Posts im April. Drei Stellen wurden gehärtet:
- **`lib/meta/season.ts`** — `seasonPromptBlock(date)` + `isTopicOutOfSeason(text, date)` + `getSeasonContext(date)`. Kennt Winter (Dez-Feb), Frühling (Mär-Mai), Sommer (Jun-Aug), Herbst (Sep-Nov) mit passenden Aktivitäten + Verbotsliste (z.B. "Skitour" im Frühling/Sommer/Herbst).
- **`generateCaption()` in `lib/meta/ai-content.ts`** — nimmt optional `postDate` und hängt den Saison-Block ("Heutiges Datum: …, Saison: Frühling. Verbot: Skitour, Schnee, …") an den System-Prompt. Standard: `new Date()`.
- **`generate-plan-entry.ts`** — übergibt `scheduled_date` als `postDate` und setzt saisonfremde Einträge auf `status='skipped'` statt zu generieren.
- **`/api/admin/social/generate-plan`** (KI-Themenplanung) — Saison-Block im Topic-Prompt + defensives Nachfiltern pro Datum; droppt saisonfremde Ideen und zeigt das im Job-Status.

#### Unabhaengige Bild-Positionierung pro Plattform (Stand 2026-04-20)
FB und IG zeigen Bilder in unterschiedlichen Aspect-Ratios (FB 4:5 portrait, IG 1:1 square). Der Admin kann jetzt den Bildausschnitt pro Plattform getrennt setzen — Vorschau UND echter Post folgen der Wahl.
- **DB-Migration:** `supabase-social-image-position.sql` — zwei TEXT-Spalten `fb_image_position` + `ig_image_position` auf `social_posts`, Default `'center center'`. Format: CSS object-position ("50% 30%").
- **UI:** `components/admin/ImagePositionPicker.tsx` — 9-Punkt-Raster (3x3) zum Anklicken. In beiden Editoren (`/admin/social/neu` + `/admin/social/posts/[id]`) direkt unter der Vorschau. "← IG-Position uebernehmen"-Link wenn beide Plattformen aktiv.
- **Preview:** `SocialPostPreview` nimmt `fbImagePosition` + `igImagePosition` und setzt sie als `style={{ objectPosition }}` auf das jeweilige `<img>`.
- **Publish:** `lib/meta/publisher.ts` → `cropImageForPlatform(url, aspect, position)` laedt das Bild, croppt mit sharp rund um den Focal-Point und lud das Ergebnis in `blog-images/social-crop-*.jpg`. FB kriegt 4:5, IG 1:1. Bei Position='center center' wird das Original unveraendert uebergeben (kein unnoetiges Re-Upload).
- **Go-Live TODO:** SQL-Migration ausfuehren.

#### Media-Library-Picker (Stand 2026-04-20)
Drei Bildquellen im Post-Editor (`/admin/social/neu` + `/admin/social/posts/[id]`): KI (bestehend), 📚 Bibliothek (neu), 📷 vom PC.
- **API:** `GET /api/admin/social/media-library` liefert kategorisierte Bildliste: Produkte (aus `admin_config.products`), Sets (`sets.image_url`), Blog (`blog_posts.featured_image`, 60 neueste), Social-Uploads (Storage `blog-images`, Prefix `social-`, 200 neueste).
- **Komponente:** `components/admin/MediaLibraryPicker.tsx` — Modal mit 4 Tabs + Suche + Thumbnail-Grid (4 Spalten auf Desktop). Klick auf Thumbnail uebernimmt die URL ins Bild-Feld.
- **Button:** "📚 Bibliothek" steht links neben "📷 Hochladen" in beiden Editoren. Beide Quellen gleichberechtigt.

#### Bild-KI mit Produktbild als Referenz (Stand 2026-04-20)
DALL-E 3 erfand sonst 20-Jahre-alte Kompaktkameras. Neu: Echte Shop-Produktbilder werden als Referenz an `gpt-image-1` (OpenAI, April 2025) übergeben, damit die generierte Szene die **exakte** Kamera enthält.
- **`lib/meta/product-image-resolver.ts`** — `resolveProductForPost(text)` scored Topic+Angle+Keywords gegen alle Shop-Produkte (Name/Brand/Model/Slug/Token-Matching, Threshold 10 = mindestens Modell-Match). Liefert bis zu 3 Produktbilder als Referenz. Reine Marken-Erwähnungen matchen nicht (zu unscharf).
- **`generateImageWithProductReference()`** in `ai-content.ts` — `gpt-image-1` edit-Endpoint, lädt Produktbilder via `toFile()` und baut sie in eine neue Szene ein. Prompt zwingt die KI, Kamera-Design, Proportionen, Farbe, Linsen-Position aus der Vorlage zu übernehmen. Output als `b64_json`, landet via `uploadToSocialStorage()` im `blog-images`-Bucket.
- **`generateSocialImage(scenePrompt, sourceText)`** — Smart-Wrapper: versucht erst `gpt-image-1` mit Referenz, fällt bei Fehler/ohne Match auf DALL-E 3 zurück. DALL-E bekommt dann den `modernCameraHint()` ("muss aussehen wie Hero 12 / Osmo Action 5 Pro / X4, NIEMALS retro Camcorder").
- **Eingebaut in:** `generateFromTemplate` (Auto-Post-Trigger), `generate-plan-entry.ts` (manuelle + Cron-Einzel-Generierung), `/api/admin/social/generate-plan` (Bulk-Plan), `/api/cron/social-generate` (stündlicher Cron).
- **Kosten:** `gpt-image-1` kostet ~$0.04-0.19 pro Bild (high quality). Bei 30 Posts/Monat ~1-6 €, DALL-E 3 vergleichbar. Fallback auf DALL-E bleibt erhalten, falls OpenAI gpt-image-1 blockt.

#### Post-Editor: KI-Neu-Generierung + Unsplash-Picker (Stand 2026-04-20)
Im Social-Post-Editor (`/admin/social/posts/[id]` + `/admin/social/neu`) stehen fünf Bildquellen zur Verfügung: 🎨 KI neu, 📸 Unsplash, 📚 Bibliothek, 📷 Hochladen, ✕ entfernen.

- **KI-Neu-Generierung:** `POST /api/admin/social/generate-image` — ruft intern `generateSocialImage(scenePrompt, caption)` auf (gpt-image-1 mit Produkt-Referenz, Fallback DALL-E 3). Rate-Limit: 20/h pro IP (Kosten-Schutz gegen Doppelklick-Spam). Button erfordert Caption (sonst grau). Confirm-Dialog mit Kosten-Hinweis (~0,04–0,19 €) vor dem Call.
- **Unsplash-Picker:** `components/admin/UnsplashPicker.tsx` — Modal mit Suche + Thumbnail-Grid. Vorschlags-Suchbegriff = erste 3 Worte der Caption. Nutzt `orientation=squarish` für Social-geeignete 1:1-Formate.
  - `GET /api/admin/social/unsplash?query=…&orientation=squarish` — Suche (12 Ergebnisse).
  - `POST /api/admin/social/unsplash` — lädt Bild in `blog-images`-Bucket, triggert Unsplash-Download-Event (API-Richtlinien-Pflicht), gibt öffentliche Supabase-URL zurück.
  - Recycelt den Access-Key aus `admin_settings.blog_settings.unsplash_access_key` — gleicher Key wie für Blog.
  - Fotografen-Credit wird pro Thumbnail + im Modal-Footer angezeigt.

#### KI-Plan Staleness-Detection + Reset (Stand 2026-04-20)
Der KI-Plan-Generator (`/admin/social/plan`) lief als Fire-and-Forget im Hintergrund. Wenn Next.js den Prozess killte (Deploy, OOM, Timeout), blieb `admin_settings.social_plan_job` ewig auf `status='running'` — User konnte keinen neuen Plan starten, UI zeigte „Läuft im Hintergrund…" für immer.
- **Staleness-Detection in `/api/admin/social/generate-plan` POST:** Jobs > 10 Min alt gelten als stale und dürfen überschrieben werden (kein 409 mehr).
- **DELETE `?reset=1`:** Kompletter Status-Reset auf idle — auch bei error/completed/cancelled/stale. Löscht nur die Status-Row in `admin_settings`, bereits erstellte Posts bleiben.
- **UI:** `JobStatusPanel` zeigt amber-gelbes Banner bei stale + "Zurücksetzen"-Button bei allen Endzuständen. Fallback-Text „Keine Details verfügbar" statt leerer roter Box.
- **Route-Config:** `export const runtime = 'nodejs'; export const maxDuration = 300;` — reduziert (aber eliminiert nicht) Serverless-Kills des Hintergrund-Teils.
- **Sofort-Reset per SQL** falls Zombie-State vor Deploy: `DELETE FROM admin_settings WHERE key = 'social_plan_job';`

#### Analytics-Dashboard Defaults + dynamischer Chart (Stand 2026-04-20)
- **Default-Zeitraum:** `DEFAULT_FILTERS.timeRange` von `'30tage'` auf `'heute'` geändert — beim Öffnen von `/admin/analytics` ist sofort „Heute" aktiv.
- **Bar-Chart folgt dem Filter:** Die Card „Aufrufe…" zeigt jetzt je nach Zeitraum-Filter:
  - Heute → 24 Stunden-Balken (HourlyChart, wie bisher)
  - 7 Tage / 30 Tage → pro-Tag-Balken über den gewählten Zeitraum
  - Monat → pro-Tag-Balken vom 1. des Monats bis heute
  - Jahr → 12 Monats-Balken (Jan-Dez)
- **Neue Komponente:** `LabeledBarChart` (Balken mit Datum-Labels, Tick-Dichte passt sich an)
- **Helper:** `getViewsChartTitle(tr)` + `buildFilteredViews(tr, history)` — aggregiert History-Daten in die passenden Buckets.
- **API:** `/api/admin/analytics?type=history` akzeptiert jetzt `?days=N` (max 400, für Jahresansicht). Live-Tab fetcht History automatisch nach, wenn `timeRange !== 'heute'`.

#### Timezone-Fix: Berlin-Zeit überall (Stand 2026-04-20)
Der Hetzner-Server läuft in UTC. Ohne explizite `timeZone`-Option nutzen `toLocaleDateString`, `getHours`, `getDate`, `toISOString().slice(0,10)` die Server-Timezone → zwischen 22:00-02:00 Berlin landen Daten auf dem UTC-Tag (Vortag/Vorwoche/Vorjahr/Vormonat). Hat sich u.a. als „Aufrufe heute 22-24 Uhr obwohl erst 01:23" gezeigt.
- **`lib/format-utils.ts`:** alle `fmtDate*`-Varianten nutzen jetzt `timeZone: 'Europe/Berlin'` → zentraler Fix für Rechnungen, Verträge, Admin-UI, E-Mails, alle PDFs.
- **`lib/timezone.ts`:** neue Helper `getBerlinHour(date)` + `getBerlinDateKey(date)` für Server-Aggregation.
- **`lib/booking-id.ts`:** Buchungsnummer (Jahr+KW) in Berlin-Zeit berechnet → Rechnungsnummer (abgeleitet) automatisch mitgefixt. Keine Silvester-/Wochenwechsel-Bugs mehr.
- **Analytics:** Hourly-Chart, History-Gruppierung, Buchungstrend, Blog-Tagesaggregate nutzen Berlin-Stunde/-Tag.
- **Buchhaltung:** Umsatzverlauf 12 Monate mit Berlin-Monatsgrenzen (Dezember-Umsatz rutschte sonst in Silvester-Nacht in Januar). Gutschriftnummer-Jahr in Berlin (Silvester-Bug).
- **Buchungen/Mietdauer:** `extend-booking`, `cron/auto-cancel`, `dashboard-data`, `utilization` nutzen Berlin-„heute".
- **Crons:** `reminder-emails`, `dunning-check`, `social-generate`, `blog-generate` berechnen „heute" + Offsets in Berlin.
- **E-Mails:** `booking/send-email` Mietzeitraum-Anzeige, `lib/email.ts` Rechnungsdatum + BGB-Zustimmungszeit, `lib/legal-pdf.tsx` Stand-Datum, `components/LegalPage.tsx` Stand-Datum — alles Berlin.

#### Resilienz gegen Supabase-Ausfälle (Stand 2026-04-20)
Bei Supabase-522 (Free-Tier-Compute-Overload) ist die Admin-UI + der Docker-Build sonst sehr anfällig. Zwei Härtungen:
- **NotificationDropdown Backoff:** Statt stur alle 30s zu pollen, verdoppelt sich das Intervall bei Fehlern (30s→60s→120s→240s→300s). Reset bei Erfolg. Polling pausiert wenn Tab im Hintergrund (`visibilityState`). 8s AbortController-Timeout verhindert gestapelte Pending-Calls. Entschärft 522-Kaskaden und senkt Free-Tier-Traffic drastisch.
- **Legal-Page Build-Timeout-Fallback:** `lib/get-legal-content.ts` wrappt jede Supabase-Query in `Promise.race` mit 5s-Timeout. Bei Timeout/Fehler → `null` → `components/LegalPage.tsx` rendert die hardcoded JSX-Version. Vorher: `/agb` und `/haftungsbedingungen` haben den Docker-Build mit 60s×3 Retries komplett abgewürgt, wenn Supabase hängte.

### Warteliste für Kameras ohne Seriennummer (Stand 2026-04-18)
Interesse an neuen Kameras testen, bevor sie eingekauft werden: Sobald für eine Kamera noch keine `product_unit` mit `status != 'retired'` angelegt ist, zeigt der Shop statt "Jetzt mieten" eine "Benachrichtige mich"-Box mit E-Mail-Formular.

- **DB-Tabelle:** `waitlist_subscriptions` (id, product_id, email, source, use_case, created_at, notified_at, UNIQUE(product_id, email)) — Migrationen `supabase-waitlist.sql` + `supabase-waitlist-use-case.sql`, RLS aktiviert (nur Service-Role)
- **API:** `POST /api/waitlist` (`{ productId, email, source, useCase? }`) — idempotent bei Duplikaten, legt automatisch Admin-Notification `new_waitlist` an (inkl. Push). Use-Case wird an die Notification-Message angehängt.
- **Admin-API:** `GET/DELETE /api/admin/waitlist` — durch Admin-Middleware geschützt
- **Admin-Seite:** `/admin/warteliste` (neuer Eintrag in Sidebar-Gruppe "Kunden & Kommunikation", Bell-Icon) — zeigt Einträge gruppiert nach Kamera + Spalte "Nutzung" als Pill + Löschen
- **Detection:** `lib/get-products.ts` lädt zusätzlich alle `product_units` (außer `retired`) und setzt `Product.hasUnits` (optional boolean). Waitlist-Modus = `hasUnits === false`.
- **Shop-UI:**
  - `ProductCard.tsx`: Statt "Jetzt mieten"/"Ausgebucht" → blauer "Benachrichtige mich"-Button + Badge "Demnächst verfügbar"
  - Produktdetailseite `/kameras/[slug]`: Statt Kalender → neue Komponente `WaitlistCard.tsx` mit Bell-Icon + Formular
- **`NotifyModal.tsx`** übernimmt `productId` + `source` (`'card' | 'detail'`) und postet gegen `/api/waitlist`. Enthält optionales Use-Case-Dropdown (Wassersport/Wintersport/MTB/Outdoor/Reisen/Motorsport/Familie/Vlog/Sonstiges) — bei "Sonstiges" erscheint ein Freitextfeld (max 200 Zeichen). Feld ist optional — leer lassen ist OK.
- **Notifications:** `new_waitlist`-Typ im `NotificationDropdown` (cyan Bell-Icon)

### Kundenmaterial-Anreize (UGC) (Stand 2026-04-24)
Kunden laden nach ihrer Miete Fotos/Videos hoch, erteilen granulare Nutzungsrechte, Admin moderiert. Freigabe löst automatisch einen 15%-Rabattgutschein aus (analog zum DANKE-Coupon-Flow). Wenn cam2rent das Material tatsächlich auf Social/Blog/Website veröffentlicht, gibt's on-top einen 25%-Bonus-Gutschein.

- **DB-Tabelle:** `customer_ugc_submissions` (Migration `supabase/supabase-customer-ugc.sql`) mit granularen Consent-Feldern (Website, Social, Blog, Marketing, Name-sichtbar), Consent-IP, Status-Workflow `pending → approved → featured → rejected/withdrawn`, reward + bonus coupon codes, featured_channel (`social|blog|website|other`). Unique-Index garantiert eine aktive Submission pro Buchung.
- **Storage-Bucket:** `customer-ugc` (privat, Service-Role-only) — muss manuell im Supabase-Dashboard angelegt werden (50 MB pro Datei, MIME `image/*`, `video/mp4`, `video/quicktime`, `video/webm`).
- **File-Type-Check:** `lib/file-type-check.ts` um `detectVideoType()` + `isAllowedVideo()` erweitert (MP4/MOV/WebM Magic-Byte-Signaturen). Client-MIME wird ignoriert.
- **Kunden-UI:** `/konto/buchungen/[id]/material` — 2-stufiger Flow (Upload + Consent). Button "Material hochladen & Rabatt sichern" in `/konto/buchungen` bei Status `picked_up|shipped|returned|completed`. Zeigt bei bereits aktiver Einreichung den Status + Gutschein-Code + Widerrufs-Button.
- **Kunden-APIs:** `POST /api/customer-ugc/upload` (FormData, Bearer-Token-Auth, Rate-Limit 5/h), `GET /api/customer-ugc/[bookingId]` (Status + Preview-URLs), `POST /api/customer-ugc/withdraw/[id]` (löscht Dateien, ausgegebene Gutscheine bleiben gültig).
- **Admin-UI:** `/admin/kunden-material` (Sidebar in "Kunden & Kommunikation", Icon Foto-Gallery) — Status-Filter-Kacheln (Wartet/Freigegeben/Veröffentlicht/Abgelehnt/Zurückgezogen), Moderations-Modal mit Medien-Grid, Consent-Übersicht, Auto-Open via `?open=<submissionId>` aus Notification-Link. Buttons: Freigeben + Gutschein, Ablehnen (mit Begründungs-Prompt), Feature für Social/Blog/Website (mit Bonus-Gutschein), Endgültig löschen.
- **Admin-APIs:** `GET /api/admin/customer-ugc?status=<filter>`, `GET/PATCH/DELETE /api/admin/customer-ugc/[id]`, `POST /api/admin/customer-ugc/[id]/approve` (erstellt `C2R-CONTENT-NNN`-Gutschein + E-Mail), `POST .../reject` (Begründung pflicht, Dateien-Delete optional), `POST .../feature` (channel-Parameter, erstellt zweiten `C2R-CONTENT-NNN`-Gutschein + E-Mail).
- **Coupon-Code-Format (Stand 2026-05-23):** `C2R-CONTENT-001`, `-002`, … durchgehend fortlaufend (kein Jahres-Reset), im Test-Modus `TEST-C2R-CONTENT-NNN`. Counter atomar via RPC `next_content_coupon_counter(p_is_test)` (Migration `supabase/supabase-content-coupon-counter.sql`, gleiche Bauart wie `next_booking_counter`), Fallback `SELECT-MAX`-Pattern wenn Migration fehlt. Approve und Feature teilen sich denselben Counter — ein Kunde mit beidem bekommt zwei aufeinanderfolgende Nummern (z.B. `-042` und `-043`). „Personalisiert" = account-gebunden: `target_type='user'`, `target_user_email`, `max_uses=1`, `once_per_customer=true` — nur der hochladende Kunde kann einlösen. **Altbestand:** Vor Umstellung ausgegebene `UGC-…`/`BONUS-…`-Codes bleiben gueltig (keine Datenmigration).
- **Lib:** `lib/customer-ugc.ts` — `loadUgcSettings()`, `createUgcCoupon()` (Signatur ohne `prefix`/`submissionId`), `nextContentCouponCode()` (intern), E-Mail-Helper `sendUgcApprovedEmail`/`sendUgcFeaturedEmail`/`sendUgcRejectedEmail` (E-Mail-Typen `ugc_approved`/`ugc_featured`/`ugc_rejected` in `TYPE_LABELS`).
- **Einstellungen:** `admin_settings.customer_ugc_rewards` steuert Rabatt-Prozente, Mindestbestellwerte, Gültigkeiten, max Dateien (5) + Größe (50 MB), Enabled-Flag. Default im Seed.
- **MediaLibraryPicker:** Neuer Tab "Kundenmaterial" zeigt approved/featured Bilder (mit Social- oder Website-Consent) — Admin kann UGC direkt in Social-Posts übernehmen. Signed URLs (24h).
- **Notifications:** `new_ugc`-Typ (amber Gallery-Icon), Link direkt auf Admin-Moderations-Modal.
- **Audit-Log:** `ugc.approve`/`reject`/`feature`/`update`/`delete` in ACTION_LABELS, Entity `customer_ugc`.
- **Rechtliche Einwilligung:** Upload-Formular mit Pflicht-Checkbox zu § 22 KUG + § 31 UrhG (einfaches, zeitlich unbegrenztes, widerrufliches Nutzungsrecht). Widerrufsrecht wirkt nur für künftige Nutzung — bereits ausgegebene Gutscheine bleiben gültig.
- **Go-Live TODO:**
  1. SQL-Migration `supabase/supabase-customer-ugc.sql` ausführen
  2. Supabase Storage-Bucket `customer-ugc` manuell anlegen (Public OFF, 50 MB, `image/*`, `video/mp4`, `video/quicktime`, `video/webm`)
  3. Bei Bedarf Rabatt-Staffelung unter `admin_settings.customer_ugc_rewards` anpassen
  4. Migration `supabase/supabase-content-coupon-counter.sql` ausführen (für das neue `C2R-CONTENT-NNN`-Code-Format). Ohne Migration läuft der Approve/Feature-Pfad per defensivem `SELECT-MAX`-Fallback weiter (Codes werden korrekt vergeben, nur ohne atomaren RPC-Schutz bei paralleler Last).

### Seriennummern-Scanner
QR-/Barcode-Scanner für die Admin-PWA, nutzt native `BarcodeDetector`-API (Chrome/Edge/Safari ≥ 17), Fallback auf manuelle Texteingabe. Erkennt: QR, EAN-13/8, Code128, Code39, Code93, Codabar, DataMatrix, ITF, UPC.

- **Komponente:** `components/admin/SerialScanner.tsx` — Modal mit `open/onResult/onClose/title` Props, stoppt Kamera-Stream automatisch bei Close
- **Eingebunden in:** `/admin/buchungen/neu` — Button neben dem Seriennummer-Feld pro Kamera
- **Erweiterungen geplant:** Versand-Druck-Seite (Übergabebestätigung), Buchungsdetails

### Marken-Logos (v4, Stand 2026-04-17)
Neues Logo-Paket mit Kamera-Icon + blauem Farbverlauf (Primary #3B82F6, Dark #1E40AF, Slate #0F172A).
- **Quelle:** `cam2rent-logos/` (Repo-Ordner mit README, SVG-Varianten + PNG-Exports + Favicons)
- **In der App verbaut:**
  - `public/logo/mark.svg` (nur Kamera-Icon, 120×80) — Navbar, Footer, Admin-Sidebar, Admin-Mobile-Header, Admin-Login
  - `public/logo.svg` — Referenz-Logo (v4) + Fallback
  - `public/favicon.ico` + `public/favicon/` (16–1024 px, light/dark)
  - `public/icon-192.png` + `icon-512.png` — PWA-Icons (Shop, light)
  - `public/admin-icon-192.png` + `admin-icon-512.png` — PWA-Icons (Admin, dark)
  - `public/logo/` — vollständiges Paket (alle SVG-Varianten + PNG-Exports)
- **PDFs:** Invoice, Mietvertrag, Legal, Haftungsbedingungen, Packliste nutzen inline `Svg`/`Rect`/`Circle`/`G` aus `@react-pdf/renderer` für das Kamera-Icon im Header (vektorbasiert, druckt sauber)
- **E-Mails:** Header-Logo als gehostete PNG (`https://cam2rent.de/favicon/icon-dark-64.png`) in allen 12 Resend-Headern (`lib/email.ts`, `lib/reminder-emails.ts`, `lib/contracts/send-contract-email.ts`)
- **Wasserzeichen:** `lib/image-processing.ts` → `createLogoWatermark()` nutzt neues v4-Kameraicon + Wortmarke (Schwarz, 12% Opazität) auf Produktbildern
- **Fix:** Ursprüngliche `cam2rent-v4-dark.svg` war identisch zu `-light.svg` (dunkler Text) — ersetzt durch echte Dark-Variante mit weißem Text + helleren Farbverlauf-Stops
- **Farbpalette:**
  - Primary dark `#1E40AF` (Gradient-Start Light)
  - Primary `#3B82F6` (Hauptblau)
  - Primary light `#60A5FA` (Gradient-Ende Dark)
  - Slate 900 `#0F172A` (Text, Objektiv)
  - Slate 50 `#F8FAFC` (Text auf Dark, Hintergrund)

### Versandpartner-Logos (Stand 2026-05-15)
Originale DHL- und DPD-Logos statt der bisherigen Fake-Pillen (gelb/rot mit Textbuchstaben).
- **Quelle:** `public/logos/shipping/DHL_Logo_2025-V1-0/Screen/` (offizielles DHL-Paket: BF/rgb/black/white-Varianten als SVG+PNG+PDF) + `public/logos/shipping/DPD_logo_{redgrad,redwhite,black,white}_rgb.png`
- **In der App verbaut:**
  - `public/logos/shipping/dhl.svg` (= DHL_Logo_BF_rgb.svg, gelber Brand-Frame + rotes DHL-Logo, 900×299, Aspect ~3:1) — die BF-Variante, weil der gelbe Hintergrund das Logo sofort als DHL erkennbar macht
  - `public/logos/shipping/dpd.png` (= DPD_logo_redgrad_rgb.png, roter Wuerfel + "dpd", 4097×1822, Aspect ~2.25:1)
  - `public/logos/shipping/dhl-white.svg` (= identisch zu dhl.svg, die gelbe BF-Box ist auch auf dunklem Hintergrund sichtbar) + `dpd-white.png` (weisse DPD-Variante fuer dunkle Hintergruende)
- **Komponente:** `components/ShippingLogos.tsx` mit Props `size: 'sm'|'md'` (Hoehe 20px/28px, Breite folgt aus Aspect-Ratio) + `variant: 'color'|'light'`. Default: `md` + `color`.
- **Eingesetzt in:** `components/home/HowItWorks.tsx` (size=sm, color — heller Hintergrund), `components/home/TrustBanner.tsx` (size=md, light — dunkler Hintergrund), `components/layout/Footer.tsx` (size=sm, light — dunkler Hintergrund).
- **Fix mit-gemacht:** Footer-Pillen + alte `dhl.svg`/`dpd.svg` (gelbe Box mit "DHL"-Text bzw. rote Box mit "DPD"-Text) durch die echten Logos abgeloest.

### Newsletter-H2 (Stand 2026-05-15)
`components/home/NewsletterSignup.tsx` — die `<h2>Sei zuerst dabei</h2>` erbte `color: #1a1a1a` aus dem globalen `app/globals.css`-h1-h6-Selector. Auf dem dunklen Newsletter-Gradient (slate-900/blue-950) war der Titel kaum lesbar. Fix: explizit `text-white` an die H2 gehaengt. Die `.dark`-Override in globals.css greift hier nicht, weil die Section selbst keinen Dark-Mode-Kontext setzt.

### next/image
- ProductCard + ProductImageGallery nutzen `next/image` (WebP, Lazy Loading)
- `next.config.ts`: Supabase + cam2rent.de Domains für Bilder erlaubt

### Produktbild-Verarbeitung (automatisch beim Upload)
- **API:** `POST /api/product-images` verarbeitet Bilder automatisch mit `sharp`
- **Skalierung:** 1200x900px (4:3), Bild zentriert auf weißem Hintergrund
- **Wasserzeichen:** cam2rent v4-Logo (Kamera-Icon + Wortmarke, 160×100 px) unten rechts (dezent, 12% Opazität, 20 px Rand)
- **Logo:** `public/logo.svg` — aktualisiertes v4-Logo (Kamera-Icon mit blauem Farbverlauf + Wortmarke "Cam2Rent")
- **Format:** Automatische Konvertierung zu WebP (85% Qualität)
- **Max Upload:** 10 MB (wird komprimiert auf ~50-150 KB)
- **Sharp im Docker:** `sharp` bleibt in `outputFileTracingExcludes` (RAM-Limit beim Build). Wird stattdessen im Dockerfile separat installiert (`npm install --platform=linuxmusl sharp`). Dynamischer Import mit Fallback wenn nicht verfügbar.
- **Set-Bilder:** Eigene API `/api/set-images` — Set-Name als Wasserzeichen unten mittig (55% Opazität)
- **Zentrale Bildverarbeitung:** `lib/image-processing.ts` — `processProductImage()` + `processSetImage()`

## Steuer
Steuer-Modus umschaltbar im Admin (/admin/einstellungen):
- `admin_settings.tax_mode`: 'kleinunternehmer' (default) oder 'regelbesteuerung'
- API: GET /api/tax-config → { taxMode, taxRate, ustId }
- Preise sind immer Bruttopreise, MwSt wird nur herausgerechnet bei Regelbesteuerung

## Buchungsverlängerung
- Stripe Redirect-Flow (nicht in-Modal): Payment → Redirect zu /konto/buchungen?extend_confirm=1 → confirm-extension API
- Extension-Context wird in sessionStorage gespeichert ('cam2rent_extension')

## Anlagenbuchhaltung + KI-Rechnungs-OCR (Stand 2026-04-21)
Volles Lager-/Anlagenmodul mit KI-gestuetzter Rechnungs-Analyse. Rechnung hochladen → Claude Vision extrahiert Lieferant, Positionen, Summen + schlaegt pro Position Anlagegut vs. Betriebsausgabe vor → Admin bestaetigt/korrigiert → System legt Assets bzw. Expenses an → Mietvertrag zieht aktuellen Zeitwert (asset.current_value) statt Kaution.

### Wiederbeschaffung & Haftung in Buchungsdetail (intern, Stand 2026-05-04)
Pro Buchung sieht der Admin auf `/admin/buchungen/[id]` jetzt eine eigene Section „Wiederbeschaffung & Haftung (intern)" direkt unter „Buchungsdaten":
- **Kompletter Wiederbeschaffungswert** als grosse Zahl oben (Summe aus Kamera + allen Zubehoer-Positionen).
- **Breakdown** pro Position (Kamera + Zubehoer mit Mengen + Pro-Stueck-Wert + Quelle: Anlage / Wiederb.-Wert / Kautions-Anker).
- **Was der Kunde maximal uebernimmt** als farbige Box (Premium gruen, Basis amber, Ohne rot) mit konkretem Eurobetrag + Erklaerung. Differenz zum vollen WBW wird ausgewiesen (geht ans Reparaturdepot bzw. muss bei „Ohne" manuell eingefordert werden).

**Berechnung:**
- Kamera-WBW: `assets.replacement_value_estimate` mit Vorrang vor `current_value`, Fallback `product.deposit`.
- Zubehoer pro Position: bei vorhandenen `accessory_unit_ids` Asset-Mittelwert pro `accessory_id`, sonst `accessories.replacement_value`.
- Kunden-Maximum: bei `haftung='premium'` = 0, bei `'standard'` = Eigenbeteiligung aus `haftung_config.eigenbeteiligungByCategory[product.category]`, sonst = voller WBW.

API: `GET /api/admin/booking/[id]` liefert die Daten ueber neues Feld `liability_summary`. Defensive Fallbacks falls Migrationen noch nicht durch sind.

#### Manuelle Anpassung der internen Haftungs-Box (Stand 2026-05-16)
Der Admin kann in dieser Box pro Buchung eine **andere Katalog-Kamera und/oder ein anderes Zubehoer** fuer die Wiederbeschaffungswert-Berechnung zuweisen — z.B. wenn die Auto-Quelle (Anlage/Inventar) fehlt oder die Buchung das falsche Produkt zugeordnet hat.
- **Wirkt ausschliesslich auf diese interne Anzeige-Box.** product_id, accessory_items, Preis, Mietvertrag, Packliste, Verfuegbarkeit der echten Buchung bleiben unveraendert.
- **DB:** Spalte `bookings.liability_override JSONB NULL` (Migration `supabase/supabase-bookings-liability-override.sql`, idempotent). Shape `{ camera_product_id?: string, accessories?: [{id, qty}] }` — beide Keys optional, jeder NULL = automatische Berechnung fuer diesen Teil.
- **API:** `PATCH /api/admin/booking/[id]` akzeptiert `liability_override` (saniert: camera_product_id ≤100 Zeichen, accessories ≤50 Zeilen, qty 1–99; `null` = zuruecksetzen). Defensiver Retry ohne die Spalte falls Migration aussteht (Status-/E-Mail-PATCH bricht nicht ab, reine Override-PATCHs liefern 503). `computeLiabilitySummary` setzt bei Override die unit_id-Asset-Pfade aus und nutzt fuer die Kamera Inventar-Durchschnitt(override-id) → Kaution; fuer Zubehoer die manuell gewaehlte Liste statt der Buchungs-Positionen. `liability_summary` liefert zusaetzlich `camera_overridden`, `accessories_overridden`, `override_camera_product_id`, `override_accessories`.
- **Refactor mitgenommen:** Der Zubehoer-Resolver (Sets→Sub-Items-Expansion) wurde aus dem GET-Handler in die modulweite Helper-Funktion `resolveAccessoryItems()` extrahiert und wird von beiden Pfaden (echte Buchung + Override) genutzt.
- **UI** (`LiabilitySection` in `/admin/buchungen/[id]`): „Bearbeiten"-Button + Badge „manuell angepasst" + „Auf automatisch zuruecksetzen". Edit-Modus: zwei unabhaengige Checkboxen („Kamera ueberschreiben" → Katalog-Dropdown, „Zubehoer ueberschreiben" → editierbare Zeilenliste mit Dropdown + Menge + Hinzufuegen/Entfernen). Page laedt zusaetzlich `/api/products` + `/api/admin/accessories` fuer die Dropdowns.

### Zubehör einer bestehenden Buchung echt bearbeiten (Stand 2026-05-18)
> **UI entfernt (Stand 2026-05-19):** Die eigenständige Sektion „Zubehör der
> Buchung bearbeiten" (`BookingAccessoryEditSection`) wurde aus
> `/admin/buchungen/[id]` ausgebaut, weil „Bestellung bearbeiten"
> (`BookingEditSection` / `booking_edit`-Branch) funktional Obermenge ist
> (nutzt intern denselben `applyAccessoryComposition`-Helper). Der unten
> beschriebene PATCH-Branch `accessory_edit` **bleibt im Backend bestehen**
> (kein UI-Einstieg, harmless, ggf. von externen Tools nutzbar) — die
> Beschreibung unten dokumentiert weiter das API-Verhalten. Für reine
> No-Payment-Zubehöränderungen läuft alles über „Bestellung bearbeiten"
> mit `settle:'none'`.

Eigene Sektion „Zubehör der Buchung bearbeiten" auf `/admin/buchungen/[id]` —
**unabhängig** von der reinen Anzeige-`liability_override`-Box (die bleibt 1:1
für WBW-/Kamera-Korrektur ohne Buchungsänderung). Hier ändert der Admin die
**echte** Zusammensetzung (`bookings.accessory_items`/`accessory_unit_ids`/
`accessories`), wodurch Packliste (PDF+HTML), Übergabeprotokoll, Scan-Workflow,
WBW-Box/-Vorschlag und Verfügbarkeit automatisch nachziehen (alles liest live aus
`GET /api/admin/booking/[id]`).
- **API:** `PATCH /api/admin/booking/[id]` neuer eigenständiger, früh
  zurückkehrender Body-Zweig `accessory_edit { items:[{accessory_id,qty}],
  reason, new_price_total? }`. **Keine Migration** (nur bestehende Spalten).
- **Grund Pflicht** (min. 10 Zeichen, analog Storno) → an `bookings.notes`
  angehängt (`Zubehör-Anpassung (TT.MM.JJJJ): … [— Preis neu: X,XX €]`) +
  `logAudit('booking.accessory_edit')` (ACTION_LABELS ergänzt).
- **Verfügbarkeit hart blockiert:** pro neuer/erhöhter Position
  `requiredDelta = max(0, neu − alt)` gegen `available_qty_remaining` aus
  internem Fetch auf `/api/accessory-availability` (zählt die eigene Buchung
  bereits mit → Delta exakt). Block → 409, **keine Mutation**. Status-Guard:
  terminale Buchungen (`cancelled/completed/returned`) → 409 / Sektion
  ausgeblendet.
- **Sets erlaubt (Stand 2026-05-18, geändert):** Die frühere „Set-IDs werden
  abgelehnt"-Regel ist aufgehoben. Auswahl-Validierung akzeptiert jetzt
  Accessory- **ODER** Set-IDs (parallel-Lookup `accessories` + `sets`,
  unbekannt → 422 `Unbekanntes Zubehör/Set`). Gewählte Sets werden
  serverseitig via `resolveAccessoryItems` in ihre Einzelteile expandiert
  (`sub.qty × gewählte Menge`, Leaf-Zeilen mit `accessory_id`, Set-Container
  verworfen, gemerged, Cap 50). Danach läuft die **unveränderte** Pipeline
  (Verfügbarkeit/Unit-Zuweisung/Speicherung) nur auf echten Accessories —
  konsistent mit „nach dem Speichern eigenständige Positionen". Ohne Set in
  der Auswahl ist die Expansion ein No-op → keine Regression für reine
  Accessory-Edits. UI: Dropdown in `BookingAccessoryEditSection` ist jetzt
  nach `<optgroup>` „Sets (werden in Einzelteile aufgelöst)" + „Zubehör"
  gruppiert; jede Option zeigt ein Kompatibilitäts-Label
  (`accessories.compatible_product_ids` bzw. `sets.product_ids` → Kameranamen
  via `/api/products`, leer = „alle Kameras") — disambiguiert auch
  gleichnamige Einträge (z.B. zwei „Selfi-Stick"). Neue Prop `options`
  (id/name/kind/compat) ersetzt `accessoryList` nur in dieser Komponente;
  `LiabilitySection` nutzt weiterhin unverändert `accessoryList`.
- **Set-Teile weich behandelt (Stand 2026-05-18, Fix):** Symptom — Set
  hinzufügen → 409 „nicht genug freie Exemplare: Extra Akku, 64 GB,
  Selfi-Stick, …" obwohl im Shop buchbar. Ursache: Set-Bestandteile sind oft
  set-only Accessories ohne eigene `accessory_units`/mit `available_qty=0`
  (es gibt teils gleichnamige Dubletten — eine kundenseitige + eine
  interne/Set-Variante). Die harte Pre-Check- **und** die
  Unit-Assign-`missing`-Logik lehnten diese ab, während der **Kunden-Set-Flow
  sie nie hart prüft** (`confirm-cart`: `assignAccessoryUnitsToBooking` für
  Sets ist non-blocking; Set-Verfügbarkeit ist Set-Ebene/soft laut
  Architektur-Regel). Fix: nur **direkt gewählte Einzel-Accessories**
  (`directExpanded`, = rawSelection ohne Set-IDs, via `resolveAccessoryItems`)
  werden hart auf Verfügbarkeit geprüft und bei fehlenden Units hart
  abgelehnt (`missingDirect`). Set-expandierte Teile werden weich behandelt:
  Units werden best-effort zugewiesen wo vorhanden, fehlende Set-Teil-Units
  blockieren die Änderung NICHT (kein Rollback, `accessory_unit_ids` =
  kept+fresh-partial) — exakt wie eine Set-Buchung im Shop. 409-Meldung für
  direkte Items zeigt jetzt `Name (benötigt X, frei Y)`. Reine
  Accessory-Edits ohne Set: `directRaw == rawSelection` → Verhalten 1:1 wie
  zuvor, keine Regression. Überbuchen einzeln gewählter Accessories bleibt
  hart verhindert.
- **Mutation near-atomar:** neue Units zuerst via
  `assignAccessoryUnitsToBooking` (alte bleiben vorerst `rented`); bei
  `missing>0` (Race) → frische Units freigeben + `accessory_unit_ids` auf alt
  zurücksetzen → 409, Buchung unverändert. Bei Erfolg:
  `accessory_unit_ids` explizit auf die neu zugewiesenen IDs setzen (RPC hängt
  nur an), dann `releaseAccessoryUnitsFromBooking(id, oldUnitIds)` (leert das
  Array nicht selbst, schont Units in anderen aktiven Buchungen),
  `accessory_items`/`accessories` überschreiben.
- **Preis OPTIONAL, keine Stripe-Bewegung** (Entscheidung): nur `price_total` +
  Notiz; Rechnungs-PDF (`/api/invoice/[bookingId]`) ist on-the-fly und zeigt den
  neuen Wert; eine evtl. persistente `invoices`-Row wird **nicht** automatisch
  korrigiert (über bestehenden Buchhaltungs-Gutschrift-Workflow regeln).
- **Mietvertrag bleibt Original** (Entscheidung) — Doku via Notiz + Audit + die
  bestehende WBW-Finalisierungs-Mail.
- **Verfügbarkeit:** `computeAccessoryAvailability` (`lib/accessory-availability.ts`,
  aus dem ehemaligen `/api/accessory-availability`-Route-Body extrahiert, Route
  ist jetzt dünner Wrapper) wird **in-process** aufgerufen (kein HTTP-Self-Fetch
  — hinter Cloudflare/Hetzner-Firewall unzuverlässig). Neuer Opt-Param
  `excludeBookingId` schließt die bearbeitete Buchung aus der Zählung aus →
  **keine Selbst-Blockade** (kritisch bei Set-Buchungen, deren `accessory_items`
  nur die Set-ID enthält → Einzelteil-Baseline sonst fälschlich 0). Geprüft wird
  die **gesamte** neue Menge pro Position gegen den bereinigten Restbestand;
  Bulk/nicht-trackbar (kein availMap-Eintrag) blockiert nicht.
- **Unit-Delta** basiert auf den **tatsächlich zugewiesenen** `accessory_units`
  (`unitsByAcc`), NICHT auf `accessory_items` (Set-ID-behaftet): pro Accessory
  bis `want` behalten, Überzähliges freigeben, `assignQty = want − keep.length`
  neu zuweisen (keine Self-Kollision mit eigenen rented-Units).
- **Pack-Workflow-Reset:** war die Buchung schon mitten im Packen
  (`pack_status='packed'` — Packer hat unterschrieben, Kontrolleur fehlt
  noch / Zwischenstand), werden bei der Änderung alle `pack_*`-Snapshot-
  Felder + 4-Augen-Signaturen genullt + `packing-photos`-Foto best-effort
  gelöscht (analog `versand/[id]/pack-reset`), sonst würden sie den ALTEN
  Inhalt bescheinigen. **Ein bereits ABGESCHLOSSENER Pack-Vorgang
  (`pack_status='checked'`, beide Unterschriften / 4-Augen erledigt) bleibt
  unberührt** (Stand 2026-05-19) — die unterschriebene Packliste ist der
  rechtliche Nachweis dessen, was physisch gepackt wurde; eine spätere
  Buchungs-Änderung darf den abgeschlossenen Snapshot nicht rückwirkend
  löschen. Packliste-PDF/HTML (`/api/packlist/[bookingId]`) liest live aus
  `accessory_items` → zieht automatisch nach, kein Reset nötig. Audit-Feld
  `pack_workflow_reset`.
- **`resolved_items`** wurde additiv um optionales `accessory_id` erweitert
  (Set-Container-Zeile hat keins → UI filtert sie aus dem Editor). UI:
  `BookingAccessoryEditSection` (Read = expandierte Ist-Positionen, Edit =
  Dropdown-Tausch/Menge/✕/„+ Zubehör hinzufügen" + Pflicht-Grund + optionale
  Preis-Checkbox), nutzt die schon geladene `accessoryList`. 409/422 inline.
- **Nebeneffekt (gewollt):** geänderte Set-Teile verlieren das „(aus Set: …)"-
  Label (flache Positionen). Werte/WBW pro Position bleiben korrekt.

#### Versand-DB-Quelle + Multi-Kamera-Modelle + Rabatt-Skalierung (Stand 2026-05-19)
Drei Korrekturen am `booking_edit`-Zweig (`app/api/admin/booking/[id]/route.ts`)
+ `BookingEditSection` (`app/admin/buchungen/[id]/page.tsx`), keine Migration:
- **Versandpreis aus DB statt statisch.** Vorher `calcShipping(...,
  shippingConfig)` mit dem fest in `data/shipping.ts` hinterlegten Objekt →
  falsch, sobald der Admin unter `/admin/einstellungen?tab=versand` andere
  Preise gesetzt hat. Jetzt: `admin_config`-Key `shipping` laden (gleiches
  Pattern wie `confirm-cart`), Fallback `DEFAULT_SHIPPING` (`lib/price-config`).
  `shippingConfig`-Import entfernt.
- **Lieferart/Versandart editierbar + manueller Override.** Body um
  `delivery_mode`, `shipping_method`, `shipping_override` erweitert; UI hat
  zwei Selects + Checkbox „Versandkosten manuell" (z. B. 0 € = kostenlos).
  `delivery_mode`/`shipping_method` werden in `upd` mitgeschrieben. Erklärt
  den 12,99-€-Fall: die Buchung stand auf Express (Express ignoriert den
  Gratis-Schwellwert).
- **Multi-Kamera: pro Kamera ein eigenes Modell.** Body um
  `cameras: {product_id}[]` erweitert (`camera_product_id` bleibt
  Legacy-Fallback). Preis = Σ `getPriceForDays(p, days)` je Kamera,
  Verfügbarkeit **pro distinct Modell** (`reservedCameraCount`),
  `desiredCameras: DesiredCamera[]` → `buildCameraSkeleton` +
  `assignCamerasToBooking`. UI: ein Dropdown pro Kamera (Anzahl aus
  `cameras_resolved`). Defensiver Fallback auf Ein-Modell ohne die
  `supabase-bookings-cameras.sql`/`-camera-unit-assignment.sql`-Migrationen.
- **Rabatt schrumpft proportional.** `discScale = clamp(newSubtotal /
  oldSubtotal, 0, 1)`; `discount_amount`/`duration_discount`/
  `loyalty_discount` skaliert in `upd` zurückgeschrieben (Rechnung/EÜR
  konsistent). Manueller `new_price_total`-Override bleibt vorrangig.
- Preview liefert zusätzlich `delivery_mode`, `shipping_method`,
  `shipping_overridden`, `discount_scaled`; Note + Audit dokumentieren die
  Versand-/Rabatt-Anpassung.

### Komplette Bestellbearbeitung mit Nachzahlung/Erstattung (Stand 2026-05-19)
Neue Section „Bestellung bearbeiten" auf `/admin/buchungen/[id]` (über der
schlankeren „Zubehör der Buchung bearbeiten"-Section, die für reine
Zubehör-Quick-Edits bleibt). Ändert **Mietzeitraum, Kamera, Set/Zubehör und
Haftungsschutz** in einem Vorgang; Preisdifferenz wird abgewickelt.
- **Kameras entfernen + hinzufügen (Stand 2026-08-26):** Die Kamera-Liste in der
  Edit-Maske konnte Modelle bisher nur **tauschen** — eine Zwei-Kamera-Buchung ließ
  sich über das UI nicht verkleinern (relevant beim **Aufteilen** einer Buchung, deren
  Kameras eigentlich zwei Mietzeiträume hatten; siehe „Mehrere Mietzeiträume"). Der
  Server konnte es die ganze Zeit: `booking_edit` nimmt ein `cameras[]` **beliebiger
  Länge** (`app/api/admin/booking/[id]/route.ts`), gruppiert es nach Modell, prüft die
  Verfügbarkeit **pro Modell** (409 bei Engpass, **ohne** zu speichern), rechnet die
  Miete als Summe der Katalogpreise je Kamera neu (`getPriceForDays`) und baut das
  Kamera-Skelett samt Einheiten-Zuweisung neu auf. Jetzt hat die Maske dafür auch
  Knöpfe: **✕ pro Zeile** (nur ab 2 Kameras — mindestens eine muss bleiben; bei leerem
  Array fällt der Server ohnehin auf die bestehende Liste zurück) und **„+ Kamera
  hinzufügen"** (vorbelegt mit dem Modell der letzten Zeile, Cap `MAX_CAM_ROWS = 10`
  als Vertipper-Schutz). Beide setzen die Vorschau zurück (`setPreview(null)`), damit
  kein veralteter `dry_run`-Stand stehen bleibt. Bei geänderter Anzahl erscheint ein
  amber Hinweis („Zubehör der entfallenen Kamera unten anpassen; bei bereits bezahlter
  Buchung ‚Nur ändern, keine Zahlung' wählen") — das Zubehör der entfernten Kamera
  bleibt sonst an der Buchung hängen, und `settle:'auto'` würde die Preisdifferenz als
  Erstattung abwickeln, was beim Aufteilen falsch ist (der Kunde hat den Gesamtbetrag
  bereits gezahlt). **Eine entfernte Kamera wird automatisch wieder frei** — die
  Belegung hängt an `bookings.cameras[].unit_id`, es gibt (anders als bei Zubehör)
  keinen separaten Freigabe-Schritt. **Reine UI-Änderung** in
  `app/admin/buchungen/[id]/page.tsx`: kein API-/Schema-Change, keine Migration.
  Damit ist „Buchung aufteilen" ein normaler Admin-Vorgang: Kamera rausnehmen (die
  Vorschau liefert den neuen Betrag nach Katalogpreis, Restbetrag = alt − neu), dann
  die zweite Buchung über `/admin/buchungen/neu` mit Zahlstatus „Bezahlt" anlegen.
- **Manueller Rabatt (Stand 2026-06-24):** Die Edit-Maske hat jetzt — wie das
  Manuelle-Buchung-Formular (`/admin/buchungen/neu`) — einen **Rabatt-Block**
  (Modus `Kein Rabatt / Prozent (%) / Festbetrag (€)` + Wert + optionaler
  Grund), platziert zwischen „Set/Zubehör" und „Grund der Änderung". Basis =
  Miete + Zubehör/Sets (ohne Haftung & Versand, analog Neu-Formular). Backend
  `booking_edit` (`app/api/admin/booking/[id]/route.ts`) nimmt
  `discount_mode`/`discount_value`/`discount_reason` entgegen: ein gesetzter
  manueller Rabatt **ersetzt** alle Auto-Rabatte (`discount_amount` = manuell,
  `duration_discount`/`loyalty_discount` → 0). Wird **kein** manueller Rabatt
  gesendet (Modus „Kein Rabatt"), bleibt das bisherige Verhalten: bestehende
  Auto-Rabatte werden proportional zum neuen Subtotal skaliert (`discScale`).
  Der Grund wandert in `bookings.notes` (keine eigene Spalte — wie im
  Neu-Formular; `bookings` hat nur `discount_amount`/`duration_discount`/
  `loyalty_discount`). Preview liefert zusätzlich `discount_manual` (UI-Label
  „Rabatt" vs. „Rabatte (anteilig)"). Differenz-Abwicklung (Zahlungslink /
  Erstattung) unverändert; keine Migration.
- **Wirksamkeit:** Änderung greift SOFORT auf die echte Buchung (Packliste,
  Vertragsdaten-Quelle, Verfügbarkeit, WBW). Zahlung wird separat verfolgt
  (nicht blockierend) — robust auch für bereits versendete Buchungen.
- **Nachzahlung (diff > 0):** Stripe-Zahlungslink über die Differenz wird
  erzeugt, automatisch per E-Mail an den Kunden geschickt
  (`lib/booking-adjustment-email.ts`, emailType `payment_link`) und im Admin
  in `notes`/Antwort angezeigt. `stripe-webhook` markiert bei Zahlung
  `adjustment_status='paid'` (metadata `booking_type:'price_adjustment'`).
- **Erstattung (diff < 0):** Auto-Stripe-Teilrefund nur wenn
  `payment_intent_id` mit `pi_` beginnt (idempotencyKey
  `booking-edit-refund:<id>:<cents>`), sonst `adjustment_status='refund_pending'`
  + `payment_failed`-Notification (manuell). **WICHTIG:** die
  `bookings.refund_amount`-Spalte wird NICHT angefasst — der gesenkte
  `price_total` reduziert das EÜR/DATEV-Einkommen bereits; `refund_amount`
  würde DOPPELT abziehen (gehört dem Stripe-Abgleich-Erstattungs-Feature).
- **Mietvertrag** bleibt das signierte Original — Änderung wird in
  `bookings.notes` + Audit (`booking.edit`) dokumentiert (analog
  accessory_edit). Pack-Workflow-Snapshot wird zurückgesetzt
  (`resetPackWorkflow`-Helper, jetzt geteilt mit accessory_edit).
- **Backend:** neuer früh-zurückkehrender PATCH-Zweig `booking_edit` in
  `app/api/admin/booking/[id]/route.ts`. Body
  `{ rental_from?, rental_to?, camera_product_id?, haftung?, items?,
  reason, new_price_total?, settle:'auto'|'none', dry_run? }`.
  `dry_run:true` → Preis-Breakdown + diff + Settlement-Plan ohne Mutation
  (UI „Vorschau berechnen"). `items` wird nur gesendet wenn der Admin
  Zubehör/Set wirklich ändert — sonst behält der Server die aktuelle
  Komposition (Set bleibt als Set bepreist; sonst würde ein Set in
  Einzelteile aufgelöst, gleiches Nebeneffekt wie accessory_edit).
- **Verfügbarkeit hart:** Kamera via `reservedCameraCount()`
  (spiegelt `/api/availability`, multi-cam-aware, exkl. dieser Buchung) gegen
  `product.stock`; Zubehör via geteiltem `applyAccessoryComposition`
  (`lib/booking-accessory-apply.ts` — aus accessory_edit extrahiert, beide
  Zweige nutzen es jetzt). Konflikt → 409, **keine Mutation**.
- **Preis-Recompute:** Miete `getPriceForDays × cameraCount`, Haftung
  `calcHaftungTieredPrice` (aus `admin_settings.haftung_config`),
  Zubehör/Sets aus DB-Preis × Tage/flat, Versand `calcShipping`,
  bestehende Rabatte (discount/duration/loyalty) bleiben abgezogen. Admin
  kann den Gesamtpreis manuell überschreiben (`new_price_total`).
- **Migration:** `supabase/supabase-bookings-edit-adjustment.sql` (idempotent)
  legt `bookings.adjustment_payment_link_id/amount/status/note` an.
  Defensiver Fallback: fehlt die Migration, läuft alles weiter (Doku nur in
  `notes`, Zahlungslink/Refund werden trotzdem ausgeführt, Webhook-Status-
  Update wird still übersprungen).

#### Set-IDs bleiben beim Edit erhalten (Stand 2026-05-26)
Bug-Fix: vorher löste `applyAccessoryComposition` Sets beim Speichern hart in
Einzelteile auf (`newItems` = expandierte Blätter, Set-ID gedroppt). Folge:
- `bookings.accessory_items` enthielt nach jedem Edit nur noch Blätter
- die Rechnung (`lib/invoice-lines.ts` → `verifyAccessoryPrice`) berechnete
  jedes Blatt zum Katalogpreis, weil das Set in der DB nicht mehr existierte
- Der „Set-Bundle / Anpassung"-Rabatt-Posten in `lib/invoice-pdf.tsx` fing
  die Differenz auf — Gesamtbetrag stimmte, aber die Einzelpreise pro Position
  waren irreführend (z.B. „Extra Akku 10,90 €" obwohl Teil eines 0-€-Basic-Sets)

Fix in zwei Dateien:
- **`lib/booking-accessory-apply.ts`:** internes `newItems` umbenannt in
  `expandedItems` (Blätter, weiter für Verfügbarkeits-Check + Unit-Zuweisung
  genutzt). Rückgabe `newItems = rawSelection` (mit Set-IDs) — analog zur
  normalen Buchungs-Wizard-Form. Bei Upgrade-Gruppen-Konflikt (Set enthält
  128 GB + Admin wählt zusätzlich 256 GB) fällt der Code auf die alte
  Expansion zurück, damit `skipUpgradeGroups` weiter greift.
- **`app/admin/buchungen/[id]/page.tsx` → `BookingEditSection`:** `rows` wird
  jetzt aus `booking.accessory_items` (roh) statt aus `booking.resolved_items`
  (expandiert) initialisiert. Sets erscheinen als eine Zeile mit Set-Namen
  statt als auseinandergerissene Einzelteile. Hinweistexte angepasst
  („Sets (bleiben als Set in der Buchung)").

Bestehende Buchungen mit bereits aufgelösten Blättern bleiben in dieser
Form — die Rechnung zeigt sie weiter mit Einzelpreisen. Wer das aufräumen
will, muss in der „Bestellung bearbeiten"-Sektion die Blätter manuell
entfernen und das Set neu hinzufügen.

### Verkauf von Zubehör — Speicherkarten etc. (Stand 2026-05-21)
Admin-seitiges Verkaufs-Tool: ein Zubehör (typisch eine gebrauchte
Speicherkarte, die nicht zurück in den Verleih soll) an einen Kunden
**verkaufen** statt vermieten. Der Kunde bekommt Rechnung + Stripe-Zahlungslink
per E-Mail. Kein Kunden-Self-Service.

- **Modell:** Ein Verkauf ist eine `bookings`-Row mit `booking_type='kauf'` und
  den verkauften Artikeln in `sale_items` JSONB (`[{name,qty,unit_price}]`).
  Dadurch fließt er automatisch in Buchhaltung (EÜR/DATEV), `invoices`-Anlage
  und den `awaiting_payment`+Webhook-Flow ein. Migration
  `supabase/supabase-bookings-verkauf.sql` (idempotent): `booking_type TEXT
  NOT NULL DEFAULT 'miete'` + CHECK(`miete`|`kauf`) + `sale_items JSONB`.
- **Keine Miet-Kollision:** Verkaufszeilen tragen `product_id=''`,
  `accessory_items=null`, `unit_id=null`, `delivery_mode=null` → sie tauchen
  NICHT in Kamera-/Zubehör-Verfügbarkeit, Gantt oder Versand-Liste auf.
  `alle-buchungen` (Miet-Buchungsliste) + der `awaiting-payment-cancel`-Cron
  filtern `booking_type='kauf'` zusätzlich explizit raus (defensiver Retry
  ohne die Spalte, falls Migration aussteht — der Cron würde Verkäufe sonst
  sofort stornieren, weil `rental_from`=Verkaufsdatum).
- **`lib/verkauf.ts`** — `createSale()` (Stripe Product+Price+Payment-Link →
  `bookings`-Insert `status='awaiting_payment'`, `payment_intent_id='PENDING-…'`
  → `storeInvoiceForBooking` → `dispatchSaleInvoice`) + `dispatchSaleInvoice()`
  (Rechnung-PDF via `buildInvoiceData`+`InvoicePDF` → E-Mail mit Zahlungslink,
  emailType `kauf_rechnung`). Payment-Link-Muster aus `lib/booking-approve.ts`.
- **Rechnung:** `buildInvoiceData` hat einen frühen `booking_type==='kauf'`-
  Zweig (Positionen aus `sale_items`, kein Mietzeitraum/Haftung/Versand/
  Kaution). `lib/invoice-pdf.tsx` bekam ein `isKauf`-Flag: Meta zeigt
  „Kaufdatum" statt „Leistungszeitraum", Positions-Subline „Verkaufsartikel",
  keine Haftungs-/Versand-Summenzeilen, Unbezahlt-Block verweist auf den
  Zahlungslink (keine Bank-QR).
- **Webhook:** `checkout.session.completed` mit `metadata.booking_type='kauf'`
  → Buchung `awaiting_payment`→`confirmed`, `payment_intent_id` auf echte
  `pi_…`, `invoices`-Row auf bezahlt, `new_booking`-Notification.
- **APIs:** `GET/POST /api/admin/verkauf` (Liste / anlegen; `?customer_id=`
  liefert die Buchungen eines Kunden mit aufgelösten Artikel-Namen für die
  Artikelauswahl). `POST /api/admin/verkauf/[id]` mit `action`
  `resend|cancel|mark_paid`. Permission `tagesgeschaeft`.
- **UI:** `/admin/verkauf` (Liste, Sidebar-Gruppe „Tagesgeschäft") +
  `/admin/verkauf/neu` (Kunde aus DB wählen → optional Artikel aus einer
  früheren Buchung übernehmen → Preise manuell → „Rechnung schicken").
- **Bewusst nicht automatisiert:** Das verkaufte Exemplar muss der Admin
  separat unter `/admin/inventar` bzw. `/admin/zubehoer` als verkauft/
  ausgemustert markieren (Exemplar-Status `retired` bzw. Bulk-Bestand senken).
- **Go-Live TODO:** Migration `supabase/supabase-bookings-verkauf.sql`
  ausführen. Ohne Migration liefert `POST /api/admin/verkauf` 503.

### Multi-Kamera-Buchungen + In-App-PDF-Viewer (Stand 2026-05-18)
- **Mehrere Kameras pro Buchung** sind als kommagetrennter `bookings.product_name`
  gespeichert (z.B. „OSMO Action 5 Pro , OSMO Action 5 Pro"), `product_id` bleibt
  einzeln. Die Rechnung splittete das schon (`lib/invoice-pdf.tsx` →
  `productName.split(',')`), WBW + Pack/Übergabe NICHT → nur 1 Kamera sichtbar.
  Fixes:
  - **WBW** (`computeLiabilitySummary`, `app/api/admin/booking/[id]/route.ts`):
    `cameraCount = product_name.split(',').filter` → `cameraLine.qty = count`,
    `total_value = cameraValue * count` (bei `liability_override` = 1). `cameraValue`
    bleibt der Lookup über das einzelne `product_id`/`unit_id` (Annahme: gleiches
    Modell ×N — der Concat-Name impliziert das).
  - **Pack/Übergabe** (`expandItems` in `components/admin/scan-workflow.tsx`):
    pro kommagetrennter Kamera ein PackItem; der erste behält `key:'camera'`
    (scanbar via Seriennummer — die `applyScan`-Logik referenziert `'camera'`
    hart), die weiteren `camera::1..` (manuell). `groupItems` fasst alle
    `type:'camera'` zu EINER Gruppe → „Kamera 0/N"-Counter.

#### Echtes Multi-Unit-Datenmodell — beliebig viele Kameras, gemischte Modelle (Stand 2026-05-18)
**Löst das obige Komma-String-Pflaster ab.** Der `product_name`-Split blieb
als Legacy-Fallback erhalten; neue Buchungen tracken jede Kamera als eigenes
physisches Exemplar (eigene Seriennr + eigener Wert), auch verschiedene Modelle
in einer Buchung.
- **Spalte `bookings.cameras JSONB`** (Migration `supabase/supabase-bookings-cameras.sql`):
  ein Eintrag pro Kamera `{product_id,product_name,unit_id|null}`. NULL ⇒
  `lib/booking-cameras.ts:resolveBookingCameras()` leitet es aus
  `product_name`-Split + `product_id` + `unit_id` ab (erste Kamera = `unit_id`)
  → Altbuchungen verhalten sich exakt wie bisher. `unit_id`/`product_name`
  bleiben synchron befüllt (erste Kamera / Komma-Join) für unangetasteten
  Legacy-Code. Helper: `resolveBookingCameras`, `desiredFromBooking`,
  `buildCameraSkeleton`, `countBookingCameras`.
- **Race-sichere RPC `assign_free_camera_units`** (`supabase/supabase-camera-unit-assignment.sql`,
  selber Advisory-Lock-Key wie `assign_free_unit`; letztere zählt jetzt auch
  `cameras[]` als belegt). `lib/camera-unit-assignment.ts:assignCamerasToBooking()`
  schreibt das Skelett, füllt pro `product_id` die Slots, synct
  `unit_id`=erste Kamera. Verdrahtet (statt Einzel-`assignUnitToBooking`) in
  confirm-cart (Primär + Webhook-Race-Recovery), confirm-booking,
  manual-booking (Admin-Komma-Liste, vom Admin gewählte `unit_id` = 1. Kamera),
  stripe-webhook (Single + Cart).
- **Fehlalarm „N Kamera-Einheit(en) konnten nicht zugewiesen werden" gefixt (Stand 2026-05-19):**
  `assignCamerasToBooking` meldete `missing`, sobald die RPC **0 NEU**
  vergebene Einheiten zurückgab. Die RPC füllt aber nur Slots mit leerer
  `unit_id` — bei vorab gesetzter Seriennummer (manuelle Buchung schreibt
  `body.unit_id` ins Skelett, bevor `assignCamerasToBooking` läuft) oder bei
  idempotentem Re-Sync (Stripe-Webhook nach confirm-cart) ist der Slot schon
  gefüllt → RPC liefert korrekt `[]`, war aber fälschlich als „missing"
  gewertet (Buchung/Kalender trotzdem korrekt → Fehlalarm). Fix: `missing`
  wird jetzt aus dem **tatsächlichen Endzustand** von `bookings.cameras`
  berechnet (Slots ohne `unit_id` nach dem RPC-Lauf), nicht aus der Anzahl
  neu vergebener IDs. RPC-Fehler-Pfad pusht kein `missing` mehr separat —
  der leere Slot wird von der Endzustand-Auswertung ohnehin erfasst. Rein
  additiv, kein Verhaltenswechsel bei echten Engpässen.
- **Verfügbarkeit**: `/api/availability/[productId]` zweite Query
  `.contains('cameras',[{product_id}])` + Zählung via `resolveBookingCameras`
  pro Produkt → gemischte Modelle blockieren ihr eigenes Produkt korrekt
  (kein Doppelbuchen mehr). `lib/unit-assignment.findFreeUnit` belegt =
  `unit_id` ODER `cameras[].unit_id` (modellübergreifend, kein product_id-
  Filter). `availability-gantt`: pro Kamera ein Overlay-Eintrag mit deren
  `unit_id`, gruppiert nach deren Produkt.
- **WBW/Seriennr** (`booking/[id]` GET): `cameras_resolved[]` mit Seriennr je
  Unit; `computeLiabilitySummary` → `resolveCamWbw` pro Kamera über DEREN
  `unit_id` (Asset→Inventar-Unit→Inventar-Schnitt je Produkt→Kaution),
  `total_wbw`=Σ Zeilen. Override-Pfad unverändert.
- **Vertrag/Packliste**: `generate-contract` pro Kamera eigene Zeile mit
  eigener Seriennr (`resolveSerial`) + eigenem WBW (Floor = Kaution/Kamera).
  Packliste-Route + PDF: `data.cameras[]` → richtige Seriennr je Kamera-Seite.
  Rechnung unverändert (zeigt nur Namen). Legacy ohne `bookingId`/`cameras` →
  alte Split-Pfade.
- **Scan/Pack/Übergabe**: `ScanLookup.cameraSlots[]` (Slot+Seriennr+unit_id je
  Kamera), `applyScan` matcht jeden Kamera-Code auf seinen Slot;
  `ScannedUnits.cameraUnitIds[]` (`cameraUnitId` weiter back-compat geparst),
  `applyScannedUnits` substituiert pro Kamera in `cameras[]` nach Produkt +
  flippt `product_units`-Status. packen/uebergabe senden `cameraUnitIds[]`.
- **Retoure**: `return-booking` erhöht Stock pro Kamera-**Modell** so oft wie
  Kameras dieses Modells in der Buchung (statt 1×).
- **Schaden**: Spalte `damage_reports.camera_unit_id` (Migration
  `supabase/supabase-damage-reports-camera-unit.sql`) als Daten-Fundament
  angelegt. **Offen (Folge-Change):** dedizierter Pro-Kamera-Schaden-Modal
  analog `AccessoryDamageModal` — bewusst NICHT halbfertig mitgeliefert.

#### Verfügbarkeits-Unterzählung bei Multi-Kamera-/Mengen-Buchungen (Stand 2026-05-18)
Gleicher Concat-Name-Effekt traf die Verfügbarkeit — eine 2-Kamera-Buchung (1 Zeile) zählte als 1 Einheit, ein 2er-Bestand zeigte fälschlich noch „verfügbar" → Kunde konnte überbuchen.
- **Fix Kunden-Kalender** `app/api/availability/[productId]/route.ts`: `product_name` mitselektiert; pro überlappender Buchung `bookedCount += max(1, product_name.split(',').filter().length)` statt `bookedCount++` (gleiche Comma-Split-Konvention wie WBW/Invoice/Pack/Contract).
- **Fix Admin-Gantt-Zubehör** `app/api/admin/availability-gantt/route.ts` + `app/admin/verfuegbarkeit/page.tsx`: Gantt las nur Legacy `bookings.accessories[]` (1× je Buchung) → „1/2 belegt" obwohl qty 2. Jetzt qty-aware mit gleicher Priorität wie `computeAccessoryAvailability` (unit_ids → accessory_items.qty → legacy, inkl. Set-Expansion). Route gibt `qty` pro Buchungseintrag, Client summiert `qty` statt `.length`. **Kunden-Zubehör-Verfügbarkeit (`lib/accessory-availability.ts`) war bereits korrekt** (qty-aware) — die „1/2"-Anzeige war reiner Gantt-Display-Bug.
- **BEKANNTE Rest-Lücke (nicht gefixt — Architektur/hohe Blast-Radius):** `bookings.unit_id` ist EIN einzelnes uuid-Feld; `assign_free_unit` (Postgres-RPC) reserviert pro Buchungszeile genau 1 `product_unit`. Eine Multi-Kamera-Buchung reserviert physisch nur 1 Einheit — die weiteren Kameras sind unit-seitig nicht belegt. Der Kunden-Kalender (oben gefixt) verhindert die Überbuchung jetzt vorgelagert; eine echte N-Einheiten-Reservierung bräuchte Schema-Änderung (`unit_ids`-Array) + RPC-Rewrite + Gantt/Packliste/Vertrag-Anpassung → bewusst als Folge-Entscheidung offengelassen, NICHT blind am Buchungs-RPC geändert.

- **In-App-PDF-Viewer** `app/admin/pdf-viewer/page.tsx` (`?u=<rel /api-Pfad>&t=`):
  In der iOS-PWA öffneten `target="_blank"`-Links auf `/api/...`-PDFs eine
  chrome-lose Vollbildansicht OHNE Zurück → App musste geschlossen werden.
  Viewer ist eine normale App-Route (iframe + eigener Zurück-Button via
  `router.back()`, „Neuer Tab"-Fallback). `u` muss mit `/api/` beginnen (kein
  Open-Redirect). `/admin/buchungen/[id]` leitet Rechnung/Mietvertrag (2×) +
  Versand-/Rücksendeetikett über den Viewer.
- **Drucken-Button + Versandetikett über Viewer (Stand 2026-05-25):** Der
  Viewer hat jetzt einen cyan „Drucken"-Button rechts oben (`iframe.contentWindow.print()`
  via `useRef`, mit Fallback auf `window.open` falls Mobile-Safari blockt). Der
  Button ist erst klickbar wenn das iframe geladen hat (`onLoad`-Hook setzt
  `iframeLoaded=true`). Damit das Drucken auch wirklich greift, liefern beide
  Etikett-Proxy-Endpoints `/api/admin/label/[id]` + `/api/admin/return-label/[id]`
  jetzt `Content-Disposition: inline` (statt `attachment`) + `Content-Length` +
  `Cache-Control: private, no-store` — same-origin-Anzeige im iframe, `print()`
  funktioniert direkt. Plus: **alle** Versandetikett-Links gehen jetzt durch
  den Viewer (`/admin/pdf-viewer?u=/api/admin/label/<id>&t=Versandetikett`) —
  vorher öffnete `/admin/buchungen/[id]` den direkten Sendcloud-`label_url` mit
  `target="_blank"` (Mobile-PWA-Sackgasse, Screenshot vom 25.05.). Die
  Versand-Liste (`/admin/versand`) und das Etikett-Erstell-Modal sind ebenfalls
  umgestellt (Card-Button + Inline-Link + Modal-Buttons für Hin-/Rücksende-Etikett).
- **Packliste-PDF über Viewer + Versanddatum vorbefüllt (Stand 2026-06-09):**
  Der „📄 Packliste-PDF öffnen / drucken"-Link im Pack-Workflow
  (`/admin/versand/[id]/packen`, DoneStep) öffnete das PDF (`/api/packlist/[id]`)
  bisher direkt mit `target="_blank"` → in der iOS-PWA chrome-lose Vollbild-PDF
  ohne Zurück (Screenshot vom 09.06.). Jetzt geht der Link durch den In-App-Viewer
  (`/admin/pdf-viewer?u=/api/packlist/<id>&t=Packliste`, ohne `target="_blank"` →
  selbes Tab → `router.back()` greift). Plus: Sektion „1. Versanddatum" der
  Packliste war eine leere Schreiblinie. Jetzt füllt
  `/api/packlist/[bookingId]` den **geplanten Versand-/Übergabetag** vor
  (`computeShipDate` aus `lib/booking-buffer.ts`: `rental_from − Puffer`,
  `bookings.ship_date_override` mit Vorrang) und reicht ihn als
  `PacklistData.shipDate` ans PDF. Label wechselt je `delivery_mode`
  („Versanddatum" / „Übergabedatum"). Fehlt das Datum (kein `rental_from` /
  Buffer-Fehler), bleibt die leere Schreiblinie als Fallback.

### WBW-Finalisierung mit PDF-E-Mail an den Mieter (Stand 2026-05-16)
Beim Versandfertigmachen legt der Admin die **finalen** Wiederbeschaffungswerte der tatsaechlich mitgelieferten Ausruestung fest. Diese werden als rechtlich relevantes PDF generiert, in Storage abgelegt und automatisch per E-Mail an den Mieter geschickt. Laut Mietvertrag ist ab dann ausschliesslich der per E-Mail mitgeteilte finale WBW massgeblich.
- **Vertrags-Passus** (in `lib/contracts/contract-template.tsx`, immer gerendert, NICHT DB-overridable, bereits gespeicherte Vertrags-PDFs bleiben unberuehrt): „Die ausgewiesenen Wiederbeschaffungswerte stellen eine vorläufige Schätzung … Maßgeblich … ist ausschließlich der in dieser E-Mail ausgewiesene finale Wiederbeschaffungswert."
- **DB:** `bookings.wbw_final JSONB` (`[{name,serial,value}]`), `wbw_finalized BOOLEAN`, `wbw_finalized_at`, `wbw_email_sent_at` (Migration `supabase/supabase-bookings-wbw-finalized.sql`, idempotent). Es gibt keine `booking_items`-Tabelle — Positionen leben als JSONB-Array auf `bookings`.
- **PDF:** `lib/wbw-confirmation-pdf.tsx` (@react-pdf, A4, Navy/Cyan-Design, BUSINESS-Config als Vermieter). Storage: `contracts`-Bucket, Pfad `wbw/<bookingId>.pdf` (kein Jahres-Ordner → deterministisch fuer Re-Download).
- **E-Mail:** `sendWbwConfirmation()` in `lib/email.ts`, emailType `wbw_confirmation`, PDF als Anhang `WBW-<bookingId>.pdf`. Absender ueber `getResendFromEmail()` (Test/Live-aware).
- **API:** `POST /api/admin/booking/[id]/finalize-wbw` — Auth, 409 wenn schon finalisiert (ausser `{resend:true}`), 400 nur noch wenn 0 Positionen uebergeben, 503 wenn Migration fehlt. **Werte duerfen 0 sein** (leeres Feld → 0 €; negative/NaN werden auf 0 geklemmt) — Stand 2026-05-31, vorher harte „> 0"-Pflicht. Persistiert → PDF → Storage-Upsert → E-Mail. Bei Resend-Fehler: WBW+PDF bleiben, Response `{success:false, error, pdfUrl}`. `GET` liefert frische Signed-URL (Redirect) fuer Re-Download. Audit `booking.wbw_finalize` / `booking.wbw_resend`.
- **UI:** `WbwFinalizePanel` in `/admin/buchungen/[id]`, nur bei `status==='confirmed'`. Zustand A: editierbare Tabelle (Vorschlag = `liability_summary`-Werte), Bestaetigungs-Dialog, Button disabled solange ein Feld ≤ 0. Zustand B: gruene Box (Datum + E-Mail), read-only Tabelle, „PDF herunterladen" + „E-Mail erneut senden". Die Vorschlags-Zeilen-Logik ist als modulweite `buildWbwRows(booking)` extrahiert (geteilt mit dem WBW-Gate unten).

#### WBW-Gate beim Statuswechsel auf Abholung/Versand (Stand 2026-05-31)
Setzt der Admin im Status-Dropdown (`/admin/buchungen/[id]` → Reiter „Status & Verlauf") den Status auf **`awaiting_pickup`** („Warten auf Abholung") oder **`shipped`** („Versendet") und ist die WBW-Liste noch NICHT finalisiert, oeffnet `handleStatusUpdate` statt des normalen Confirm-Dialogs das Pflicht-Fenster **`WbwStatusGateModal`**. Idee: bevor die Kamera physisch raus/zur Abholung geht, muss der rechtlich relevante finale Wiederbeschaffungswert an den Mieter gemailt sein.
- **Modal** zeigt die `buildWbwRows`-Vorschlagszeilen (Kamera + Zubehoer aus `liability_summary`) mit vorbefuellten Werten, alle Felder editierbar. **Leere Felder sind erlaubt** und werden beim Bestaetigen als **0 €** uebernommen (deckt den Fall „Transporttasche ohne Wert" aus dem Screenshot ab). Live-Gesamtsumme unten.
- **Ablauf bei „WBW senden & Status setzen":** (1) `POST finalize-wbw` mit `items` (leer→0) → finalisiert + PDF + E-Mail. (2) erst danach `PATCH {status}`. Bei E-Mail-Fehler (`success:false`) wird der Status trotzdem gesetzt (WBW ist persistiert) + `alert`-Hinweis „erneut senden". Schlaegt der Status-PATCH fehl, bleibt die WBW finalisiert (Throw + Inline-Fehler).
- **Gate greift nur** wenn `!wbw_finalized` UND `buildWbwRows(booking).length > 0`. Schon finalisierte Buchungen oder solche ohne WBW-Positionen wechseln den Status direkt (kein erneuter Versand). Andere Statuswechsel sind unveraendert. Die `NextActionBar`-Buttons transitionieren nicht *in* `shipped`/`awaiting_pickup` (gehen auf Pack-/Uebergabe-Seiten), umgehen das Gate also nicht.

### Wiederbeschaffungswert getrennt vom Buchwert (Stand 2026-05-04)
Steuerlicher Buchwert (`assets.current_value`) und tatsaechlicher Wiederbeschaffungswert sind jetzt zwei getrennte Felder. Vorher: bei GWG fiel der Buchwert auf 0, der Mietvertrag zeigte dann fallback auf die Kaution — irrefuehrend, weil das ja nicht der echte Marktwert ist.

- **Migration:** `supabase/supabase-assets-replacement-value-estimate.sql` (idempotent) — neue Spalte `assets.replacement_value_estimate NUMERIC NULL`. NULL = `current_value` als Default.
- **GWG-Pfad** (`/api/admin/purchase-items/[id]`) setzt `replacement_value_estimate = purchase_price` automatisch beim Anlegen. Defensiver Retry ohne die Spalte falls Migration noch nicht durch ist.
- **Manueller Asset-POST** (`/api/admin/assets`): bei `depreciation_method='immediate'` wird `current_value=0`, `residual_value=0`, `useful_life_months=0` und `replacement_value_estimate=purchase_price` automatisch gesetzt. Bei regulaerem Asset bleibt das Feld NULL.
- **Vertrag-Floor** (`lib/contracts/generate-contract.ts`): `loadAssetCurrentValue` nimmt jetzt `replacement_value_estimate` mit Vorrang vor `current_value`. Bei GWG sieht der Mietvertrag damit den realen Marktwert (Kaufpreis), nicht 0 oder die Kaution.
- **Zubehoer-Schaden-Modal** (`/api/admin/booking/[id]/accessory-units-detail`): `suggested_wbw = MAX(asset.replacement_value_estimate ?? asset.current_value, accessory.replacement_value, 0)`. Bei GWG-Akku wird der Kaufpreis vorgeschlagen, statt 0.

### Schaden-Modus-Klarheit im Admin-Schadensmodul (Stand 2026-05-04)
`booking.deposit` enthaelt **immer** den Wert aus `product.deposit`, unabhaengig vom Modus. Aber im **Haftung-Modus** (Default) ist das nur ein theoretischer Anker — es gibt keine Stripe-Pre-Auth, also auch kein Capture moeglich. Das Schaden-UI hat das nicht klar kommuniziert; der „Kaution einbehalten"-Button hat im Haftung-Modus immer fehlgeschlagen.

- **`GET /api/admin/damage`** liefert jetzt zusaetzlich `deposit_intent_id`, `deposit_status`, `price_haftung` pro Booking.
- **`/admin/schaeden`** zeigt jetzt:
  - **Header-Label** wechselt zwischen „Kaution (Pre-Auth)" und „Kautions-Anker" je nach `deposit_intent_id`-Existenz
  - **Hinweis-Banner** im Confirmed-Workflow: amber „Schadenspauschale-Modus — keine Pre-Auth, manuell einfordern" oder rot „Ohne Schadenspauschale — Forderung schriftlich" je nach `price_haftung`
  - **„Kaution einbehalten"-Input** ist read-only mit „— keine Pre-Auth —" bei fehlender `deposit_intent_id`
  - **„Kaution einbehalten"-Button** ist hidden bei fehlender `deposit_intent_id` (kein leerer Stripe-Capture-Aufruf mehr)

### Vertrag: Schadensregel-Karte + dynamischer Kautions-Hinweis (Stand 2026-05-04)
Der Vertrag zeigt unter der „Gewählte Haftungsoption"-Karte jetzt eine konkrete Schadensregel-Box mit den realen Zahlen fuer DIESE Buchung:
- **Premium-Schadenspauschale**: „Maximale Eigenbeteiligung: 0,00 EUR"
- **Basis-Schadenspauschale**: „Maximale Eigenbeteiligung: {eigenbeteiligung} EUR"
- **Ohne Schadenspauschale**: „Haftung bis zum Wiederbeschaffungswert pro Position (siehe Tabelle oben)"

Plus: der hardcoded Hinweis „Eine Kaution oder Kreditkartenvorautorisierung wird nicht erhoben" ist jetzt **dynamisch** je nach `admin_settings.deposit_mode`:
- **Modus `kaution`**: „Kaution {betrag} per Kreditkartenvorautorisierung reserviert (kein Geldfluss). Aufhebung 7 Tage nach Vertragsende."
- **Modus `haftung`**: bleibt wie vorher.

`generate-contract.ts` laedt das Setting via `loadDepositMode()` und reicht es als `data.depositMode` ans PDF-Template.

### GWG-Pfad (Geringwertige Wirtschaftsgueter, Stand 2026-05-04)
Vermietzubehör/Werkzeug/Bueroequipment zwischen 250 und 800 EUR netto kann jetzt korrekt nach § 6 Abs. 2 EStG sofort abgeschrieben werden — UND erscheint trotzdem im Anlagenverzeichnis (Verzeichnis-Pflicht). Vorher landete sowas entweder als regulaeres Asset mit linear-AfA ueber 36 Monate (verschenkte Sofort-Steuerersparnis) oder als reine Expense (kein GWG-Verzeichnis).

- **Migration:** `supabase/supabase-purchase-items-gwg.sql` (idempotent) — erweitert den CHECK-Constraint von `purchase_items.classification` um `'gwg'`. Ohne Migration schlaegt der GWG-Save mit constraint-violation fehl, andere Pfade laufen unveraendert.
- **Backend:** `PATCH /api/admin/purchase-items/[id]` akzeptiert jetzt `classification: 'gwg'` zusaetzlich zu asset/expense/ignored. Bei GWG werden in einem Zug **zwei** Eintraege angelegt:
  - `expenses`-Row mit `category='asset_purchase'`, vollem Brutto-/Nettobetrag — kommt direkt in die EÜR als Aufwand des Anschaffungsjahres
  - `assets`-Row mit `depreciation_method='immediate'`, `useful_life_months=0`, `residual_value=0`, `current_value=0`, `last_depreciation_at=Kaufdatum` — fuer das gesetzlich vorgeschriebene Verzeichnis
  - `expense.asset_id` zeigt auf das Asset (Backlink), `purchase_items.asset_id` + `purchase_items.expense_id` beide gesetzt
  - Optional `create_unit + product_id + serial_number` legt analog zum Asset-Pfad eine `product_units`-Row an
  - Audit-Log: `purchase_item.classify_gwg`
- **Re-Klassifizierung** (jemand schaltet GWG -> asset oder expense): das bestehende Cleanup im Route-Top trennt Asset-Verknuepfung + loescht Expense-Eintrag. Das Asset bleibt als orphan im Verzeichnis und kann manuell unter `/admin/anlagen` weggeraeumt werden.
- **KI-Prompt** (`lib/ai/invoice-extract.ts`): Klassifikations-Regeln auf gesetzliche Schwellen umgestellt (< 250 EUR netto = expense, 250-800 EUR netto = gwg, > 800 EUR netto = asset). Vermietkameras (`kind=rental_camera`) bleiben **immer** asset, auch unter 800 EUR — wegen Inventur und Mietvertrags-Bezug. `InvoiceClassification`-Typ um `'gwg'` erweitert.
- **UI Klassifizier-Step** (`/admin/einkauf/upload`): Vierter Button „GWG (sofort)" (amber) zwischen „Anlagegut" und „Ausgabe". Bei Aktivierung: Felder wie Asset (kind, name, serial, optional product), aber **ohne** Nutzungsdauer/Restwert (Backend setzt hart auf 0/immediate). Amber Hinweisbox erklaert die Buchung. Plausibilitaets-Warnung wenn Netto > 800 EUR (zu teuer fuer GWG) oder < 250 EUR (Ausgabe wuerde reichen).
- **Client-Side Auto-Vorschlag**: Wenn die KI noch nicht GWG kennt (alte Antwort), aber `suggested='asset'` und Netto in 250-800 EUR liegt, wird der Default-Draft auf `gwg` gesetzt. Greift sofort nach Deploy, ohne dass die KI das gelernt haben muss.
- **Anlagenverzeichnis** (`/admin/anlagen`): Neuer Filter „AfA-Methode" (Linear / GWG / Keine), neue KPI-Karte „Davon GWG (sofort)" mit Anzahl + Anschaffungssumme (klickbar als Filter-Toggle), amber **GWG-Badge** neben dem Art-Badge in der Tabellen-Zeile.
- **Auswirkung auf Mietvertrag-Wiederbeschaffungswert:** Bei GWG ist `asset.current_value = 0` ab Tag 1. Der Vertrag-Floor `Math.max(asset.current_value, deposit)` zieht damit **immer die Kaution** als Wiederbeschaffungswert. Fuer Vermietzubehör ist das ohnehin egal (Vertrag nutzt `accessories.replacement_value` direkt). Fuer GWG-Kameras (selten — meist > 800 EUR) bedeutet das: Schadenersatz im Vertrag = Kaution, nicht aktueller Marktwert. Wer hoeheren Schadenersatz will, sollte die Kamera als asset mit linear klassifizieren.
- **Bestand**: Existierende `expenses` mit `category='asset_purchase'` werden NICHT automatisch konvertiert. Wer den Altbestand ins Verzeichnis ziehen will, muss sie unter `/admin/anlagen/nachtragen` manuell als Asset mit `depreciation_method='immediate'` anlegen (oder ein einmaliges Migrations-Script schreiben — nicht im Default-Build).

### Multi-File-Belege (Stand 2026-05-04)
Pro Einkauf koennen jetzt mehrere Belege hinterlegt werden — Rechnung, Quittung, Lieferschein, Sonstiges. Greift sowohl im manuellen als auch im KI-Workflow.
- **Tabelle `purchase_attachments`** (Migration `supabase/supabase-purchase-attachments.sql`, idempotent): id, purchase_id FK CASCADE, storage_path, filename, mime_type, size_bytes, kind (`invoice|receipt|delivery_note|other`), created_at. Service-Role-only RLS. Bucket `purchase-invoices` wird wiederverwendet, neue Files landen unter `YYYY/MM/<uuid>.<ext>` in Berlin-Zeit.
- **APIs:** `GET /api/admin/purchase-attachments?purchase_id=...`, `POST /api/admin/purchase-attachments` (multipart, max 10 Files á 20 MB, optional `kinds` als JSON-Array), `DELETE /api/admin/purchase-attachments/[id]` (Storage + DB-Row). Magic-Byte-Check via `detectFileType` (PDF/JPG/PNG/WebP). Permission `finanzen` in der Middleware.
- **GET `/api/admin/purchases`** liefert pro Einkauf jetzt zusaetzlich `attachments[]` (Bulk-Load + Memory-Map, defensiver Fallback bei fehlender Tabelle).
- **POST `/api/admin/purchases/upload`** (KI) traegt den Hauptbeleg parallel zu `purchases.invoice_storage_path` auch in `purchase_attachments` mit `kind='invoice'` ein, damit Anhaenge-Liste und Belege-Liste an einer Stelle leben. Defensiv: Fehler beim Insert wird stumm geloggt, wenn die Migration noch nicht durch ist.
- **UI manueller Einkauf** (`/admin/einkauf` → "+ Manuell"): Drag&Drop-Zone "Belege" mit `multiple`, pro Datei Dropdown fuer den Belegtyp (Default `Quittung`). Upload erst beim Speichern. Beim Abbrechen wird die Pending-Liste verworfen (keine Storage-Leichen).
- **UI KI-Upload** (`/admin/einkauf/upload`): File-Picker auf `multiple`, erste Datei = Hauptrechnung (KI-Analyse, immer `kind='invoice'`, Dropdown disabled), restliche Dateien = Anhaenge ohne KI (Default `kind='receipt'`). Nach erfolgreichem KI-Run werden die Extras im selben Request an `/api/admin/purchase-attachments` mit der frisch erzeugten `purchase_id` gehaengt. Status-Banner im Classify-Step zeigt Erfolg/Fehler der Zusatz-Uploads.
- **PurchaseRow-Detail** (`/admin/einkauf` aufgeklappt): Neue "Belege"-Section listet alle Anhaenge mit `kind`-Badge (farbcodiert: Rechnung cyan, Quittung gruen, Lieferschein lila, Sonstiges grau), Download-Link via `/api/admin/invoices/purchase-pdf?path=...`, Loeschen-Button. Drop-Zone darunter erlaubt das Nachladen weiterer Belege ohne Re-Analyse.
- **Audit-Log:** `purchase.attach_files` (POST mit Count + Kinds), `purchase.detach_file` (DELETE mit kind + storage_path).

### DB (`supabase-assets.sql`, idempotent)
- **Neue Tabelle `assets`** (kind, name, serial_number, manufacturer, model, purchase_price, purchase_date, useful_life_months, depreciation_method, residual_value, current_value, last_depreciation_at, unit_id FK → product_units, supplier_id, purchase_id, status, is_test)
- **`purchases` erweitert** um: payment_method, invoice_storage_path, invoice_date, ai_extracted_at, ai_raw_response, net_amount, tax_amount, is_test
- **`purchase_items` erweitert** um: asset_id FK, expense_id FK, classification ('asset'|'expense'|'pending'|'ignored'), tax_rate, net_price, ai_suggestion
- **`expenses` erweitert** um: asset_id FK, CHECK-Constraint um `'depreciation'` + `'asset_purchase'` ergaenzt
- **Bug-Fix**: `UPDATE expenses SET category='stripe_fees' WHERE category='fees'` (war Race gegen CHECK-Constraint)
- **Storage-Bucket `purchase-invoices`** (manuell anzulegen, Service-Role-only)

### Libraries
- **`lib/ai/invoice-extract.ts`** — `extractInvoice(buffer, mimeType)` → Claude Sonnet 4.6 mit Document-Input (PDF) oder Image-Input (JPG/PNG/WebP). System-Prompt gibt cam2rent-Kontext + Klassifikations-Regeln (Anlagegut > 100 EUR, Verbrauchsmaterial = Expense, GWG-Sofortabzug 800 EUR-Grenze). Response ist strukturiertes JSON. Kosten: ~0,01–0,03 €/Rechnung. API-Key aus `admin_settings.blog_settings.anthropic_api_key`.
- **`lib/depreciation.ts`** — Pure-Function-Lib fuer lineare AfA: `monthlyDepreciationRate()`, `computeCurrentValue(asOf)`, `pendingDepreciationMonths()`, `isFullyDepreciated()`. Keine DB-Zugriffe.

### API-Routen
- **`POST /api/admin/purchases/upload`** (multipart, max 20 MB) → Magic-Byte-Check (PDF/JPG/PNG/WebP) → Storage-Upload in `purchase-invoices/YYYY/MM/<uuid>.<ext>` → `extractInvoice()` → Supplier finden/anlegen → `purchases` + `purchase_items` (classification='pending' + ai_suggestion). Rate-Limit 20/h pro IP. Respektiert is_test.
- **`PATCH /api/admin/purchase-items/[id]`** mit Body `{ classification: 'asset'|'expense'|'ignored', ... }`. Bei 'asset': legt `assets`-Row + optional `product_units`-Row an. Bei 'expense': legt `expenses`-Row mit `source_type='purchase_item'` + source_id an (Idempotenz).
- **`GET/POST /api/admin/assets`** — Listen/Anlegen (Filter: kind, status, purchase_id, unit_id, include_test).
- **`GET/PATCH/DELETE /api/admin/assets/[id]`** — Detail mit AfA-Historie aus expenses WHERE asset_id. DELETE sperrt bei vorhandenen AfA-Buchungen → Admin muss "Veraeussern" nutzen.
- **`POST /api/admin/assets/[id]/depreciation-catchup`** — Rueckwirkende AfA-Buchung fuer nachgetragenen Bestand.
- **`GET/POST /api/cron/depreciation`** — Monatlicher AfA-Cron (verifyCronAuth). Fuer jedes aktive lineare Asset: wenn Monats-AfA noch nicht gebucht (source_id=`<asset_id>_YYYY-MM` als Idempotenz), expenses-Eintrag mit `category='depreciation'` anlegen, current_value mindert sich, last_depreciation_at wird gesetzt. Stoppt bei Erreichen des Restwerts. Im Test-Modus: nur is_test=true Assets, im Live-Modus: nur is_test=false.
- **`GET /api/admin/invoices/purchase-pdf?path=...`** — Signed URL (5 Min) fuer Rechnungen im `purchase-invoices`-Bucket, Redirect.

### Admin-UI
- **`/admin/einkauf/upload`** (neu) — 4-Schritt-Flow: Drag-and-Drop → Claude-Analyse mit Live-Progress → Positions-Klassifizierung (pro Zeile Asset/Ausgabe/Ignorieren + Felder) → "Alle verbuchen" → Done.
  - KI-Vorschlag wird als Badge angezeigt ("Anlagegut · 92% Sicherheit")
  - Bei Asset: Art-Dropdown, Name, Nutzungsdauer, Seriennummer, Produkt-Verknuepfung (bei rental_camera)
  - Bei Expense: Kategorie-Dropdown, Buchungsdatum
- **`/admin/einkauf`** bekommt oberen Button "📄 Rechnung hochladen (KI)" primaer + "+ Manuell" sekundaer.
- **`/admin/anlagen`** (neu) — Anlagenverzeichnis: KPI-Karten (Anschaffungswert gesamt, Zeitwert, abgeschrieben), Filter (kind, status, Suche), Tabelle mit Link zur Rechnung + Detail.
- **`/admin/anlagen/[id]`** — Detail mit AfA-Historie, Aktionen "AfA nachholen", "Verkauft/Ausmustern/Verlust", Stammdaten, Unit-Verknuepfung. Zeigt berechneten Zeitwert vs. DB-Zeitwert wenn abweichend (AfA-Lauf ausstehend).
- **`/admin/anlagen/nachtragen`** — Liste aller `product_units` ohne Asset-Verknuepfung. Pro Einheit Inline-Formular (Kaufpreis, Kaufdatum, Nutzungsdauer) → legt Asset an + ruft depreciation-catchup auf.
- **`/admin/preise/kameras/[id]`** — Zusaetzliche Spalte "Anlage (Zeitwert)" in der Seriennummern-Tabelle. Bei verknuepftem Asset: Link auf Asset-Detail mit Zeitwert. Bei fehlendem Asset: Link "noch nicht erfasst" auf Upload-Seite. **Seriennummern-CRUD selbst bleibt 1:1 unveraendert** (keine Gefahr fuer Gantt, Packliste, Vertrag-SN, Uebergabeprotokoll).
- **Sidebar (`AdminLayoutClient.tsx`)** — Neuer Menupunkt "Anlagenverzeichnis" in Gruppe "Finanzen" neben "Buchhaltung".

### Mietvertrag — Zeitwert aus Asset
- **`lib/contracts/generate-contract.ts`** bekommt neuen optionalen Parameter `unitId`. Wenn gesetzt, wird ueber `assets.unit_id` der aktuelle `current_value` geladen und als `wiederbeschaffungswert` in MietgegenstandItem geschrieben. Fallback: `opts.deposit` (Kautionsbetrag) → keine Regression fuer Altbestand ohne Asset-Verknuepfung.
- **Floor gegen 0-€-Wertverfall:** `wiederbeschaffungswert = Math.max(asset.current_value, product.deposit)`. Wenn die AfA den Buchwert auf den Restwert treibt (z.B. nach 36 Monaten auf 0 €), bleibt die Kaution als realistische Untergrenze im Vertrag. Grund — steuerlich abgeschrieben ≠ tatsaechlicher Marktwert einer gebrauchten Kamera.
- **Default-Restwert 30 % vom Kaufpreis** beim Anlegen neuer Assets (in `purchase-items/[id]` + `assets` POST). Kann manuell im Asset-Detail oder im Upload-Form ueberschrieben werden. Stellt sicher, dass der Buchwert nicht auf 0 faellt und spiegelt den typischen Gebrauchtpreis von Vermietgeraeten wider.
- **8 Aufrufer** (`confirm-booking`, `confirm-cart` 2x, `manual-booking`, `sign-contract`, `contracts/sign`, `sample-contract`) reichen `unitId` durch wo `booking.unit_id` bekannt. `sample-contract` bleibt ohne unitId → Muster-Vertrag zeigt Dummy-Kaution.
- `product.deposit` bleibt weiter fuer Stripe-PreAuth (Kaution) zustaendig — **nicht mehr identisch mit Zeitwert**, dient aber als Vertrags-Floor.

### DATEV-Export
- **AfA-Buchungen** werden als zusaetzliche Zeilen angehaengt: `S AfA-Konto 4830 AN Bestandskonto 0420/0430/0400/0490` (je nach asset.kind). Datenquelle: `expenses WHERE category='depreciation' AND expense_date IN [from, to]`.
- Non-blocking: try/catch, wenn assets-Tabelle noch nicht migriert → Export funktioniert weiter ohne AfA-Zeilen.
- Seed-Setting `datev_asset_accounts` wird durch `supabase-assets.sql` angelegt (kann in `/admin/buchhaltung` → Einstellungen ueberschrieben werden).

### EUeR + Ausgaben-Tab
- `CATEGORY_LABELS` in `app/api/admin/buchhaltung/reports/euer/route.ts` + `app/admin/buchhaltung/components/AusgabenTab.tsx` um `depreciation: 'Abschreibungen (AfA)'` + `asset_purchase: 'GWG-Sofortabzug'` ergaenzt.
- Alter Key `fees:` → `stripe_fees:` umbenannt (war vorher inkonsistent gegen CHECK-Constraint).
- **Pre-existing Bug mit-gefixt**: `app/api/admin/manual-booking/route.ts:130` + `app/api/admin/buchhaltung/stripe-reconciliation/import-fees/route.ts:51` schrieben `category: 'fees'`, das war gegen den CHECK-Constraint. Jetzt `'stripe_fees'`.

### File-Type-Check erweitert
- `lib/file-type-check.ts` bekommt neuen Export `detectFileType()` der PDF-Signatur (`%PDF-`) zusaetzlich erkennt. Bestehender `detectImageType()` unveraendert.

## Performance-Optimierungen
- **API-Caching:** `/api/shop-content` + `/api/home-reviews` (10min Server-Cache), `/api/prices` (5min)
- **next.config.ts:** `compress: true`, `optimizePackageImports` (supabase, date-fns, lucide-react)
- **Middleware:** Admin-Token wird gecached statt bei jedem Request neu gehasht
- **ESLint/TypeScript:** Beim Build geskippt (`ignoreDuringBuilds`) wegen RAM-Limit
- **Dockerfile:** `NODE_OPTIONS=--max-old-space-size=2560 --max-semi-space-size=64` für Build (nach Server-Upgrade auf CPX32 mit 8 GB RAM hochgesetzt)
- **outputFileTracingExcludes:** @swc, @esbuild, typescript, eslint, sharp (spart RAM beim "Collecting build traces")
- **Sitemap dynamic:** `app/sitemap.ts` nutzt `dynamic = 'force-dynamic'` + `revalidate = 3600` + `withTimeout(5s)` für DB-Calls. Wird nicht mehr beim Build generiert (sonst Build-Timeout bei langsamer Supabase).
- **Server:** Hetzner Cloud CPX32 (4 vCPU AMD, 8 GB RAM) — Upgrade von CX23 am 2026-04-19 wegen Build-OOM bei großen Dependency-Trees (Social-Modul).

### Admin-Filter/Suche/Tabs pro Gerät merken — `usePersistentState` (Stand 2026-08-02)
Admin-Filter, Suchbegriffe, aktive Tabs/Sub-Tabs, Ansichts-Umschalter,
Sortierung und Zeitraum-Auswahl bleiben jetzt **über Seitenbesuche hinweg
erhalten** — der Admin muss Filter nicht bei jedem Öffnen neu setzen.
- **Hook `lib/use-persistent-state.ts`** → `usePersistentState<T>(key, default)`:
  Drop-in für `useState`, speichert den Wert aber pro Gerät/Browser in
  `localStorage` (`key`-Schema `admin:<seite>:<feld>`). **Hydration-sicher:**
  erster Render (Server + erste Client-Hydration) nutzt IMMER `default`, der
  gespeicherte Wert wird erst nach dem Mount nachgeladen (ein zusätzlicher
  Render, kein Server/Client-Mismatch) — passt zum `useCachedFetch`-Muster
  (Client-Pages ohne echtes Daten-SSR). Persistenz ist **pro Gerät**, NICHT
  kontogebunden (konsistent zu allen anderen Admin-UI-Prefs: Sidebar-Gruppen,
  Ansichtsmodi). Erster Persist-Lauf wird übersprungen, damit der Default den
  gespeicherten Wert nicht überschreibt, bevor er gelesen wurde.
- **`DateRangePicker`** (Buchhaltung, shared) hat eine optionale
  `persistKey`-Prop; gesetzt → Periode + benutzerdefinierte Daten werden
  gemerkt. Gesetzt für EÜR/Umsatzliste/USt-VA/Stripe-Abgleich/Dashboard/DATEV
  (je eigener Key). Ohne Key = unverändert (nicht gespeichert). Interner Helper
  `useMaybePersistent` (beide Hook-Varianten laufen immer, nur die passende wird
  zurückgegeben — Rules-of-Hooks-konform; die inaktive schreibt nie).
- **Ausgerollt auf die Admin-Listen-/Report-Seiten** (Filter/Suche/Tab/View/
  Sort): Buchungen, Retouren, Versand, Sendungen, Schäden, Kunden, Kundenmaterial,
  Bewertungen, Buchungsinteresse (Zeitraum), Zubehör, Inventar, Verfügbarkeit
  (Tab/Kamera-Filter/Suche), Auftragskalender (Test-Toggle), Einkauf, Belege,
  Ausgaben, Anlagen (beide), E-Mail-Protokoll, Aktivitätsprotokoll, Client-Errors,
  Analytics (Tab/Filter/Range), Blog-Artikel/-Kommentare/-Themen, Social-Posts/
  -Reels, Nachrichten (Kanal-Filter). Keys durchgängig `admin:<seite>:<feld>`.
- **Bewusst NICHT persistiert:** Paginierung/Seitenzahl, gefetchte Daten/Loading,
  `useCachedFetch`/`getCached`-Seedings, Modal-/Bulk-Auswahl-/Formular-/Edit-State,
  Monats-Navigation im Kalender, Detail-Auswahl (z.B. offene Konversation).
  **`Set`-basierte Chip-Filter** (Verfügbarkeit `camModelFilter` etc.) sind
  ausgelassen — `JSON.stringify(Set)` = `{}` (nicht wiederherstellbar); ggf.
  später als Array<->Set-Konvertierung nachrüstbar. Bereits per URL-Query
  (RechnungenTab, Inventar `?typ=`) oder eigenem localStorage-Key
  (`admin_auftragskalender_view`, Analytics-`presets`) persistierte Werte wurden
  NICHT doppelt angefasst. Belege-Jahr/Monat ausgelassen (Auto-Init auf neuesten
  Monat).
- **Keine Migration, kein Schema-Change, kein Server-State** — reine Client-UX.
  Zurücksetzen: Browser-localStorage leeren (bzw. Filter im UI neu setzen).

### Ladezeit: Client-Cache (Stale-While-Revalidate) für Admin-Listen (Stand 2026-07-30)
Admin-Seiten sind `'use client'` + `useEffect`+`fetch` → beim JEDEM Öffnen erst
leerer Spinner, dann Daten. Neuer **modul-weiter Client-Cache**
`lib/use-cached-fetch.ts` zeigt beim **erneuten** Öffnen einer Seite sofort den
zuletzt gesehenen Stand und revalidiert still im Hintergrund. Kein externes
Paket (kein SWR/React-Query), kein Server-/Cross-Request-Cache. Reine
Latenz-/UX-Verbesserung — **kein Verhalten, keine Query, keine Migration
geändert**. `tsc` + `eslint`: 0 Fehler pro Datei.
- **Zwei Bausteine:** (1) `useCachedFetch(key, fetcher, {pollMs?})` — Hook, der
  den State selbst besitzt (für **read-only**-Seiten). (2) `getCached`/`setCached`
  — Roh-Primitiv, das nur den **Startwert** seedet, damit Seiten mit
  **optimistischen lokalen Updates** (`setState(prev => …)`) unangetastet
  bleiben. `invalidateCachedFetch(key)` zum gezielten Verwerfen.
- **Umgestellt (16 Seiten):** `/admin` (Dashboard, `useCachedFetch` + 60-s-Poll),
  `/admin/buchungen` (`admin:alle-buchungen`), `/admin/kunden` (Seed pro Filter
  `admin:kunden:<filter>`), `/admin/inventar` (Seed pro Filter-Kombi),
  `/admin/sendungen`, `/admin/verkauf`, `/admin/warteliste`, `/admin/bewertungen`
  (pro Filter), `/admin/buchungsinteresse` (pro Auswertung), `/admin/schaeden`,
  `/admin/kunden-material` (Paar entries+counts pro Filter), `/admin/zubehoer`,
  `/admin/sets` (Bundle sets/accessories/products/badges), `/admin/verfuegbarkeit`
  (Gantt), `/admin/auftragskalender` (Paar bookings+notes pro Monats-Range),
  `/admin/retouren`. Muster: Spinner nur beim allerersten Laden (kein Cache),
  Wiederbesuch = still revalidieren; lokale Mutationen/optimistische Updates
  unangetastet.
- **Bewusst NICHT umgestellt:** `/admin/nachrichten` (Inbox ist **pro Mitarbeiter**
  gescoped → gleiche Privacy-Überlegung wie Konto-Seiten: globaler Modul-Cache
  könnte nach Account-Wechsel kurz fremde Threads zeigen), `/admin/analytics`
  (viele filter-/tab-getriebene Fetches, zu komplex/risikoreich für den
  Seed-Ansatz ohne Laufzeittest, seltener genutzt), `/admin/buchhaltung`
  (dünner Tab-Router ohne eigenen Daten-Fetch — die Daten liegen in den
  Tab-Kindkomponenten).
- **Bewusst NICHT für Konto-Seiten** (`/konto/*`): per-Kunde-Daten. Ein globaler
  Modul-Cache würde auf einem geteilten Browser nach Kontowechsel kurz die
  Daten des Vorgängers zeigen (Privacy-Leak) — dort wäre ein user-gebundener,
  bei Logout geleerter Cache nötig. Admin-Daten sind admin-scoped → unkritisch.
- **`/api/reviews`** (GET) bekam einen CDN-Cache-Header (`public max-age=30,
  s-maxage=120, stale-while-revalidate=600`) — läuft auf jeder Produkt-Detailseite.
- **Weiterer Hebel (offen, größer):** echtes Server-Rendern (SSR) der Admin-/
  Konto-Seiten für schnellen ERSTEN Paint. Braucht pro Seite Auth-Cookie-Handling
  + Laufzeittest auf einer Live-/Staging-Umgebung (in der Sandbox nicht real
  testbar) → schrittweise, nicht blind. Der Hauptfaktor „generelle Langsamkeit"
  ist ohnehin die DB-Antwortzeit, nicht der Code.

### Ladezeit: SSR-Versuch WIEDER REVERTED (Stand 2026-07-30)
**⚠️ WICHTIG — SSR wurde ausprobiert und komplett zurückgerollt.** Die
SSR-Umbauten (buchungen, warteliste, verkauf, schaeden, bewertungen,
kunden-material) sind per `git revert` rückgängig gemacht; alle diese Seiten
sind wieder Client-Komponenten mit dem **Client-Cache** (`useCachedFetch`/
`getCached`, instant beim Wiederbesuch).
- **Grund:** Bei der (langsamen) Supabase-Instanz ist SSR **kontraproduktiv**.
  Eine `force-dynamic`-Server-Page fragt die DB bei **JEDER** Navigation neu ab
  und zeigt währenddessen `app/admin/loading.tsx` (Skeleton) — genau so lange,
  wie die DB braucht. Der Client-Cache dagegen zeigt beim **Wiederbesuch sofort**
  (kein DB-Wait). SSR half nur beim allerersten Besuch (und nur bei schneller DB)
  und nahm dafür den instant-Revisit-Vorteil weg → netto langsamer *gefühlt*.
- **Lehre für später:** SSR lohnt nur, wenn die DB-Antwort schnell ist. Solange
  die DB der Flaschenhals ist, ist der Client-Cache die bessere Wahl. Ein
  SSR-Neuversuch macht erst Sinn nach DB-Tuning (Indizes/Instanz) — und dann mit
  kurzer Router-Cache-Haltezeit (`staleTimes`), damit Wiederbesuche nicht neu
  abfragen.
- Das ursprüngliche Muster (nur noch historisch, NICHT aktiv):

**(historisch) SSR-Muster:**
- Kernquery in eine Lib extrahieren (`lib/admin/load-alle-buchungen.ts`), die
  API-Route (`/api/admin/alle-buchungen`) UND die Server-Page teilen sie → keine
  Divergenz. Lib wirft nie (DB-Fehler → `{ bookings: [], error }`).
- `page.tsx` = **Server-Komponente** (`export const dynamic = 'force-dynamic'`
  gegen Build-Zeit-Ausführung ohne DB), fetcht server-seitig, rendert
  `<XClient initialData=… />`. Auth macht die **Middleware** (Prefix `/admin/*`),
  wie bei den API-Routen — die Page prüft nicht selbst.
- Client-Komponente (`BuchungenClient.tsx`) = der bisherige Seiteninhalt, seedet
  `useState` **deterministisch aus `initialBookings`** (NICHT aus dem Client-Cache
  — sonst Hydration-Mismatch, weil die Server-Cache-Map leer, die Client-Map evtl.
  gefüllt ist). Client-Refetch nur wenn SSR leer war (kein Doppel-DB-Hit; die
  dynamische Route rendert bei jeder Navigation ohnehin frisch).
- **Hydration-Checkliste pro SSR-Umbau:** (1) Startwert deterministisch (kein
  `getCached`/`localStorage`/`Date.now()` im `useState`-Initializer); (2) keine
  Browser-APIs (`window`/`document`/`localStorage`) im Render-Pfad; (3) Filter-
  Defaults dürfen im Erst-Render kein `new Date()` triggern (hier: `dateFilter`
  Default `'all'`).
- **Bewusst erst EINE Seite** — Laufzeit ist in der Sandbox nicht testbar, daher
  Pilot live gegenchecken (Liste erscheint sofort, Filter/Aktionen funktionieren,
  keine Konsolen-Hydration-Warnung), DANN die nächsten nach demselben Muster.
- **Rollout-Batch (Stand 2026-07-30):** nach dem Pilot auf die **SSR-sicheren**
  Seiten ausgeweitet: `/admin/warteliste`, `/admin/verkauf`, `/admin/schaeden`,
  `/admin/bewertungen` (Default-Filter 'all'), `/admin/kunden-material`
  (Default-Filter 'pending', in `<Suspense>` wegen `useSearchParams`). Libs:
  `lib/admin/load-{waitlist,sales,damage-reports,reviews,customer-ugc}.ts`.
- **BEWUSST NICHT SSR (bleiben auf Client+Cache):** Seiten mit `Date.now()`/
  `new Date()` **im Render** (`/admin/kunden` zeigt „vor X Tagen", `/admin/retouren`
  filtert nach „heute") → SSR-Zeit ≠ Client-Zeit → Hydration-Mismatch; Seiten mit
  `localStorage`/`window` im Render (`/admin` Dashboard-Layout,
  `/admin/auftragskalender` View-Pref); **langsame** Endpoints
  (`/admin/sendungen` → Sendcloud-Live-Abruf blockiert den SSR-Paint); Multi-Fetch
  (`/admin/sets` lädt 4 Endpoints). Für die wäre SSR neutral/schädlich — der
  Client-Cache ist dort die bessere Wahl. Ein SSR-Umbau der hoch-frequenten
  `/admin/kunden`/`/admin` bräuchte zuerst einen Hydration-Fix (Zeiten/„heute"
  erst nach Mount rendern) + Live-Test.

### Ladezeit-Optimierung Shop + Admin (Stand 2026-07-04)
Shop und Adminbereich zeigten Inhalte zu spät, weil fast alles client-seitig
nachgeladen wurde (leere Seite → Hydration → `fetch` → schwere, teils
sequentielle DB-Queries). Rein latenzsenkende Änderungen — **keine Funktion/
kein Verhalten geändert**; jeder Endzustand bleibt identisch. `tsc`+`next lint`
für alle geänderten Dateien: 0 Errors (die 4 vorbestehenden tsc-/3 Lint-Errors
liegen unverändert in fremden Dateien).
- **`lib/get-products.ts` parallelisiert + request-scoped memo:** die vier
  bisher **sequentiellen** Queries (`admin_config`, `migration_audit`,
  `inventar_units`, `product_units`) laufen jetzt in **einem `Promise.all`**
  (drei Helfer `loadAdminConfig`/`loadNewWorldCount`/`loadOldWorldCount`, jeder
  mit eigenem `try/catch` → Hybrid-Migrationszustand bleibt 1:1 defensiv;
  `admin_config`-Fehler → weiterhin `return []`). `getProducts` ist zusätzlich
  in `React.cache()` (request-scoped, KEIN cross-request-Cache) gewrappt →
  behebt den Doppel-Aufruf pro Produkt-Detailseite (`generateMetadata` + Body).
  **Wichtig:** Der Live-Bestand wird weiterhin pro Request frisch gezählt — der
  harte Überbuchungsschutz (`findCameraOverbookingConflict` liest `stock` via
  `getProductById`) sieht nie veraltete Kapazität. Bewusst **kein**
  `unstable_cache` (würde den Stock stalen → Überbuchungs-Lücke).
- **Shop-Grid server-gerendert (Waterfall weg):** Startseite (`app/page.tsx`,
  ISR 60) und `/kameras` (jetzt dünne Server-`page.tsx` + neue Client-Komponente
  `app/kameras/KamerasClient.tsx`, ISR 60) laden `getProducts()` **serverseitig**
  und reichen `initialProducts` an `ProductGrid`/`KamerasClient`. Beide zeigen
  den Grid sofort im initialen HTML; der `ProductsProvider`-Client-Fetch läuft
  **unverändert** weiter und übernimmt nach Hydration die Live-Daten
  (`ctx.products.length ? ctx.products : initialProducts`). `ProductCardWithImage`
  fällt vor dem Provider-Load auf `product.images[0]` zurück (Karte zeigt sofort
  ein Bild statt Platzhalter). Provider selbst unangetastet → keine Mehrlast für
  Admin-Seiten.
- **Cache-Header:** `/api/sets` bekam `Cache-Control: public, max-age=30,
  s-maxage=300, stale-while-revalidate=3600` (wird auf jeder Produkt-Detailseite
  geladen). `/api/angebote` behält `revalidate=0` (zeitkritisches Verkaufsfenster,
  Handler recomputet mit frischem `now`) + nur kurzer Browser-Cache
  `max-age=15, stale-while-revalidate=30`.
- **Admin `/api/admin/me` nur 1× pro Mount:** `AdminLayoutClient`-Effekt-Dep
  `[pathname]` → `[]`. Spart pro Navigation 1 DB-Read + 1 `last_used_at`-Write.
  Middleware erzwingt Permissions weiterhin serverseitig bei jedem Request.
- **`dashboard-data` weiter parallelisiert:** `computeCameraUtilization(…,30)`
  (30-Tage-Scan) ins initiale `Promise.all` hochgezogen; die Nach-Queries
  verifyStatus + Stripe-Abgleich + Rechnungen in **einen** `Promise.all`
  gebündelt (leere `.in(…, [])`-Listen → [] wie der bisherige if-Guard). Reine
  Await-Nebenläufigkeit, keine Logik-/Filteränderung.
- **`kunden`-Route:** `auth.admin.listUsers` + die Buchungs-Count-Query laufen
  jetzt parallel (`Promise.all`). **Bewusst KEINE Pagination/kein Limit** — die
  Kundenliste sucht/filtert/sortiert client-seitig über die volle Liste
  (`app/admin/kunden/page.tsx`); Server-Pagination würde die Suche „über alle
  Kunden" brechen.

## Timezone-Helper (`lib/timezone.ts`, Stand 2026-04-19)
Kritischer Fix: `new Date().setHours(0,0,0,0).toISOString()` verschiebt das Datum um die Server-TZ-Differenz (Server läuft UTC, aber App denkt Berlin). Analytics-Queries für "heute" lieferten deshalb 0, weil sie ab 22:00 UTC des Vortags filterten.
- `getBerlinDayStart(date?)` — Mitternacht in Berlin-Zeit als UTC-Date (mit Sommer-/Winterzeit-Handling via `Intl.DateTimeFormat timeZoneName='longOffset'`)
- `getBerlinDayStartISO(date?)` — dasselbe als ISO-String für Supabase `.gte()`
- `getBerlinDaysAgoISO(n)` — Start vor N Tagen in Berlin-TZ
- `utcToBerlinLocalInput(iso)` — UTC-ISO → `YYYY-MM-DDTHH:mm` für `<input type="datetime-local">`
- `berlinLocalInputToUTC(input)` — Umkehrung (Input ist in Berlin-Zeit gemeint) → UTC-ISO
- Eingesetzt in `analytics/route.ts` (live/today/bookings), `daily-report/route.ts`, `editorial-plan/[id]/route.ts`, Post-Editor (neu + detail)

### Fristrelevante Kalendertage in Berliner Zeit (Stand 2026-07-26)
AGB/Mietvertrag meinen deutsche Ortszeit. Zwei TZ-Bugs gefixt + eine zentrale
Utility ergänzt, damit fristrelevante Berechnungen nicht auf dem UTC-Container kippen:
- **`BERLIN_TZ = 'Europe/Berlin'`** — benannte Konstante, ersetzt die verstreuten
  `'Europe/Berlin'`-Literale in `lib/timezone.ts`.
- **`calendarDaysBetween(fromDateStr, toDateStr)`** — Kalendertag-Differenz zweier
  `YYYY-MM-DD`-Strings, **DST-immun** (UTC-Mitternacht als Anker; keine
  ms-Division, die am 30.03./26.10. kippt). **`berlinDaysUntil(target, now?)`** =
  `calendarDaysBetween(getBerlinDateString(now), target)` — DIE Utility für alle
  Fristen (Storno-Staffel etc.). `now` (Zugang der Erklärung) wird zuerst in den
  Berliner Kalendertag übersetzt.
- **Fix #1 Storno-Staffel** (`data/cancellation.ts`): `toMidnight()`+ms-Division
  (lokale Serverzeit = UTC auf dem Container) durch `berlinDaysUntil` ersetzt.
  Vorher zählte eine Stornierung um 00:30 Berlin (= UTC-Vortag) einen Tag zu viel
  → falsche/kunden-günstigere Stufe. `cancellation_anchor_date` (DATE) wird
  datumsbasiert verglichen, nicht als UTC-Mitternacht-Timestamp.
- **Fix #4 `berlinLocalInputToUTC`**: holte den Offset über `getBerlinOffsetString()`
  **ohne Argument** (= jetzt) → Sommer-Offset auf Winter-Daten. Jetzt Offset am
  eingegebenen Datum. Gleicher Bug in `editorial-plan/[id]/route.ts` mitgefixt.
- **Dockerfile**: `ENV TZ=Europe/Berlin` + `tzdata` (zusätzliche Absicherung, KEIN
  Ersatz — der Code rechnet unabhängig davon korrekt). Auch in `.env.example`.
- **Tests** laufen unter `TZ=UTC` UND `TZ=Europe/Berlin` identisch grün (inkl.
  DST-Wechseltage 29.03./25.10.). `lib/__tests__/timezone.test.ts` (Winter-Round-Trip)
  war ein **Funktions**-Bug, kein Testfehler — repariert, nicht geskippt.

**Cron-Refund-Audit (Stand 2026-07-26, reine Bestandsaufnahme, nichts geändert):**
Die 5 Auto-Storno/Cleanup-Crons rechnen KEINE Storno-Staffel — sie erstatten
100 % oder nichts (AGB-adäquat): `verification-auto-cancel` = 100 % (voller
Stripe-Refund, kein `amount`), `contract-auto-cancel` = 100 % (gated
`refund_on_cancel`), `awaiting-payment-cancel` + `auto-cancel` = unbezahlt →
nichts zu erstatten, `account-cleanup` = storniert **gar keine** Buchung (nur
Konto-Lifecycle, blockt bei offenen Buchungen). Kalendertag-Gates dort sind
bereits Berlin-basiert (`getBerlinDateString`/`computeDeadlineUTC`/UTC-Anker-Diff).
Offene Klärung (User entscheidet): Regel für `contract-auto-cancel` (bezahlt +
bestätigt = Vertrag lt. § 3 Abs. 3, aber Mietvertrag unsigniert) + § 19 Abs. 2
(Kontosperrung → 100 % aktiver Buchungen) ist NICHT als Auto-Refund implementiert.

## Analytics-Fixes (Stand 2026-04-19)
- **Live-Tab respektiert Zeitraum-Filter**: API `type=live` nimmt `range=today|7d|30d|month`, Kacheln zeigen dynamische Labels ("Seitenaufrufe — 30 Tage"). `active_count` bleibt letzte 5 Min (Echtzeit).
- **Timezone-Bug** in 3 Stellen (live/today/bookings) behoben, nutzt jetzt `getBerlinDayStartISO()`
- **Track-Endpoint loggt DB-Fehler** (vorher silent catch) — bei fehlender Tabelle / RLS-Problem sofort in Coolify-Logs sichtbar

### Buchhaltungs-Audit + Daten-/Berlin-TZ-/Race-Fixes (Stand 2026-05-15)
Vier parallele Spezialisten-Audits (Einnahmen, Ausgaben/Belege, Anlagen/AfA/WBW, Reports/DATEV/Cockpit) auf der Buchhaltungs-Welt. 11 echte Bugs verifiziert (Zeilen-Refs gepruft, halluzinierte Findings rausgefiltert) und alle direkt gefixt.

**Daten-Korrektheit (Geld-/GoBD-relevant):**
- **KI-Vorschlag 'verbrauch' wurde verschluckt** (`lib/ai/klassifiziere-positionen.ts` definiert 5 Werte; DB-CHECK kannte nur 4) — Migration `supabase-beleg-positionen-verbrauch.sql` am 2026-05-15 ausgefuehrt. Plus defensiver Fallback-Helper `insertPositionWithVerbrauchFallback` + `updatePositionWithVerbrauchFallback` in `lib/buchhaltung/beleg-utils.ts`: bei Constraint-23514 wird auf 'ausgabe' gewechselt + Hinweis in `notes`. Bleibt als Defense-in-Depth fuer kuenftige Schema-Verschiebungen drin. Eingebaut in `/api/admin/beleg-positionen` POST + PATCH.
- **Revenue-List-CSV-Export ohne is_test-Filter** (`buchhaltung/reports/revenue-list/export/route.ts:22`) — Test-Buchungen leakten in den Buchhaltungsbericht. `.eq('is_test', false)` ergaenzt.
- **DATEV-Export hartcodierte Konten** (`datev-export/route.ts:38-41`: 8400/1590/3800) — Buchhalter-Kontoaenderungen unter `admin_settings.kontenrahmen_mapping` (Sweep 6) wurden ignoriert. Jetzt nutzt der Export `loadKontenrahmen()` + `accountForBestand()`. `admin_config.datev_config` (Beraternummer/Mandantennummer) hat weiterhin Vorrang.
- **DATEV AfA-Datum Dead Code** (Z. 282 `expDate` als TT.MM+YYYY berechnet, aber Z. 289 nutzt direkt `slice(8,10)+slice(5,7)` und `void expDate` markiert es als tot) — auf konsistenten `formatDateDATEV()`-Helper umgestellt.
- **USt-Voranmeldung im Klein-Modus erfand "negative Zahllast"** (`reports/ust-vorbereitung/route.ts`): Vorsteuer aus Lieferanten-Rechnungen wurde im Kleinunternehmer-Modus weiter abgezogen (`zahllast = 0 - vorsteuer = -X EUR` als vermeintliche Erstattung — § 19 UStG schliesst Vorsteuerabzug aus). Jetzt: harter Early-Return mit `ust19=0, vorsteuer=0, zahllast=0` + Hinweis fuer die UI. Umsatz wird weiter zur § 19-Grenzbeobachtung gezeigt.
- **Festschreibung ohne Asset-Gen-Fehler-Notification** (`belege/[id]/festschreiben/route.ts`) — wenn `erzeugeAssetsFuerBeleg` fehlschlug, blieb `auto_gen_error` nur im Response. Jetzt zusaetzlich `payment_failed`-Admin-Notification mit Link zum Beleg, damit der Admin den Re-Generate-Button findet.

**Berlin-Timezone-Sweep (11 Stellen):**
Vorher schickten alle Reports `${from}T00:00:00` ohne TZ-Suffix an Postgres. Auf dem Hetzner-UTC-Server interpretierte die DB das als UTC-Mitternacht — eine Buchung am 01.01. 00:30 Berlin (= 31.12. 23:30 UTC) landete dann ausserhalb des Januar-Filters. Alle 11 Stellen nutzen jetzt `getBerlinDayStartFromDateString()` / `getBerlinDayEndFromDateString()`:
  - `reports/euer/route.ts`
  - `reports/ust-vorbereitung/route.ts`
  - `reports/revenue-list/export/route.ts` (war is_test-Bug, plus Date-Filter wurde direkt mitgefixt)
  - `dashboard/route.ts` (2× — current + previous Period)
  - `period-close/route.ts`
  - `stripe-reconciliation/route.ts` (2×)
  - `stripe-reconciliation/export/route.ts`
  - `stripe-reconciliation/import-fees/route.ts`
  - `stripe-reconciliation/sync/route.ts` (Stripe-Unix-TS aus Berlin-Datum)
  - `datev-export/route.ts`
  - `datev-export/preview-rows/route.ts`

**Race-Conditions / atomare Status-Flips:**
- **Manuelle Mahnung-Erstellung** (`buchhaltung/dunning/route.ts`): vorher Insert → UPDATE invoice ohne Guard → eine parallel laufende `mark-paid` konnte die bezahlte Rechnung wieder auf `overdue` ziehen, plus eine Mahnung zu einer bezahlten Rechnung wurde angelegt. Jetzt: zuerst pre-Check `payment_status === 'paid'` → atomarer UPDATE mit `.eq('status', invoice.status).eq('payment_status', invoice.payment_status)` als Guard → bei Race 409, Insert nur wenn Flip erfolgreich. Bei Insert-Fehler Rollback des Status. Plus: Frist-Berechnung umgestellt auf `getBerlinDateString(now+7d)` — vorher konnte `toISOString().split('T')[0]` auf UTC-Server die Frist um 1 Tag versetzen.
- **Cron `dunning-check`**: gleiches Pattern wie manuelle Mahnung — atomarer Status-Flip ZUERST, dann Insert, bei Insert-Fehler Rollback. Plus: Status-Filter umgestellt von `or(status.in.(open,overdue), payment_status.in.(open,overdue))` auf strikte AND-Variante (`neq('payment_status','paid').neq('status','paid').neq('status','cancelled')`), damit bezahlte Rechnungen nicht mehr in der Mahn-Schleife landen.

**Filter-Defense-in-Depth:**
- **Open-Items-Filter** (`buchhaltung/open-items/route.ts:17`) zeigte bezahlte Rechnungen, wenn `status` oder `payment_status` nicht synchron auf `'paid'` waren (manueller DB-Edit oder Race). Jetzt: AND-Filter statt OR.

**Cockpit:**
- **Monatsabschluss-Erinnerung Day-of-Month-Bug** (`cockpit/route.ts:138`): Comment sagte "nach dem 5.", Code prueft `>= 1` (immer wahr). Korrigiert auf `>= 5`. Vorher warnte das Cockpit am 02.03. zur Februar-Closure, bevor noch alle Februar-Eingangsbelege erfasst waren.

**Aufgeräumt (Stand 2026-05-17):** Die alte `app/api/admin/buchhaltung-neu/euer/route.ts` (Refactor-Zombie, vom UI nie aufgerufen) wurde gelöscht — inkl. der jetzt toten `/api/admin/buchhaltung-neu`-Permission-Zeile in `middleware.ts`. Beseitigt nebenbei 6 vorbestehende tsc-Fehler aus dieser Datei.

### Blog-Aufrufe zeitgestempelt tracken — `blog_views` (Stand 2026-06-08)
Die Blog-Aufrufe im Statistik-Tab (`/admin/analytics` → Blog) und die
Per-Artikel-Views in der Blog-Liste liefen auseinander: Die Blog-Liste zeigt
`blog_posts.view_count` (serverseitig pro Artikelaufruf hochgezählt in
`app/blog/[slug]/page.tsx`, **consent-unabhängig** — die echten Zahlen,
12/22/30…). Der Analytics-Blog-Tab las die „Blog-Aufrufe" aber aus der
`page_views`-Tabelle, die per § 25 TTDSG **nur bei Cookie-Consent='all'**
befüllt wird → „Blog-Aufrufe — Heute: 0 / Dieses Jahr: 12" trotz vieler
realer Aufrufe.
- **Ursache:** `view_count` ist nur ein kumulativer Integer ohne Zeitstempel
  (nicht range-fähig); `page_views` ist range-fähig, aber consent-gated.
- **Fix — neue Tabelle `blog_views`** (Migration `supabase/supabase-blog-views.sql`,
  idempotent): zeitgestempelte, **anonyme** Aufruf-Events (`id, post_id, slug,
  created_at`) — **kein** PII (keine IP, kein visitor_id, kein Cookie), damit
  consent-frei (reine aggregierte Statistik, wie `view_count`). RLS
  service-role-only. Sowohl `app/blog/[slug]/page.tsx` als auch
  `app/api/blog/posts/[slug]/route.ts` schreiben parallel zum
  `view_count`-Increment eine `blog_views`-Zeile (fire-and-forget, defensiv —
  läuft ins Leere ohne Migration).
- **Analytics-Blog-Branch** (`app/api/admin/analytics/route.ts`): neuer Helper
  `fetchAllRowsSafe` (meldet `ok=false` bei fehlender Tabelle). „Blog-Aufrufe
  — Zeitraum", Top-Artikel und Tages-Trend kommen jetzt aus `blog_views`
  (autoritativ, sobald die Tabelle existiert — auch wenn der Range noch 0
  Events hat; der Zähler wächst ab Migration vorwärts). **Fallback** auf den
  alten `page_views`-`/blog/%`-Pfad nur, wenn die Tabelle fehlt (Migration
  noch nicht durch) → keine Regression.
- **Wichtig:** `blog_views` startet bei Migration leer; vergangene Aufrufe sind
  nicht rückwirkend importierbar (nur der kumulative `view_count` kennt sie,
  ohne Datum). Range-Statistiken sind also erst ab Migration vollständig.
- **Go-Live TODO:** Migration `supabase/supabase-blog-views.sql` ausführen.
  Ohne sie läuft alles weiter über den `page_views`-Fallback (= bisheriges
  Verhalten).

### Blog-Aufrufe: Mensch vs. Bot getrennt zählen (Stand 2026-06-11)
`blog_posts.view_count` + `blog_views` zählten JEDEN Server-Aufruf der
Artikel-Seite (+1) **ohne Bot-Filter** — Suchmaschinen-Crawler, KI-Crawler
(GPTBot/ClaudeBot/PerplexityBot …), Social-Vorschau-Bots, Monitoring und
Skripte zählten als „Views" mit. Gerade bei frischen Artikeln sind die ersten
„Views" fast nur Bots (crawlen neue URLs sofort). Jetzt wird Bot/Mensch über
den **User-Agent** getrennt erfasst — die Gesamt-Zahl bleibt unverändert.
- **`lib/bot-detection.ts`** → `isBotUserAgent(ua)`: konservative Regex über
  bekannte Crawler/KI-Bots/Vorschau-Bots/Monitoring/Skript-Clients. Fehlender
  User-Agent zählt als Bot (echte Browser senden immer einen) — hält die
  „Mensch"-Zahl möglichst sauber.
- **`lib/blog-view-tracking.ts`** → `trackBlogView(supabase, {postId, slug,
  userAgent, currentViewCount})`: eine gemeinsame Funktion für beide
  Aufruf-Pfade (`app/blog/[slug]/page.tsx` liest UA via `headers()`,
  `app/api/blog/posts/[slug]/route.ts` via `req.headers`). Erhöht
  `view_count` (= Gesamt, Mensch + Bot, unverändert) immer und `bot_view_count`
  nur bei Bots → **Mensch = view_count − bot_view_count**. Schreibt das
  datierte `blog_views`-Event mit `is_bot`. Alles fire-and-forget.
- **Migration `supabase/supabase-blog-views-bot.sql`** (idempotent):
  `blog_posts.bot_view_count INTEGER DEFAULT 0` + `blog_views.is_bot BOOLEAN
  DEFAULT false` + Index + atomare RPC `increment_blog_view(p_post_id,
  p_is_bot)` (ersetzt das bisherige racy read-modify-write von `view_count`).
- **Defensiv ohne Migration:** RPC fehlt → Fallback auf das alte
  `view_count`-only read-modify-write; `is_bot`-Spalte fehlt →
  `blog_views`-Insert-Retry ohne das Feld. Tracking bricht nie.
- **UI:** Artikelliste (`/admin/blog/artikel`) + Blog-Dashboard (`/admin/blog`)
  zeigen pro Artikel jetzt **„👤 N · 🤖 M"** statt nur „N Views"
  (`bot_view_count` kommt über `select('*')` durch, kein API-Change). Die
  Analytics-„Blog-Aufrufe" (Statistik-Tab) zählen weiter Gesamt (inkl. Bots);
  ein Bot/Mensch-Split dort wäre ein optionaler Folge-Change (`blog_views.is_bot`
  ist die Datenbasis dafür).
- **Wichtig:** `bot_view_count` startet bei Migration bei 0 und wächst
  vorwärts — Bestandszahlen werden NICHT rückwirkend aufgeteilt (welche der
  bisherigen Views Bots waren, ist nicht mehr rekonstruierbar).
- **Go-Live TODO:** Migration `supabase/supabase-blog-views-bot.sql` ausführen.
  Ohne sie läuft alles 1:1 wie zuvor (nur Gesamt-Zählung, UI zeigt 🤖 0).

### Statistik-Audit Welle 2 — Blog-Tab + Test-Isolation (Stand 2026-06-07)
Drei weitere echte Bugs in `/api/admin/analytics` gefixt:
- **Blog-Tab „Artikel gesamt" zeigte 0 trotz vorhandener Beiträge.** Der `blog_posts`-Select listete die Spalte `views` explizit auf. `blog_posts.views` wird von KEINER Stelle geschrieben und existiert ggf. gar nicht — fehlt die Spalte, liefert PostgREST einen Fehler, `data` ist `null` (Fehler wurde ignoriert) → ALLE Artikel-Kennzahlen (gesamt/veröffentlicht/Entwürfe/Top-Artikel) standen auf 0, während „Blog-Aufrufe" (aus `page_views`) korrekt >0 zeigte. Fix: defensiver Doppel-Load — erst mit `views`, bei Fehler ohne `views` neu laden (Views dann als 0 behandelt; angezeigt wird ohnehin `topBlogPages` aus echten `page_views`).
- **„Im Zeitplan" zeigte immer 0.** Der Count filterte `blog_schedule.status IN ('pending','scheduled')` — diese Status existieren NICHT. Der reale „noch nicht generiert"-Status ist `'planned'`. Fix: `.eq('status','planned')`.
- **Test-Buchungen verfälschten Live-Kunden-/Umsatz-Statistik.** Die buchungsbasierten Branches (customers, bookings, products, funnel-bookingCount) filterten `is_test` nicht → im Live-Modus zählten Test-Buchungen mit (CLAUDE.md: Test-Daten dürfen nie in Live-Reports). Fix: `const testMode = await isTestMode()` einmal oben, alle vier Buchungs-Queries `.eq('is_test', testMode)` (Live → nur echte, Test → nur Test). `is_test` ist seit env-toggle-Migration auf `bookings` vorhanden. page_views-basierte Branches bleiben unberührt (kein is_test-Konzept).

### Statistik-Audit + Daten-/Filter-Fixes (Stand 2026-05-15)
Tiefen-Audit der Statistik-Seite (`/admin/analytics` + `/api/admin/analytics`) — sechs echte Daten- und Filter-Bugs gefixt, plus Reliability:

- **Funnel "Buchung gestartet" matchte zu viel:** vorher `path.includes('/buchen')` — matchte auch `/konto/buchungen` (Endkundenkonto-Liste) → zu hohe Anzahl gestarteter Buchungen. Neuer Helper `isBookingWizardPath()` matcht strikt auf `^/kameras/<slug>/buchen`. Plus: "Produkt angesehen" filtert jetzt Wizard-Pfade raus, sonst doppelt gezählt.
- **Funnel-Stufe 5 konnte > 100% anzeigen:** Stufen 1-4 zählen Sessions, Stufe 5 zählt Bookings (Entitäten). Wenn ein Direktkunde ohne Cookie-Zustimmung bucht, gibt es Bookings ohne Sessions → pct > 100%. Cap auf 100% + Tooltip-Hinweis ergänzt.
- **Live-`range=month` UTC-Monatsanfang statt Berlin:** inkonsistent zum Rest. Neue Helper `getBerlinMonthStartISO()` + `getBerlinYearStartISO()` in `lib/timezone.ts`.
- **Customer-Doppelzählung user_id vs email:** vorher `key = user_id ?? customer_email` — gleicher Kunde wurde 2× gezählt, wenn er erst als Gast bucht und später ein Konto anlegt. Jetzt: E-Mail (lowercase, trimmed) ist primärer Key, `user_id` nur Fallback.
- **Live-Tab Filter "Jahr"/"Custom" fielen still auf "Heute" zurück:** Label sagte "Jahr" → Daten waren Heute. UI mappt jetzt 1:1 auf API-`range=year|custom` mit `from`/`to`-Parametern. Bei unvollständigem Custom (kein from/to) wird der Fetch unterdrückt + amber Hinweis-Text.
- **Bookings/Customers/Blog-Tab ignorierten Filter:** Cache-Guards in `fetchBookings`/`fetchTraffic` haben Refetch bei Filter-Änderung verhindert + API-Calls hatten keinen Range-Parameter (hardcoded 30d). Neuer zentraler Range-Helper `lib/analytics-range.ts` mit `parseAnalyticsRange(req)` + `applyRange(query, parsed)` — alle 9 API-Branches (live/today/history/funnel/customers/products/traffic/bookings/blog) nutzen ihn jetzt einheitlich. Cache-Guards entfernt, alle Tabs reloaden bei Filter-Wechsel.
- **Auslastung jetzt Range-aware:** vorher hardcoded `booking.days / 30 * 100`. Bei Jahr/Custom war die Auslastung unsinnig. Jetzt: `booking.days / parsed.days * 100` mit `parsed.days` aus dem Range-Helper.
- **Top-Pages "Heute" hardcoded:** Label sagte "Heute" egal welcher Filter aktiv. Jetzt dynamisch.
- **Alle Tab-Labels "30 Tage" hardcoded:** Traffic-Quellen, Geräte-Verteilung, Browser, Kamera-Performance, Buchungstrichter, Buchungen heute, Umsatz heute → alle nutzen jetzt `getTimeRangeLabel(filters.timeRange)`.
- **Reliability:** alle `fetch()`-Calls in der Page nutzen jetzt einen `safeFetch<T>()`-Helper mit try/catch + HTTP-Status-Check. Vorher zeigte die UI bei API-Fehler ewig "Laden..." ohne Fehler-Anzeige.
- **Top-Pages defensiv:** `isTrackablePagePath()` filtert `/admin` + `/api`-Pfade raus — die werden zwar ohnehin nicht getrackt (PageTracker-Skip), aber als Defense-in-Depth.
- **Dateien:** `lib/timezone.ts` (4 neue Helper), `lib/analytics-range.ts` (neu), `app/api/admin/analytics/route.ts` (komplett refaktoriert), `app/admin/analytics/page.tsx` (Filter-Pipeline + Labels + safeFetch).

### Analytics-Self-Exclude für Admin (Stand 2026-05-07)
Admin-Test-Besuche der Live-Seite verfälschten die Analytics. Toggle in `/admin/einstellungen` (Sektion 10 „Eigene Besuche aus Analytics ausschließen") setzt pro Browser/Gerät zwei Marker, die das Tracking unterdrücken — Schalter halt 1 Jahr.
- **Marker:** localStorage `cam2rent_no_track='1'` + Cookie `cam2rent_no_track=1; max-age=1y; samesite=lax`. Beide werden client-seitig von der Komponente gesetzt/gelöscht.
- **Client-Skip:** `components/PageTracker.tsx` — zusätzlicher Check direkt nach dem Consent-Check. Kein Network-Call, spart sogar Bandbreite.
- **Server-Skip:** `app/api/track/route.ts` — Cookie-Check vor DB-Insert; Response `{ ok: true, skipped: 'admin' }`. Schützt auch wenn localStorage manipuliert wurde oder Tracking via anderem Endpoint läuft.
- **UI:** `components/admin/AnalyticsOptOutSection.tsx` — Toggle-Switch. Pro Browser einmalig zu aktivieren (Hinweis im UI). Bei Cache-/Cookie-Löschung muss erneut aktiviert werden.
- **Was nicht passiert:** Bestehende Datensätze in `page_views` werden NICHT rückwirkend gefiltert — nur neue Besuche ab Aktivierung werden ausgeschlossen.

### Stunden-Balkendiagramm: cookielose Besuche in Grün (Stand 2026-07-03)
Das „Aufrufe heute nach Stunde"-Balkendiagramm (`/admin/analytics`, Tab
„Besucher & Marketing", Range `heute`/`24h`) zeigte nur die Aufrufe MIT
Cookie-Zustimmung (aus `page_views`, § 25 TTDSG consent-gated). Bei niedriger
Consent-Rate war es fast leer, obwohl der cookielose Zähler („Besucher heute
(mit/ohne Cookies)") Traffic auswies. Jetzt ist jeder Balken **gestapelt**:
cyan = „Mit Cookies" (unverändert `page_views` pro Stunde), grün = „Ohne
Cookies" (cookielose Besuche pro Stunde). Legende + Hover-Tooltips pro Segment.
- **Neue Migration `supabase/supabase-site-visits-hourly.sql`** (idempotent):
  Tabelle `site_visits_hourly (day DATE, hour SMALLINT, visits BIGINT,
  PK(day,hour))` + RPC `increment_site_visit_hourly(p_day, p_hour)`. Gleiche
  DSGVO-Logik wie `site_visits` — **KEIN Personenbezug** (keine IP/visitor_id/
  Cookie), reine anonyme Aggregat-Statistik, consent-frei. `site_visits`
  (täglich) bleibt Quelle der Wahrheit für die Startseiten-/StatCard-Zähler;
  die Stunden-Tabelle läuft parallel nur fürs Diagramm.
- **`app/api/visit/route.ts`** (POST, cookieloser Zähler): ruft nach
  `increment_site_visit` zusätzlich `increment_site_visit_hourly` mit der
  Berlin-Stunde. Defensiv bei fehlender Migration (RPC-Fehler wird geschluckt).
- **`app/api/admin/analytics/route.ts`** (`type=today`): baut
  `hourly_cookieless[24]`. „Ohne Cookies" pro Stunde = `max(0,
  site_visits_hourly[Stunde] − konsentierte Sessions[Stunde])` — die
  konsentierten Sessions (distinct `session_id` aus `page_views` pro
  Berlin-Stunde) stecken bereits im cyanen `hourly` und werden abgezogen, damit
  nicht doppelt gezählt wird (`site_visits` zählt JEDEN Besuch inkl. der
  konsentierten). Defensiv → alles 0 bei fehlender Tabelle. `hourly`
  (page_views-Aufrufe) unverändert → CSV-Export/Tooltips unberührt.
- **`app/admin/analytics/page.tsx`:** `HourlyChart` nimmt optional
  `cookieless?: number[]` und rendert den grünen Segment gestapelt (grün oben,
  cyan unten) + Legende. Ohne die Prop (z.B. Blog-Trend-Chart) unverändert.
- **Wichtig:** Stunden-Daten beginnen ab Migration — vergangene cookielose
  Besuche sind nicht rückwirkend importierbar (`site_visits` kennt keine
  Stunde). Der grüne Balken füllt sich also erst ab Migrations-Datum vorwärts.
- **Go-Live TODO:** Migration `supabase/supabase-site-visits-hourly.sql`
  ausführen. Ohne sie läuft alles wie zuvor (nur cyan; `hourly_cookieless` = 0,
  Legende zeigt „Ohne Cookies" leer).

### Tageszeit-Muster + Wochentag-Heatmap (Stand 2026-07-08)
Zusätzlich zum „Aufrufe heute nach Stunde"-Diagramm (nur heute/24h) gibt es im
Live-Tab von `/admin/analytics` eine neue Karte **„Wann sind Besucher da? —
Tageszeit-Muster"**, die über **viele Tage aggregiert** zeigt, zu welcher
Uhrzeit statistisch die meisten Leute auf der Seite sind — plus optional eine
**Wochentag × Uhrzeit-Heatmap** (Mo–So, je 24 Stunden). Reine additive
Anzeige, keine Migration.
- **Datenquelle:** `site_visits_hourly` (cookielos, consent-frei, `day` + `hour`
  + `visits`). Aus `day` wird der Wochentag abgeleitet (Mittag-UTC-Anker,
  Montag-first Mo=0…So=6), aus `hour` die Stunde. Zählt JEDEN Besuch (nicht nur
  konsentierte) → beste statistische Basis; **kein** Merge mit `page_views`
  (das wäre eine Teilmenge → würde doppelt zählen).
- **API `GET /api/admin/analytics?type=patterns&pdays=<7|30|90|365|all>`**
  (neuer Branch): liest `site_visits_hourly` über `fetchAllRowsSafe` (Pagination,
  da >1000 Zeilen bei langen Zeiträumen), liefert `by_hour[24]`,
  `by_weekday[7]`, `by_weekday_hour[7][24]`, `total`, `day_count`, `available`
  (false = Tabelle/Migration fehlt → UI-Hinweis). **Eigener `pdays`-Zeitraum,
  unabhängig vom Haupt-Range-Filter** (ein Muster über viele Tage ist
  aussagekräftiger als „heute"; Default 30 Tage).
- **UI** (`app/admin/analytics/page.tsx`): Perioden-Pills (7/30/90 Tage · 1 Jahr
  · Gesamt), `HourPatternChart` (24 Balken, stärkste Stunde grün + Caption
  „Stärkste Zeit: X–Y Uhr · N Besuche an M Tagen"), Ausklapp-Button
  „Wochentage anzeigen" → `WeekdayHourHeatmap` (7×24 Cyan-Intensitäts-Grid,
  horizontal scrollbar, Hover-Tooltip pro Zelle, Legende weniger→mehr). Lädt
  nur im Live-Tab (`type=patterns`), eigener State `patternDays` +
  `showWeekdayHeatmap`.
- **Wichtig:** hängt an derselben `site_visits_hourly`-Tabelle wie der grüne
  Balken oben — Daten beginnen ab deren Migration, nicht rückwirkend. Ohne
  Migration zeigt die Karte einen Hinweis (`available:false`).

## Blog-System (KI-automatisiert)
Vollautomatisches Blog-System mit Redaktionsplan, KI-Generierung und Cron-Jobs.
Ausführliche Dokumentation: `BLOG_SYSTEM_DOCS.md`

### Blog-Übersicht serverseitig gerendert (SSR + ISR, Stand 2026-07-02)
Die Blog-**Übersicht** `/blog` holte ihre Artikel bisher client-seitig (`app/blog/BlogOverview.tsx`
per `useEffect` → `fetch('/api/blog/posts')`) — im initialen HTML stand nur der Spinner
„Artikel werden geladen...". Crawler/KI-Bots ohne JS sahen die Artikelliste nicht (SEO-Lücke).
Jetzt wird **Seite 1** server-gerendert, sodass Titel + Teaser bereits im HTML stehen.
- **`app/blog/page.tsx`** ist jetzt eine `async` Server-Komponente mit `export const revalidate = 300`
  (ISR — neue veröffentlichte Artikel erscheinen ohne Rebuild, spätestens nach 5 Min). Lädt Seite 1
  der Artikel + Kategorien direkt via `createServiceClient()` (`lib/supabase.ts`, gleiche Query/Filter
  wie `app/api/blog/posts/route.ts`, `status='published'`, limit 9). Defensiv in try/catch (leere
  Arrays bei DB-Problem, analog `app/sitemap.ts`). Reicht `initialPosts`/`initialTotalPages`/
  `initialCategories` als Props durch. `metadata`-Export bleibt.
- **`app/blog/BlogOverview.tsx`** bleibt Client-Komponente (Filter/Pagination/saisonales Hero),
  initialisiert seinen State jetzt aus den Server-Props (`loading` initial `false` → kein Spinner
  im HTML). Ein `useRef`-„didMount"-Guard überspringt den ersten Client-Fetch (Daten kommen schon
  vom Server, kein Doppel-Flash); spätere `page`/`activeCat`-Wechsel laden wie bisher über
  `/api/blog/posts`. Kategorien werden nur nachgeladen, wenn der Server keine mitgeliefert hat.
  `Post`/`Category`-Interfaces sind jetzt exportiert (von `page.tsx` wiederverwendet).
- **Bewusst NICHT geändert:** Die Artikel-Detailseite `app/blog/[slug]/page.tsx` war schon SSR
  (direkte Supabase-Query, `generateMetadata`, JSON-LD, server-seitige View-Zählung) — **kein ISR**
  ergänzt, weil das die `headers()`-basierte `trackBlogView`-Zählung still brechen würde.
  Auto-Generierung/-Publishing (Crons), `/api/blog/posts` (weiter für Client-Pagination) und
  `app/sitemap.ts` unberührt.

### Kernfunktionen
- **Redaktionsplan** (`/admin/blog/zeitplan`): Aufklappbare Karten mit editierbarem Titel, ausführlichem KI-Prompt, Keywords, Ton, Länge, Kategorie
- **KI-Themenplanung:** Generiert Themen mit detaillierten Prompts im Hintergrund (Fenster kann geschlossen werden)
- **Duplikat-Prüfung:** KI bekommt alle bestehenden Artikel + Zeitplan-Themen als Kontext
- **Blog-Dashboard** (`/admin/blog`): KI-Bot-Status, nächste geplante Artikel, Warteschlange
- **Generierung:** Nur aus Redaktionsplan (kein Pool/Serien-Fallback)
- **3-stufiger Faktencheck** nach Generierung (Claude)
- **DALL-E 3 Bildgenerierung** (optional, wenn OpenAI Key vorhanden)

### Cron-Jobs (Hetzner Server)
```
0 * * * *    curl -s -X POST "https://cam2rent.de/api/cron/blog-generate?secret=<CRON_SECRET>"
*/10 * * * * curl -s -X POST "https://cam2rent.de/api/cron/blog-publish?secret=<CRON_SECRET>"
30 18 * * 0  curl -s -X POST -H "x-cron-secret: <CRON_SECRET>" "https://cam2rent.de/api/cron/weekly-report"
```
- **Generate:** Jede Stunde. Bei Intervall "daily" kein Wochentag-Check. Max 5 Artikel/Tag.
- **Publish:** Alle 10 Min. Voll-Modus: automatisch. Semi-Modus: nur wenn "Gesehen"-Haken gesetzt.
  - **Schedule-Eintrag bleibt nach Publish erhalten (Stand 2026-06-07):** `blog-publish` LÖSCHT den zugehörigen `blog_schedule`-Eintrag nicht mehr, sondern setzt ihn auf `status='published'`. Grund: veröffentlichte Beiträge sollen im Redaktionsplan-Kalender (`/admin/blog/zeitplan`) sichtbar bleiben (nur nicht mehr verschiebbar), und der zugehörige **Serienteil darf nicht auf „ungeplant" zurückspringen** (die Serien-Liste erkennt „geplant" am Vorhandensein des Schedule-Eintrags via Topic-Match `Serie + "Teil N"`). Frontend: veröffentlichte Einträge sind im Kalender- und Agenda-Drag nicht mehr ziehbar (`draggable={!isPublished}`), Datumsfelder (Modal + Inline) disabled, zentrale Sperre in `updateDate()` (`isPublishedEntry`). Serienteil zeigt grünes „Veröffentlicht"-Badge statt „Geplant am …". STATUS_MAP/chipColor kannten `published` schon. Altbestand: vor dem Fix bereits gelöschte Einträge bleiben weg (nicht rückwirkend wiederherstellbar).
  - **Touch-Drag im Kalender (Handy/Tablet, Stand 2026-07-29):** Das Beitrag-Verschieben im Redaktionsplan-Kalender lief nur über natives HTML5-DnD (`draggable`/`onDragStart`/`onDrop`) — das feuert auf Touch-Geräten NICHT, am Handy ließ sich also nichts verschieben. Jetzt zusätzlich Touch-Support in `renderCalendar` (`app/admin/blog/zeitplan/page.tsx`): **Beitrag-Chip kurz gedrückt halten (260 ms Long-Press) → aktiviert Drag-Modus** (leichtes `navigator.vibrate(25)`, Chip wird optisch „angehoben": kräftigeres Bg + Outline, andere Chips dimmen). Bewegung > 12 px VOR dem Long-Press bricht ihn ab (= normales Scrollen). Nach Aktivierung folgt ein `useEffect` mit **non-passiven** `document`-Listenern (`touchmove` mit `preventDefault` gegen Seiten-Scroll, `touchend`/`touchcancel` zum Ablegen); der Ziel-Tag wird per `document.elementFromPoint(...).closest('[data-day]')` (neues `data-day={ds}` an jeder `<td>`) ermittelt und via bestehendem `updateDate(id, day)` gespeichert. `justTouchDragged`-Ref verhindert, dass nach dem Drop das Edit-Modal aufgeht (Tap-Guard in `onClick`). Veröffentlichte Einträge (`isPublished`) bleiben unverschiebbar (Touch-Handler no-op). Desktop-DnD unverändert. Kurzer Hinweistext über dem Kalender. Reine Frontend-Ergänzung — keine API-/Schema-Änderung.
  - **Kalender rückwirkend einsehbar (Stand 2026-07-04):** Der Redaktionsplan-Kalender (`/admin/blog/zeitplan`, `renderCalendar`) zeigte fest den aktuellen Monat + 6 Monate voraus (`for m = 0..6`) — vergangene Einträge (z.B. per „Veröffentlichte nachtragen" eingetragene Live-Beiträge) waren nie sichtbar, obwohl `GET /api/admin/blog/schedule` alle Einträge liefert (nach `scheduled_date` sortiert, kein Datumsfilter). Neuer State `pastMonths` (Default 0), Loop läuft jetzt `for m = -pastMonths..6`. Über dem Kalender: Button **„← 3 frühere Monate anzeigen"** (`pastMonths += 3`), **„Alle bisherigen anzeigen"** (springt zu `earliestBack` = Monatsabstand des frühesten Eintrags), **„Zurücksetzen"** (→ 0) + „N Monate rückwirkend"-Anzeige. Reine Frontend-Anzeige — keine API-/Schema-Änderung. Vergangene Einträge behalten das bestehende Verhalten (veröffentlichte nicht verschiebbar via `isPublishedEntry`).
- **Weekly-Report:** Jeden Sonntag 18:30 (Server-Zeit). Holt letzte-7-Tage-Metriken, baut PDF + HTML-Email und schickt an `admin_settings.weekly_report_config.email` (Default: `BUSINESS.emailKontakt`). Ein-/Ausschalter + Empfänger unter `/admin/einstellungen`. Kann deaktiviert werden, ohne den Crontab-Eintrag anfassen zu müssen.
- **Auth:** `verifyCronAuth()` in `lib/cron-auth.ts` — akzeptiert Header (Authorization/x-cron-secret) UND URL-Parameter (?secret=)

### DB-Tabellen
- `blog_posts`, `blog_categories`, `blog_comments`, `blog_schedule` (mit `prompt` TEXT Spalte), `blog_auto_topics`, `blog_series`, `blog_series_parts` (mit `prompt` TEXT Spalte)

## Kunden-Features
- **Kamera-Vergleich:** `/vergleich?ids=1,2,3` — CompareProvider Context, CompareBar (sticky unten), max 3 Produkte
- **Kamera-Finder:** `/kamera-finder` — 5-Fragen-Assistent mit Score-basiertem Produkt-Matching
- **Set-Konfigurator:** `/set-konfigurator` — 3-Step Builder (Kamera→Zubehör→Zusammenfassung), Set-Rabatt 10%/15%
- **Dark/Light Mode:** ThemeProvider mit localStorage Persistenz, Tailwind `darkMode: 'class'`, Toggle in Navbar

### Google Bewertungen (Places API New)
- **API-Route:** `GET /api/google-reviews` — holt Bewertungen von Google Places API (New), 6h In-Memory-Cache
- **Env-Variablen:** `GOOGLE_PLACES_API_KEY` + `GOOGLE_PLACE_ID` (Place ID: `ChIJ4eUe5O9FqEcRllyeThCwEBE`)
- **Komponente:** `components/home/GoogleReviews.tsx` — zeigt echte Google-Bewertungen auf der Startseite
- **Features:** Profilbilder, relative Zeitangaben, Rating-Badge mit Link, CTA "Bewertung auf Google schreiben"
- **Fallback:** Wenn API nicht erreichbar oder nicht konfiguriert → Sektion wird ausgeblendet
- **Umfrage-Seite:** `/umfrage/[bookingId]` — bei Rating ≥ 4 wird Google Review CTA gezeigt
- **„Bewertung schreiben"-Link vereinheitlicht (Stand 2026-08-15):** Die drei
  hartcodierten Fallback-Links (Umfrage-Seite, Startseiten-Komponente,
  API-Default) nutzten teils leicht abweichende Place-IDs
  (`...ThCwEBE` vs. `...TvywEBE`, vermutlich ein Tippfehler) und waren nicht
  konsistent verlässlich. Alle drei zeigen jetzt auf den vom Owner bestätigten
  funktionierenden Kurzlink `https://g.page/r/CZZcnk78sBAREAE/review`
  (`app/umfrage/[bookingId]/page.tsx`, `components/home/GoogleReviews.tsx` →
  `FALLBACK_WRITE_REVIEW_URL`, `app/api/google-reviews/route.ts` →
  `defaultWriteReviewUrl()`). Der Admin-Override `admin_settings.google_review_url`
  (editierbar über `components/admin/ManualGoogleReviewsAdmin.tsx`) hat weiterhin
  Vorrang und wirkt ohne Deploy — nur für die Startseite, nicht für die
  Umfrage-Seite (dort ist der Link fest im Code). `REVIEWS_VIEW_URL` (Rating-
  Badge-Link „alle Bewertungen ansehen") ist unverändert weiter Place-ID-basiert
  (anderer Zweck als „Bewertung schreiben").

## Legal-Content-Management-System
Versionierte Verwaltung aller Rechtstexte (AGB, Datenschutz, Impressum, Widerruf, Haftungsbedingungen) über den Admin-Bereich. Jede Änderung erzeugt eine neue, unveränderliche Version.

### DB-Tabellen
- **`legal_documents`**: Metadaten pro Dokumenttyp (id, slug, title, current_version_id)
  - Slugs: `agb`, `widerruf`, `haftungsausschluss`, `datenschutz`, `impressum`
- **`legal_document_versions`**: Versionshistorie (id, document_id, version_number, content, content_format, change_note, published_at, is_current)
  - RLS: Lesen für alle, UPDATE/DELETE auf alte Versionen verboten
- **`publish_legal_version()`**: Postgres-Funktion für atomare Versionierung (alte Version deaktivieren → neue einfügen → current_version_id aktualisieren)
- **Migration:** `supabase/legal-documents.sql`

### Admin-UI (`/admin/legal`)
- **Übersichtsseite:** Liste aller Dokumenttypen mit Status, Datum, PDF-Download-Button
- **Bearbeitungsseite** (`/admin/legal/[slug]`): Markdown-Editor mit Live-Vorschau, Änderungsnotiz, Veröffentlichen-Button
- **Versionshistorie:** Sidebar mit allen Versionen — Anzeigen (Modal), PDF pro Version, Wiederherstellen (erzeugt neue Version)
- **Vertragsparagraphen-Editor** (`/admin/legal/vertragsparagraphen` bzw. `/admin/einstellungen?tab=vertrag`): Paragraphen aufklappbar + editierbar, farbcodiert nach Rechtsquelle (AGB/Haftung/Widerruf/Datenschutz), gespeichert in `admin_settings.contract_paragraphs`
  - **Hinzufügen / Löschen / Umsortieren / Kategorie (Stand 2026-07-26):** „+ Paragraph hinzufügen" hängt einen neuen § **am Ende** an (öffnet direkt im Edit-Modus), pro Paragraph im Edit-Panel ein **Kategorie-`<select>`** (AGB/Haftung/Widerruf/Datenschutz), **▲/▼ Umsortieren** und **Löschen** (mit Confirm). Datenmodell erweitert: `{ title, text, category? }` — die Kategorie liegt jetzt **pro Paragraph** im Objekt (Helper `resolveCategory` = `p.category ?? PARAGRAPH_SOURCES[index] ?? 'AGB'`, backward-compatible: Default-19 ohne `category` nutzen weiter die index-basierte `PARAGRAPH_SOURCES`-Map → Badges wandern beim Hinzufügen/Umsortieren nicht mehr). Header-Zähler dynamisch. **Bewusst kein Auto-Renumber** — die §-Nummer steht im `title` und wird vom Admin vergeben (im PDF-Template stehen feste Verweise wie „§ 7"/„§ 9"/„§ 2"). `POST /api/admin/legal/contract-paragraphs` nimmt `category` an + sanitisiert jede Position (title trim/Cap 200, text Cap 8000, category-Allowlist, Einträge ohne title+text verworfen, ≤ 60 Positionen). PDF (`lib/contracts/contract-template.tsx`) rendert unverändert `title`+`text` — `category` ist reines Admin-UI-Feld (kein PDF-Einfluss). GET/DELETE unverändert.
- **KI-Prüfung Button:** Exportiert alle Rechtstexte + Vertragsparagraphen + letzten Vertrag + Business-Config als kopierbaren Prompt für Claude-Prüfung (`/api/admin/legal/export-prompt`)
- **Muster-Vertrag-PDF:** Button „Muster-Vertrag als PDF öffnen" generiert einen Beispiel-Mietvertrag mit Dummy-Daten (Max Mustermann, GoPro Hero13 Black, 7 Tage). Nutzt dieselbe Pipeline wie echte Buchungen (`generateContractPDF`) inkl. der aktuell gespeicherten Vertragsparagraphen aus `admin_settings`. API: `GET /api/admin/legal/sample-contract`.
- **Erinnerung bei Rechtstext-Änderung:** Beim Veröffentlichen einer Rechtsseite wird automatisch eine Admin-Notification erstellt mit Hinweis welche Vertragsparagraphen zu prüfen sind
- **Sidebar-Navigation:** Eigene Sektion "Rechtliches" in Admin-Sidebar

### API-Routen
- `GET /api/admin/legal` — Dokumentliste oder Einzeldokument mit Versionen
- `POST /api/admin/legal/publish` — Neue Version veröffentlichen + PDF archivieren + Erinnerung erstellen
- `GET /api/admin/legal/pdf?slug=agb&version=3` — On-demand PDF-Download (beliebige Version)
- `GET /api/admin/legal/contract-paragraphs` — Vertragsparagraphen laden (DB oder Fallback)
- `POST /api/admin/legal/contract-paragraphs` — Vertragsparagraphen speichern
- `DELETE /api/admin/legal/contract-paragraphs` — Auf Standard zurücksetzen
- `GET /api/admin/legal/export-prompt` — Alle Rechtstexte + Vertrag als Prüf-Prompt
- `GET /api/admin/legal/sample-contract` — Muster-Mietvertrag als PDF mit Dummy-Daten
- `GET /api/legal?slug=agb` — Öffentliche API für Shop-Seiten (5 Min Cache)

### Buchungsbestätigungs-E-Mail — Automatische Anhänge
Jede Buchungsbestätigung enthält automatisch als PDF-Anhang:
- Rechnung (generiert on-the-fly)
- Mietvertrag (wenn unterschrieben, aus Supabase Storage — nur Original mit Unterschrift)
- AGB (aktuelle Version aus legal_documents)
- Widerrufsbelehrung (aktuelle Version)
- Haftungsbedingungen (aktuelle Version)
- Datenschutzerklärung (aktuelle Version)

### E-Mail-Versand aus Buchungsdetails (manuell)
- Button "E-Mail senden" in Dokumente-Section (`/admin/buchungen/[id]`)
- Modal: Empfänger änderbar, 7 Checkboxen (Rechnung, Vertrag, AGB, Widerruf, Haftung, Datenschutz, Impressum), "Alle auswählen"
- API: `POST /api/admin/booking/[id]/send-email`
- Vertrag wird nur aus Storage geladen (Original mit Unterschrift, keine Neugenerierung)

### Legal-PDF-Generierung
- **`lib/legal-pdf.tsx`**: @react-pdf/renderer Template mit `marked` (Markdown→Tokens→PDF)
  - Gleicher Stil wie Vertrags-PDFs (Navy Header, Cyan Akzente, Footer mit Seitenzahlen)
  - Unterstützt: Headings, Listen, Tabellen, Blockquotes, Code, Links, Bold/Italic
- **Automatische Archivierung:** Beim Publish wird PDF im Hintergrund generiert und in Supabase Storage hochgeladen (`legal-documents/{slug}/v{version}.pdf`)
- **Kein Puppeteer** — nutzt bestehende @react-pdf/renderer Infrastruktur

### Shop-Seiten (Frontend)
- Routen: `/agb`, `/datenschutz`, `/impressum`, `/widerruf`, `/haftungsbedingungen`
- **`components/LegalPage.tsx`**: Server Component, fetcht DB-Inhalt via `getLegalContent()`, Fallback auf hardcoded JSX
- **`components/LegalPageContent.tsx`**: Markdown-Rendering mit cam2rent-Styling (font-heading, font-body, text-brand-steel, Dark-Mode)
- **`lib/get-legal-content.ts`**: Cached DB-Fetch mit `unstable_cache` + `revalidateTag('legal:{slug}')`
- **ISR:** Cache wird beim Publish über `revalidateTag` invalidiert → neue Version sofort sichtbar ohne Redeploy
- **Fallback:** Bestehende hardcoded JSX-Seiten greifen wenn DB nicht erreichbar

### Gutschein-Bedingungen nicht mehr in E-Mails (Stand 2026-11-29)
In allen Kunden-Mails mit Gutschein (Bewertungs-Bitte, Bewertungs-Gutschein,
Abschluss-Mail, UGC-Freigabe/-Feature) stehen Gültigkeit und Mindestbestellwert
nicht mehr im Text — nur noch Code + Rabatt. Die Bedingungen selbst gelten
unverändert weiter (Coupon-Felder `valid_until`/`min_order_value`) und werden
beim Einlösen geprüft.

### Feedback → Gutschein-System (Smart-Filter Google-Reviews, Stand 2026-05-25)
Nach abgeschlossener Buchung (3 Tage nach `rental_to`, Status `completed`) bekommt
der Kunde die `review_request`-Mail (Cron `/api/cron/reminder-emails`). Ziel:
**positive Kunden auf Google leiten, unzufriedene intern abfangen** — klassischer
Reputations-Smart-Filter.

- **Mail-Pitch:** Headline „Danke für dein Vertrauen!" + amber Box „Als
  Dankeschön: 10 % Rabatt-Gutschein" + Primary-CTA „Bei Google bewerten &
  Gutschein sichern". Kein Sterne-Picker direkt in der Mail — Klick auf den
  CTA führt auf `/umfrage/[bookingId]?t=<HMAC-Token>`.
- **Landing-Page Default-Modus `'choice'`** (Smart-Filter):
  - Grosser CTA „Jetzt bei Google bewerten" → `window.open(GOOGLE_REVIEW_URL)`
    in neuem Tab + parallel `POST /api/survey` mit `action: 'google_click'`
  - Erfolgs-Screen zeigt **Coupon-Code direkt an** (`select-all`-Class für
    Copy-Paste) + Hinweis, dass die Mail mit dem Code ebenfalls raus ist
  - Backup-Link „Lieber direktes Feedback geben?" → `mode='rating'` → bisherige
    Sterne-Umfrage. Bei ≥ 4 Sternen Reward-Screen + Coupon, bei ≤ 3 nur
    interne Review (kein Coupon, kein Push auf Google).
- **Endpoint `/api/survey`** hat jetzt zwei Action-Pfade über denselben
  HMAC-Token (Sweep 7 Vuln 25 unverändert):
  - `action: 'google_click'` — nur `ensureRewardCoupon()`, **kein**
    Review-Eintrag (Google ist die eigentliche Bewertung)
  - `action: 'rating'` — Review-Insert + Coupon bei ≥ 4 Sternen
  - Action-Default: ist `rating` im Body → 'rating', sonst 'google_click'
- **`ensureRewardCoupon(bookingId, targetEmail, customerName)`** — neuer
  Helper im selben File, kapselt die idempotente Coupon-Erzeugung +
  Mail-Versand. Beide Pfade rufen ihn auf. Idempotenz über
  `coupons.description ILIKE '%Bewertung%<bookingId>%'` (1 Coupon pro
  Buchung, egal über welchen Pfad).
- **Coupon-Format unverändert:** `DANKE-<BookingID-Suffix>-<Random>`, 10 %,
  90 Tage, 50 € MBW, personalisiert auf die Buchungs-E-Mail
  (`target_user_email`, `once_per_customer`, `max_uses=1`).
- **Sicherheits-Hinweis:** der Google-Klick triggert den Coupon ohne dass
  wir die tatsächliche Google-Bewertung verifizieren können (kein Callback
  von Google). Bewusster Trade-Off — ein Kunde könnte den CTA klicken ohne
  zu bewerten. Mitigation: die Mail-Adresse ist auf die Buchung gepinnt
  (kein fremder Code-Claim), HMAC-Token ist 90 Tage gültig + idempotent
  pro Buchung.
- **Admin-Sichtbarkeit:** Coupons unter `/admin/gutscheine`, interne
  Sterne-Reviews (Backup-Pfad) unter `/admin/bewertungen`.

### Mietvertrag Testmodus
- Wird seit Env-Toggle (siehe unten) dynamisch aus `admin_settings.environment_mode` geladen. Im Test-Modus erscheint das diagonale Wasserzeichen "MUSTER / TESTVERTRAG – NICHT GÜLTIG" auf jeder Seite, im Live-Modus nicht. Kein manueller Code-Wechsel mehr noetig — Admin schaltet einfach unter `/admin/einstellungen` um.
- Muster-Vertrag unter `/admin/legal/sample-contract` nutzt `forceTestMode: true`, hat das Wasserzeichen also immer.

### Test-/Live-Modus Umschaltung (Stand 2026-04-20)
Zentraler Switch im Admin (`/admin/einstellungen` → "Test-/Live-Modus") kippt die komplette Umgebung: Stripe-Keys, Stripe-Webhook-Secret, Resend-Absender, Sendcloud-Keys, Site-URL, Vertrags-Wasserzeichen, Auto-Publish (Blog + Social), Rechnungs-/Gutschrift-/Buchungsnummer-Praefix (`TEST-`), is_test-Flag auf allen relevanten Datensaetzen und Buchhaltungs-Filter.

- **DB-Setting:** `admin_settings.environment_mode` = `{ "mode": "test" | "live" }` (Default: `test`)
- **Lib:** `lib/env-mode.ts` — `getEnvMode()`, `isTestMode()`, `getStripeSecretKey()`, `getStripePublishableKey()`, `getStripeWebhookSecret()`, `getSendcloudKeys()`, `getSiteUrl()`, `getResendFromEmail()`, `getTestModeEmailRedirect()`, `getNumberPrefix()`, `setEnvMode()`, `invalidateEnvModeCache()`. 30s In-Memory-Cache, Fallback bei Fehler: `'test'` (safe default).
- **Stripe-Factory:** `lib/stripe.ts` → `getStripe()` liefert eine `Stripe`-Instanz mit dem aktuellen Key. Alle 13 API-Routen migriert. `lib/stripe-client.ts` → `getStripePromise()` fuer Client-Seiten (Checkout) — laedt Publishable-Key async ueber `/api/env-mode`.
- **Admin-API:** `GET /api/admin/env-mode` + `POST /api/admin/env-mode` (Passwort-Pflicht, Audit-Log). Oeffentlich: `GET /api/env-mode` fuer Client (Banner, Stripe-Publishable).
- **Env-Var-Konvention:** `<NAME>_LIVE` / `<NAME>_TEST` (z.B. `STRIPE_SECRET_KEY_LIVE`); Fallback auf das bisherige `<NAME>` ohne Suffix (Backwards-Compat).
- **UI:** `components/admin/EnvModeSection.tsx` (Switch mit Passwort-Modal), `components/admin/EnvModeBadge.tsx` (Badge oben in Admin-Sidebar + Mobile-Header, amber = TEST, rosa = LIVE, Polling 60s).

#### Daten-Kontamination verhindert (GoBD-konform)
- **Migration `supabase-env-toggle.sql`:** Spalte `is_test BOOLEAN NOT NULL DEFAULT FALSE` auf `bookings`, `invoices`, `credit_notes`, `expenses`, `email_log`, `admin_audit_log`, `stripe_transactions` + Partial-Indizes.
- **Buchungsnummer:** Im Test-Modus `TEST-C2R-YYKW-NNN` Praefix; Counter separat fuer Test vs. Live (eq-Filter auf `is_test`), damit Live-Sequenz stabil bleibt.
- **Gutschrift-Nummer:** Im Test-Modus `TEST-GS-YYYY-NNNNNN`, separater Counter.
- **Stripe-Reconciliation:** `stripe_transactions.is_test` bei Sync-Import gesetzt.
- **Expenses:** `is_test` wird bei Insert gesetzt (Stripe-Gebuehren-Import, manuelle Buchung, Admin-Ausgabe).
- **Buchhaltungs-Queries:** Dashboard, Reports (EÜR, USt-VA, Revenue), DATEV-Export, Open-Items, Invoices-Liste, Dunning-Check, Credit-Notes, Expenses, Weekly-Report filtern alle per Default `.eq('is_test', false)`. Test-Daten erscheinen nicht in Berichten.
- **Email-Log:** `is_test` wird bei jedem `sendAndLog`-Call gesetzt.
- **Auto-Post:** `lib/meta/auto-post.ts` + `/api/cron/social-publish` + `/api/cron/social-generate` + `/api/cron/blog-publish` + `/api/cron/blog-generate` springen im Test-Modus frueh raus (keine Meta-API-Calls, keine OpenAI-Kosten).
- **Optional: TEST_MODE_REDIRECT_EMAIL:** Env-Var; wenn gesetzt, werden im Test-Modus alle Kundenmails stattdessen an diese Adresse umgeleitet (Subject mit "[TEST → urspruenglich: ...]" Prefix).

### Analytics
- **Blog-Tab** in Analytics: Artikel gesamt/veröffentlicht/Entwürfe, Blog-Aufrufe, Top-Artikel, Kommentare, Zeitplan-Zähler
- **Stündliche Balken** zeigen Anzahl über jedem Balken
- **Kritische Bugs gefixt:** price_total statt total_price, rental_from/to statt rental_start/end, Slug→ID Mapping, abandoned_carts Try-Catch, Funnel-Basis korrigiert

### Buchhaltung
- **Ausgaben** als eigener Haupttab (statt Sub-Tab unter Reports)
- 9 Tabs: Dashboard, Rechnungen, Offene Posten, Gutschriften, Stripe-Abgleich, Reports, Ausgaben, DATEV-Export, Einstellungen

### Admin-Login
- Komplett im Dark-Mode (passend zum restlichen Admin-Bereich)
- cam2rent Logo mit farbiger "2", Cyan-Anmelde-Button

### Beta-Feedback Admin
- Antworten schön formatiert (Sterne, NPS-Badge, Choice-Pills, Texte) statt Raw-JSON
- Löschen-Button pro Feedback mit Bestätigung

### Test-Email Endpoint
- `GET /api/admin/test-email?to=email@example.de` — sendet Test-Email und gibt bei Fehler konkrete Hinweise (Sandbox? Domain? API-Key?)

### E-Mail-Vorlagen-Übersicht + Bearbeitung (`/admin/emails/vorlagen`, Stand 2026-04-28)
Katalog aller automatisch versendeten E-Mails mit Inline-Vorschau und optionaler Anpassung von Betreff + Einleitungstext pro Vorlage.
- **Katalog:** `lib/email-previews.ts` — `EMAIL_TEMPLATE_CATALOG` listet alle Templates mit id, Name, Trigger-Beschreibung („wann wird die Mail verschickt"), Empfänger (Kunde/Admin) und Render-Funktion
- **Vollständigkeits-Audit (Stand 2026-07-13):** Der Katalog deckt jetzt **alle 45 automatisch versendeten E-Mail-Typen** ab (jeder `emailType`, der irgendwo im Code über `sendAndLog`/`resend` rausgeht) — einzige bewusste Ausnahme ist `test` (Diagnose-Mail aus `/api/admin/test-email`, keine feste Vorlage) und `inbound_received` (eingehende Kundenmail, kein Versand). Ergänzt wurden u.a. `contract_resign_request`, `contract_sign_reminder`, `contract_auto_cancel`, `credit_note`, `kauf_rechnung`, `verification_reminder_manual`, `inbound_reply`, `return_reminder_2d`, `overdue_1d`, `overdue_3d`, `appointment_reminder`, `weekly_report`. Für Mails ohne eigene `sendAndLog`-Builder-Funktion (Rückgabe-/Überfälligkeits-Mails aus `lib/reminder-emails.ts` senden direkt über Resend; Verkaufsrechnung + Auto-Storno + Wochenbericht bauen HTML inline) liegen 1:1-Spiegel-Renderer (`previewReturnReminder2d`, `previewOverdue1d/3d`, `previewSaleInvoice`, `previewContractAutoCancel`, `previewWeeklyReport`) im Katalog — bei Änderung der Original-HTML dort nachziehen. **Neue E-Mail-Typen künftig immer hier ergänzen**, damit die Übersicht vollständig bleibt.
- **Preview-Mechanismus:** `renderEmailPreview(sendFn, data)` in `lib/email.ts` nutzt `AsyncLocalStorage`, um `sendAndLog` im Capture-Modus auszuführen — kein tatsächlicher Versand, kein Log-Eintrag. Minimal-invasiv: keine Refaktorierung der 17 send-Funktionen nötig.
- **Overrides (Stufe 2):** Pro Template (keyed by emailType) lassen sich `subject` und `introHtml` in `admin_settings.email_template_overrides` hinterlegen. Greift überall — echte Sends, manueller Versand aus Buchungsdetails, Vorschau im Admin.
  - **Lib:** `lib/email-template-overrides.ts` — `getEmailTemplateOverride(id)`, `applyEmailOverride(rendered, override)`, `setEmailTemplateOverride(id, override|null)`, 30 s In-Memory-Cache mit `invalidateEmailTemplateOverridesCache()`. Eigener Allowlist-Sanitizer (`<b>`, `<i>`, `<em>`, `<strong>`, `<p>`, `<br>`, `<a>`, `<ul>`, `<ol>`, `<li>`, `<h2>`, `<h3>`, `<span>`, `<div>`, `<u>`, `<s>`, `<small>`, `<code>`); entfernt `<script>`, `<iframe>`, `<style>`, Event-Handler-Attribute, `style`-Attribute und `javascript:`-Links. Subject-Cap auf 250 Zeichen.
  - **Wiring:** `sendAndLog()` in `lib/email.ts` ruft den Override-Lookup vor Capture/Versand auf — Capture-Pfad (`renderEmailPreview`) bekommt damit automatisch die Override-Variante, das DB-`email_log` protokolliert den tatsächlich versendeten Subject. Die 5 Build-Pfad-Templates (booking_confirmation, booking_admin, cancellation_customer, cancellation_admin, shipping_confirmation) wenden Overrides explizit über `withOverride()` in `email-previews.ts` an, damit auch deren Vorschau die Anpassungen zeigt.
  - **HTML-Injection:** Einleitungs-Block wird nach der ersten `</h1>` eingefügt; falls keine vorhanden, am Anfang des weißen Body-Containers. Block hat ein `data-cam2rent-intro="1"`-Attribut zur Erkennung.
- **APIs:** `GET /api/admin/email-templates` (Liste), `GET /api/admin/email-templates/preview?id=X&format=html|json` (Render mit Dummy-Daten), `GET /api/admin/email-templates/overrides` (Map aller aktiven Overrides), `PUT /api/admin/email-templates/overrides` (Body `{ id, subject?, introHtml? }`), `DELETE /api/admin/email-templates/overrides?id=...` (Standard wiederherstellen).
- **UI:** Karten-Liste mit Inline-Vorschau im Modal (iframe) + Button „Neuer Tab" für Fullscreen-Preview. Bearbeiten-Button öffnet Edit-Modal mit Betreff-Input + Einleitungstext-Textarea + Live-Vorschau (iframe gegen Preview-API, manuell aktualisierbar) + „Auf Standard zurücksetzen"-Button. Karten mit aktiver Anpassung bekommen amber-Border + „✏ angepasst"-Badge, im Header zeigt sich die Gesamtzahl angepasster Vorlagen.
- **Audit-Log:** `email_template.update` + `email_template.reset` in `ACTION_LABELS`, Entity `email_template` in `ENTITY_LABELS`.

### Tages- und Wochenbericht standardmäßig AUS (Stand 2026-12-22)
Beide automatischen Berichte gehen nur noch raus, wenn sie ausdrücklich
eingeschaltet sind: Tagesbericht (`/api/cron/daily-report`, 20 Uhr) über
`admin_settings.daily_report_config = { enabled }`, Wochenbericht über
`weekly_report_config.enabled`. Fehlt der Wert oder ist er nicht `true`, wird
nichts verschickt. Beide Schalter stehen in der Karte „Automatische Berichte"
unter `/admin/einstellungen`. Crontab-Einträge können bleiben. Der Button
„Test-Bericht jetzt senden" funktioniert unabhängig vom Schalter.

### Wochenbericht (Stand 2026-04-20)
Automatische E-Mail mit **PDF-Anhang** jeden Sonntag 18:30 Uhr Server-Zeit. Sammelt Kennzahlen der letzten 7 Tage + Vergleich zur Vorwoche.

- **Datensammlung:** `lib/weekly-report.ts` → `collectWeeklyReportData()`. 14 parallele Supabase-Queries, typisiert als `WeeklyReportData`. Metriken:
  - **Finanzen:** Umsatz vs. Vorwoche, bezahlte + offene Rechnungen, überfälliger Betrag
  - **Buchungen:** neue vs. Vorwoche, Stornierungen, Top-5-Produkte, nächste 7 Tage Versand/Rückgabe
  - **Kunden:** Neuregistrierungen, offene Verifizierungen, neue Waitlist-Einträge
  - **Operativ:** neue Schäden, Kameras in Wartung
  - **Content:** veröffentlichte Blog-Artikel + Social-Posts
  - **Warnungen:** abgelaufene/bald ablaufende Social-Tokens (< 14 Tage)
- **PDF:** `lib/weekly-report-pdf.tsx` — @react-pdf/renderer mit KPI-Karten, Produkt-/Versand-/Rückgabe-Tabellen, Warn-Box. Dateiname: `cam2rent-wochenbericht-KW{week}-{year}.pdf`.
- **E-Mail:** `sendWeeklyReport(toEmail?)` in `lib/email.ts` — HTML-Zusammenfassung inline mit Trend-Anzeige (grün/rot) + PDF als Attachment. Loggt in `email_log` (emailType: `weekly_report`).
- **Cron:** `GET/POST /api/cron/weekly-report` (verifyCronAuth). Respektiert `admin_settings.weekly_report_config.enabled` — kann per UI deaktiviert werden ohne den Crontab-Eintrag anzufassen.
- **Test:** `POST /api/admin/weekly-report/test` → Sofort-Versand an konfigurierten Empfänger oder Body-Email.
- **Admin-UI:** `components/admin/WeeklyReportSection.tsx` in `/admin/einstellungen`. Toggle (an/aus), Empfänger-Mail, „Test-Bericht jetzt senden"-Button.
- **Setting-Key:** `admin_settings.weekly_report_config = { enabled: boolean, email: string }`. Default: aktiv, Empfänger = `BUSINESS.emailKontakt`.

### Security-/Stabilitäts-Fixes (2026-04-17)
- **Shop-Updater Eingabe-Bug:** `loadSections` normalisiert jetzt alle 4 Sections (hero, news_banner, usps, reviews_config) beim Laden. Vorher: `updateSectionLocal` nutzte `prev.map`, wenn die DB-Row fehlte oder `content` leer war, verpufften Tastatureingaben. Jetzt garantiert die Load-Normalisierung die Existenz im State + Merge mit Feld-Defaults.
- **IDOR Fix `/api/invoice/[bookingId]`:** Auth-Check wie in `/api/rental-contract`. Nur eingeloggter Besitzer der Buchung (oder Admin via `checkAdminAuth`) darf die Rechnung laden. Vorher war die URL ein DSGVO-Leak (Name, Adresse, Zahlungsdaten).
- **Race Condition Unit-Zuweisung:** `assignUnitToBooking` nutzt jetzt die Postgres-Funktion `assign_free_unit` mit `pg_advisory_xact_lock` (serialisiert parallele Zuweisungen pro Produkt). Fallback auf die alte Logik, falls die Migration noch nicht ausgeführt wurde.
- **Stripe-Webhook Idempotenz:** `.like()` → `.eq()` — `payment_intent_id` wird exakt gespeichert, Wildcard war unnötig.

### Sicherheitsaudit 2026-08-27 — Stufe 1 (Datenbankebene)
Vollständiges Audit für den Nachweis nach Art. 32 DSGVO + Ziffer 7.13 der
Betriebshaftpflicht. Bericht: **`SECURITY-AUDIT.md`** (Repo-Root, bewusst NICHT
committet — enthält Angriffsszenarien zu noch offenen Befunden; liegt lokal beim
Owner). 40 Befunde: 5 kritisch, 10 hoch, 15 mittel, 10 niedrig.

**Kernbefund:** Die Anwendungsebene ist solide (lückenlose Ownership-Prüfungen,
Secrets sauber getrennt, Webhooks signaturgeprüft). Die **Datenbankebene** nicht.
Weil der Supabase-`anon`-Key konstruktionsbedingt im Browser-Bundle liegt und im
Repo **kein globales `REVOKE`** existiert, ist Row Level Security dort nicht
*zusätzlicher* Schutz, sondern der **einzige** — und 15 Tabellen hatten keine,
22 Policies waren wirkungslos.

**Warum Policies „wirkungslos" waren:** `FOR ALL USING (true)` **ohne
`TO`-Klausel** gilt in PostgreSQL für die Rolle PUBLIC, also auch für `anon`.
Der Kommentar in den Migrationen sagt durchweg „service role", faktisch war es
das Gegenteil. `ENABLE ROW LEVEL SECURITY` + `USING (true)` für PUBLIC ist
funktional identisch mit **gar keiner RLS**.

**Sechs Migrationen (Stufe 1), alle idempotent, in dieser Reihenfolge:**
| Datei | Behebt | Wirkung |
|---|---|---|
| `supabase-sec-01-function-grants.sql` | K-2, K-3, H-3, H-5 | 13 `SECURITY DEFINER`-Funktionen: `search_path` gesetzt, EXECUTE nur noch `service_role` |
| `supabase-sec-02-rls-nachtrag.sql` | K-1 | RLS + Service-Role-Policy für 15 Tabellen (`invoices`, `beta_feedback`, `blog_*`, `suppliers`, `purchases`, …) |
| `supabase-sec-02b-anon-revoke.sql` | K-1 (strukturell) | `REVOKE ALL … FROM anon` + Default-Privileges → eine künftig vergessene RLS-Aktivierung ist kein Datenleck mehr |
| `supabase-sec-03-policy-to-service-role.sql` | K-4, H-2 | Die 22 wirkungslosen `FOR ALL`-Policies dynamisch auf `service_role` eingeschränkt |
| `supabase-sec-04-damage-photos-backfill.sql` | K-5 | Legacy-Public-URLs in `damage_reports.photos` + `customer_visible_paths` → Storage-Pfade |
| `supabase-sec-05-damage-photos-private.sql` | K-5, N-10 | Bucket `damage-photos` (+ `signatures`) privat, öffentliche Lese-Policy entfernt |

**Warum das nichts bricht (vorab verifiziert, nicht angenommen):**
- Alle 17 `.rpc()`-Aufrufstellen nutzen `createServiceClient()` — kein einziger
  Aufruf aus einem Browser- oder Cookie-Auth-Client. Deshalb genügt bei den
  Funktionen ein reines Service-Role-GRANT; eine `auth.uid()`-Ownership-Prüfung
  in `assign_free_unit` ist **nicht nötig**.
- Alle 15 RLS-losen Tabellen werden ausschließlich über Service-Role angefasst
  (Blog ist SSR/ISR, `invoices` wird von keinem Kundenpfad gelesen,
  `admin_notifications` läuft über eine API-Route). Keine öffentliche
  SELECT-Policy nötig.
- **Öffentliche `FOR SELECT`-Policies auf Katalogdaten bleiben** (`accessories`,
  `product_units`, `sets`, `admin_config`, `legal_documents`,
  `product_blocked_dates`) — sonst bricht der Shop. sec-03 filtert deshalb hart
  auf `cmd='ALL' AND qual='true'`.

> ⚠️ **Regressionsfalle (mitgefixt):** Sechs Migrationsdateien enthielten
> `GRANT EXECUTE … TO authenticated, service_role` in `CREATE OR REPLACE`-Blöcken
> und hätten den Fix bei erneuter Ausführung aufgehoben — darunter
> `supabase/supabase-accessory-assign-exclude-postponed.sql`, das als **offenes
> Go-Live-TODO** noch aussteht. Alle sechs stehen jetzt auf `TO service_role`.
> **Bei künftigen RPC-Migrationen niemals `authenticated` granten.**

**Code-Anteil (Paket 3, ein Deploy):**
- **Zwei vorbestehende Bugs mitgefixt:** `app/api/admin/damage-photo-url` erlaubte
  per Regex genau **einen** Slash — Zubehör-Schadensfotos liegen aber unter
  `<bookingId>/<accessoryUnitId>/<datei>` (`accessory-damage/route.ts:186`) und
  liefen deshalb **schon immer** in ein `400`; ebenso fehlte `heif` in der
  Endungsliste, obwohl der Upload sie erzeugt. Gleiches Slash-Problem in
  `damage-attachment-url` (bedient beide Buckets). Beide Regexe akzeptieren jetzt
  2 **oder** 3 Segmente, Traversal bleibt ausgeschlossen.
- **Neu `lib/damage-photo-path.ts`** (`toDamagePhotoPath` / `damagePhotoSrc`):
  normalisiert jeden `photos`-Eintrag zum Storage-Pfad — Alt-URL wie neuer Pfad.
  Das Admin-UI (`/admin/schaeden`, `/admin/buchungen/[id]`) rendert dadurch **nie
  mehr die öffentliche URL direkt**, sondern immer die signierte Route (5 Min).
  Bewusst so gebaut statt „Legacy-Zweig ersatzlos streichen": damit ist der
  Deploy **reihenfolge-unabhängig** vom Backfill (kein Zeitfenster mit kaputten
  Vorschaubildern). Nur sec-05 muss zuletzt laufen.
- `customer_visible_paths` (JSONB) und `photos` (TEXT[]) werden im Backfill in
  **einer** Transaktion umgestellt — das UI matcht die Freigabe per
  `.includes()` (`app/admin/schaeden/page.tsx:413`), eine einseitige Migration
  hätte jede „🔓 Kunde"-Markierung still zerrissen.

**Verifikation:** `supabase-migrationen-status-check.sql` hat für alle sechs
Migrationen Prüfzeilen bekommen — sie prüfen den **Sicherheitszustand**, nicht nur
die Existenz eines Objekts (z. B. „darf `anon` die RPC noch ausführen?", „ist der
Bucket wirklich privat UND die Public-Policy weg?"), bleiben also dauerhaft
aussagekräftig. Zusätzlich enthält jede Migration Vorschau, Verifikations-Abfrage,
Smoke-Test-Liste und Rollback.

**Nebenbefund (nicht im Bericht, noch offen):** `api.qrserver.com` bekommt
**IBAN, Kontoinhaber, Betrag und Buchungsnummer in der URL** übertragen —
clientseitig in `app/admin/buchungen/neu/page.tsx:596,600`, serverseitig in
`lib/invoice-pdf.tsx:721`. Der Dienst steht **nicht** in der Sub-Processor-Liste
der Datenschutzerklärung, ein AV-Vertrag existiert nicht. `qrcode` ist bereits
Dependency → lokale Erzeugung wäre ein kleiner Fix (Paket 12).

**Mitgefixt:** Der Terminologie-Guard `lib/__tests__/widerruf-consistency.test.ts`
schlug seit dem Fixkosten-Tab bzw. der `euer-data.ts`-Extraktion fehl (beide
nutzen „Versicherungen" als **Buchhaltungs-Ausgabenkategorie**, waren aber nicht
in der `VERSICHERUNG_ALLOWLIST`). Beide mit Begründung ergänzt — 431/431 Tests grün.

**Stufe 2 + 3 stehen noch aus** (Next.js ≥ 15.5.21, Storage-Schreibrechte,
Fehlerprotokoll-Datenminimierung, Autorisierungslücken, CSP, 2FA für
Mitarbeiterkonten, Auth-Härtung). Reihenfolge und Begründung siehe Umsetzungsplan.

### Security-Audit-Fixes (2026-05-07 Sweep 9 — Verifikation + Lueckenschluss)
Neunter Audit-Sweep mit acht parallelen Spezialisten-Agents (TLS, Auth, Authorization, Payment, Upload/SSRF, XSS, Webhook/Cron, DSGVO/Frontend). Alle Sweep-8-Fixes verifiziert (alle ~80 halten), zusaetzlich ~50 Findings entdeckt und gefixt — diesmal vor allem Defense-in-Depth + uebersehene Pfade.

**KRITISCH:**
- **K1 create-pending-booking ohne Coupon-Validation:** `discountAmount`/`productDiscount`/`durationDiscount`/`loyaltyDiscount` flossen ungeprueft aus dem Body in die DB. Im verificationDeferred-Modus konnte ein Angreifer beliebige Werte einreichen → Stripe-Payment-Link mit `unit_amount=0`. Jetzt: Coupon ueber `coupons`-Lookup validiert (active/valid_until/min_order_value), andere Discount-Felder mit `Math.max(0,...)`.

**HOCH:**
- **kunden/blacklist Owner-Schutz** + Self-Block-Verbot.
- **employees DELETE Owner-Schutz** (PATCH hatte den schon, DELETE nicht).
- **UGC-Approve Reorder:** Status-Flip ZUERST, dann Coupon (analog Feature-Endpoint Sweep 8). Vorher konnte Doppelklick zwei UGC-Coupons in DB erzeugen.
- **daily-report Cron-Lock** (war im Sweep-8-Lock-Sweep uebersehen).
- **verification-auto-cancel + confirm-extension Refund-Failure-Tracking:** `refund_status='failed_pending_admin'` + Admin-Notification analog cancel-booking Sweep 7 #24.
- **payment-link-email kompletter Escape-Sweep:** alle User-/DB-Variablen + BUSINESS-Felder mit `escapeHtml`, Subject mit `stripSubject`. Sweep 8 H1-Audit hatte das dokumentiert aber nicht gefixt.
- **email-template-overrides normalize() Sanitizer:** Read-Pfad ruft jetzt `sanitizeIntroHtml` + Subject-CRLF-Strip auf. Vorher konnten direkte DB-Manipulationen `<script>` in Customer-Mails einschleusen.
- **shop-content cta_link Validation:** `isAllowedNotificationLink`-Check verhindert `javascript:`/Phishing-URLs im Hero-CTA.
- **PostgREST `.or()`-Sanitizer in 3 Routen** (`inventar`, `belege`, `scan-lookup`) — verhindert Filter-Injection bei Such-Strings.
- **EUeR-CSV escapeCsvField:** Excel-Formula-Injection (`=cmd|...`) in Vendor-/Description-Feldern geschlossen.
- **damage_resolution Subject mit stripSubject** (Sweep 7 #16-Notiz hatte das versprochen, aber nur review_request gefixt).
- **DSGVO-Cleanup-Cron H2-Bug:** Postgres `< cutoff` matcht NULL nie → pending/rejected Profile blieben fuer immer im Storage. Jetzt: 3 Branches (verified=90d, rejected=sofort, pending=30d).
- **anonymize-customer audit-log Anonymize:** `admin_audit_log.details` fuer Buchungs-IDs + Customer-Eintraege werden auf `{anonymized:true}` ueberschrieben (DSGVO Art. 17 vollstaendig).
- **Booking-DELETE Storage-Cleanup:** damage-photos, packing-photos, handover-photos werden mit-geloescht (analog anonymize-customer K12).
- **/api/admin/damage-photo-url (NEU):** Signed-URL-Endpoint fuer privat-Bucket-Workflow (Admin-UI nutzt zukuenftig statt `getPublicUrl()`).
- **Google-Reviews Legacy-Key in Header:** vorher `?key=...` → Outbound-Logs.
- **downloadToFile Allowlist-Check** in Reels-Render: Defense-in-Depth gegen Pre-Sweep-7-Music-Rows mit beliebigen URLs.
- **packlist + admin/legal/pdf Cache-Control:** Sweep 8 H4 hatte 4 PDF-Routen gefixt — diese 2 wurden uebersehen.
- **`x-forwarded-host` Allowlist** in `auth/callback` + `social/oauth`: Account-Takeover via Phishing-Header-Spoofing geschlossen.
- **lib/meta/publisher.ts auf zentralisierte URL-Allowlist** (loeschte lokale Kopie ohne Cloud-Metadata-Block).
- **2fa/confirm Rate-Limit** (5/h pro Owner): Setup-Spam + Brute-Force bei gestohlenem Cookie geschlossen.
- **Login Per-Account-Lockout:** zweiter Bucket (10/h pro loginIdentifier) gegen distributed Brute-Force.
- **lib/audit.ts Forensik + Critical-Action-Notification:** UA wird mit-geloggt; bei DB-Outage und kritischer Aktion (delete/anonymize/env_mode/period/blacklist) wird zusaetzlich `payment_failed`-Notification erzeugt — Audit-Outages werden nicht mehr stillschweigend geschluckt.
- **cancel-booking Promise.allSettled** statt `Promise.all` (analog Webhook Sweep 8 K1).

**MEDIUM:**
- ResetConsentButton loescht jetzt auch `cam2rent_vid` + `cam2rent_sid` (DSGVO Art. 7 Abs. 3).
- Datenschutzerklaerung neue Sektion 8a "Frontend-Fehlerprotokoll" — beschreibt `client_errors`-Tabelle (IP+UA+URL+Stack, 30d Retention).
- HSTS mit `preload` + max-age 2 Jahre. Permissions-Policy erweitert um geolocation=() + Sensoren + interest-cohort/browsing-topics-Block.
- email_log-Cleanup mit `setMonth(-24)` statt 24*30 Tage.
- QrDownloadButton: filename mit `esc()` (war pre-Sweep ungeschuetzt).
- NotificationDropdown client-side `isSafe`-Pruefung fuer Pre-Sweep-8-Legacy-Notification-Links.
- `productDiscount`/`durationDiscount`/`loyaltyDiscount` in `confirm-cart` aus Body auf 30%-des-Subtotal gecapt + >= 0.
- Stripe-Webhook `Math.max(0, ...)` auf alle parseFloat-Preis-Komponenten gegen negative Body-Werte.
- `/api/validate-coupon` Rueckgabe auf safe-Felder beschraenkt (kein `target_user_email`-Leak mehr).

**Sweep 8 hielt vollstaendig:** Alle 80 Sweep-8-Fixes wurden durch parallele Audit-Agents bestaetigt — keine Regressionen.

### Security-Audit-Fixes (2026-05-07 Sweep 8 — Tiefen-Audit + alle Fixes)
Achter Audit-Sweep mit acht parallelen Spezialisten-Agents (TLS/Verschluesselung, Auth/Session/Crypto, Authorization/IDOR, Payment/Stripe, Upload/SSRF/Storage, XSS/Injection/E-Mail, DSGVO/Headers/Logs, Webhook/Cron/Race, Frontend/Client). Sweep 5+6+7 wurden alle verifiziert und halten. Diesmal kein "nur Bericht" — **alle ~80 Findings direkt auf master gefixt** (12 Commit-Batches).

**KRITISCH (gefixt):**
- **K1 fehlende API-Permissions** in `middleware.ts` — `/api/admin/anlagen-neu`, `/ausgaben`, `/buchhaltung-neu`, `/wiederbeschaffung` waren ohne Mapping. UI-Pfade `/admin/inventar`, `/scan`, `/kunden-uebersicht`, `/tagesgeschaeft` ergaenzt.
- **K2 oeffentliche APIs anonym aufrufbar:** `PUT /api/shop-content` (Hero/CTA setzbar), `POST/PATCH/DELETE /api/sets` (Set-Preise auf 1ct), `GET/DELETE /api/beta-feedback` (PII-Leak) — alle drei mit `checkAdminAuth()` geschuetzt, beta-feedback POST mit Rate-Limit 5/h.
- **K3 cron/auto-cancel Race:** atomarer Bulk-UPDATE mit Status-Guard + Cron-Lock — verhindert Storno bezahlter Buchungen bei Webhook-Race.
- **K4 cron/reels-segment-cleanup + cron/afa-buchung Lock kaputt:** `if (!lock)` war immer falsch (lock = Objekt). Auf `!lock.acquired` korrigiert.
- **K5 Stored XSS in 5 Customer-Mails:** shipping confirmation, cron/auto-cancel, awaiting-payment-cancel, verification-reminder, verification-auto-cancel — alle Variablen mit `escapeHtml()` + Subject mit `stripSubject()`.
- **K6 Stored XSS in Admin-Druckansichten:** `/admin/buchungen/[id]` (Packliste, Übergabeprotokoll), `/admin/versand/page.tsx` (Pack-Druck), `/admin/buchungen/neu` (Rechnungsvorschau) — lokaler `esc()`-Helper an alle ~40 Interpolations-Stellen.
- **K7 JSON-LD-Breakout** in `app/blog/[slug]/page.tsx` — `<` + `>` + U+2028/U+2029 unicode-escapen, sonst kann Blog-Titel mit `</script>` aus dem JSON-LD-Block ausbrechen.
- **K8** siehe K2.
- **K9 Service-Worker `clients.openWindow`** ohne URL-Validierung — `safePushUrl()` validiert gegen Origin (relativ oder cam2rent.de), Fallback auf `/admin`.
- **K10 Meta-Token in Query-Parameter** statt Authorization-Header in `lib/meta/graph-api.ts` — Token landete sonst in Reverse-Proxy-Logs (60-Tage-Page-Token = praktisch never-expire).
- **K11 PageTracker ohne Opt-In** (DSGVO/§ 25 TTDSG-Verstoss) — auf `cam2rent_consent === 'all'` umgestellt, Default OFF.
- **K12 anonymize-customer ohne Storage-Cleanup** — Personalausweis-Scans + UGC-Files blieben fuer immer im Storage. Jetzt: vollstaendige Loeschung von `id-documents/{userId}/` + `customer-ugc/...`-Files. UGC-Rows -> `withdrawn`. Damage-Photos bleiben (booking-Pfad, GoBD-pflichtig).
- **K13 fehlender DSGVO-Cleanup-Cron** — Datenschutzerklaerung versprach 90-Tage-Loeschung, kein Cron existierte. Neuer `/api/cron/dsgvo-cleanup` (Ausweis-Scans 90d, page_views 90d, client_errors 30d, email_log ohne booking_id 24m).
- **K14 Google-Profilfotos** vor Cookie-Consent (analog Google-Fonts-Urteil LG Muenchen) — Initialen-Avatar als Fallback statt CDN-Bild.
- **K15 CN PATCH ohne Cap** — Sweep 7 #18 hatte nur POST gefixt, PATCH liess Mitarbeiter Gutschriften beliebig hochsetzen. Cap-Check gegen Originalrechnung minus aktive CNs.

**HOCH (gefixt):**
- **H1 confirm-booking 30%->50% Floor** (konsistent mit create-payment-intent Sweep 7 #10), Reviews productId-Match-Pruefung, UGC `consent_use_website` strikt (vorher OR-Filter mit Social).
- **H2 confirm-extension atomarer Idempotency-Guard** (.is('extension_payment_intent_id', null)). Push-Endpoint-Allowlist (4 Browser-Vendor-Hosts) in `/api/admin/push/subscribe` + `/api/customer-push/subscribe`. IDOR-Fixes in `/api/messages` (booking_id-Owner-Check), `/api/custom-sets` (userId aus Session).
- **H3 Admin-Cancel-Booking releast Deposit-Pre-Auth** (`stripe.paymentIntents.cancel`). cron/verification-auto-cancel mit Status-Guard + Pre-Check.
- **H4 PDFs ohne Cache-Control** — Rechnung + Vertrag mit `Cache-Control: private, no-store`.
- **H5 Survey-Token ohne Expiry** — neues Format `<timestamp>.<32-hex-hmac>`, 90-Tage-Ablauf.
- **H7 2FA-Disable Brute-Force** — Rate-Limit 10/h pro Owner-User-ID.
- **H8 Sendcloud-Credentials an attacker.com** — `isSendcloudUrl()` Allowlist in 3 Label-Routen.
- **H11 Open-Redirect** in `/login` + `/registrierung` — `safeRedirect()`-Helper (relativ + nicht `//` + kein `javascript:`).
- **H16 BUSINESS-Felder + Tracking-URL** im Mail-Versand (shipping) escaped.
- **5 Crons fehlten Cron-Lock** — `auto-cancel`, `blog-publish`, `reels-publish`, `depreciation`, `abandoned-cart`, `reminder-emails` ergaenzt (jetzt alle 11 Crons mit Lock).
- **Stripe-Webhook event.id-Dedupe** + atomarer Status-Flip im checkout.session.completed-Branch + Promise.allSettled in handleSingleBooking + explizite runtime/dynamic/maxDuration exports.
- **UGC-Feature atomar** (Status-Flip ZUERST, dann Coupon — verhindert Doppel-Bonus bei Doppelklick).

**MEDIUM (gefixt):**
- Magic-Byte-Check in `/api/admin/social/unsplash` POST + `/api/admin/seasonal-images/upload` Unsplash-Branch (vorher hartcodiert `image/jpeg`).
- Path-Traversal-Schutz in DELETE von `/api/product-images`, `/api/set-images`, `/api/admin/blog/media` (Format-Whitelist + `..` + Cross-Bucket-Block).
- Iframes in `/admin/emails/vorlagen` mit `sandbox=""` (analog Newsletter-Composer Sweep 7 #29).
- ctaUrl in `/api/seasonal-action` + `link` in `/api/admin/notifications/create` mit `isAllowedNotificationLink()`.
- ElevenLabs-Key wandert von Query in Body (POST) — landet nicht mehr in Access-Logs.
- `/api/cart/sync` userId+email aus Session (verhindert Spam-Vehikel).
- stripe-reconciliation/match: booking_id-Existenz-Pruefung vor UPDATE.

**Neue Libs/Helper:**
- `lib/url-allowlist.ts` erweitert um `isAllowedPushEndpoint`, `isAllowedNotificationLink`, `isSendcloudUrl`.
- `lib/survey-token.ts` neu mit Timestamp + 90d Expiry.

**Neuer Cron:** `/api/cron/dsgvo-cleanup` — Crontab: `30 3 * * * curl ... /api/cron/dsgvo-cleanup`.

**Datenschutzerklaerung:** Neue Sektion 7a mit 8 Sub-Processoren (Meta, OpenAI, Anthropic, ElevenLabs, Pexels, Pixabay, Unsplash, Google) — vorher fehlten alle (Verstoss Art. 13 Abs. 1 lit. e DSGVO).

**Sweep-7-Verifikation:** Alle 30 Sweep-7-Fixes weiterhin in Kraft (durch parallele Audit-Agents bestaetigt). Sweep-8-Findings wurden ZUSAETZLICH gefunden, nicht als Regression.

### Security-Audit-Fixes (2026-05-03 Sweep 7)
Siebter Audit-Sweep mit fuenf parallelen Spezialisten-Agents (Auth/Session, Payment/Stripe, Authorization/IDOR, Upload/SSRF, XSS/E-Mail) auf dem aktuellen Production-Stand. Sweep 5+6 wurden verifiziert — alle dortigen Fixes halten. 30 zusaetzliche Findings (8 KRITISCH, 10 HOCH, 12 MEDIUM), alle direkt auf master gefixt.

**KRITISCH (8):**
- **#1 employees PATCH Owner-Schutz** in `app/api/admin/employees/[id]/route.ts` — Vorher konnte ein Mitarbeiter mit `mitarbeiter_verwalten`-Permission das Passwort eines Owners zuruecksetzen oder sich selbst alle 9 Permissions vergeben. Jetzt: Nicht-Owner duerfen Owner-Accounts gar nicht aendern, und Self-Modify auf `permissions`/`role`/`is_active` ist fuer Nicht-Owner geblockt.
- **#2 2FA-Endpunkte Owner-only** in `app/api/admin/2fa/{setup,confirm,disable,status}/route.ts` — Sweep 6 hat `checkAdminAuth()` ergaenzt, aber jeder eingeloggte Mitarbeiter konnte das TOTP-Secret des Notfall-Owner-Logins ueberschreiben/loeschen. Jetzt: alle vier Endpoints `me.role === 'owner'`.
- **#3 customer-push/send Owner-only + URL-Allowlist** in `app/api/admin/customer-push/send/route.ts` — Mitarbeiter mit `preise`-Permission konnte Phishing-Pushes mit cam2rent-Branding an alle Endkunden schicken. Jetzt: Owner-only + URL muss relativ oder cam2rent.de sein.
- **#4 kunden/tester Owner-only** in `app/api/admin/kunden/tester/route.ts` — Mitarbeiter mit `kunden`-Permission konnte sich/Komplizen auf Tester setzen → Stripe wechselt auf Test-Keys → Gratis-Kameras. Jetzt: Owner-only.
- **#5 newsletter/send Live-Mode Owner-only** in `app/api/admin/newsletter/send/route.ts` — analog #3, aber fuer Newsletter (E-Mail an alle bestaetigten Abonnenten). Live-Versand jetzt Owner-only, Test-Versand bleibt fuer `preise`.
- **#6 SSRF + Key-Leak in `/api/admin/blog/images`** — Wortgleicher Bug zu Sweep-5-Fixes (`social/unsplash`, `seasonal-images/upload`), nur in einer dritten Datei uebersehen. Unsplash-Key wurde als Query-String an attacker-kontrollierte URL geschickt + SSRF auf interne Adressen moeglich. Jetzt: Allowlist via `lib/url-allowlist.ts` + Schluessel im Authorization-Header + Magic-Byte-Check.
- **#7 SSRF in reels/music** in `app/api/admin/reels/music/route.ts` — Content-Mitarbeiter konnte als Musik-URL `http://169.254.169.254/...` (AWS-Cloud-Metadata) eintragen. Jetzt: `isAllowedStockUrl()` aus `lib/url-allowlist.ts` (Pexels, Pixabay, Supabase, cam2rent.de). Plus Magic-Byte-Check fuer MP3-Uploads.
- **#8 weekly-report/test Empfaenger-Lock** in `app/api/admin/weekly-report/test/route.ts` — Mitarbeiter mit `berichte`-Permission konnte den vollen Wochenbericht (Umsatz, offene Rechnungen, Kundennamen + Adressen) an beliebige externe Adresse schicken. Jetzt: Mitarbeiter sind hart auf den konfigurierten Empfaenger gepinnt, nur Owner darf Body-`email` ueberschreiben.

**HOCH (10):**
- **#9 confirm-extension processing-Status** in `app/api/confirm-extension/route.ts` — Vorher wurde Stripe-Status `processing` (PayPal/SEPA-pending) als gleichwertig zu `succeeded` behandelt. Bei spaeterem Zahlungs-Fehlschlag blieb die Verlaengerung dauerhaft eingebucht ohne Geld. Jetzt: nur `succeeded` akzeptiert.
- **#10 create-payment-intent Plausibilitaetspruefung** in `app/api/create-payment-intent/route.ts` — `checkout-intent` hatte den Check (Cart-Flow), Single-Buchungen gingen aber ohne Plausibilitaetspruefung durch. Angreifer konnte 1 EUR statt 500 EUR via DOM-Manipulation zahlen. Jetzt: 50%-Floor gegen `calcPriceFromTable(product, days)`.
- **#11 awaiting-payment-cancel Status-Guard** in `app/api/cron/awaiting-payment-cancel/route.ts` — Race: Kunde zahlt 17:59:55, Webhook setzt `confirmed`, Cron um 18:00:00 ueberschreibt mit `cancelled`. Jetzt: atomarer UPDATE mit `eq('status','awaiting_payment')` + Status-Flip ZUERST, Payment-Link-Deaktivierung danach.
- **#12 Coupon-Floor active/valid_until/min_order_value** in `app/api/confirm-cart/route.ts` — Floor-Check nutzte nur `value/type`, abgelaufene/inaktive Coupons senkten den Floor → Buchung mit reduziertem Stripe-Betrag konnte durchgehen. Jetzt: vollstaendiger Coupon-Validity-Check vor Floor-Berechnung.
- **#13 Middleware Session-Lookup mit UA-Binding** in `middleware.ts` — Sweep 6 Vuln 15 hatte UA-Binding nur in `getUserBySession`. Die Middleware (90 % der Admin-Routen) hatte den Check nicht. Gestohlenes Cookie funktionierte weiter. Jetzt: `lookupSession()` vergleicht den UA des aktuellen Requests mit dem in `admin_sessions.user_agent` gespeicherten Wert + DELETE bei Mismatch.
- **#14 damage-report E-Mail-Fallback entfernt** in `app/api/damage-report/route.ts` — Sweep 6 Vuln 14 hatte den `customer_email`-Fallback in `meine-buchungen` entfernt; hier blieb er stehen. Express-Signup-Hijack via Schadensmeldung. Jetzt: nur `booking.user_id === user.id`.
- **#15 booking/[id]/pay E-Mail-Fallback entfernt** in `app/api/booking/[id]/pay/route.ts` — Gleiches Pattern wie #14, fuer Bezahllinks. Geldwaesche-Vehikel mit gestohlener Karte.
- **#16 Stored XSS in 7+ Mail-Templates** in `lib/email.ts` + `lib/customer-ugc.ts` — Sweep 5 hat Schadensmeldungs- und Nachrichten-Mails gegen HTML-Injection abgesichert. Sechs weitere Templates (`damage_resolution`, `referral_reward`, `extension_confirmation`, `review_request`, `abandoned_cart`, `verification_rejected`) plus alle drei UGC-Mails (approve/feature/reject) interpolierten `customerName`/`productName`/`reason` roh ins HTML. Plus: Subject-Spoofing via CRLF in `review_request` + `damage_resolution`. Jetzt: `escapeHtml()` an allen Stellen + neuer `stripSubject()`-Helper fuer CRLF-Schutz + 200-Zeichen-Cap.
- **#17 Schadens-Stripe-Captures atomar + idempotent** in `app/api/admin/damage/retain-deposit/route.ts` und `app/api/admin/accessory-damage/route.ts` — Doppelklick fuehrte zu doppelten DB-Schreibungen + Audit-Log-Duplikaten. Jetzt: atomarer Status-Flip `held → captured` mit Guard, dann Stripe-Capture mit `idempotencyKey: 'deposit-capture:${intentId}:${cents}'`. Bei Stripe-Fehler Status-Flip rueckgaengig fuer Retry.
- **#18 Credit-Note Cap gegen Originalrechnung** in `app/api/admin/buchhaltung/credit-notes/route.ts` + `[id]/approve/route.ts` — Mitarbeiter mit `finanzen`-Permission konnte 5000-EUR-Gutschrift auf 100-EUR-Rechnung anlegen. Stripe lehnte den Refund ab, aber Originalrechnung wurde trotzdem auf `cancelled` gesetzt → USt-Voranmeldung verzerrt. Jetzt: Pre-Check `requestedGross <= invoiceGross - SUM(active_cns)` beim Anlegen. Bei `refundStatus === 'failed'` bleibt Status auf `approved` statt `sent`, Originalrechnung NICHT cancelled, Admin-Notification `payment_failed` zum manuellen Handling.

**MEDIUM (12):**
- **#19 Magic-Byte-Check in 3 Upload-Routen** — `/api/admin/blog/upload`, `/api/admin/blog/media`, `/api/admin/reels/music`. Vorher reichte `file.type` (Client-MIME), beliebige Inhalte landeten als "image"/"audio" deklariert im public Bucket. Jetzt: `isAllowedImage(buffer, ['jpeg','png','webp'])` bzw. neuer `isAllowedAudio()` (`detectAudioType` in `lib/file-type-check.ts` ergaenzt: MP3, WAV, OGG, FLAC, M4A).
- **#20 Path-Traversal in `/api/accessory-images`** — Whitelist-Regex `/^[a-z0-9_-]{1,64}$/i` fuer `accessoryId`. DELETE prueft jetzt auch dass `path` mit `accessories/${accessoryId}/` beginnt — verhindert dass Mitarbeiter mit `katalog`-Permission fremde Produktbilder loescht.
- **#21 upload-id Content-Type aus Magic-Byte** in `app/api/upload-id/route.ts` — Trotz Magic-Byte-Check wurde der Content-Type aus `file.type` (Client-MIME) gesetzt. Polyglot-JPEG mit `text/html`-MIME wuerde beim Aufruf der Signed URL als HTML gerendert. Jetzt: `detectImageType(buffer)` liefert das echte Format → harter MIME + Extension.
- **#22 Login Timing-Channel** in `app/api/admin/login/route.ts` — Bei nicht-existentem User wurde scrypt nicht aufgerufen → ~50–100 ms Antwortzeit-Unterschied → Mitarbeiter-Konto-Enumeration. Jetzt: bei nicht-existentem User wird gegen einen Dummy-Hash verifiziert, damit die Latenz konstant bleibt.
- **#23 Express-Signup Display-Name nicht persistieren** in `app/api/auth/express-signup/route.ts` — Da `email_confirm: true` ohne Bestaetigung lief, konnte ein Angreifer ein Konto auf eine fremde E-Mail mit beleidigendem Vor-/Nachnamen anlegen. Spaetere Buchungen unter der Adresse wuerden den Angreifer-Namen tragen. Jetzt: `user_metadata = {}`, `profiles.full_name = null`, `address_* = null` — Profil wird erst beim ersten echten Login gefuellt.
- **#24 cancel-booking Refund-Fehler tracken + Notification** in `app/api/cancel-booking/route.ts` — Bei Stripe-Outage flippte Status auf `cancelled`, Refund schlug fehl, der Fehler wurde nur stumm geloggt. Kunde sah "Storno bestaetigt", merkt erst beim Kontoauszug. Jetzt: `bookings.refund_status = 'failed_pending_admin'` + Admin-Notification `payment_failed` mit Link zur Buchung.
- **#25 /api/survey HMAC-Token** in `app/api/survey/route.ts` + `lib/survey-token.ts` (neu) + `lib/reminder-emails.ts` + `app/umfrage/[bookingId]/page.tsx` — Buchungs-IDs sind enumerierbar (`C2R-YYWW-NNN`). Vorher konnte jeder anonyme User Spam-Reviews unter dem Namen echter Kunden einreichen + DANKE-Coupon-Mails an die echten Kunden ausloesen. Jetzt: HMAC-SHA256-Token im Survey-Link (`?t=...`), timing-safe-Vergleich im Endpoint, Token-Generierung in der Reminder-Mail.
- **#26 Analytics-CSV Formula-Escape** in `app/admin/analytics/page.tsx` — Sweep 6 hat das in 4 Buchhaltungs-Exports gefixt; der Analytics-CSV-Export (Client-seitig) wurde uebersehen. Vorher konnte Angreifer via Referrer-Header `=cmd|...`-Formel einschmuggeln, die in Excel beim Oeffnen ausgefuehrt wird. Neuer `csvEscape()`-Helper mit Apostroph-Praefix vor Formel-Triggern.
- **#27 Mahnungs-custom_text mit escapeHtml** in `app/api/admin/buchhaltung/dunning/route.ts` — Vorher unvollstaendiger Sanitizer (nur `<` und `>`, nicht `&`/`"`/`'`). Jetzt: zentraler `escapeHtml()` + `stripSubject()` fuer den Subject-Pfad.
- **#28 Newsletter + UGC BUSINESS-Felder escapen** in `lib/newsletter.ts` + `lib/customer-ugc.ts` — `BUSINESS.url`, `addressLine`, `name` werden roh interpoliert und stammen aus `admin_settings.business_config` (system-Permission). Mitarbeiter mit System-Permission konnte versehentlich/boeswillig Phishing-Links in jeden Newsletter-Footer einbauen. Jetzt: alle BUSINESS-Felder mit `escapeHtml()` umkleidet.
- **#29 Newsletter-Composer iframe sandbox** in `app/admin/newsletter/page.tsx` — Same-Origin-iframe rendete User-HTML 1:1 mit `srcDoc`. Eingefuegte `<script>`-Tags liefen im Admin-Origin und konnten `document.cookie` etc. lesen. Jetzt: leeres `sandbox=""` (alle Restrictions aktiv: kein Skript, kein same-origin, keine Forms).

**Neue Libs:**
- `lib/url-allowlist.ts` — Zentrale `isAllowedImageSourceUrl`, `isAllowedStockUrl`, `isUnsplashUrl` mit RFC1918/Loopback/Cloud-Metadata-Block. Wiederverwendet aus `lib/meta/publisher.ts isAllowedSourceUrl` (Sweep 5).
- `lib/survey-token.ts` — HMAC-SHA256-Token-Generation/Verifikation fuer den Survey-Endpoint.
- `lib/file-type-check.ts` erweitert um `detectAudioType()` + `isAllowedAudio()` (MP3, WAV, OGG, FLAC, M4A).
- `lib/email.ts` neuer Export `stripSubject()` fuer CRLF-Schutz im Mail-Subject.

**Sweep-7-Go-Live-TODO:**
- Bestehende Admin-Sessions invalidieren nach Deploy: `DELETE FROM admin_sessions;` — der UA-Binding-Schutz greift erst, sobald `user_agent` fuer alle aktiven Sessions gesetzt ist.
- ENV-Variable `SURVEY_HMAC_SECRET` (32+ Zeichen Random) in Coolify hinterlegen — sonst faellt die Survey-Token-Erzeugung auf `ADMIN_PASSWORD` als Secret zurueck (funktioniert, aber separates Secret ist sauberer).

### Security-Audit-Fixes (2026-05-03 Sweep 6 — Tiefen-Audit)
Zweite Audit-Runde am gleichen Tag mit fuenf parallelen Spezialisten-Agents (Sweep-5-Verifikation, Stripe/Payment, Authorization, Customer-Auth, Less-common-Surfaces). 20 zusaetzliche Findings mit Konfidenz ≥ 8 — alle gefixt direkt auf master. Sweep-5-Fixes wurden unabhaengig verifiziert: alle 15 halten.

**KRITISCH (3):**
- **`profiles` RLS Spalten-Level-GRANT (HIGH)** — Migration `supabase/supabase-profiles-rls-column-level.sql`. Alte Policy `users_update_own_profile` hatte kein `WITH CHECK` und keinen Spalten-GRANT — Kunde konnte aus dem Browser via `supabase.from('profiles').update({...})` `verification_status='verified'`, `blacklisted=false`, `is_tester=true` setzen. Letzteres schaltet sogar auf Stripe-Test-Keys um. Migration: REVOKE UPDATE, dann GRANT UPDATE nur auf (full_name, phone, address_*, updated_at). Sensible Felder gehen ab jetzt nur ueber service-role-API.
- **2FA-Endpunkte unauthentifiziert (HIGH)** in `app/api/admin/2fa/{setup,confirm,disable,status}/route.ts` — kein einziger Endpunkt rief `checkAdminAuth()`. Anonymer Angreifer konnte das gespeicherte TOTP-Secret in `admin_settings.totp_secret` ueberschreiben oder loeschen. Zwei Calls reichten, um den Owner-Authenticator zu zerstoeren. Alle vier mit Auth-Check ergaenzt.
- **CSV-Formula-Injection in DATEV/Buchhaltung-Exporten (HIGH, CWE-1236)** — `escapeField` im DATEV-Export entwertete nur `;`/`"`/`\n`, drei weitere Buchhaltungs-Exporter (`invoices/export`, `revenue-list/export`, `stripe-reconciliation/export`) hatten gar kein Escape. Angreifer konnte `customerName='=HYPERLINK(...)'` setzen → Excel/Google-Sheets feuert die Formel beim Oeffnen, exfiltriert Belegnummern/Betraege. Neuer zentraler Helper `lib/csv.ts` mit `escapeCsvField` + `buildCsvRow` + `buildCsv`. Setzt einen Apostroph vor Zellen, die mit `=`/`+`/`-`/`@`/TAB/CR beginnen.

**HIGH (13):**
- **`checkout-intent` + `create-payment-intent` userId aus Session pinnen** — beide Routen lasen `userId` aus dem Body, prueften damit `profiles.blacklisted` / `verification_status` und schrieben den Wert in `metadata.user_id`. Sweep-5-Cross-Check in `confirm-cart` verglich nur Body gegen Metadata — beide aus derselben unauthentifizierten Quelle. Jetzt: `cookies() + supabaseAuth.auth.getUser()` ist die alleinige Quelle, Body-userId muss matchen oder 403.
- **Express-Signup Account-Pre-Claim (HIGH)** — `email_confirm: true` ohne Bestaetigung erlaubte einem Angreifer, ein Konto fuer eine fremde E-Mail anzulegen. Kombiniert mit dem `meine-buchungen`-E-Mail-Fallback und `claim-guest-bookings` ergab sich ein One-Shot-Hijack aller Gastbuchungen unter dieser E-Mail. Fix-Kombination: (a) Express-Signup schickt jetzt eine Sicherheits-Warnmail an die Adresse („Konto erstellt — wenn das nicht du warst, kontaktiere uns sofort"), (b) der E-Mail-Fallback in `meine-buchungen` wurde entfernt, (c) `claim-guest-bookings` ist auf no-op zurueckgebaut. Gastbuchungen muessen ab sofort vom Admin manuell zugewiesen werden.
- **Stripe-Refunds idempotencyKey ueberall** — vier Routen (cancel-booking, confirm-extension, verification-auto-cancel, credit-notes/approve) feuerten `stripe.refunds.create` ohne idempotencyKey. Browser-Doppelklick / Network-Retry / Cron-Lock-Stale konnten Doppel-Refunds erzeugen. Jeder Aufruf bekommt jetzt einen sprechenden Key (`cancel-refund:${id}`, `cn-refund:${id}`, `extension-refund:${pi}`, `verif-auto-cancel:${id}`).
- **Credit-Note approve atomar (HIGH)** in `credit-notes/[id]/approve` — TOCTOU-Race: pruefte `status==='pending_review'`, dann UPDATE ohne Status-Guard. Doppel-Klick = doppelter Stripe-Refund = bei einer 500-EUR-Gutschrift 500 EUR Schaden. UPDATE atomar mit `.eq('status','pending_review').select('id').maybeSingle()`. Bei 0 Rows → 409.
- **`cancel-booking` Status-Flip ZUERST** — Reihenfolge war Refund → Status. Zwei parallele Self-Service-Storno-Anfragen passierten beide den Cancellation-Check, beide refundeten. Jetzt: atomarer Status-Flip mit `in('status', ['confirmed','shipped'])`-Guard, dann erst Refund mit idempotencyKey. Bei Race → 409. Plus: MANUAL-Payment-Intents (`MANUAL-...`) skippen den Stripe-Refund-Aufruf.
- **70%-Plausibilitaets-Floor enger ziehen (HIGH)** — sowohl `checkout-intent` als auch `confirm-cart` hatten einen pauschalen 30%-Floor („Rabatt-Puffer"), der Angreifern erlaubte, beliebig 70% Rabatt ohne Coupon einzustreichen. Neu: Floor wird aus server-validiertem Coupon-Wert berechnet — Lookup in `coupons.value/type` ueber den eingereichten `couponCode`, plus 30%-Cap fuer duration/loyalty. 95% Hard-Cap insgesamt. Zusaetzlich wird `r_discountAmount` mit dem Server-Wert ueberschrieben, falls der Body-Wert abweicht — verhindert dass DB/Rechnung einen Fake-Rabatt zeigen.
- **Discount-Felder server-recompute** — `discountAmount`, `productDiscount`, `durationDiscount`, `loyaltyDiscount` waren aus dem Body uebernommen und ungeprueft in `bookings.discount_amount` gelandet. Ein Angreifer mit `discountAmount=350, amountCents=15000` auf einen 500-EUR-Cart bekam eine Rechnung mit phantom 350-EUR-Rabatt. Coupon-Wert wird jetzt server-seitig ueber den `coupons`-Lookup ermittelt, Body-Wert ueberschrieben.
- **OAuth-Callback `state` validieren (HIGH, CSRF)** in `/api/admin/social/oauth` — Start-Branch setzte `meta_oauth_state`-Cookie, Callback las nur `?code=...` ohne den Cookie zu vergleichen. Owner via Phishing-Link auf Meta-Authorize-URL gelockt → Meta callback mit Owner-Session-Cookie + Angreifer-Code → Angreifers FB-Page wuerde fuer cam2rent posten. Fix: timing-safe-Vergleich `stateParam === stateCookie`, ansonsten Redirect auf `?error=invalid_state`. Cookie wird nach Erfolg/Fehler geloescht.
- **`webhook` Pruefung (HIGH)** — `stripe-webhook` baut Buchungen aus `intent.metadata.{user_id, customer_email, product_id}` — diese Felder kamen frueher unauthentifiziert aus `create-payment-intent`. Mit dem Session-Pinning oben (Vuln 4-Fix) ist das jetzt geschlossen, da `metadata.user_id` zwingend der Session-User ist.
- **`price_total` konsistent** — frueher schrieb `confirm-cart` per-Group `subtotal − client-discounts + shipping`, der Webhook nutzte `intent.amount/100`. Mit Vuln 9+10-Fix uebernimmt `confirm-cart` den server-validierten Discount-Wert, daher matcht `price_total` jetzt zwischen beiden Pfaden.
- **`meine-buchungen` E-Mail-Fallback entfernt** — die `.or(user_id.eq.X,and(customer_email.eq.Y,user_id.is.null))`-Klausel war der Hebel, der Express-Signup-Hijacks erst gefaehrlich machte. Jetzt nur noch `eq('user_id', user.id)`. Gastbuchungen werden nicht mehr automatisch ans Konto haengen.
- **`claim-guest-bookings` deaktiviert** — Route ist auf no-op (200 mit `claimed: 0`) zurueckgebaut. Kommentar im Code erklaert, dass Gastbuchungen ab sofort vom Admin manuell unter `/admin/buchungen/[id]` zugewiesen werden muessen.
- **Admin-Sessions UA-Binding (HIGH)** in `lib/admin-users.ts:getUserBySession` — wenn beim Login der `user_agent`-Header gespeichert wurde und der aktuelle Request mit anderem UA kommt, wird die Session geloescht + null zurueckgegeben. `lib/admin-auth.ts:getCurrentAdminUser` reicht jetzt den aktuellen UA durch. Backward-Compat: bei NULL auf einer Seite wird der Check uebersprungen.
- **Verifikations-Refund-Loop blockiert (HIGH)** in `checkout-intent` — wenn `verificationDeferred=true` und der User schon ≥ 2 Buchungen wegen fehlendem Ausweis automatisch storniert hat (`notes ILIKE '%Ausweis-Upload wurde nicht fristgerecht%'`), wird die naechste Buchung mit `code: 'TOO_MANY_AUTO_CANCELS'` abgelehnt.

**MEDIUM (4):**
- **`confirm-cart` Webhook-Race-Recovery** — bei `23505`-Conflict (Webhook hat Buchung schon eingefuegt) wird jetzt nicht mehr 500 zurueckgegeben, sondern die existierenden Bookings aus DB geholt + Loop verlassen → Erfolgs-Pfad inkl. Vertrag-After-Hook laeuft. Verhindert „Buchung in DB ohne signierten Mietvertrag".
- **`cancel-booking` MANUAL-PI skip** — `payment_intent_id` wie `MANUAL-BK-...` startet nicht mit `pi_` und triggert daher kein Stripe-Refund-Call mehr. Vorher: 404 vom Stripe-API → 500 zum Customer → Buchung blieb confirmed. Jetzt: Status-Flip + skip Refund + 200.
- **`anonymize-customer` Owner-only** — Mitarbeiter mit `kunden`-Permission konnten sonst beliebige Profile anonymisieren (auch um eigene Spuren in `email_log` zu verwischen). Jetzt `me.role === 'owner'` Pflicht. Selbst-Anonymisierung verboten.
- **`reminder-emails.ts` Resend-Errors throwen** — gleiches Pattern wie der Sweep-2-Fix in `lib/email.ts`: Resend liefert bei Rate-Limit `{data:null, error}` statt zu werfen. Reminder-Helpers haben den Fall geschluckt → Mail wurde als `sent` ins email_log geschrieben, Cron-Idempotenz blockierte Retry. An allen 5 Stellen `if (result.error) throw new Error(...)` ergaenzt.

**Go-Live TODO (Sweep 6):**
- ~~SQL-Migration `supabase/supabase-profiles-rls-column-level.sql` ausfuehren~~ — **PFLICHT vor naechstem Release**, sonst bleibt die kritische RLS-Luecke offen.
- Bestehende Sessions invalidieren nach Sweep-6-Deploy: `DELETE FROM admin_sessions;` — alle Admins muessen sich neu einloggen, damit der `user_agent`-Wert gespeichert wird (UA-Binding greift sonst noch nicht).
- Sweep-5-Test-User pruefen: alle Konten mit `is_tester=true` einmal manuell ueberpruefen, ob sie wirklich Tester sind (jemand koennte das Flag vor dem RLS-Fix gesetzt haben).
- Express-Signup-Sicherheits-Warnmail-Versand-Test: kontakt@cam2rent.de Mail-Inbox checken nach erstem Live-Signup.

### Security-Audit-Fixes (2026-05-03 Sweep 5)
Vollstaendiger Webseiten-Sicherheits-Audit mit vier parallelen Agents (Auth/Session, File-Uploads/SSRF, Payment/IDOR, Injection/HTML). 15 Findings mit Konfidenz ≥ 8 alle gefixt — alle direkt auf master.

**HIGH (5):**
- **`/api/contracts/sign` Auth + Ownership-Check (HIGH)** — Route nahm `bookingId, customerName, signatureDataUrl` aus dem Body ohne jede Pruefung. Vor Vertrag-Erzeugung wird jetzt entweder Supabase-Session (Kunde, mit `.eq('user_id', user.id)`) oder `checkAdminAuth()` (Tablet-Uebergabe) verlangt. Verhindert Vertrags-Faelschung im Namen fremder Kunden bei kennbaren Buchungsnummern (`C2R-YYWW-NNN`).
- **`/api/set-images`, `/api/accessory-images`, `/api/product-images` Admin-Auth (HIGH)** — Alle drei Routen lagen ausserhalb von `/api/admin/*` (Middleware schuetzt nur das) und hatten keinen eigenen Auth-Check. Service-Role-Client schrieb dabei `image_url` in `sets`/`accessories` per `setId`/`accessoryId` aus dem Body. `checkAdminAuth()` an POST + DELETE in jeder Route ergaenzt — Internet-Defacing der Shop-Bilder geschlossen.
- **`/api/confirm-extension` Stripe-Metadata-Pruefung (HIGH)** — Verlaengerungen vertrauten `paymentIntent.amount` blind. Jetzt: `metadata.type === 'extension'`, `metadata.booking_id === bookingId`, `metadata.new_rental_to === newRentalTo` als Pflicht-Match. Zusaetzlich Plausibilitaets-Check: Server berechnet erwartete Diff selbst und vergleicht mit `paymentIntent.amount` (50-Cent-Toleranz fuer Rundungen). Ohne diese Pruefung konnte ein Kunde einen 1-Tag-Verlaengerungs-Intent fuer 30 Tage Verlaengerung wiederverwenden (Schaden 150–500 € pro Angriff).
- **`/api/admin/social/unsplash` + `/api/admin/seasonal-images/upload` SSRF + Key-Leak (HIGH)** — Beide Routen hingen den Unsplash-Access-Key als Query-Parameter an eine attacker-kontrollierte `downloadLocation` an (`fetch(${downloadLocation}?client_id=${accessKey})`). Plus `imageUrl` ohne Host-Allowlist → SSRF auf interne Adressen. Fix: neue `isUnsplashUrl()`-Allowlist (`images.unsplash.com`, `plus.unsplash.com`, `api.unsplash.com`, `unsplash.com`). Schluessel wandert in den `Authorization: Client-ID ...`-Header (kein URL-Logging mehr). Bei seasonal-images zusaetzlich `detectImageType()`-Magic-Byte-Check vor dem Storage-Upload, statt Content-Type aus Data-URI-Prefix zu vertrauen.
- **HTML-Injection in Schadensmeldungs- und Nachrichten-E-Mails (HIGH)** in `lib/email.ts` — `data.description`, `data.customerName`, `data.subject`, `data.messagePreview`, `data.adminNotes` wurden roh in HTML interpoliert (Lines 822, 869–873, 906, 1143–1148, 1189–1195). `h()`-Helper (existierte bereits, wird woanders genutzt) jetzt ueberall draufgelegt. Subjects bekommen zusaetzlich CRLF + U+2028/U+2029-Strip (`replace(/[\r\n  ]/g, ' ')`) plus 200-Zeichen-Cap gegen Subject-Spoofing.

**MEDIUM (10):**
- **`/api/create-pending-booking` Auth-Check** — `userId` aus Body wurde direkt als `user_id` gespeichert. Jetzt zuerst `supabaseAuth.auth.getUser()`, body.userId muss zur Session passen, sonst 403. Verhindert dass Angreifer Buchungen + signierte Vertraege im Namen fremder user_ids hinterlegt.
- **Session-Cache-TTL drastisch reduziert** in `middleware.ts` — `SESSION_CACHE_TTL_MS` von 60 s auf 5 s. Bei Rechte-Entzug, Logout oder Mitarbeiter-Deaktivierung bleibt das Privesc-Window jetzt max 5 s statt einer ganzen Minute. Trade-off: kleiner DB-Roundtrip pro Anfrage, aber bei < 50 ms vernachlaessigbar.
- **Fehlende API-Permissions in middleware** — `/api/admin/handover` und `/api/admin/scan-lookup` hatten keinen Eintrag in `API_PATH_PERMISSIONS`. Mitarbeiter mit `permissions: []` konnten beide aufrufen und Uebergabedaten/Inventar fuer fremde Buchungen manipulieren. Beide auf `tagesgeschaeft` gemappt.
- **`/api/cancel-booking` Kautions-Pre-Auth-Release** — Storno refundete nur die Miete, der `deposit_intent_id`-Hold (~500 €, 7 Tage) blieb auf der Kreditkarte. Jetzt `stripe.paymentIntents.cancel(deposit_intent_id)` + `deposit_status='released'` analog zu `verification-auto-cancel`.
- **`/api/confirm-cart` userId aus Stripe-Metadata** — Body-`userId` wurde direkt in `bookings.user_id` geschrieben. Jetzt: `intent.metadata.user_id` (gesetzt von checkout-intent) hat Vorrang. Wenn Body-userId gesetzt ist und nicht zur Stripe-Metadata passt → 403. Verhindert Loyalty-Counter-Abuse + Coupon-Laundering ueber fremde Accounts.
- **Coupon `target_user_email` + `once_per_customer` enforcement** in `confirm-cart` — Pre-Check vor RPC-Aufruf: wenn Coupon `target_user_email` hat, muss `r_email` (case-insensitive) matchen. `once_per_customer` prueft via Bookings-Count, ob der User/die E-Mail den Code schon mal genutzt hat. Bei Verletzung wird Buchung trotzdem durchgezogen (Geld eingegangen), aber Counter NICHT erhoeht + Admin-Notification.
- **`/api/admin/notifications/create` auf Owner-only beschraenkt** — Endpoint wurde nirgends im Code aufgerufen, ist aber nur ueber das `admin_token`-Cookie abgesichert (kein Permission-Check). Content-Mitarbeiter konnten dem Owner gefaelschte `payment_failed`-Pushes mit Phishing-Links schicken (mapping ueber `TYPE_TO_PERMISSION`). Jetzt: `getCurrentAdminUser()` + `me.role === 'owner'` Pflicht. Plus Whitelist auf bekannte Notification-Typen + Length-Caps auf title/message/link.
- **`cropImageForPlatform` Host-Allowlist** in `lib/meta/publisher.ts` — `media_urls` aus `social_posts` wurden ungefiltert via `fetch()` geladen. Content-Mitarbeiter konnten `["http://10.x.x.x/..."]` reinschreiben + den Server interne Adressen abfragen lassen, deren Antwort dann im public `blog-images`-Bucket landete. Neue `isAllowedSourceUrl()`: nur `https://`, kein Loopback/RFC1918, Suffix-Allowlist (Supabase, Unsplash, OpenAI-CDN, cam2rent.de).
- **`/api/admin/booking/[id]/send-email` Customer/Product-Name escaping** — Inline-HTML-Template interpolierte `booking.customer_name` und `booking.product_name` ohne Escape. `escapeHtml()`-Import aus `lib/email` hinzugefuegt + alle vier Stellen umgestellt (`customer_name`, `docNames`, `id`, `product_name`, `von`, `bis`).

**Bonus (Pre-existing Lint-Errors mitgefixt — CLAUDE.md verlangt 0 Errors vor Push):** ReelRenderStatus.tsx Zeile 282 (`"` zu `&bdquo;`/`&ldquo;`), checkout/page.tsx Zeile 1143 (`<a href="/">` zu `<Link href="/">`).

**Ausgelassen (Konfidenz < 8):** `auth/callback` x-forwarded-host (Proxy-Konfig-abhaengig), Cron-URL-Secret in Logs (bekannter TODO), PostgREST `.or()`-Interpolation des `user.email` (Supabase Auth validiert E-Mails restriktiv), `/api/admin/invoices/purchase-pdf` Pfad-Trust (laterale Lese-Primitive innerhalb finanzen-perm).

### Audit-Fixes (2026-04-25 Sweep 4 — uebriggebliebene Punkte)
Vier Themen, die nach Sweep 3 als „bewusst nicht gefixt" markiert waren, jetzt nachgezogen.

- **`fmtEuro`-Sweep (UI-Konsistenz)** — `lib/format-utils.ts` ist die einzige Quelle der Wahrheit fuer Euro-Formatierung. Alle ~14 verbliebenen `.toFixed(2).replace('.', ',') + ' €'`-Stellen ueber 11 Files (`app/admin/buchungen/{id,neu}`, `app/kameras/[slug]/{page,buchen}`, `app/konto/favoriten`, `app/set-konfigurator`, `app/vergleich`, `components/{ProductCard, ProductAccessorySets, SearchModal}`, `components/booking/SignatureStep`) durch `fmtEuro(...)` ersetzt. Lokale `fmt(n)`-Helper, die nur Komma-Konvertierung ohne `€` machen, blieben — sie sind semantisch verschieden.
- **Asset-Disposal Booking-Check (HIGH)** in `app/api/admin/assets/[id]/route.ts`: Bei Status-Wechsel auf `disposed`/`sold`/`lost` wird vor dem Update geprueft, ob die `unit_id` noch in einer aktiven Buchung (`confirmed`/`shipped`/`picked_up`) hängt. Wenn ja → 409 mit Buchungsnummer, sonst Update. Verhindert Datenkonsistenzbruch zwischen Anlagenverzeichnis (Status: weg) und Buchung (Vertrag verweist noch auf die Seriennummer).
- **User-Enumeration via `auth.admin.listUsers` ersetzt (HIGH, neue SQL-Migration)** — Migration `supabase/supabase-check-email-rpc.sql` legt eine `SECURITY DEFINER`-Funktion `public.check_email_exists(p_email)` an (nur fuer `service_role`-Grant). Stable, indexierbar, kein Daten-Leak. `app/api/auth/check-email` und `app/api/auth/express-signup` rufen jetzt zuerst die RPC auf und fallen nur dann auf den alten `listUsers`-Pfad zurueck, wenn die Funktion noch nicht existiert (Migration nicht durch). check-email Rate-Limit von 30/min auf 10/min reduziert.
- **Weekly-Report Memory-Schutz + Cron-Lock (MEDIUM)** in `lib/weekly-report.ts` + `app/api/cron/weekly-report/route.ts`: 4 unbeschraenkte Bookings/Invoices-Queries bekamen `.limit(2000)` als Safety-Net — bei normalem Betrieb < 100 Eintraege/Woche, der Cap schuetzt nur vor OOM bei Filter-Bug oder Datenexplosion. Plus `acquireCronLock('weekly-report')` damit Sonntag-18:30-Tick + Coolify-Redeploy nicht denselben Bericht zweimal verschicken.

**Go-Live TODO:** ~~SQL-Migration `supabase/supabase-check-email-rpc.sql` ausfuehren~~ ✓ (am 2026-04-25 ausgefuehrt, Datei nach `erledigte supabase/` verschoben).

### Security- & Reliability-Audit-Fixes (2026-04-25 Sweep 3)
Dritte Audit-Runde — Findings nach Sweep 2 verifiziert (manuelle Stichproben), Halluzinationen rausgefiltert. Falsch-Befunde: scrypt-N=1 (Agent verwechselte Format-Versions-Praefix mit Cost-Faktor — Node-Default ist N=16384, OWASP-konform), Auto-Cancel-Refund-Race (DB-Update kommt tatsaechlich VOR Stripe-Refund), NotificationDropdown Visibility-Reset (war schon implementiert).

- **Stripe-Webhook DB-Insert-Fehler nicht mehr stumm (CRITICAL)** in `app/api/stripe-webhook/route.ts`: bei `bookings.insert()`-Fehler nach erfolgreichem PaymentIntent (Geld eingegangen, aber DB-Insert scheitert) wird jetzt eine `payment_failed`-Admin-Notification erzeugt mit IntentID + Betrag + Fehler. Vorher: nur `console.error`, Stripe bekommt 200 zurueck, kein Retry, Buchung verloren.
- **Versand-Pack-Check atomar (CRITICAL)** in `app/api/admin/versand/[id]/check/route.ts`: UPDATE auf `pack_status='checked'` hat jetzt zusaetzlich `.eq('pack_status','packed')` + `.select('id')` → bei 0 Rows wird 409 zurueckgegeben. Vorher konnten zwei parallele Kontrolleure beide einen Check durchfuehren mit doppelten Foto-/Signatur-Daten. Selber Bug-Pattern wie der Sweep-2-UGC-Approve-Fix.
- **UGC-Reject atomar (HIGH)** in `app/api/admin/customer-ugc/[id]/reject/route.ts`: UPDATE mit `.eq('status','pending')` + 409 bei Race. Verhindert doppelten Storage-Remove + doppelte Mail bei Doppelklick.
- **Cron-Re-Entry-Lock-Helper (CRITICAL, neue Lib)** `lib/cron-lock.ts`: zentrale `acquireCronLock(name)` / `releaseCronLock(name)`-Pair, persistiert in `admin_settings.cron_lock_<name>` mit 15min Stale-Detection. Eingebaut in 5 Crons (`dunning-check`, `verification-reminder`, `verification-auto-cancel`, `awaiting-payment-cancel`, `social-publish`). Verhindert dass Coolify-Restart + Crontab-Tick parallel die selbe Mahn-/Storno-/Mail-Logik durchlaufen und dabei Mails / Stornos / Mahnungen duplizieren.
- **`Promise.allSettled` in social-publish-Cron (HIGH)** `app/api/cron/social-publish/route.ts`: vorher konnte ein Fehler in einer Phase (z.B. `processScheduleEntries`) die anderen (`processRetries`) mit-killen → Posts blieben in `failed`-Status haengen. Jetzt allSettled mit per-Phase-Logging.
- **damage-report Magic-Byte-Check (HIGH)** in `app/api/damage-report/route.ts`: vorher reichte `photo.type` (Client-MIME). Jetzt `isAllowedImage(buffer)` + `detectImageType` und Datei wird mit dem ECHTEN MIME ausgeliefert. Path-Traversal bleibt durch Whitelist-Mapping ausgeschlossen. `damage-photos`-Bucket nimmt nur noch JPEG/PNG/WebP/HEIC/GIF.
- **Signup-Rate-Limit per IP (HIGH)** in `app/api/auth/signup/route.ts`: vorher globaler In-Memory-Counter — 1 Angreifer konnte alle 3 Slots/h aufbrauchen und damit jeden legitimen Signup blockieren. Jetzt `rateLimit({ maxAttempts: 3, windowMs: 1h })` mit Bucket-Key `signup:${ip}` (nutzt den bestehenden `lib/rate-limit.ts`-Helper). **Obsolet seit 2026-05-14 (Supabase Pro):** Route `/api/auth/signup` ist gelöscht (war tot, nie vom Frontend aufgerufen), und das parallele 5/h-Limit auf `/api/auth/express-signup` ist ebenfalls entfernt. DoS-Schutz liegt jetzt vollständig auf Supabase Pro + den weiteren Pre-Checks der Express-Signup-Route (E-Mail-Existenz-Check, Sicherheits-Warnmail an Pre-Claim-Adressen, Passwort-/Adress-Validierung). Anti-E-Mail-Enumeration `/api/auth/check-email` (10/min) bleibt aktiv.
- **N+1 in 3 Admin-APIs behoben (HIGH)**:
  - `/api/admin/buchhaltung/invoices`: 1 Bookings-Lookup pro Rechnung → 1 Bulk `in('id', ids)` + Memory-Map.
  - `/api/admin/buchhaltung/open-items`: 2 Lookups pro Rechnung (Bookings + Dunning) → 2 Bulk-Queries + 2 Memory-Maps. Zusaetzlich `select('*')` auf Spaltenliste reduziert.
  - `/api/admin/nachrichten`: 1 Last-Message-Lookup pro Conversation → 1 Bulk-Query mit `ORDER BY created_at DESC`, dann erste Zeile pro `conversation_id` als neueste interpretiert.
- **EnvModeBadge Backoff (MEDIUM)** `components/admin/EnvModeBadge.tsx`: pollt nicht mehr stumpf alle 60s, sondern verdoppelt das Intervall bei API-Fehlern (60→120→240→480 s) und pausiert bei `document.visibilityState === 'hidden'`. Bei Tab-Visibility-Wechsel wird Backoff resettet + sofort neu geladen. Verhindert 60 unnoetige Requests/h pro Admin-Tab bei Supabase-Outage.
- **UI-Sweep**: `app/admin/social/plan/page.tsx` 3 Stellen (`zuruecksetzen`, `haengen`, `laeuft`), `components/InstallPrompt.tsx` (`Schliessen`, plus Dark-Mode-Klassen), `components/admin/MediaLibraryPicker.tsx` (`Schliessen`), `app/kameras/[slug]/buchen/page.tsx` (aria-label `erhoehen`), `app/registrierung/page.tsx` (`zuruecksetzen`), `components/admin/HaftungContent.tsx` 3 Stellen (`bg-white` + Border ohne `dark:`-Pendant).

### Security- & Reliability-Audit-Fixes (2026-04-25)
Zweite Audit-Runde nach 04-20-Sweep. Vier parallele Agents (Security/Performance/UI/Reliability) auf dem aktuellen Production-Stand, Findings verifiziert.

- **API-Permission-Enforcement (CRITICAL)**: Bisher schuetzte die Middleware nur die UI-Routen `/admin/*` per `requiredPermission()`. Die `/api/admin/*`-APIs liefen nur gegen `checkAdminAuth()` — d.h. ein Mitarbeiter mit `tagesgeschaeft`-Permission konnte via direktem API-Aufruf jede Buchhaltungs-/Anlagen-/Mitarbeiter-Route nutzen, weil die Sidebar nur die UI-Eintraege versteckt hat. Fix: Neue Tabelle `API_PATH_PERMISSIONS` in `middleware.ts` spiegelt die UI-Permissions auf API-Pfade, der API-Block prueft Session-Permissions vor `NextResponse.next()`. Legacy-ENV-Token bekommt weiter alle Rechte (Bootstrap), Sonderpfade (`/me`, `/notifications`, `/push`, `/dashboard-data`, `/availability-gantt`) bleiben fuer alle Admins offen.
- **Resend-Send-Errors werden geprueft (CRITICAL)** in `lib/email.ts`: `resend.emails.send()` liefert bei Rate-Limit/ungueltiger Adresse/Outage `{data: null, error}` und wirft NICHT — bisher wurde der Fall stillschweigend als „sent" geloggt. Jetzt `if (result.error) throw new Error(...)`, bestehender catch loggt `status: 'failed'`.
- **Stripe-Webhook nutzt `Promise.allSettled` (CRITICAL)**: Beide `Promise.all([...]).catch(...)`-Stellen in `app/api/stripe-webhook/route.ts` haben einen Mail-Fehler den anderen Send maskieren lassen und am Ende ohne Forensik geendet. Jetzt allSettled mit per-Send-Logging.
- **PATCH employees invalidiert Sessions (HIGH)** in `app/api/admin/employees/[id]/route.ts`: Bei `is_active=false`, Passwort-Wechsel, Rolle- oder Permission-Aenderung wird `deleteAllSessionsForUser()` aufgerufen, bisher nur in DELETE. Ein deaktivierter Mitarbeiter kann jetzt nicht mehr 7 Tage mit alter Session weiterarbeiten.
- **Magic-Byte-Check in `social/upload-image` (HIGH)**: Der `blog-images`-Bucket ist oeffentlich. Bisher reichte `file.type.startsWith('image/')` (Client-MIME). Jetzt `detectImageType(buffer)` vor Upload + content-type aus echtem Format.
- **Reels-Approve nur nach Render-Fertigstellung (HIGH)** in `app/api/admin/reels/[id]/approve/route.ts`: Whitelist-Check gegen `status` (`rendered|pending_review|approved|scheduled|failed|partial`) + `video_url`-Check. Verhindert Meta-API-Fehler im Publish-Cron.
- **UGC-Approve atomar (MEDIUM)** in `app/api/admin/customer-ugc/[id]/approve/route.ts`: `UPDATE` mit zusaetzlichem `.eq('status','pending')` + `select` → bei Race (Doppelklick) wird der zweite Call mit 409 abgewiesen statt einen zweiten Coupon zu erstellen.
- **N+1 in 4 Cron-Routen behoben**:
  - `cron/dunning-check`: 2 SELECTs pro Invoice → 1 Bulk-Load + Memory-Lookup
  - `cron/auto-cancel`: UPDATE pro Buchung → ein Bulk-UPDATE
  - `cron/reminder-emails`: `email_log.insert` pro Mail → Batch-Insert pro Job
  - `cron/depreciation`: SELECT pro Asset×Monat → Bulk-Load aller `source_id` + Memory-Set
- **`fetch().ok`-Check** ergaenzt in `cron/blog-generate` (DALL-E-Bild-Download) und `rental-contract/[bookingId]` (Storage-PDF-Download). Vorher: 404 fuehrte zu leerem/korruptem Buffer.
- **`reels-publish` Plausibilitaets-Check**: Reels mit `scheduled_at > 7 Tage in der Vergangenheit` (Tippfehler-Schutz) werden auf `status='failed'` gesetzt statt sofort publiziert.
- **PostgREST `.or()`-Sanitizer** `lib/search-sanitize.ts`: User-Input fuer Suche wird vor Interpolation in `.or('col.ilike.%X%,col2.ilike.%X%')` von Komma/Klammern/Backslash/Steuerzeichen gesaeubert + auf 100 Zeichen gecappt. Verhindert Filter-Injection (zusaetzliche `and(...)`-Bloecke) und DB-Last bei 10k-Char-Inputs. Eingebaut in: `audit-log`, `email-log`, `blog/posts`, `buchhaltung/invoices` (+export).
- **UI-Sweep**: 100vh→100dvh in 5 Anlagen-/Einkauf-Seiten (iOS-Safari Adressleisten-Bug), `text-sm`→`text-base` in Mitarbeiter-Form-Inputs (iOS-Auto-Zoom), Umlauten-Fixes in `/admin/anlagen`, `/admin/einkauf/upload`, `/admin/social/{neu,posts/[id],plan}` und `/kamera-finder` (Customer-UI: 9 Stellen `moechte`/`hauptsaechlich`/`Gehaeuse`/`Aufloesung`/`Atmosphaere`/`Spritzwassergeschuetzt`/`Guenstig`/`verfuegbar`), `EUR`→`€` und `inputMode="decimal"` in Anlagen-/Einkauf-Forms.
- **`public/robots.txt`** angelegt — verbietet Crawl von `/admin/`, `/api/`, `/checkout`, `/konto/`, `/auth/`, `/login`, `/umfrage/`. Verlinkt Sitemap.

### Security- & Performance-Audit-Fixes (2026-04-20)
Umfassendes Audit mit paralleler Agent-Analyse (Security/Code-Quality/Performance/Business-Logic). Alle Findings (außer `TEST_MODE` — Go-Live-Blocker, wird am 01.05. gekippt) wurden behoben:

- **Prompt-Injection-Sanitizer** `lib/prompt-sanitize.ts` — neutralisiert User-Input vor Einbau in System-Prompts: Backticks, Injection-Sequenzen (`ignore previous instructions`, `<|...|>`, `system:`), Control-Chars, Längen-Cap. Angewendet in [blog/generate](app/api/admin/blog/generate/route.ts) (`topic`, `keywords`, `referenceProducts`) + [meta/ai-content.ts](lib/meta/ai-content.ts) (Template-Variablen).
- **Magic-Byte-Check** `lib/file-type-check.ts` — prüft echte Binär-Signatur (JPEG/PNG/WebP/HEIC/GIF), Client-MIME wird ignoriert. Angewendet in [upload-id](app/api/upload-id/route.ts), [product-images](app/api/product-images/route.ts), [set-images](app/api/set-images/route.ts).
- **Preis-Plausibilitätsprüfung** — zwei-stufig: [checkout-intent](app/api/checkout-intent/route.ts) blockt präventiv, [confirm-cart](app/api/confirm-cart/route.ts) prüft `intent.amount` (echte Stripe-Wahrheit) gegen server-berechneten Basispreis aus DB (`calcPriceFromTable`). 70 % Rabatt-Puffer. Fängt Client-Manipulation (z.B. `amountCents: 100` statt 50.000).
- **Admin-Cookie `sameSite: 'strict'`** in [login](app/api/admin/login/route.ts:86) + [logout](app/api/admin/logout/route.ts) — CSRF-Surface geschlossen.
- **Unit-Assignment Fallback entfernt** in [lib/unit-assignment.ts](lib/unit-assignment.ts) — RPC `assign_free_unit` ist Pflicht; Fehler wirft jetzt sauber, statt in race-anfällige Alt-Logik zu fallen (`.catch()` der Aufrufer fangen's).
- **Rate-Limit Hard-Cap** [lib/rate-limit.ts](lib/rate-limit.ts) — Map begrenzt auf 10k Einträge (FIFO-Eviction), schützt gegen IP-Rotation-DoS des In-Memory-Stores.
- **test-email Rate-Limit** [test-email](app/api/admin/test-email/route.ts) — 10/min pro IP als Defense-in-Depth falls Admin-Cookie kompromittiert.
- **Gantt-API N+1 Fix** [availability-gantt](app/api/admin/availability-gantt/route.ts) — 3× `.filter()` in Produkt-Loop → Gruppen-Maps in O(n). Zubehör/Set-Auflösung: eine Pass statt `accessories × bookings × setItems`.
- **Hot-Path `.select('*')`** → Spaltenlisten in [admin/kunden](app/api/admin/kunden/route.ts) (Ausweis-Bilder nicht mehr in Liste), Gantt `product_units`.
- **DB-Indizes** `supabase-performance-indizes.sql` — 8 `CREATE INDEX CONCURRENTLY IF NOT EXISTS` (bookings.user_id, bookings.created_at, bookings(product_id, rental_from, rental_to), email_log.booking_id, blog_posts(status, created_at), social_posts(status, scheduled_at), waitlist_subscriptions.product_id, rental_agreements.booking_id).

### Mitarbeiterkonten + granulare Permissions (Stand 2026-04-24)
Zwei Login-Arten für den Admin-Bereich: weiterhin das Master-Passwort (ENV `ADMIN_PASSWORD`, virtueller „Owner" mit allen Rechten) als Bootstrap/Notfall-Zugang — ODER E-Mail+Passwort eines in der DB hinterlegten Mitarbeiters. Der Admin entscheidet pro Mitarbeiter, welche Bereiche sichtbar sind.

- **DB-Migration `supabase/supabase-admin-users.sql`** (idempotent): Tabellen `admin_users` (id, email UNIQUE, password_hash, name, role `owner|employee`, permissions JSONB, is_active, last_login_at, created_by) + `admin_sessions` (token PRIMARY KEY, user_id FK, expires_at, last_used_at, user_agent, ip_address). RLS aktiviert (nur Service-Role).
- **Passwort-Hashing:** Node-`crypto.scrypt` mit 16-Byte-Salt und 64-Byte-Hash. Format: `scrypt$1$<salt-hex>$<hash-hex>`. Kein zusätzliches Paket nötig.
- **Lib `lib/admin-users.ts`:** CRUD + `hashPassword`, `verifyPassword`, `createSession`, `getUserBySession`, `deleteAllSessionsForUser`, `legacyEnvUser()`, `hasPermission()`, `requiredPermissionForPath()`. Änderung an Rolle/Permissions/Passwort oder Deaktivierung invalidiert alle Sessions des Users automatisch.
- **9 Permission-Keys:** `tagesgeschaeft`, `kunden`, `katalog`, `preise`, `content`, `finanzen`, `berichte`, `system`, `mitarbeiter_verwalten`. Owner haben immer alle. Leeres Permission-Array = Mitarbeiter sieht nur Dashboard.
- **`lib/admin-auth.ts`** liefert `getCurrentAdminUser()` (Session-Token-Lookup ODER Legacy-Hash — timing-safe) und `currentUserHasPermission(perm)`. `checkAdminAuth()` bleibt als Boolean-Alias erhalten — alle bestehenden API-Routen laufen weiter.
- **Login-API `/api/admin/login`:** akzeptiert `{ loginId? | email? | username?, password, totpCode? }`. Mit Login-ID → enthält `@` → E-Mail-Lookup, sonst Username-Lookup → scrypt-Verify + Session-Cookie `sess_<random>`. Ohne Login-ID → Legacy-ENV-Passwort (mit 2FA). Beide setzen `admin_token`-Cookie mit `sameSite: 'strict'`. Legacy-Cookie weiterhin 24h (aus 04-20-Audit), Session-Cookie 7 Tage. Rate-Limit 5/15 Min pro IP. Username-Spalte (case-insensitive Unique-Index) auf `admin_users`, optional pro Account.
- **Logout** löscht bei Session-Tokens auch den DB-Eintrag (Session-Revocation).
- **Middleware** prüft Cookie: Session-Token → DB-Lookup (60s-Cache mit LRU-Eviction bei 500 Einträgen) → Permission-Check pro Admin-Pfad via `PATH_PERMISSIONS`-Tabelle. Bei fehlender Berechtigung Redirect auf `/admin?forbidden=<perm>`. Legacy-Token hat weiterhin alle Rechte. Legacy-Vergleich nutzt edge-kompatibles `safeStringEqual` (konstanzzeit).
- **Admin-UI `/admin/einstellungen/mitarbeiter`:** Liste aller Accounts mit Rolle-Badge, Permissions als Pills, letzter Login. Anlegen: Name+E-Mail+Passwort+Rolle+Permissions-Grid (Toggle-Karten mit Hinweistext). Bearbeiten: alles änderbar + optional neues Passwort. Löschen mit Bestätigung. Schutzschranken: nur Owner können Owner ernennen, letzter aktiver Owner kann nicht gelöscht/herabgestuft/deaktiviert werden, User kann sich nicht selbst löschen, der virtuelle `legacy-env`-User kann nicht angefasst werden.
- **Sidebar** holt `/api/admin/me` und filtert alle Nav-Items nach Permissions (Gruppen-Header werden komplett ausgeblendet, wenn keine Items sichtbar sind — z.B. ganze „Finanzen"-Sektion verschwindet für Mitarbeiter ohne `finanzen`-Permission). Dashboard sieht jeder eingeloggte Admin.
- **Audit-Log** schreibt ab jetzt den tatsächlichen `admin_user_id` + `admin_user_name` der eingeloggten Session in `admin_audit_log`. Spalten-Mapping (`details` statt `changes`, IP im JSONB) ist damit auch mit eingeloggtem User korrekt.
- **APIs:** `GET /api/admin/me`, `GET/POST /api/admin/employees`, `PATCH/DELETE /api/admin/employees/[id]`. Alle geschützt durch `hasPermission(me, 'mitarbeiter_verwalten')`.
- **Go-Live TODO:** `supabase-admin-users.sql` ausführen → unter `/admin/einstellungen/mitarbeiter` ersten echten Owner anlegen → Mitarbeiter als `employee` mit gewünschten Bereichen. Das ENV-`ADMIN_PASSWORD` bleibt als Notfall-Login aktiv und sollte auf einen zufälligen, unbekannten Wert gedreht werden, sobald echte Owner-Accounts existieren.

### Mobile-Fixes (2026-04-17)
- **Viewport-Export** in `app/layout.tsx`: `device-width`, `initialScale: 1`, `viewportFit: 'cover'` (iOS Safe-Area aktiv) — Next.js 15 Pattern.
- **CookieBanner z-[60]** + `padding-bottom: calc(1rem + env(safe-area-inset-bottom))`: liegt jetzt über CompareBar, iOS Home-Indicator überlagert nicht mehr.
- **CompareBar safe-area-inset-bottom**: Content verschwindet nicht mehr hinter iOS Home-Indicator.
- **Checkout-Inputs** `text-sm` → `text-base` (16px): verhindert iOS Safari Auto-Zoom beim Input-Fokus.
- **ProductCard Favoriten-/Vergleich-Buttons** `p-1.5` → `p-2.5`: Touch-Targets jetzt ~44px (Apple HIG).

### UI-Darstellungs-Sweep (2026-04-21)
Systematischer Sweep ueber Admin- und Kundenkonto-UI nach Darstellungsfehlern. Gefixt:
- **Status-Badges deutsch**: Dashboard-Widgets (Letzte Buchungen + Aktivitaets-Feed) + Buchungs-Liste + Kunden-Detail + Kundenkonto-Buchungen hatten unvollstaendige Status-Maps. Zeigten Rohwerte wie `picked_up`, `pending_verification`, `awaiting_payment`, `returned`. Alle Maps auf die DB-Enum-Werte vervollstaendigt.
- **Kaution-Badge**: `DepositBadge` in Buchungsdetails kannte `held/released/captured`, aber nicht den DB-Default `none` + `pending`. Ergaenzt.
- **Waitlist-Quelle**: Spalte „Quelle" in `/admin/warteliste` zeigte `card`/`detail` roh. Neu: `sourceLabel()` → „Produktkarte" / „Detailseite".
- **Zahlenformat de-DE**: `toFixed(2) + ' €'` in sichtbarer UI durch `fmtEuro`/`formatCurrency` ersetzt (Zubehör-Liste, Sets-Liste, Analytics-Kundenwerte, Versand-Drucken, komplettes Manuelle-Buchung-Formular). Vorher „49.90 €", jetzt „49,90 €". API-Notizen bleiben unberuehrt.
- **„einm." → „einmalig"** im Zubehoer-Badge — konsistent zu Sets.
- **ae/oe/ue → echte Umlaute** in sichtbaren UI-Strings: Social-Themen-Placeholder „Saetze" → „Sätze", Social-Plan-Tooltip „zuruecksetzen" → „zurücksetzen", MediaLibraryPicker-Modal „waehlen" → „wählen".
- **Slug-Regex-Bug**: `toSlug()` in `/admin/blog/themen` hatte `/[aeAE]/g` (matcht a/e/A/E statt Umlaute). Aus „Action-Kamera" wurde „aectioen…-kaemeraer". Korrigiert auf `/[äÄ]/`, `/[öÖ]/`, `/[üÜ]/`.
- **Bewusst NICHT geaendert**: Das Wort „Versicherung" in AGB/Haftungsbedingungen/FAQ — dort ist es rechtlich zwingend („cam2rent ist KEINE Versicherung"). CLAUDE.md verbietet das Wort nur als Bezeichnung der Haftungsoptionen.

### E-Mail-Protokoll + Aktivitätsprotokoll-Fix (Stand 2026-04-22)
- **Kritischer Bug in `lib/audit.ts`**: Die Funktion schrieb in die Spalten `changes` + `ip_address`, die im DB-Schema (`admin_audit_log`) **nicht existieren** — die Tabelle hat stattdessen `details` (JSONB). Supabase-Insert schlug still fehl (try/catch schluckte den Fehler). Dadurch blieb das Aktivitätsprotokoll seit jeher leer, obwohl 15+ Routen `logAudit()` aufriefen. **Fix:** Mapping auf `details`, IP wird zusätzlich ins `details`-JSON aufgenommen. Fehler werden jetzt als `console.error` geloggt.
- **E-Mail-Protokoll TYPE_LABELS** vervollständigt um alle tatsächlich versendeten E-Mail-Typen: `payment_link`, `contract_signed`, `manual_documents`, `weekly_report`, `verification_reminder`, `verification_auto_cancel`, `auto_cancel`, `auto_cancel_payment`, `review_reward_coupon`, `test`. Vorher wurden diese als Rohwert ("payment_link") angezeigt.
- **Aktivitätsprotokoll ACTION_LABELS** auf das tatsächlich verwendete **Dotted-Naming** erweitert (`booking.cancel`, `invoice.mark_paid`, `credit_note.approve`, `expense.create`, `stripe.sync_run`, `reel.publish`, `env_mode.change`, ...). Legacy-Unterstrich-Namen bleiben als Fallback. Neuer Helper `humanizeAction()` erzeugt lesbares Fallback-Label für unbekannte Aktionen (`foo.bar_baz` → „foo · bar baz"). ENTITY_LABELS um `invoice`, `credit_note`, `dunning`, `expense`, `stripe`, `reel`, `env_mode` ergänzt.
- **Neue Audit-Logs instrumentiert in:**
  - `PATCH /api/admin/booking/[id]` — erkennt automatisch `booking.cancel`, `booking.verification_gate`, `booking.email_updated`, `booking.update`
  - `DELETE /api/admin/booking/[id]` → `booking.delete`
  - `POST /api/admin/verify-customer` → `customer.verify` / `customer.reject_verification`
  - `POST /api/admin/anonymize-customer` → `customer.anonymize`
  - `POST /api/admin/kunden/blacklist` → `customer.block` / `customer.unblock`
  - `POST /api/admin/env-mode` → `env_mode.change` (Inline-Insert ersetzt durch `logAudit()`-Helper, da Inline-Insert denselben Spaltennamen-Bug hatte)
  - `POST /api/admin/settings` → `settings.update` (transiente Status-Keys wie `social_plan_job` sind von der Protokollierung ausgenommen)

### Korrektheits-Audit — 100 % gelesen, alle echten Bugs gefixt (Stand 2026-08-01)
Vollständiger, tatsächlich gelesener Korrektheits-Audit des kompletten Codes
(21 Domänen-Slices, adversariale Verifikation, Abgleich gegen die bewussten
CLAUDE.md-Trade-offs). Ergebnis-Report liegt als **`AUDIT.md`** im Repo-Root
(14 HOCH, ~12 MITTEL, ~32 NIEDRIG, mit Datei:Zeile · Fehlerszenario · Verdikt +
Abdeckungs-Matrix). Danach **alle echten Code-Bugs** in einem Rutsch gefixt (8
parallele Cluster, disjunkte Datei-Sets, zentral `tsc`+`eslint`=0 Fehler, alle
20 Vitest-Suites/350 Tests grün). Rein code-seitig — **keine neue Migration**
nötig; bewusste Trade-offs, Consent-Wortlaut und DB-Rechtstexte bewusst außen vor.

**HOCH (geldrelevant):**
- **EÜR + DATEV zogen nicht alle Rabatte ab** (`reports/euer/route.ts`,
  `datev-export/route.ts` + `preview-rows`): EÜR ignorierte `early_bird_discount`
  + `special_discount`, DATEV zusätzlich `duration_discount`+`loyalty_discount` →
  Umsatz/Gewinn überzeichnet (Steuer zu hoch, §19-Grenze inflationiert). Jetzt
  ziehen beide Reports **alle 5 Rabattarten + `refund_amount`** ab. Beide Selects
  mit defensivem Spalten-Strip-Retry.
- **EÜR-Ausgaben ohne `deleted_at`-Filter** → soft-gelöschte Ausgaben minderten
  weiter den Gewinn. `.is('deleted_at', null)` ergänzt.
- **Neue-Welt-AfA fehlte komplett in EÜR + DATEV** (`afa_buchungen` wurde von
  keinem Report gelesen) → Abschreibungsaufwand fehlte, Gewinn überzeichnet. Beide
  Reports erfassen sie jetzt (via `assets_neu!inner`-Join, is_test über das Asset,
  Hybrid-Fallback `assets`). Keine Doppelzählung — alte Welt läuft über
  `expenses.category='depreciation'`, ein Asset lebt in genau einer Welt.
- **`confirm-cart` E-Mail + Mietvertrag-PDF rechneten roh neu** und ignorierten
  Sonderkondition/Frühbucher-Skalierung → Rechtsdokument zeigte falschen (höheren)
  Betrag. Jetzt werden die **tatsächlich persistierten** (Stripe-abgeleiteten)
  Gruppenwerte pro Buchung in einer Map gehalten und im `after()`-Block für
  Vertrag + Mail verwendet.
- **`stripe-webhook handleCartBooking` speicherte unskalierte Rabatte** + lud
  `product_discount` nicht → Report-Umsatz war race-abhängig (Webhook-Sieger vs.
  confirm-cart). Jetzt alle Rabatte gegen den Stripe-Betrag skaliert + gemergt,
  `verifyAmountConsistency` prüft bewusst weiter die ROHEN gemeldeten Werte.
- **`booking_edit` (Bestellbearbeitung) forderte ausgehandelte Rabatte als
  Phantom-Nachzahlung** zurück → `early_bird`/`special` jetzt im Recompute
  berücksichtigt + fortgeschrieben.
- **`confirm-extension` verschluckte eine echte zweite Verlängerung**: Guard
  `.is('extension_payment_intent_id', null)` griff nur beim 1. Mal → Kunde zahlte
  `pi_B`, keine Verlängerung, **kein Refund** („Bereits verlängert"). Guard jetzt
  pi-spezifisch (`.or(is.null, .neq.<pi>)`) — Same-pi-Race bleibt idempotent
  abgefangen.
- **Checkout-Overcharge bei `not_combinable`-Coupon** (`app/checkout/page.tsx`):
  Coupon-Basis war bereits um den (danach genullten) Auto-Rabatt gekürzt → z. B.
  83 € statt 80 €. Basis jetzt `cartTotal − productDiscount`.
- **`daily-report`-Cron zeigte dauerhaft 0 € Umsatz** — falscher Spaltenname
  `total_price` (heißt `price_total`). Korrigiert.
- **Zwei divergierende WBW-Formeln** (`lib/inventar/wiederbeschaffungswert.ts`
  ohne Tages-Cut vs. `lib/replacement-value.ts` mit Tages-Cut) → Inventaransicht
  ≠ Mietvertrag/Haftungs-Box (Off-by-one-Monat). `computeWBW`/`explainWBW` nutzen
  jetzt dieselbe `monthsElapsedSince`-Semantik (UTC + Tages-Cut). Missing-Value
  (null = „Nicht gesetzt") unverändert.
- **Haftungsoption im Vertrag aus Preis geraten** (`generate-contract.ts`) →
  Basis-Haftungsschutz ab 15 Tagen (Preis ≥25 €) fälschlich als „Premium"
  ausgewiesen. Alle Aufrufer setzen `haftungOption` jetzt explizit aus
  `booking.haftung` (standard→Basis / premium→Premium / none→Ohne); Preis-Heuristik
  nur noch Fallback.
- **Harte Überbuchungssperre ohne Namens-Fallback** (`camera-availability-check.ts`)
  → gemischt-modellige Legacy-Buchungen (`cameras`=NULL) passierten die Sperre,
  obwohl der Kalender belegt zeigte. Dritter Loader (`product_name ilike` +
  `neq product_id`) + `cameraBelongsToThisProduct` (Name vor `product_id`) ergänzt
  — spiegelt jetzt den Kunden-Kalender.
- **Inventar-Löschung ließ `available_qty` überhöht** (`admin/inventar/[id]`):
  `deleteMirror` synct intern noch bei existierender Zeile → nach `.delete()` wird
  `syncAccessoryQty` erneut aufgerufen (accessory_id vorher via `migration_audit`
  aufgelöst).
- **Regressionstest-Falle** (`widerruf-consistency.test.ts`): der generierte
  Rechtstext-Fallback `lib/legal/generated-fallbacks.ts` (nach `npm run sync:legal`)
  enthält die VVG-Pflichtnegation → in `VERSICHERUNG_ALLOWLIST` mit Begründung
  aufgenommen (Test brach sonst deterministisch).

**MITTEL:**
- **Inventar-Bestandszählung** (`sync-accessory-qty.ts` + recovery + resync-qty):
  `!= 'ausgemustert'` → `IN ('verfuegbar','vermietet')`, damit
  `wartung`/`defekt`/`ausgemustert` NICHT als verfügbar zählen (Legacy-Semantik).
- **USt-Vorbereitung** zieht jetzt `refund_amount` ab (Konsistenz zur EÜR).
- **EÜR + USt** schließen `awaiting_payment`/`pending_verification` aus dem Umsatz
  aus (Zuflussprinzip §4(3) EStG — Geld noch nicht geflossen).
- **Stripe is_test tester-bewusst** (`import-fees` + `stripe-sync.ts`): `is_test`
  der gematchten Buchung statt globalem Modus → Tester-Gebühr nicht mehr als
  Live-Ausgabe.
- **Set-Preis-Default vereinheitlicht** (neuer `lib/set-price.ts`): Admin-Neu-
  Buchung nutzte `?? 'perDay'`, Kunde/Verify `?? 'flat'` → bei NULL-`pricing_mode`
  100 € vs. 20 €. Jetzt überall `flat`-Default über einen Helper.
- **Auslastung ohne is_test + ohne echten Zeitraum** (`camera-utilization.ts`):
  optionaler `{isTest, from, to}`-Param; Analytics/Dashboard übergeben Modus +
  bei `range='custom'` den echten Zeitraum. Signatur rückwärtskompatibel
  (3. Aufrufer `utilization/route.ts` unberührt).
- **reels-generate wertete Render-Fehler als Erfolg** → `status==='failed'` setzt
  die Plan-Zeile jetzt auf error (kein generated/scheduled/Push).
- **social-generate Auto-Pfad ohne Saison-Skip** → `isTopicOutOfSeason` + `postDate`
  an `generateCaption` (wie der manuelle Pfad).
- **Survey-Reward-Coupon-Race** → deterministischer Code `DANKE-<bookingId>` +
  23505-Idempotenz-Fallback (kein Doppel-Gutschein), keine Migration.
- **Middleware-Permission-Lücken** (`combined-labels`, `damage-attachment-url`,
  `accessory-part-images`, `/admin/content`) gemappt; `/admin/schaeden`-Sidebar-Perm
  auf `tagesgeschaeft` angeglichen.
- **Storno-Kanten** (`cancel-booking` Self-Service legt jetzt Stornierungsbeleg an
  + setzt Originalrechnung `cancelled`; Re-PATCH auf bereits stornierter Buchung
  bricht idempotent ab; `resend-cancellation` Existenz-Guard gegen Doppel-Gutschrift).

**NIEDRIG (Auswahl):** Reformationstag (31.10.) fälschlich als Berliner Feiertag
entfernt (`german-holidays.ts`); `calcPriceFromTable` liefert bei zu kurzer
`priceTable` keinen stillen 0-€-Preis mehr; `invoice-versions`-fingerprint
enthält `early_bird`/`special`; Funnel „bezahlt" ohne `awaiting_payment`; CSV-Labels
dynamisch statt „heute"; `send-email`/`reminder-emails` mit `is_test`+Test-Redirect+
`result.error`-Prüfung; `update-booking-status` ohne `cancelled` in der Whitelist
(Storno nur über den Nebenwirkungs-Pfad); Blog-View-Increment aus dem
GET-`[slug]`-Endpoint entfernt (keine curl-Inflation); DST-feste Puffer-/Frist-Fenster
via `toIsoDate`/`berlinDaysUntil`/`getBerlinDateString`; Reels-Voice-`afade`-out;
IG-Post nur mit Bild; `coupon_race`-Icon.

**Bewusst NICHT geändert (separat / Nutzer-Entscheidung):** dokumentierte
Trade-offs (Postpone-Zubehör-Check, CSV-Minus-Text, 4× Netto-Herausrechnung,
`refund_amount`+`price_total`-Doppelabzug-Falle), Consent-Banner-/Cookie-Richtlinie-
Wortlaut, DB-Rechtstexte (§312g-DB, `sync:legal`-Ausführung), Set-Konfigurator-
Rabatt (Feature), reine Doku-Divergenzen. Details siehe `AUDIT.md` + REFUTED-Abschnitt.

**Zwei vorbestehende Lint-Errors mitgeräumt** (nicht Audit-Findings, aber blockten
das „0 Errors"-Gate): `<a>`→`<Link>` in `admin/buchhaltung/page.tsx`, gerades `"`
in `reels/einstellungen/page.tsx`, unused `_req` in `inventar/code-segmente`.

### Reliability-Audit Welle 1 (2026-05-08)
Erster Tech-Debt-/Reliability-Pass mit `engineering:tech-debt` + `engineering:code-review`-Mindset, fokussiert auf Race-Conditions, Idempotenz und tote Code-Pfade. Drei parallele Explore-Agents (Performance, Dead/Duplicate-Code, Reliability-Gaps) haben konkrete Findings ausserhalb der Sweep-5-9-Befunde aufgespuert.

- **`social-generate` Cron-Lock**: `acquireCronLock('social-generate')` ergaenzt — Sweep 8 hat 6 andere Crons gelockt, dieser hier hatte nur das alte manuelle Stale-Lock-Pattern via `social_generation_status`. Bei Coolify-Restart + Cron-Tick konnten doppelte `social_posts`-Drafts mit gleichem `scheduled_at` entstehen. Body in `runGeneration(req)` ausgelagert, Lock im try/finally drumherum.
- **`mark-paid` Status-Guard**: `app/api/admin/buchhaltung/invoices/[id]/mark-paid` UPDATE jetzt mit `.eq('payment_status', invoice.payment_status).select('id').maybeSingle()` — bei Doppelklick zwei Admins parallel bekommt einer 200, der andere 409 statt zwei Audit-Log-Eintraegen + zwei Quittungsmails. Plus: Idempotenz-Path bei `payment_status==='paid'` returnt sofort 200.
- **`dunning/bulk` Status-Guard**: Reihenfolge umgedreht — erst atomarer Invoice-UPDATE auf `overdue` mit `.eq('status', inv.status).eq('payment_status', inv.payment_status).select('id').maybeSingle()`, dann Mahn-Notice-Insert. Vorher konnte ein zwischenzeitlich bezahlter Invoice (`mark-paid` parallel) trotzdem auf `overdue` zurueckgezogen werden + falsche Mahnung erzeugt.
- **`credit-notes/approve` Amount-Cap (Defense-in-Depth)**: Sweep 7 #18 hat den Cap beim ANLEGEN gefixt. Beim APPROVE jetzt zusaetzlich Pre-Refund-Check `SUM(other approved/sent CNs) + this.gross_amount <= booking.price_total + 0.01`. Bei Ueberschreitung wird CN-Status auf `pending_review` rollbacked und 422 zurueckgegeben, **vor** dem Stripe-Refund-Call. Schuetzt vor manuellem DB-Edit zwischen Insert und Approve.
- **`claim-guest-bookings` komplett entfernt**: Route + AuthProvider-Aufruf. Sweep 6 hatte die Route auf no-op gesetzt (Express-Signup-Hijack-Vehikel), aber `AuthProvider.tsx` rief sie nach jedem Login + USER_UPDATED weiterhin auf — toter Round-Trip pro Auth-Wechsel. Gastbuchungen werden jetzt vom Admin manuell unter `/admin/buchungen/[id]` zugewiesen (Hinweis war seit Sweep 6 in CLAUDE.md, Aufruf hat es nicht gemerkt).
- **Pure-Function-Tests**: Vitest-Suite fuer die zwei kritischsten Lib-Funktionen unter `lib/inventar/__tests__/wiederbeschaffungswert.test.ts` (16 Tests, deckt den vollen Entscheidungsbaum ab: Override → null → linear → Floor) und `lib/buchhaltung/__tests__/beleg-utils.test.ts` (18 Tests fuer `sanitizePosition`-Clamps und Defaults). Format analog `lib/accounting/__tests__/{tax,dunning,reconciliation}.test.ts`.

**Additive Folge (Welle 1.5, 2026-05-08)** — keine Code-Pfad-Aenderungen, nur neue Files:
- **Tests fuer 4 weitere Pure-Function-Libs**: `lib/__tests__/depreciation.test.ts` (24 Tests fuer monatliche AfA-Rate, monthsBetween, Zeitwert-Berechnung mit Restwert-Floor, pendingDepreciationMonths-Catchup, isFullyDepreciated). `lib/__tests__/timezone.test.ts` (18 Tests fuer Berlin-Offset Sommer/Winter, getBerlinDateString, getBerlinHour, utc↔local Round-Trip). `lib/__tests__/csv.test.ts` (20 Tests fuer Formula-Injection-Schutz `=`/`+`/`-`/`@`/TAB/CR + RFC4180-Quoting + BOM). `lib/__tests__/url-allowlist.test.ts` (28 Tests fuer alle 6 SSRF-Allowlist-Helpers inkl. RFC1918, Cloud-Metadata, IPv6-Loopback). Insgesamt 90 neue Tests.
- **DB-Indizes-Migration** unter `supabase/supabase-tech-debt-indizes.sql` (additiv, idempotent, manuell auszufuehren). Drei neue Indizes: `invoices(is_test, invoice_date DESC)` fuer Buchhaltungs-Liste, `expenses(category) WHERE deleted_at IS NULL` fuer EÜR-Filter, `inventar_verknuepfung(beleg_position_id)` fuer Belege-Detail (optional, nur wenn neue Buchhaltungs-Welt migriert ist). `CREATE INDEX CONCURRENTLY` — kein Lock waehrend Live-Betrieb.

**Welle 2 + 3** (Timeouts auf externe Calls, N+1-Patches, `lib/email.ts` logEmail-Catch, Permission-Mapping-Luecken) folgen in separaten Sessions, sobald gewuenscht.

### Code-Aufraeumen / Verschlankung (Stand 2026-06-02)
Konservativer Aufraeum-Durchgang — rein verhaltenserhaltend (byte-identischer
Output), gegen die bestehenden tsc/lint-Baselines geprueft (keine neuen Fehler).
- **Tote Leichen geloescht:** `lib/api-error.ts` (`safeError`, 0 Importe) +
  `lib/audit-log.ts` (`logAuditEvent`, 0 Importe — live genutzt wird `lib/audit.ts`
  → `logAudit`). `lib/beleg-numbers.ts` bleibt bewusst (Zukunfts-Infra Belegjournal).
- **Ungenutzte Exporte entfernt:** `ReservingBookingStatus`-Typ (`booking-statuses.ts`),
  `DEFAULT_ADMIN_PRODUCTS` + lokale `buildDefaultPriceTable` + `getActiveProductDiscount`
  (`price-config.ts`) — alle 0 Referenzen. `DEFAULT_ADMIN_PRODUCTS` war ein
  veralteter statischer Fallback-Katalog (Architektur: „ALLES aus DB").
- **Status-Map zentralisiert:** neue `lib/booking-status-labels.ts`
  (`BOOKING_STATUS_CONFIG`) ersetzt die doppelte `STATUS_CONFIG` in
  `/admin/buchungen` (Liste) + `/admin/buchungen/[id]` (Detail). Beide nutzen die
  identische Admin-Palette; die Detailseite gewinnt dabei das vorher fehlende
  `returned`-Label. **Bewusst NICHT angefasst** (divergieren absichtlich):
  `/konto/buchungen` (Kunden-Wortlaut + className), `/admin/auftragskalender`
  (andere bg-Palette), Stripe-Abgleich (kuerzere Labels), `/admin/kunden/[id]`
  (abweichende Farben). Haftungs-Labels (email vs. invoice-pdf) bleiben getrennt.
- **Format-Helfer wiederverwendet (nur byte-identisch):** `app/admin/scan/[code]`
  (`fmtDate`/`fmtEuro` delegieren an `format-utils`, Null-Guards bleiben),
  `/admin/buchungen/[id]` (`fmtDate` nutzt `isoToDE`). Inline-Helfer ohne Berlin-TZ
  (`/angebote`, `/admin/angebote`, `mitarbeiter`) + die Vertrags-/E-Mail-Routen
  wurden BEWUSST gelassen (TZ-/Guard-Unterschiede bzw. hohes Blast-Radius).
- **Pre-existing & NICHT angefasst:** 3 tsc-Fehler (`cart/sync`,
  `camera-availability-check`) + 8 Lint-Fehler (u.a. `camera-availability-check`
  `deliveryMode`/Date-vs-string im Ueberbuchungs-Guard) bestehen schon auf master
  (Server-Build skippt tsc/eslint). Kandidaten fuer eine eigene, sorgfaeltige
  Session — hier nicht spekulativ angefasst.

> **`pickAssetsTable` NICHT „konsolidieren" (Stand 2026-05-17).** Die Notiz
> stammte aus dem aufgegebenen Drop-Denkmodell (nach `assets_neu`→`assets`-Rename
> waere es „nur noch assets"). Da der Drop tot ist (siehe „STRATEGIE-WECHSEL"),
> ist die Dual-Table-Logik (`assets` UND `assets_neu` parallel abfragen/schreiben,
> Insert-Time-Fallback, PostgREST-Schema-Cache-Defensive in
> `anlagen-neu`, `belege/[id]`, `aufheben`, `asset-auto-generator`, `afa-cron`)
> der **korrekte dauerhafte Soll-Zustand**, kein Tech-Debt. Hartverdrahten auf
> eine Tabelle würde real existierende Assets in der jeweils anderen Tabelle
> unauffindbar machen (Finanz-Regression). Die abweichenden
> `isMissingTableError`-Varianten (afa-cron nur `42P01`; andere zusaetzlich
> `PGRST205/PGRST202`) sind absichtlich — nicht vereinheitlichen.

### Basis-Set-Pflicht + Verfuegbarkeits-Alerts (Stand 2026-05-20)
Pro Kamera muss ein Basis-Set hinterlegt sein, das der Kunde beim Buchen
automatisch mitnehmen muss. Fehlt es oder ist es im gewuenschten Zeitraum
ausgebucht, wird die Buchung im Wizard hart geblockt + ein Admin-Alarm
(Push + Dashboard-Banner + Detail-Seite) ausgeloest.

- **Schema:** `sets.basic_for_product_ids TEXT[] DEFAULT '{}'` (Migration
  `supabase-sets-basic-for-products.sql`, GIN-Index). Eintraege MUESSEN
  Teilmenge von `product_ids` sein — API + UI sanitisieren das. Tabelle
  `availability_alerts` (Migration `supabase-availability-alerts.sql`) mit
  Typen `no_basic_set | basic_set_unavailable | set_unavailable |
  accessory_unavailable`, Dedupe-Index auf Kombi+offen, RLS service-role.
- **Sets-Admin** (`/admin/sets`): Checkbox „Als Basis-Set markieren" + Pill-
  Auswahl der Kameras (Subset der oben gewaehlten `product_ids`). Kommt aus
  `product_ids` entfernt → fliegt automatisch aus `basic_for_product_ids`.
  Im NewSetForm + Edit-Panel gleich.
- **Sets-API** (`app/api/sets/route.ts`): GET liefert `basic_for_product_ids`
  pro Set; POST/PATCH akzeptieren das Feld, validieren als Subset, schreiben
  defensiv mit Migration-Fallback (Spalte droppen + Retry, falls Migration
  ausstehend).
- **Buchungs-Wizard** (`app/kameras/[slug]/buchen/page.tsx`): Sets-Loader
  ruft `/api/sets` (vorher `?available=true` — filterte ausgebuchte Sets
  komplett raus). Set-Liste rendert ausgebuchte Sets **ausgegraut** mit Pill
  „Im Zeitraum ausgebucht" statt sie zu verstecken. Neuer Effekt prueft pro
  Kamera+Zeitraum den Basis-Set-Status: kein Basis-Set definiert → Block
  `no_basic_set`, Basis-Set im Zeitraum ausgebucht → Block
  `basic_set_unavailable`. Block setzt `basicSetBlock`-State, das blockiert
  „Weiter: Zubehoer" + „Weiter: Haftung" und zeigt ein Modal („Buchung
  aktuell nicht moeglich — Support / Zeitraum aendern"). Telemetrie wird
  fire-and-forget einmal pro Session+Kamera+Zeitraum+Typ via `useRef<Set>`
  gespammelt-frei an `/api/availability-alerts` gesendet.
  - **Bug-Fix Set-Teil-Kompatibilitaet (Stand 2026-05-25):** `collectUnavailableItems`
    wertete urspruenglich zusaetzlich zum Bestand auch `av.compatible` aus.
    Das fuehrte zu falschen Alarmen, sobald ein set-only Zubehoer (z.B.
    interne Ladestation oder Selfi-Stick) seine `compatible_product_ids`
    nicht explizit fuer die Kamera gepflegt hatte — der Alarm meldete
    „Bestandteile fehlen" obwohl Bestand reichlich vorhanden war (z.B.
    „benoetigt 2, frei 4"). Die Kompatibilitaet vererbt sich vom Set
    selbst (Verknuepfung ueber `basic_for_product_ids`), nicht pro
    Bestandteil. Fix: nur `av.remaining < item.qty` blockt, das
    `av.compatible`-Flag wird auf Set-Sub-Items ignoriert. Konsistent
    zum 2026-05-18-Fix „Set-Teile weich behandelt" im
    `BookingAccessoryEditSection`-Branch.
- **Telemetrie** `POST /api/availability-alerts` (oeffentlich, Rate-Limit
  20/h pro IP): saeubert Inputs, dedupliziert 24h-Fenster auf
  Kombi (alert_type+product_id+set_id+accessory_id+rental_from+rental_to)
  mit `resolved_at IS NULL`. Bei Dedupe-Treffer wird `occurrence_count` + 1
  und `last_seen_at = now()` gesetzt. Beim ersten Auftreten in 24h feuert
  `createAdminNotification` mit Typ `availability_alert` (Permission
  `tagesgeschaeft`, rotes Warnsymbol). Defensiver Fallback bei fehlender
  Migration → kein Persist, kein 500.
- **Detail-Aufschluesselung pro `basic_set_unavailable`-Alert (Stand
  2026-05-25):** Vorher zeigte der Admin-Banner nur den generischen
  Hinweis „Das Basis-Set ist im Zeitraum ausgebucht. Inventar pruefen
  oder Zubehoer nachbestellen." — ohne zu sagen welches Zubehoer im Set
  ausgebucht ist. Jetzt: Spalte `availability_alerts.details JSONB`
  (Migration `supabase-availability-alerts-details.sql`, idempotent) mit
  Shape `{ unavailable_items: [{accessory_id, name, needed, remaining}] }`.
  Der Wizard berechnet beim Trigger pro Basis-Set die nicht-verfuegbaren
  Bestandteile (`accAvailability[item.accessory_id]` → `compatible &&
  remaining >= qty`), reicht sie im POST mit, Server saeubert via
  `sanitizeDetails()` (Whitelist-Shape, Zahlen geclampt, max 50 Items,
  Names auf 200 Zeichen) und persistiert. Update-Pfad uebernimmt das
  **neueste** `details` (Admin sieht immer den letzten Stand).
  Push-Notification listet die fehlenden Items kurz mit „benoetigt X,
  frei Y" — Admin sieht direkt auf dem Handy was Sache ist. UI auf
  `/admin/verfuegbarkeit-alerts` rendert bei vorhandenem `details` eine
  rote Box mit Item-Liste statt des generischen Hinweistexts; ohne
  `details` (Migration noch nicht durch oder `no_basic_set`-Typ) faellt
  es auf den alten Hinweis zurueck. POST-Endpoint hat zweistufigen
  Migrations-Retry (Insert + Update), damit bei fehlender Spalte der
  Alert ohne Detail-Block trotzdem angelegt wird.
- **Admin-API** `GET/POST /api/admin/availability-alerts`: Liste der
  offenen Alerts (max 100, sortiert nach `last_seen_at`), POST mit
  `{id, action: 'resolve'|'reopen', note?}` zum Markieren als erledigt.
  Audit-Log `availability_alert.resolve` / `.reopen`.
- **Dashboard** (`/admin`): Neue Komponente `AvailabilityAlertsBanner`
  (sticky-rot oben, sichtbar nur wenn offene Alerts), 60s-Polling mit
  Backoff bei Fehlern + Visibility-Pause (analog NotificationDropdown).
  Zeigt Top-3 mit „weitere anzeigen", Link auf Detailseite.
- **Detailseite** `/admin/verfuegbarkeit-alerts`: Liste aller offenen/
  erledigten Alerts mit Lade-Hint pro Typ (z.B. „Im Admin unter Sets ein
  Set als Basis-Set fuer diese Kamera markieren"), Resolve-Button mit
  optionalem Kommentar, Reopen, Quick-Link „Sets oeffnen" bei
  `no_basic_set`. Permission `tagesgeschaeft` (UI + API).
- **Bekannte Limitierung (bewusst):** `set_unavailable` und
  `accessory_unavailable` werden vom Wizard heute NICHT gefeuert — nur
  `no_basic_set` + `basic_set_unavailable`. Andere Set-/Zubehoer-
  Ausbuchungen erscheinen normal im Kalender + Gantt-View, fuer die gibt
  es kein Hard-Block-Szenario. Die Alert-Typen sind im Schema vorbereitet,
  falls spaeter ergaenzt werden soll. Notification-Banner zeigt aber
  selbstverstaendlich alle vier Typen, sobald sie eingetragen sind.
- **Go-Live TODO:**
  1. Migrationen `supabase-sets-basic-for-products.sql` +
     `supabase-availability-alerts.sql` ausfuehren.
  2. Unter `/admin/sets` fuer jede Kamera mindestens ein Set als Basis-Set
     markieren (Checkbox + Kamera-Pill anhaken). Ohne diesen Schritt
     greift das Hard-Gate beim naechsten Kunden-Versuch und der Admin
     bekommt einen Push.

### Buchungsinteresse — anonyme Nachfrage-Telemetrie (Stand 2026-05-22)
Anonyme Erfassung, welche Kamera + welches Zubehör + welcher Mietzeitraum im
Buchungs-Wizard konfiguriert wurde — auch wenn der Kunde NICHT bucht. Zeigt im
Admin, wonach Kunden suchen (Nachfrage-Analyse, unabhängig vom Abschluss).
- **Migration `supabase/supabase-booking-interest.sql`** (idempotent): Tabelle
  `booking_interest` (`product_id/name`, `set_id/name`, `accessories JSONB`
  `[{id,name,qty}]`, `rental_from/to`, `rental_days`, `delivery_mode`,
  `haftung`, `is_test`, `created_at`). **Bewusst KEINE Kundendaten** — keine
  user_id, keine E-Mail, keine IP (DSGVO: reine anonyme Statistik). RLS
  service-role-only.
- **Erfassung:** Der Buchungs-Wizard (`app/kameras/[slug]/buchen/page.tsx`)
  feuert beim Erreichen der **Zusammenfassung (Step 4)** eine Fire-and-Forget-
  POST an `/api/booking-interest`. `interestReportedRef` dedupliziert pro
  Session+Konfiguration (Kamera/Zeitraum/Lieferart/Haftung/Set/Zubehör) — eine
  geänderte Auswahl ist ein neuer Datenpunkt, identische nicht.
- **`POST /api/booking-interest`** (öffentlich, Rate-Limit 60/h pro IP — IP nur
  fürs Limit, NICHT gespeichert): sanitisiert, berechnet `rental_days`,
  schreibt eine Zeile. Defensiver Fallback bei fehlender Migration (Insert
  übersprungen, kein 500 — Buchungs-Flow nie beeinträchtigt).
- **`GET /api/admin/booking-interest`** (Permission `berichte`): aggregiert
  Top-Kameras, Top-Zubehör (gewichtet nach qty), Top-Sets, Mietdauer-Buckets
  (1 / 2–3 / 4–7 / 8–14 / 15–30 / 30+ Tage), Lieferart-Split, Haftungs-Split.
  `is_test`-gefiltert. **Zeitraum-Auswahl** (Präzedenz von oben nach unten):
  `?from=YYYY-MM-DD&to=YYYY-MM-DD` (freier Zeitraum, inkl. ganzem to-Tag),
  `?hours=24` (rollende N Stunden, 1–168), `?days=30` (Berlin-Tages-Buckets,
  1–365, Default).
- **Admin-Seite `/admin/buchungsinteresse`** (Sidebar-Gruppe „Berichte"):
  Zeitraum-Pills (24 Stunden / 7 / 30 / 90 Tage) + „Eigener Zeitraum" mit
  zwei Datumsfeldern + Anwenden-Button. Konfigurations-Zähler, Ranking-Balken
  pro Kategorie. Defensiver Migrations-Hinweis wenn Tabelle fehlt.
- **Go-Live TODO:** Migration `supabase/supabase-booking-interest.sql`
  ausführen. Ohne sie läuft der Buchungs-Flow normal weiter, die Telemetrie
  wird nur verworfen und die Admin-Seite zeigt einen Hinweis.

### Angebots-Bündel: Vorab-Veröffentlichung (Stand 2026-05-24)
Optionales drittes Datumsfeld „Vorab sichtbar ab" pro Angebot. Trennt
Sichtbarkeit/Buchbarkeit vom Mietfenster — Kunden können das Angebot also
schon sehen + buchen, bevor das Mietfenster startet; der Mietzeitraum selbst
bleibt aber auf das Mietfenster (`valid_from`–`valid_until`) begrenzt.
- **Sichtbar/buchbar ab:** `published_from ?? valid_from` (untere Schranke)
- **Sichtbar/buchbar bis:** `valid_until` (obere Schranke, unverändert)
- **Mietzeitraum-Validierung bleibt 1:1:** der vom Kunden gewählte Zeitraum
  muss komplett in `valid_from`…`valid_until` fallen (Kalender-`allowedRange`
  im Wizard, `fixed_days`-Check bei Pauschal-Angeboten).
- **Migration `supabase/supabase-angebote-published-from.sql`** (idempotent):
  `ALTER TABLE angebote ADD COLUMN IF NOT EXISTS published_from TIMESTAMPTZ`.
- **API:** `buildRow` in `app/api/admin/angebote/route.ts` ergänzt um
  `published_from`. POST + PATCH retryen ohne die Spalte, falls Migration
  ausstehend (Helper `isMissingPublishedFrom`). `data/angebote.ts:isAngebotActive`
  + `mapAngebotRow` ergänzt — wird automatisch in `GET /api/angebote` (öffentliche
  Liste), in `/angebote` und im Buchungs-Wizard (`offerActive`) wirksam.
- **Admin-UI** (`/admin/angebote`): drittes Datumsfeld unter „Gültig ab/bis"
  mit Hinweistext + sanfte amber Warnung, wenn `publishedFrom >= validFrom`
  (Vorab-Veröffentlichung würde nicht greifen). Statusbadge zusätzlich
  `Vorabverkauf (Miete ab TT.MM.JJJJ)` (cyan), wenn Angebot vorab sichtbar ist
  und das Mietfenster noch nicht begonnen hat. `Geplant`-Badge zeigt jetzt
  das Datum dazu.
- **Go-Live TODO:** Migration ausführen. Ohne sie laufen alle bestehenden
  Angebote 1:1 weiter (defensiver Retry-Pfad); das neue UI-Feld speichert
  in dem Fall nichts.

### Persönlicher Bereich pro Mitarbeiter — Notizen + Kalender mit Reminder (Stand 2026-05-24)
Pro Mitarbeiter ein eigener „Mein Bereich" in der Sidebar (oben, über
„Tagesgeschäft", nur sichtbar für DB-Konten — der Notfall-`legacy-env`-Login
sieht die Gruppe nicht). Zwei Einträge: **Meine Notizen** + **Mein Kalender**.
- **Migration `supabase/supabase-employee-personal.sql`** (idempotent): zwei
  Tabellen `employee_notes` (id, admin_user_id FK CASCADE, title, content,
  pinned, color, timestamps) + `employee_appointments` (admin_user_id, title,
  description, location, starts_at, ends_at, all_day, color,
  reminder_minutes_before, reminder_push, reminder_email, reminder_sent_at,
  `shared_with UUID[]`). Indizes für Owner-Lookup + GIN auf `shared_with` für
  „mit mir geteilte" + Partial-Index `pending_reminder` für effizienten
  Cron-Scan. Trigger fürs `updated_at`. RLS service-role-only, Ownership-Check
  läuft im App-Layer.
- **Sharing-Modell:** Notizen sind **immer privat**. Termine können per
  `shared_with[]` mit ausgewählten Kollegen geteilt werden — die sehen den
  Termin read-only im eigenen Kalender und bekommen die Erinnerung mit. Nur
  der Owner (`admin_user_id`) darf editieren/löschen.
- **APIs unter `/api/admin/mein/*`** (keine Permission nötig — jeder
  authentifizierte Admin darf seine eigenen Daten verwalten):
  - `GET/POST /api/admin/mein/notizen`, `PATCH/DELETE /api/admin/mein/notizen/[id]`
  - `GET/POST /api/admin/mein/termine?from=&to=`, `PATCH/DELETE /api/admin/mein/termine/[id]`
  - `GET /api/admin/mein/employees` — aktive Mitarbeiter (ohne dich selbst) für
    den Sharing-Picker (nur id/name/role)
  - Defensiver Migrations-Fallback: API antwortet mit
    `{ migration_pending: true }` bei fehlender Tabelle, Endpoints liefern
    503 beim Schreiben. Legacy-ENV-User bekommt `{ legacy: true }` bzw. 403
    beim Schreiben mit Hinweistext.
- **Reminder-Optionen pro Termin:** 5/15/30 Min, 1/2/4 Std, 1/2 Tage vorher
  (Whitelist `ALLOWED_REMINDERS` server- und clientseitig). Pro Termin
  separat aktivierbar: Push-Notification + E-Mail (beide unabhängig).
  `reminder_sent_at` wird beim Cron-Lauf gesetzt; bei Zeit-/Reminder-Edit
  automatisch auf `null` zurückgesetzt, damit der verschobene Termin neu
  feuert.
- **Termin-Serien (Stand 2026-05-31):** Beim Neuanlegen kann der Mitarbeiter
  eine Wiederholung wählen (`täglich | wöchentlich | alle 2 Wochen | monatlich`)
  + Anzahl Termine (2–52). **Ansatz: jede Instanz wird serverseitig als eigene
  `employee_appointments`-Zeile materialisiert** — dadurch greift die bestehende
  Reminder-/Push-Pipeline pro Termin unverändert, jede Wiederholung feuert ihre
  eigene Push-/E-Mail-Erinnerung (kein Cron-Umbau nötig). Migration
  `supabase/supabase-employee-appointments-series.sql` (idempotent): Spalte
  `employee_appointments.series_id UUID NULL` + Partial-Index. Eine Serie teilt
  sich eine `series_id`. **Wall-clock-stabil:** `shiftStartUtc()` in
  `app/api/admin/mein/termine/route.ts` rechnet vom Berlin-Local-Start aus
  Kalendereinheiten (kein ms-Offset-Drift über Sommer-/Winterzeit), `ends_at`
  folgt mit konstanter Dauer. Monatsüberlauf rollt via `setUTCDate`. Cap 52.
  POST gibt `{ appointment: firstRow, series_count }` zurück. Defensiver
  Fallback: fehlt die `series_id`-Spalte (Migration aus), werden die Zeilen
  ohne sie eingefügt (Serie = unabhängige Termine, kein Gruppen-Löschen). GET
  selektiert jetzt `*` (statt expliziter Liste), damit `series_id` ohne
  Migration einfach fehlt statt zu brechen. Serie löschen:
  `DELETE /api/admin/mein/termine/[id]?scope=series` löscht alle Zeilen gleicher
  `series_id` des Owners. UI: „Wiederholung"-Select + Anzahl-Feld im Neu-Dialog,
  🔁-Badge in der Liste + Detail, „🔁 Ganze Serie löschen"-Button neben dem
  Einzel-Löschen. Bearbeiten gilt immer nur für die einzelne Instanz.
- **`lib/employee-reminders.ts` → `dispatchAppointmentReminder()`:** Lädt
  alle Empfänger (Owner + `shared_with`), filtert aktive Konten, sendet
  parallel via `Promise.allSettled` Push + E-Mail. `legacy-env`-IDs werden
  ausgefiltert. Liefert `{pushSent, emailSent, errors}`-Statistik.
- **`lib/push.ts` → `sendPushToUser(userId, payload)`:** Neue Funktion neben
  `sendPushToAdmins`. Filtert `push_subscriptions` per `admin_user_id`.
  Bei `'legacy-env'` als ID greift sie auf Subscriptions ohne `admin_user_id`
  zurück (Backward-Compat für Master-Passwort-Logins).
- **`lib/email.ts` → `sendAppointmentReminder()`:** Cyan-Akzent-Mail mit
  Termin-Titel, Berlin-Zeit, Ort, Beschreibung, Vorlaufzeit-Label
  („5 Minuten vorher" / „2 Stunden vorher" / „1 Tag(e) vorher") + Link auf
  `/admin/mein/kalender`. Bei geteilten Terminen Hinweis „📤 Termin von
  Kollege geteilt". `emailType: 'appointment_reminder'`, alle User-Strings
  via `escapeHtml`/`stripSubject`.
- **Cron `/api/cron/appointment-reminders`** (alle 5 Min):
  `verifyCronAuth` + `acquireCronLock('appointment-reminders')`. Lädt
  Termine mit `reminder_minutes_before IS NOT NULL AND reminder_sent_at IS NULL`,
  Lookback-Fenster 1 h (Cron-Ausfälle bis 1 h abfangen) + 30 s Lookahead.
  Atomarer `reminder_sent_at`-Flip mit `is('reminder_sent_at', null)`-Guard
  vor dem Send (Race-Schutz bei Doppel-Tick). Limit 200 Termine pro Lauf.
- **UI:**
  - `/admin/mein/notizen` — Karten-Grid mit Suche + Pin (sortiert pinned vor
    nicht-pinned) + 6 Farb-Presets + Editor-Modal (Titel + Markdown-Textarea +
    Pin-Checkbox + Farb-Picker). Karten zeigen relatives Datum
    („vor 5 Min", „vor 3 Tagen") + Pin/Löschen-Quick-Actions.
    - **Eigene Farbe per Hex (Stand 2026-06-16):** Zusätzlich zu den 6 Presets
      kann eine Notiz eine **individuelle Hex-Farbe** bekommen — nativer
      `<input type="color">`-Picker + Hex-Textfeld (`#RRGGBB`) neben den
      Preset-Swatches. `employee_notes.color` (TEXT, keine Migration) hält
      entweder einen Preset-Key oder eine Hex-Farbe. Server-Sanitizer
      `sanitizeColor()` (`route.ts`) akzeptiert nur bekannte Preset-Keys ODER
      `#rgb`/`#rrggbb` (sonst null = Standard), genutzt in POST + PATCH.
      `colorBg()` (Frontend) rendert Hex-Werte direkt, Presets über die Map.
    - **To-do-Liste pro Notiz (Stand 2026-05-31):** Jede Notiz kann zusätzlich
      zum Freitext-Inhalt eine abhakbare Checkliste führen. Migration
      `supabase/supabase-employee-notes-checklist.sql` (idempotent, additiv):
      Spalte `employee_notes.checklist JSONB NOT NULL DEFAULT '[]'` mit Shape
      `[{id,text,done}]`. Editor-Modal hat einen Listen-Editor (Punkt
      hinzufügen via Enter/Button, Text inline editierbar, Haken, ✕-Entfernen).
      Karten rendern die Checkliste mit Fortschritts-Badge („✓ 2/5 erledigt")
      und **direkt abhakbaren Checkboxen** (PATCH `checklist` mit Optimistic
      Update, Rollback bei Fehler) — kein Modal nötig fürs Abhaken. Suche
      matcht auch Checklisten-Text. Eine reine To-do-Notiz (ohne Titel/Inhalt)
      ist speicherbar. API (`route.ts` + `[id]/route.ts`): `sanitizeChecklist`
      (max 200 Punkte × 500 Zeichen, leere Punkte raus) in POST/PATCH,
      defensiver Spalten-Fehlt-Fallback (`isMissingChecklistColumn` → Retry
      ohne `checklist`), GET lädt defensiv ohne die Spalte wenn Migration
      ausstehend. Ohne Migration läuft alles wie zuvor (Checkliste leer,
      reine Text-Notizen).
    - **Anhänge + Teilen pro Notiz (Stand 2026-06-07):** Notizen können jetzt
      **Dateien anhängen** (Bilder, PDF, Videos) und mit Kollegen **geteilt**
      werden. Migration `supabase/supabase-employee-notes-sharing-attachments.sql`
      (idempotent, additiv): `employee_notes.shared_with UUID[] DEFAULT '{}'`
      (GIN-Index) + `employee_notes.attachments JSONB DEFAULT '[]'` mit Shape
      `[{id,path,filename,mime,size}]`. **Rechte-Modell:** Besitzer + alle in
      `shared_with` dürfen **bearbeiten** (Inhalt, To-dos, Anhänge); **Löschen
      und Freigabe-Liste ändern darf NUR der Besitzer**. Anhänge liegen im
      privaten Bucket `employee-note-attachments` unter
      `<admin_user_id>/<uuid>.<ext>`.
      - **Upload/Signed-URL/Delete** `app/api/admin/mein/notizen/attachment`
        (POST/GET/DELETE): POST = multipart `file`, Magic-Byte-Check via
        `detectFileType` (Bild/PDF/Video, max 50 MB) **+ `.txt`-Textdateien**
        (kein Magic-Byte → per Name/`text/plain`-MIME zugelassen, NUL-Byte-
        Sanity-Check gegen getarnte Binärdateien, `text/plain; charset=utf-8`),
        Upload in den Bucket. GET `?path=` = Signed-URL-Redirect (5 Min);
        optional `?download=1&name=<datei>` erzwingt den Download
        (Content-Disposition via Supabase `download`-Option) — im UI der
        „⬇ Download"-Link bei Nicht-Bild-Anhängen. Zugriff nur wenn der Pfad
        mit der eigenen User-ID beginnt ODER der Pfad in einer mit mir
        geteilten Notiz steckt (`attachments cs [{path}]` + owner/shared-`.or`).
        DELETE `?path=` entfernt nur eigene Storage-Dateien (Präfix-Check).
        Strikter `PATH_RE`-Check gegen Path-Traversal.
      - **GET-Route** (`route.ts`) lädt jetzt eigene **+ geteilte** Notizen
        (`.or(admin_user_id.eq,shared_with.cs.{me})`), reicht `is_owner`,
        `owner_name` (bulk-nachgeladen), `shared_with`, `attachments` durch.
        Selektiert `*` statt expliziter Spalten → fehlende Migration-Spalten
        brechen den Read nicht. Schreib-Pfade (POST/PATCH) strippen optionale
        Spalten (`checklist`/`shared_with`/`attachments`) defensiv bei
        `42703`/`PGRST204` und versuchen erneut. `isMissingSharedColumn` →
        GET fällt auf „nur eigene" zurück.
      - **PATCH** lädt die Notiz, prüft Berechtigung (owner ODER shared) →
        sonst 403. Inhaltsfelder dürfen beide ändern; `shared_with` nur der
        Besitzer. **DELETE** nur Besitzer (`.eq('admin_user_id', me.id)`),
        räumt vorher die Anhang-Dateien aus dem Storage (best-effort).
      - **UI** (`page.tsx`): Edit-Modal hat eine Anhang-Sektion (Thumbnail-
        Grid mit ✕-Entfernen, Bild-Klick → Lightbox, PDF/Video als Link;
        „+ Datei anhängen" lädt sofort hoch) und — **nur für Besitzer** — eine
        „Teilen mit Kollegen"-Pillenliste (lädt `/api/admin/mein/employees`).
        Geteilte Nicht-Besitzer sehen ein „Geteilt von X"-Banner, können
        bearbeiten, aber Löschen-Button + Teilen-UI sind ausgeblendet. Karten
        zeigen Bild-Thumbnails + 📎-Anzahl + „👥 Geteilt" / „👤 Geteilt von X".
        Reine Anzeige bleibt sonst 1:1. Ohne Migration: Read funktioniert,
        Teilen/Anhänge persistieren nicht (defensiv gestript).
      - **Eigener Name pro Anhang (Stand 2026-06-16):** Jeder Anhang kann einen
        frei wählbaren Namen bekommen — Texteingabe „Name…" unter dem Thumbnail
        (max 120 Zeichen). Optionales Feld `label` im Attachment-JSON
        (`{id,path,filename,mime,size,label?}`), **keine Migration** (lebt im
        bestehenden `attachments`/`pages[].attachments`-JSONB).
        `sanitizeAttachments` trimmt/kappt `label` und lässt es bei leer weg.
        Read-only-Empfänger sehen `label || filename` (nicht editierbar); der
        Original-Dateiname + Größe stehen weiter klein darunter.
      - **Go-Live TODO:** (1) Migration
        `supabase/supabase-employee-notes-sharing-attachments.sql` ausführen.
        (2) Storage-Bucket `employee-note-attachments` im Supabase-Dashboard
        anlegen (Public OFF, ~50 MB). Ohne Bucket liefert der Upload 503 mit
        klarem Hinweis; ohne Migration laufen Anhänge/Teilen nicht (kein
        Hard-Fail).
    - **Notiz als Buch — mehrere Seiten mit eigenen Bildern (Stand 2026-06-16):**
      Eine Notiz kann ein **Buch** mit mehreren Seiten sein; jede Seite hat
      eigenen Text + eigene Bilder/Dateien, die man auf der jeweiligen Seite
      hochlädt und direkt sieht. Migration
      `supabase/supabase-employee-notes-pages.sql` (idempotent, additiv):
      Spalte `employee_notes.pages JSONB DEFAULT '[]'` mit Shape
      `[{id, content, attachments:[{id,path,filename,mime,size}]}]`. Die
      Seiten-Bilder liegen im **selben** Bucket `employee-note-attachments`
      (gleicher Upload-Endpoint `/api/admin/mein/notizen/attachment`, Pfad
      `<admin_user_id>/<uuid>.<ext>`).
      - **Datenmodell / Backward-Compat:** `pages` leer = klassische
        Einzel-Notiz (Text in `content`, Bilder in `attachments`). Sobald 2+
        Seiten → voller Inhalt in `pages`; **Seite 1 wird zusätzlich auf
        `content`/`attachments` gespiegelt**, damit Karten-Vorschau + Suche
        unverändert funktionieren (kein Doppelzählen, da der Editor `pages`
        liest, sobald vorhanden). Beim Speichern: 1 Seite → `pages=[]`
        (Legacy-Modus), 2+ → `pages` voll + `content/attachments` = Seite 1.
      - **API** (`route.ts` + `[id]/route.ts`): neuer `sanitizePages`
        (max 50 Seiten, je 50 000 Zeichen, Anhänge je Seite via
        `sanitizeAttachments`, max 30). `pages` in POST/PATCH (geteilte
        Bearbeiter dürfen `pages` ändern, da Inhalt). Defensiver
        Migrations-Fallback: `isMissingOptionalColumn`/`stripOptionalColumns`
        kennen `pages` → fehlende Spalte wird gestript + Retry, GET nutzt
        `select('*')` (fehlende Spalte bricht Read nicht).
      - **Attachment-GET-Autorisierung** prüft jetzt auch `pages[].attachments`
        (verschachtelt → Kandidaten laden + in JS prüfen statt `.contains`),
        damit geteilte Kollegen Bilder auf Seite 2+ sehen. Owner passiert
        weiter den schnellen Pfad-Präfix-Check.
      - **Editor** (`page.tsx`): Inhalt wird intern immer als Seiten-Liste
        geführt (Legacy-Notiz → 1 synthetische Seite aus `content`+`attachments`).
        Seiten-Navigator über dem Textfeld: „📖 Seite X / N" + ‹ ›-Pfeile +
        „🗑 Seite" + „+ Seite" + Zahlen-Reiter zum Direktsprung. Pro aktiver
        Seite eigenes Textfeld + eigener Bild-/Datei-Bereich (Upload schreibt
        in die aktive Seite). Titel/Checkliste/Teilen/Pin/Farbe bleiben auf
        Notiz-(Buch-)Ebene. Karte zeigt „📖 N Seiten"-Badge bei 2+ Seiten;
        Suche matcht auch Seiten-Text.
      - **Go-Live TODO:** Migration `supabase/supabase-employee-notes-pages.sql`
        ausführen. Ohne sie laufen Notizen 1:1 wie zuvor (Buch-Seiten werden
        defensiv gestript → bleiben Einzel-Notizen). Bucket
        `employee-note-attachments` wird wiederverwendet (kein neuer Bucket).
    - **Lese-/Schreibrechte pro Kollege beim Teilen (Stand 2026-06-16):** Beim
      Teilen kann der Besitzer pro Kollege wählen: **Aus / 👁 Nur lesen / ✏
      Bearbeiten**. Migration `supabase/supabase-employee-notes-shared-read.sql`
      (idempotent, additiv): neue Spalte `employee_notes.shared_read UUID[]`
      (GIN-Index). Modell: `shared_with` = Lesen **+** Bearbeiten (bisheriges
      Verhalten **unverändert** → kein Backfill, bestehende Freigaben behalten
      Schreibrecht), `shared_read` = **nur Lesen**. Beide Listen disjunkt
      (Server dedupliziert `shared_read` gegen `shared_with`).
      - **Permission-Schichten:** Ansehen = Besitzer ∪ `shared_with` ∪
        `shared_read`; Bearbeiten (PATCH Inhalt/To-dos/Anhänge/Seiten/Pin) =
        Besitzer ∪ `shared_with` (Nur-Lese-Empfänger → **403**); Freigabe-Listen
        ändern + Löschen = nur Besitzer. `normalizeNote` liefert `can_edit`
        (Besitzer oder in `shared_with`) + `shared_read` ans Frontend. GET +
        Attachment-GET-`.or` um `shared_read.cs.{me}` erweitert (mit
        defensivem Fallback ohne die Spalte, falls Migration aussteht).
      - **UI:** Teilen-Block (nur Besitzer) zeigt pro Mitarbeiter drei Buttons
        (Aus / 👁 Nur lesen / ✏ Bearbeiten). Nur-Lese-Empfänger öffnen die
        Notiz im **Read-only-Modus**: graue „👁 Nur-Lese-Zugriff"-Box, alle
        Felder `readOnly`/disabled, kein Speichern/Upload/+Seite/Pin/Farbe (nur
        „Schließen" + Seiten-Navigation). Karte: Nur-Lese-Freigaben sind im
        Geteilt-Badge mitgezählt; geteilte Nicht-Bearbeiter sehen „· 👁 nur
        lesen" und können Checkliste/Pin auf der Karte nicht togglen.
      - **Go-Live TODO:** Migration
        `supabase/supabase-employee-notes-shared-read.sql` ausführen. Ohne sie
        funktioniert das Teilen 1:1 wie zuvor (alle Freigaben = Bearbeiten;
        die Nur-Lese-Stufe wird defensiv gestript). Kein neuer Bucket.
  - `/admin/mein/kalender` — Monat/Liste-Toggle. **Monatsansicht** mit
    Montag-Start, 6×7-Raster, heute gelb umrandet, Termine als gefärbte
    Balken (Owner = voll, geteilt = mit weißem Border-Left + 0.85 Opacity),
    bis zu 3 sichtbar + „+N weitere"-Counter, Klick auf Zelle = neuer Termin
    auf dem Tag, Klick auf Termin = Edit-Modal. **Listenansicht** = nächste
    50 Termine ab jetzt − 30 Min. Editor-Modal mit Titel/Datum/Zeit/
    Ganztägig/Ort/Beschreibung/Farb-Picker/Reminder-Dropdown +
    Push/E-Mail-Checkboxen + Sharing-Liste (Multi-Select Kollegen).
    Geteilte Termine sind read-only (disabled-Inputs + Hinweis-Banner
    „📤 Geteilt von …").
    - **Ganztägig + mehrtägige Termine (Stand 2026-06-15):** Ist „Ganztägig"
      im Edit-Modal aktiv, **fällt die Uhrzeit weg** — die Beginn-/Ende-Felder
      werden zu reinen `type="date"`-Tagesfeldern. Beim Aktivieren der
      Checkbox + beim Speichern wird Start auf `00:00`, Ende auf `23:59` des
      jeweiligen Tages geklemmt (Ende leer → gleicher Tag wie Start). Zusätzlich
      spiegelt die Monatsansicht mehrtägige Termine als **durchgezogenen
      Balken**: pro Woche eine Reihe mit (a) 7 Tag-Hintergründen und (b) einem
      absolut positionierten Termin-Overlay im selben 7-Spalten-Raster
      (`repeat(7, minmax(0,1fr))`). Ein Balken spannt via `gridColumn`
      `startCol/endCol+1` über mehrere Spalten = ein zusammenhängendes Element
      (überzeichnet die Spalten-Gaps → optisch durchgezogen). Termine über das
      Wochenende brechen am Zeilenumbruch in ein neues Segment (`◂`-Prefix für
      „kommt von links"). Lane-Packing (Greedy, max 4 Lanes, `+N`-Overflow pro
      Tag) stapelt überlappende Termine. `minmax(0,1fr)` statt `1fr` behebt das
      horizontale Überlaufen (vorher waren SA/SO auf Mobile abgeschnitten).
      **Reine Frontend-Änderung** (`app/admin/mein/kalender/page.tsx`) — die
      API speichert `all_day`/`starts_at`/`ends_at` ohnehin schon beliebig.
- **Sidebar-Integration** in `components/admin/AdminLayoutClient.tsx`: neue
  Konstante `MEIN_BEREICH_ITEMS` + NavGroupCollapse-Block oben (vor
  Tagesgeschäft), bedingt sichtbar `me && me.id !== 'legacy-env'`. Neuer
  Eintrag `mein: ['/admin/mein']` in `GROUP_MATCH` → Accordion-Auto-Expand
  beim Wechsel auf eine Persönlich-Seite, Persistenz in
  `localStorage.admin_sidebar_open_group`.
- **Bewusst NICHT umgesetzt:** keine In-App-Notification-Glocke (Push + Mail
  reichen laut Anforderung), keine Integration in den Auftragskalender
  (eigene Seite, damit der Auftragskalender 1:1 bleibt), kein Audit-Log
  (private Daten + häufige Edits = Noise).
- **Go-Live TODO:**
  1. Migration `supabase/supabase-employee-personal.sql` ausführen. Ohne
     Migration liefert die UI einen amber Migrations-Hinweis, Lese-Pfade
     antworten mit leeren Listen, Schreibe-Pfade liefern 503.
  2. Hetzner-Crontab (alle 5 Min, `--resolve` Pflicht — siehe
     „Cloudflare-Vollintegration"):
     ```
     */5 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/appointment-reminders
     ```
  3. Mitarbeiter müssen einmalig Web-Push aktivieren unter
     `/admin/einstellungen` → „Push aktivieren" (für Push-Reminder).
     E-Mail-Reminder gehen an die im Mitarbeiter-Konto hinterlegte Adresse
     und brauchen keine zusätzliche Aktivierung.

### Angebots-Bündel — zeitlich begrenzte Festpreis-Pakete (Stand 2026-05-22)
Kuratierte Angebote: EINE Kamera (mehrere Kamera-Optionen mit je eigenem Preis
möglich) + fest enthaltenes Zubehör zum **Komplettpreis** (all-in), nur in einem
Datumsfenster buchbar. Eigenständiges Konzept neben Sets/Aktionen — keine
Vermischung.

- **Zubehör pro Kamera**: das enthaltene Zubehör wird je Kamera-Option gepflegt
  (`camera_options[].accessory_items`) — verschiedene Kameras haben
  unterschiedliches Zubehör (eigene Akkus, Tauchgehäuse etc.).
- **Migration `supabase/supabase-angebote.sql`** (idempotent): Tabelle `angebote`
  (`pricing_mode 'flat'|'perDay'`, `fixed_days`, `camera_options JSONB`
  `[{product_id,price,accessory_items:[{accessory_id,qty}]}]`,
  `valid_from`/`valid_until` TIMESTAMPTZ = Verkaufs- UND Mietfenster, `badge`,
  `image_url`, `active`, `sort_order`) + Spalte `bookings.offer_id`. RLS enabled
  (Service-Role-Zugriff).
- **`data/angebote.ts`**: Typ `Angebot` + Helper `isAngebotActive`,
  `getAngebotCameraOption`, `getAngebotCameraPrice`, `calcAngebotPrice`,
  `mapAngebotRow`.
- **APIs**: `GET /api/angebote` (öffentlich, nur aktive im Fenster),
  `GET /api/angebote/[id]` (öffentlich, Einzelangebot für Buchungsflow),
  `GET/POST/PATCH/DELETE /api/admin/angebote` (Permission `preise`),
  `POST/DELETE /api/admin/angebote-images` (Bild-Upload, geklont aus
  `/api/set-images`, Bucket `product-images`, Pfad `angebote/<id>/…`). Alle
  defensiv bei fehlender Migration (leere Liste / 503).
- **Admin-UI** `/admin/angebote` (Sidebar-Gruppe „Preise & Aktionen"): Liste +
  Formular — Kamera-Mehrfachauswahl mit `PriceInput` pro Kamera; pro gewählter
  Kamera ein eigener Zubehör-Picker (Dropdown + Mengen). Datumsfelder,
  `pricing_mode`+`fixed_days`, Badge, Bild-Upload (nach dem Speichern),
  Aktiv-Toggle.
- **Kundenseite** `/angebote` (Navbar-Link): Karten-Liste aktiver Angebote, pro
  Kamera-Option ein „Jetzt buchen"-Button → `/kameras/[slug]/buchen?offer=<id>`.
- **Buchungsflow** (`app/kameras/[slug]/buchen/page.tsx`): „Angebots-Modus" wenn
  `?offer=` gesetzt und das Angebot diese Kamera enthält + gültig ist.
  `calcBreakdown` bekam einen `offerOverride`-Parameter (Mietpreis =
  Angebotspreis, `accessoryPrice=0`, Produkt-Rabatte aus). Step 1: Kalender
  bekam additiven `allowedRange`-Prop (Auswahlfenster); `flat`-Angebote
  validieren am Gate die exakte Tagezahl. Step 2: Zubehör read-only („Im Angebot
  enthalten"), Set-/Zubehör-Picker + Basis-Set-Gate übersprungen,
  Verfügbarkeits-Block bei nicht verfügbarem Angebots-Zubehör. Step 5:
  Angebots-Buchungen nutzen den **Direkt-Zahlungspfad** (`handleProceedToPayment`
  → Step 6 PaymentStep → `/buchung-bestaetigt` → `confirm-booking`) statt des
  Warenkorbs — der Cart-Checkout bleibt unverändert (Angebote sind nicht im Cart).
- **Zahlungspfad**: `create-payment-intent` prüft die Preis-Plausibilität bei
  `metadata.offer_id` gegen den Angebotspreis (statt der Preistabelle).
  `confirm-booking` lädt bei `meta.offer_id` das Angebot serverseitig neu, setzt
  `accessory_items` autoritativ aus dem Angebot, prüft den Angebotspreis
  (Admin-Notification bei Abweichung) und speichert `bookings.offer_id`
  (defensiver Insert-Retry ohne die Spalte, falls Migration aussteht).
- **Bewusst nicht im MVP**: Cart-Checkout `/checkout`, manuelle Admin-Buchung,
  Kombination mit Coupons/Aktionen.
- **Go-Live TODO**: Migration `supabase/supabase-angebote.sql` ausführen — ohne
  sie bleibt das Feature inaktiv (APIs liefern leere Listen, normaler
  Buchungsflow unberührt).

### Interner Verbraucher-Zähler (Verbrauchsmaterial, Stand 2026-08-02)
Neuer Katalog-Bereich `/admin/verbrauch` (Sidebar-Gruppe „Katalog", nach
„Inventar", Permission `katalog`) — ein reiner **Zähler für Verbrauchsmaterial**,
das pro Versand/Abholung aufgebraucht wird und NICHT vermietet wird (z.B.
Gummibärchentüten, Füllmaterial). Kein Zusammenhang mit `accessories`/
`inventar_units`, keine Kunden-Sichtbarkeit, keine Verfügbarkeits-/Buchungslogik.
- **Was der Admin kann:** Artikel anlegen (Name + Anfangsbestand), Bestand manuell
  anpassen (−/+ Buttons + „auf Wert setzen"), pro Artikel **Auto-Abzug** aktivieren
  (Häkchen) mit eigener **Abzugsmenge**, und eine **Warnschwelle** setzen.
- **Migration `supabase/supabase-verbrauchsartikel.sql`** (idempotent): Tabelle
  `verbrauchsartikel` (`name`, `bestand INTEGER`, `auto_deduct BOOLEAN`,
  `deduct_qty INTEGER CHECK ≥1`, `warn_threshold INTEGER NULL`,
  `low_stock_notified BOOLEAN` = Dedup gegen Push-Spam, `sort_order`,
  Zeitstempel; RLS service-role-only) **+ additiv** `bookings.consumables_deducted_at
  TIMESTAMPTZ` (Idempotenz-Marker fürs Auto-Abzug, Muster wie `return_arrived_at`).
- **Auto-Abzug** über den Shared-Helper `lib/verbrauch-deduct.ts` →
  `deductConsumablesForBooking(supabase, bookingId)` (fire-and-forget, defensiv,
  wirft nie): (1) **atomarer Claim** auf `bookings.consumables_deducted_at`
  (`.is(marker,null).or('is_test.is.null,is_test.eq.false')`) → exakt **einmal pro
  Buchung**, unabhängig davon welcher Status-Schreiber gewinnt, **Test-Buchungen
  ausgenommen**; (2) alle Artikel mit `auto_deduct=true` um `deduct_qty` runter,
  **Floor bei 0** (nie negativ); (3) Unterschreitet der neue Bestand `warn_threshold`
  und `!low_stock_notified` → einmalig `verbrauch_low_stock`-Benachrichtigung
  (Push an Katalog-Mitarbeiter/Owner) + Flag setzen (wird beim manuellen
  Hochsetzen über die Schwelle wieder zurückgesetzt → Warnung reaktiviert).
- **Eingehängt in alle 6 Status-Schreiber** (fire-and-forget nach erfolgreichem
  Flip auf `shipped`/`picked_up`): `booking/[id]/mark-shipped`, `ship-booking`,
  `cron/sendcloud-status-sync` (shipped-Flip), `update-booking-status`
  (shipped+picked_up), `booking/[id]` PATCH (shipped+picked_up),
  `handover/[bookingId]` (picked_up, nur wenn `statusUpdated`). Der Helper ist
  idempotent, daher auch bei den nicht-status-atomaren Schreibern sicher.
- **APIs** (Permission `katalog` via `middleware.ts`, kein In-Route-Check):
  `GET/POST /api/admin/verbrauch` (Liste / anlegen),
  `PATCH/DELETE /api/admin/verbrauch/[id]`. PATCH kennt zwei Modi in einem Body:
  Feld-Edit (`name`/`auto_deduct`/`deduct_qty`/`warn_threshold`/`bestand`) **und**
  Delta `{ adjust: ±N }` (Floor bei 0). Defensiv bei fehlender Migration (GET →
  leere Liste + `migration_pending`, POST/PATCH → 503). Audit `verbrauch.create`/
  `.update`/`.adjust`/`.delete` (+ Labels im Aktivitätsprotokoll).
- **Notification-Typ** `verbrauch_low_stock` in `lib/notification-types.ts`
  (Gruppe Katalog, Permission `katalog`) + Icon in `NotificationDropdown` — greift
  automatisch in die Pro-Mitarbeiter-Push-Prefs.
- **Trigger-Zeitpunkt + Zubehör-Verknüpfung + Foto (Erweiterung Stand 2026-08-02):**
  additive Spalten (idempotent an dieselbe Migration angehängt):
  `verbrauchsartikel.deduct_trigger TEXT DEFAULT 'shipment'` (`shipment` = bei
  Versand/Abholung, `return` = bei Rückgabe/Buchung `completed`; **nicht** `trigger`
  genannt = Postgres-Keyword, CHECK per DO-Guard),
  `linked_accessory_ids TEXT[] DEFAULT '{}'` (Verknüpfung mit **mehreren**
  `accessories.id`; das alte `linked_accessory_id TEXT` bleibt als Lese-Fallback),
  `image_url TEXT NULL` (Referenzfoto), `notiz TEXT NULL` (Freitext, z.B.
  Nachbestell-Link). Plus `bookings.consumables_returned_deducted_at TIMESTAMPTZ`
  = **separater** Rückgabe-Marker (unabhängig vom Versand-Marker → dieselbe
  Buchung kann bei Versand UND Rückgabe je einmal abziehen).
  - **Helper `deductConsumablesForBooking(supabase, bookingId, phase='shipment')`**
    ist phasen-fähig: claimt den phasen-eigenen Marker, filtert Artikel per
    `deduct_trigger === phase` (fehlende Spalte → `'shipment'`). **Verknüpfte**
    Artikel (`linked_accessory_ids`, sonst Legacy-Einzelfeld) werden nur abgezogen,
    wenn die Buchung **mindestens eines** der Zubehörteile enthält, und **skaliert
    nach Gesamt-Stückzahl aller verknüpften Teile** (Set-Auflösung via
    `resolveAccessoryItems` aus `lib/booking-accessory-apply.ts`,
    `deduct_qty × Σ count`). Unverknüpfte = einmal pro Buchung. Die 6 Versand-Hooks
    bleiben unverändert (Default-Phase). Anwendungsfall: ein Klebepad mit mehreren
    Halterungs-Typen verknüpft → jede zurückgegebene Halterung zieht ein Pad ab.
  - **4 Rückgabe-Hooks** (fire-and-forget, `phase='return'`, nur bei `completed`,
    NICHT bei `damaged`): `return-booking`, `return-checklist`,
    `update-booking-status`, `booking/[id]` PATCH. Der Return-Marker garantiert
    Einmaligkeit über alle vier.
  - **Foto-Upload** `POST /api/admin/verbrauch-image` (multipart `id`+`file`,
    Magic-Byte-Check via `isAllowedImage`/`detectImageType`, Bucket
    `product-images` Pfad `verbrauch/<id>/…`, max 8 MB, JPG/PNG/WebP) — mirror von
    `accessory-part-images`, gibt `{ url }` zurück; die URL wird über POST/PATCH
    `image_url` gespeichert. Permission `katalog` über den `/api/admin/verbrauch`-
    Prefix. Neu-Anlegen nutzt eine temporäre `tmp-…`-ID für den Pfad.
  - **API + UI:** Sanitizer in `lib/verbrauch-sanitize.ts`. POST/PATCH akzeptieren
    `deduct_trigger`/`linked_accessory_ids`/`image_url`/`notiz`; der defensive
    Insert/Update-Retry ohne die neuen Spalten liefert jetzt eine **`warnings`**-
    Meldung zurück (statt still zu droppen) → das UI zeigt „…Migration (erneut)
    ausführen". Die Seite lädt `/api/admin/accessories` für die **Mehrfach-
    Auswahl** (Checkbox-Liste + Suche), zeigt „Abzug bei"-Select, Notiz-Textarea
    (URLs auf der Karte klickbar), Foto-Thumbnail auf der Karte (Klick →
    Lightbox), Trigger-/🔗-Badges. Foto + Notiz erscheinen erst, wenn die neuen
    Spalten in der DB existieren (sonst greift die Warnung).
  - **Zubehör-Auswahl nach Kamera gruppiert:** die Mehrfach-Auswahl lädt
    zusätzlich `/api/products` und gruppiert das Zubehör per
    `accessories.compatible_product_ids` unter Kamera-Überschriften (leere
    Kompatibilität → Gruppe „Alle Kameras", unbekannte IDs → „Ohne
    Kamera-Zuordnung"). Ein Zubehör mit mehreren kompatiblen Kameras erscheint
    unter jeder — so sind gleichnamige, kameraspezifische Einträge (z.B. drei
    „Extra Akku", je Kamera) unterscheidbar. Auswahl bleibt id-basiert.
- **Go-Live TODO:** siehe „Noch offen".

### Projektablage — private Datei-Ablage im Admin (Stand 2026-09-03)
Eigener Bereich `/admin/projektablage` (Sidebar-Sektion **„Privat"**), in dem
der Owner Projektstände eines **fremden Nebenprojekts** hochlädt, durchsieht und
wieder herunterlädt. Hat fachlich nichts mit dem Verleih zu tun — nutzt nur die
vorhandene Admin-Hülle (Login, Design-Tokens, Supabase Storage).

**Modell:** Projekt → Stände (v1, v2, v3 …) → Dateien. Jeder Upload ist ein
**neuer Stand daneben**, alte bleiben unangetastet. Ordnerstruktur bleibt
erhalten, alle Dateitypen erlaubt (php, py, Binaries …), Ansicht ist reines
Durchsehen + Herunterladen (bewusst **kein** Code-Viewer).

- **Migration `supabase/supabase-projektablage.sql`** (idempotent): drei Tabellen
  `projekt_ablage_projekte` / `_staende` / `_dateien`, RLS aktiv **ohne** Policy
  (nur service_role) + `REVOKE ALL … FROM anon, authenticated` gemäß
  Sicherheits-Audit. Bucket `projekt-ablage` (privat) wird beim ersten Upload
  vom Code selbst angelegt; die SQL enthält zusätzlich einen
  `storage.buckets`-Fallback.
- **⚠️ Die DB ist die Wahrheit über den Dateibaum, der Storage nur das
  Blob-Lager.** Der echte relative Pfad (`src/lib/foo.php`) steht in
  `dateien.rel_pfad`; im Storage liegt die Datei unter
  `<projekt_id>/<stand_id>/<uuid>`. Grund: `storage.list()` listet nur EINE
  Ebene pro Aufruf — ein tiefer Baum wäre Dutzende Roundtrips. Nebeneffekt:
  Path-Traversal ist konstruktiv unmöglich, Umlaute/Leerzeichen/Länge können
  den Storage nicht stören.
- **⚠️ Direkt-Upload Browser → Supabase, NICHT über den Server.** Jeder andere
  Upload im Repo zieht die Datei komplett in den RAM (`Buffer.from(await
  file.arrayBuffer())`, höchstes Limit sonst 50 MB). Hier erzeugt der Server nur
  signierte Upload-URLs (`createSignedUploadUrl`), der Browser lädt direkt hoch
  (`uploadToSignedUrl`, 4 parallel, Batches à 100). **Erster Einsatz dieses
  Musters im Repo** — bei künftigen Groß-Uploads hier abschauen.
  Der Upload-Dialog baut sich dafür einen **eigenen** Supabase-Client mit
  `persistSession: false`: der geteilte `createBrowserClient()` nutzt denselben
  localStorage-Schlüssel wie der Kunden-Login und würde bei angemeldetem Kunden
  dessen Token mitschicken.
- **Ablauf:** `POST …/staende` (Metadaten + Datei-Zeilen) → `POST
  …/staende/[id]/upload-urls` (Batch) → Direkt-Upload → `POST
  …/staende/[id]/finalize`. **Finalize glaubt dem Browser nicht**, sondern
  listet den Storage-Ordner und behält nur, was wirklich dort liegt — sonst
  hätte ein abgebrochener Upload einen Stand hinterlassen, der vollständig
  aussieht und Lücken hat. Ist der Storage beim Prüfen nicht erreichbar, wird
  bewusst nichts verworfen (`storage_nicht_geprueft` in der Antwort).
- **Abbruch mitten drin:** Der Stand bleibt auf `status='uploading'` und
  erscheint gedämpft als „unvollständig" mit **Aufräumen**-Knopf (löscht
  DB-Zeilen + Storage-Objekte). Kein Cron nötig.
- **Ordner-Upload:** Drop-Zone mit `DataTransferItem.webkitGetAsEntry()`
  (rekursiv, `readEntries` liefert nur Häppchen → Schleife) + Knopf „Ordner
  wählen" (`webkitdirectory`) als Fallback. **Ignore-Liste** (`node_modules`,
  `.git`, `.next`, `__pycache__`, `dist`, `vendor`, Logs …) ist per Häkchen
  abschaltbar und zeigt „N übersprungen" — ohne sie landen zehntausende
  Dateien in der Ablage.
- **ZIP-Upload (Stand 2026-09-03):** Ein ZIP kann per Drop oder Knopf **„ZIP
  wählen"** gewählt werden und wird **im Browser** entpackt (`unzip` aus
  `fflate` — schon als Dependency für den ZIP-Download da), danach läuft die
  Dateiliste durch **exakt dieselbe** Pipeline wie ein Ordner-Upload
  (Sanitizer → Ignore-Liste → signierte Direkt-Uploads). ⚠️ **Bewusst KEIN
  serverseitiges Entpacken:** das würde das komplette Archiv in den RAM des
  Node-Prozesses ziehen und damit genau das Muster brechen, wegen dem der
  Upload überhaupt am Server vorbeigeht. Der Preis ist, dass das entpackte
  Archiv kurz im Browser-Speicher liegt → **`MAX_ZIP_BYTES = 300 MB`**
  (`lib/projektablage-shared.ts`), darüber verweist die Fehlermeldung auf den
  Ordner-Upload. Vor dem Entpacken ein **Magic-Byte-Check** (`PK`) für eine
  brauchbare Meldung statt eines fflate-Absturzes; ein passwortgeschütztes
  Archiv wird abgefangen. Ordner-Einträge (Pfad endet auf `/`) werden
  verworfen — die Struktur steckt in den Dateipfaden. Der Wurzelordner aus dem
  Archiv bleibt erhalten (gleiches Verhalten wie beim Ordner-Upload, wo
  `webkitRelativePath` ihn ebenfalls mitführt). Zip-Slip ist unmöglich, weil
  jeder Pfad ohnehin durch `sanitizeRelPath` läuft und im Storage nur eine
  UUID steht. Mischen erlaubt: ZIPs in der Auswahl werden ersetzt, andere
  Dateien wandern unverändert mit.
- **Download:** Einzeldatei über Signed-URL-**Redirect** (Datei geht nie durch
  den Node-Prozess). Ganzer Stand als **Streaming-ZIP** (`lib/projektablage-zip.ts`,
  neue Dependency **`fflate`** — ~800 KB, keine Sub-Dependencies): Signed URLs in
  100er-Batches (6 h gültig), Dateien sequenziell durchgereicht, Rückstau über
  `controller.desiredSize`. Speicherbedarf bleibt bei **einer** Datei, egal wie
  groß der Stand ist. Bereits komprimierte Endungen (Bilder, Videos, .zip)
  laufen als `ZipPassThrough` durch, alles andere als `ZipDeflate`. Nicht ladbare
  Dateien landen als `_FEHLENDE-DATEIEN.txt` im Archiv statt den Download zu
  zerstören. Kein `Content-Length` → kein Fortschrittsbalken im Browser
  (bewusster Preis fürs Streaming).
- **Download in der installierten iOS-App (Stand 2026-09-04):** Ein reiner
  `<a href>` auf eine `attachment`-Antwort tut in der vom Homescreen gestarteten
  App (Standalone-Modus) **gar nichts** — iOS hat dort keinen Download-Manager,
  der Tipp verpufft ohne Rückmeldung (betraf „Als ZIP" **und** jede Einzeldatei
  im Dateibaum). Neue Komponente `app/admin/projektablage/DownloadLink.tsx`:
  am Rechner bleibt es der schlichte Link (Browser streamt direkt auf die
  Platte); in der App (`navigator.standalone` / `display-mode: standalone`)
  **und generell auf Handy/Tablet** (`istMobilesGeraet`: iPhone/iPad/Android
  per UA, iPadOS über Mac-UA + Touch; erst nach dem Mount ermittelt → kein
  Hydration-Mismatch) holt sie die Datei
  per `fetch` mit Fortschritt in ein Modal und bietet sie danach über
  `navigator.share({ files })` an → Teilen-Blatt → „In Dateien sichern".
  ⚠️ **Das Teilen hängt an einem eigenen Tipp** („📥 Sichern / Teilen"), nicht
  am ursprünglichen Klick: Safari erlaubt `navigator.share` nur innerhalb einer
  Nutzer-Aktion, nach dem asynchronen Laden wäre die verstrichen. Ohne
  Share-API Fallback auf Objekt-URL + `<a download>`. Speicher-Schutz: über
  600 MB (`MAX_APP_DOWNLOAD_BYTES`) wird in der App nicht geladen, sondern auf
  Safari/Rechner verwiesen (die Datei müsste komplett in den Browser-Speicher).
  Nebeneffekt: Server-Fehler (503 Migration, 404 …) werden jetzt als Meldung
  angezeigt statt als nackte JSON-Seite.
- **ZIP-Download: Fortschritt gegen Inhalt, nicht gegen Endgröße (Stand 2026-09-04):**
  Das Modal zeigte beim Streaming-ZIP „5,5 MB von etwa 38,1 MB" und danach
  „13,1 MB" — sah aus wie ein Abbruch bei einem Drittel. Tatsächlich ist
  `bytes_gesamt` die Summe der Dateien **vor** dem Packen; das ZIP wird beim
  Streamen mit Deflate komprimiert und ist bei Quellcode typisch ein Drittel
  so groß. Der Download war vollständig, nur die Anzeige log. Fix in
  `DownloadLink.tsx`: neue Prop `archiv={{ inhaltBytes, dateien }}` statt
  `groesseBytes` für die beiden ZIP-Stellen. Während des Ladens steht „X
  geladen · Inhalt vor dem Packen: Y · N Dateien" mit **Laufbalken** (keine
  Prozentzahl — die Endgröße ist erst am Schluss bekannt). Danach prüft
  `zipAbschlussAusTeilen()` (`lib/projektablage-shared.ts`, pure, 5 Tests)
  den Schwanz der empfangenen Bytes auf den ZIP-Abschluss (EOCD-Signatur
  `50 4b 05 06`, Kommentarlänge muss exakt bis zum Ende reichen — sonst ist
  es ein zufälliges Muster mitten in den Daten) und liest die Eintragszahl:
  **„✓ Vollständig — N Dateien im Archiv"**, bei weniger Einträgen als
  erwartet ein amber Hinweis auf `_FEHLENDE-DATEIEN.txt`, ohne Abschluss ein
  Fehler („Übertragung unterbrochen") statt einer Datei, die sich nicht
  öffnen ließe. Einzeldateien (exakte Größe bekannt) behalten den
  Prozentbalken. Der Speicher-Schutz nutzt bei Archiven `inhaltBytes` als
  Obergrenze (das ZIP wird nie größer als sein Inhalt).
- **Downloads immer als `attachment`** (`createSignedUrl(..., { download })`):
  im Bucket liegen `.html`/`.svg`/`.php` im Klartext, die der Supabase-Origin
  sonst rendern würde.
- **Owner-only:** `guardOwner()` in **jeder** Route (`me.role !== 'owner'` → 403)
  — es gibt keinen Owner-Permission-Key, das ist im Repo durchgängig
  route-intern gelöst. Zusätzlich als `system` in `middleware.ts` (beide
  Tabellen) **und** in der zweiten Tabelle in `lib/admin-users.ts` gemappt.
  Der Master-Passwort-Login (`legacy-env`) hat Rolle owner und kommt durch;
  deshalb steht der Sidebar-Eintrag in einer eigenen `NavSection` **„Privat"**
  und nicht in „Mein Bereich" (die Gruppe wird nur bei
  `me.id !== 'legacy-env'` gerendert und wäre dann unsichtbar).
- **Limits:** 1 GB pro Datei, 5 GB + 5 000 Dateien pro Stand, Pfad max. 400
  Zeichen / 40 Ebenen. Rate-Limit auf die URL-Ausgabe.
- **Dateien:** `lib/projektablage-shared.ts` (pure — auch im Browser nutzbar:
  Sanitizer, Ignore-Liste, Limits, `fmtBytes`), `lib/projektablage.ts`
  (server-only: Owner-Gate, Bucket, Storage-Aufräumen), `lib/projektablage-zip.ts`,
  8 Routen unter `app/api/admin/projektablage/…`, Seite
  `app/admin/projektablage/{page,UploadDialog}.tsx`.
- **Tests:** `lib/__tests__/projektablage-shared.test.ts` (14 — Sanitizer inkl.
  Zip-Slip: `../../etc/passwd`, `C:\…`, NUL-Bytes, Tiefe/Länge) +
  `lib/__tests__/projektablage-zip.test.ts` (4 — echtes Archiv über lokalen
  HTTP-Server erzeugt und wieder entpackt, inkl. 3-MB-Datei über viele Chunks).
- **Audit:** `projektablage.projekt_create/_update/_delete`,
  `projektablage.stand_upload/_delete` (Labels im Aktivitätsprotokoll).
- **Go-Live TODO:** siehe „Noch offen".

## Offene Punkte

### Reel-Workflow-Refactor (in Arbeit, Stand 2026-04-27)
Aktuelle Reel-UX ist zu unübersichtlich (Detailseite ~756 Zeilen Wand, Erstellung 1-Screen, kein Redaktionsplan, Vorlagen-Seite vermischt Settings + Music + Templates). Plan: 5 Schritte. **Schritt 1 ist gemerged (Commit `f7ddf89`)**, der Rest steht noch.

**Sidebar-Wireframe (final, in Schritt 1 umgesetzt):**
```
Social Media (Collapse)
├─ Übersicht
├─ Posts
├─ Neuer Post
├─ Reels (Sub-Collapse, neu)
│  ├─ Übersicht
│  ├─ Neues Reel
│  ├─ Redaktionsplan          ← Seite existiert noch nicht (Schritt 5)
│  ├─ Vorlagen
│  └─ Einstellungen           ← Schritt 1 ✓ (eigene Seite)
├─ Themen & Serien
├─ Redaktionsplan (Posts)
├─ KI-Plan (Bulk, Posts)
└─ Vorlagen (Posts)
```
Implementierung: `components/admin/AdminLayoutClient.tsx` — neue Komponente `ReelsCollapse` (analog `BlogCollapse`), `SOCIAL_ITEMS` aufgeteilt in `SOCIAL_POSTS_ITEMS_BEFORE` + `SOCIAL_POSTS_ITEMS_AFTER`, dazwischen `<ReelsCollapse>`. Highlight-Logik: `SocialCollapse` highlightet **nicht**, wenn man auf einem Reels-Pfad ist (sondern nur die Reels-Collapse).

**Schritt 1 — Sidebar-Sub-Nav + Einstellungen abspalten ✓ (Commit `f7ddf89`)**
- Neue Komponente `ReelsCollapse` in `AdminLayoutClient.tsx`, eingehängt in `SocialCollapse` zwischen "Neuer Post" und "Themen & Serien"
- Neue Seite `app/admin/social/reels/einstellungen/page.tsx` — Card-Layout mit API-Keys, Standard-Dauer, Branding, Voice-Over (extrahiert aus `vorlagen/page.tsx`)
- `vorlagen/page.tsx` zeigt nur noch Templates + Musikbibliothek + Link "Einstellungen" oben rechts
- Sidebar-Link `/admin/social/reels/zeitplan` ist drin, **Seite existiert aber noch nicht** → Schritt 5 muss diese Seite anlegen

**Schritt 2 — Detailseite mit Tabs ✓**
Datei `app/admin/social/reels/[id]/page.tsx` von 1-Wand-Layout (756 Z.) auf 4-Tab-Struktur umgebaut. State + Handler 1:1 erhalten, JSX neu strukturiert.
- **Header (immer sichtbar):** Back-Link, Titel, Status-Badge, TEST-Badge, „erstellt am", rechts: „Render abbrechen" (nur bei `rendering`/`publishing`), „Neu rendern", „Löschen". Toast (`feedback`) + `<ReelRenderStatus>`-Banner + Audio-Stumm-Hinweis bleiben über den Tabs.
- **Neue State-Variable:** `activeTab: 'preview' | 'content' | 'scenes' | 'render'` — Default `'preview'`. Alte `showScript/showLog/showMetrics` entfallen (Inhalte sind in den Tabs jetzt immer aufgeklappt).
- **Tab „Vorschau":** Video links (9:16), rechts kontextabhängiger „Nächster Schritt"-Block basierend auf `reel.status`:
  - `failed` → rote Fehlerbox + „Neu rendern"-Button
  - `rendering`/`publishing` → Hinweistext (Status oben aktualisiert)
  - `pending_review`/`rendered`/`draft` (canApprove + isReady) → „Freigeben"-Button (manuell veröffentlichen) + datetime-local + „Einplanen"
  - `approved` → „Jetzt veröffentlichen"
  - `scheduled` → geplanter Zeitpunkt + „Jetzt veröffentlichen"
  - `published` → grüne Bestätigung + FB/IG-Permalink-Links
  - `partial` → orange Hinweis + „Erneut veröffentlichen"
- **Tab „Inhalt":** Caption-Textarea (8 Zeilen + Zeichenzähler) + Hashtags-Input + datetime-local + „Speichern"-Button. Plattformen + Account-IDs read-only unten.
- **Tab „Szenen":** Migration-Banner falls `segmentsMissing`, dann bestehender Phase-3.2-Segment-Grid (Body-Tausch-Buttons) + Hinweis falls Reel pre-Phase-3.
- **Tab „Render & Skript":** KI-Skript (immer aufgeklappt, nicht mehr collapsible), Render-Metriken (immer aufgeklappt), Render-Log (immer aufgeklappt), Fallback-Hinweis falls weder Metriken noch Log vorhanden. Tab-Badge mit ⚠ wenn `error_message` gesetzt.
- **Tab-Counter:** „Szenen (N)" zeigt Anzahl persistierter Segmente.
- **Modals (Delete + Query)** bleiben tab-unabhängig am Ende des Components.
- Variable `canPublishNow` entfernt (durch direkte Status-Checks pro Tab-Block ersetzt).

**Schritt 3 — Neues-Reel-Wizard (TODO)**
Datei: `app/admin/social/reels/[id]/page.tsx` (aktuell 756 Zeilen Wand). State + Handler 1:1 erhalten, JSX neu strukturieren:
- **Header (immer sichtbar):** Back-Link, Titel, Status-Badge, TEST-Badge, „erstellt am", rechts: „Neu rendern" + „Löschen"
- **Toast** für `feedback`-Message, **`<ReelRenderStatus>`-Banner** (existiert) während Render
- **4 Tabs** (`useState<'preview'|'content'|'scenes'|'render'>('preview')`):
  - **Vorschau** — Video links (9:16), rechts „Nächster Schritt"-Block mit kontextabhängigem Primary-Button basierend auf `reel.status`:
    - `rendering` → „Render abbrechen" (`handleResetRender`)
    - `failed` → „Neu rendern" + Error-Message-Box
    - `rendered`/`pending_review`/`draft` → „Freigeben" + „Einplanen" (datetime-local + Button), nutzt bestehende `handleApprove(false|true)`
    - `approved`/`scheduled` → „Jetzt veröffentlichen" (`handlePublishNow`)
    - `published` → FB+IG-Permalink-Links
  - **Inhalt** — Caption-Textarea + Hashtags-Input + Schedule-Input + „Speichern"-Button (`handleSave`). Plattformen + Account-Namen read-only.
  - **Szenen** — bestehender Segment-Grid (Z. 524–605) + Migration-Banner + Query-Modal
  - **Render & Skript** — KI-Skript-JSON-Viewer (immer aufgeklappt), Render-Metriken (immer aufgeklappt), Render-Log (immer aufgeklappt), Audio-Warning-Banner falls stumm (Z. 363–368)
- Tab-Badge mit Counter sinnvoll für „Szenen (N)" und ⚠ in „Render" wenn `error_message` gesetzt
- Modals (Delete + Query) bleiben unverändert am Ende

**Schritt 3 — Neues-Reel-Wizard ✓**
Datei `app/admin/social/reels/neu/page.tsx` (vorher 280 Z. 1-Screen-Form, jetzt 4-Schritt-Wizard mit Stepper).
- **State zentral:** `step: 1|2|3|4` + Formfelder einzeln (kein useReducer, da Felder ohnehin separat).
- **Stepper oben:** 4 Kacheln (Idee / Visuelles / Verteilung / Bestätigen), aktiv = orange, fertig = emerald-Haken.
- **Schritt 1 — Idee:** Vorlage-Dropdown + Topic (Pflicht) + Kamera (optional). Skript-Prompt-Vorschau füllt `{topic}`/`{product_name}`/`{keywords}` direkt aus dem Template-`script_prompt` ein.
- **Schritt 2 — Visuelles:** Keywords-Input + Live-Preview-Grid aus Pexels/Pixabay (nutzt `GET /api/admin/reels/preview-stock?query=…&source=…`, zeigt 6 Treffer als 9:16-Video-Tiles mit Quelle/Auflösung/Dauer-Overlay). Musik-Dropdown (`/api/admin/reels/music`). Plattformen-Checkboxen mit Pflichtfeld-Validierung.
- **Schritt 3 — Verteilung:** FB-Page-Dropdown (conditional auf Facebook) + IG-Account-Dropdown (conditional auf Instagram). Radio-Toggle „Sofort generieren" vs. „In Redaktionsplan einreihen". Plan-Option ist disabled+greyed mit Hinweis „kommt mit Schritt 5".
- **Schritt 4 — Bestätigen:** `<dl>` mit allen gewählten Feldern (Vorlage, Topic, Kamera, Keywords, Plattformen, Musik, FB-Seite, IG-Account, Timing) + amber Kosten-Box (~0,02 € Claude + ~0,003 € TTS). „Reel generieren" ruft POST `/api/admin/reels` und springt auf Detail-Seite.
- **Navigation:** Zurück-Button (disabled in Schritt 1), Weiter-Button (validiert via `canGoNext()` — Topic+Template in S1, mind. 1 Plattform in S2, gültiger Schedule in S3), in Schritt 4 wird Weiter zu „Reel generieren".
- **Preview-API-Vertrag:** liefert `{ externalId, downloadUrl, width, height, durationSec, attribution }` — kein `thumb`-Feld. Frontend zeigt das Video direkt mit `preload="metadata"` als Tile (Browser zieht nur die ersten Bytes).

**Schritt 4 — Übersichtsliste mit Bulk + Filtern ✓**
Datei `app/admin/social/reels/page.tsx` (vorher 188 Z.). Lädt jetzt unbedingt alle (limit=200) und filtert/zählt client-seitig — dadurch sind die Counter pro Status-Pill immer richtig, egal welcher Filter aktiv ist.
- **Status-Pills mit Counter** (`{ '': allReels.length }` + pro Status). Aktive Pill ist dunkel, Counter sitzt als kleines Badge daneben.
- **Hybrid-Sort `hybridSort()`:** `scheduled` zuerst nach `scheduled_at` ASC, alles andere nach `created_at` DESC. Dadurch landet die nächste planmäßige Veröffentlichung immer ganz oben.
- **`nextStepHint(reel)`-Helper** liefert pro Reel einen kontextabhängigen Status-Hint mit Farbklasse: „Wartet auf Freigabe", „Geplant für TT.MM. HH:MM", „Render fehlgeschlagen — neu starten?", „Bereit — manuell veröffentlichen", „Nur teilweise gepostet — erneut versuchen?" usw. Wird auf der Karte unter Caption angezeigt.
- **Hover-Preview:** `onMouseEnter`/`onMouseLeave` setzen `hoveredId`. Wenn die Karte gehovert + `video_url` vorhanden, ersetzt ein `<video muted autoPlay loop>` das Thumbnail. Mobile sieht weiterhin das Standbild.
- **Bulk-Auswahl:** Checkbox in jeder Karte (Top-Left, mit Stop-Propagation über separates `<label>` außerhalb des Detail-Links). Sticky Bulk-Bar oben (`sticky top-0 z-10`) mit „Freigeben"/„Löschen"/„Auswahl aufheben" + Counter. „Alle X sichtbaren auswählen"-Link wird angezeigt wenn Liste vorhanden + Auswahl leer.
- **Bulk-Veröffentlichen NICHT** in der Bulk-Bar — Hinweistext: „Veröffentlichen läuft pro-Reel über die Detail-Seite (Meta-Rate-Limits)". Verhindert Massen-Posting-Fehler.
- **Auto-Refresh** bei `rendering`/`publishing`-Reels alle 5 Sek (wie vorher).

**Bulk-API:** `POST /api/admin/reels/bulk` mit `{ action: 'approve'|'delete', ids: string[] }` (max 100).
- `approve`: lädt zuerst alle Reels per `in('id', ids)`, filtert auf `status IN ('pending_review','rendered','draft') AND video_url NOT NULL`, setzt nur diese auf `approved`. Antwort: `{ approved: N, skipped: M }`.
- `delete`: räumt zuerst `social-reels/{id}/{video.mp4,thumb.jpg}` aus dem Storage (best-effort), dann `delete().in('id', ids)`. Kein Remote-Delete (zu viele API-Calls bei Bulk). Antwort: `{ deleted: N }`.
- Audit-Log: `reel.bulk_approve` bzw. `reel.bulk_delete` mit allen IDs als comma-separated entityId + Count in changes.

**Schritt 5 — Redaktionsplan + Bulk-Generator (TODO, größter Aufwand)**
Tabelle `social_reel_plan` ist seit `supabase-reels.sql` da. Spalten: `id, scheduled_date, scheduled_time, topic, template_id, status, generated_reel_id, error_message, …` (analog `social_editorial_plan` für Posts). Der Cron `app/api/cron/reels-generate/route.ts` liest jetzt daraus und generiert Reels automatisch.

Vorbild: `/admin/social/zeitplan` (Posts) + `/admin/social/plan` (Bulk-Generator). Blueprint:
- **Neue Seite `app/admin/social/reels/zeitplan/page.tsx`** — 3-Spalten-Layout: Plan-Liste (Datum-Kacheln, klickbar für Inline-Edit) | rechts Plan-Eintrag-Detail mit Buttons „⚡ Jetzt generieren" / „🚀 Sofort posten" / „Bearbeiten" / „Löschen" / „Überspringen". Status-Workflow `planned → generating → generated → reviewed → published`.
- **Optional Schritt 5b: Bulk-Plan-Generator `app/admin/social/reels/plan/page.tsx`** (analog `/admin/social/plan`) — Eingabe: N Reels über M Wochen, Wochentag-Pills, Uhrzeit, Plattformen, Background-Job mit Progress-Bar.
- **Neue API-Routen unter `/api/admin/reels/plan/`:**
  - `GET/POST /api/admin/reels/plan` — Liste / Anlegen
  - `GET/PATCH/DELETE /api/admin/reels/plan/[id]`
  - `POST /api/admin/reels/plan/[id]/generate` — sofort generieren (extrahierte Logik aus dem bestehenden `POST /api/admin/reels` als reusable Helper in `lib/reels/`)
  - Optional `POST /api/admin/reels/plan/bulk` für Bulk-Generator
- **Cron `app/api/cron/reels-generate/route.ts` ✓ implementiert** (stündlich `0 * * * *`) analog `social-generate`: prüft `reels_settings.auto_generate`, Wochentag + Zeitfenster (Berlin), scannt fällige `social_reel_plan`-Einträge (`status='planned'`, `scheduled_date <= today + auto_generate_schedule_days_before`), generiert via `generateReel()` aus `lib/reels/orchestrator`. Semi-Modus: `pending_review` + Admin-Notification `reel_ready`. Voll-Modus: direkt `status='scheduled'` mit `scheduled_at`.
- **Settings-Block in `/admin/social/reels/einstellungen` ✓ implementiert** — neue Card „Automatische Generierung" mit Toggle, Semi/Voll-Modus-Karten, Wochentage-Pills (zeigt „X Reels/Woche"), Zeitfenster, Vorlaufzeit-Slider. Neue Felder in `reels_settings`: `auto_generate`, `auto_generate_mode`, `auto_generate_weekdays[]`, `auto_generate_time_from`, `auto_generate_time_to`, `auto_generate_schedule_days_before`.
- **Social-Posts Einstellungen (`components/admin/SocialEinstellungenContent.tsx`) ✓ umstrukturiert** — drei separate Cards: „Automatische Generierung" (Blog-Stil: Toggle, Semi/Voll, Wochentage-Pills mit „X Posts/Woche", Zeitfenster, Vorlaufzeit, Faktencheck, Cron-URL), „Auto-Post-Trigger" (blog_publish etc.), „KI-Konfiguration" (Ton, Kontext, Hashtags).

**Test/Live-Hinweis:** Im Test-Modus springt der Cron früh raus (kein OpenAI/Pexels-Spend), analog `social-generate`.

**Reihenfolge der Implementierung war:** 1 → 2 → 3 → 4 → 5. Jeder Schritt für sich committable. Schritt 5 ist deutlich größer als die anderen — kann auf 5a (UI + APIs für Plan-CRUD) und 5b (Bulk + Cron) gesplittet werden.

**Vor jedem Push:** `npx tsc --noEmit` + `npx next lint` (siehe Regel oben). `npx next build` läuft in der Sandbox NICHT (kein Google-Fonts-Zugang).

### Check-Tool
- **`supabase-migrationen-status-check.sql`** — Read-only SQL-Script im Repo-Root. Listet je Migration `ERLEDIGT` / `OFFEN` / `MANUELL` / `NICHT AUSFUEHREN` (Backfill-/Cleanup-/Reset-Scripts werden klar markiert). Nach jedem Deploy neuer Migrationen einfach nochmal laufen lassen und erledigte manuell nach `erledigte supabase/` verschieben.

### Ausgeführte Migrationen (erledigt)
- ~~`supabase-bookings-edit-adjustment.sql`~~ (Bestellbearbeitung: `bookings.adjustment_payment_link_id/amount/status/note` — liegt in `erledigte supabase/`, war irrtümlich noch unter „Noch offen" gelistet)
- ~~`supabase-profiles-country.sql`~~ (Lieferländer-Beschränkung nur DE / `profiles.country` — am 2026-07-15 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-customer-login-history.sql`~~ (Login-Verlauf pro Kundenkonto — am 2026-06-21 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-profiles-deviating-addresses.sql`~~ (Abweichende Liefer-/Rechnungsadresse pro Kunde — am 2026-06-10 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-bookings-invoice-address.sql`~~ (Abweichende Rechnungsadresse pro Buchung — am 2026-05-28 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-content-coupon-counter.sql`~~ (UGC-Content-Coupon-Counter `C2R-CONTENT-NNN` — am 2026-05-23 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-invoice-versions.sql`~~ (Rechnungs-Versionierung / `invoice_versions` — am 2026-05-19 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-accessories-included-parts-images.sql`~~ (Bild pro Zubehör-Bestandteil — am 2026-05-16 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-bookings-liability-override.sql`~~ (manuelle Kamera-/Zubehör-Anpassung der internen Haftungs-Box — am 2026-05-16 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~`supabase-bookings-wbw-finalized.sql`~~ (WBW-Finalisierung + PDF-E-Mail — am 2026-05-16 ausgeführt, Datei nach `erledigte supabase/` verschoben)
- ~~Google Reviews: Places API (New) eingebunden~~
- ~~`supabase-zubehoer-verfuegbarkeit.sql`~~
- ~~`supabase-widerruf-consent.sql`~~ (§ 356 Abs. 4 BGB Consent)
- ~~`supabase-product-units.sql`~~ (Seriennummern-Tracking)
- ~~`supabase-unit-assignment-lock.sql`~~ (race-sichere Unit-Zuweisung)
- ~~`supabase-push-subscriptions.sql`~~ + VAPID-Keys (Admin-PWA-Push live)
- ~~`supabase-social.sql` + `-extended` + `-image-position` + `-permalinks`~~ (Social-Modul komplett)
- ~~`supabase-waitlist.sql`~~ + ~~`supabase-waitlist-use-case.sql`~~ (Benachrichtige-mich-Liste + Use-Case)
- ~~`supabase-coupon-atomic-increment.sql`~~ (Gutschein-Race-Fix)
- ~~`supabase-invoice-numbers-gobd.sql`~~ (GoBD-Counter angelegt, Code-Umstellung folgt separat zum Jahreswechsel mit Steuerberater-Rücksprache)
- ~~`supabase-storage-rls.sql`~~ (Bucket-RLS contracts/id-documents/damage-photos)
- ~~`supabase-performance-indizes.sql`~~ (8 Indizes: bookings.user_id, bookings.created_at, bookings(product_id,rental_from,rental_to), email_log.booking_id, blog_posts(status,created_at), social_posts(status,scheduled_at), waitlist_subscriptions.product_id, rental_agreements.booking_id)
- ~~`supabase-customer-ugc.sql`~~ + Storage-Bucket `customer-ugc` angelegt (Kundenmaterial-Modul live)
- ~~`supabase-admin-users.sql`~~ (Mitarbeiterkonten + 9 Permissions live — Permission-Enforcement aus Sweep 2 greift jetzt)
- ~~`supabase-assets.sql`~~ + Storage-Bucket `purchase-invoices` (Anlagenverzeichnis + KI-Rechnungs-OCR live)
- ~~`supabase-reels.sql`~~ + Storage-Bucket `social-reels` (Auto-Reels-Modul live)
- ~~`supabase-verification-deferred.sql`~~ (Express-Signup-Flag)
- ~~`supabase-env-toggle.sql`~~ (`is_test`-Flag auf 7 Tabellen — Test/Live-Wechsel sauber)
- ~~`supabase-awaiting-payment-deadline.sql`~~ (`stripe_payment_link_id` + Deadline-Regeln)
- ~~`supabase-check-email-rpc.sql`~~ (Anti-Enumeration RPC, ersetzt `listUsers` in 2 Auth-Routen)
- ~~`supabase-beleg-positionen-verbrauch.sql`~~ (CHECK-Constraint um `'verbrauch'` erweitert — am 2026-05-15 ausgeführt, KI-Workflow speichert `verbrauch` jetzt nativ)
- ~~`supabase-newsletter.sql`~~ + ~~`supabase-customer-push.sql`~~ + ~~`supabase-push-per-user.sql`~~ (Newsletter-Double-Opt-In, Endkunden-Push, Permission-gefilterte Admin-Pushes — am 2026-04-28 ausgeführt)
- ~~Restbestand `supabase/`-Ordner~~ (Buchhaltung-Vollausbau, Reels-Erweiterungen, Packing-Workflow, Legal-Seeds, Buchhaltung-Teil2, Anlagen-Flag-Live, Reels-Music/Pixabay/Motion-Style/Quality-Metrics/Segments, Newsletter, Customer-Push usw. — alle 60 erwarteten Tabellen nachweislich vorhanden, Stand 2026-04-28)

### Startseiten-Module (Stand 2026-04-26)
Fünf neue Frontend-Module, die die Startseite lebendig halten — alle nutzen vorhandene Daten/Infrastruktur, kein Pflegeaufwand notwendig.

- **`components/home/HomeUgc.tsx`** — Galerie freigegebener Kundenmaterial-Bilder (Bucket `customer-ugc`, signed URLs 24h). Quelle: `customer_ugc_submissions` mit Status `approved`/`featured` und `consent_use_website` oder `consent_use_social`. Versteckt sich bei < 3 Bildern. API: `GET /api/home-ugc` (cached 10 min).
- **`components/home/HomeSeasonalAction.tsx`** — Aktions-Karte zwischen Hero und Produkten (Gradient-Banner mit Badge, Titel, Untertitel, Coupon-Code, Gültig-bis-Datum, CTA-Button). Versteckt sich automatisch wenn deaktiviert oder abgelaufen. Admin-UI: `components/admin/SeasonalActionAdmin.tsx` in der Shop-Updater-Inhalte-Seite. Speicherung: `admin_settings.seasonal_action`. API: `GET /api/seasonal-action` (cached 60s).
- ~~`components/home/HomeFresh.tsx`~~ — **Entfernt (Stand 2026-06-04):** Der Zwei-Spalten-Block „Frisch im Shop / Demnächst verfügbar" wurde aus der Startseite ausgebaut und die Datei gelöscht.
- **`components/home/NewsletterSignup.tsx`** — Newsletter-Anmeldung mit Double-Opt-In (DSGVO-konform). DB: `newsletter_subscribers` (Migration `supabase-newsletter.sql`). Flow: POST → Bestätigungsmail → GET-Confirm-Link → confirmed=true. Bestätigungsseite: `/newsletter/bestaetigt?status=ok|already|expired|invalid|error`. Rate-Limit: 5/h pro IP. E-Mail-Typ: `newsletter_confirm`.
- **`components/home/CustomerPushPrompt.tsx`** — Dezenter Prompt unten rechts (8s Delay), aktiviert Web-Push für Endkunden. DB: `customer_push_subscriptions` (Migration `supabase-customer-push.sql`). Lib: `lib/customer-push.ts` → `sendPushToCustomers(payload, { topic? })`. Nutzt dieselben VAPID-Keys wie Admin-Push. Public-Vapid-Endpoint: `GET /api/customer-push/vapid-key`.
- **`components/home/HomeSeoText.tsx`** (Stand 2026-05-13) — Server-Komponente am Seitenende (zwischen `AppInstallBanner` und `CtaBanner`). Lädt Markdown-Block aus `admin_settings.home_seo_text` über `getHomePageData()` und rendert ihn server-seitig via `MarkdownContent`. Versteckt sich wenn `enabled=false` oder leer. **Zweck:** SEO-Wortanzahl der Startseite > 500 Wörter heben — Inhalt landet im SSR-HTML, Crawler zählen ihn. Plus: Title + Meta-Description in `app/layout.tsx` von 42/133 auf 67/152 Zeichen verlängert (GoPro/DJI/Insta360 + Preis-Hook im Title). Admin-UI: `components/admin/HomeSeoTextAdmin.tsx` als Card im Settings-Hub unter `/admin/startseite?tab=inhalte` mit Toggle + Titel + Markdown-Textarea + **Live-Wortzähler** (rot < 300, amber 300–499, grün ≥ 500). Setting-Key: `home_seo_text = { enabled, title, markdown }`.

### Promo-Banner — Kampagnen-Planung mit Zeiträumen (Stand 2026-05-22)
Der Promo-Banner (`admin_settings.promo_banner`, der breite Aktions-Banner ganz
oben auf der Startseite) hielt vorher nur **einen** Banner mit einem optionalen
„automatisch deaktivieren ab"-Datum. Jetzt: eine **Liste von Banner-/Kampagnen-
Einträgen**, jeder mit von-bis-Zeitraum (`validFrom` + `validUntil`). Der Admin kann
mehrere Banner im Voraus anlegen — sie werden automatisch nach Datum live geschaltet.
- **Datenmodell:** Setting `promo_banner` ist jetzt `{ banners: PromoBannerEntry[] }`
  (JSON-String, keine DB-Migration). Eintrag = `{ id, enabled, headline, subline,
  bgColor, ctaLabel, ctaUrl, validFrom, validUntil }`. `validFrom`/`validUntil` sind
  ISO-Datumsstrings (`YYYY-MM-DD`) oder `''` (offen) — beide leer = Dauer-Banner.
- **Rückwärtskompatibilität:** Das alte Flach-Objekt (`{ enabled, headline, … }`)
  wird beim Lesen (API **und** Admin) automatisch zu `{ banners: [{ ...alt, id,
  validFrom: '' }] }` gewrappt. Beim Speichern schreibt der Admin immer das neue
  Format. Kein Datenverlust.
- **API `GET /api/promo-banner`** (`revalidate=30`): filtert die Liste auf
  aktiv = `enabled && (!validFrom || validFrom <= today) && (!validUntil ||
  today <= validUntil)` — reiner Datumsstring-Vergleich mit `getBerlinDateString()`
  (`lib/timezone.ts`), `validUntil` damit **inklusive** des ganzen letzten Tages.
  Bei Überschneidung gewinnt das **späteste `validFrom`** (datierte Kampagne schlägt
  einen Dauer-Banner). Antwort-Form unverändert (`{ banner: {...} | null }`) — das
  Frontend `components/home/PromoBanner.tsx` ist **nicht** angefasst.
- **Admin-UI `components/admin/PromoBannerAdmin.tsx`** (Card im Settings-Hub
  `/admin/startseite?tab=inhalte`): Listen-Editor. Pro Banner eine Karte mit
  Live-Vorschau, Farbe, Headline/Untertext, Button, zwei Datumsfeldern „Aktiv von" +
  „Aktiv bis", `enabled`-Toggle, Löschen. Status-Badge pro Karte (Live / Geplant ab
  TT.MM.JJJJ / Abgelaufen / Deaktiviert); der tatsächlich gewählte Banner zeigt
  zusätzlich „✓ Aktuell sichtbar" + grünen Rahmen. Button „+ Banner / Kampagne
  hinzufügen". „Speichern" schickt `{ banners }` an `POST /api/admin/settings`.

### Cloudflare-Ready IP-Extraktion (Stand 2026-05-13)
`lib/rate-limit.ts:getClientIp(req)` ist jetzt Cloudflare-aware: liest **`cf-connecting-ip` mit Vorrang** vor `x-forwarded-for` und `x-real-ip`. Cloudflare strippt User-gefälschte `cf-connecting-ip`-Werte am Edge — der Header ist also vertrauenswürdig, sobald Cloudflare als Proxy davor steht. Funktioniert mit `Request` und `NextRequest` (Typ-Erweiterung). Backward-kompatibel: ohne Cloudflare ist der Header leer, Fallback bleibt `x-forwarded-for[0]` wie bisher.

Migriert: `lib/audit.ts` nutzt jetzt den zentralen Helper statt eigener Header-Lookup-Logik. Direkt-Reads in 7 weiteren Routen ersetzt (`contracts/sign`, `confirm-cart` 2×, `confirm-booking` 2×, `admin/sign-contract`, `admin/booking/[id]/regenerate-contract`, `admin/handover/[bookingId]`, `admin/manual-booking`, `admin/reels/voice-preview`). `.env.example` dokumentiert die Cloudflare-Konvention.

**Wichtig vor Cloudflare-Live-Schaltung:** Hetzner-Firewall (UFW oder Coolify-Firewall) muss Port 443/80 auf die offiziellen Cloudflare-IP-Ranges (`https://www.cloudflare.com/ips/`) einschränken. Sonst kann ein Angreifer den Hetzner direkt anfragen und `cf-connecting-ip` selbst setzen → IP-Rate-Limit komplett umgangen.

### Cloudflare-Vollintegration (Stand 2026-05-14)
Cloudflare laeuft als Proxy + Edge-Schicht vor cam2rent.de. Die „Wichtig vor Cloudflare-Live-Schaltung"-Warnung aus dem 05-13-Eintrag oben ist umgesetzt: Hetzner Cloud Firewall blockt Port 80/443 fuer alle Quellen ausser den 22 offiziellen Cloudflare-IP-Ranges (15 IPv4 + 7 IPv6). Damit ist der `cf-connecting-ip`-Header vertrauenswuerdig — ein Angreifer kann den Origin nicht mehr direkt anfragen und den Header selbst setzen.

- **Cloudflare-Konfiguration:**
  - SSL/TLS-Modus: `Vollstaendig (strikt)` — End-to-End-HTTPS Cloudflare ↔ Hetzner mit Cert-Validierung
  - Always Use HTTPS: ON — HTTP → HTTPS-301 am Edge
  - Mindest-TLS-Version: TLS 1.2 (TLS 1.3 zusaetzlich aktiv, wird automatisch gewaehlt wo unterstuetzt)
  - HSTS: 6 Monate, IncludeSubDomains: ON, Preload: OFF (vorsichtiger Einstieg — App-Header in `next.config.ts` liefert weiterhin 2 Jahre mit `preload`, Cloudflare-Layer ist nur Edge-Reinforcement)
  - Bot Fight Mode: ON — JS-Challenge fuer Headless-Bots, verifizierte Suchmaschinen-Crawler (Googlebot, Bingbot) bleiben durch
  - DDoS-Schutz: Always-on (Cloudflare-Default)
- **WAF-Regeln (Free-Tier):**
  - Rate-Limit `auth-bruteforce`: 10 Requests / 10 Sek auf `/api/admin/login` und `/api/auth/*` → 10 Sek Block. Free-Tier-Limit (Period + Duration jeweils nur 10 s waehlbar). Echter Brute-Force-Schutz laeuft im App-Code (`lib/rate-limit.ts`: 5 Versuche / 15 Min pro IP + Per-Account-Lockout aus Sweep 7); Cloudflare-Layer ist Bandbreiten-Schutz vor Hetzner-Overload bei Massen-Attack.
  - Cloudflare Managed Ruleset / OWASP Core Ruleset sind **Pro-Feature** ($20/Monat) — bewusst nicht aktiv. Stattdessen: 5 Custom-WAF-Slots (0/5 belegt, fuer spaeter), Bot Fight Mode + Sicherheitsstufe „Mittel" als Baseline.
- **Cache-Regeln:**
  - `Bypass dynamic` (Position 1): `/api/*`, `/admin/*` → Cache umgehen. Verhindert dass dynamische Inhalte am Edge gecached werden (Buchungen, Admin-Daten, JSON-Responses).
  - `Cache static` (Position 2): `/_next/static/*` + Bilder (`.jpg|jpeg|png|webp|svg|gif|ico|woff2`) → Edge-TTL 1 Monat, Browser-TTL 1 Tag. Cache-Rate sollte von 0 % auf 30–60 % steigen.
- **DNS:**
  - `cam2rent.de` + `www` A-Records: orange Wolke (Proxied) ✓
  - Wildcard `*` A-Record → `85.13.154.63` (KAS-Legacy-IP): graue Wolke. Kein Origin-Leak weil andere IP als Hetzner. Stehengelassen fuer eventuell noch genutzte KAS-Subdomains.
  - MX + TXT (SPF, DMARC, DKIM, Resend, Google-Verification): grau wie ueblich (MX kann nicht geproxied werden).
- **Hetzner Cloud Firewall `firewall-1` (Beschreibung `cam2rent-cloudflare-only`):**
  - Eingehend: TCP/22 (SSH, Any IPv4 + IPv6), TCP/443 (HTTPS, nur 22 Cloudflare-CIDRs), TCP/80 (HTTP, nur 22 Cloudflare-CIDRs — fuer Let's-Encrypt-HTTP-01-Challenge + Cloudflare-Redirect), TCP/8000 (Coolify-Admin, nur eigene Heim-IP `<IPv4>/32` + IPv6-Prefix `<IPv6>/64`)
  - Ausgehend: alles erlaubt (Default)
  - Server `cam2rent` zugewiesen
  - **Coolify-Zugang bei IP-Wechsel:** DSL-Provider (Telekom/Vodafone) rotieren die IPv4 typischerweise taeglich. Wenn `http://178.104.117.135:8000/...` ploetzlich Timeout liefert, eigene IP unter https://wieistmeineip.de pruefen und die TCP/8000-Regel in Hetzner aktualisieren. IPv6 mit `/64` deckt das ganze Heim-Prefix ab (Privacy-Extensions wechseln nur die letzten 64 Bits) — IPv4 muss als `/32` exakt gesetzt werden, oder als `/24`-Block des Providers, wenn der Wechsel zu oft nervt. Alternative: SSH-Tunnel `ssh -L 8000:localhost:8000 root@178.104.117.135` braucht keinen offenen Port (SSH ist Any-IP).
- **Wartung:** Cloudflare-IP-Ranges quartalsweise gegen https://www.cloudflare.com/ips/ pruefen — Hetzner Cloud Firewall hat keine Auto-Update. Bei Erweiterung neue Ranges manuell ergaenzen, sonst kommt der Origin nicht mehr durch.
- **⚠️ Crons muessen Cloudflare umgehen (Stand 2026-05-22):** Bot Fight Mode /
  Security Level fangen `curl`-Requests von der Server-IP mit einer
  „Just a moment…"-Managed-Challenge ab — der Cron-Request erreicht die App
  dann nie (Antwort ist HTML statt JSON). Loesung: die Cron-`curl`s sprechen
  den Origin direkt an, statt ueber Cloudflare zu laufen. **Jede** Cron-Zeile
  in der Hetzner-Crontab braucht `--resolve cam2rent.de:443:127.0.0.1`:
  ```
  */3 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" $SITE/api/cron/inbound-email-poll
  ```
  curl verbindet sich so mit `127.0.0.1:443` (Coolify-Traefik auf dem Host),
  behaelt aber SNI/Host `cam2rent.de` → TLS-Zertifikat + Routing passen,
  Cloudflare ist nicht im Pfad. Gilt fuer ALLE Crons, nicht nur Inbound-E-Mail.
- **Bekannte Free-Tier-Limits:** Verwaltete WAF-Regeln (Managed Ruleset, OWASP) sind Pro-only. Rate-Limit-Period + Duration sind auf 10 Sekunden gecapt (Pro: 10s/1m/5m/15m/1h/24h waehlbar). Falls cam2rent in Zukunft ueber 100k Requests/Monat geht oder eine aktive Angriffswelle erlebt, Pro-Plan in Betracht ziehen.
- **Spaeter optional:**
  - HSTS-Max-Age auf 12 Monate hochziehen + Preload aktivieren, wenn 6 Monate stabil
  - Zertifikatstransparenz-Monitoring aktivieren (Card auf SSL/TLS → Edge-Zertifikate) → E-Mail-Warnung bei neuer Cert-Ausstellung fuer cam2rent.de, hilft bei Phishing-Erkennung

### Newsletter-Verwaltung (Stand 2026-04-26)
Admin-Seite `/admin/newsletter` (in Sidebar-Gruppe „Rabatte & Aktionen", Permission `preise`). Drei Tabs:

- **Tab „Abonnenten"** — Liste mit Statistik-Kacheln (Total / Aktiv / Ausstehend / Abgemeldet), Filter (Alle / Bestätigt / Ausstehend / Abgemeldet), E-Mail-Suche, Pagination. Pro Eintrag: manuell Ab-/Reaktivieren oder endgültig Löschen.
- **Tab „Versand"** — Composer mit Betreff + HTML-Inhalt + iframe-Vorschau. Test-Versand an einzelne Adresse + Live-Versand an alle bestätigten + nicht-abgemeldeten Empfänger. Kampagnen werden in 25er-Chunks verschickt (gegen Resend-Burst-Limit), 500 ms Pause zwischen Chunks. Header + Pflicht-Footer (Abmelde-Link + Datenschutz) werden automatisch ergänzt.
- **Tab „Kunden-Push"** — Custom-Push an alle Endkunden-Geräte (Titel, Body, Klick-URL). Geht über `lib/customer-push.ts` → `sendPushToCustomers()`. Audit-Log `customer_push.send`.

**APIs:**
- `GET /api/admin/newsletter/subscribers?confirmed=&q=&page=&limit=` — Liste + Stats
- `PATCH/DELETE /api/admin/newsletter/subscribers/[id]` — Einzeleintrag bearbeiten/löschen
- `POST /api/admin/newsletter/send` — Body `{ subject, bodyHtml, mode: 'test'|'live', testEmail? }`
- `POST /api/admin/customer-push/send` — Body `{ title, body?, url?, topic? }`
- `GET /api/newsletter/unsubscribe?token=...` — One-Click-Abmeldung (kein Login)

**Lib:** `lib/newsletter.ts` → `sendNewsletterToAllConfirmed()` + `sendNewsletterTest()` + `buildNewsletterEmailHtml()`. Wrappt User-HTML in cam2rent-Layout, jeder Empfänger bekommt seinen eigenen Unsubscribe-Token-Link.

**E-Mail-Typen:** `newsletter_confirm`, `newsletter_campaign`, `newsletter_test` — alle in `app/admin/emails/page.tsx` TYPE_LABELS gelistet.

**Audit-Log-Aktionen:** `newsletter.send_campaign`, `newsletter.update_subscriber`, `newsletter.delete_subscriber`, `customer_push.send`.

### OCR-Rate-Limit-Schutz (Stand 2026-05-09)
Bulk-Upload (50 Dateien) feuerte vorher fire-and-forget alle OCR-Calls quasi parallel an Claude Vision → bei Anthropic Tier 1 (50K ITPM) brachen 30+ Belege mit OCR-Fehler ab. Drei-stufige Härtung:
- **Server-Semaphor** in `app/api/admin/belege/[id]/ocr/route.ts`: process-lokale Queue mit `OCR_MAX_CONCURRENT=3`. Anfragen warten in `ocrWaiters[]` bis ein Slot frei ist. Bei 50 parallelen Bulk-Uploads laufen also nur 3 OCRs gleichzeitig, Rest staut sich am Semaphor — kein Hard-Fail mehr durch ITPM-Burst.
- **Anthropic-SDK `maxRetries: 5`** in `lib/ai/invoice-extract.ts`: SDK macht jetzt 5 Retries mit exponential backoff bei 429/529, vorher waren das die SDK-Defaults (2). Fängt verbleibende Rate-Limit-Hits zwischen den Semaphor-Slots auf.
- **Retry-Endpoint** `POST /api/admin/belege/retry-failed-ocr`: scannt `ocr_status='failed'` im aktuellen Test/Live-Modus, verarbeitet bis zu 5 Belege sequenziell pro Request via Internal-Fetch auf den OCR-Endpoint (mit Cookie-Forward für Session-Auth), 1 s Delay zwischen Calls. UI-Button auf `/admin/buchhaltung/belege` mit Auto-Loop bis `remaining=0`, Stoppen-Button für Abbruch.
- **`maxDuration = 300`** auf der OCR-Route, da Coolify-Default-Timeout bei langen Vision-Calls + Semaphor-Wartezeit sonst greift.
- **Fehler prominent auf Detail-Seite** (`/admin/buchhaltung/belege/[id]`): roter Banner mit `ocr_error`-Text + „🔄 OCR neu starten"-Button für Einzelfälle. Vorher war der Fehler nur via Hover-Tooltip auf der Liste sichtbar.

**Audit-Log:** `beleg.retry_failed_ocr` mit `{retried, succeeded, remaining}` in changes.

### Belege-Duplikat-Erkennung (Stand 2026-05-09)
Zusätzlich zum bestehenden file-hash-Check (byte-identische Datei) erkennt das System jetzt **inhaltliche Duplikate**:
- **Strict-Match:** gleicher `lieferant_id` + gleiche `rechnungsnummer_lieferant` (de-facto-Beweis, weil jeder Lieferant Rechnungsnummern nur einmal vergibt)
- **Soft-Match:** gleicher `lieferant_id` + gleiches `beleg_datum` + gleiche `summe_brutto` (cents-genau, ±0,005 €)

**Trigger:** Nach OCR-Abschluss, nach manueller Anlage (`POST /api/admin/belege`) und nach PATCH dup-relevanter Felder.

**DB:** Drei neue Spalten auf `belege`: `verdacht_duplikat_beleg_id` (UUID FK Self), `verdacht_duplikat_grund` (TEXT), `verdacht_duplikat_dismissed_at` (TIMESTAMPTZ). Migration `supabase/supabase-belege-content-dedup.sql` (idempotent, defensiver Code falls noch nicht durch).

**UI:**
- Detail-Page (`/admin/buchhaltung/belege/[id]`): Roter Banner mit Link auf Original + zwei Buttons („Diesen Beleg löschen" / „Kein Duplikat — fortfahren")
- Liste (`/admin/buchhaltung/belege`): rosa Badge „⚠ Duplikat-Verdacht" neben dem OCR-Fehler-Badge
- Liste hat zusätzlich Button „🔍 Duplikate scannen" → markiert auch bereits bestehende Duplikate (POST `/api/admin/belege/scan-duplicates`)

**Hard-Block:** `POST /api/admin/belege/[id]/festschreiben` lehnt mit 409 ab solange `verdacht_duplikat_beleg_id` gesetzt und nicht dismissed ist.

**Dismiss:** `POST /api/admin/belege/[id]/dismiss-duplicate` setzt `verdacht_duplikat_dismissed_at = now()`. Die FK-Referenz bleibt für Audit-Trail erhalten.

**Notification:** Neuer Typ `beleg_duplicate` (amber, Permission `finanzen`). OCR-Pfad sendet bei Verdacht statt der gewohnten `beleg_ready`-Push diese amber Variante.

**Audit-Aktionen:** `beleg.dismiss_duplicate`, `beleg.scan_duplicates`. `beleg.ocr` enthält jetzt `duplicate_kind: 'strict'|'soft'|null` in changes.

### Belege: Fremdwährungs-Rechnungen → Auto-Umrechnung in EUR (Stand 2026-08-01)
Eine Eingangsrechnung in Fremdwährung (typisch USD, aber auch GBP/CHF/…) wird
beim OCR erkannt und **automatisch mit dem EZB-Referenzkurs zum Rechnungsdatum
in Euro umgerechnet** — Buchhaltung/EÜR/DATEV rechnen ausschließlich in EUR.
Ein amber Hinweis-Banner auf der Beleg-Detailseite zeigt Originalwährung + Kurs,
und der Admin kann den Kurs **überschreiben** (Positionen werden dann linear neu
skaliert) oder mit „Passt so" bestätigen. Gilt nur für die **Belege-Welt**
(`run-ocr.ts`), NICHT für den alten Einkauf/purchases-Upload
(`/admin/einkauf/upload`) — dort wird die Währung weiterhin ignoriert (offener
Folge-Change).
- **Erkennung + Kurs:** `lib/buchhaltung/currency.ts` → `normalizeCurrency(raw)`
  (Symbol/Code → ISO, EUR/leer/nicht unterstützt → `null` = keine Umrechnung) +
  `fetchEurRate(cur, datum)` (EZB-Kurs via `api.frankfurter.dev`, EUR pro 1
  Einheit Fremdwährung; Wochenende/Feiertag → letzter Handelstag, meldet echtes
  Kurs-Datum; 5-s-Timeout; Netzfehler → `null`). frankfurter deckt ~30 EZB-
  Währungen ab, kostenlos, kein Key. Der OCR-Prompt (`invoice-extract.ts`) weist
  Claude an, den ISO-Code zu melden und Beträge NICHT selbst umzurechnen.
- **OCR-Pfad** (`run-ocr.ts`): Fremdwährung erkannt → Kurs zum `beleg_datum`
  laden → jede Position `einzelpreis_netto × Kurs` (in EUR gespeichert; `gesamt_*`
  sind DB-generiert, `mwst_satz` bleibt) → `setBelegCurrency` schreibt
  `fremdwaehrung`/`wechselkurs`/`wechselkurs_datum`/`original_summe_brutto` an den
  Beleg (bei EUR-Beleg werden die Felder geleert → Re-OCR entfernt einen stale
  Banner). **Kurs nicht ladbar** (`convFactor=1`): Beträge bleiben unkonvertiert,
  `wechselkurs=null`, Banner fordert manuelle Kurseingabe. Alles defensiv gegen
  fehlende Migration (`setBelegCurrency` schluckt Spalten-Fehler → OCR bricht nie).
- **Migration `supabase/supabase-belege-fremdwaehrung.sql`** (idempotent, additiv):
  `belege.fremdwaehrung TEXT` (ISO, NULL=EUR), `wechselkurs NUMERIC` (EUR pro 1
  Einheit), `wechselkurs_datum DATE`, `original_summe_brutto NUMERIC` (Brutto in
  Originalwährung), `waehrung_hinweis_dismissed_at TIMESTAMPTZ` + Partial-Index.
- **Endpoint `POST /api/admin/belege/[id]/waehrung`** (Permission via Prefix
  `/api/admin/belege` → `finanzen`): `{action:'set_rate', rate}` skaliert alle
  Positions-Netto linear (`Faktor = neuerKurs / bisherigerKurs`, bzw. `= neuerKurs`
  falls noch nicht umgerechnet), recomputet Summen, schreibt Kurs+heutiges Datum;
  `{action:'dismiss'}` blendet den Hinweis aus. 409 bei festgeschrieben, 400 bei
  EUR-Beleg/ungültigem Kurs, 503 bei fehlender Migration. Audit
  `beleg.waehrung_set_rate` / `beleg.waehrung_dismiss`.
- **UI** (`/admin/buchhaltung/belege/[id]`): amber Banner (`💱`) über dem OCR-/
  Positions-Bereich, sichtbar bei `fremdwaehrung && !dismissed && !festgeschrieben`
  — zeigt Kurs + „Original X USD → umgerechnet Y €", Kurs-Eingabefeld +
  „Kurs anwenden" + „Passt so". Nach Dismiss/Festschreibung nur noch eine dezente
  Info-Zeile. Positionen bleiben zusätzlich einzeln editierbar (bestehende Inline-
  Bearbeitung). GET liefert die Felder automatisch (`select('*')`).
- **Go-Live TODO:** Migration `supabase/supabase-belege-fremdwaehrung.sql`
  ausführen. Ohne sie läuft der OCR-Pfad defensiv weiter (Beträge 1:1 als EUR,
  kein Banner), der Kurs-Endpoint liefert 503.

### Belege-OCR-Erkennung gehärtet — 0%-USt-Bug + Phantom-Mengen bei Cloud-/SaaS-Rechnungen (Stand 2026-08-16)
Anlass: eine Supabase-Rechnung ($25,00, Reverse-Charge/0% USt) wurde als
**59,47 € netto / 70,77 € brutto** verbucht — sowohl die Netto-Summe als auch
der USt-Satz waren falsch. Drei zusammenwirkende Bugs, alle gefixt:
- **`|| 19`-Falsy-Bug (Kern-Ursache der USt):** `invoice-extract.ts` normalisierte
  `tax_rate: Number(item.tax_rate) || 19` — JS behandelt `0` als falsy, ein von
  Claude korrekt erkanntes 0% (Reverse-Charge-Rechnungen aus dem Nicht-EU-Ausland,
  z.B. Supabase/AWS/Stripe/Vercel/OpenAI/Anthropic/GitHub, tragen sehr häufig
  KEINE USt) wurde also stillschweigend auf 19% überschrieben. Weil
  `gesamt_brutto = menge × einzelpreis_netto × (1 + mwst_satz/100)` eine
  **generierte** DB-Spalte ist, erzeugte das bei jeder 0%-Rechnung eine
  fabrizierte 19%-Differenz zwischen Netto/Brutto. Fix: `tax_rate` wird nur noch
  auf 19 zurückgesetzt, wenn das Feld tatsächlich fehlt/ungültig ist (0 bleibt 0).
- **Phantom-Mengen bei nutzungsbasierten Cloud-/SaaS-Rechnungen (Kern-Ursache
  der Netto-Abweichung):** Solche Rechnungen (Supabase, AWS, Stripe, Sendcloud…)
  zeigen pro Leistung eine Kategorie-Zeile + eine eingerückte Zähler-Detailzeile
  (Menge/Rate/Betrag) + oft eine "Discount (-250 units)"/"(across 18 prices)"
  -Zeile ohne echte Mengen-Spalte. Eine Klammer-Zahl aus dem Rabatttext kann von
  der KI leicht als `quantity` mit übernommen werden — `run-ocr.ts` vertraute
  bisher blind `quantity × unit_price_net`, obwohl Claude parallel auch
  `line_total_net` (den tatsächlich gedruckten Betrag) liefert. Neuer,
  unit-getesteter Helper **`lib/buchhaltung/ocr-reconcile.ts` →
  `reconcileOcrLineAmount()`**: stimmen `quantity × unit_price_net` und
  `line_total_net` überein (Toleranz 1 Cent/1%), bleibt die Mengen-Angabe
  erhalten (wichtig für echte Staffelpreise wie „744 Compute-Hours à
  0,01344 $"); weichen sie stark ab, gewinnt der gedruckte `line_total_net`
  (menge=1). Fehlt `line_total_net` schlicht (0 trotz plausiblem
  `quantity×price`), wird NICHT überschrieben — sonst würde eine echte Position
  auf 0 fallen. In `run-ocr.ts` eingesetzt statt der rohen
  `it.quantity`/`it.unit_price_net`-Übernahme.
- **Sicherheitsnetz (`describeOcrTotalMismatch`/`stripOcrMismatchNote`, selbe
  Datei):** nach dem Einfügen der Positionen wird `summe_brutto`
  (`recomputeBelegSummen`) gegen den auf der Rechnung selbst ausgewiesenen
  `invoice.totals.gross` (× Wechselkurs) verglichen. Weicht es > max(5 Cent, 2%)
  ab, bekommt der Beleg automatisch eine Zeile `⚠️ OCR-Abweichung: …` in
  `belege.notizen` (bestehendes Freitextfeld, im Beleg-Detail sichtbar) — damit
  bleibt auch ein von Prompt+Reconciliation nicht abgefangener Sonderfall für
  den Admin sichtbar statt still falsch zu bleiben. Marker-basiert (Präfix
  `⚠️ OCR-Abweichung:`) und **idempotent**: ein erneuter, jetzt stimmiger
  OCR-Lauf entfernt die Zeile wieder, handschriftliche Notizen bleiben
  unangetastet (nur die Marker-Zeile wird ersetzt/entfernt).
- **Prompt gehärtet** (`lib/ai/invoice-extract.ts` `SYSTEM_PROMPT`): neue
  Abschnitte „Umsatzsteuersatz" (0% ist valide, Reverse-Charge-Erkennungsmerkmale
  wie „Reverse Charge"/„Prices are Net"/„Steuerschuldnerschaft des
  Leistungsempfängers"), „Nutzungsbasierte Abrechnungen" (Kategorie- +
  Detailzeile + Rabatt = EIN Item, Klammer-Zahlen sind keine Menge), „Waehrung
  bei mehrdeutigem $" (US-/SG-SaaS-Anbieter defaulten auf USD) und eine
  Pflicht-Selbstprüfung vor der Antwort (Summe der Items gegen den gedruckten
  Gesamtbetrag der Rechnung abgleichen).
- **Tests:** `lib/buchhaltung/__tests__/ocr-reconcile.test.ts` (8 Fälle, u.a.
  genau der „18 aus '(across 18 prices)' landet als quantity"-Fall aus diesem
  Vorfall). `sanitizePosition`/`recomputeBelegSummen` unverändert, keine
  Migration nötig (alle betroffenen Felder existieren bereits).
- **Betroffen ist ausschließlich die Belege-Welt** (`run-ocr.ts`, E-Mail-Import
  + manueller Upload) — der alte Einkauf/purchases-Upload
  (`/admin/einkauf/upload`, `lib/ai/invoice-extract.ts` wird dort ebenfalls
  genutzt, profitiert also vom `tax_rate`-Fix, hat aber keine eigene
  Reconciliation/kein Sicherheitsnetz, da dort keine `line_total_net`-basierte
  Positions-Persistierung existiert).

### Belege: Positionen inline bearbeiten (Stand 2026-05-21)
Die Beleg-Detailseite (`/admin/buchhaltung/belege/[id]`) hatte alle Positions-Felder hart auf `disabled` — eine fehlerhafte OCR-Analyse (Bezeichnung, Menge, Netto, MwSt %) liess sich gar nicht über die UI korrigieren, obwohl `PATCH /api/admin/beleg-positionen/[id]` das längst unterstützt. Jetzt: pro Position ein **„✏ Bearbeiten"-Button** in der Sub-Zeile (sichtbar nur wenn Beleg nicht festgeschrieben und Position nicht `locked`). Klick → Felder Bezeichnung/Menge/Einzel-Netto/MwSt % werden editierbar (cyan Rahmen), **Einzel-Brutto bleibt read-only und wird live aus Netto × MwSt berechnet** (das Datenmodell speichert Netto + MwSt-Satz, Brutto ist abgeleitet — eine Amazon-Rechnung mit eigener USt-Rundung kann daher 1 Cent abweichen, für Kleinunternehmer/EÜR irrelevant). „Speichern" schickt die Korrektur an die bestehende API (`recomputeBelegSummen` aktualisiert die Beleg-Summen), „Abbrechen" verwirft. Validierung clientseitig (Bezeichnung nicht leer, Netto ≥ 0, Menge ≥ 1, MwSt 0–100). Eine Position gleichzeitig editierbar. Audit: `beleg_position.update` (bereits vorhanden).

### Belege: Bundle-Verknüpfung — mehrere Inventar-Stücke + WBW auf einmal (Stand 2026-05-21)
Bundle-Einkäufe (z.B. 3 Akkus + Ladestation für 49,99 € als EINE Beleg-Position)
liessen sich bisher nur Stück für Stück verknüpfen, und der anteilige
Beleg-Kaufpreis taugte nicht als Wiederbeschaffungswert. Neu: pro Beleg-Position
(klassifiziert als `afa|gwg|verbrauch`) ein Button **„🔗 Inventar verknüpfen"**
in der Sub-Zeile → Modal `components/admin/InventarVerknuepfModal.tsx`.
- Modal lädt freie Inventar-Stücke (`GET /api/admin/inventar?beleg_status=beleg_fehlt`),
  Suchfeld, Checkbox-Liste, pro Zeile ein WBW-Feld + ein „Wert für alle
  Gewählten"-Feld. Mengen-Cap = `position.menge − bereits verknüpft`.
- **`POST /api/admin/beleg-positionen/[id]/verknuepfen`** (neu): Body
  `{ items: [{inventar_unit_id, wbw?}] }`. Verknüpft alle Stücke in einem Rutsch
  (`inventar_verknuepfung`, `stueck_anteil=1`), setzt `kaufpreis_netto`/
  `kaufdatum` aus der Position (Brutto bei Kleinunternehmer) und — falls `wbw`
  angegeben — `wiederbeschaffungswert=wbw, wbw_manuell_gesetzt=true` (manueller
  Override, der die Kaufpreis-basierte WBW-Formel umgeht). Ohne `wbw`: gleiche
  Init wie die Einzel-Verknüpfung. Mengen-Limit wird serverseitig geprüft (409).
  Funktioniert auch bei festgeschriebenen Belegen (Verknüpfen ist kein
  inhaltlicher Beleg-Edit). Audit: `inventar.verknuepfen_bulk`.
- Hinweis bleibt: eine „Bundle Menge 1"-Position kann nur 1 Stück aufnehmen —
  der Beleg muss die echte Stückzahl als `menge` führen (bzw. in mehrere
  Positionen aufgeteilt sein).

### Belege-Liste: Jahr-Dropdown + Monats-Reiter + Summen-Zeile (Stand 2026-06-02)
Die Belege-Liste (`/admin/buchhaltung/belege`) war eine lange ungeteilte
Tabelle. Jetzt: ein **Jahr-Dropdown** neben „Alle Status" + eine horizontale
**Monats-Reiterleiste** unter den Filtern, die nur die Monate des gewählten
Jahres mit reinem Monatsnamen zeigt („Alle (N)" + „Mai (9)", „April (10)" …).
- `yearFilter`-State (`null` = noch nicht initialisiert → springt auf neuestes
  Jahr), `monthFilter`-State (`'YYYY-MM'` oder `''` = alle Monate des Jahres).
- Beim ersten Laden: neuestes Jahr + dessen neuester Monat. Jahrwechsel im
  Dropdown setzt `monthFilter` auf `''` (ganzes Jahr) zurück.
- Helper: `monthLabel('YYYY-MM')` → „Mai 2026" (Summen-Zeile bei gewähltem
  Monat), `monthNameOnly('YYYY-MM')` → „Mai" (Reiter-Beschriftung). `years` +
  `monthsForYear` + `yearCount` als `useMemo` aus den geladenen Belegen.
- **Summen-Zeile** darunter zeigt Anzahl + `Summe brutto` der aktuellen Ansicht
  (für die monatliche Ausgaben-Kontrolle); bei „Alle"-Reiter steht das Jahr.
- Bei aktiver **Suche** werden Jahr-Dropdown + Monats-Reiter ausgeblendet und
  alle Treffer zeitraumübergreifend gezeigt (`searching` → `effYear=''`,
  `effectiveMonth=''`).
Reine Client-Anzeige — kein API-/Schema-Change. Einzige Backend-Anpassung:
`limit` im GET-Fetch von 100 auf 200 (API-Max) erhöht, damit auch ältere
Jahre/Monate erscheinen. **Hinweis:** Jahre/Monate werden aus den geladenen
200 Belegen abgeleitet — bei mehr als 200 Belegen fehlen die ältesten als
Auswahl (dann wäre serverseitige Aggregation nötig).

### Belege: inhaltliche Suche (Positionen + Lieferant, Stand 2026-08-02)
Das Suchfeld auf `/admin/buchhaltung/belege` durchsuchte vorher nur die
Beleg-Direktfelder (`beleg_nr`, `rechnungsnummer_lieferant`, `notizen`) — man
konnte also nicht nach dem **Inhalt** eines Belegs suchen (z.B. „Speicherkarte",
„Stativ"). Jetzt durchsucht `GET /api/admin/belege?q=…` zusätzlich die
**Positions-Inhalte** (`beleg_positionen.bezeichnung` / `kategorie` / `notizen`)
und den **Lieferantennamen** (`lieferanten.name`).
- **Umsetzung** (`app/api/admin/belege/route.ts`, nur wenn `q` gesetzt): PostgREST
  kann nicht direkt über verknüpfte Tabellen filtern, daher zwei Vor-Lookups —
  (1) `beleg_positionen` per `.or(bezeichnung/kategorie/notizen ilike)` → distinkte
  `beleg_id`s, (2) `lieferanten` per `.ilike('name', …)` → `id`s. Beide fließen
  als `id.in.(…)` bzw. `lieferant_id.in.(…)` in den bestehenden OR-Ausdruck mit
  ein (zusätzlich zu den 3 Direktfeldern). Ein Beleg matcht also, wenn **irgendein**
  dieser Felder den Suchbegriff enthält.
- Der Suchbegriff läuft weiter durch `sanitizeSearchInput` (max 100 Zeichen,
  PostgREST-Trennzeichen neutralisiert). Positions-Lookup auf 5000, Lieferanten
  auf 500 Zeilen gecappt (Defense-in-Depth; für die Projektgröße unkritisch).
  Kein Index/Migration — `ilike '%…%'` per Seq-Scan ist bei einigen Hundert
  Belegen / wenigen Tausend Positionen ausreichend schnell.
- Frontend-Placeholder auf „Suchen (Inhalt, Lieferant, Nr.)…" geändert. Sonst
  unverändert — die bestehende „bei Suche Jahr-/Monatsfilter ausblenden"-Logik
  greift automatisch (siehe Abschnitt oben).

### Belege: Rechnungs-Dokument-Vorschau (Stand 2026-05-21)
Das hochgeladene Rechnungs-Dokument (Anhang) ließ sich bisher nur per Klick in
einem neuen Tab öffnen — keine Vorschau. Neue Komponente
`components/admin/BelegDokumentVorschau.tsx` bettet das Dokument ein (PDF im
`<iframe>`, Bilder als `<img>`, Mehrfach-Anhänge per Umschalt-Buttons). Lädt die
Signed-URL über den bestehenden `GET /api/admin/belege/[id]/anhaenge/[anhangId]?signed=1`.
Zwei Einsatzorte:
- **Beleg-Detailseite** (`/admin/buchhaltung/belege/[id]`): Vorschau inline in
  der „Anhänge"-Sektion (bekommt `anhaenge` als Prop → kein Extra-Fetch).
- **Belege-Liste** (`/admin/buchhaltung/belege`): neue Spalte „Beleg" mit
  Augen-Icon pro Zeile → Klick öffnet ein Popup mit der Vorschau (`stopPropagation`
  gegen den Row-Klick; lädt die Anhänge selbst über die Detail-API). Popup hat
  einen „Zum Beleg →"-Link.

### Firmware-Check pro Kamera-Modell + Pro-Stück-Tracking (Stand 2026-05-24)
Quartalslauf (alle 3 Monate, jeweils am 1. Jan/Apr/Jul/Okt 07:00 Berlin) prüft
pro Kamera-Modell die Hersteller-Quelle auf neue Firmware. Per Inventar-Unit
kann der Admin eintragen, welche Version installiert ist — der „🆕 Update
verfügbar"-Hinweis erscheint dann pro physischem Stück in
`/admin/inventar/[id]` (Stammdaten). „Jetzt prüfen" jederzeit manuell unter
`/admin/firmware`.
- **Migration `supabase/supabase-firmware-checks.sql`** (idempotent): Tabelle
  `firmware_checks` (eine Zeile pro `admin_config.products[].id`, mit
  `latest_version`, `source_url`, `release_date`, `status`,
  `error_message`, `seen_version`) + neue Spalte
  `inventar_units.installed_firmware TEXT NULL` für die installierte
  Version pro Exemplar. RLS service-role-only.
- **Adapter-Architektur** unter `lib/firmware/`: pro Marke ein File
  (`adapters/gopro.ts`, `dji.ts`, `insta360.ts`) mit Modell-Slug-Registry.
  GoPro nutzt die offizielle Catalog-API (`api.gopro.com/firmware/v2/catalog`,
  Versionsformat-Check `HXX.YY.ZZ.WW` — sonst rutscht die Schema-Version
  „1" als Fake-Antwort durch), DJI/Insta360 scrapen die jeweilige
  Downloads-Seite per Regex.
- **Claude-Web-Search-Fallback** `adapters/claude.ts` greift automatisch,
  wenn (a) eine Marke keinen spezifischen Adapter hat, (b) das Modell
  im Registry fehlt, oder (c) der Marken-Adapter mit einem Fehler
  antwortet. Nutzt das Anthropic `web_search_20250305`-Tool und Sonnet
  4.6 mit hartem JSON-Output + Host-Allowlist (gopro.com, dji.com,
  insta360.com, sony.com, ricoh.com, akaso) + Versions-Pattern-Check
  gegen Halluzinationen. Kosten pro Fallback: ~0,02–0,05 €. API-Key
  aus `admin_settings.blog_settings.anthropic_api_key`. In der UI
  erscheint die Quelle als „🔍 Quelle via Claude-Web-Search (Grund: …)"
  unter dem Modell, damit der Admin sieht ob die Info aus dem
  schnellen Adapter oder dem Claude-Fallback kommt. `summary.claude_fallbacks`
  zählt die Fallback-Lookups pro Lauf.
- **Modell-Registry erweitern** ist optional — sobald Claude verlässlich
  greift, kann der Admin Modelle einfach hinzufügen ohne dass jemand die
  Adapter-Slugs nachpflegen muss. Bei häufig genutzten Modellen lohnt sich
  ein expliziter Eintrag im jeweiligen `MODEL_REGISTRY` (schneller +
  kostenfrei).
- **Cron `/api/cron/firmware-check`** (Pattern wie `weekly-report`, Schedule
  alle 3 Monate): `verifyCronAuth` + `acquireCronLock('firmware-check')` +
  Skip im Test-Modus. Liest `admin_settings.firmware_check_config.enabled`
  (Default true).
  Bei erkannten Versionswechseln EINE gebündelte Notification vom Typ
  `firmware_update_available` (Permission `katalog`, cyan Pfeil-nach-oben-Icon)
  mit Link auf `/admin/firmware` und Update-Liste im Body — kein
  Push-Storm bei vielen Updates am Hersteller-Veröffentlichungstag.
- **Übersichtsseite `/admin/firmware`**: sortiert nach „Update verfügbar",
  Fehler, OK, Nicht unterstützt. Pro Zeile „Neu prüfen" (Einzel-Adapter-Call)
  + „Als gesehen markieren" (setzt `seen_version=latest_version` →
  Hinweis-Banner verschwindet bis zur nächsten Version). Oben Button
  „Jetzt prüfen" (Full-Run synchron, ~30–60 s).
- **Inventar-Stammdaten-Card** (`/admin/inventar/[id]`): zwei neue Zeilen
  für Kameras — „Firmware installiert" (editierbar via `EditableInline`)
  + „Aktuell verfügbar" (read-only mit Quelle + Datum). Update-Banner
  direkt unter der Karte, sobald `installed_firmware != latest_version`
  (normalisiert ohne „v"-Präfix, case-insensitiv). Wird `installed_firmware`
  auf den aktuellen Wert gesetzt → grünes „✓ Firmware aktuell".
- **APIs** (alle Permission `katalog`): `GET /api/admin/firmware`
  (Liste oder Einzel via `?product_id=`), `POST /api/admin/firmware/test`
  (Full-Check synchron), `POST /api/admin/firmware/check-one`
  (`{product_id}`, Einzel-Modell), `PATCH /api/admin/firmware/[productId]/seen`
  (`{version}`).
- **Settings-Section** `FirmwareCheckSection` in
  `components/admin/EinstellungenAllgemein.tsx` — Toggle + letzter-Lauf-
  Summary + „Jetzt prüfen"-Button.
- **Notification-Typ `firmware_update_available`** in 3 Files registriert:
  `lib/admin-notifications.ts` (Permission `katalog`),
  `components/admin/NotificationDropdown.tsx` (cyan Icon),
  `app/api/admin/notifications/create/route.ts` (Whitelist).
- **Audit-Aktionen:** `firmware.check_run`, `firmware.check_one`,
  `firmware.mark_seen` (Entity `firmware_check`).
- **Go-Live TODO:**
  1. Migration `supabase/supabase-firmware-checks.sql` ausführen.
  2. Crontab-Eintrag (alle 3 Monate am 1., 07:00 Berlin, `--resolve` umgeht Cloudflare):
     ```
     0 7 1 */3 * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/firmware-check
     ```
  3. Einmalig „Jetzt prüfen" laufen lassen, dann pro Modell die aktuell
     installierte Firmware-Version in den Inventar-Stammdaten eintragen
     (Baseline). Modelle, die als „nicht unterstützt" angezeigt werden,
     im jeweiligen `MODEL_REGISTRY` (`lib/firmware/adapters/`) ergänzen.

### Noch offen
- **🔴 SICHERHEIT ZUERST — sechs Migrationen aus dem Audit 2026-08-27
  (`SECURITY-AUDIT.md`, Stufe 1). Diese haben Vorrang vor allem anderen in
  dieser Liste: Solange sie nicht laufen, sind Rechnungen, Testerdaten,
  Blogkommentare und Schadensfotos mit dem `anon`-Key aus dem Browser-Bundle
  les- UND schreibbar, und die Zuweisungs-RPCs sind für jeden aufrufbar.
  In dieser Reihenfolge im Supabase-SQL-Editor ausführen, nach jedem Schritt
  die Verifikations-Abfrage am Dateiende + den dort genannten Smoke-Test:**
  1. `supabase/supabase-sec-01-function-grants.sql` — Funktionsrechte.
     Danach eine Testbuchung in `/admin/buchungen/neu` anlegen: Kamera- und
     Zubehör-Zuweisung müssen weiter greifen.
  2. `supabase/supabase-sec-02-rls-nachtrag.sql` — RLS für 15 Tabellen.
     Danach Shop + `/admin/buchhaltung` + `/admin/blog/artikel` prüfen.
  3. `supabase/supabase-sec-02b-anon-revoke.sql` — **bewusst eigener Schritt.**
     Erst ausführen, wenn der Smoke-Test von (2) sauber war; so ist im
     Fehlerfall klar, welcher Schritt die Ursache ist.
  4. `supabase/supabase-sec-03-policy-to-service-role.sql` — wirkungslose
     Policies. Schritt 1 der Datei ist eine reine Vorschau: kurz durchsehen,
     es dürfen nur Verwaltungstabellen auftauchen.
  5. `supabase/supabase-sec-04-damage-photos-backfill.sql` — Schadensfoto-URLs.
     Reihenfolge zum Deploy egal.
  6. `supabase/supabase-sec-05-damage-photos-private.sql` — **ZULETZT**, erst
     wenn (5) gelaufen UND der zugehörige Deploy live ist.

  **Vorher einen manuellen Supabase-Snapshot anlegen.** Jede Datei enthält ihr
  eigenes Rollback. Fortschritt jederzeit über
  `supabase-migrationen-status-check.sql` prüfbar (sechs neue Prüfzeilen).
  Nach Abschluss das vollständige Verifikationsskript aus `SECURITY-AUDIT.md`
  Abschnitt 8 einmal am Stück laufen lassen und die Ausgabe zusammen mit dem
  Bericht archivieren — das ist der Nachweis für den Versicherer.
- **Optionaler Firmenname — Migration auszuführen:**
  `supabase/supabase-profiles-company-name.sql` (idempotent, additiv:
  `profiles.company_name TEXT` + Column-Level-`GRANT UPDATE` an
  `authenticated`). Ohne sie ist das Feld überall sichtbar, wird aber **nicht
  gespeichert** — alle Schreibpfade entfernen die Spalte defensiv und sichern
  den Rest (der Admin bekommt dabei einen Hinweis-Toast, dass die Firma nicht
  gespeichert wurde). Kein Cron, kein Bucket, keine Env-Variable nötig. Siehe
  „Optionaler Firmenname pro Kunde". Empfohlen ASAP ausführen.
- **Projektablage — Migration + EINE Dashboard-Einstellung:**
  1. `supabase/supabase-projektablage.sql` ausführen (idempotent, drei neue
     Tabellen + Bucket-Fallback). Ohne sie lädt die Seite mit Hinweis, Schreiben
     liefert 503 — der restliche Admin ist unberührt.
  2. **⚠️ Supabase-Dashboard → Storage → Settings → „Upload file size limit"
     erhöhen** (z.B. auf 1 GB). Der Projekt-Default liegt bei 50 MB und
     übersteuert jedes Bucket-Limit — ohne diesen Schritt scheitert jeder große
     Upload mit 413, obwohl im Code alles korrekt aussieht. Das ist der
     wahrscheinlichste Stolperstein beim ersten Test.
  3. Speicherplatz im Blick behalten: Supabase Pro enthält 100 GB, darüber wird
     pro GB abgerechnet. Jeder Stand ist eine **volle Kopie** — zehn Stände
     eines 500-MB-Projekts sind 5 GB. Alte Stände lassen sich einzeln löschen.
  Siehe „Projektablage — private Datei-Ablage im Admin".
- **Rückmelde-Buttons in der Nachsende-Mail — Migration auszuführen:**
  `supabase/supabase-return-open-items-ack.sql` (idempotent, additiv:
  `customer_ack_at` + `customer_ack_choice`). Ohne sie landet die Antwort des
  Kunden nur als Notiz an der Position; die Benachrichtigung kommt trotzdem.
- **Pflicht-Fotos (Übergabe + Versand) — Migration auszuführen:**
  `supabase/supabase-pack-photos.sql` (idempotent, additiv:
  `bookings.pack_photos JSONB DEFAULT '[]'`). Ohne sie funktioniert der neue
  Foto-Zwang **vollständig** — alle Fotos werden hochgeladen und der Versand
  läuft durch; gespeichert und später anzeigbar ist dann aber nur das
  **Gesamtfoto** (`pack_photo_url`), die Kamera-Fotos wären nur noch im Bucket
  auffindbar. Die Kontroll-Route meldet das als
  `warnings: ['migration_pending:pack_photos']`. Das Übergabeprotokoll
  (Abholung) braucht **keine** Migration (`handover_data` ist freies JSONB).
  Empfohlen ASAP ausführen. Details siehe „Pflicht-Fotos bei Übergabe +
  Versand".
- **KI-Beantwortung von Kundenanfragen — Migration auszuführen:**
  `supabase/supabase-ai-auto-reply.sql` (idempotent, additiv: 5 Spalten an
  `conversations`, `messages.ai_generated`, ein Teilindex). Ohne sie läuft das
  Nachrichten-Tool **exakt wie bisher** — es wird weder ein Entwurf gespeichert
  noch automatisch geantwortet (alle Pfade fangen die fehlenden Spalten ab).
  Kein Cron, kein Bucket, keine neue Env-Variable nötig; der Anthropic-Key wird
  mit Blog/Social/OCR geteilt. **Nach der Migration ist der Auto-Versand sofort
  aktiv** (Default `mode: 'hybrid'`) — wer erst beobachten will, stellt unter
  Einstellungen → Allgemein → Betrieb → „Kundenanfragen automatisch beantworten"
  auf **„Nur Entwürfe vorschlagen"**. Empfehlung: die ersten Tage im
  Entwurfs-Modus mitlesen, dann auf Hybrid schalten. Details siehe
  „Kundenanfragen automatisch beantworten".
- **DHL-Express-Carrier — Migration auszuführen:**
  `supabase/supabase-bookings-tracking-carrier-express.sql` (idempotent,
  erweitert die CHECK-Constraints `bookings_tracking_carrier_check` +
  `bookings_return_tracking_carrier_check` um `'DHL Express'`; keine
  Datenänderung). Ohne sie läuft alles wie bisher, nur die neue Auswahl
  „DHL Express" scheitert beim Speichern. Danach bei bereits per Express
  versendeten Buchungen den Carrier einmal auf „DHL Express" umstellen, damit
  der Verfolgungs-Link aufs richtige Portal zeigt. Siehe „DHL Express — extern
  erzeugte Etiketten".
- **Unvollständige Rückgabe — Migration auszuführen (bzw. ERNEUT):**
  `supabase/supabase-return-open-items.sql` (idempotent, additiv: Tabelle
  `booking_return_open_items`). **Die Datei wurde am 2026-09-11 um `kind='part'`
  erweitert** (fehlendes Bestandteil nachfordern) — falls sie schon einmal lief,
  bitte erneut ausführen: der DO-Block am Dateiende tauscht nur den CHECK aus,
  keine Datenänderung. Ohne ihn wird die Bestandteil-Zeile nicht gespeichert
  (Mail geht trotzdem raus, Antwort meldet `migration_pending`).
  Ohne die Migration insgesamt läuft der Rückgabe-Flow **exakt wie
  bisher** — alle Schreib-/Lesepfade fangen die fehlende Tabelle ab
  (`migration_pending`), der Abschluss-Button bleibt auf „alles abhaken"
  gegated, der Tab „Offene Rückgaben" bleibt leer und der Verwaltungs-Endpoint
  liefert 503. Kein Cron, kein Bucket, keine Env-Variable nötig. Empfohlen ASAP
  ausführen. Details siehe „Unvollständige Rückgabe — Ersatz oder Nachsendung".
- **Ist-Logistik-Migration auszuführen:** `supabase/supabase-bookings-logistics-actuals.sql`
  (idempotent, additiv: `actual_dispatch_at`/`actual_delivery_at`/`actual_return_at`
  je mit `*_source` + Teilindex). Ohne sie läuft ALLES defensiv wie bisher weiter —
  die Lese-Pfade haben dreistufige Select-Retries, die Schreib-Pfade fangen den
  Spalten-Fehler ab, der Helper fällt auf die reine Puffer-/Override-Rechnung zurück
  und die Gantt-Markierungen erscheinen einfach nicht. Erst nach der Migration
  korrigiert sich der Kalender anhand des tatsächlichen Paketlaufs. Kein neuer
  Crontab-Eintrag nötig (`sendcloud-status-sync` läuft schon alle 10 Min). Details
  siehe „Ist-Logistik im Verfügbarkeits-Kalender". Empfohlen ASAP ausführen.
- **Admin-Performance-Indizes — Migration auszuführen:**
  `supabase/supabase-admin-perf-indizes.sql` (idempotent, additiv, 4 Indizes:
  `bookings(is_test, created_at DESC)`, `bookings(is_test, status)`,
  `profiles(created_at DESC)`, `admin_audit_log(action)`). Rein additiv, null
  Risiko. Ohne Ausführung läuft der Adminbereich unverändert, nur ohne den
  Query-Speed-up für Dashboard/Buchungsliste/Kundenliste/Aktivitätsprotokoll.
  Siehe „Admin-Modernisierung Schritt 2". Empfohlen ASAP ausführen.
- **Gespeicherte Zahlungsmittel — Migration auszuführen:**
  `supabase/supabase-profiles-stripe-customer.sql` (idempotent, additiv:
  `profiles.stripe_customer_id` + `stripe_customer_id_test`, service-role-only).
  Ohne sie funktioniert das Feature best-effort trotzdem (Customer wird pro
  Zahlung neu angelegt, weil die ID nicht persistiert werden kann → mehr
  Stripe-Customer als nötig, aber kein Bruch; Konto-Seite + Checkout laufen).
  Nach der Migration werden Customer-IDs sauber wiederverwendet. Empfohlen ASAP
  ausführen. Voraussetzung fürs Speichern: die Stripe-Keys (Test/Live) sind
  ohnehin schon gesetzt — kein neuer Env-/Cron-Eintrag nötig. Datenschutztext
  (Zahlungsmittel-Speicherung bei Stripe) in AGB/Datenschutz über `/admin/legal`
  ergänzen. Details siehe „Gespeicherte Zahlungsmittel".
- **48-h-Reservierung — Migration + Cron auszuführen:** Migration
  `supabase/supabase-reservations.sql` (idempotent) ausführen. Ohne sie ist das Feature
  inaktiv (Anlegen liefert 503, Landing 404, Verfügbarkeits-Helfer sind No-Ops — der
  restliche Shop läuft unverändert). Plus Crontab-Eintrag (alle 30 Min, `--resolve`
  umgeht Cloudflare):
  ```
  */30 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/reservations-cleanup
  ```
  Ohne den Cron erlöschen abgelaufene Reservierungen trotzdem in der Verfügbarkeit
  (Read-Filter), werden aber nicht auf `expired` gesetzt und der Kunde bekommt keine
  Ablauf-Mail. Siehe „48-Stunden-Reservierung für Bestandskunden".
- **Verbraucher-Zähler-Migration auszuführen (bzw. ERNEUT):** `supabase/supabase-verbrauchsartikel.sql`
  (idempotent: Tabelle `verbrauchsartikel` + additiv `bookings.consumables_deducted_at`
  **+ neu** die Spalten `deduct_trigger`, `linked_accessory_ids TEXT[]`,
  `linked_accessory_id` (Legacy), `image_url`, `notiz` und
  `bookings.consumables_returned_deducted_at`). **Falls die Migration schon einmal
  lief, erneut ausführen** — die `ALTER … ADD COLUMN IF NOT EXISTS` fügen nur die
  neuen Spalten hinzu. Ohne die neuen Spalten läuft der Versand-Abzug weiter, aber
  Rückgabe-Trigger + Zubehör-Verknüpfung + Foto + Notiz sind inaktiv (Helper/API
  defensiv; das UI zeigt beim Speichern eine Warnung, dass die Migration fehlt).
  Ohne die Grund-Migration ist das Feature ganz inaktiv: `/admin/verbrauch` lädt
  (leer + Migrations-Hinweis), Anlegen 503, Auto-Abzug No-Op. Der Notification-Typ
  `verbrauch_low_stock` ist ohne Migration wirkungslos. Siehe „Interner
  Verbraucher-Zähler (Verbrauchsmaterial)". Empfohlen ASAP ausführen.
- **Fremdwährungs-Migration auszuführen:** `supabase/supabase-belege-fremdwaehrung.sql`
  (idempotent, additiv: `belege.fremdwaehrung`/`wechselkurs`/`wechselkurs_datum`/
  `original_summe_brutto`/`waehrung_hinweis_dismissed_at`). Ohne sie läuft der
  OCR-Pfad defensiv weiter (Fremdwährungs-Beträge werden 1:1 als EUR gespeichert,
  kein Umrechnungs-Banner), der Kurs-Endpoint liefert 503. Siehe „Belege:
  Fremdwährungs-Rechnungen → Auto-Umrechnung in EUR". Empfohlen ASAP ausführen.
  **Offener Folge-Change:** alter Einkauf-Upload (`/admin/einkauf/upload`,
  purchases-Welt) rechnet Fremdwährung weiterhin nicht um.
- **Push-Typen-pro-Mitarbeiter Migration auszuführen:**
  `supabase/supabase-admin-users-push-prefs.sql` (idempotent, additiv:
  `admin_users.push_prefs JSONB`). Ohne sie läuft alles weiter (Push-Filter
  defensiv ohne Stummschaltung; Self-Service + Owner-PATCH melden beim Speichern
  „Migration ausstehend") — die persönliche Push-Auswahl greift erst danach.
  Siehe „Push-Typen pro Mitarbeiter einstellbar". Empfohlen ASAP ausführen.
- **E-Mail-Rechnungs-Import Go-Live:**
  1. Migration `supabase/supabase-belege-email-import.sql` ausführen (idempotent,
     additiv). Ohne sie läuft der Import defensiv weiter (kein `email_message_id`-
     Dedup, `quelle` fällt auf `upload` zurück).
  2. Alias `belege@cam2rent.de` im All-Inkl-KAS als **Weiterleitung** auf
     `kontakt@cam2rent.de` anlegen (kein zweites IMAP-Login — läuft durch das
     bestehende 3-Min-Polling).
  3. Unter Buchhaltung → Einstellungen die Adresse eintragen + „E-Mail-Import
     aktiv" anhaken. Kein neuer Crontab-Eintrag nötig. Siehe „Rechnungen per
     E-Mail importieren".
- **Vertrags-PDF-Integritäts-Hash Migration auszuführen:** `supabase/supabase-rental-agreements-pdf-hash.sql`
  (idempotent, additiv: `rental_agreements.pdf_sha256`). Ohne sie läuft alles
  weiter (Original wird ausgeliefert), nur der Byte-Hash wird nicht gespeichert
  → keine Integritäts-Verifikation beim Ausliefern. Empfohlen ASAP ausführen.
- **⚠️ Postpone-Fassungen abrufbar machen (§ 12 Abs. 7, Entscheidung offen):**
  Bei einer Verlegung wird die ursprünglich unterzeichnete Fassung nach
  `bookings.contract_versions` (`contracts/verlegt/{id}/…`) archiviert (nicht
  überschrieben) — aber es gibt **keinen Download-Pfad** dafür im Kundenkonto/
  Admin. AGB § 12 Abs. 7 sagt zu, dass die Originalfassung abrufbar bleibt. Eine
  Versions-Download-UI (analog `InvoiceVersionsPanel`) wurde bewusst NICHT
  autonom gebaut (eigene Feature-Fläche) — braucht Freigabe.
- **⚠️ Fallback-Reproduktion nutzt `deposit` als Wiederbeschaffungswert
  (gemeldet):** Der Re-Render-Fallback in `/api/rental-contract/[bookingId]`
  setzt `wiederbeschaffungswert = booking.deposit` (Kaution-Anker aus der
  Produktkonfig). Nur in der gekennzeichneten Reproduktion relevant (das
  gespeicherte Original hat die echten, bei Vertragsschluss eingefrorenen
  Positions-WBW). Der `deposit`-Wert ist ein Rest des Kaution-Modells (AGB
  § 3 Abs. 6 / § 10 Abs. 1: keine Kaution) — Umbau des WBW/Kaution-Modells
  wurde bewusst nicht eigenmächtig vorgenommen.
- **Rechtstext-Versions-Snapshot Migration auszuführen:** `supabase/supabase-bookings-terms-version.sql`
  (idempotent, additiv: `bookings.terms_version`/`liability_terms_version`/
  `withdrawal_version`/`privacy_version`/`terms_snapshot_at`/`liability_max_amount`
  + Backfill des Altbestands auf „unbekannt (Altbestand)"). Ohne sie läuft die
  Vertragsgenerierung defensiv weiter (Snapshot wird nicht persistiert, PDF rendert
  trotzdem korrekt); erst NACH der Migration werden die einbezogenen Fassungen + der
  Höchstbetrag pro Buchung eingefroren + im PDF ausgewiesen. Empfohlen ASAP ausführen.
- **⚠️ Konto-Löschung nach Deaktivierung / 10-Jahres-Anonymisierung (Entscheidung offen):**
  Der `account-cleanup`-Cron **deaktiviert** inaktive No-Booking-Konten (24 Monate +
  30 Tage Vorwarnung), **löscht** sie danach aber NICHT (AGB § 19 Abs. 3 „danach
  löschen" fehlt). Zusätzlich fehlt das automatische Anonymisieren von Buchungshaltern
  nach Ablauf der 10-Jahres-Aufbewahrung (§ 19 Abs. 4). Beides ist irreversible
  Löschmechanik und wurde bewusst NICHT autonom gebaut — braucht eine ausdrückliche
  Freigabe zur Umsetzung.
- **⚠️ DB-Widerrufsbelehrung auf § 312g prüfen (KEIN Code-Change möglich):** Die an
  die Buchungsbestätigung angehängte Widerrufsbelehrung kommt aus der DB
  (`legal_documents` slug `widerruf` → aktuelle `legal_document_versions`). Der
  UI-Fallback (`app/widerruf/page.tsx`) ist bereinigt, aber der **DB-Stand** wurde
  aus dem Sandbox-Env NICHT geprüft (kein Prod-DB-Zugang). Der ursprüngliche Seed
  (`erledigte supabase/legal-seed-widerruf.sql`, Z. 33) enthält noch den
  § 312g-Abs.-2-Nr.-9-Ausschluss. **To-do:** Unter `/admin/legal` die
  Widerrufsbelehrung öffnen und sicherstellen, dass der § 312g-Absatz („kein
  Widerrufsrecht … Freizeitbetätigung") **entfernt** ist (sonst geht dem Kunden
  eine fehlerhafte Belehrung zu → 12-Monats-Widerrufsfrist nach § 356 Abs. 3 S. 2).
- **Admin-Storno-Dokumentation — Migration auszuführen (idempotent, additiv):**
  `supabase/supabase-bookings-cancellation-record.sql`. Legt `bookings.cancellation_record JSONB`
  an (Storno-Doku: vorgeschlagener vs. erstatteter Betrag, Abweichung,
  Begründung, Grund-Kategorie, Anker-Datum, Admin, Zeitstempel). Der Admin-Storno
  belegt den Erstattungsbetrag aus der AGB-Staffel vor (rechnet gegen den Anker),
  verlangt bei Erstattung UNTER dem Vorschlag eine Begründung (422 ohne) und
  belegt bei Voll-Erstattungs-Gründen (§§ 12/11/3/19) 100 % vor. Ohne die
  Migration läuft der Storno weiter (Betrag/Refund/Beleg unverändert), nur die
  strukturierte Doku wird nicht persistiert (defensiver Retry, Audit-Log enthält
  sie trotzdem). Empfohlen ASAP ausführen.
- **Storno gegen Anker vs. tatsächlicher Termin (§ 15 Abs. 2, Stand 2026-07-26):**
  `computeCancellationRefund()` nimmt jetzt `anchorDate` (Ur-Mietbeginn) + optional
  `rentalFrom` (tatsächlicher, evtl. verlegter Termin) statt `daysUntilStart`. Die
  Staffel bemisst sich am **Anker**; die 0 %-„Miete läuft"-Regel am **tatsächlichen**
  `rental_from`. Folge: eine verlegte Buchung, deren Ur-Termin schon vorbei ist,
  deren echter Termin aber noch bevorsteht, ist weiter stornierbar und bekommt die
  schlechteste Staffelstufe (10 %) — nicht mehr 0 %/„nicht möglich". `refundRateForDays`
  hat jetzt 10 % als Untergrenze (kein 0 % mehr aus negativen Anker-Tagen). Keine
  Migration. Kundenkonto zeigt bei verlegten Buchungen einen Anker-Hinweis.
- **Storno-Anker harte Invariante — Migration auszuführen (idempotent, additiv):**
  `supabase/supabase-bookings-cancellation-anchor.sql`. Backfillt
  `bookings.cancellation_anchor_date = rental_from` für Altbestände, legt einen
  BEFORE-INSERT-Trigger an (jede neue Buchung bekommt den Anker automatisch über
  ALLE Insert-Pfade) und setzt die Spalte auf NOT NULL. Umsetzung AGB § 15 Abs. 2
  (Stornofristen richten sich nach dem ursprünglichen Mietbeginn, auch nach
  Verlegung). Ohne die Migration läuft alles weiter (Storno-Berechnung fällt bei
  NULL auf rental_from zurück; Verlegung friert den Anker ohnehin ein), nur die
  DB-Garantie „Anker bei jeder Neuanlage" + NOT NULL fehlt. Empfohlen ASAP
  ausführen. **Stornoerstattung selbst (AGB § 15 Abs. 1) ist bereits im Code:
  > 7 T → 100 %, 3–7 T → 50 %, < 3 T → 10 % (`data/cancellation.ts`,
  `CANCELLATION_TIERS`); Versandkosten werden vor Versand voll erstattet
  (§ 15 Abs. 5).**
- **Buchung verlegen (Verlegung) — 2 Migrationen auszuführen (idempotent, additiv):**
  `supabase/supabase-bookings-postpone.sql` (Verlege-/Storno-Anker-Spalten) +
  `supabase/supabase-accessory-assign-exclude-postponed.sql` (RPC schließt
  `postponed` aus → Zubehör-Freigabe). Ohne sie funktioniert der Verlege-Flow
  nur eingeschränkt (Kunden-Endpoint/Admin-`indefinite` melden Fehler bzw. der
  Storno-Anker + die echte Zubehör-Freigabe wirken erst nach der Migration;
  defensive Fallbacks greifen, kein Hard-Fail an anderer Stelle). Kein Cron
  nötig. Details siehe „Buchung verlegen (Verlegung)". Empfohlen ASAP ausführen.
- **Versand-/Retoure-Automatik — Migration + Cron auszuführen:** Migration
  `supabase/supabase-bookings-return-arrived.sql` (idempotent, additiv:
  `bookings.return_arrived_at`) + Crontab-Eintrag (alle 10 Min, `--resolve`
  umgeht Cloudflare):
  ```
  */10 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/sendcloud-status-sync
  ```
  Ohne Cron kein Auto-Statuswechsel (Versand/Zustellung bleiben manuell); ohne
  Migration läuft die Versand-Automatik trotzdem, nur die Retoure-Erinnerung ist
  inaktiv. Details siehe „Versand-/Retoure-Status automatisch via Sendcloud".
  Empfohlen ASAP ausführen.
- **Konto-Auto-Cleanup — Migration + Cron auszuführen:** Migration
  `supabase/supabase-account-lifecycle.sql` (idempotent, additiv: 3
  `profiles`-Spalten) + Crontab-Eintrag (täglich, `--resolve` umgeht
  Cloudflare):
  ```
  30 7 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/account-cleanup
  ```
  Ohne Migration ist der Cron ein No-Op (die UI-Filter laufen defensiv weiter);
  ohne Cron passiert nichts (keine Warnung, keine Löschung/Deaktivierung).
  Verhalten/Fristen siehe „Auto-Cleanup von Kundenkonten". Zum Deaktivieren:
  `admin_settings.account_lifecycle_config` → `{ "enabled": false }`. Empfohlen
  ASAP ausführen.
- **Mietvertrag-Erinnerung + Auto-Storno — Crontab auszuführen (keine Migration):**
  Zwei Einträge (täglich, `--resolve` umgeht Cloudflare):
  ```
  0 8 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/contract-reminder
  0 9 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/contract-auto-cancel
  ```
  Ohne die Einträge bekommt der Kunde keine Vertrags-Erinnerung und es wird nicht
  auto-storniert. Verhalten/Config siehe „Mietvertrag-Erinnerung + Auto-Storno".
  **Abholungen werden nie wegen fehlendem Vertrag auto-storniert (hart im Code).**
  Empfohlen ASAP ausführen.
- **Termin-Dialog (Ort/Datum/Zeit) + Bestätigungs-E-Mail — Migration auszuführen:**
  `supabase/supabase-bookings-coordination-appointment.sql` (idempotent, additiv:
  je 4 Spalten für Abholung + Rückgabe). Ohne sie lässt sich die Aufgabe wie
  bisher abhaken und die Terminbestätigung geht an den Kunden raus, der Termin
  wird aber **nicht gespeichert** (das Modal weist ausdrücklich darauf hin, und
  die „Vereinbarter Termin"-Karte in der Buchung bleibt leer). Kein Cron, kein
  Bucket, keine Env-Variable nötig. Siehe „Abhol-/Rückgabe-Terminabsprache" →
  „Termin-Dialog + Bestätigungs-E-Mail". Empfohlen ASAP ausführen.
- **Abhol-/Rückgabe-Terminabsprache — Migration + Cron auszuführen:** Migration
  `supabase/supabase-bookings-coordination-reminder.sql` (idempotent, additiv:
  2 Timestamp-Marker) + Crontab-Eintrag (mehrmals täglich, `--resolve`):
  ```
  0 8,13,18 * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/pickup-return-reminder
  ```
  Ohne Migration erscheinen die Termin-Aufgaben im Dashboard trotzdem (live),
  nur der Push ist inaktiv; ohne Cron kein Push. Siehe „Abhol-/Rückgabe-
  Terminabsprache". Empfohlen ASAP ausführen.
- **Sonderkonditionen-Migrationen auszuführen (2, idempotent, additiv):**
  `supabase/supabase-profiles-special-discount.sql` (5 `profiles.special_discount_*`-
  Spalten, service-role-only) + `supabase/supabase-bookings-special-discount.sql`
  (`bookings.special_discount NUMERIC DEFAULT 0`). Ohne sie ist der Kunden-Rabatt
  inaktiv (Helper liefert 0, Admin-API 503, Selects/Inserts fallen defensiv
  zurück) — der restliche Checkout läuft unverändert. Siehe „Sonderkonditionen
  pro Kunde". Empfohlen ASAP ausführen.
- **Frühbucherrabatt-Migration auszuführen:**
  `supabase/supabase-bookings-early-bird-discount.sql` (idempotent, additiv:
  `bookings.early_bird_discount NUMERIC DEFAULT 0`, KEINE neue Tabelle). Ohne
  sie funktioniert der Frühbucherrabatt im Checkout + Buchungsflow bereits
  (Preis wird korrekt reduziert, Inserts retryen defensiv ohne die Spalte);
  nur die separate Spaltenführung fürs Reporting fehlt bis zur Migration.
  Danach unter `/admin/rabatte` Stufen anlegen (sonst Feature inaktiv).
  Empfohlen ASAP ausführen.
- **Vertrag-Freigabe-Migration auszuführen:**
  `supabase/supabase-bookings-contract-locked.sql` (idempotent, additiv:
  `bookings.contract_locked BOOLEAN DEFAULT false`). Ohne sie läuft das
  Mietvertrag-Zurücksetzen inkl. Pflicht-Mail bereits; nur die „Alles okay"-
  Sperre (Lock-Endpoint liefert sonst 503) ist erst nach der Migration aktiv.
  Empfohlen ASAP ausführen.
- **Persönlicher-Bereich-Migration + Cron:** Migration
  `supabase/supabase-employee-personal.sql` (idempotent, legt
  `employee_notes` + `employee_appointments` an) ausführen, sonst zeigt die
  UI nur den Migrations-Hinweis. Plus Crontab-Eintrag (Cloudflare-Bypass mit
  `--resolve` Pflicht):
  ```
  */5 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/appointment-reminders
  ```
  Ohne Cron werden Termin-Reminder nicht gefeuert; Notizen/Termin-CRUD
  funktioniert auch ohne den Cron. Empfohlen ASAP ausführen.
- **Termin-Serien-Migration auszuführen:** `supabase/supabase-employee-appointments-series.sql`
  (idempotent, additiv). Fügt `employee_appointments.series_id UUID NULL` +
  Index hinzu. Ohne Migration funktioniert das Anlegen einer Serie weiterhin
  (Zeilen werden ohne `series_id` eingefügt → unabhängige Termine, jeder mit
  eigenem Reminder/Push), nur das Gruppen-Löschen „Ganze Serie löschen" greift
  dann nicht. Empfohlen ASAP ausführen.
- **Notizen-To-do-Migration auszuführen:** `supabase/supabase-employee-notes-checklist.sql`
  (idempotent, additiv). Fügt `employee_notes.checklist JSONB DEFAULT '[]'`
  hinzu. Ohne Migration läuft die Notiz-Funktion 1:1 weiter (Text-Notizen
  ohne Checkliste, defensive API-Fallbacks), die To-do-Liste speichert dann
  aber nichts. Empfohlen ASAP ausführen.
- **Blog-Aufrufe-Migration auszuführen:** `supabase/supabase-blog-views.sql`
  (idempotent). Legt Tabelle `blog_views` (anonyme, zeitgestempelte
  Aufruf-Events) an. Ohne Migration zeigt der Analytics-Blog-Tab weiter den
  alten `page_views`-Fallback (consent-gated, fast leer); mit Migration werden
  die Blog-Aufrufe ab dann korrekt + range-fähig erfasst (siehe „Blog-Aufrufe
  zeitgestempelt tracken"). Vergangene Aufrufe nicht rückwirkend importierbar.
  Empfohlen ASAP ausführen.
- **Blog-Bot/Mensch-Migration auszuführen:** `supabase/supabase-blog-views-bot.sql`
  (idempotent). Legt `blog_posts.bot_view_count` + `blog_views.is_bot` + die
  atomare RPC `increment_blog_view` an. Ohne Migration läuft alles 1:1 wie zuvor
  (nur Gesamt-Zählung via Fallback, UI zeigt 🤖 0). Mit Migration werden
  Bot-Aufrufe ab dann getrennt gezählt (siehe „Blog-Aufrufe: Mensch vs. Bot
  getrennt zählen"). `bot_view_count` startet bei 0, nicht rückwirkend
  aufteilbar. Empfohlen ASAP ausführen.
- **Länder-Statistik-Migration auszuführen:** `supabase/supabase-page-views-country.sql`
  (idempotent, additiv). Fügt `page_views.country TEXT` + Index hinzu. Der
  Track-Endpoint schreibt ab dann den Cloudflare-Header `CF-IPCountry` (ISO-2,
  z.B. „DE") pro Seitenaufruf mit (defensiver Insert-Retry ohne die Spalte,
  falls Migration noch fehlt → Tracking bricht nie). Im Statistik-Tab
  „Besucher & Marketing" zeigt eine neue „Länder"-Karte die Top-Herkunftsländer
  (eindeutige Besucher, Flagge + dt. Name via `Intl.DisplayNames`). Ohne
  Migration läuft alles weiter, die Karte zeigt einen Hinweis. **Wichtig:**
  Daten beginnen ab Migration — vergangene Aufrufe haben kein Land
  (rückwirkend nicht ermittelbar). Empfohlen ASAP ausführen.
- **Region/Stadt-Statistik (Deutschland-Drilldown):** Migration
  `supabase/supabase-page-views-region-city.sql` (idempotent, additiv:
  `page_views.region` + `city`) ausführen **UND** in Cloudflare den Managed
  Transform **„Add visitor location headers"** aktivieren (Dashboard → Rules
  → Transform Rules → Managed Transforms). Erst dann senden die Cloudflare-
  Edges `cf-region`/`cf-region-code`/`cf-ipcity`; der Track-Endpoint schreibt
  sie pro Aufruf mit (defensiver Strip-Loop, falls Spalten/Header fehlen →
  Tracking bricht nie). Im Traffic-Tab erscheinen dann zwei Karten
  „🇩🇪 Bundesländer" + „🏙 Städte (Deutschland)" (eindeutige Besucher;
  Bundesländer von engl. Cloudflare-Namen auf Deutsch gemappt). Ohne
  Migration/Transform bleiben die Karten leer (kein Fehler). Daten ab
  Aktivierung — nicht rückwirkend.
- **Notizen-Teilen+Anhänge-Migration + Bucket auszuführen:**
  `supabase/supabase-employee-notes-sharing-attachments.sql` (idempotent,
  additiv: `employee_notes.shared_with UUID[]` + `attachments JSONB`) **und**
  Storage-Bucket `employee-note-attachments` im Supabase-Dashboard anlegen
  (Public OFF, ~50 MB). Ohne Migration laufen Notizen weiter, aber Teilen +
  Anhänge persistieren nicht; ohne Bucket liefert der Anhang-Upload 503.
  Empfohlen ASAP ausführen.
- **Notiz-Buch-Migration auszuführen:** `supabase/supabase-employee-notes-pages.sql`
  (idempotent, additiv: `employee_notes.pages JSONB DEFAULT '[]'`). Ohne
  Migration laufen Notizen 1:1 wie zuvor (Buch-Seiten werden defensiv gestript
  → bleiben Einzel-Notizen, kein Hard-Fail). Mit Migration kann eine Notiz
  mehrere Seiten mit je eigenem Text + eigenen Bildern führen (siehe „Notiz als
  Buch"). Bucket `employee-note-attachments` wird wiederverwendet. Empfohlen
  ASAP ausführen.
- **Notiz-Lese-/Schreibrechte-Migration auszuführen:**
  `supabase/supabase-employee-notes-shared-read.sql` (idempotent, additiv:
  `employee_notes.shared_read UUID[]` + GIN-Index). Ohne Migration teilt man
  Notizen 1:1 wie zuvor (jede Freigabe = Bearbeiten; die neue Nur-Lese-Stufe
  wird defensiv gestript). Mit Migration kann pro Kollege Aus / Nur lesen /
  Bearbeiten gewählt werden. Kein Backfill, kein neuer Bucket. Empfohlen ASAP
  ausführen.
- **Firmware-Check-Migration auszuführen:** `supabase/supabase-firmware-checks.sql`
  (idempotent). Legt Tabelle `firmware_checks` + Spalte
  `inventar_units.installed_firmware` an. Ohne Migration laufen die APIs
  nicht (500 beim Insert/Select), die Inventar-Stammdaten-Card zeigt
  „Firmware installiert" nicht. Crontab-Eintrag siehe „Firmware-Check"-
  Sektion oben. Empfohlen ASAP ausführen.
- ~~**Storage-Bucket `return-labels` anlegen:**~~ Nicht mehr nötig (Stand
  2026-07-09) — `POST /api/admin/return-label/[id]` legt den privaten Bucket
  beim ersten Upload automatisch an (`createBucket`, 10 MB, MIME `application/pdf`
  + `image/jpeg` + `image/png`) und wiederholt den Upload. Der Retourlabel-Upload
  auf `/admin/retouren` funktioniert damit sofort ohne Dashboard-Vorarbeit.
- **Alert-Details-Migration auszuführen:** `supabase/supabase-availability-alerts-details.sql`
  (idempotent). Fügt nullable Spalte `availability_alerts.details JSONB` hinzu.
  Ohne Migration läuft die Telemetrie weiter (POST retryt ohne `details`), aber
  der Admin-Banner zeigt für ausgebuchte Basis-Sets weiter nur den generischen
  Hinweistext statt der konkreten Item-Liste. Empfohlen ASAP ausführen, sonst
  bleibt der Use-Case („welches Zubehör im Set fehlt?") unbeantwortet.
- **Buchungsinteresse-Migration auszuführen:** `supabase/supabase-booking-interest.sql`
  (idempotent). Legt Tabelle `booking_interest` an. Ohne Migration läuft der
  Buchungs-Flow normal weiter (Telemetrie wird verworfen), `/admin/buchungsinteresse`
  zeigt einen Migrations-Hinweis. Empfohlen ASAP ausführen.
- **Angebots-Bündel-Migration auszuführen:** `supabase/supabase-angebote.sql`
  (idempotent). Legt Tabelle `angebote` + Spalte `bookings.offer_id` an. Ohne
  Migration ist das Angebote-Feature inaktiv (öffentliche/Admin-APIs liefern
  leere Listen, `/admin/angebote` zeigt einen Migrations-Hinweis, Anlegen liefert
  503); der normale Buchungsflow ist unberührt. Empfohlen ASAP ausführen.
- **Angebots-Vorab-Veröffentlichung Migration auszuführen:**
  `supabase/supabase-angebote-published-from.sql` (idempotent). Fügt nullable
  Spalte `angebote.published_from TIMESTAMPTZ` hinzu. Ohne Migration läuft
  alles 1:1 weiter (API-POST/PATCH retryen ohne die Spalte), aber das neue
  UI-Feld „Vorab sichtbar ab" speichert nichts. Empfohlen ASAP ausführen.
- **Inbound-E-Mail Go-Live (IMAP-Polling):**
  1. Migration `supabase/supabase-inbound-email.sql` ausführen. Ohne Migration
     bricht der Cron `/api/cron/inbound-email-poll` pro Mail mit
     `migration_pending` ab (Lauf wird abgebrochen, UID-Stand NICHT vorgerückt
     → nach der Migration wird ab der Stelle weitergemacht); `/admin/nachrichten`
     fällt defensiv auf das alte Schema zurück.
  2. Supabase Storage-Bucket `email-attachments` anlegen (privat, ~25 MB,
     MIME-Allowlist leer lassen — siehe Kommentar in der Migration).
  3. Postfach `kontakt@cam2rent.de` liegt bei All-Inkl: im KAS den IMAP-Server
     ablesen (`w0203d93.kasserver.com`). IMAP ist bei All-Inkl standardmäßig aktiv,
     kein 2-Faktor/App-Passwort nötig — das normale Postfach-Passwort genügt.
  4. Coolify-Env: `INBOUND_IMAP_USER=kontakt@cam2rent.de` +
     `INBOUND_IMAP_PASSWORD=<Postfach-Passwort>` +
     `INBOUND_IMAP_HOST=w0203d93.kasserver.com` (Port 993 = Default).
  5. Hetzner-Crontab (alle 3 Min). `--resolve` ist Pflicht — siehe
     „Cloudflare-Vollintegration" → Crons muessen Cloudflare umgehen:
     ```
     */3 * * * * curl -s -X POST --resolve cam2rent.de:443:127.0.0.1 -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/inbound-email-poll
     ```
  Hinweis: Der erste Cron-Lauf „stellt scharf" — er importiert den
  Postfach-Bestand NICHT rückwirkend, sondern erfasst nur ab dann eingehende
  Mails. Eine Test-Mail nach dem zweiten Lauf bestätigt das Setup.
- **Pro-Mitarbeiter-Postfächer Go-Live:** Migration
  `supabase/supabase-inbound-email-per-employee.sql` ausführen. Dann pro
  Mitarbeiter im All-Inkl-KAS `name@cam2rent.de` als **E-Mail-Weiterleitung**
  auf `kontakt@cam2rent.de` anlegen (im Hosting-Paket enthalten) und dieselbe
  Adresse unter `/admin/einstellungen/mitarbeiter` im Feld „Postfach-Adresse"
  eintragen. Ohne die Migration läuft die Basis-Inbound-Funktion weiter (alle
  Konversationen unzugeordnet, für alle sichtbar). Separate echte Postfächer
  pro Mitarbeiter wären auch möglich, brauchen aber eine Cron-Erweiterung
  (mehrere IMAP-Logins) — aktuell pollt der Cron ein Postfach.
- **Tracking-Carrier + Retoure-Tracking Migration auszuführen:** `supabase/supabase-bookings-tracking-carrier-return.sql` (idempotent). Legt vier neue Spalten an: `tracking_carrier`, `return_tracking_number`, `return_tracking_url`, `return_tracking_carrier` (CHECK auf DHL/DPD, NULL erlaubt). Ohne Migration läuft der bestehende Hin-Versand-Workflow (ship-booking) per defensivem Retry weiter (tracking_carrier wird gedroppt). Die neue Trackingnummer-Bearbeitung in `/admin/buchungen/[id]` antwortet bei fehlender Spalte mit 503; Retoure-Tracking-Edit wird komplett geblockt. Empfohlen ASAP ausführen.
- **Zuweisungs-RPC neu ausführen (Versand-Status `delivered`):** `supabase/supabase-unit-assignment-tester-isolation.sql` neu ausführen (idempotentes `CREATE OR REPLACE FUNCTION` — keine Datenänderung). Die RPC zählt jetzt `delivered` + `picked_up` als belegend. Ohne erneutes Ausführen könnte eine an einen Kunden zugestellte Kamera (`delivered`) bei einer überlappenden Neubuchung fälschlich erneut zugewiesen werden. `supabase/supabase-camera-unit-assignment.sql` ist ebenfalls angepasst — wird mit den ohnehin offenen Multi-Kamera-Migrationen mit ausgeführt.
- **Verkauf-Migration auszuführen:** `supabase/supabase-bookings-verkauf.sql` (idempotent). Legt `bookings.booking_type` (DEFAULT `miete`) + `bookings.sale_items` JSONB an. Ohne Migration liefert `POST /api/admin/verkauf` 503; die Miet-Ansichten laufen per defensivem Fallback unverändert weiter. Empfohlen ASAP ausführen, damit das Verkaufs-Tool nutzbar ist.
- **Multi-Kamera-Migrationen auszuführen (3, idempotent):**
  `supabase/supabase-bookings-cameras.sql` (Spalte `bookings.cameras JSONB`),
  `supabase/supabase-camera-unit-assignment.sql` (RPC `assign_free_camera_units`
  + `assign_free_unit`-Update inkl. cameras[]-Belegung),
  `supabase/supabase-damage-reports-camera-unit.sql` (`damage_reports.camera_unit_id`).
  Ohne die Migrationen läuft alles über den defensiven Legacy-Fallback
  (`resolveBookingCameras` aus `product_name`/`unit_id`) — gemischte Modelle
  / echtes Multi-Unit-Tracking greifen erst NACH den Migrationen. RPC fehlt ⇒
  `assignCamerasToBooking` no-op (Buchung ok, nur keine Kamera-Zuweisung).
  Empfohlen ASAP ausführen. **Folge-Change offen:** Pro-Kamera-Schaden-Modal
  (analog `AccessoryDamageModal`) — Spalte ist da, UI fehlt bewusst.
- **Erstattung/Fehlbuchung-Migration auszuführen:** `supabase/supabase-bookings-refund.sql` (idempotent). Legt `bookings.refund_amount` + `bookings.refund_note` + `stripe_transactions.reconciliation_note` an. Ohne Migration laufen EÜR + DATEV + Stripe-Abgleich per defensivem Fallback-Select weiter (refund_amount = 0, kein Abzug); der „Erstattung erfassen"-Button liefert für verknüpfte Buchungen 503 „Migration ausstehend". Empfohlen ASAP ausführen, sonst greift der Teilerstattungs-Abzug nicht.
- **Buchungsnummer-Counter-Migration auszuführen:** `supabase/supabase-booking-id-counter.sql` (idempotent). Legt Tabelle `booking_id_counter` + RPC `next_booking_counter` an, seedet aus existierenden `bookings.id`-Suffixen. Ohne Migration läuft `generateBookingId()` über den Fallback (COUNT-Kandidat + SELECT-Verifikation gegen `bookings.id` mit Suffix-Increment-Loop) — sequenziell sicher, aber NICHT parallel-sicher. Mit Migration zusätzlich parallel-sicher via atomarem `INSERT ON CONFLICT`. Empfohlen ASAP ausführen.
- **Belege-Duplikat-Migration auszuführen:** `supabase/supabase-belege-content-dedup.sql` (idempotent). Drei neue Spalten auf `belege`. Ohne Migration laufen OCR/Anlage/PATCH per defensivem Retry weiter (Verdacht-Flag wird einfach nicht persistiert), Dismiss-Endpoint liefert 503, Festschreiben blockt nichts. Nach Migration sofort einmal „🔍 Duplikate scannen" auf `/admin/buchhaltung/belege` klicken — markiert die bereits eingebuchten Duplikate.
- **Wiederbeschaffungswert-Migration auszuführen:** `supabase/supabase-assets-replacement-value-estimate.sql` (idempotent). Legt Spalte `assets.replacement_value_estimate` an. Ohne Migration laufen GWG-Anlage und Anlagen-POST per defensivem Retry weiter ohne die Spalte; Vertrag und Zubehör-Schaden-Modal fallen dann auf den Buchwert zurueck (bei GWG = 0 EUR — fuehrt zu falschen Vorschlaegen).
- **Tech-Debt-Performance-Indizes auszuführen:** `supabase/supabase-tech-debt-indizes.sql` (additiv, idempotent, CONCURRENTLY — kein Live-Lock). Drei Indizes fuer Hot-Paths: `invoices(is_test, invoice_date)`, `expenses(category) WHERE deleted_at IS NULL`, `inventar_verknuepfung(beleg_position_id)` (3. nur wenn neue Buchhaltungs-Welt migriert). Ohne Migration laeuft alles weiter, nur Listen unter `/admin/buchhaltung` sind langsamer bei vielen Eintraegen.
- **GWG-Klassifikation Migration auszuführen:** `supabase/supabase-purchase-items-gwg.sql` (idempotent). Erweitert den CHECK-Constraint von `purchase_items.classification` um `'gwg'`. Ohne Migration laeuft der Asset-/Expense-Pfad weiter, aber die Speicherung von GWG-Klassifizierungen schlaegt mit constraint-violation fehl. Die UI zeigt den Button trotzdem an — er wirft dann beim Save einen Fehler.
- **Einkauf-Belege-Migration auszuführen:** `supabase/supabase-purchase-attachments.sql` (idempotent). Legt Tabelle `purchase_attachments` an (id, purchase_id FK CASCADE, storage_path, filename, mime_type, size_bytes, kind `invoice|receipt|delivery_note|other`, created_at) + RLS service-role-only. Ohne Migration läuft alles weiter (defensive Fallbacks: `/api/admin/purchases` liefert leere `attachments[]`, `/api/admin/purchases/upload` Haupt-Beleg-Insert wird stumm geskippt). Anhang-Upload-Endpunkt liefert dann 500 — manueller Workflow + KI-Workflow beim ersten Beleg unverändert. Bucket `purchase-invoices` wird wiederverwendet.
- **Zubehör-Bestandteile Migration auszuführen:** `supabase/supabase-accessories-included-parts.sql` (idempotent). Fügt nullable Spalte `included_parts TEXT[] DEFAULT '{}'` zu `accessories`. Ohne Migration ignorieren die APIs den Wert (defensiver Retry-Pfad), die Admin-UI speichert dann leer, Pack-Workflow + PDF zeigen keine Bestandteile.
- **Buchhaltungs-Refactor Migration auszuführen:** `supabase/supabase-buchhaltung-foundation.sql` (idempotent). Fügt nullable Spalten `account_code` + `internal_beleg_no` zu invoices/expenses/credit_notes/purchases/purchase_items/assets hinzu, initialisiert `period_locks` + `kontenrahmen_mapping` Settings. Heute keine Wirkung — bereit fuer Belegjournal/Regelbesteuerung-Wechsel.
- **Zubehör-Exemplar-Tracking Phase 3A + 3B (Migrationen auszuführen, beide idempotent):**
  1. `supabase/supabase-assets-accessory-unit-id.sql` (3A) — Spalte `assets.accessory_unit_id` mit FK auf `accessory_units(id)` + Index. Ohne Migration schlägt der „+ erfassen"-Button im AccessoryUnitsManager mit 500 fehl.
  2. `supabase/supabase-damage-reports-accessory-unit.sql` (3B) — Spalte `damage_reports.accessory_unit_id` mit FK auf `accessory_units(id)` + Index. Ohne Migration schlägt der Submit im Zubehör-Schaden-Modal mit 500 fehl.
- Nach der Push-Migration: alle Mitarbeiter müssen einmal Push neu aktivieren unter `/admin/einstellungen` → "Push aktivieren", damit ihre Subscription mit dem Mitarbeiter-Account verknüpft wird (sonst kriegen sie weiterhin alle Notifications wie ein Owner).
- **Cron-Eintrag AfA monatlich in Hetzner-Crontab:**
  `0 3 1 * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/depreciation`
- **Cron-Eintrag DSGVO-Cleanup taeglich (Sweep 8 K13):**
  `30 3 * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/dsgvo-cleanup`
  Räumt Ausweis-Scans nach 90 Tagen, page_views nach 90 Tagen, client_errors nach 30 Tagen, email_log ohne booking_id nach 24 Monaten. Setzt das Versprechen aus der Datenschutzerklärung um.
- **Cron-Härtung optional:** `CRON_DISABLE_URL_SECRET=true` in Coolify-Env setzen + Hetzner-Crontab auf Header-Auth umstellen (`-H "x-cron-secret: $CRON_SECRET"`), damit Secrets nicht mehr in Access-Logs landen.
- **Sicherheit:** API-Keys rotieren (wurden in einer Session öffentlich geteilt). Nachdem der erste echte Owner unter `/admin/einstellungen/mitarbeiter` angelegt ist, zusätzlich `ADMIN_PASSWORD`-ENV in Coolify auf einen zufaelligen Wert drehen — der Master-Login soll nur noch Notfall-Backup sein.
- **Deadline-Regeln** in `admin_settings.awaiting_payment_cancel_rules`: `{ versand: { days_before_rental: 3, cutoff_hour_berlin: 18 }, abholung: { days_before_rental: 1, cutoff_hour_berlin: 18 } }`. Bedeutung: Deadline = `(rental_from − days_before_rental Tage)` um `cutoff_hour:00 Berlin-Zeit`. Versand-Default = **3 Tage vor Mietbeginn um 18:00 Berlin** (entspricht 2 vollen Versand-Tagen zwischen Deadline und Mietbeginn). Abholung-Default = **1 Tag vorher um 18:00 Berlin**. Sommer-/Winterzeit-Umstellung wird korrekt behandelt über `getBerlinOffsetString()`.
- **Crontab (Auto-Storno unbezahlter Buchungen):** Zwei Varianten, je nachdem ob der Cron-Daemon `TZ=`-Prefix unterstützt:
  - **Variante A (präziser, empfohlen):** Läuft täglich 18:01 Berlin, genau 1 Min nach der Deadline:
    ```
    TZ=Europe/Berlin
    1 18 * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/awaiting-payment-cancel
    ```
  - **Variante B (DST-proof ohne TZ-Support):** Stündlich, max 1h Verzögerung:
    ```
    5 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/awaiting-payment-cancel
    ```
  Storniert `awaiting_payment`-Buchungen deren Deadline (siehe Regeln oben) erreicht ist. Deaktiviert den Stripe Payment Link via `stripe.paymentLinks.update(id, {active:false})`, setzt Status `cancelled`, schickt Storno-Mail. Grace-Period: 1h nach Buchungs-Erstellung.
- **Cron-Eintrag stripe-sync in Hetzner-Crontab eintragen (stuendlicher Stripe-Abgleich):**
  `0 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/stripe-sync`
  Synchronisiert jede Stunde automatisch den aktuellen Monat (= manueller „Synchronisieren"-Button im Stripe-Abgleich-Tab). Ohne den Crontab-Eintrag bleibt nur der manuelle Button.
- **Cron-Eintrag reels-generate in Hetzner-Crontab eintragen:**
  `0 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/reels-generate`
  Generiert stündlich Reels aus dem `social_reel_plan`-Redaktionsplan. Wochentag + Zeitfenster werden aus `admin_settings.reels_settings` (Auto-Generierungs-Card in `/admin/social/reels/einstellungen`) geladen. Im Test-Modus automatisch deaktiviert (kein OpenAI/Pexels-Spend).
- **Auto-Reels Restschritte:** (1) Pexels API-Key (kostenlos) registrieren + in `admin_settings.reels_settings.pexels_api_key` hinterlegen oder als `PEXELS_API_KEY`-Env. (2) Docker-Image neu bauen (Dockerfile installiert jetzt `ffmpeg + ttf-dejavu + fontconfig` und kopiert `assets/fonts/InterTight.ttf` ins Image). (3) Crontab-Eintrag: `*/5 * * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/reels-publish`. (4) **Phase 1 Quick-Wins:** SQL-Migration `supabase/supabase-reels-pixabay-key.sql` ausführen + optional `PIXABAY_API_KEY` als zweite Stock-Footage-Quelle in `admin_settings.reels_settings.pixabay_api_key` oder als Env hinterlegen (Free-Tier 5000 req/h, kostenlos: pixabay.com/api/docs/). (5) **Phase 2 Stilistische Aufwertung:** SQL-Migrationen `supabase/supabase-reels-motion-style.sql` + `supabase/supabase-reels-quality-metrics.sql` ausführen (beide idempotent, additiv). (6) **Phase 3 Pro-Szene-Re-Render:** SQL-Migration `supabase/supabase-reel-segments.sql` ausführen + Crontab-Eintrag `0 4 * * * curl -s -X POST -H "x-cron-secret: $CRON_SECRET" https://cam2rent.de/api/cron/reels-segment-cleanup` (täglich 04:00, löscht Segmente nach 30 Tagen).
- ~~**Go-Live 01.05.2026:** Test/Live-Switch auf Live umschalten~~ ✓ (live seit 2026-05-01)
- ~~**Go-Live 01.05.2026:** Domain test.cam2rent.de → cam2rent.de~~ ✓ (live seit 2026-05-01)
- **Go-Live 01.05.2026:** Resend Domain verifizieren (DKIM + SPF) — pruefen ob durch
- ~~**Go-Live 01.05.2026:** `STRIPE_SECRET_KEY_LIVE` etc. in Coolify hinterlegen~~ ✓ (sonst wuerde Live-Modus nicht laufen)
- **Social-Modul Setup:**
  - ~~SQL-Migration `supabase-social.sql` ausführen~~ ✓
  - ~~`META_APP_ID` + `META_APP_SECRET` in Coolify hinterlegen~~ ✓
  - ~~Cron `*/5 * * * *` `social-publish` + `0 * * * *` `social-generate` in Hetzner-Crontab eingetragen~~ ✓
  - ~~Erste FB+IG-Verbindung OAuth~~ ✓
  - ~~Meta-App auf "Live" geschaltet~~ ✓
  - **SQL-Migration `supabase-social-extended.sql` ausführen** (Themenpool, Serien, Editorial-Plan — Phase 2)
  - **SQL-Migration `supabase-social-permalinks.sql` ausführen** (2 Spalten für korrekte FB/IG-Post-URLs)
  - **SQL-Migration `supabase-social-image-position.sql` ausführen** (unabhängige Bildposition pro Plattform)
- **Supabase Auto-Pause-Risiko (Free Tier):** Projekt pausiert nach 7 Tagen Inaktivität trotz laufender Cron-Jobs möglich. Gegenmittel:
  - UptimeRobot (gratis) alle 5 Min auf `/api/products` pingen lassen → hält DB wach + warnt bei Downtime
  - Oder: Supabase Pro (~25 €/Monat) für garantiert keinen Auto-Pause + mehr Compute
- **Server: Hetzner CPX32 seit 2026-04-19** (war CX23, Upgrade wegen Build-OOM). Rescale in-place, IP bleibt gleich.

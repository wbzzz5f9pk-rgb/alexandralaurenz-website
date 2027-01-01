# Fragebogen, Kalender und E-Mails

Die Website liegt weiter auf GitHub Pages. Dieser Ordner enthält den kleinen Server dahinter (Cloudflare Workers mit D1-Datenbank). Er vergibt Termine, verschickt E-Mails über Brevo und zeigt unter `/verwaltung` Termine, freie Zeiten und Adressen.

## Ablauf
1. Fragebogen auf der Website, Kurzergebnis sofort.
2. E-Mail-Adresse **ohne** Häkchen: Langfassung mit Buchungslink kommt sofort. Kein Newsletter, keine Erinnerung.
3. E-Mail-Adresse **mit** Häkchen: Bestätigungsmail, nach dem Klick kommt die Langfassung mit Buchungslink, die Adresse landet in der Brevo-Liste. Nach zwei Tagen ohne Buchung eine Erinnerung.
4. Beide Kalender (Europe/Berlin, America/Cancun) teilen sich die Buchungen.

## Einrichten
1. Cloudflare: Workers & Pages, GitHub-Repository verbinden, Stammverzeichnis `_buchung`, Befehl `npx wrangler deploy`. Die Datenbank wird dabei angelegt.
2. Brevo: Domain alexandralaurenz.de bestätigen (DNS-Einträge bei STRATO), API-Schlüssel erstellen, zwei Listen anlegen (Deutsch, Englisch).
3. In Cloudflare als Geheimnisse: `BREVO_API_KEY`, `VERWALTUNG_PASSWORT` (mindestens 10 Zeichen). Als Variablen: `BREVO_LISTE_DE`, `BREVO_LISTE_EN` (Nummern der Listen), optional `VIDEO_LINK`.
4. Zum Testen `TEST_EMPFAENGER` setzen: Dann geht jede E-Mail nur an diese Adresse, und niemand kommt auf die Liste. Zum Start wieder löschen.
5. Adresse des Servers in `js/api.js` bei `SERVER` eintragen, `sh _quelle/bauen.sh`, Zweig zusammenführen. Erst damit ist alles live.

## Ändern
- Fragen und Kurzergebnis: `js/richtung.js` · Langfassung: `src/langfassung.js` · E-Mails: `src/mails.js`
- Newsletter-Abfrage als Häkchen oder zwei Knöpfe: `NEWSLETTER` in `js/fragebogen.js`
- Tests: `npm test` in diesem Ordner

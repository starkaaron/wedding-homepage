# 💍 Hochzeitswebsite von Mara & Aaron

Willkommen zum Repository der offiziellen Hochzeitswebsite von **Mara & Aaron**. Diese Website dient als zentraler Anlaufpunkt für unsere Gäste, um alle wichtigen Informationen rund um unseren großen Tag zu erfahren, Zu- oder Absagen (RSVP) zu übermitteln und Eindrücke zu teilen.

---

## 🌟 Features & Funktionen

* **Briefumschlag:** Öffnet sich einmal direkt nach dem Login und gibt dann die Startseite frei.
* **Willkommensseite / Home:** Countdown bis zum Hochzeitstag, Hero-Banner & persönliche Begrüßung.
* **Ablauf & Programm (Schedule):** Übersichtlicher Zeitplan mit Uhrzeiten und Orten (Trauung, Sektempfang, Festessen, Party).
* **Location & Anreise:** Karten-Integration (Google Maps / OpenStreetMap), Anfahrtsbeschreibungen sowie Tipps zu Parkmöglichkeiten und Unterkünften.
* **Wunschliste / Geschenke:** Hinweise zur Haushaltskasse und eine Wunschliste, in der Gäste Geschenke reservieren und wieder freigeben. Wünsche können einen Link „Zum Produkt“ haben.
* **Anmeldung (RSVP):** Formular für Einzelpersonen, Familien und Gruppen (bis 20 Personen) mit Mitbring-Auswahl und Freitext, z. B. für Allergien.
* **Galerie (Post-Wedding):** Nach der Hochzeit ein Ort zum Anschauen und Hochladen der Fotos.

---

## 🧱 Aufbau

* `index.html` lädt die Bausteine aus `components/`, die Logik liegt in `js/`, die Styles in `css/style.css`. Es gibt keinen Build-Schritt.
* `api/` enthält die Vercel Functions, `lib/` den gemeinsamen Code für Login-Prüfung, Datenbank und Validierung.
* `db/schema.sql` legt die Tabellen an, `db/seed.sql` füllt sie mit Beispielwünschen.

---

## ⚙️ Einrichtung auf Vercel

1. **Datenbank anlegen:** Im Vercel-Projekt unter **Storage** eine **Neon**-Datenbank (Postgres) erstellen und mit dem Projekt verbinden. Als Region **Frankfurt** wählen. Die Integration setzt `DATABASE_URL` automatisch.
2. **Tabellen anlegen:** Im SQL Editor der Neon-Konsole zuerst den Inhalt von `db/schema.sql`, dann den von `db/seed.sql` ausführen. `seed.sql` nur einmal ausführen, sonst sind die Beispielwünsche doppelt da.
3. **Environment Variables setzen** (Settings → Environment Variables):

   | Variable | Bedeutung |
   | --- | --- |
   | `DATABASE_URL` | Verbindung zu Neon, kommt von der Integration |
   | `SITE_PASSWORD` | Passwort für die Gäste |
   | `SESSION_SECRET` | Schlüssel für das Login-Cookie, mindestens 32 Zeichen, erzeugen mit `openssl rand -hex 32` |

   Alle drei werden für Production, Preview und Development gebraucht. Werte, die in Vercel als „Sensitive“ markiert sind, lassen sich nicht für Development nutzen.
4. **Region der Functions:** Unter Settings → Functions ebenfalls Frankfurt (`fra1`) wählen, damit die Wege zur Datenbank kurz sind.
5. **Neu deployen**, damit die Variablen wirksam werden.

Ein neues `SESSION_SECRET` meldet alle Gäste ab. Das ist sinnvoll, wenn das Passwort geändert wurde.

---

## 🔄 Update auf die Gruppenanmeldung

Nur nötig, wenn `db/schema.sql` schon mit der ersten Version der Anmeldung (ein Name pro Eintrag) ausgeführt wurde. Direkt vor dem Deployment im SQL Editor ausführen, danach `db/schema.sql` noch einmal komplett:

```sql
ALTER TABLE rsvp_responses RENAME TO rsvp_responses_old;
```

Bisherige Anmeldungen bleiben in `rsvp_responses_old` erhalten. Die Tabelle nach dem Übertragen löschen, spätestens zur Löschfrist: `DROP TABLE rsvp_responses_old;`

---

## 🚀 Lokale Entwicklung

```bash
git clone git@github.com:starkaaron/wedding-homepage.git
cd wedding-homepage
npm install
npm install --global vercel

vercel link                  # Ordner mit dem Vercel-Projekt verbinden
vercel env pull .env.local   # Environment Variables holen
vercel dev                   # http://localhost:3000
```

* Lokal wird dieselbe Datenbank benutzt, die in Vercel für Development hinterlegt ist. Zum Testen am besten einen eigenen Neon-Branch verwenden.
* Zum Testen Chrome oder Firefox nehmen: Safari speichert das `Secure`-Cookie auf `http://localhost` nicht.

---

## 🗂️ Daten pflegen

Alles läuft über den SQL Editor der Neon-Konsole:

```sql
-- Wunsch hinzufügen (url ist optional und muss mit http:// oder https:// beginnen, sonst NULL)
INSERT INTO wishlist_items (title, description, url, sort_order)
VALUES ('Titel', 'Beschreibung', 'https://example.com', 40);

-- Anmeldungen ansehen
SELECT * FROM rsvp_responses ORDER BY created_at;

-- Gesamtzahl der Gäste
SELECT sum(guest_count) FROM rsvp_responses;

-- Mitgebrachtes zählen
SELECT time_slot, taste, count(*) FROM rsvp_responses WHERE brings_something GROUP BY time_slot, taste;

-- Nach der Hochzeit löschen (laut Datenschutzerklärung bis 28.11.2027)
DELETE FROM rsvp_responses;
UPDATE wishlist_items SET is_gifted = false, gifted_by_name = NULL, gifted_at = NULL;
```

Das Repository ist öffentlich: Echte Passwörter, Schlüssel und Gästedaten gehören nicht hinein.

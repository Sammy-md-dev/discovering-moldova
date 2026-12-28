# Hai la masă! · Projektstand und Fahrplan

**28. Dezember 2026** · [Website](https://hailamasa.md/) · [Funktionen für Gäste](https://hailamasa.md/features/) · [Entwicklung und Installationshinweise](PROJECT.md) · [Version 116](https://github.com/Sammy-md-dev/discovering-moldova/commit/278928d6fd64396a029b0af19970899798d63eb5)

Die PWA begleitet ein Dinner von der Rezeptauswahl über Einladung, Einkauf und gemeinsames Kochen bis zum persönlichen Tagebuch. Der aktuelle Schwerpunkt ist die Kommunikation mit Gästen und Abonnenten. **Priorität 1 und 2 sind im Code umgesetzt. Adminzugang, SQL 115 und manueller Push-Empfang sind bestätigt. Die automatischen Erinnerungen und die neue Redaktion mit einem zweiten Konto im Alltag prüfen.**

## Was belegt ist

| Bereich | Nachweis | Noch zu prüfen |
| --- | --- | --- |
| Öffentliche PWA | Start, Funktionen, Rezepte, Menüplaner, Dinner, Einkauf, Masa mea, Genuss, Wein und Admin-Einstieg antworteten mit HTTP 200. | Geschützte Abläufe brauchen einen gesonderten Test mit Konto. |
| Dinner-Benachrichtigungen 110 und 112 | Zusagen in der Glocke sichtbar. Empfang einer Push-Nachricht auf einem iPhone bestätigt. | Eine neue Zusage bei geschlossener PWA bis zum Öffnen des Dinners durchspielen. |
| Dinner-Einkauf 113 | Direkter Import ist live. Lokaler Test mit Olivier für drei Personen ergab zehn Positionen. | Mit zwei Geräten, abgehakten Artikeln und geänderter Gästezahl prüfen. |
| Redaktioneller Versand 114 | Admin-Oberfläche, Themen und Service Worker live. Die Datenbank kennt beide Funktionen und verweigert anonymen Zugriff. Lokale Tests für Auswahl, Planung, Stopp und Abmeldung bestanden. | Manueller Push am 28.12. um 18:49 auf dem iPhone empfangen. Zielöffnung und Planung offen. |
| Persönlicher Bereich 115 | Sechs neue Hilfethemen in DE, EN und RO. Lokale Datenbank- und Oberflächentests bestanden. | [SQL 115](sql/115-personal.sql) installiert. Automatik am Gerät prüfen. |
| Kontolöschung 117 | [Anonyme Anzeige und Bildfreigabe](PROJECT.md#version-117) für zugeordnete Beiträge. | SQL 117 am 28.12.2026 bestätigt. Rechte und Altbestände prüfen, Kontolöschung mit Testdaten abnehmen. |
| Meine Redaktion 116 | Rollenspezifische Kachel in Masa mea und dreisprachige Hilfe. | Weinrolle mit zweitem Konto prüfen. [Anleitung](PROJECT.md#version-116) |

Die Nummern bezeichnen Entwicklungsschritte. Ein veröffentlichter GitHub-Stand, eine installierte SQL-Funktion und ein erfolgreich zugestellter Push sind drei getrennte Nachweise.

## Redaktioneller Bestand

Abfrage der öffentlich lesbaren Daten am 28.12.2026. Kategorien können sich überschneiden.

| Bestand | Ergebnis |
| --- | --- |
| Gerichte | 18 aktive Einträge, 6 mit freigegebenem Rezept, 12 ohne Freigabe |
| Zutaten | 43 öffentlich lesbare Datensätze |
| Moldau genießen | 118 veröffentlichte Einträge einschließlich Weingütern und Weinen |
| Weingüter | 12 veröffentlicht, bei allen 12 ist eine Geschichte auf Deutsch, Englisch und Rumänisch hinterlegt |
| Weinwelt | 2 Weinprofile im öffentlichen Weinführer |

**Freigegebene Rezepte** sind Baba Neagră cu Divin, Sarmale moldovenești, Mămăligă, Tocăniță de porc, Ardei umpluți und Salată Olivier.

**Redaktionelle Warteliste** ohne festgelegte Reihenfolge

- Teigwaren und Gebäck · Plăcinte cu brânză, Plăcinte triunghiulare, Colțunași
- Suppen · Zeamă de pui, Borș roșu, Borș de pui, Borș de fasole, Borș acru
- Süßspeisen · Cușma lui Guguță, Baba Albă, Mule Moldovenești – Clătite cu brânză
- Weitere Klassiker · Piftie / Răcituri

Vor Freigabe Zutaten, Portionen, Zubereitung, Bilder, Übersetzungen sowie Darstellung in Rezeptliste, Menüplaner und Einkauf prüfen.

| Persönliches Weinranking | Weingut | Trauben |
| --- | --- | --- |
| Enigma 2012 | Château Cojușna | 5 von 5 |
| Bad Boys 2019 | Casa Vinicolă Luca · Carpe Diem | 4 von 5 |

Die persönliche Empfehlung steht getrennt von der Verkostungsnotiz des Produzenten. [Vinăria Bostavan](https://hailamasa.md/taste/#entry-bostavan) ist mit Geschichte und Bezug zur Serie Wine Crime erfasst. Eine persönliche Bewertung steht aus. Sichtungen in Lokalen sind keine Garantie für aktuelle Verfügbarkeit.

## Funktionen und Grenzen

| Bereich | Umgesetzt | Hinweise für den Betrieb |
| --- | --- | --- |
| Navigation und Gestaltung | Deutsch, Englisch, Rumänisch, goldene Symbole, dunkelgrüne Flächen, bordeauxfarbene Akzente, Glocke und Admin-Schloss | Bei geringer Breite öffnet sich das Menü kompakt. Nach einem Update alle PWA-Fenster schließen und erneut öffnen. |
| Rezepte und Warenkunde | Rezeptkacheln, Zutaten aus dem Katalog, skalierbare Mengen, Beilagen, optionale Zutaten, Kulturgeschichte und Teilen | Nicht skalierbare Angaben bleiben unverändert. Zutatenübersetzung und Bezugsquellen redaktionell pflegen. |
| Menü und Küche | Mehrere Gerichte, Zielzeit, Zeitplan, Timer, Aufgaben, Zuordnung zum Gericht, gespeicherte Menüs und Kochen zu zweit auch bei einem Gericht | QR-Modus und Kontosynchronisation sind getrennte Wege. Geräte können unterschiedliche Sprachen wählen. Sprachsteuerung hängt vom Browser ab. Bluetooth ist nicht umgesetzt. |
| Hai la piață! | Private und gemeinsame Liste, DE/RO oder DE/RU, Zuordnung nach Geschäft und Person, im Wagen oder zu Hause | Bring! übernimmt einzelne Rezepte. Listonic und Textfreigabe verwenden die Liste. Apple Erinnerungen benötigt den lokalen Kurzbefehl für einen Eintrag je Zeile. |
| Dinner | Private Links je Gast, Teilen z. B. per WhatsApp, E-Mail, Zu- und Absagen, Kochhilfe, Unverträglichkeiten, Wein, Co-Host, Menüänderung, erneute Bestätigung und Absage | Für jeden Gast einen eigenen Link verwenden. Gastzugriff endet 14 Tage nach dem Dinner. Ein bestätigter Co-Host braucht ein Konto. |
| Nach dem Dinner | Rückmeldungen, optionale Bewertung je Gericht, Foto, Wein, Wiederholen und Übernahme ins Kochtagebuch | Innerhalb der Zugriffsfrist speichern. Private Notizen gehören nicht in die öffentliche Freigabe. |
| Masa mea | Dashboard, Favoriten, Profil, Menü- und Dinnerübersicht, Tagebuch, eigene Weinnoten, Statistik und Kontosynchronisation | E-Mail-Code oder Link, optionales Passwort im bestätigten Profil. Oberfläche ab acht Zeichen. Profilfoto nur nach Freigabe bei Beiträgen, sonst Rebstock. |
| Genuss, Wein und Community | Orte, Empfehlungen, Lieblingsgerichte, Weingüter, Bezugsorte, Weingeschichten, Traubenranking, Gästebuch, Vorschläge und Abstimmungen | Verknüpfungen erscheinen bei gepflegten Daten. Beiträge werden moderiert. Redaktionelle Angaben und persönliche Erfahrungen trennen. |
| Teilen | Öffentlicher Link, Bildkarte, QR-Code und Systemfreigabe | Verfügbare Apps hängen vom Gerät ab. Instagram über Bildfreigabe. Keine persönlichen Gastlinks öffentlich posten. |
| Admincenter | Dashboard, Posteingang, Rezepte, Zutaten, Kultur, Orte, Wein, Medien, Community, Statistik, Team, Verlauf und Push | Rollen für Redaktion, Moderation und Wein begrenzen den Zugriff. Redaktioneller Push ist Volladmins vorbehalten. Cloudflare Web Analytics ergänzt die internen Zahlen. |

### Einkauf direkt aus dem Dinner

1. In [Hai la piață!](https://hailamasa.md/shopping/) das gewünschte Dinner auswählen.
2. **Zutaten aus dem Dinner-Menü** öffnen. Die Vorschau zählt Gastgeber, bestätigten Co-Host und zugesagte Gäste. Sie berücksichtigt ausgewählte Beilagen und Optionen.
3. Zutaten abwählen, die bereits vorhanden sind, und die Auswahl bestätigen. Die private Liste bleibt getrennt.
4. Identische Zeilen werden übersprungen, auch wenn sie abgehakt sind. Andere Mengen und Sprachfassungen können neue Zeilen ergeben. Nach einer Menüänderung alte Mengen prüfen. Der Import ersetzt bestehende Einträge nicht automatisch.

## Betriebsanleitung für Push

### Drei getrennte Einstellungen

- Das Gerät braucht eine eigene Push-Freigabe. Auf dem iPhone die installierte PWA vom Home-Bildschirm öffnen.
- Die Glocke verwaltet Dinner-Kategorien für das Konto. Sie zeigt den aktuellen Stand. Die allgemeine Push-Erinnerung prüft zwei Stunden vor dem Dinner. Der lokale Küchenplan kann einen genaueren Beginn anzeigen.
- Unter **Glocke → Einstellungen → Meine Themen** abonnieren Nutzer freiwillig Rezepte, Wein, Orte, Veranstaltungen, Community oder App-Neuigkeiten. Alle sechs Themen sind anfangs ausgeschaltet. Bestehende Dinner-Abos bleiben getrennt.

### Abnahme des Push-Versands ab Version 114

- [x] Manueller Versand aus dem Admincenter am 28.12.2026 um 18:49 auf dem iPhone-Sperrbildschirm mit Titel, Text und App-Symbol bestätigt. Der genaue Empfängermodus ist nicht belegt.

- [x] [Admincenter](https://hailamasa.md/admin/), Themenauswahl und neuer Service Worker öffentlich ausgeliefert.
- [x] Anonyme Aufrufe von `admin_push114` und `interests114` antworten mit HTTP 401 und Datenbankcode 42501. Das bestätigt nur das Vorhandensein und die Zugriffssperre.
- [ ] In Supabase prüfen, ob die bestehende Funktion `dinner-push` den [aktuellen Code](../supabase/functions/dinner-push/index.ts) mit der Worker-Kennung 114 verwendet. Bei Bedarf dort `index.ts` aktualisieren. Die [Migration 114](sql/114-admin-push.sql) nur bei fehlendem oder abweichendem Stand ausführen. Die VAPID-Schlüssel beibehalten.
- [ ] Unter demselben Konto in Masa mea Push aktivieren und im Admincenter **Push-Nachrichten → Test an mein Konto** wählen. Titel und Text in DE, EN und RO eintragen. Als sicheres Testziel eignet sich `/features/`.
- [ ] Vorschau auf Sprache, Ziel und Gerätezahl prüfen. Nur den eigenen Test bestätigen. Empfang bei geschlossener PWA und Öffnen des Ziels prüfen. Zeitpunkt, Gerät und Ergebnis ohne persönliche Daten festhalten.
- [ ] Verlauf aktualisieren und Annahme durch den Push-Dienst mit dem tatsächlichen Empfang abgleichen. Eine angenommene Nachricht ist keine Lesebestätigung.
- [ ] Vor dem ersten öffentlichen Versand in einer Testumgebung Themenabwahl, Planung, Stopp und eine zweite Sprache mit zwei Konten prüfen. Keine echten Abonnenten für Proben einsetzen.

Bei getrenntem Admin- und persönlichem Konto für einen eigenen Gerätetest **Ein Konto mit Abo** wählen. Die persönliche Adresse muss Push aktiviert und das gewählte Thema abonniert haben. **Test an mein Konto** berücksichtigt nur Geräte des angemeldeten Admin-Kontos. Für sofortigen Einzelversand das Zeitfeld leeren. Ein vergangener Termin kann bereits die Vorschau blockieren.

### Redaktioneller Ablauf

Das Häkchen **Community benachrichtigen** öffnet nach dem Speichern veröffentlichter Inhalte die Vorschau. Die Redaktion bestätigt den Versand separat. Die Vorauswahl ist das eigene Testkonto. Weitere Zielgruppen sind alle Abonnenten eines Themas, ein einzelnes abonniertes Konto oder bestätigte, einem Konto zugeordnete Gäste eigener Dinner mit Themenabo.

Die Reichweite zählt Geräte. Das Ziel muss auf hailamasa.md liegen. Bild optional, je nach Gerät sichtbar. Keine privaten Daten oder persönlichen Einladungslinks in den Text setzen. Der Zeitpunkt ist die Ortszeit des planenden Geräts. Planbar bis 90 Tage im Voraus. Bereits übernommene Aufträge lassen sich nicht zurückrufen.

### Technische Übergabe

| Teil | Referenz und Verhalten |
| --- | --- |
| Oberfläche | [Navigation und Glocke](../community-read.js), [Admincenter](../admin/index.html), [Service Worker](../sw.js) und [Funktionsübersicht](../features/index.html) |
| Daten | [110](sql/110-notifications.sql) für aktuelle Dinner-Hinweise, [112](sql/112-push.sql) für Abos, Cron und Vault, [114](sql/114-admin-push.sql) für Themen und Aufträge. [115](sql/115-personal.sql) ergänzt freiwillige Erinnerungen, Ruhezeiten und das Nachrichtenarchiv. 111 betrifft Bostavan, 113 den Einkauf im Frontend. |
| Versand | Supabase Cron prüft minütlich. Der Worker verarbeitet bis zu 30 Geräte pro Durchlauf. Dinner geht vor Redaktion. Zeitüberschreitungen und Wiederholungen können zu Verzögerungen oder Duplikaten führen. |
| Diagnose | [Lesender Statuscheck](sql/112-push-check.sql) zeigt Zeitplan, Schlüsselstatus, Geräte und Wiederholungen. Bei leerem Testkonto Kontoidentität und Gerätefreigabe prüfen. Bei dauerhaft wartenden Aufträgen Worker-Version, Cron und Funktionsprotokoll prüfen. |
| Datenschutz | Themenwahl und Lesestatus gelten pro Konto. Abos gelten pro Gerät. Keine Tokens, Abo-Endpunkte, persönlichen Gastlinks oder privaten Schlüssel in der Dokumentation speichern. |

## Fahrplan ab Version 117

| Bereich | Im Code | Noch am echten Gerät prüfen |
| --- | --- | --- |
| Zugang | Adminfreigabe getrennt von Teamrollen und Profil. Private Wiederherstellung nur im SQL Editor. | Anmeldung wiederhergestellt. Beide bisherigen Adminfreigaben bleiben unverändert. |
| Priorität 1 | Manueller Versand aus 114, freiwillige Ruhezeiten, Wochenrückblick, Dinner am Vortag und persönliches Archiv. | Zielseite, Ruhezeit, Planung und Archiv prüfen. |
| Priorität 2 | Empfehlungen aus Favoriten, Themenwahl über die Glocke, private Geburtstage und Kochstatistik. | Vergleich mit eigenem Tagebuch und Favoriten, Sprache wechseln, Geburtstag entfernen und erneut laden. |
| Pause | Keine weiteren Ausbaustufen gestartet. | Native App, TestFlight, App Store und Bluetooth bleiben Ideen. |

[Technik, Grenzen und Installationsfolge](PROJECT.md#version-115) · [Für mich](https://hailamasa.md/masa-mea/index.html#settings115)

### Dokumentation fortführen

Nach jeder Änderung den Stand oben, die betroffenen Nachweise und offenen Tests aktualisieren. Die technische Historie bleibt in [PROJECT.md](PROJECT.md). Änderungen an der Bedienung zusätzlich in der [öffentlichen Hilfe](https://hailamasa.md/features/) auf Deutsch, Englisch und Rumänisch nachziehen. Datenbankinstallation und Gerätetest getrennt mit Datum vermerken.

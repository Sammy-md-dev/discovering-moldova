# Hai la masă! · Gemeinsam kochen

## Mit freien Händen kochen

Öffne ein Rezept oder den [Menüplaner](https://hailamasa.md/menu/). Starte den Kochmodus, öffne **Sprachsteuerung**, tippe auf **Mikro an** und erlaube den Zugriff. Der Punkt neben „Mikro an“ zeigt, dass die Steuerung eingeschaltet ist. Sprich jeweils einen Befehl und prüfe das Ergebnis am Bildschirm.

| Funktion | Deutsch | English | Română |
| --- | --- | --- | --- |
| Navigation | Weiter, Zurück | Next, Back | Înainte, Înapoi |
| Anhören | Vorlesen | Read step | Citește |
| Timer | Timer fünf Minuten | Timer five minutes | Timer cinci minute |
| Menüzeit | Live starten, Pause, Fortsetzen | Start live, Pause, Resume | Pornește live, Pauză, Continuă |
| Team | Schritt starten, Schritt erledigt | Start step, Step done | Începe pasul, Pas gata |
| Ausschalten | Mikro aus | Mic off | Oprește microfonul |

Die Sprache beim Öffnen bestimmt die Erkennung. Zahlen als Ziffern funktionieren von 1 bis 1440 Minuten, ausgeschriebene Zahlen nur teilweise. Beim Vorlesen pausiert das Mikrofon. Schließen und Ausblenden beenden das Zuhören. Nach einer längeren Sprechpause bei Bedarf erneut aktivieren.

**Ein Gericht zu zweit.** Wählt pro Gerät die eigene Person aus. In der Ansicht „Beide“ bleiben Sprachaktionen für einzelne Aufgaben gesperrt. Wenn du früher fertig bist, sag „Schritt erledigt“. Die normale Zeitplanung verarbeitet den Abschluss wie einen Tastendruck. Bei einer Wartephase kann dieser Befehl den angezeigten Timer starten und weiterschalten. Kontrolliere den Timer auf dem Bildschirm.

**iPhone.** In der installierten PWA ausprobieren. Fehlt die Erkennung, dieselbe Seite in Safari testen und die Freigaben prüfen. Tasten bleiben verfügbar. „Schritt vorlesen“ braucht nur die Sprachausgabe. Die Erkennung kann Internet benötigen und Sprache über den Browseranbieter verarbeiten. Die Anwendung speichert kein Audio. Es gibt keine Sprachsteuerung im Hintergrund.

## Gäste einladen

1. Im Menüplaner Gerichte, Beilagen und künftigen Serviertermin einstellen. **Gäste einladen** öffnet die Vorschau. Die Uhrzeit erscheint in der lokalen Zeitzone des jeweiligen Geräts.
2. Name, Treffpunkt, Nachricht, optional Wein und Anzahl der Gäste ohne dich eintragen. **Persönliche Links erstellen** erzeugt pro Gast genau einen Link. Es wird nichts automatisch versendet.
3. Teile jeden Link privat mit einer Person. Wer den Link hat, kann die jeweilige Antwort lesen und bearbeiten. **Link erneuern** löscht die Antwort und sperrt den bisherigen Link.
4. Gäste können den Termin als Kalenderdatei mit drei Stunden Dauer speichern. Bis zum Termin können sie zu- oder absagen und sich zum Mitkochen melden. Ernährungsangaben sind freiwillig und brauchen Zustimmung. Nach dem Termin können zugesagte Gäste Feedback geben. Der Link erlaubt das Löschen der eigenen Antwort.
5. Öffne im ursprünglichen Browser bzw. derselben PWA **Meine Einladungen → Antworten laden**. **Menü übernehmen** ersetzt nach Bestätigung den Plan und rechnet pro Gericht und Beilage mit einer Portion je Zusage plus einer für dich. Prüfe danach Einkaufsliste und Zeitplan. Änderungen am Plan aktualisieren bereits erstellte Einladungen nicht.

Die Gastgeberrechte hängen an der anonymen Supabase-Sitzung dieses Browsers. Beim Löschen der Websitedaten kann der Zugriff verloren gehen. Einladungen benötigen Internet. Die Gerichtenamen bleiben in der Sprache der Einladung. Die Bedienoberfläche ist dreisprachig.

## Einrichtung und Prüfung

Einmal [081-dinner.sql](sql/081-dinner.sql) im Supabase SQL Editor ausführen. Die Abschlusszeile muss beide Funktionen und **anon_host = false** zeigen. Das Skript ist wiederholbar. Es verwendet die vorhandene Besucheranmeldung mit Turnstile. RLS ist aktiv. Direkte Tabellenrechte für anon und authenticated sind entzogen. Gastgeberzugriffe prüfen auth.uid(). Gastzugriffe erfolgen per zufälligem UUID-Link im URL-Fragment. Maximal 12 Dinner je Gastgeber, 1 bis 99 Gäste je Dinner, maximal ein Jahr im Voraus. Nach 14 Tagen ab Termin endet der Zugriff. Beim nächsten Aufruf der Gastgeberfunktion werden abgelaufene Dinner einschließlich Antworten gelöscht.

Zum Testen zwei verschiedene Links privat öffnen, einmal zusagen und einmal absagen. Als Gastgeber neu laden und zwei Portionen inklusive Gastgeber prüfen. Einen Link erneuern, den alten auf Ungültigkeit prüfen und das Testdinner löschen.

Technik: recipes/voice.js bindet sich an recipes/cook.js und menu/team.js. menu/dinner.html und menu/dinner.js nutzen dinner_host81 und dinner_reply81. Die Übergabe zum Menüplaner läuft im selben Tab über sessionStorage. Keine Gastlinks in Kalenderdateien übernehmen.


## Teamsprachen ab Version 82

1. Aktualisiert beide Geräte. Öffnet am ersten Gerät „Zu zweit kochen“ und wählt zum Beispiel 🇲🇩 RO. Öffnet „Nume și al doilea dispozitiv“ und tippt auf „Generează cod QR“. Lasst das erste Gerät geöffnet.
2. Scannt den QR-Code am zweiten Gerät. Wählt dort 🇦🇹 DE. Für Sprachbefehle wählt jeder die eigene Person und aktiviert das Mikrofon.
3. Der erste Koch sagt „Începe pasul“ und „Pas gata“. Der zweite sagt „Schritt starten“ und „Schritt erledigt“. Aufgaben und Timer bleiben synchron. Auch 🇬🇧 EN ist möglich.

Die Flaggen im Teamfenster gelten nur für dieses Gerät und ändern die allgemeine Sprache der Website nicht. Die Auswahl bleibt im Browser gespeichert. Beim Sprachwechsel endet das Zuhören und laufendes Vorlesen stoppt. Schalte das Mikrofon anschließend bei Bedarf wieder ein. Alle Karten auf einem gemeinsamen Bildschirm verwenden dieselbe Sprache.

Anleitung, Zutaten, Vorschau, Bedienung und Vorlesesprache folgen der Auswahl. Rezeptnamen und persönliche Namen bleiben bestehen. Fehlende Übersetzungen verwenden den verfügbaren Ersatztext. Bei alten Sitzungen das erste Gerät aktualisieren und einen neuen QR-Code erstellen.


## Kochtagebuch ab Version 83

Öffne **Mein Kochtagebuch** in der Rezeptübersicht, beim Rezept oder im Menüplaner. Nach dem letzten Schritt bietet der Kochmodus einen Eintrag an. Im Team erscheint das Formular auf jedem geöffneten Gerät nach Abschluss aller Aufgaben und Ablauf oder Beenden der Teamtimer. Wer erst später beitritt, kann es über **Ins Kochtagebuch** öffnen. Schließen ohne Speichern verwirft den Entwurf.

- Halte Geschmack, Änderungen und Notizen pro Gericht fest. Beim nächsten Kochen zeigt die PWA den letzten ausgefüllten Hinweis zum jeweiligen Rezept. Bei einer Änderung für das nächste Mal öffnet sich der Hinweis direkt.
- Zeit, Kochpartner, Wein und bis zu drei Fotos gehören zur gemeinsamen Mahlzeit. Das Weinfeld erlaubt freien Text. Wenn der Katalog auf der Seite verfügbar ist, lädt es beim Fokussieren Vorschläge.
- Die Dauer im Einzelmodus zählt ab dem ersten Öffnen der Runde inklusive Pausen bis zum Abschluss. Im Team zählt sie vom ersten Aufgabenstart bis zum letzten Abschluss bzw. zum letzten abgelaufenen Timer. Geplante Zeit im Menü und Team ergibt sich aus der Zeitspanne des Plans. Für die sechs Einzelrezepte werden Richtwerte einschließlich Ruhezeiten vorgeschlagen. Fehlende Zeiten bleiben leer. Beide Werte sind bearbeitbar.
- Speichere ausdrücklich. Im Tagebuch kannst du Einträge und Fotos ansehen, bearbeiten oder löschen. Fotos werden als JPEG-Kopien mit maximal 1440 Pixeln Kantenlänge gespeichert.
- Die Datenbank hlm-kitchen-journal hat getrennte Speicher für Einträge und Fotos. Sie ist an den Browser und das Gerät gebunden. Wer dasselbe Browserprofil nutzt, kann die Einträge sehen. Keine Synchronisation, keine automatische Sicherung. Ein Löschen der Websitedaten oder Verlust des Geräts kann alle Einträge entfernen. Originalfotos behalten.

### Prüfung

Ardei umpluți abschließen, Zeit korrigieren, Foto und Änderung speichern. Neu laden, Hinweis im Rezept kontrollieren, anderes Rezept ohne den Hinweis öffnen. Ein Menü mit zwei Gerichten abschließen und beide Notizfelder prüfen. Im Team den letzten Timer ablaufen lassen und prüfen, dass beide Geräte ihre Einträge unabhängig verwalten. Testeinträge anschließend löschen.

# Klippenvier

Ein Strategiespiel an der Steilküste. Die goldene Sonne gehört zu Bernstein, die türkisen Wellen zur Gegenseite.

[Jetzt spielen](https://godmodeai2025.github.io/klippenvier/) · [**Spielszene als GIF** · 5,1 s](bilder/spiel.gif) · [Vorher und nachher](PROMPT.md#bildvergleich) · [Steuerung](PROMPT.md#bedienung) · [Architektur](docs/ARCHITEKTUR.md)

**[Klippenvier öffnen](index.html)** · [Spielansicht](nachweis/Spiel.png) · [Prüfbericht](PRUEFUNG.md) · [Quellen und Rechte](QUELLEN.md)

![Startansicht mit zwei Leuchttürmen](nachweis/Start.png)

## Sofort spielen

Entpacke `Klippenvier.zip` und öffne `index.html` per Doppelklick in einem aktuellen Browser mit JavaScript. Diese Datei enthält das ganze Spiel. Du kannst sie einzeln kopieren. Solo, das Duell an einem Gerät und die Taktikaufgaben funktionieren offline. Zum Spielen brauchst du weder einen Account noch einen lokalen Webserver.

Das GitHub-Symbol öffnet das [Projekt](https://github.com/GodModeAI2025/klippenvier) in einem neuen Tab.

Tippe auf eine Spalte oder wähle sie mit den Pfeiltasten und drücke Enter. Die Tasten 1 bis 7 werfen direkt ein. Das gestrichelte Ziel zeigt, wo dein Siegel landet. Der helle Ring kennzeichnet den letzten Wurf. Eine volle Spalte kostet dich keinen Zug.

Mindestens vier eigene Siegel ohne Lücke gewinnen waagerecht, senkrecht oder diagonal. Auch beim letzten freien Platz zählt zuerst der Sieg. Andernfalls endet ein volles Brett remis. Der Endstand bleibt sichtbar. Bei der Revanche oder einem bestätigten Neustart wechselt das Startrecht.

## Spielarten

- **Solo spielen** startet sofort gegen den Computer. Du spielst die Sonne. Unter dem Brett kannst du zwischen Brise, Wind und Sturm wechseln. Brise erkennt eigene Siege und lässt gelegentlich einen Block aus. Wind und Sturm prüfen zuerst direkte Siege und notwendige Blocks. Danach plant Wind drei und Sturm bis zu acht Halbzüge voraus. Die Suche hat ein festes Rechenbudget. Gegen mehrere gleichzeitige Drohungen gibt es manchmal keine Rettung.
- **Zu zweit → An einem Gerät** wechselt nach jedem Wurf die aktive Seite.
- **Zu zweit → Auf zwei Geräten** verbindet zwei Browser direkt oder über euren eigenen TURN-Dienst. Die Anleitung folgt unten.
- **Taktik üben** enthält vier kurze, spielbare Einwurfaufgaben. „Lösung“ erklärt die Spalte, auch wenn du noch keinen Versuch gemacht hast. Gelöste Aufgaben tragen ein Häkchen.

Über das Fragezeichen findest du im Spiel die Regeln. Escape öffnet die Einstellungen oder schließt einen Dialog. Mit dem Lautsprecher schaltest du den Ton aus und ein. Die Lautstärke stellst du über die Regler ein. Bei reduzierter Bewegung im Betriebssystem ruht die Küste und die Siegel erscheinen direkt am Ziel.

## Eine Verbindung herstellen

1. Öffnet beide dieselbe Version des Spiels, möglichst im selben vertrauenswürdigen lokalen Netz. Wählt **Zu zweit → Auf zwei Geräten**.
2. Bernstein wählt **Einladung erstellen** und gibt den Code privat an Türkis weiter. Falls die Zwischenablage gesperrt ist, markiert die Kopiertaste den Text zum manuellen Kopieren.
3. Türkis wählt **Einladung annehmen**, fügt den Code ein, erstellt die Antwort und schickt sie auf demselben privaten Weg zurück.
4. Bernstein setzt die Antwort ein und wählt **Verbinden**. Wartet auf „Verbunden“. Zur Revanche müssen beide Seiten zustimmen.

Teilt die Codes nur mit der vorgesehenen Person. Sie enthalten temporäre Verbindungsdaten und können lokale Netzwerkadressen enthalten. Die App speichert diese Codes nicht. Zwischenablage und der von euch gewählte Übertragungsweg liegen außerhalb der App. Standardmäßig nutzt das Spiel keinen STUN-, TURN- oder Signalisierungsserver. WLAN-Isolation, blockierte lokale Adressen, mDNS-Filter und getrennte Netze können die direkte Verbindung verhindern.

### Falls die Direktverbindung scheitert

1. Kehrt nach dem Abbruch auf beiden Geräten zur Auswahl **Zwei Geräte** zurück. Nach einer Fehlermeldung führt „Erneut versuchen“ oder „Zurück zur Auswahl“ dorthin.
2. Wählt auf beiden Geräten **Eigener TURN-Dienst**. Nutzt nur einen vertrauenswürdigen Dienst mit euren eigenen Zugangsdaten. Tragt jeweils die von eurem Betreiber angegebene TURN-Adresse ein. Erlaubt sind `turn:` oder `turns:` mit Host und optionalem Port. Der Transport kann mit `?transport=tcp` oder bei `turn:` auch mit `?transport=udp` angegeben werden.
3. Gebt Benutzername und Passwort in die getrennten Felder ein. „Für diesen Aufbau verwenden“ aktiviert die Weiterleitung. „TURN-Zugang verwerfen“ schaltet zurück auf Direktverbindung. Es ist kein Dienst voreingestellt.
4. Erstellt eine **neue** Einladung und Antwort wie oben. Bei aktivierter Weiterleitung verwendet diese Seite ausschließlich Relay-Adressen. „Verbunden · TURN“ kennzeichnet eine erfolgreiche Verbindung auf dieser Seite. Schlägt sie fehl, prüft Adresse, Zugang und Transport, bevor ihr neue Codes erzeugt.

Der Dienst erfährt Netzwerkadressen und Datenmengen. Die App hält den Zugang nur flüchtig für diesen Verbindungsaufbau und die laufende WebRTC-Verbindung. TURN-Benutzername und Passwort gehören weder in die Einladung noch in die Antwort. Die App schreibt sie nicht in Spielstände oder Protokolle. Bei einem neuen Aufbau müsst ihr sie erneut eingeben. Die Speicherung durch externe Passwortmanager oder den Betreiber liegt außerhalb der App. Ohne eigenen Dienst könnt ihr die Direktverbindung in einem gemeinsamen Netz erneut versuchen oder an einem Gerät spielen.

[Ansicht der TURN-Eingabe](nachweis/TURN.png)

### Wenn die Verbindung abreißt

„Verbunden“ öffnet während der Partie den Dialog zum Trennen. Bei einer unterbrochenen Verbindung pausiert das Spiel, sobald der Browser den Abbruch meldet oder die Antworten ausbleiben. Über **Verbinden** kehrt ihr zur Auswahl zurück. Nach dem Schließen des Tabs erreicht ihr sie wieder über das Hauptmenü.

Für TURN richtet ihr zuerst wieder euren Dienst ein. Bernstein wählt **Wieder einladen**, Türkis nimmt die neue Einladung an. Tauscht frische Codes aus. Der beim einladenden Gerät gespeicherte Spielstand ist maßgeblich. Eine unbestätigte Eingabe kann fehlen. Prüft den angezeigten Stand und wer am Zug ist. Einen fehlenden Wurf könnt ihr erneut ausführen. Die App überträgt für das Duell den Zugverlauf und die Rundennummer sowie Bestätigungen, Revanchewünsche und Lebenszeichen.

## Lokale Daten

Solo, lokales Duell und das von dir eingeladene Duell haben je einen eigenen Speicherplatz. Die App sichert dort den letzten Zugverlauf und die Rundennummer. Sie merkt sich außerdem Lautstärke, Stummschaltung, Stärke und gelöste Taktikaufgaben. Die Speicherung hängt beim Öffnen einer Datei vom Browser, Profil und Dateipfad ab. Bei gesperrtem Speicher erscheint eine Warnung. In diesem Fall ist die Partie beim Schließen des Tabs verloren. Vermeide paralleles Spielen im selben Speicherplatz.

**Einstellungen → Alle lokalen Daten löschen** beendet nach Bestätigung die Partie und löscht die Klippenvier-Daten dieses Browsers. Es gibt keine Konten, Telemetrie oder automatische Veröffentlichung.

## Entwicklung

`src/` enthält die lesbaren Quellen. Mit `node build.cjs --github` lässt sich die eigenständige HTML-Datei mit dem GitHub-Link neu zusammensetzen. Das wird nur nach Änderungen benötigt. Die Prüfschritte stehen im [Prüfbericht](PRUEFUNG.md).

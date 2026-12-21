# Klippenvier · Prüfbericht vom 21. Dezember 2026

Geprüft wurde die eigenständige `index.html` per `file://` mit Playwright 1.63.0, Chromium 160.0.8195.19 und WebKit 26.6 unter macOS. Die Browser nutzten eigene temporäre Profile.

SHA-256 der Einzeldatei
`c96038d37ee27dd80ce9b0566b94f6a8935f44928ff68e4eecd35a7532ca0c31`

## Bestanden

| Prüfung | Beobachtung |
| --- | --- |
| 10 Regeltests | Beide Diagonalen, waagerechte und senkrechte Siege, Kanten, Lücken, Mehrfachsieg, volle Spalte, Startwechsel, ungültige Verläufe und Sieg vor Remis auf Zug 42. Zusätzlich 1.000 Partien Zug für Zug gegen eine unabhängige Linienprüfung verglichen. |
| Chromium und WebKit | Solo mit Worker, Wechsel aller drei Stufen, direkter Computergewinn und Block, kein alter Botzug nach Neustart. Lokales Duell mit Doppelklick, Spaltentasten, Pfeilen, Enter, voller Spalte, Endstand, Neuladen und Revanche. Sieg und Remis durch tatsächlichen letzten Einwurf aus vorbereiteten Spielständen. |
| Bedienung und Sicherung | Alle vier Taktiken, falscher Versuch, Lösung, neuer Versuch, Fortschritt, Hilfe, Escape, Einstellungen, Stummschalter, Lautstärke und Reset. Speicherung nach Tabende, Ersatzbetrieb bei gesperrtem Speicher, ohne Worker und ohne WebRTC. Aufrufe der Web-Audio-Oszillatoren geprüft. |
| Chromium-Absturz | Den Renderer unmittelbar nach einem Wurf per DevTools-Protokoll beendet. In einem neuen Tab blieb im lokalen Spiel der Wurf erhalten. Im Solo antwortete der Computer anschließend exakt einmal. |
| Bildschirmgrößen | Beide Browser mit 320 × 568, 390 × 844, 512 × 320, 850 × 600, 1024 × 768 und 1440 × 900. Touch-Eingaben emuliert, Hauptaktionen und Dialoge geprüft, Start- und Spielszenen visuell kontrolliert. |
| Offline | In beiden Browsern bei gesperrtem Netzwerk per lokaler Einzeldatei gestartet. Computerantwort, lokaler Einwurf und gelöste Taktikstellung geprüft. |
| WebRTC direkt | Zwei getrennte Chromium-Prozesse auf diesem Mac mit echten Datenkanälen. Codes per Bedienoberfläche übertragen, ungültige Codes, Abbruch, Doppelnachricht, alte Runde und ungültige Spalte geprüft. Einen Gastzug testweise vor dem Senden verworfen. Nach Trennung, Neuladen und erneuter Einladung stimmten beide Bretter mit drei bestätigten Zügen überein. Danach Sieg, gesperrter Endstand, beidseitige Revanche und zwei Züge mit gewechseltem Startrecht. Keine Verbindungsdaten im lokalen Spielspeicher. |

Bei der Nachprüfung öffnete Escape den Einstellungsdialog zuverlässig. Kleine Dialoge verwenden kompaktere Abstände, bei langen Inhalten bleibt „Schließen“ beim Scrollen erreichbar.

## Zusätzlicher TURN-Nachtest

Die Direktprüfung aus dem vorherigen Stand `bfef865` wurde separat wiederholt. Die nachfolgenden Relay-Tests verwendeten die normalen WebRTC-Einstellungen der Browser ohne die Testoption für direkte lokale Adressen. Beide Geräte wurden jeweils durch getrennte Browserprozesse mit eigenen temporären Profilen dargestellt.

| Einladung | Antwort | Ausgewählter Pfad vor und nach Neuverbindung | Sieg und Revanche |
| --- | --- | --- | --- |
| Chromium | Chromium | jeweils Relay auf beiden Seiten | bestanden |
| Chromium | WebKit | jeweils Relay auf beiden Seiten | bestanden |
| WebKit | Chromium | jeweils Relay auf beiden Seiten | bestanden |
| WebKit | WebKit | jeweils Relay auf beiden Seiten | bestanden |

Das Testprogramm prüfte den tatsächlich ausgewählten lokalen und entfernten ICE-Kandidaten auf beiden Seiten per WebRTC-Statistik oder Transport-API. Der Dienst lief mit coturn 4.19.2 auf diesem Mac über TCP auf 127.0.0.1 mit zuvor geprüften freien Ports. Nach drei bestätigten Zügen wurde die Verbindung getrennt. Beide Tabs wurden neu geladen und mit frischen Codes und neu eingegebenen Zugangsdaten verbunden. Danach folgten Sieg, Zustimmung zur Revanche und zwei Züge in Runde 2.

Die Tests wiesen eine ungültige Adresse und einen falschen Zugang zurück. Die zufälligen Testzugänge tauchten weder in den dekodierten Einladungstexten und Antworten noch in lokalem Speicher, Sitzungsspeicher oder den beobachteten Browser-Konsolenausgaben auf. Die Zugangseingabe wurde nach dem Neuladen leer vorgefunden. Die App hat keinen fremden Server voreingestellt. Der Testserver erhielt die Zugangsdaten über eine temporäre Pipe. Die Tests verifizierten die Loopback-Bindung und beendeten die Instanz nach dem Lauf.

Beim anfänglichen Abruf der Hilfe mit `turnserver -n -h` startete vor den Tests unbeabsichtigt ein separater Prozess mit Standardadressen. Er wurde nach rund 22 Sekunden beendet. Das Startprotokoll zeigte keine Client-Sitzung. Eine externe Erreichbarkeit während dieser Zeit lässt sich daraus nicht ausschließen. Die zugehörigen temporären Dateien wurden entfernt.

## Grenzen

Im Standardversuch erreichten sich die Chromium-Prozesse mit mDNS-Adressen auf diesem Mac nicht. Für die bestandene Direktpartie lief der isolierte Test mit direkten lokalen Adressen über `KV_DIRECT=1`. Das Spiel selbst ändert keine Browsereinstellungen. WebKit lieferte im Direktversuch hier keine lokale ICE-Adresse und zeigte die vorgesehene Fehlermeldung. Die Kopiertasten wurden betätigt. Bei gesperrter Zwischenablage markiert die App den Code. Die Tests übertrugen die Codes zwischen den sichtbaren Textfeldern.

Keine Prüfung auf zwei physischen Geräten, über getrennte Netze, mit externen Vermittlungsservern, TURN über TLS oder einem UDP-Zugang zum TURN-Server. Die Tonqualität wurde nicht über reale Lautsprecher abgenommen. Die optionale Gezeitenregel und WebMCP sind nicht enthalten. Die lokale Ausgabe zeigt Projektinformationen. Die private Repository-Anlage war bei der Übergabe durch ein sekundäres GitHub-Limit gesperrt.

## Aufnahmen

[Start](nachweis/Start.png) · [Brett](nachweis/Spiel.png) · [Sieg](nachweis/Sieg.png) · [320 px](nachweis/Start-320.png) · [390 px](nachweis/Spiel-390.png) · [Querformat](nachweis/Spiel-quer.png) · [TURN-Eingabe](nachweis/TURN.png)

## Tests wiederholen

Die Regeltests benötigen Node.js. Die Browserprüfungen benötigen zusätzlich lokal verfügbares Playwright mit Chromium und WebKit. Die Pfade zu abweichenden Browserinstallationen lassen sich über `KV_CHROMIUM` und `KV_WEBKIT` setzen.

```sh
mkdir -p .temp
export TMPDIR="$PWD/.temp"
node build.cjs
node --test tests/rules.cjs
node tests/browser.cjs
node tests/crash.cjs
node tests/dialogs.cjs
node tests/visual.cjs
KV_DIRECT=1 node tests/online.cjs
```

Der zusätzliche Relay-Test benötigt Python 3, macOS mit `lsof` und einen lokalen coturn-Server als ausführbare Datei. Setze `KV_COTURN` auf deren Pfad. Der Test startet eine eigene flüchtige Instanz. Er verwendet keine laufende Installation und ändert keine Systemeinstellungen.

```sh
KV_PAIRS="chromium-chromium chromium-webkit webkit-chromium webkit-webkit" python3 -B tests/relay.py
```

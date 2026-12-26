# Klippenvier · Prüfbericht vom 22. Dezember 2026

> **Aktuelle Fassung vom 26. Dezember 2026** · [Bedienung und Bildvergleich](PROMPT.md) · [Umsetzung und Tests](docs/ARCHITEKTUR.md)
>
> SHA-256 der aktuellen `index.html` ist `f0d8935f05f08edcc0a55572de6283d7ca5ff47b81395c90538c212eed611e74`.
>
> Die Messwerte und Netzwerktests im ursprünglichen Bericht unten gelten für den damaligen Stand. Die verlinkten Spielansichten zeigen die aktuelle Fassung. Der TURN-Dialog stammt aus der früheren Prüfung.

Geprüft wurde die eigenständige `index.html` per `file://` mit Playwright 1.63.0, Chromium 160.0.8195.19 und WebKit 26.6 unter macOS. Die Browser nutzten eigene temporäre Profile.

SHA-256 der Einzeldatei
`f2e9dcdbad7d95f3a9ebe2ed4faf619f156750ecb1980d060c173153707b0603`

## Ausgabe mit privatem Projektlink

Gegenüber dem geprüften Stand `e0d10c0` ändert sich in `index.html` nur die Zeile mit dem Link zu [GodModeAI2025/klippenvier](https://github.com/GodModeAI2025/klippenvier). Die Skripte für Spiel, Speicherung, Zugriff und TURN blieben bytegleich. Die Einzeldatei lässt sich aus `Klippenvier.zip` entpacken und ohne Build starten.

Chromium und WebKit öffneten nach einem Tipp auf das Symbol in der entpackten App einen neuen Tab mit der exakten Ziel-URL. Die Browserprüfung fing die Navigation lokal ab und prüfte die Trennung vom Ursprungstab. Der private Zugriff auf GitHub wurde getrennt über die authentifizierte Schnittstelle geprüft. Die App blieb bei gesperrtem Netzwerk spielbar.

## Bestanden

| Prüfung | Beobachtung |
| --- | --- |
| 10 Regeltests | Beide Diagonalen, waagerechte und senkrechte Siege, Kanten, Lücken, Mehrfachsieg, volle Spalte, Startwechsel, ungültige Verläufe und Sieg vor Remis auf Zug 42. Zusätzlich 1.000 Partien Zug für Zug gegen eine unabhängige Linienprüfung verglichen. |
| Chromium und WebKit | Solo mit Worker, Wechsel aller drei Stufen, direkter Computergewinn und Block, kein alter Botzug nach Neustart. Lokales Duell mit Doppelklick, Spaltentasten, Pfeilen, Enter, voller Spalte, Endstand, Neuladen und Revanche. Sieg und Remis durch tatsächlichen letzten Einwurf aus vorbereiteten Spielständen. |
| Bedienung und Sicherung | Alle vier Taktiken, falscher Versuch, Lösung, neuer Versuch, Fortschritt, Hilfe, Escape, Einstellungen, Stummschalter, Lautstärke und Reset. Speicherung nach Tabende, Ersatzbetrieb bei gesperrtem Speicher, ohne Worker und ohne WebRTC. Aufrufe der Web-Audio-Oszillatoren geprüft. |
| Chromium-Absturz | Den Renderer unmittelbar nach einem Wurf per DevTools-Protokoll beendet. In einem neuen Tab blieb im lokalen Spiel der Wurf erhalten. Im Solo antwortete der Computer anschließend exakt einmal. |
| Bildschirmgrößen | Beide Browser mit 320 × 568, 390 × 844, 512 × 320, 850 × 600, 1024 × 768 und 1440 × 900. Touch-Eingaben emuliert, Hauptaktionen und Dialoge geprüft, Start- und Spielszenen visuell kontrolliert. |
| Offline | In beiden Browsern bei gesperrtem Netzwerk per lokaler Einzeldatei gestartet. Computerantwort, lokaler Einwurf und gelöste Taktikstellung geprüft. |
| WebRTC direkt · Vorprüfung vom 21. Dezember | Zwei getrennte Chromium-Prozesse auf diesem Mac mit echten Datenkanälen. Codes per Bedienoberfläche übertragen, ungültige Codes, Abbruch, Doppelnachricht, alte Runde und ungültige Spalte geprüft. Einen Gastzug testweise vor dem Senden verworfen. Nach Trennung, Neuladen und erneuter Einladung stimmten beide Bretter mit drei bestätigten Zügen überein. Danach Sieg, gesperrter Endstand, beidseitige Revanche und zwei Züge mit gewechseltem Startrecht. Keine Verbindungsdaten im lokalen Spielspeicher. |

Bei der Nachprüfung öffnete Escape den Einstellungsdialog zuverlässig. Kleine Dialoge verwenden kompaktere Abstände, bei langen Inhalten bleibt „Schließen“ beim Scrollen erreichbar.

## Zusätzlicher TURN-Nachtest

Der Direktnachweis stammt aus den Ständen `bfef865` und `e0d10c0`. Für die Ausgabe mit GitHub-Link wurden die Netzwerkspiele ausschließlich über explizites Loopback geprüft. Die nachfolgenden Relay-Tests verwendeten die normalen WebRTC-Einstellungen der Browser ohne die Testoption für direkte lokale Adressen. Beide Geräte wurden jeweils durch getrennte Browserprozesse mit eigenen temporären Profilen dargestellt.

| Einladung | Antwort | Ausgewählter Pfad vor und nach Neuverbindung | Sieg und Revanche |
| --- | --- | --- | --- |
| Chromium | Chromium | jeweils Relay auf beiden Seiten | bestanden |
| Chromium | WebKit | jeweils Relay auf beiden Seiten | bestanden |
| WebKit | Chromium | jeweils Relay auf beiden Seiten | bestanden |
| WebKit | WebKit | jeweils Relay auf beiden Seiten | bestanden |

Das Testprogramm prüfte den tatsächlich ausgewählten lokalen und entfernten ICE-Kandidaten auf beiden Seiten per WebRTC-Statistik oder Transport-API. Der Dienst lief mit coturn 4.19.2 auf diesem Mac über TCP auf 127.0.0.1 mit zuvor geprüften freien Ports. Nach drei bestätigten Zügen wurde die Verbindung getrennt. Beide Tabs wurden neu geladen und mit frischen Codes und neu eingegebenen Zugangsdaten verbunden. Danach folgten Sieg, Zustimmung zur Revanche und zwei Züge in Runde 2.

Die Tests wiesen eine ungültige Adresse und einen falschen Zugang zurück. Die zufälligen Testzugänge tauchten weder in den dekodierten Einladungstexten und Antworten noch in lokalem Speicher, Sitzungsspeicher oder den beobachteten Browser-Konsolenausgaben auf. Die Zugangseingabe wurde nach dem Neuladen leer vorgefunden. Die App hat keinen fremden Server voreingestellt. Der Testserver erhielt die Zugangsdaten über eine temporäre Pipe. Die Tests verifizierten die Loopback-Bindung und beendeten die Instanz nach dem Lauf.

Am 21. Dezember startete vor der ersten Relay-Prüfung beim Abruf der Hilfe unbeabsichtigt ein separater Prozess mit Standardadressen, auch außerhalb von Loopback. Zwischen Protokollstart und letzter Dateiänderung lagen rund 22 Sekunden. Im damaligen Protokollauszug war keine Client-Sitzung erkennbar. Genaue Bindungsdauer, Erreichbarkeit und möglicher Verkehr bleiben unbekannt. Der Prozess wurde beendet und seine temporären Dateien wurden entfernt. Dieser Aufruf gehört nicht zum Testprogramm.

## Grenzen

Im Standardversuch erreichten sich die Chromium-Prozesse mit mDNS-Adressen auf diesem Mac nicht. Für die bestandene Direktpartie lief der isolierte Test mit direkten lokalen Adressen über `KV_DIRECT=1`. Das Spiel selbst ändert keine Browsereinstellungen. WebKit lieferte im Direktversuch hier keine lokale ICE-Adresse und zeigte die vorgesehene Fehlermeldung. Die Kopiertasten wurden betätigt. Bei gesperrter Zwischenablage markiert die App den Code. Die Tests übertrugen die Codes zwischen den sichtbaren Textfeldern.

Keine Prüfung auf zwei physischen Geräten, über getrennte Netze, mit externen Vermittlungsservern, TURN über TLS oder einem UDP-Zugang zum TURN-Server. Die Tonqualität wurde nicht über reale Lautsprecher abgenommen. Die optionale Gezeitenregel und WebMCP sind nicht enthalten.

## Aufnahmen

[Start](nachweis/Start.png) · [Brett](nachweis/Spiel.png) · [Sieg](nachweis/Sieg.png) · [320 px](nachweis/Start-320.png) · [390 px](nachweis/Spiel-390.png) · [Querformat](nachweis/Spiel-quer.png) · [TURN-Eingabe](nachweis/TURN.png)

## Tests wiederholen

Die Regeltests benötigen Node.js. Die Browserprüfungen benötigen zusätzlich lokal verfügbares Playwright mit Chromium und WebKit. Die Pfade zu abweichenden Browserinstallationen lassen sich über `KV_CHROMIUM` und `KV_WEBKIT` setzen.

```sh
mkdir -p .temp
export TMPDIR="$PWD/.temp"
node build.cjs --github
node tests/offline.cjs
node --test tests/rules.cjs
node tests/browser.cjs
node tests/crash.cjs
node tests/visual.cjs
```

Der zusätzliche Relay-Test benötigt Python 3, macOS mit `lsof` und einen lokalen coturn-Server als ausführbare Datei. Setze `KV_COTURN` auf deren Pfad. Der Test startet eine eigene flüchtige Instanz. Er verwendet keine laufende Installation und ändert keine Systemeinstellungen.

```sh
KV_PAIRS="chromium-chromium chromium-webkit webkit-chromium webkit-webkit" python3 -B tests/relay.py
```

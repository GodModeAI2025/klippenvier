# Klippenvier · Prüfbericht vom 21. Dezember 2026

Geprüft wurde die eigenständige `index.html` per `file://` mit Playwright 1.63.0, Chromium 160.0.8195.19 und WebKit 26.6 unter macOS. Die Browser nutzten eigene temporäre Profile.

SHA-256 der Einzeldatei
`632829daa92a88fe80d3dec8dceee893b71f47efa4a2a50b58af0f3ce85d7474`

## Bestanden

| Prüfung | Beobachtung |
| --- | --- |
| 10 Regeltests | Beide Diagonalen, waagerechte und senkrechte Siege, Kanten, Lücken, Mehrfachsieg, volle Spalte, Startwechsel, ungültige Verläufe und Sieg vor Remis auf Zug 42. Zusätzlich 1.000 Partien Zug für Zug gegen eine unabhängige Linienprüfung verglichen. |
| Chromium und WebKit | Solo mit Worker, Wechsel aller drei Stufen, direkter Computergewinn und Block, kein alter Botzug nach Neustart. Lokales Duell mit Doppelklick, Spaltentasten, Pfeilen, Enter, voller Spalte, Endstand, Neuladen und Revanche. Sieg und Remis durch tatsächlichen letzten Einwurf aus vorbereiteten Spielständen. |
| Bedienung und Sicherung | Alle vier Taktiken, falscher Versuch, Lösung, neuer Versuch, Fortschritt, Hilfe, Escape, Einstellungen, Stummschalter, Lautstärke und Reset. Speicherung nach Tabende, Ersatzbetrieb bei gesperrtem Speicher, ohne Worker und ohne WebRTC. Aufrufe der Web-Audio-Oszillatoren geprüft. |
| Chromium-Absturz | Den Renderer unmittelbar nach einem Wurf per DevTools-Protokoll beendet. In einem neuen Tab blieb im lokalen Spiel der Wurf erhalten. Im Solo antwortete der Computer anschließend exakt einmal. |
| Bildschirmgrößen | Beide Browser mit 320 × 568, 390 × 844, 512 × 320, 850 × 600, 1024 × 768 und 1440 × 900. Touch-Eingaben emuliert, Hauptaktionen und Dialoge geprüft, Start- und Spielszenen visuell kontrolliert. |
| WebRTC | Zwei getrennte Chromium-Prozesse auf diesem Mac mit echten Datenkanälen. Codes per Bedienoberfläche übertragen, ungültige Codes, Abbruch, Doppelnachricht, alte Runde und ungültige Spalte geprüft. Einen Gastzug testweise vor dem Senden verworfen. Nach Trennung, Neuladen und erneuter Einladung stimmten beide Bretter mit drei bestätigten Zügen überein. Danach Sieg, gesperrter Endstand, beidseitige Revanche und zwei Züge mit gewechseltem Startrecht. Keine Verbindungsdaten im lokalen Spielspeicher. |

Bei der Nachprüfung öffnete Escape den Einstellungsdialog zuverlässig. Kleine Dialoge verwenden kompaktere Abstände, bei langen Inhalten bleibt „Schließen“ beim Scrollen erreichbar.

## Grenzen

Im Standardversuch erreichten sich die Chromium-Prozesse mit mDNS-Adressen auf diesem Mac nicht. Für die bestandene WebRTC-Partie lief ausschließlich der isolierte Test mit direkten lokalen Adressen über `KV_DIRECT=1`. Das Spiel selbst ändert keine Browsereinstellungen. WebKit lieferte hier keine lokale ICE-Adresse und zeigte die vorgesehene Fehlermeldung. Die Kopiertasten wurden betätigt. Bei gesperrter Zwischenablage markiert die App den Code. Die Tests übertrugen die Codes zwischen den sichtbaren Textfeldern.

Keine Prüfung auf zwei physischen Geräten, über getrennte Netze oder mit externen Vermittlungsservern. Die Tonqualität wurde nicht über reale Lautsprecher abgenommen. Die optionale Gezeitenregel und WebMCP sind nicht enthalten. Die lokale Ausgabe zeigt Projektinformationen. Die private Repository-Anlage war bei der Übergabe durch ein sekundäres GitHub-Limit gesperrt.

## Aufnahmen

[Start](nachweis/Start.png) · [Brett](nachweis/Spiel.png) · [Sieg](nachweis/Sieg.png) · [320 px](nachweis/Start-320.png) · [390 px](nachweis/Spiel-390.png) · [Querformat](nachweis/Spiel-quer.png)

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

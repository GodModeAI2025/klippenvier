# Architektur von Klippenvier

## Grafik und Steuerung · 26. Dezember 2026

Am linken Rand bleibt die erste Spalte erreichbar. Nach einem Dialog kann der Browser unter dem ruhenden Zeiger eine Spalte neu erkennen. Erst wenn sich der Zeiger bewegt, ändert sich die Vorschau. Die Wahl per Pfeiltaste bleibt so bis zum Einwurf erhalten. Im Menü liegen Solo, Duell und Einstellungen innerhalb des sichtbaren Bereichs. Safari grenzt die Breite direkt auf den sicheren Bereich ein. Bei der Prüfung im iPhone-Simulator blieben dadurch 734 von 852 CSS-Pixeln für die Seite. Die Größenregeln gehen von dieser nutzbaren Breite aus.

Canvas zeichnet Küste und Brett. Die Spaltentasten bleiben separate HTML-Elemente. Eine laufende Vorschau kann den Spielstand nicht verändern. Das Einwerfen läuft auch bei Tastaturbedienung durch dieselbe Regelprüfung.

Die Spalte darf sich beim Ziehen ändern. Es gilt der Ort beim Loslassen. Die beiden fertig gezeichneten Siegel werden in der Fallbewegung wiederverwendet.

Die Umsetzung liegt in [`src/app.js`](../src/app.js), [`src/board.js`](../src/board.js), [`src/coast.js`](../src/coast.js).

Die [Vergleichsbilder und die Prüfschritte](../PROMPT.md#bildvergleich) gehören zur Dokumentation. Das Spiel lädt das GIF nie. Die Tests öffneten die HTML-Datei lokal und über HTTP in Chromium, Firefox und WebKit. Die schmale Ansicht ist eine Simulation.

Die Hinweise aus [Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) und [GameDev Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) wurden für die Reihenfolge der Prüfung genutzt. Erst eine Spielaktion ausführen, dann Eingabe und Rückmeldung getrennt beurteilen. Die vorhandenen Browserprüfungen übernehmen die Wiederholung. Dafür braucht die Spielseite keinen zusätzlichen Dienst.

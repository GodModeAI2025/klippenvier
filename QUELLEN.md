# Quellen und Nutzungsrechte

Alle Spieltexte, Aufgaben, visuellen Elemente und Klänge wurden für Klippenvier neu ausgearbeitet. Grundlage ist die allgemeine Mechanik eines abwechselnden Einwurfs in sieben Spalten mit sechs Höhen und dem Ziel, vier eigene Zeichen zu verbinden.

| Bestandteil | Herkunft |
| --- | --- |
| Küste, Leuchttürme, Wimpel, Wolken, Boot, Wasser, Felsen und Licht | Eigene prozedurale Canvas-Zeichnung in `src/coast.js` |
| Felsbrett, Holzstruktur, Münzrelief, Sonne und Wellen | Eigene Canvas-Zeichnung und Fallanimation in `src/board.js` |
| Spielsymbol und Bedienelemente | Eigene SVG-Pfade in `src/icon.svg` und `src/app.js`, einschließlich des Symbols für Git-Zweige |
| Klänge | Eigene Web-Audio-Synthese in `src/app.js` mit Sinus- und Dreieckschwingungen |
| Spiellogik, Aufgaben und Suche | Eigene Umsetzung in `src/rules.js` und `src/app.js` |
| Direktverbindung und optionales TURN-Relay | Eigene Anwendung der WebRTC-Schnittstelle in `src/peer.js` und `src/app.js` |
| Screenshots | Lokale Browseraufnahmen dieser App |

Die Oberfläche verwendet installierte Systemschriften. Es werden keine Schriften, Musiksamples, geschützten Figuren, externen Grafiken oder Laufzeitbibliotheken mitgeliefert. Node.js, Playwright, Python und coturn dienen ausschließlich der Entwicklung und den Tests und sind nicht Bestandteil der Auslieferung. Für die Relay-Prüfung wurde eine lokal vorhandene Kopie von coturn 4.19.2 verwendet. Das Paket enthält nur die selbst geschriebenen Testprogramme.

Das Projekt ist für den privaten Gebrauch durch den Auftraggeber bestimmt. Alle Rechte an der eigenen Ausarbeitung bleiben vorbehalten. Es wird keine öffentliche Lizenz zur Weitergabe erteilt.

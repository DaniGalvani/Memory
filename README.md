# Memory

Ein Memory-Spiel für zwei Personen am selben Gerät. Blau und Orange suchen im Browser nach Kartenpaaren. Wer die meisten Paare findet, gewinnt.

| Code vibes | Gaming | DA Project | Foods |
| :---: | :---: | :---: | :---: |
| ![Türkise Karte mit Git-Logo](assets/img/Theme%20Visual.png) | ![Pinke Karte mit bunten Würfeln](assets/img/gaming.png) | ![Blaue Karte mit einer Welle](assets/img/DA%20projects.png) | ![Orange Karte mit einem Wrap](assets/img/foods.png) |

## Lokal starten

Du brauchst Git, Node.js (20.x ab 20.19.0 oder ab 22.12.0) und npm.

```bash
git clone https://github.com/DaniGalvani/Memory.git
cd Memory
npm ci
npm run dev
```

Vite öffnet das Spiel im Browser. Falls sich kein Tab öffnet, rufe die im Terminal angezeigte Adresse auf.

## So spielt ihr

1. Klickt auf **Play** und wählt ein Theme, die Startfarbe und die Spielfeldgröße. Zur Auswahl stehen **16, 24 oder 36 Karten** (8, 12 oder 18 Paare).
2. Sobald ihr alle drei Einstellungen gewählt habt, wird **Start** aktiv. Mit einem Klick darauf beginnt die Partie.
3. Wer am Zug ist, deckt zwei Karten auf.
   - **Gleiche Motive** bleiben offen. Wer das Paar gefunden hat, bekommt einen Punkt und bleibt am Zug.
   - **Unterschiedliche Motive** werden nach einer Sekunde wieder verdeckt. Dann ist die andere Farbe dran.
4. Nach dem letzten Paar zeigt das Spiel den Endstand und anschließend die Gewinnerfarbe oder ein Unentschieden an.

Über **Exit game** könnt ihr die Partie vorzeitig beenden. Wenn ihr das bestätigt, kehrt ihr zu den Einstellungen zurück. Theme, Startfarbe und Spielfeldgröße bleiben ausgewählt. Mit **Back to game** spielt ihr die laufende Partie weiter.

## Entwicklung

Das Spiel besteht aus drei HTML-Seiten mit TypeScript und SCSS. Vite startet den Entwicklungsserver und erstellt den Produktionsbuild.

| Datei oder Ordner | Aufgabe |
| --- | --- |
| [index.html](index.html) | Startseite mit dem Link zu den Einstellungen |
| [src/settings.ts](src/settings.ts) | Auswahl prüfen und Vorschau aktualisieren |
| [src/playboard.ts](src/playboard.ts) | Karten mischen, Paare prüfen, Punkte zählen und das Ergebnis anzeigen |
| [src/templates/](src/templates/) | Karten-HTML, Spielanzeigen und Vorschau der Einstellungen |
| [src/styles/](src/styles/) | Responsive Layouts, Animationen und Styles für die vier Themes |
| [assets/img/cards/](assets/img/cards/) | Kartenmotive nach Theme |

Die Einstellungen werden als URL-Parameter an das Spielfeld übergeben. Mit `/playboard.html?theme=theme4&player=orange&cards=24` startet ihr direkt eine Runde mit dem Foods-Theme, Orange am Zug und 24 Karten. Bei jedem Aufruf werden die Karten neu gemischt.

### Produktionsbuild prüfen

```bash
npm run build
npm run preview
```

`npm run build` prüft die TypeScript-Typen und erstellt die drei Seiten samt Assets in `dist/`. Mit `npm run preview` könnt ihr diesen Build lokal im Browser testen.

# Pokédex – Baker Alaa Elddein

Dieser Pokédex passt sich an die Bildschirmbreite an. Die Oberfläche und die Pokémon-Namen sind auf Englisch.

## Start

Öffne [index.html](index.html) direkt im Browser oder starte die Datei mit **Live Server** in VS Code. Eine Installation ist nicht nötig.

Beim ersten Start ruft die App die ersten 20 Pokémon direkt von der PokéAPI ab. Sobald alle 20 Datensätze vorliegen, zeigt sie die Karten an. Für den ersten Start und für neue Daten brauchst du eine Internetverbindung.

## Bedienung

- Gib mindestens drei Buchstaben ein und drücke die Eingabetaste oder klicke auf die Lupe. Die Suche berücksichtigt auch noch nicht geladene Arten.
- Mit **Load more** lädst du bis zu 20 weitere Karten. Das **×** im Suchfeld stellt die bisher geladene Liste wieder her.
- Öffne eine Karte, um **Base stats**, **About** und **Evolution** anzusehen. Die Pfeile wechseln innerhalb der angezeigten Liste.
- Schließe die Detailansicht mit **Esc**, dem **×** oder einem Klick neben die Karte.

## So liest du den Code

Starte mit der Frage, wie **Bulbasaur** auf die erste Karte kommt. Eine Funktion fasst die Schritte für eine bestimmte Aufgabe zusammen. In VS Code kannst du mit gedrückter Befehlstaste auf einen Funktionsnamen klicken, um zu seiner Definition zu springen.

1. In [index.html](index.html) steht die leere Liste `<ul class="pokemon-list">`. HTML legt fest, wo die Karten erscheinen.
2. Am Ende von [main.js](scripts/main.js) startet `loadPage(catalogue, false)` den ersten Ladevorgang. In `loadNextCards` wird für jede Nummer `getPokemon` aufgerufen. Bulbasaur hat die Nummer 1.
3. [api.js](scripts/api.js) fragt über [cache.js](scripts/cache.js) nach `pokemon/1/`. Fehlt eine gültige Kopie im Browser, holt die App den Eintrag von der PokéAPI. `readPokemon` wählt daraus etwa Name, Typen und Bildadresse aus.
4. Zurück in `showList` baut `cardTemplate` aus [templates.js](scripts/templates.js) für jedes Pokémon eine Karte. [types.js](scripts/types.js) liefert die Symbole für Bulbasaurs Typen Grass und Poison.
5. [cards.css](styles/cards.css) färbt die Bildfläche grün, weil Grass der erste Typ ist. [main.css](styles/main.css) gestaltet die Seite rund um die Karten.
6. Ein Klick auf Bulbasaur ruft `selectCard` auf. `openDetails` in [dialog.js](scripts/dialog.js) öffnet das Fenster, dessen Aussehen [dialog.css](styles/dialog.css) bestimmt.

### Wie aus zwei Pokémon zwei Karten werden

```js
const cards = newPokemon.map(cardTemplate).join("");
```

Stell dir vor, `newPokemon` enthält nur Bulbasaur und Ivysaur. `map` ruft für beide jeweils einmal `cardTemplate` auf. `join("")` setzt die beiden HTML-Texte ohne Trennzeichen zusammen. Das Ergebnis heißt `cards`. Die nächste Zeile in `showList` fügt es in die Liste ein.

### Häufige Begriffe in den Skripten

| Schreibweise | Was sie hier bedeutet |
| --- | --- |
| `const` und `let` | `const pageSize = 20` legt die Seitengröße fest. Bei `let activeList` kann die App später von der Gesamtliste zu Suchtreffern wechseln. |
| `if` und `return` | `if` prüft eine Bedingung. `return` beendet die Funktion und kann ein Ergebnis zurückgeben. |
| `async` und `await` | In einer `async`-Funktion wartet `await` auf ein Ergebnis, etwa die Pokémon-Daten. Der Browser kann dabei den Ladebildschirm anzeigen. |
| `try`, `catch` und `finally` | `loadPage` versucht, die Daten zu laden. Bei einem Fehler zeigt es eine Meldung an. Zum Schluss verschwindet die Ladeanzeige in beiden Fällen. |

## Extras

Die Pfeiltasten wechseln zwischen Pokémon. Die Suche erkennt auch Schreibweisen wie `Flabébé` und `Nidoran♀`. Verzweigte Entwicklungen wie bei Eevee erscheinen nach Entwicklungsstufen gruppiert.

Die App lädt das vollständige Namensverzeichnis bei der ersten Suche und Entwicklungsketten beim Öffnen von **Evolution**.

## Zwischenspeicher

Die App speichert Kartendaten, Listen und Entwicklungsketten in `localStorage`. Jeder Eintrag gilt ab dem erfolgreichen Abruf für **24 Stunden**. Beim Neuladen bleiben die Daten erhalten. Lesen verlängert die Frist nicht. Abgelaufene oder beschädigte Einträge lädt die App beim nächsten Zugriff erneut.

Unter `pokedex:v1:pokemon/1/` findest du zum Beispiel die Daten von Bulbasaur. `expiresAt` gibt den Ablaufzeitpunkt in Millisekunden seit dem 1. Januar 1970 (UTC) an. Die App speichert nur die Bildadressen. Die Bilder selbst verwaltet der Browser.

Für wiederholte Tests empfiehlt sich dieselbe Live-Server-Adresse. Der Speicher gehört zur jeweiligen Website im verwendeten Browserprofil. Ist er gesperrt oder voll, nutzt die App den Arbeitsspeicher für den laufenden Seitenbesuch. Bei **Try again** ruft sie nur fehlende Daten erneut ab.

## Quellen

- [PokéAPI v2](https://pokeapi.co/v2/) liefert die Artenliste, Pokémon-Daten und Entwicklungsketten. [api.js](scripts/api.js) ruft die Daten ab und [cache.js](scripts/cache.js) verwaltet den Zwischenspeicher.
- Die Bilder stammen aus dem [PokéAPI-Sprites-Repository](https://github.com/PokeAPI/sprites). Das Projekt verwendet vorwiegend die HOME-Bilder.
- Die Schrift [Nunito](https://github.com/googlefonts/nunito) ist lokal eingebunden. Die [SIL Open Font License](assets/fonts/OFL.txt) liegt bei.
- Das Footer-Logo stammt aus den Kursmaterialien der Developer Akademie.

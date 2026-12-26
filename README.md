# Pokédex – Baker Alaa Elddein

> **Übungszweig zur Fehlersuche.** Diese Version enthält neun absichtliche Fehler. Auf `lernen/pokedex` liegt die gleiche Codefassung mit den Lösungen. `main` enthält den Stand vor der Übung.

Öffne [index.html](index.html) direkt im Browser oder mit Live Server in VS Code. Für den ersten Aufruf brauchst du Internet. Die Pokémon-Namen und die Bedienung sind auf Englisch.

## So soll die Seite funktionieren

- Am Anfang erscheinen 20 Pokémon. **Load more** lädt die nächsten 20.
- Gib mindestens drei Buchstaben ein und drücke Enter oder klicke auf die Lupe. Auch ein Teil des Namens wie `saur` reicht. Über **×** kommst du zurück zur bisherigen Liste.
- Klicke auf eine Karte. **Base stats** zeigt die Werte, **About** die Größe, das Gewicht und die Fähigkeiten. Bei **Evolution** siehst du die Entwicklungsstufen.
- Mit den Pfeilen im Fenster oder auf der Tastatur blätterst du durch die angezeigten Pokémon. Esc, **×** oder ein Klick neben das Fenster schließen es.

## Wie kommt Bulbasaur auf die Seite?

1. In [index.html](index.html) steht eine leere Liste mit der ID `cards`. Am Ende von [main.js](scripts/main.js) ruft der Browser `init()` auf. Dort beginnt das Laden.
2. `loadNextCards` holt zuerst die Namensliste. Bulbasaur hat die Nummer 1. Für seine Karte brauchen wir also `getPokemon(1)` aus [api.js](scripts/api.js).
3. [cache.js](scripts/cache.js) schaut nach, ob der Browser die Daten schon gespeichert hat. Wenn sie fehlen, fragt `getPokemon` die PokéAPI nach `pokemon/1/`.
4. Sobald alle 20 Antworten da sind, geht `renderPokemonCards` in [main.js](scripts/main.js) die Liste durch. `getPokemonTemplate` aus [templates.js](scripts/templates.js) liefert das HTML für eine einzelne Karte.
5. Bulbasaurs erster Typ ist Grass. Deshalb bekommt die Bildfläche in [cards.css](styles/cards.css) einen grünen Hintergrund. Die Zeichnungen für Grass und Poison stehen in [types.js](scripts/types.js).
6. Ein Klick auf die Karte ruft `selectCard` auf. [dialog.js](scripts/dialog.js) füllt das Detailfenster. Das Aussehen des Fensters steht in [dialog.css](styles/dialog.css), das der ganzen Seite in [main.css](styles/main.css).

### Warum fängt die Schleife bei `start` an?

```js
let cardsHTML = "";
for (let i = start; i < pokemonList.length; i++) {
  cardsHTML += getPokemonTemplate(pokemonList[i], i);
}
contentRef.insertAdjacentHTML("beforeend", cardsHTML);
```

Die erste Position in einer Liste ist 0. Beim ersten Laden läuft `i` von 0 bis 19. Nach einem Klick auf **Load more** stehen 40 Pokémon in der Liste. Die Schleife beginnt jetzt bei 20 und hängt nur die neuen Karten an.

`contentRef` verweist auf die Liste in der HTML-Datei. `insertAdjacentHTML("beforeend", cardsHTML)` hängt die fertigen Karten ans Ende dieser Liste an.

`indexPokemon` ist die Position in der Liste. Wenn du nach Pikachu suchst, steht es an Position 0 der Trefferliste und hat weiterhin die Nummer 25.

## Was wird gespeichert?

Der Browser speichert Listen, Kartendaten und Entwicklungsketten für 24 Stunden im `localStorage`. Bulbasaurs Eintrag heißt `pokedex:v1:pokemon/1/`. Das Feld `expiresAt` gibt an, wann der Eintrag abläuft. Ein erneuter Aufruf verlängert die Frist nicht.

Ist der Speicher gesperrt oder voll, bleiben die Daten nur für den aktuellen Seitenbesuch erhalten. Die Bilder verwaltet der Browser separat. Die vollständige Namensliste lädt die App erst bei einer Suche, die Entwicklungskette erst beim Öffnen von **Evolution**.

## Quellen

- Daten von der [PokéAPI](https://pokeapi.co/) und Bilder aus dem [PokéAPI-Sprites-Repository](https://github.com/PokeAPI/sprites)
- Schrift [Nunito](https://github.com/googlefonts/nunito) unter der [SIL Open Font License](assets/fonts/OFL.txt)
- Logo im Footer aus den Kursmaterialien der Developer Akademie

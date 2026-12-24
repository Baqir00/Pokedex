# Pokedex Baker Alaa Elddein

Ein responsiver Pokédex mit HTML, CSS und JavaScript. Die Oberfläche und die Pokémon-Namen sind auf Englisch.

## Start

Öffne [index.html](index.html) direkt im Browser oder starte die Datei mit **Live Server** in VS Code. Eine Installation ist nicht nötig.

Die ersten 20 Pokémon sind mit Bildern und Basiswerten lokal verfügbar. Für die vollständige Suche, weitere Karten und Entwicklungsketten braucht die App eine Internetverbindung.

## Bedienung

- Gib mindestens drei Buchstaben ein und drücke die Eingabetaste oder klicke auf die Lupe. Die Suche berücksichtigt auch noch nicht geladene Arten.
- Mit **Load more** lädst du bis zu 20 weitere Karten. Das **×** im Suchfeld stellt die bisher geladene Liste wieder her.
- Öffne eine Karte, um **Base stats**, **About** und **Evolution** anzusehen. Die Pfeile wechseln innerhalb der angezeigten Liste.
- Schließe die Detailansicht mit **Esc**, dem **×** oder einem Klick neben die Karte.

## Extras

Die Pfeiltasten wechseln zwischen Pokémon. Die Suche erkennt auch Schreibweisen wie `Flabébé` und `Nidoran♀`. Verzweigte Entwicklungen wie bei Eevee erscheinen nach Entwicklungsstufen gruppiert.

Die App lädt Entwicklungsketten erst beim Öffnen von **Evolution**. Sie speichert laufende und abgeschlossene Anfragen für die Dauer des Seitenbesuchs. Nach einem Verbindungsfehler lässt sich die Anfrage über **Try again** wiederholen.

## Quellen

- [PokéAPI v2](https://pokeapi.co/v2/) liefert die Artenliste, Pokémon-Daten und Entwicklungsketten. [initialPokemon.js](scripts/initialPokemon.js) enthält die für die erste Seite benötigten Felder der Einträge 1 bis 20.
- Die Bilder stammen aus dem [PokéAPI-Sprites-Repository](https://github.com/PokeAPI/sprites). Das Projekt verwendet vorwiegend die HOME-Bilder.
- Die Schrift [Nunito](https://github.com/googlefonts/nunito) ist lokal eingebunden. Die [SIL Open Font License](assets/fonts/OFL.txt) liegt bei.
- Das Footer-Logo stammt aus den Kursmaterialien der Developer Akademie.

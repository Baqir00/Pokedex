// Diese Vorlagen erzeugen HTML für die Liste und das Detailfenster. ${...} setzt die jeweiligen Werte ein.
const statNames = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];

// Bei diesen Namen fehlen in der API zum Beispiel Punkte, Akzente oder Sonderzeichen.
const specialNames = {
  "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.", "mr-rime": "Mr. Rime", "type-null": "Type: Null",
  farfetchd: "Farfetch’d", sirfetchd: "Sirfetch’d", flabebe: "Flabébé",
  "ho-oh": "Ho-Oh", "porygon-z": "Porygon-Z", "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o", "kommo-o": "Kommo-o", "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao", "ting-lu": "Ting-Lu", "chi-yu": "Chi-Yu",
};

// Aus „solar-power“ wird der lesbare Name „Solar Power“.
function titleCase(text) {
  return text.replaceAll("-", " ").replace(/\b[a-z]/g, letter => letter.toUpperCase());
}

function pokemonName(name) {
  return specialNames[name] || titleCase(name);
}

// Zeichen wie < und > in Namen oder Bildadressen sollen im HTML als Text behandelt werden.
function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// Je mehr Platz Nummer und Name brauchen, desto kleiner wählt cards.css die Schrift.
function headingSize(name, id) {
  const length = name.length + String(id).length;
  if (length > 14) return "long";
  if (length > 12 || id >= 1000) return "narrow";
  if (length > 10 || id >= 100) return "compact";
  return "";
}

// Jede Karte ist ein Listeneintrag mit einer Schaltfläche. data-number verrät beim Klick die Pokémon-Nummer.
function cardTemplate(pokemon) {
  const { id, name, types, image } = pokemon;
  const label = escapeHtml(pokemonName(name));
  return `<li>
    <button type="button" class="pokemon-card" data-id="card" data-type="${types[0]}" data-number="${id}"
      aria-label="View #${id} ${label}, ${types.join(" and ")} type" aria-haspopup="dialog">
      <span class="card-heading ${headingSize(label, id)}">
        <span class="card-number">#${id}</span><span class="card-name">${label}</span>
      </span>
      ${cardImage(id, image, label)}
      <span class="card-types">${types.map(typeIcon).join("")}</span>
    </button>
  </li>`;
}

// Mit loading="lazy" kann der Browser Bilder erst laden, wenn sie in die Nähe des sichtbaren Bereichs kommen.
function cardImage(id, image, label) {
  return `<span class="card-art">
    <img data-id="card-image" data-number="${id}" src="${escapeHtml(image)}" loading="lazy"
      width="512" height="512" alt="${label}">
  </span>`;
}

function resultsTemplate(count) {
  let message = '<p data-id="not-found">No match found.</p>';
  if (count === 1) message = "1 match";
  if (count > 1) message = `${count} matches`;
  return `${message} <button type="button" aria-label="Show all Pokémon">Show all Pokémon</button>`;
}

function errorTemplate() {
  return `<p>Couldn’t load Pokémon. Check your connection.
    <button type="button" aria-label="Try again">Try again</button>
  </p>`;
}

function dialogType(type) {
  return `<span>${typeIcon(type)} ${titleCase(type)}</span>`;
}

// Der längste Balken entspricht 255 Punkten. Aus 51 Punkten werden zum Beispiel 20 Prozent.
function statTemplate(value, index) {
  const percent = Math.min((value / 255) * 100, 100);
  return `<div class="stat">
    <dt>${statNames[index]}</dt>
    <dd>${value}</dd>
    <dd class="track" aria-hidden="true"><span style="width: ${percent}%"></span></dd>
  </div>`;
}

function statsTemplate(pokemon) {
  return `<dl class="stats">${pokemon.stats.map(statTemplate).join("")}</dl>`;
}

// Die API liefert Dezimeter und Hektogramm. Bei Bulbasaur entsprechen 7 und 69 also 0,7 m und 6,9 kg.
function aboutTemplate(pokemon) {
  const abilities = pokemon.abilities.map(titleCase).join(", ");
  return `<dl class="about">
    <div><dt>Height</dt><dd>${pokemon.height / 10} m</dd></div>
    <div><dt>Weight</dt><dd>${pokemon.weight / 10} kg</dd></div>
    <div><dt>Abilities</dt><dd>${escapeHtml(abilities)}</dd></div>
    <div><dt>Base experience</dt><dd>${pokemon.experience ?? "Unknown"}</dd></div>
  </dl>`;
}

// Jede Entwicklungsstufe fasst die Bilder und Namen aller Pokémon zusammen, die zu ihr gehören.
function evolutionMember(species) {
  const id = species.id;
  const image = `${spriteBase}other/home/${id}.png`;
  return `<span class="member">
    <img data-number="${id}" src="${image}" width="80" height="80" alt="">
    ${escapeHtml(pokemonName(species.name))}
  </span>`;
}

function evolutionStage(species) {
  return `<li>${species.map(evolutionMember).join("")}</li>`;
}

function evolutionTemplate(stages) {
  if (stages.length === 1) return "<p>This Pokémon does not evolve.</p>";
  const hasBranches = stages.some(stage => stage.length > 1);
  const layout = hasBranches ? "branching" : "";
  return `<ol class="evolution ${layout}">${stages.map(evolutionStage).join("")}</ol>`;
}

const statNames = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];

// Die API schreibt zum Beispiel „mr-mime“. Auf der Karte soll „Mr. Mime“ stehen.
const specialNames = {
  "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.", "mr-rime": "Mr. Rime", "type-null": "Type: Null",
  farfetchd: "Farfetch’d", sirfetchd: "Sirfetch’d", flabebe: "Flabébé",
  "ho-oh": "Ho-Oh", "porygon-z": "Porygon-Z", "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o", "kommo-o": "Kommo-o", "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao", "ting-lu": "Ting-Lu", "chi-yu": "Chi-Yu",
};

function titleCase(text) {
  const words = text.split("-");
  const result = [];
  for (const word of words) {
    result.push(word.charAt(0).toUpperCase() + word.slice(1));
  }
  return result.join(" ");
}

function pokemonName(name) {
  if (Object.hasOwn(specialNames, name)) return specialNames[name];
  return titleCase(name);
}

// Namen und Bildadressen kommen von außen. Sonderzeichen darin dürfen das HTML nicht verändern.
function escapeHtml(text) {
  return text.replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function getPokemonTemplate(pokemon, indexPokemon) {
  const name = escapeHtml(pokemonName(pokemon.name));
  const types = pokemon.types.join(" and ");
  return `<li>
    <button class="pokemon-card" data-id="card" data-index="${indexPokemon}" data-number="${pokemon.id}"
      data-type="${pokemon.types[0]}" aria-haspopup="dialog"
      aria-label="View #${pokemon.id} ${name}, ${types} type">
      ${getCardHeadingTemplate(pokemon.id, name)}
      ${getCardImageTemplate(pokemon, name)}
      <span class="card-types">${getTypesTemplate(pokemon.types)}</span>
    </button>
  </li>`;
}

function getCardHeadingTemplate(id, name) {
  const size = headingSize(name, id);
  return `<span class="card-heading ${size}">
    <span class="card-number">#${id}</span>
    <span class="card-name">${name}</span>
  </span>`;
}

// Bei langen Namen oder einer vierstelligen Nummer bleibt weniger Platz in der Kopfzeile.
function headingSize(name, id) {
  const length = name.length + String(id).length;
  if (length > 14) return "long";
  if (length > 12 || id >= 1000) return "narrow";
  if (length > 10 || id >= 100) return "compact";
  return "";
}

function getCardImageTemplate(pokemon, name) {
  return `<span class="card-art">
    <img data-id="card-image" data-number="${pokemon.id}" src="${escapeHtml(pokemon.image)}"
      loading="lazy" width="512" height="512" alt="${name}">
  </span>`;
}

function getSearchResultsTemplate(count) {
  let message = '<p data-id="not-found">No match found.</p>';
  if (count === 1) message = "1 match";
  if (count > 1) message = count + " matches";
  return `${message} <button aria-label="Show all Pokémon">Show all Pokémon</button>`;
}

function getErrorTemplate() {
  return `<p>Couldn’t load Pokémon. Check your connection.
    <button aria-label="Try again">Try again</button>
  </p>`;
}

function getStatsTemplate(pokemon) {
  let statsHTML = "";
  for (let i = 0; i < statNames.length; i++) {
    statsHTML += getStatRowTemplate(statNames[i], pokemon.stats[i]);
  }
  return `<dl class="stats">${statsHTML}</dl>`;
}

// 255 Punkte füllen den ganzen Balken.
function getStatRowTemplate(name, value) {
  const percent = Math.min(value / 255 * 100, 100);
  return `<div class="stat">
    <dt>${name}</dt>
    <dd>${value}</dd>
    <dd class="track" aria-hidden="true"><span style="width: ${percent}%"></span></dd>
  </div>`;
}

// Die API liefert Dezimeter und Hektogramm. Wir zeigen Meter und Kilogramm an.
function getAboutTemplate(pokemon) {
  const height = pokemon.height / 10;
  const weight = pokemon.weight / 10;
  const abilities = pokemon.abilities.map(titleCase).join(", ");
  const experience = pokemon.experience ?? "Unknown";
  return `<dl class="about">
    <div><dt>Height</dt><dd>${height} m</dd></div>
    <div><dt>Weight</dt><dd>${weight} kg</dd></div>
    <div><dt>Abilities</dt><dd>${escapeHtml(abilities)}</dd></div>
    <div><dt>Base experience</dt><dd>${experience}</dd></div>
  </dl>`;
}

// Bei mehreren Möglichkeiten pro Stufe ordnet dialog.css die Stufen untereinander an.
function getEvolutionTemplate(stages) {
  if (stages.length === 1) return "<p>This Pokémon does not evolve.</p>";
  let layout = "";
  let evolutionHTML = "";
  for (const stage of stages) {
    if (stage.length > 1) layout = "branching";
    evolutionHTML += getEvolutionStageTemplate(stage);
  }
  return `<ol class="evolution ${layout}">${evolutionHTML}</ol>`;
}

function getEvolutionStageTemplate(stage) {
  const members = stage.map(getEvolutionMemberTemplate);
  return `<li>${members.join()}</li>`;
}

function getEvolutionMemberTemplate(pokemon) {
  const image = spriteBase + "other/home/" + pokemon.id + ".png";
  return `<span class="member">
    <img data-number="${pokemon.id}" src="${image}" width="80" height="80" alt="">
    ${escapeHtml(pokemonName(pokemon.name))}
  </span>`;
}

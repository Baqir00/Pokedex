const statNames = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];
const specialNames = {
  "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.", "mr-rime": "Mr. Rime", "type-null": "Type: Null",
  farfetchd: "Farfetch’d", sirfetchd: "Sirfetch’d", flabebe: "Flabébé",
  "ho-oh": "Ho-Oh", "porygon-z": "Porygon-Z", "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o", "kommo-o": "Kommo-o", "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao", "ting-lu": "Ting-Lu", "chi-yu": "Chi-Yu",
};

function titleCase(text) {
  return text.replaceAll("-", " ").replace(/\b[a-z]/g, letter => letter.toUpperCase());
}

function pokemonName(name) {
  return specialNames[name] || titleCase(name);
}

function escapeHtml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function headingSize(name, id) {
  const length = name.length + String(id).length;
  if (length > 14) return "long";
  if (length > 12 || id >= 1000) return "narrow";
  if (length > 10 || id >= 100) return "compact";
  return "";
}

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

function cardImage(id, image, label) {
  return `<span class="card-art">
    <img data-id="card-image" data-number="${id}" src="${escapeHtml(image)}" loading="lazy"
      width="512" height="512" alt="${label}">
  </span>`;
}

function resultsTemplate(count) {
  const message = count ? `${count} ${count === 1 ? "match" : "matches"}` : '<p data-id="not-found">No match found.</p>';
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

function statTemplate(value, index) {
  const percent = Math.min(value / 255 * 100, 100);
  return `<div class="stat">
    <dt>${statNames[index]}</dt>
    <dd>${value}</dd>
    <dd class="track" aria-hidden="true"><span style="width: ${percent}%"></span></dd>
  </div>`;
}

function statsTemplate(pokemon) {
  return `<dl class="stats">${pokemon.stats.map(statTemplate).join("")}</dl>`;
}

function aboutTemplate(pokemon) {
  const abilities = pokemon.abilities.map(titleCase).join(", ");
  return `<dl class="about">
    <div><dt>Height</dt><dd>${pokemon.height / 10} m</dd></div>
    <div><dt>Weight</dt><dd>${pokemon.weight / 10} kg</dd></div>
    <div><dt>Abilities</dt><dd>${escapeHtml(abilities)}</dd></div>
    <div><dt>Base experience</dt><dd>${pokemon.experience ?? "Unknown"}</dd></div>
  </dl>`;
}

function evolutionMember(species) {
  const id = resourceId(species.url);
  const image = initialPokemon.find(pokemon => pokemon.id === id)?.image || `${spriteBase}other/home/${id}.png`;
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
  const layout = stages.some(stage => stage.length > 1) ? "branching" : "";
  return `<ol class="evolution ${layout}">${stages.map(evolutionStage).join("")}</ol>`;
}

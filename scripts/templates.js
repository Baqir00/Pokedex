function getPokemonTemplate(card) {
  return `<li>
    <button class="pokemon-card" data-id="card" data-index="${card.index}" data-number="${card.id}"
      data-type="${card.type}" aria-haspopup="dialog" aria-label="${card.label}">
      ${card.heading}
      ${card.image}
      <span class="card-types">${card.icons}</span>
    </button>
  </li>`;
}

function getCardHeadingTemplate(id, name) {
  return `<span class="card-heading">
    <span class="card-number">#${id}</span>
    <span class="card-name">${name}</span>
  </span>`;
}

function getCardImageTemplate(id, image, name) {
  return `<span class="card-art">
    <img data-id="card-image" data-number="${id}" src="${image}"
      loading="lazy" width="512" height="512" alt="${name}">
  </span>`;
}

function getTypeIconTemplate(type, name, path) {
  return `<svg class="type-icon" data-type="${type}" role="img" aria-label="${name}" viewBox="0 0 24 24">
    <title>${name}</title>
    <path d="${path}" fill-rule="evenodd"/>
  </svg>`;
}

function getNamedTypeTemplate(icon, name) {
  return `<span>${icon} ${name}</span>`;
}

function getNoMatchTemplate() {
  return `<p data-id="not-found">No match found.</p>`;
}

function getSearchResultsTemplate(message) {
  return `${message} <button aria-label="Show all Pokémon">Show all Pokémon</button>`;
}

function getErrorTemplate() {
  return `<p>Couldn’t load Pokémon. Check your connection.
    <button aria-label="Try again">Try again</button>
  </p>`;
}

function getStatsTemplate(rows) {
  return `<dl class="stats">${rows}</dl>`;
}

function getStatRowTemplate(name, value, percent) {
  return `<div class="stat">
    <dt>${name}</dt>
    <dd>${value}</dd>
    <dd class="track" aria-hidden="true"><span style="width: ${percent}%"></span></dd>
  </div>`;
}

function getAboutTemplate(height, weight, abilities, experience) {
  return `<dl class="about">
    <div><dt>Height</dt><dd>${height} m</dd></div>
    <div><dt>Weight</dt><dd>${weight} kg</dd></div>
    <div><dt>Abilities</dt><dd>${abilities}</dd></div>
    <div><dt>Base experience</dt><dd>${experience}</dd></div>
  </dl>`;
}

function getNoEvolutionTemplate() {
  return `<p>This Pokémon does not evolve.</p>`;
}

function getEvolutionTemplate(layout, stages) {
  return `<ol class="${layout}">${stages}</ol>`;
}

function getEvolutionStageTemplate(members) {
  return `<li>${members}</li>`;
}

function getEvolutionMemberTemplate(id, image, name) {
  return `<span class="member">
    <img data-number="${id}" src="${image}" width="80" height="80" alt="">
    ${name}
  </span>`;
}

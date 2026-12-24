const apiBase = "https://pokeapi.co/api/v2/";
const spriteBase = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const requestCache = new Map();

async function fetchJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`PokéAPI returned ${response.status}`);
  return response.json();
}

// Auch laufende Anfragen werden zwischengespeichert. Bei einem Fehler wird der Eintrag für einen neuen Versuch entfernt.
function cachedRequest(url, read = data => data) {
  if (!requestCache.has(url)) {
    const request = fetchJson(url).then(read).catch(error => {
      requestCache.delete(url);
      throw error;
    });
    requestCache.set(url, request);
  }
  return requestCache.get(url);
}

function resourceId(url) {
  return Number(url.split("/").filter(Boolean).at(-1));
}

function readPokemon(data) {
  const artwork = data.sprites.other;
  return {
    id: Number(data.id),
    name: data.species.name,
    types: data.types.map(entry => entry.type.name).filter(type => Object.hasOwn(typePaths, type)),
    height: data.height,
    weight: data.weight,
    experience: data.base_experience == null ? null : Number(data.base_experience),
    abilities: data.abilities.map(entry => entry.ability.name),
    stats: data.stats.map(entry => Number(entry.base_stat)),
    image: artwork.home.front_default || artwork["official-artwork"].front_default || data.sprites.front_default,
  };
}

function getPokemon(id) {
  return cachedRequest(`${apiBase}pokemon/${id}/`, readPokemon);
}

function normalizeName(name) {
  const text = name.toLowerCase().normalize("NFD").replaceAll("♀", "f").replaceAll("♂", "m");
  return text.replace(/[^a-z0-9]/g, "");
}

async function getSpeciesPage(query, offset, limit) {
  const speciesUrl = `${apiBase}pokemon-species/`;
  const indexUrl = `${speciesUrl}?limit=10000`;
  if (!query && !requestCache.has(indexUrl)) {
    return cachedRequest(`${speciesUrl}?limit=${limit}&offset=${offset}`);
  }
  const species = await cachedRequest(indexUrl, data => data.results);
  const matches = species.filter(entry => normalizeName(entry.name).includes(query));
  return { count: matches.length, results: matches.slice(offset, offset + limit) };
}

async function getEvolution(id) {
  const species = await cachedRequest(`${apiBase}pokemon-species/${id}/`, data => data.evolution_chain);
  const chain = await cachedRequest(species.url, data => data.chain);
  const stages = [];
  let generation = [chain];
  while (generation.length) {
    stages.push(generation.map(entry => entry.species));
    generation = generation.flatMap(entry => entry.evolves_to);
  }
  return stages;
}

function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.number) return;
  const fallback = `${spriteBase}other/official-artwork/${image.dataset.number}.png`;
  if (image.src.endsWith("pokeball.svg")) return;
  image.src = image.src === fallback ? "assets/pokeball.svg" : fallback;
}

document.addEventListener("error", handleImageError, true);

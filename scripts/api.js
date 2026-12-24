const apiBase = "https://pokeapi.co/api/v2/";
const spriteBase = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const speciesIndexKey = "pokemon-species/?limit=10000";

async function fetchJson(path) {
  const response = await fetch(apiBase + path, { signal: AbortSignal.timeout(15000), cache: "no-cache" });
  if (!response.ok) throw new Error(`PokéAPI returned ${response.status}`);
  return response.json();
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

function isPokemon(data) {
  return isSpecies(data) && Number.isFinite(data.height) && Number.isFinite(data.weight)
    && (data.experience === null || Number.isFinite(data.experience))
    && Array.isArray(data.types) && data.types.length > 0
    && data.types.every(type => Object.hasOwn(typePaths, type))
    && Array.isArray(data.stats) && data.stats.length === 6 && data.stats.every(Number.isFinite)
    && Array.isArray(data.abilities) && data.abilities.every(name => typeof name === "string")
    && typeof data.image === "string" && data.image.startsWith(spriteBase);
}

function getPokemon(id) {
  return cachedRequest(`pokemon/${id}/`, readPokemon, data => isPokemon(data) && data.id === id);
}

function normalizeName(name) {
  const text = name.toLowerCase().normalize("NFD").replaceAll("♀", "f").replaceAll("♂", "m");
  return text.replace(/[^a-z0-9]/g, "");
}

function readSpecies(species) {
  return { id: resourceId(species.url), name: species.name };
}

function isSpecies(data) {
  return Number.isInteger(data?.id) && data.id > 0 && typeof data.name === "string" && data.name.length > 0;
}

function readSpeciesPage(data) {
  return { count: data.count, results: data.results.map(readSpecies) };
}

function isSpeciesPage(data) {
  return Number.isInteger(data?.count) && data.count > 0 && Array.isArray(data.results)
    && data.results.length > 0 && data.results.every(isSpecies);
}

async function getSpeciesPage(query, offset, limit) {
  const index = getCachedData(speciesIndexKey, isSpeciesPage);
  if (!query && !index) {
    return cachedRequest(`pokemon-species/?limit=${limit}&offset=${offset}`, readSpeciesPage, isSpeciesPage);
  }
  const species = index || await cachedRequest(speciesIndexKey, readSpeciesPage, isSpeciesPage);
  const matches = species.results.filter(entry => normalizeName(entry.name).includes(query));
  return { count: matches.length, results: matches.slice(offset, offset + limit) };
}

function readEvolution(data) {
  const stages = [];
  let generation = [data.chain];
  while (generation.length) {
    stages.push(generation.map(entry => readSpecies(entry.species)));
    generation = generation.flatMap(entry => entry.evolves_to);
  }
  return stages;
}

function isEvolution(stages) {
  return Array.isArray(stages) && stages.length > 0
    && stages.every(stage => Array.isArray(stage) && stage.length > 0 && stage.every(isSpecies));
}

async function getEvolution(id) {
  const readChainId = data => resourceId(data.evolution_chain.url);
  const isChainId = value => Number.isInteger(value) && value > 0;
  const chainId = await cachedRequest(`pokemon-species/${id}/`, readChainId, isChainId);
  return cachedRequest(`evolution-chain/${chainId}/`, readEvolution, isEvolution);
}

function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.number) return;
  const fallback = `${spriteBase}other/official-artwork/${image.dataset.number}.png`;
  if (image.src.endsWith("pokeball.svg")) return;
  image.src = image.src === fallback ? "assets/pokeball.svg" : fallback;
}

document.addEventListener("error", handleImageError, true);

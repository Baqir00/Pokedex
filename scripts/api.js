const apiBase = "https://pokeapi.co/api/v2/";
const spriteBase = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const pokemonCache = [];
const evolutionChains = [];
const pendingRequests = new Map();
const species = [];
let speciesCount = 0;

async function fetchDataJson(path) {
  const response = await fetch(apiBase + path, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("PokéAPI error " + response.status);
  return response.json();
}

// Quick tab changes can request the same evolution before the first response arrives.
async function getApiData(path) {
  if (pendingRequests.has(path)) return pendingRequests.get(path);
  const request = fetchDataJson(path);
  pendingRequests.set(path, request);
  try {
    return await request;
  } finally {
    pendingRequests.delete(path);
  }
}

async function getSpeciesPage(query, offset, limit) {
  const end = offset + limit;
  const namesNeeded = query ? (speciesCount || 10000) : end;
  if (namesNeeded > species.length) await loadNames(namesNeeded - species.length);
  const matches = query ? filterNames(species, query) : species;
  const count = query ? matches.length : speciesCount;
  return { count, results: matches.slice(offset, end) };
}

async function loadNames(limit) {
  const path = `pokemon-species/?limit=${limit}&offset=${species.length}`;
  const page = await getApiData(path);
  if (!page.results.length || !Number.isInteger(page.count)) throw new Error("Invalid Pokémon list");
  const names = page.results.map(readSpecies);
  species.push(...names);
  speciesCount = page.count;
}

function filterNames(pokemonList, query) {
  const matches = [];
  for (let i = 0; i < pokemonList.length; i++) {
    const name = normalizeName(pokemonList[i].name);
    if (name.includes(query)) matches.push(pokemonList[i]);
  }
  return matches;
}

function normalizeName(name) {
  const text = name.toLowerCase().replaceAll("♀", "f").replaceAll("♂", "m");
  return text.normalize("NFD").replace(/[^\p{L}0-9]/gu, "");
}

function resourceId(url) {
  const parts = url.split("/").filter(Boolean);
  const id = Number(parts[parts.length - 1]);
  if (!Number.isInteger(id) || id < 1) throw new Error("Invalid PokéAPI ID");
  return id;
}

function readSpecies(entry) {
  return { id: resourceId(entry.url), name: entry.name };
}

async function getPokemon(id) {
  if (pokemonCache[id]) return pokemonCache[id];
  const data = await getApiData(`pokemon/${id}/`);
  const pokemon = readPokemon(data);
  if (pokemon.id !== id || !pokemon.types.length || !pokemon.name) {
    throw new Error("Incomplete Pokémon data");
  }
  if (pokemon.stats.length !== 6 || !pokemon.stats.every(Number.isFinite)) {
    throw new Error("Invalid Pokémon stats");
  }
  pokemonCache[id] = pokemon;
  return pokemon;
}

function readPokemon(data) {
  return {
    id: data.id,
    name: data.species.name,
    height: data.height,
    weight: data.weight,
    experience: Number.isFinite(data.base_experience) ? data.base_experience : null,
    image: getImage(data.sprites),
    types: data.types.map(entry => entry.type.name).filter(isKnownType),
    abilities: data.abilities.map(entry => entry.ability.name),
    stats: data.stats.map(entry => entry.base_stat)
  };
}

function getImage(sprites) {
  const home = sprites.other?.home?.front_default;
  const artwork = sprites.other?.["official-artwork"]?.front_default;
  return home || artwork || sprites.front_default || "assets/pokeball.svg";
}

async function getEvolution(pokemon) {
  if (!pokemon.chainId) {
    const data = await getApiData(`pokemon-species/${pokemon.id}/`);
    pokemon.chainId = resourceId(data.evolution_chain.url);
  }
  const id = pokemon.chainId;
  if (!evolutionChains[id]) {
    const data = await getApiData(`evolution-chain/${id}/`);
    evolutionChains[id] = readEvolution(data.chain);
  }
  return evolutionChains[id];
}

// Keep alternatives such as Eevee's eight evolutions in the same stage.
function readEvolution(firstPokemon) {
  const stages = [];
  let current = [firstPokemon];
  while (current.length > 0) {
    stages.push(current.map(entry => readSpecies(entry.species)));
    let next = [];
    for (let i = 0; i < current.length; i++) {
      next = next.concat(current[i].evolves_to);
    }
    current = next;
  }
  return stages;
}

function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.number) return;
  if (image.src.endsWith("pokeball.svg")) return;
  const artwork = spriteBase + "other/official-artwork/" + image.dataset.number + ".png";
  image.src = image.src === artwork ? "assets/pokeball.svg" : artwork;
}

document.addEventListener("error", handleImageError, true);

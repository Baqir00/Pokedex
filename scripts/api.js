const apiBase = "https://pokeapi.co/api/v2/";
const spriteBase = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const allNamesPath = "pokemon-species/?limit=10000";
const pendingRequests = new Map();

// Ein schneller Doppelklick soll dieselbe Adresse nur einmal abfragen.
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

async function fetchDataJson(path) {
  const response = await fetch(apiBase + path, {
    signal: AbortSignal.timeout(15000),
    cache: "no-cache"
  });
  if (!response.ok) throw new Error("PokéAPI error " + response.status);
  const responseAsJson = await response.json();
  return responseAsJson;
}

// offset ist die Zahl der Karten, die schon zu sehen sind. limit ist die Größe der nächsten Seite.
async function getSpeciesPage(query, offset, limit) {
  let index = readCache(allNamesPath);
  if (!isSpeciesPage(index)) {
    if (!query) return loadNames(`pokemon-species/?limit=${limit}&offset=${offset}`);
    index = await loadNames(allNamesPath);
  }

  let matches = index.results;
  if (query) matches = filterNames(index.results, query);
  return { count: matches.length, results: matches.slice(offset, offset + limit) };
}

function filterNames(pokemonList, query) {
  const matches = [];
  for (const pokemon of pokemonList) {
    const name = normalizeName(pokemon.name);
    if (name.startsWith(query)) matches.push(pokemon);
  }
  return matches;
}

// Die Namensliste liefert je Pokémon nur einen Namen und einen Link mit der Nummer.
async function loadNames(path) {
  const saved = readCache(path);
  if (isSpeciesPage(saved)) return saved;

  const data = await getApiData(path);
  const page = { count: data.count, results: [] };
  for (const species of data.results) {
    page.results.push(readSpecies(species));
  }
  if (!isSpeciesPage(page)) throw new Error("Invalid Pokémon list");
  saveCache(path, page);
  return page;
}

function readSpecies(species) {
  return { id: resourceId(species.url), name: species.name };
}

// Aus „…/pokemon-species/25/“ holen wir die 25.
function resourceId(url) {
  const parts = url.split("/").filter(part => part !== "");
  return Number(parts[parts.length - 1]);
}

// Mit und ohne Akzent soll „Flabébé“ denselben Suchbegriff ergeben.
function normalizeName(name) {
  let text = name.toLowerCase();
  text = text.replaceAll("♀", "f").replaceAll("♂", "m");
  text = text.normalize("NFD");
  return text.replace(/[^a-z0-9]/g, "");
}

function isSpecies(species) {
  if (!species || !Number.isInteger(species.id) || species.id < 1) return false;
  return typeof species.name === "string" && species.name.length > 0;
}

function isSpeciesPage(page) {
  if (!page || !Number.isInteger(page.count) || page.count < 1) return false;
  if (!Array.isArray(page.results) || page.results.length === 0) return false;
  return page.results.every(isSpecies);
}

// Erst im Cache nachsehen, dann bei Bedarf die Daten für genau eine Karte holen.
async function getPokemon(id) {
  const path = `pokemon/${id}/`;
  const saved = readCache(path);
  if (isPokemon(saved) && saved.id === id) return saved;

  const data = await getApiData(path);
  const pokemon = readPokemon(data);
  if (!isPokemon(pokemon) || pokemon.id !== id) throw new Error("Invalid Pokémon data");
  saveCache(path, pokemon);
  return pokemon;
}

function readPokemon(data) {
  return {
    id: data.id,
    name: data.species.name,
    height: data.height,
    weight: data.weight,
    experience: data.base_experience ?? null,
    image: getImage(data.sprites),
    types: data.types.map(entry => entry.type.name).filter(isKnownType),
    abilities: data.abilities.map(entry => entry.ability.name),
    stats: data.stats.map(entry => entry.base_stat)
  };
}

function getImage(sprites) {
  const home = sprites.other?.home?.front_default;
  const artwork = sprites.other?.["official-artwork"]?.front_default;
  return home || artwork || sprites.front_default;
}

// Auch eine gespeicherte Karte braucht ein Bild, bekannte Typen und alle sechs Statuswerte.
function isPokemon(pokemon) {
  if (!isSpecies(pokemon)) return false;
  if (!Number.isFinite(pokemon.height) || !Number.isFinite(pokemon.weight)) return false;
  if (pokemon.experience !== null && !Number.isFinite(pokemon.experience)) return false;
  if (!Array.isArray(pokemon.types) || pokemon.types.length === 0) return false;
  if (!pokemon.types.every(isKnownType)) return false;
  if (!Array.isArray(pokemon.stats) || pokemon.stats.length !== 6) return false;
  if (!pokemon.stats.every(Number.isFinite)) return false;
  if (!Array.isArray(pokemon.abilities)) return false;
  if (!pokemon.abilities.every(name => typeof name === "string")) return false;
  return typeof pokemon.image === "string" && pokemon.image.startsWith(spriteBase);
}

// Eine Entwicklungskette kann mehrere Pokémon verbinden. Die Nummer der Kette steht bei der Art.
async function getChainId(id) {
  const path = `pokemon-species/${id}/`;
  const saved = readCache(path);
  if (Number.isInteger(saved) && saved > 0) return saved;

  const species = await getApiData(path);
  const chainId = resourceId(species.evolution_chain.url);
  if (!Number.isInteger(chainId) || chainId < 1) throw new Error("Invalid evolution ID");
  saveCache(path, chainId);
  return chainId;
}

async function getEvolution(id) {
  const chainId = await getChainId(id);
  const path = `evolution-chain/${chainId}/`;
  const saved = readCache(path);
  if (isEvolution(saved)) return saved;

  const data = await getApiData(path);
  const stages = readEvolution(data.chain);
  if (!isEvolution(stages)) throw new Error("Invalid evolution");
  saveCache(path, stages);
  return stages;
}

// Bei Eevee enthält die erste Stufe ein Pokémon und die zweite alle acht Entwicklungen.
function readEvolution(firstPokemon) {
  const stages = [];
  let current = [firstPokemon];
  while (current.length > 0) {
    const stage = current.map(pokemon => readSpecies(pokemon.species));
    stages.push(stage);
    let next = [];
    for (const pokemon of current) {
      next = next.concat(pokemon.evolves_to);
    }
    current = next;
  }
  return stages;
}

function isEvolution(stages) {
  if (!Array.isArray(stages) || stages.length === 0) return false;
  for (const stage of stages) {
    if (!Array.isArray(stage) || stage.length === 0) return false;
    if (!stage.every(isSpecies)) return false;
  }
  return true;
}

// Fehlt das Bild, probieren wir die Illustration und zuletzt den lokalen Pokéball.
function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.number) return;
  if (image.src.endsWith("pokeball.svg")) return;
  const artwork = spriteBase + "other/official-artwork/" + image.dataset.number + ".png";
  if (image.src === artwork) {
    image.src = "assets/pokeball.svg";
  } else {
    image.src = artwork;
  }
}

document.addEventListener("error", handleImageError, true);

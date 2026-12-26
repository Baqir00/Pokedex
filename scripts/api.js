// Über die PokéAPI holen wir Daten wie Namen und Werte. Die Bilder liegen unter einer eigenen Adresse.
const apiBase = "https://pokeapi.co/api/v2/";
const spriteBase = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/";
const speciesIndexPath = "pokemon-species/?limit=10000";

// fetch fragt den Server an. Nach 15 Sekunden brechen wir ab, damit der Ladebildschirm nicht hängen bleibt.
async function fetchJson(path) {
  const response = await fetch(apiBase + path, {
    signal: AbortSignal.timeout(15000),
    cache: "no-cache",
  });
  if (!response.ok) throw new Error(`PokéAPI returned ${response.status}`);
  return response.json();
}

// offset überspringt bereits angezeigte Pokémon. Bei offset 20 und limit 20 kommen die Einträge 21 bis 40.
async function getSpeciesPage(query, offset, limit) {
  const savedIndex = getCachedData(speciesIndexPath, isSpeciesPage);
  if (!query && !savedIndex) {
    const path = `pokemon-species/?limit=${limit}&offset=${offset}`;
    return cachedRequest(path, readSpeciesPage, isSpeciesPage);
  }

  // Erst die Suche braucht alle Namen. Danach können wir dieselbe Liste auch zum Weiterblättern nutzen.
  const index = savedIndex || await cachedRequest(speciesIndexPath, readSpeciesPage, isSpeciesPage);
  let matches = index.results;
  if (query) matches = matches.filter(species => normalizeName(species.name).includes(query));
  return { count: matches.length, results: matches.slice(offset, offset + limit) };
}

// So findet „flabebe“ auch „Flabébé“ und „nidoran-f“ passt zu „Nidoran♀“.
function normalizeName(name) {
  const text = name.toLowerCase().normalize("NFD").replaceAll("♀", "f").replaceAll("♂", "m");
  return text.replace(/[^a-z0-9]/g, "");
}

// Die API liefert Links wie „…/pokemon-species/25/“. Wir brauchen daraus nur die Nummer 25.
function resourceId(url) {
  const parts = url.split("/").filter(part => part !== "");
  return Number(parts.at(-1));
}

function readSpecies(species) {
  return { id: resourceId(species.url), name: species.name };
}

// count ist die Gesamtzahl. results enthält nur die Einträge der angeforderten Seite.
function readSpeciesPage(data) {
  return { count: data.count, results: data.results.map(readSpecies) };
}

function isSpecies(data) {
  const hasId = Number.isInteger(data?.id) && data.id > 0;
  return hasId && typeof data.name === "string" && data.name.length > 0;
}

function isSpeciesPage(data) {
  if (!Number.isInteger(data?.count) || data.count < 1) return false;
  return Array.isArray(data.results) && data.results.length > 0 && data.results.every(isSpecies);
}

// Für Nummer 1 prüft cachedRequest zuerst, ob die Daten zu „pokemon/1/“ schon gespeichert sind.
function getPokemon(id) {
  return cachedRequest(`pokemon/${id}/`, readPokemon, data => isPokemon(data) && data.id === id);
}

// Aus der großen Antwort übernehmen wir nur die Angaben für die Karte und das Detailfenster.
function readPokemon(data) {
  const artwork = data.sprites.other;
  return {
    id: Number(data.id),
    name: data.species.name,
    types: data.types.map(entry => entry.type.name).filter(isKnownType),
    height: data.height,
    weight: data.weight,
    experience: data.base_experience == null ? null : Number(data.base_experience),
    abilities: data.abilities.map(entry => entry.ability.name),
    stats: data.stats.map(entry => Number(entry.base_stat)),
    image: artwork.home.front_default || artwork["official-artwork"].front_default || data.sprites.front_default,
  };
}

// Zu jedem angezeigten Typ muss es eine Zeichnung in types.js geben.
function isKnownType(type) {
  return typeof type === "string" && Object.hasOwn(typePaths, type);
}

// Auch gespeicherte Kartendaten müssen vollständig sein. Ein fehlender Erfahrungswert ist erlaubt.
function isPokemon(data) {
  if (!isSpecies(data)) return false;
  if (!Number.isFinite(data.height) || !Number.isFinite(data.weight)) return false;
  if (data.experience !== null && !Number.isFinite(data.experience)) return false;
  if (!Array.isArray(data.types) || data.types.length === 0) return false;
  if (!data.types.every(isKnownType)) return false;
  if (!Array.isArray(data.stats) || data.stats.length !== 6) return false;
  if (!data.stats.every(Number.isFinite)) return false;
  if (!Array.isArray(data.abilities) || !data.abilities.every(name => typeof name === "string")) return false;
  return typeof data.image === "string" && data.image.startsWith(spriteBase);
}

// Erst beim Öffnen von „Evolution“ lesen wir die Nummer der Entwicklungskette und laden damit alle Stufen.
async function getEvolution(id) {
  const readChainId = data => resourceId(data.evolution_chain.url);
  const isChainId = value => Number.isInteger(value) && value > 0;
  const chainId = await cachedRequest(`pokemon-species/${id}/`, readChainId, isChainId);
  return cachedRequest(`evolution-chain/${chainId}/`, readEvolution, isEvolution);
}

// Pro Durchlauf entsteht eine Stufe. Bei Eevee gehören alle acht möglichen Entwicklungen zur zweiten Stufe.
function readEvolution(data) {
  const stages = [];
  let currentStage = [data.chain];
  while (currentStage.length > 0) {
    stages.push(currentStage.map(entry => readSpecies(entry.species)));
    currentStage = currentStage.flatMap(entry => entry.evolves_to);
  }
  return stages;
}

function isEvolution(stages) {
  if (!Array.isArray(stages) || stages.length === 0) return false;
  return stages.every(stage => Array.isArray(stage) && stage.length > 0 && stage.every(isSpecies));
}

// Wenn das erste Bild nicht lädt, probieren wir die Illustration. Als letzter Ersatz dient der lokale Pokéball.
function handleImageError(event) {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.number) return;
  if (image.src.endsWith("pokeball.svg")) return;
  const fallback = `${spriteBase}other/official-artwork/${image.dataset.number}.png`;
  image.src = image.src === fallback ? "assets/pokeball.svg" : fallback;
}

document.addEventListener("error", handleImageError, true);

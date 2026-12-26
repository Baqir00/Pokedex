// Jede API-Adresse hat einen eigenen Speicherplatz, z. B. „pokedex:v1:pokemon/1/“ für Bulbasaur.
const cachePrefix = "pokedex:v1:";
const cacheLifetime = 24 * 60 * 60 * 1000; // 24 Stunden in Millisekunden

// Beide Listen verwenden die Adresse als Schlüssel. Eine enthält Daten, die andere laufende Anfragen.
const memoryCache = new Map();
const pendingRequests = new Map();

// Erst nachsehen, ob die Daten schon da sind. Wenn dieselbe Anfrage noch läuft, warten beide Aufrufe auf sie.
async function cachedRequest(path, prepareData, isValid) {
  const cached = getCachedData(path, isValid);
  if (cached !== null) return cached;
  if (pendingRequests.has(path)) return pendingRequests.get(path);

  const request = fetchAndCache(path, prepareData, isValid);
  pendingRequests.set(path, request);
  try {
    return await request;
  } finally {
    pendingRequests.delete(path);
  }
}

// prepareData wählt die nötigen Angaben aus. Nur wenn isValid sie bestätigt, speichern wir das Ergebnis.
async function fetchAndCache(path, prepareData, isValid) {
  const response = await fetchJson(path);
  const data = prepareData(response);
  if (!isValid(data)) throw new Error("Invalid PokéAPI response");
  saveCachedData(path, data);
  return data;
}

// Der Arbeitsspeicher gehört zur offenen Seite. localStorage behält die Daten auch nach dem Neuladen.
function saveCachedData(path, data) {
  const entry = { data, expiresAt: Date.now() + cacheLifetime };
  memoryCache.set(path, entry);
  try {
    localStorage.setItem(cachePrefix + path, JSON.stringify(entry));
  } catch {
    // Bei vollem oder gesperrtem Speicher bleibt die Kopie im Arbeitsspeicher verfügbar.
  }
}

// null bedeutet, dass wir die Daten erneut von der PokéAPI holen müssen.
function getCachedData(path, isValid) {
  const entry = memoryCache.get(path);
  if (isFresh(entry)) return entry.data;
  memoryCache.delete(path);

  const storedEntry = readStoredEntry(path, isValid);
  if (!storedEntry) return null;
  memoryCache.set(path, storedEntry);
  return storedEntry.data;
}

// localStorage speichert Text. JSON.parse macht daraus wieder einen Eintrag mit Daten und Ablaufzeit.
function readStoredEntry(path, isValid) {
  const key = cachePrefix + path;
  try {
    const text = localStorage.getItem(key);
    if (text === null) return null;
    const entry = JSON.parse(text);
    if (isFresh(entry) && isValid(entry.data)) return entry;
    localStorage.removeItem(key);
  } catch {
    // Bei gesperrtem Speicher oder beschädigtem Text überspringen wir den Eintrag.
  }
  return null;
}

// Die 24 Stunden zählen ab dem Speichern. Beim Lesen verschiebt sich die Frist nicht.
function isFresh(entry) {
  if (!Number.isFinite(entry?.expiresAt)) return false;
  const remaining = entry.expiresAt - Date.now();
  return remaining > 0 && remaining <= cacheLifetime;
}

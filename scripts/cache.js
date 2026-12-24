const cachePrefix = "pokedex:v1:";
const cacheLifetime = 24 * 60 * 60 * 1000;
const memoryCache = new Map();
const pendingRequests = new Map();

// Die Frist beginnt beim Speichern und verlängert sich beim Lesen nicht.
function isFresh(entry) {
  if (!Number.isFinite(entry?.expiresAt)) return false;
  const remaining = entry.expiresAt - Date.now();
  return remaining > 0 && remaining <= cacheLifetime;
}

function getCachedData(key, isValid) {
  const entry = memoryCache.get(key);
  if (isFresh(entry)) return entry.data;
  memoryCache.delete(key);
  const stored = readStoredEntry(key, isValid);
  if (!stored) return null;
  memoryCache.set(key, stored);
  return stored.data;
}

// Bei gesperrtem Speicher oder ungültigen Daten laden wir den Eintrag erneut.
function readStoredEntry(key, isValid) {
  try {
    const stored = localStorage.getItem(cachePrefix + key);
    if (stored === null) return null;
    const entry = JSON.parse(stored);
    if (isFresh(entry) && isValid(entry.data)) return entry;
    localStorage.removeItem(cachePrefix + key);
  } catch {
    // Der nächste erfolgreiche Abruf ersetzt einen beschädigten Eintrag.
  }
  return null;
}

function saveCachedData(key, data) {
  const entry = { data, expiresAt: Date.now() + cacheLifetime };
  memoryCache.set(key, entry);
  try {
    localStorage.setItem(cachePrefix + key, JSON.stringify(entry));
  } catch {
    // Bei vollem oder gesperrtem Speicher bleibt der Cache im Arbeitsspeicher verfügbar.
  }
}

// Gleichzeitige Aufrufe teilen sich eine Anfrage. Nach einem Fehler ist ein neuer Versuch möglich.
function cachedRequest(key, read, isValid) {
  if (pendingRequests.has(key)) return pendingRequests.get(key);
  const cached = getCachedData(key, isValid);
  if (cached !== null) return Promise.resolve(cached);
  const request = fetchAndCache(key, read, isValid).finally(() => pendingRequests.delete(key));
  pendingRequests.set(key, request);
  return request;
}

async function fetchAndCache(key, read, isValid) {
  const data = read(await fetchJson(key));
  if (!isValid(data)) throw new Error("Invalid PokéAPI response");
  saveCachedData(key, data);
  return data;
}

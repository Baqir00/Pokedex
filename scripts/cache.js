const cachePrefix = "pokedex:v1:";
const cacheLifetime = 24 * 60 * 60 * 1000; // 24 Stunden in Millisekunden
const memoryCache = new Map();

// Für Bulbasaur lautet der Schlüssel zum Beispiel „pokedex:v1:pokemon/1/“.
function saveCache(path, data) {
  const key = cachePrefix + path;
  const entry = {
    data: data,
    expiresAt: Date.now() + cacheLifetime
  };
  memoryCache.set(key, entry);
  saveToLocalStorage(key, entry);
}

function saveToLocalStorage(key, entry) {
  try {
    localStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Bei vollem oder gesperrtem Speicher bleibt die Kopie für den aktuellen Seitenbesuch.
  }
}

// Nach dem Neuladen ist der Arbeitsspeicher leer. Dann lesen wir die Kopie aus dem Browser.
function readCache(path) {
  const key = cachePrefix + path;
  const cached = memoryCache.get(key);
  if (cached && !isExpired(cached)) return cached.data;
  memoryCache.delete(key);

  const entry = getFromLocalStorage(key);
  if (!entry) return null;
  memoryCache.set(key, entry);
  return entry.data;
}

function getFromLocalStorage(key) {
  try {
    const text = localStorage.getItem(key);
    if (text === null) return null;
    const entry = JSON.parse(text);
    if (entry && !isExpired(entry)) return entry;
    localStorage.removeItem(key);
  } catch {
    // Beschädigte Einträge ersetzt die nächste erfolgreiche Anfrage.
  }
  return null;
}

// Die Frist läuft ab dem Speichern. Lesen verlängert sie nicht.
function isExpired(entry) {
  if (!Number.isFinite(entry.expiresAt)) return true;
  const remaining = entry.expiresAt - Date.now();
  return remaining <= 0 || remaining > cacheLifetime;
}

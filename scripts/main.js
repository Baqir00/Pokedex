// Die letzten beiden Zeilen starten den Pokédex. Hier sucht querySelector zuerst die Elemente aus index.html.
const searchForm = document.querySelector("#search");
const searchInput = document.querySelector('[data-id="search-input"]');
const searchButton = document.querySelector('[data-id="search-button"]');
const clearButton = document.querySelector("#clear");
const results = document.querySelector("#results");
const cardList = document.querySelector(".pokemon-list");
const feedback = document.querySelector("#feedback");
const loadMoreButton = document.querySelector(".load-more");
const loadingScreen = document.querySelector("#loading");

// Im Katalog bleibt die bisherige Liste erhalten, während activeList auf die Suchtreffer wechselt.
// query ist der Suchtext, items sind die geladenen Pokémon und total ist die Zahl aller passenden Pokémon.
const pageSize = 20;
const catalogue = { query: "", items: [], total: 0 };
let activeList = catalogue;

// Start, Suche und „Load more“ nutzen denselben Ablauf. finally beendet die Ladeanzeige auch bei einem Fehler.
async function loadPage(list, shouldFocus = true) {
  if (!loadingScreen.hidden) return;
  const firstNewIndex = list.items.length;
  setLoading(true);
  try {
    await loadNextCards(list);
    showList(list, firstNewIndex);
  } catch {
    showLoadError(list);
  } finally {
    setLoading(false);
  }
  if (shouldFocus) focusResults(firstNewIndex);
}

// Die API liefert zuerst die Namen. Promise.all wartet, bis auch alle zugehörigen Kartendaten da sind.
async function loadNextCards(list) {
  const page = await getSpeciesPage(list.query, list.items.length, pageSize);
  const requests = page.results.map(species => getPokemon(species.id));
  const newPokemon = await Promise.all(requests);
  list.items.push(...newPokemon);
  list.total = page.count;
}

// Während der Pokéball zu sehen ist, verhindert inert weitere Klicks und Tastatureingaben im Hintergrund.
function setLoading(isLoading) {
  loadingScreen.hidden = !isLoading;
  loadMoreButton.disabled = isLoading;
  document.querySelector("main").inert = isLoading;
  document.querySelector("header").inert = isLoading;
  cardList.setAttribute("aria-busy", String(isLoading));
}

// Die Zählung beginnt bei 0. Mit slice(20) überspringen wir die 20 Karten, die schon zu sehen sind.
function showList(list, firstNewIndex = 0) {
  activeList = list;
  feedback.replaceChildren();
  if (firstNewIndex === 0) {
    cardList.replaceChildren();
    results.innerHTML = list.query ? resultsTemplate(list.total) : "";
    window.scrollTo(0, 0);
  }
  const newPokemon = list.items.slice(firstNewIndex);
  const cards = newPokemon.map(cardTemplate).join("");
  cardList.insertAdjacentHTML("beforeend", cards);
  loadMoreButton.hidden = list.items.length >= list.total;
}

// Wer mit der Tastatur navigiert, kann an der ersten neuen Karte oder beim nächsten Versuch weitermachen.
function focusResults(firstNewIndex) {
  const retryButton = feedback.querySelector("button");
  const firstCard = cardList.children[firstNewIndex]?.querySelector("button");
  const target = retryButton || firstCard || results.querySelector("button");
  target?.focus({ preventScroll: true });
  if (firstNewIndex > 0 && firstCard) firstCard.scrollIntoView({ block: "nearest" });
}

// Scheitert eine neue Suche, durchsuchen wir die schon geladenen Karten. „Try again“ wiederholt die ganze Suche.
function showLoadError(list) {
  if (list.query && list.items.length === 0) {
    const matches = catalogue.items.filter(item => normalizeName(item.name).includes(list.query));
    showList({ query: list.query, items: matches, total: matches.length });
    results.textContent = "Only loaded Pokémon could be searched.";
  }
  loadMoreButton.hidden = true;
  feedback.innerHTML = errorTemplate();
  feedback.querySelector("button").onclick = () => loadPage(list);
}

// Eine Zahl darf zum Namen gehören, etwa bei Porygon2. Für die Mindestlänge zählen nur Buchstaben.
function hasEnoughLetters(query) {
  const letters = query.replace(/[0-9]/g, "");
  return letters.length >= 3;
}

function updateSearch() {
  const query = normalizeName(searchInput.value);
  searchButton.disabled = !hasEnoughLetters(query);
  clearButton.hidden = !searchInput.value;
  if (!searchInput.value && activeList.query) {
    showList(catalogue);
    if (catalogue.items.length === 0) loadPage(catalogue);
  }
}

// preventDefault hält das Formular davon ab, die Seite beim Drücken von Enter neu zu laden.
function submitSearch(event) {
  event.preventDefault();
  const query = normalizeName(searchInput.value);
  if (!hasEnoughLetters(query)) return;
  searchInput.blur();
  loadPage({ query, items: [], total: 0 });
}

function clearSearch() {
  searchInput.value = "";
  updateSearch();
  searchInput.focus();
}

// Auch ein Klick auf das Bild oder ein Typsymbol gehört zur umgebenden Karte.
function selectCard(event) {
  const card = event.target.closest('[data-id="card"]');
  if (!card) return;
  const pokemonId = Number(card.dataset.number);
  const index = activeList.items.findIndex(pokemon => pokemon.id === pokemonId);
  openDetails(activeList.items, index);
}

// addEventListener legt fest, welche Funktion bei einer Eingabe oder einem Klick läuft.
searchForm.addEventListener("submit", submitSearch);
searchInput.addEventListener("input", updateSearch);
clearButton.addEventListener("click", clearSearch);
results.addEventListener("click", event => {
  if (event.target.closest("button")) clearSearch();
});
loadMoreButton.addEventListener("click", () => loadPage(activeList));
cardList.addEventListener("click", selectCard);

// Beim Seitenstart laden wir die ersten 20 Pokémon. false lässt den Tastaturfokus unverändert.
updateSearch();
loadPage(catalogue, false);

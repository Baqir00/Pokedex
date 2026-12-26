const pageSize = 20;
const catalogue = { query: "", items: [], total: 0 };
let activeList = catalogue;

const searchFormRef = document.getElementById("search");
const searchInputRef = document.getElementById("searchInput");
const searchButtonRef = document.getElementById("searchButton");
const clearButtonRef = document.getElementById("clear");
const searchHintRef = document.getElementById("search-hint");
const resultsRef = document.getElementById("results");
const contentRef = document.getElementById("cards");
const feedbackRef = document.getElementById("feedback");
const loadMoreButtonRef = document.getElementById("loadMore");
const loadingRef = document.getElementById("loading");

// Beim Start verbinden wir die Schaltflächen mit ihren Aufgaben und laden die ersten 20 Pokémon.
function init() {
  initPokemonDialog();
  searchFormRef.onsubmit = startSearch;
  searchInputRef.oninput = updateSearch;
  clearButtonRef.onclick = clearSearch;
  contentRef.onclick = selectCard;
  loadMoreButtonRef.onclick = loadMore;
  updateSearch();
  loadPage(catalogue, false);
}

function loadMore() {
  loadPage(activeList);
}

// Die Anzahl der bisherigen Karten ist zugleich die Position der ersten neuen Karte.
async function loadPage(list, focusNewCards = true) {
  if (!loadingRef.hidden) return;
  const start = list.items.length;
  setLoading(true);
  try {
    await loadNextCards(list);
    renderPokemonList(list, start);
  } catch {
    renderLoadError(list);
  } finally {
    setLoading(false);
  }
  if (focusNewCards) focusResults(start);
}

// Die Anfragen laufen gleichzeitig. Erst wenn alle fertig sind, erweitern wir die Liste.
async function loadNextCards(list) {
  const page = await getSpeciesPage(list.query, list.items.length, pageSize);
  const requests = [];
  for (const pokemon of page.results) {
    requests.push(getPokemon(pokemon.id));
  }
  const newPokemon = await Promise.all(requests);
  list.items = list.items.concat(newPokemon);
  list.total = page.count;
}

function setLoading(isLoading) {
  loadingRef.hidden = !isLoading;
  loadMoreButtonRef.disabled = isLoading;
  document.querySelector("main").inert = isLoading;
  document.querySelector("header").inert = isLoading;
  contentRef.setAttribute("aria-busy", isLoading);
}

// Bei einer neuen Suche ersetzen wir die Liste. „Load more“ hängt nur die neuen Karten an.
function renderPokemonList(list, start = 0) {
  activeList = list;
  feedbackRef.textContent = "";
  if (start === 0) {
    contentRef.textContent = "";
    renderSearchResults(list);
    window.scrollTo(0, 0);
  }
  renderPokemonCards(list.items, start);
  loadMoreButtonRef.hidden = list.items.length >= list.total;
}

// Die neuen Karten sammeln wir zuerst als Text und fügen sie dann zusammen in die Seite ein.
function renderPokemonCards(pokemonList, start) {
  let cardsHTML = "";
  for (let i = start; i < pokemonList.length; i++) {
    cardsHTML += getPokemonTemplate(pokemonList[i], i);
  }
  contentRef.insertAdjacentHTML("beforeend", cardsHTML);
}

function renderSearchResults(list) {
  resultsRef.textContent = "";
  if (list.query) {
    resultsRef.innerHTML = getSearchResultsTemplate(list.total);
    resultsRef.querySelector("button").onclick = clearSearch;
  }
}

// So geht es auch mit der Tabulatortaste an der richtigen Stelle weiter.
function focusResults(start) {
  const retryButton = feedbackRef.querySelector("button");
  const firstCard = contentRef.children[start];
  if (retryButton) {
    retryButton.focus();
  } else if (firstCard) {
    firstCard.querySelector("button").focus({ preventScroll: true });
    if (start > 0) firstCard.scrollIntoView({ block: "nearest" });
  } else {
    resultsRef.querySelector("button")?.focus();
  }
}

function renderLoadError(list) {
  if (list.query && list.items.length === 0) {
    renderSavedMatches(list.query);
  }
  loadMoreButtonRef.hidden = true;
  feedbackRef.innerHTML = getErrorTemplate();
  feedbackRef.querySelector("button").onclick = () => loadPage(list);
}

// Ohne Verbindung können wir noch in den bereits geladenen Karten suchen.
function renderSavedMatches(query) {
  const matches = [];
  for (const pokemon of catalogue.items) {
    if (normalizeName(pokemon.name).includes(query)) matches.push(pokemon);
  }
  renderPokemonList({ query: query, items: matches, total: matches.length });
  resultsRef.textContent = "Only loaded Pokémon could be searched.";
}

// Ziffern gehören bei Namen wie Porygon2 zur Suche, zählen aber nicht als Buchstaben.
function updateSearch() {
  const empty = searchInputRef.value === "";
  const query = normalizeName(searchInputRef.value);
  const letters = query.replace(/[0-9]/g, "");
  searchButtonRef.disabled = letters.length <= 3;
  clearButtonRef.hidden = empty;
  searchHintRef.hidden = empty || !searchButtonRef.disabled;
  if (empty && activeList.query) renderCatalogue();
}

function startSearch(event) {
  event.preventDefault();
  if (searchButtonRef.disabled) return;
  const query = normalizeName(searchInputRef.value);
  searchInputRef.blur();
  loadPage({ query: query, items: [], total: 0 });
}

function clearSearch() {
  searchInputRef.value = "";
  updateSearch();
  searchInputRef.focus();
}

function renderCatalogue() {
  catalogue.items = catalogue.items.slice(0, pageSize);
  renderPokemonList(catalogue);
  if (catalogue.items.length === 0) loadMore();
}

// Auch beim Klick auf ein Bild finden wir mit closest die zugehörige Schaltfläche.
function selectCard(event) {
  const card = event.target.closest(".pokemon-card");
  if (!card) return;
  const indexPokemon = Number(card.dataset.index);
  openDetails(indexPokemon);
}

init();

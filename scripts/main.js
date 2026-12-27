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

function init() {
  initPokemonDialog();
  document.addEventListener("error", handleImageError, true);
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

async function loadNextCards(list) {
  const page = await getSpeciesPage(list.query, list.items.length, pageSize);
  const requests = [];
  for (let i = 0; i < page.results.length; i++) {
    requests.push(getPokemon(page.results[i].id));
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

function renderPokemonCards(pokemonList, start) {
  let cardsHTML = "";
  for (let i = start; i < pokemonList.length; i++) {
    cardsHTML += createPokemonCard(pokemonList[i], i);
  }
  contentRef.insertAdjacentHTML("beforeend", cardsHTML);
}

function createPokemonCard(pokemon, index) {
  const name = escapeHtml(pokemonName(pokemon.name));
  const types = pokemon.types.join(" and ");
  return getPokemonTemplate({
    index,
    id: pokemon.id,
    type: pokemon.types[0],
    label: `View #${pokemon.id} ${name}, ${types} type`,
    heading: getCardHeadingTemplate(pokemon.id, name),
    image: getCardImageTemplate(pokemon.id, escapeHtml(pokemon.image), name),
    icons: createTypeIcons(pokemon.types)
  });
}

function renderSearchResults(list) {
  resultsRef.textContent = "";
  if (!list.query) return;
  const message = getSearchMessage(list.total);
  resultsRef.innerHTML = getSearchResultsTemplate(message);
  resultsRef.querySelector("button").onclick = clearSearch;
}

function getSearchMessage(count) {
  if (count === 0) return getNoMatchTemplate();
  if (count === 1) return "1 match";
  return count + " matches";
}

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

function renderSavedMatches(query) {
  const matches = filterNames(catalogue.items, query);
  renderPokemonList({ query, items: matches, total: matches.length });
  resultsRef.textContent = "Only loaded Pokémon could be searched.";
}

// Count letters before converting ♀ and ♂ into search terms.
function hasEnoughLetters(input) {
  const letters = input.match(/\p{L}/gu) || [];
  return letters.length >= 3;
}

function updateSearch() {
  const input = searchInputRef.value.trim();
  const empty = input === "";
  searchButtonRef.disabled = !hasEnoughLetters(input);
  clearButtonRef.hidden = empty;
  searchHintRef.hidden = empty || !searchButtonRef.disabled;
  if (empty && activeList.query) renderCatalogue();
}

function startSearch(event) {
  event.preventDefault();
  const input = searchInputRef.value;
  if (!hasEnoughLetters(input)) return;
  const query = normalizeName(input);
  searchInputRef.blur();
  loadPage({ query, items: [], total: 0 });
}

function clearSearch() {
  searchInputRef.value = "";
  updateSearch();
  searchInputRef.focus();
}

function renderCatalogue() {
  renderPokemonList(catalogue);
  if (catalogue.items.length === 0) loadMore();
}

function selectCard(event) {
  const card = event.target.closest(".pokemon-card");
  if (!card) return;
  const indexPokemon = Number(card.dataset.index);
  openDetails(indexPokemon);
}

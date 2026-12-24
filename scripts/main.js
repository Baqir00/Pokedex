const pageSize = 20;
const catalogue = { items: [...initialPokemon], total: Infinity, query: "" };
const searchForm = document.querySelector("#search");
const searchInput = document.querySelector('[data-id="search-input"]');
const searchButton = document.querySelector('[data-id="search-button"]');
const clearButton = document.querySelector("#clear");
const results = document.querySelector("#results");
const cardList = document.querySelector(".pokemon-list");
const feedback = document.querySelector("#feedback");
const loadMore = document.querySelector(".load-more");
const loading = document.querySelector("#loading");
let activeList = catalogue;

function setLoading(busy) {
  loading.hidden = !busy;
  loadMore.disabled = busy;
  document.querySelector("main").inert = busy;
  document.querySelector("header").inert = busy;
  cardList.setAttribute("aria-busy", String(busy));
}

function showList(list) {
  activeList = list;
  feedback.replaceChildren();
  results.innerHTML = list.query ? resultsTemplate(list.total) : "";
  cardList.innerHTML = list.items.map(cardTemplate).join("");
  loadMore.hidden = list.items.length >= list.total;
  window.scrollTo(0, 0);
}

function appendPage(list, items, total) {
  list.total = total;
  list.items.push(...items);
  if (list !== activeList) return showList(list);
  cardList.insertAdjacentHTML("beforeend", items.map(cardTemplate).join(""));
  loadMore.hidden = list.items.length >= total;
}

async function fetchPage(list) {
  const matches = await getMatches(list.query);
  const start = list.items.length;
  const page = matches.slice(start, start + pageSize);
  const items = await Promise.all(page.map(entry => getPokemon(resourceId(entry.url))));
  appendPage(list, items, matches.length);
}

async function loadPage(list) {
  if (!loading.hidden) return;
  const start = list.items.length;
  setLoading(true);
  feedback.replaceChildren();
  try {
    await fetchPage(list);
  } catch {
    showLoadError(list);
  } finally {
    setLoading(false);
  }
  focusResults(start);
}

function focusResults(start) {
  const retry = feedback.querySelector("button");
  const firstCard = cardList.children[start]?.querySelector("button");
  const target = retry || firstCard || results.querySelector("button");
  target?.focus({ preventScroll: true });
  if (start && firstCard) firstCard.scrollIntoView({ block: "nearest" });
}

function showLoadError(list) {
  const isNewSearch = list !== activeList;
  if (isNewSearch) {
    list.items = catalogue.items.filter(item => normalizeName(item.name).includes(list.query));
    list.total = list.items.length;
    showList(list);
    results.textContent = "Only loaded Pokémon could be searched.";
  }
  loadMore.hidden = true;
  feedback.innerHTML = errorTemplate();
  const retryList = isNewSearch ? { items: [], query: list.query } : list;
  feedback.querySelector("button").onclick = () => loadPage(retryList);
}

function hasEnoughLetters(query) {
  return query.replace(/[0-9]/g, "").length >= 3;
}

function updateSearch() {
  searchButton.disabled = !hasEnoughLetters(normalizeName(searchInput.value));
  clearButton.hidden = !searchInput.value;
  if (!searchInput.value && activeList.query) showList(catalogue);
}

function submitSearch(event) {
  event.preventDefault();
  const query = normalizeName(searchInput.value);
  if (!hasEnoughLetters(query)) return;
  searchInput.blur();
  loadPage({ query, items: [] });
}

function clearSearch() {
  searchInput.value = "";
  updateSearch();
  searchInput.focus();
}

function selectCard(event) {
  const card = event.target.closest('[data-id="card"]');
  if (!card) return;
  const index = activeList.items.findIndex(item => item.id === Number(card.dataset.number));
  openDetails(activeList.items, index);
}

searchForm.addEventListener("submit", submitSearch);
searchInput.addEventListener("input", updateSearch);
clearButton.addEventListener("click", clearSearch);
results.addEventListener("click", event => {
  if (event.target.closest("button")) clearSearch();
});
loadMore.addEventListener("click", () => loadPage(activeList));
cardList.addEventListener("click", selectCard);
showList(catalogue);
updateSearch();

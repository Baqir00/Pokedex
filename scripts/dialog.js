const dialogRef = document.querySelector("dialog");
const dialogImageRef = document.getElementById("dialogImage");
const previousButtonRef = document.getElementById("previous");
const nextButtonRef = document.getElementById("next");
const closeButtonRef = document.getElementById("closeDialog");
const tabButtons = dialogRef.querySelectorAll("[data-section]");
const detailsRef = document.getElementById("details");

let currentIndex = 0;
let currentTab = "stats";

function initPokemonDialog() {
  previousButtonRef.onclick = () => changePokemon(-1);
  nextButtonRef.onclick = () => changePokemon(1);
  closeButtonRef.onclick = () => dialogRef.close();
  dialogRef.onkeydown = handleArrowKeys;
  dialogRef.onclick = closeDialogOnOverlay;
  for (let i = 0; i < tabButtons.length; i++) {
    const tab = tabButtons[i];
    tab.onclick = () => renderPokemonTab(tab.dataset.section);
  }
}

function openDetails(indexPokemon) {
  currentIndex = indexPokemon;
  currentTab = "stats";
  const singleCard = activeList.items.length === 1;
  previousButtonRef.hidden = singleCard;
  nextButtonRef.hidden = singleCard;
  renderPokemonDetails();
  dialogRef.showModal();
}

function renderPokemonDetails() {
  const pokemon = activeList.items[currentIndex];
  const name = pokemonName(pokemon.name);
  dialogRef.dataset.type = pokemon.types[0];
  dialogRef.setAttribute("aria-label", name + " details");
  renderPokemonHeader(pokemon, name);
  dialogImageRef.dataset.number = pokemon.id;
  dialogImageRef.src = pokemon.image;
  dialogImageRef.alt = name;
  renderPokemonTab(currentTab);
  dialogRef.scrollTop = 0;
}

function renderPokemonHeader(pokemon, name) {
  const numberRef = document.getElementById("number");
  const nameRef = document.getElementById("name");
  const typesRef = document.getElementById("dialogTypes");
  numberRef.textContent = "#" + pokemon.id;
  nameRef.textContent = name;
  typesRef.innerHTML = createTypeIcons(pokemon.types, true);
}

function changePokemon(step) {
  currentIndex += step;
  if (currentIndex >= activeList.items.length) currentIndex = 0;
  if (currentIndex < 0) currentIndex = activeList.items.length - 1;
  renderPokemonDetails();
}

function renderPokemonTab(tabName) {
  currentTab = tabName;
  const pokemon = activeList.items[currentIndex];
  for (let i = 0; i < tabButtons.length; i++) {
    const tab = tabButtons[i];
    const selected = tab.dataset.section === tabName;
    tab.setAttribute("aria-pressed", selected);
  }
  if (tabName === "stats") renderStats(pokemon);
  if (tabName === "about") renderAbout(pokemon);
  if (tabName === "evolution") renderEvolution(pokemon);
}

function renderStats(pokemon) {
  let rows = "";
  for (let i = 0; i < statNames.length; i++) {
    const value = pokemon.stats[i];
    const percent = Math.min(value / 255 * 100, 100);
    rows += getStatRowTemplate(statNames[i], value, percent);
  }
  detailsRef.innerHTML = getStatsTemplate(rows);
}

// PokéAPI supplies decimetres and hectograms.
function renderAbout(pokemon) {
  const height = pokemon.height / 10;
  const weight = pokemon.weight / 10;
  const abilities = pokemon.abilities.map(titleCase).join(", ");
  const experience = pokemon.experience ?? "Unknown";
  detailsRef.innerHTML = getAboutTemplate(height, weight, escapeHtml(abilities), experience);
}

async function renderEvolution(pokemon) {
  detailsRef.textContent = "Loading evolution…";
  try {
    const stages = await getEvolution(pokemon);
    if (stillOnEvolution(pokemon)) detailsRef.innerHTML = createEvolutionList(stages);
  } catch {
    if (!stillOnEvolution(pokemon)) return;
    detailsRef.innerHTML = getErrorTemplate();
    detailsRef.querySelector("button").onclick = () => renderEvolution(pokemon);
  }
}

function createEvolutionList(stages) {
  if (stages.length === 1) return getNoEvolutionTemplate();
  let layout = "evolution";
  let stagesHTML = "";
  for (let i = 0; i < stages.length; i++) {
    const stage = stages[i];
    if (stage.length > 1) layout = "evolution branching";
    const members = stage.map(createEvolutionMember).join("");
    stagesHTML += getEvolutionStageTemplate(members);
  }
  return getEvolutionTemplate(layout, stagesHTML);
}

function createEvolutionMember(pokemon) {
  const image = spriteBase + "other/home/" + pokemon.id + ".png";
  const name = escapeHtml(pokemonName(pokemon.name));
  return getEvolutionMemberTemplate(pokemon.id, image, name);
}

// A response may arrive after the user has switched cards or tabs.
function stillOnEvolution(pokemon) {
  return dialogRef.open && currentTab === "evolution" && activeList.items[currentIndex] === pokemon;
}

function handleArrowKeys(event) {
  if (event.key === "ArrowLeft") changePokemon(-1);
  if (event.key === "ArrowRight") changePokemon(1);
}

function closeDialogOnOverlay(event) {
  if (event.target === dialogRef) dialogRef.close();
}

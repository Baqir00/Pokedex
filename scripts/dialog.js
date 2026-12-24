const dialog = document.querySelector('[data-id="dialog"]');
const dialogImage = dialog.querySelector('[data-id="dialog-image"]');
const previousButton = dialog.querySelector('[data-id="prev-button"]');
const nextButton = dialog.querySelector('[data-id="next-button"]');
const closeButton = dialog.querySelector('[data-id="close-dialog-button"]');
const sectionButtons = dialog.querySelectorAll("[data-section]");
const details = dialog.querySelector("#details");
let dialogItems = [];
let dialogIndex = 0;
let activeSection = "stats";

function openDetails(items, index) {
  dialogItems = items;
  dialogIndex = index;
  activeSection = "stats";
  previousButton.hidden = nextButton.hidden = items.length < 2;
  renderDialog();
  dialog.showModal();
}

function renderDialog() {
  const pokemon = dialogItems[dialogIndex];
  const name = pokemonName(pokemon.name);
  dialog.dataset.type = pokemon.types[0];
  dialog.setAttribute("aria-label", `${name} details`);
  dialog.querySelector("#number").textContent = `#${pokemon.id}`;
  dialog.querySelector("#name").textContent = name;
  dialogImage.dataset.number = pokemon.id;
  dialogImage.src = pokemon.image;
  dialogImage.alt = name;
  dialog.querySelector(".dialog-types").innerHTML = pokemon.types.map(dialogType).join("");
  showSection(activeSection);
  dialog.scrollTop = 0;
}

function moveDialog(step) {
  const count = dialogItems.length;
  dialogIndex = (dialogIndex + step + count) % count;
  renderDialog();
}

function showSection(section) {
  activeSection = section;
  const pokemon = dialogItems[dialogIndex];
  for (const button of sectionButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.section === section));
  }
  if (section === "stats") details.innerHTML = statsTemplate(pokemon);
  if (section === "about") details.innerHTML = aboutTemplate(pokemon);
  if (section === "evolution") showEvolution(pokemon);
}

async function showEvolution(pokemon) {
  details.textContent = "Loading evolution…";
  try {
    const stages = await getEvolution(pokemon.id);
    if (isCurrentEvolution(pokemon)) details.innerHTML = evolutionTemplate(stages);
  } catch {
    if (!isCurrentEvolution(pokemon)) return;
    details.innerHTML = errorTemplate();
    details.querySelector("button").onclick = () => showEvolution(pokemon);
  }
}

function isCurrentEvolution(pokemon) {
  return dialog.open && activeSection === "evolution" && dialogItems[dialogIndex] === pokemon;
}

function handleDialogKey(event) {
  if (event.key === "ArrowLeft") moveDialog(-1);
  if (event.key === "ArrowRight") moveDialog(1);
}

for (const button of sectionButtons) {
  button.addEventListener("click", () => showSection(button.dataset.section));
}
previousButton.addEventListener("click", () => moveDialog(-1));
nextButton.addEventListener("click", () => moveDialog(1));
closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("keydown", handleDialogKey);
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

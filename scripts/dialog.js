// Diese Elemente gehören zum Detailfenster in index.html. Wir verwenden sie für jedes Pokémon wieder.
const dialog = document.querySelector('[data-id="dialog"]');
const dialogImage = dialog.querySelector('[data-id="dialog-image"]');
const previousButton = dialog.querySelector('[data-id="prev-button"]');
const nextButton = dialog.querySelector('[data-id="next-button"]');
const closeButton = dialog.querySelector('[data-id="close-dialog-button"]');
const sectionButtons = dialog.querySelectorAll("[data-section]");
const details = dialog.querySelector("#details");

// Das Fenster merkt sich die angezeigte Liste, die Position darin und den geöffneten Reiter.
let dialogItems = [];
let dialogIndex = 0;
let activeSection = "stats";

// Nach einer Suche blättern die Pfeile nur durch die Treffer. Bei einem einzelnen Treffer entfallen sie.
function openDetails(items, index) {
  dialogItems = items;
  dialogIndex = index;
  activeSection = "stats";
  const singleResult = items.length < 2;
  previousButton.hidden = singleResult;
  nextButton.hidden = singleResult;
  renderDialog();
  dialog.showModal();
}

// Der erste Typ bestimmt über data-type die Hintergrundfarbe. Das Bild und die Werte wechseln mit der Karte.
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

// Ein Schritt nach der letzten Karte führt zur ersten. Rückwärts funktioniert es genauso.
function moveDialog(step) {
  dialogIndex += step;
  if (dialogIndex >= dialogItems.length) dialogIndex = 0;
  if (dialogIndex < 0) dialogIndex = dialogItems.length - 1;
  renderDialog();
}

// aria-pressed kennzeichnet den gewählten Reiter für Vorleseprogramme und für die farbige Linie im CSS.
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

// Nur die Entwicklungskette braucht zusätzliche Daten. Bei einem Fehler lässt sich dieser Abruf wiederholen.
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

// Nach schnellem Weiterblättern dürfen verspätete Antworten die neue Karte nicht überschreiben.
function isCurrentEvolution(pokemon) {
  return dialog.open && activeSection === "evolution" && dialogItems[dialogIndex] === pokemon;
}

// Pfeiltasten und Schaltflächen benutzen dieselbe Funktion. −1 geht zurück, 1 geht vor.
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

// Ein Klick neben den Inhalt trifft den Dialog selbst. Die Escape-Taste verarbeitet der Browser.
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

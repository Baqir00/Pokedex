function titleCase(text) {
  const words = text.split("-");
  const result = [];
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    result.push(word.charAt(0).toUpperCase() + word.slice(1));
  }
  return result.join(" ");
}

function pokemonName(name) {
  if (Object.hasOwn(specialNames, name)) return specialNames[name];
  return titleCase(name);
}

function escapeHtml(text) {
  return text.replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

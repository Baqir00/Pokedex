// Jede Zeichnung gehört zu einem Typ. Die Farben stehen in cards.css.
const typePaths = {
  grass: "M20.9 2.2C16 5.3 7 1.8 3.2 10.1a8.6 8.6 0 0 0 1.4 9.1L9 14.8l.4-4.9 1.3 3.5 6-5.8-4.4 6.7 3.9.4-5.4 1.5-4.5 4.5c4.2 2.7 10.4 1.4 13-2.7 3.1-5 1-10.1 1.6-15.8Z",
  fire: "M11 1c1.7 6.5-5.7 8-3.9 12.2-1.6-1.2-2-2.8-1.7-4.4C-.1 15.4 4.1 22 11.6 23c-3.3-2.7-1.7-5.1 1.1-8 .3 2.2 1.5 2.6 1.5 4.1.8-.5 1.3-1.3 1.5-2.3.8 2.9-.5 4.6-2 6.1 7.3-1.2 10.3-10.3 3-16.5.4 2.5-.4 3.7-1.1 4.2C16 6.5 14.2 3.4 11 1Z",
  water: "M12 1C9 6.1 4 11.3 4 15a8 8 0 0 0 16 0c0-3.7-5-8.9-8-14Zm-5.7 13c1.4 3.7 4 5.4 8.7 5.2-4.2 3.5-9.4.4-8.7-5.2Z",
  poison: "M12 1C6 1 1 5.2 1 11c0 3.1 1.5 5.8 4 7.7V21a2 2 0 0 0 4 0h1a2 2 0 0 0 4 0h1a2 2 0 0 0 4 0v-2.3c2.5-1.9 4-4.6 4-7.7C23 5.2 18 1 12 1Zm0 5a6.6 5.4 0 1 1 0 10.8A6.6 5.4 0 1 1 12 6Z",
  flying: "M23 2C17 6.1 2 4.2 1.5 14.2 1 21.3 8.8 24 14 20l-5-.8c4.2-.3 7.5-1.5 9.1-4.6l-7.5 1.2c5-1.6 9.2-3.6 10-7.1l-9.8 3.6C16.5 8.8 22.1 7 23 2Z",
  bug: "m5 2 2-1 3.2 3h3.6L17 1l2 1-2.7 3.6 1.4 2.1-5.7 3.5-5.7-3.5 1.4-2.1ZM5 9l5.8 3.8V23C3.2 21.3.6 14.6 5 9Zm14 0-5.8 3.8V23C20.8 21.3 23.4 14.6 19 9Z",
  normal: "M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22Zm0 5a6 6 0 1 1 0 12 6 6 0 1 1 0-12Z",
  electric: "M10 1h10l-6 8h6L7 24l3-10H4Z",
  ground: "M1 21 9 3h6l8 18h-7L10 8 5 21Zm6 0 3-8 3.5 8Z",
  fairy: "m12 0 3 6 6-2-2 6 5 2-5 3 2 6-6-2-3 5-3-5-6 2 2-6-5-3 5-2-2-6 6 2Zm0 7-2 3-3 2 3 2 2 3 2-3 3-2-3-2Z",
  fighting: "M2 9a2 2 0 0 1 4 0v3h1V5a1.8 1.8 0 0 1 3.6 0v5h1V3a1.8 1.8 0 0 1 3.6 0v7h1V5a1.6 1.6 0 0 1 3.2 0v6h1V8a1.6 1.6 0 0 1 3.2 0v6L18 22H8l-6-6Z",
  psychic: "M17 21C7 26-2 16 2.4 7.8 7-1 20-1 22 9c2.5 10.7-12 15-15 6C5 8 15 4 17 10c1.5 4.5-4 7-6 3a2 2 0 1 0 0-2c-4 5 5 8 7.4 2.5C22 4 8 1 5 10c-2.1 7.5 5 12 12 11Z",
  rock: "M1 17V9l6-6h10L7 15l-4 4Zm4 3L19 4l4 10-10 7Zm10 2 8-6v4Z",
  steel: "M6 2h12l6 10-6 10H6L0 12Zm6 4a6 6 0 1 0 0 12 6 6 0 1 0 0-12Z",
  ice: "M10.5 1h3v8.4L21 5l1.5 2.6L15 12l7.5 4.4L21 19l-7.5-4.4V23h-3v-8.4L3 19l-1.5-2.6L9 12 1.5 7.6 3 5l7.5 4.4ZM5 2l4 1v4L5 5Zm14 0v3l-4 2V3ZM5 22v-3l4-2v4Zm14 0-4-1v-4l4 2Z",
  ghost: "M12 2C5 2 1 7 1 13c0 6 5 10 11 10l10-2-2-3c2-2 3-4 3-6C23 6 18 2 12 2Zm-6 8 4 2c0 3-5 3-4-2Zm12 0-4 2c0 3 5 3 4-2Z",
  dragon: "M2 14C0 7 7 0 15 2l-3 3 6-1-2 4 7 4-3 5-7-2 3-2-5-1-3 4 8 2 3 4H9C4 22 1 19 2 14Zm11-6 2 2-4-1Z",
  dark: "M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22ZM8 5a8 8 0 1 1 0 14A9 9 0 0 0 8 5Z",
};

function isKnownType(type) {
  return typeof type === "string" && Object.hasOwn(typePaths, type);
}

// Auf der Karte reicht das Symbol. Im Detailfenster steht der Typ auch als Text daneben.
function getTypesTemplate(types, showNames = false) {
  let typesHTML = "";
  for (const type of types) {
    const icon = getTypeIconTemplate(type);
    if (showNames) {
      typesHTML += `<span>${icon} ${titleCase(type)}</span>`;
    } else {
      typesHTML += icon;
    }
  }
  return typesHTML;
}

function getTypeIconTemplate(type) {
  const name = titleCase(type);
  return `<svg class="type-icon" data-type="${type}" role="img" aria-label="${name}" viewBox="0 0 24 24">
    <title>${name}</title>
    <path d="${typePaths[type]}" fill-rule="evenodd"/>
  </svg>`;
}

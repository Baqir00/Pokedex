const statNames = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];

// Restore symbols and punctuation missing from API names such as "nidoran-f".
const specialNames = {
  "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "mr-mime": "Mr. Mime",
  "mime-jr": "Mime Jr.", "mr-rime": "Mr. Rime", "type-null": "Type: Null",
  farfetchd: "Farfetch’d", sirfetchd: "Sirfetch’d", flabebe: "Flabébé",
  "ho-oh": "Ho-Oh", "porygon-z": "Porygon-Z", "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o", "kommo-o": "Kommo-o", "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao", "ting-lu": "Ting-Lu", "chi-yu": "Chi-Yu",
};

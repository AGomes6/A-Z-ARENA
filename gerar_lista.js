const fs = require("fs");
let src = fs.readFileSync("themes_db.js", "utf8").replace("const THEMES_DB = ", "return ");
const THEMES_DB = new Function(src)();

function slugify(str) {
  return str
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const map = {
  "Doces": "doces",
  "Salgados": "salgados",
  "Filmes": "filmes",
  "Artistas & Bandas": "artistas"
};

let out = "";
for (const theme of Object.keys(THEMES_DB)) {
  const folder = map[theme];
  out += `\n## ${theme}  (pasta: assets/images/${folder}/)\n`;
  for (const letter of Object.keys(THEMES_DB[theme].items)) {
    out += `\n### Letra ${letter}\n`;
    for (const opt of THEMES_DB[theme].items[letter]) {
      const file = `${folder}/${slugify(opt.nome)}.jpg`;
      out += `- [ ] ${opt.nome}  →  \`${file}\`\n`;
    }
  }
}

fs.writeFileSync("LISTA_IMAGENS.md", out);
console.log("✅ Lista gerada em LISTA_IMAGENS.md");
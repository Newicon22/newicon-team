// Copia le istruzioni dei personaggi da agenti/*.md in api/src/persone.json.
// Uso: node scripts/genera-persone.js
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const mappa = { direttore: "direttore-commerciale.md", amministrativo: "amministrativo.md", social: "social-media-manager.md" };
const out = {};
for (const [k, f] of Object.entries(mappa)) {
  const md = fs.readFileSync(path.join(root, "agenti", f), "utf8");
  const nome = md.match(/^# (.+?) –/m)[1];
  const istr = md.split("## Istruzioni (prompt di sistema)")[1].trim();
  out[k] = { nome, istruzioni: istr };
}
fs.writeFileSync(path.join(root, "api", "src", "persone.json"), JSON.stringify(out, null, 2) + "\n");
console.log("ok:", Object.keys(out).join(", "));

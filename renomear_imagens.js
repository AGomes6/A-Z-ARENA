const fs = require("fs");
const path = require("path");

const DOCES_DIR = path.join(__dirname, "assets/images/doces");
const SALGADOS_DIR = path.join(__dirname, "assets/images/salgados");
const THEMES_DB_FILE = path.join(__dirname, "themes_db.js");

function slugify(str) {
  return str
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function loadThemesDB() {
  const content = fs.readFileSync(THEMES_DB_FILE, "utf8");
  const cleaned = content.replace("const THEMES_DB = ", "return ");
  return new Function(cleaned)();
}

function getExpectedNames(themeName, themesDB) {
  const theme = themesDB[themeName];
  if (!theme) return [];
  const names = [];
  for (const letter of Object.keys(theme.items)) {
    for (const opt of theme.items[letter]) {
      names.push({ original: opt.nome, expectedFile: slugify(opt.nome) + ".jpg" });
    }
  }
  return names;
}

function listActualFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.toLowerCase().endsWith(".jpg") || f.toLowerCase().endsWith(".png"))
    .map(f => f.toLowerCase());
}

function buildRenameMap(expectedList, actualFiles) {
  const renameMap = [];
  const usedActual = new Set();
  for (const exp of expectedList) {
    let match = actualFiles.find(f => f.toLowerCase() === exp.expectedFile.toLowerCase());
    if (match && !usedActual.has(match)) {
      renameMap.push({ from: match, to: exp.expectedFile, reason: "exato", item: exp.original });
      usedActual.add(match); continue;
    }
    match = actualFiles.find(f => {
      const stem = path.parse(f).name.toLowerCase();
      const expStem = exp.expectedFile.replace(".jpg", "").toLowerCase();
      return stem.includes(expStem) || expStem.includes(stem);
    });
    if (match && !usedActual.has(match)) {
      renameMap.push({ from: match, to: exp.expectedFile, reason: "parcial", item: exp.original });
      usedActual.add(match); continue;
    }
    const keywords = exp.original.toLowerCase().split(/[\s\-]+/).filter(w => w.length > 2);
    match = actualFiles.find(f => {
      const stem = path.parse(f).name.toLowerCase();
      return keywords.some(kw => stem.includes(kw));
    });
    if (match && !usedActual.has(match)) {
      renameMap.push({ from: match, to: exp.expectedFile, reason: "palavra-chave", item: exp.original });
      usedActual.add(match); continue;
    }
    renameMap.push({ from: null, to: exp.expectedFile, reason: "FALTANDO", item: exp.original });
  }
  return renameMap;
}

console.log("🔄 Carregando banco de temas...");
const themesDB = loadThemesDB();
const docesExpected = getExpectedNames("Doces", themesDB);
const salgadosExpected = getExpectedNames("Salgados", themesDB);
console.log(`📋 Esperados Doces: ${docesExpected.length}`);
console.log(`📋 Esperados Salgados: ${salgadosExpected.length}`);

const docesActual = listActualFiles(DOCES_DIR);
const salgadosActual = listActualFiles(SALGADOS_DIR);
console.log(`📁 Arquivos em doces/: ${docesActual.length}`);
console.log(`📁 Arquivos em salgados/: ${salgadosActual.length}`);

console.log("\n🧠 Mapeando renomeações (Doces)...");
const docesMap = buildRenameMap(docesExpected, docesActual);
console.log("🧠 Mapeando renomeações (Salgados)...");
const salgadosMap = buildRenameMap(salgadosExpected, salgadosActual);

function printReport(map, folder) {
  let exact = 0, partial = 0, keyword = 0, missing = 0;
  for (const m of map) {
    if (m.reason === "exato") exact++;
    else if (m.reason === "parcial") partial++;
    else if (m.reason === "palavra-chave") keyword++;
    else missing++;
  }
  console.log(`\n📊 RELATÓRIO ${folder.toUpperCase()}: exatos=${exact} parciais=${partial} palavra-chave=${keyword} faltando=${missing}`);
  const toRename = map.filter(m => m.from && m.from !== m.to);
  if (toRename.length > 0) {
    console.log(`🔧 Serão renomeados (${toRename.length}):`);
    for (const m of toRename) console.log(`   ${m.from} → ${m.to} (${m.reason}: ${m.item})`);
  }
  const notUsed = docesActual.filter(f => !docesMap.some(m => m.from === f));
  if (notUsed.length > 0) {
    console.log(`🗂️  Arquivos extras não mapeados (${notUsed.length}):`);
    for (const f of notUsed) console.log(`   ${f}`);
  }
}
printReport(docesMap, "doces");
printReport(salgadosMap, "salgados");

console.log("\n✅ Mapeamento concluído. Para executar o renomeio, remova o comentário da seção abaixo.");

// ============================================================
// EXECUÇÃO DO RENOMEIO (AGORA ATIVA)
// ============================================================
const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question("\n❓ Confirmar renomeação? (s/N): ", (answer) => {
  if (answer.toLowerCase() !== "s") {
    console.log("❌ Cancelado.");
    rl.close();
    process.exit(0);
  }
  
  let renamed = 0;
  for (const m of docesMap) {
    if (m.from && m.from !== m.to) {
      const src = path.join(DOCES_DIR, m.from);
      const dst = path.join(DOCES_DIR, m.to);
      try {
        if (fs.existsSync(dst)) {
          console.log(`⚠️  Destino já existe, pulando: ${m.to}`);
        } else {
          fs.renameSync(src, dst);
          console.log(`✅ ${m.from} → ${m.to}`);
          renamed++;
        }
      } catch (e) {
        console.error(`❌ Erro: ${m.from} → ${e.message}`);
      }
    }
  }
  
  for (const m of salgadosMap) {
    if (m.from && m.from !== m.to) {
      const src = path.join(SALGADOS_DIR, m.from);
      const dst = path.join(SALGADOS_DIR, m.to);
      try {
        if (fs.existsSync(dst)) {
          console.log(`⚠️  Destino já existe, pulando: ${m.to}`);
        } else {
          fs.renameSync(src, dst);
          console.log(`✅ ${m.from} → ${m.to}`);
          renamed++;
        }
      } catch (e) {
        console.error(`❌ Erro: ${m.from} → ${e.message}`);
      }
    }
  }
  
  console.log(`\n🎉 Concluído! ${renamed} arquivos renomeados.`);
  rl.close();
});
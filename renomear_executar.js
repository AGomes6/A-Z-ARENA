const fs = require("fs");
const path = require("path");

const DOCES_DIR = path.join(__dirname, "assets/images/doces");
const SALGADOS_DIR = path.join(__dirname, "assets/images/salgados");

function slugify(str) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// Mapeamentos já descobertos (copiar da saída anterior)
// Doces renomeações (from -> to)
const docesRename = [
  ["fondue.jpg","fondue-de-chocolate.jpg"],
  ["ferreiro-rocher.jpg","ferrero-rocher.jpg"],
  ["gelato_scoops_in_waffle_bowl_70866585_4k.jpg","gelato.jpg"],
  ["halls_candy_pack_on_table_e1b8a4b5_4k.jpg","halls.jpg"],
  ["hershey.jpg","hershey-s.jpg"],
  ["spiced_ginger_drink_on_table_573e77c3_4k.jpg","ice-cream-sorvete.jpg"],
  ["jelly_beans_spilling_from_dish_1073df9d_4k.jpg","jelly-beans.jpg"],
  ["kitkat_chocolate_wafer_on_table_56f8dc78_4k.jpg","kitkat.jpg"],
  ["kinder_ovo_chocolate_on_table_dd4bbce8_4k.jpg","kinder-bueno.jpg"],
  ["laka_white_chocolate_bar_on_743b6956_4k.jpg","laka.jpg"],
  ["look_rolled_wafer_sticks_photogr…_e52c78d5_4k.jpg","look.jpg"],
  ["passion_fruit_mousse_in_glass_53025fbe_4k.jpg","mousse-de-maracuja.jpg"],
  ["macarons_served_on_ceramic_plate_648567d3_4k.jpg","macaron.jpg"],
  ["chocolate_strawberry_milkshake_o…_26a14840_4k.jpg","milkshake.jpg"],
  ["nutella_jar_on_wooden_table_b45b26c7_4k.jpg","nutella.jpg"],
  ["ouro_branco_bonbons_on_plate_ec12014d_4k.jpg","ouro-branco.jpg"],
  ["oreo_cookies_on_wooden_table_801000be_4k.jpg","oreo.jpg"],
  ["raffaello_truffles_on_plate_acde9a5c_4k.jpg","raffaello.jpg"],
  ["ice_cream_sundae_on_table_c67651f5_4k.jpg","sundae.jpg"],
  ["tiramisu_slice_on_ceramic_plate_23fe49db_4k.jpg","tiramisu.jpg"],
  ["twix_caramel_cookie_bars_7ea63663_4k.jpg","twix.jpg"],
  ["werther's_original_candies_on_table_a3a30d57_4k.jpg","werther-s-original.jpg"],
  ["yakult_bottle_on_wooden_table_0b7ba63b_4k.jpg","yakult.jpg"],
  ["greek_yogurt_with_honey_berries_f56e4e40_4k.jpg","yogurt-frozen.jpg"],
  ["zabaione_served_with_berries_b5cfa276_4k.jpg","zabaione.jpg"]
];

const salgadosRename = [
  // Salgados mapeados - inserir aqui os mapeamentos do salgados
  // Serão listados se rodar o script novamente
];

// ============================================================
// RENOMEAR DOCES
// ============================================================
console.log("🔄 Renomeando doces...");
let renamed = 0;
for (const [from, to] of docesRename) {
  const src = path.join(DOCES_DIR, from);
  const dst = path.join(DOCES_DIR, to);
  try {
    if (fs.existsSync(dst)) {
      console.log(`⚠️  Pulando (já existe): ${to}`);
    } else {
      fs.renameSync(src, dst);
      console.log(`✅ ${from} → ${to}`);
      renamed++;
    }
  } catch (e) {
    console.error(`❌ Erro ${from}: ${e.message}`);
  }
}
console.log(`\n📝 Doces: ${renamed} renomeados.`);

// ============================================================
// RENOMEAR SALGADOS (se houver)
// ============================================================
console.log("🔄 Renomeando salgados...");
let renamed2 = 0;
// Inserir mapeamentos de salgados aqui se necessário
console.log("ℹ️  Nenhum mapeamento de salgados inserido manualmente.");
console.log(`\n📝 Total renomeado: ${renamed + renamed2}.`);
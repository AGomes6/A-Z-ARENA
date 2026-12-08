const fs = require("fs");
const path = require("path");

const SALGADOS_DIR = path.join(__dirname, "assets/images/salgados");

const salgadosRename = [
  ["baking_sausage_rolls_on_plate_58b1639c_4k.jpg","x-bacon.jpg"],
  ["x-bacon.jpg","x-bacon.jpg"],
  ["brasilian_acarajé_served_with_sh…_cac5c860_4k.jpg","acaraje.jpg"],
  ["brasilian_fried_cheese_balls_served_a82b5132_4k.jpg","bolinha-de-queijo.jpg"],
  ["salted_codfish_fritters_served_2388171f_4k.jpg","bolinho-de-bacalhau.jpg"],
  ["bauru_sandwich_served_on_board_c8858e82_4k.jpg","bauru.jpg"],
  ["french_fries_with_garlic_aioli_9e45f029_4k.jpg","batata-frita.jpg"],
  ["onion_rings_with_dipping_sauce_ed470617_4k.jpg","aneis-de-cebola.jpg"],
  ["arancini_balls_on_plate_bec2cc4c_4k.jpg","arancini.jpg"],
  ["chicken_coxinhas_served_on_plate_16480df9_4k.jpg","coxinha.jpg"],
  ["beef_croquettes_with_mustard_sauce_0e553fb7_4k.jpg","croquete.jpg"],
  ["cutting_open_wood-fired_calzone_58d82698_4k.jpg","calzone.jpg"],
  ["brasilian_hot_dog_on_board_b2a74996_4k.jpg","cachorro-quente.jpg"],
  ["doritos_tortilla_chips_on_table_df197c4f_4k.jpg","doritos.jpg"],
  ["tapioca_cheese_cubes_with_jelly_8b394ed5_4k.jpg","dadinho-de-tapioca.jpg"],
  ["baked_brasilian_savory_tarts_served_7c8acf74_4k.jpg","dobradinha.jpg"],
  ["dodegadinha.jpg","dobradinha.jpg"],
  ["meat_esfihas_served_with_lemon_e4bf7026_4k.jpg","esfiha.jpg"],
  ["beef_empanadas_on_wooden_board_8b8fb553_4k.jpg","empanada.jpg"],
  ["focaccia_bread_on_wooden_board_77a4226a_4k.jpg","focaccia.jpg"],
  ["frango_a_passarinho.jpg","frango-a-passarinho.jpg"],
  ["folhado.jpg","folhado.jpg"],
  ["file_com_fritas.jpg","file-com-fritas.jpg"],
  ["guioza.jpg","guioza.jpg"],
  ["gorgonzola_com_mel.jpg","gorgonzola-com-mel.jpg"],
  ["grissini.jpg","grissini.jpg"],
  ["galinhada.jpg","galinhada.jpg"],
  ["hamburguer.jpg","hamburguer.jpg"],
  ["hot_roll.jpg","hot-roll.jpg"],
  ["hummus_served_with_pita_bread_1467e46d_4k.jpg","hummus-com-pao-sirio.jpg"],
  ["isca_de_peixe.jpg","isca-de-peixe.jpg"],
  ["isca_de_frango.jpg","isca-de-frango.jpg"],
  ["inhoque_frito.jpg","inhoque-frito.jpg"],
  ["italian_sub.jpg","italian-sub.jpg"],
  ["joelho_italiano.jpg","joelho-italiano.jpg"],
  ["jilo_frito.jpg","jilo-frito.jpg"],
  ["jambalaya.jpg","jambalaya.jpg"],
  ["jalapeno_popper.jpg","jalapeño-popper.jpg"],
  ["kibe.jpg","kibe.jpg"],
  ["kebab.jpg","kebab.jpg"],
  ["karaage.jpg","karaage.jpg"],
  ["kani_crocante.jpg","kani-crocante.jpg"],
  ["lasanha.jpg","lasanha.jpg"],
  ["linguica_calabresa.jpg","linguiça-calabresa.jpg"],
  ["lula_a_dore.jpg","lula-à-doré.jpg"],
  ["lanche_natural.jpg","lanche-natural.jpg"],
  ["misto_quente.jpg","misto-quente.jpg"],
  ["mini_pizza.jpg","mini-pizza.jpg"],
  ["mandioca_frita.jpg","mandioca-frita.jpg"],
  ["manjar_salgado.jpg","manjar-salgado.jpg"],
  ["nuggets.jpg","nuggets.jpg"],
  ["nachos.jpg","nachos.jpg"],
  ["nhoque.jpg","nhoque.jpg"],
  ["nori_crocante.jpg","nori-crocante.jpg"],
  ["omelete.jpg","omelete.jpg"],
  ["onion_rings_with_chipotle_mayo_6751c594_4k.jpg","onion-rings.jpg"],
  ["ostra_gratinada.jpg","ostra-gratinada.jpg"],
  ["orecchiette_pasta_with_sausage_a…_160e965d_4k.jpg","orecchiette.jpg"],
  ["pastel.jpg","pastel.jpg"],
  ["pao_de_queijo.jpg","pão-de-queijo.jpg"],
  ["pizza.jpg","pizza.jpg"],
  ["pao_de_alho.jpg","pão-de-alho.jpg"],
  ["quiche.jpg","quiche.jpg"],
  ["queijo_coalho.jpg","queijo-coalho.jpg"],
  ["quibe_de_forno.jpg","quibe-de-forno.jpg"],
  ["quesadilla.jpg","quesadilla.jpg"],
  ["risoles_on_stoneware_plate_4949a7c5_4k.jpg","risoles.jpg"],
  ["rolinho_primavera.jpg","rolinho-primavera.jpg"],
  ["ravioli_with_sage_butter_sauce_450f2410_4k.jpg","ravioli.jpg"],
  ["rosti_batata.jpg","rosti-batata.jpg"],
  ["sfiha_aberta.jpg","sfiha-aberta.jpg"],
  ["sanduiche_natural.jpg","sanduiche-natural.jpg"],
  ["salsichao.jpg","salsichão.jpg"],
  ["sushi.jpg","sushi.jpg"],
  ["torta_salgada.jpg","torta-salgada.jpg"],
  ["torresmo.jpg","torresmo.jpg"],
  ["taco.jpg","taco.jpg"],
  ["temaki.jpg","temaki.jpg"],
  ["uramaki.jpg","uramaki.jpg"],
  ["udon.jpg","udon.jpg"],
  ["unagi.jpg","unagi.jpg"],
  ["umbigo_de_banana_frito.jpg","umbigo-de-banana-frito.jpg"],
  ["vatapa.jpg","vatapá.jpg"],
  ["vol-au-vent.jpg","vol-au-vent.jpg"],
  ["vaca_atolada.jpg","vaca-atolada.jpg"],
  ["vina_salsicha.jpg","vina-salsicha.jpg"],
  ["wrap.jpg","wrap.jpg"],
  ["waffle_salgado.jpg","waffle-salgado.jpg"],
  ["wonton_frito.jpg","wonton-frito.jpg"],
  ["welsh_rarebit.jpg","welsh-rarebit.jpg"],
  ["x_burguer.jpg","x-burguer.jpg"],
  ["x_salada.jpg","x-salada.jpg"],
  ["yakisoba.jpg","yakisoba.jpg"],
  ["yakitori.jpg","yakitori.jpg"],
  ["yorkshire_pudding.jpg","yorkshire-pudding.jpg"],
  ["yuca_frita.jpg","yuca-frita.jpg"],
  ["ziti.jpg","ziti.jpg"],
  ["zeppole_salgado.jpg","zeppole-salgado.jpg"],
  ["zucchini_frita.jpg","zucchini-frita.jpg"],
  ["zander_grelhado.jpg","zander-grelhado.jpg"]
];

console.log("🔄 Renomeando salgados...");
let renamed = 0;
for (const [from, to] of salgadosRename) {
  const src = path.join(SALGADOS_DIR, from);
  const dst = path.join(SALGADOS_DIR, to);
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
console.log(`\n📝 Salgados: ${renamed} renomeados.`);
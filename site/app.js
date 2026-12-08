const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

// Estado Global do Jogo
let state = {
  themeName: "",
  isCustomTheme: false,
  letterIdx: 0,
  selections: {}, // { A: "Açaí", B: "Brigadeiro" }
  cutTarget: 16,
  finalists: [],
  roundPool: [],
  nextRoundPool: [],
  matchIndex: 0,
  semifinalists: [],
  runnerUp: null,
  champion: null
};
// Resolve o caminho da imagem de um item.
// Se o item tiver img definido no banco, usa-o. Caso contrário,
// monta o caminho por convenção: assets/images/<tema>/<slug>.jpg
const THEME_FOLDER = {
  "Doces": "doces",
  "Salgados": "salgados",
  "Filmes": "filmes",
  "Artistas & Bandas": "artistas"
};

function slugify(str) {
  return str
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function resolveImg(themeName, opt) {
  if (opt.img) return opt.img;
  const folder = THEME_FOLDER[themeName];
  if (!folder) return "assets/placeholders/placeholder.svg";
  return `assets/images/${folder}/${slugify(opt.nome)}.jpg`;
}

// Inicialização da Tela de Temas
function initThemes() {
  const grid = document.getElementById("themeGrid");
  grid.innerHTML = "";
  Object.keys(THEMES_DB).forEach(theme => {
    const card = document.createElement("div");
    card.className = "theme-card";
    card.innerHTML = `
      <span class="theme-icon">${THEMES_DB[theme].icon}</span>
      <div class="theme-title">${theme}</div>
    `;
    card.onclick = () => startGame(theme, false);
    grid.appendChild(card);
  });
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function startCustomTheme() {
  const val = document.getElementById("customThemeInput").value.trim();
  if (!val) return alert("Digite o nome do seu tema personalizado!");
  startGame(val, true);
}

function startGame(themeName, isCustom) {
  state = {
    themeName,
    isCustomTheme: isCustom,
    letterIdx: 0,
    selections: {},
    cutTarget: 16,
    finalists: [],
    roundPool: [],
    nextRoundPool: [],
    matchIndex: 0,
    semifinalists: [],
    runnerUp: null,
    champion: null
  };
  document.getElementById("headerThemeBadge").textContent = themeName;
  renderLetterStep();
  showScreen("screen-az");
}

// FASE A-Z
function renderLetterStep() {
  const letter = ALPHABET[state.letterIdx];
  const totalSelected = Object.keys(state.selections).length;

  document.getElementById("azStepText").textContent = `Letra ${state.letterIdx + 1} de 26`;
  document.getElementById("azCountText").textContent = `${totalSelected} selecionados`;
  document.getElementById("azProgressFill").style.width = `${((state.letterIdx) / 26) * 100}%`;

  document.getElementById("currentLetterBox").textContent = letter;
  document.getElementById("inlineLetter").textContent = letter;
  document.getElementById("customOptionInput").value = state.selections[letter] || "";
  document.getElementById("btnPrevLetter").style.visibility = state.letterIdx === 0 ? "hidden" : "visible";

  const grid = document.getElementById("optionsGrid");
  grid.innerHTML = "";

  if (!state.isCustomTheme && THEMES_DB[state.themeName]) {
    const opts = THEMES_DB[state.themeName].items[letter] || [];
    opts.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      const isPicked = state.selections[letter] === opt;
      if (isPicked) btn.style.borderColor = "var(--success)";

      // Resolve o caminho da imagem de um item.
      const imgPath = resolveImg(state.themeName, opt);

      btn.innerHTML = `
        <img src="${imgPath}" alt="${opt.nome}" loading="lazy" class="opt-img" onerror="this.onerror=null;this.src='assets/placeholders/placeholder.svg'">
        <span class="opt-name">${opt.nome}</span>
        <span class="tag-letter">${letter}</span>
      `;
      btn.onclick = () => selectOption(opt);
      grid.appendChild(btn);
    });
  } else {
    grid.innerHTML = `<div style="grid-column: 1/-1; color: var(--muted); font-size: 0.9rem; padding: 8px;">Tema livre: digite sua escolha favorita com a letra <b>${letter}</b> abaixo.</div>`;
  }
}

function selectOption(value) {
  const letter = ALPHABET[state.letterIdx];
  state.selections[letter] = value;
  advanceLetter();
}

function submitCustomOption() {
  const val = document.getElementById("customOptionInput").value.trim();
  if (!val) return;
  selectOption(val);
}

function skipLetter() {
  const letter = ALPHABET[state.letterIdx];
  delete state.selections[letter];
  advanceLetter();
}

function prevLetter() {
  if (state.letterIdx > 0) {
    state.letterIdx--;
    renderLetterStep();
  }
}

function advanceLetter() {
  if (state.letterIdx < 25) {
    state.letterIdx++;
    renderLetterStep();
  } else {
    prepareCutPhase();
  }
}
// FASE DE CORTE
function prepareCutPhase() {
  // Normaliza para {letter, name, img} (aceita objeto do banco ou string do tema livre)
  const entries = Object.entries(state.selections).map(([letter, opt]) => {
    const nome = typeof opt === "string" ? opt : opt.nome;
    const img = typeof opt === "string" ? null : opt.img;
    return { letter, name: nome, img };
  });

  if (entries.length < 2) {
    alert("Você precisa escolher pelo menos 2 itens para fazer um torneio!");
    state.letterIdx = 0;
    renderLetterStep();
    return;
  }

  if (entries.length >= 16) state.cutTarget = 16;
  else if (entries.length >= 8) state.cutTarget = 8;
  else if (entries.length >= 4) state.cutTarget = 4;
  else state.cutTarget = 2;

  state.finalists = entries;

  if (state.finalists.length === state.cutTarget) {
    startBracket();
  } else {
    renderCutScreen();
    showScreen("screen-cut");
  }
}

function renderCutScreen() {
  const diff = state.finalists.length - state.cutTarget;
  document.getElementById("cutInstruction").innerHTML =
    `Você selecionou <b>${state.finalists.length}</b> favoritos. Clique para eliminar mais <b>${diff}</b> e fechar o <b>Top ${state.cutTarget}</b>!`;

  const grid = document.getElementById("cutChipsGrid");
  grid.innerHTML = "";

  state.finalists.forEach((item, index) => {
    const chip = document.createElement("div");
    chip.className = "cut-chip";
    chip.innerHTML = `
      <span class="chip-letter">${item.letter}</span>
      <span class="chip-name">${item.name}</span>
      <span class="chip-del">✕</span>
    `;
    chip.onclick = () => {
      state.finalists.splice(index, 1);
      if (state.finalists.length === state.cutTarget) {
        startBracket();
      } else {
        renderCutScreen();
      }
    };
    grid.appendChild(chip);
  });
}

// FASE MATA-MATA
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function startBracket() {
  state.roundPool = shuffle(state.finalists);
  state.nextRoundPool = [];
  state.matchIndex = 0;
  state.semifinalists = [];
  renderMatch();
  showScreen("screen-bracket");
}

function getRoundLabel(poolSize) {
  if (poolSize === 16) return "Oitavas de Final";
  if (poolSize === 8) return "Quartas de Final";
  if (poolSize === 4) return "Semifinal";
  if (poolSize === 2) return "🔥 GRANDE FINAL";
  return `Top ${poolSize}`;
}

function renderMatch() {
  const totalMatches = state.roundPool.length / 2;
  const f0 = state.roundPool[state.matchIndex * 2];
  const f1 = state.roundPool[state.matchIndex * 2 + 1];

  document.getElementById("roundNameBadge").textContent = getRoundLabel(state.roundPool.length);
  document.getElementById("matchCounterTitle").textContent =
    state.roundPool.length === 2 ? "Decisão do Título" : `Duelo ${state.matchIndex + 1} de ${totalMatches}`;

  document.getElementById("f0Letter").textContent = f0.letter;
  document.getElementById("f0Name").textContent = f0.name;
  document.getElementById("f0Img").src = f0.img ? f0.img : resolveImg(state.themeName, { nome: f0.name });
  document.getElementById("f0Img").alt = f0.name;

  document.getElementById("f1Letter").textContent = f1.letter;
  document.getElementById("f1Name").textContent = f1.name;
  document.getElementById("f1Img").src = f1.img ? f1.img : resolveImg(state.themeName, { nome: f1.name });
  document.getElementById("f1Img").alt = f1.name;
}

function pickWinner(side) {
  const f0 = state.roundPool[state.matchIndex * 2];
  const f1 = state.roundPool[state.matchIndex * 2 + 1];
  const winner = side === 0 ? f0 : f1;
  const loser = side === 0 ? f1 : f0;

  if (state.roundPool.length === 4) {
    state.semifinalists.push(loser);
  }

  if (state.roundPool.length === 2) {
    state.runnerUp = loser;
    state.champion = winner;
    renderResultScreen();
    showScreen("screen-result");
    return;
  }

  state.nextRoundPool.push(winner);
  state.matchIndex++;

  if (state.matchIndex >= state.roundPool.length / 2) {
    state.roundPool = state.nextRoundPool;
    state.nextRoundPool = [];
    state.matchIndex = 0;
  }

  renderMatch();
}

// TELA DE RESULTADO & COMPARTILHAMENTO
function renderResultScreen() {
  document.getElementById("resThemeName").textContent = state.themeName;
  document.getElementById("resChampionName").textContent = `(${state.champion.letter}) ${state.champion.name}`;
  document.getElementById("resRunnerUp").textContent = state.runnerUp ? `(${state.runnerUp.letter}) ${state.runnerUp.name}` : "-";
  document.getElementById("resSemis").textContent =
    state.semifinalists.length ? state.semifinalists.map(s => s.name).join(" e ") : "-";

  // Foto do campeão na tela final
  const champImg = document.getElementById("resChampionImg");
  if (champImg) {
    champImg.src = state.champion.img ? state.champion.img : resolveImg(state.themeName, { nome: state.champion.name });
    champImg.alt = state.champion.name;
  }

  const recap = document.getElementById("recapList");
  recap.innerHTML = "";
  ALPHABET.forEach(letter => {
    const opt = state.selections[letter];
    if (opt) {
      const nome = typeof opt === "string" ? opt : opt.nome;
      const div = document.createElement("div");
      div.className = "recap-item";
      div.innerHTML = `<b>${letter}:</b> ${nome}`;
      recap.appendChild(div);
    }
  });
}

function copyTextSummary() {
  let text = `🏆 *A-Z ARENA — ${state.themeName.toUpperCase()}* 🏆\n\n`;
  text += `🥇 *CAMPEÃO:* (${state.champion.letter}) ${state.champion.name}\n`;
  if (state.runnerUp) text += `🥈 *Vice:* (${state.runnerUp.letter}) ${state.runnerUp.name}\n`;
  if (state.semifinalists.length) {
    text += `🥉 *Semis:* ${state.semifinalists.map(s => s.name).join(" • ")}\n`;
  }
  text += `\n📋 *Meus escolhidos de A a Z:*\n`;
  ALPHABET.forEach(l => {
    const raw = state.selections[l];
    if (raw) text += `${l}: ${typeof raw === "string" ? raw : raw.nome}\n`;
  });

  navigator.clipboard.writeText(text).then(() => {
    const toast = document.getElementById("toast");
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2600);
  });
}

function downloadShareCard() {
  const canvas = document.getElementById("shareCanvas");
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#141927");
  grad.addColorStop(1, "#090c14");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.strokeStyle = "#7c3aed";
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, 1008, 1278);

  ctx.fillStyle = "#06b6d4";
  ctx.font = "900 42px Outfit, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("⚡ A-Z ARENA • BATALHA DOS FAVORITOS", 540, 130);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "900 68px Outfit, sans-serif";
  ctx.fillText(state.themeName.toUpperCase(), 540, 220);

  ctx.fillStyle = "rgba(245, 158, 11, 0.16)";
  ctx.fillRect(90, 280, 900, 260);
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 4;
  ctx.strokeRect(90, 280, 900, 260);

  ctx.fillStyle = "#f59e0b";
  ctx.font = "800 32px Outfit, sans-serif";
  ctx.fillText("🏆 GRANDE CAMPEÃO", 540, 355);

  ctx.fillStyle = "#ffffff";
  ctx.font = "900 64px Outfit, sans-serif";
  ctx.fillText(`(${state.champion.letter}) ${state.champion.name}`, 540, 455);

  ctx.fillStyle = "#94a3b8";
  ctx.font = "700 30px Outfit, sans-serif";
  if (state.runnerUp) {
    ctx.fillText(`🥈 Vice: (${state.runnerUp.letter}) ${state.runnerUp.name}`, 540, 610);
  }

  ctx.textAlign = "left";
  ctx.font = "600 26px Outfit, sans-serif";
  const activeLetters = ALPHABET.filter(l => state.selections[l]);
  const half = Math.ceil(activeLetters.length / 2);

  activeLetters.forEach((letter, idx) => {
    const col = idx < half ? 110 : 570;
    const row = idx < half ? idx : idx - half;
    const y = 700 + row * 42;

    const raw = state.selections[letter];
    const nome = typeof raw === "string" ? raw : raw.nome;

    ctx.fillStyle = "#06b6d4";
    ctx.fillText(`${letter}:`, col, y);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(nome.slice(0, 22), col + 45, y);
  });

  const link = document.createElement("a");
  link.download = `az-arena-${state.themeName.toLowerCase().replace(/\s+/g, "-")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function resetGame() {
  document.getElementById("headerThemeBadge").textContent = "Escolha um Tema";
  showScreen("screen-themes");
}

initThemes();


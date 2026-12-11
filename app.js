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
  champion: null,
  locked: false, // fase A-Z: trava cliques/votos durante a exibição do resultado
  advanceTimer: null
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

// ----------------------------------------------------------------------------
// helpers de voto (percentuais locais em modo offline)
// ----------------------------------------------------------------------------
const VOTE_STORAGE_KEY = "az-arena-local-votes-v1";
const SUGGESTION_LIMIT_PER_DAY = 10;

function voteCountsKey(themeName, letter) {
  return `${slugify(themeName)}::${letter}`;
}

function loadLocalVoteCounts() {
  try {
    const raw = localStorage.getItem(VOTE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveLocalVoteCounts(counts) {
  try {
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(counts));
  } catch (e) {
    // armazenamento indisponível: segue apenas em memória
  }
}

function getLocalVoteCounts(themeName, letter) {
  const key = voteCountsKey(themeName, letter);
  const counts = loadLocalVoteCounts()[key] || {};
  return counts && typeof counts === "object" ? counts : {};
}

function bumpLocalVoteCount(themeName, letter, itemSlug) {
  const all = loadLocalVoteCounts();
  const key = voteCountsKey(themeName, letter);
  const counts = all[key] && typeof all[key] === "object" ? all[key] : {};
  counts[itemSlug] = (Number(counts[itemSlug]) || 0) + 1;
  all[key] = counts;
  saveLocalVoteCounts(all);
  return counts;
}

function getSuggestionCountToday() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const parsed = JSON.parse(localStorage.getItem("az-arena-suggestion-counts") || "{}");
    const entry = parsed[today];
    return entry && entry.date === today ? Number(entry.count) || 0 : 0;
  } catch (e) {
    return 0;
  }
}

function bumpSuggestionCount() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const parsed = JSON.parse(localStorage.getItem("az-arena-suggestion-counts") || "{}");
    parsed[today] = { date: today, count: (Number(parsed[today]?.count) || 0) + 1 };
    localStorage.setItem("az-arena-suggestion-counts", JSON.stringify(parsed));
  } catch (e) {
    // ignora se o armazenamento estiver indisponível
  }
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toast._hideTimer);
  toast._hideTimer = window.setTimeout(() => toast.classList.remove("show"), 2600);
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
  if (state.advanceTimer) {
    window.clearTimeout(state.advanceTimer);
    state.advanceTimer = null;
  }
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
    champion: null,
    locked: false,
    advanceTimer: null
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

  // limpa qualquer votação/temporizador pendente da letra anterior
  if (state.advanceTimer) {
    window.clearTimeout(state.advanceTimer);
    state.advanceTimer = null;
  }
  state.locked = false;
  const stageWrap = document.querySelector("#screen-az .progress-wrap");
  if (stageWrap) stageWrap.classList.remove("voting-active");
  const choiceBox = document.getElementById("customChoiceResult");
  if (choiceBox) choiceBox.style.display = "none";
  const countdownWrap = document.getElementById("voteCountdownWrap");
  if (countdownWrap) countdownWrap.style.display = "none";
  const countdownBar = document.getElementById("voteCountdownBar");
  if (countdownBar) countdownBar.classList.remove("running");

  const currentSelection = state.selections[letter];
  const customInput = document.getElementById("customOptionInput");
  customInput.disabled = false;
  customInput.value = currentSelection ? itemNameOf(currentSelection) : "";
  const suggestCheckbox = document.getElementById("suggestCustomItem");
  if (suggestCheckbox) suggestCheckbox.checked = false;
  const customBtn = document.getElementById("btnCustomOption");
  if (customBtn) customBtn.disabled = false;
  const skipBtn = document.getElementById("btnSkipLetter");
  if (skipBtn) skipBtn.disabled = false;
  document.getElementById("btnPrevLetter").style.visibility = state.letterIdx === 0 ? "hidden" : "visible";
  document.getElementById("btnPrevLetter").disabled = false;

  // popula o seletor de letra do modal de sugestões (uma única vez)
  const suggestLetterSel = document.getElementById("suggestLetter");
  if (suggestLetterSel && !suggestLetterSel.dataset.filled) {
    ALPHABET.forEach(l => {
      const option = document.createElement("option");
      option.value = l;
      option.textContent = l;
      suggestLetterSel.appendChild(option);
    });
    suggestLetterSel.dataset.filled = "1";
  }

  const grid = document.getElementById("optionsGrid");
  grid.innerHTML = "";

  if (!state.isCustomTheme && THEMES_DB[state.themeName]) {
    const opts = THEMES_DB[state.themeName].items[letter] || [];
    opts.forEach(opt => {
      const btn = document.createElement("button");
      btn.className = "option-btn";
      btn.dataset.slug = slugify(opt.nome);
      const isPicked = currentSelection && itemNameOf(currentSelection) === opt.nome;
      if (isPicked) btn.classList.add("selected-winner");

      // Resolve o caminho da imagem de um item.
      const imgPath = resolveImg(state.themeName, opt);

      btn.innerHTML = `
        <img src="${imgPath}" alt="${opt.nome}" class="opt-img" onerror="this.onerror=null;this.src='assets/placeholders/placeholder.svg'">
        <span class="opt-name">${opt.nome}</span>
        <span class="tag-letter">${letter}</span>
        <div class="vote-progress-bar"></div>
        <span class="vote-percent-badge">0%</span>
      `;
      btn.onclick = () => selectOption(opt);
      grid.appendChild(btn);
    });
  } else {
    grid.innerHTML = `<div style="grid-column: 1/-1; color: var(--muted); font-size: 0.9rem; padding: 8px;">Tema livre: digite sua escolha favorita com a letra <b>${letter}</b> abaixo.</div>`;
  }
}

function itemNameOf(value) {
  return typeof value === "string" ? value : value.nome;
}

function computePercentages(voteCounts, optionSlugs) {
  const total = optionSlugs.reduce((sum, slug) => sum + (Number(voteCounts[slug]) || 0), 0);
  if (total <= 0) return optionSlugs.map(() => 0);
  const raw = optionSlugs.map(slug => ((Number(voteCounts[slug]) || 0) / total) * 100);
  const floors = raw.map(v => Math.floor(v));
  let remainder = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
  order.forEach(({ i }) => {
    if (remainder > 0) { floors[i] += 1; remainder -= 1; }
  });
  return floors;
}

function applyVotePercentages(optionSlugs, voteCounts) {
  const percentages = computePercentages(voteCounts, optionSlugs);
  document.getElementById("optionsGrid").querySelectorAll(".option-btn").forEach(btn => {
    const idx = optionSlugs.indexOf(btn.dataset.slug);
    if (idx === -1) return;
    const pct = percentages[idx];
    btn.classList.add("has-votes");
    const bar = btn.querySelector(".vote-progress-bar");
    if (bar) bar.style.width = `${pct}%`;
    const badge = btn.querySelector(".vote-percent-badge");
    if (badge) badge.textContent = `${pct}%`;
  });
  return percentages;
}

function lockLetterUI() {
  state.locked = true;
  document.getElementById("optionsGrid").querySelectorAll(".option-btn").forEach(btn => {
    btn.classList.add("voting-disabled");
    btn.disabled = true;
  });
  const customInput = document.getElementById("customOptionInput");
  if (customInput) customInput.disabled = true;
  const customBtn = document.getElementById("btnCustomOption");
  if (customBtn) customBtn.disabled = true;
  const skipBtn = document.getElementById("btnSkipLetter");
  if (skipBtn) skipBtn.disabled = true;
  const prevBtn = document.getElementById("btnPrevLetter");
  if (prevBtn) prevBtn.disabled = true;
}

async function revealVoteResult(optionSlugs, counts, wasCustomChoice) {
  applyVotePercentages(optionSlugs, counts);
  if (wasCustomChoice) {
    const choiceText = document.getElementById("customOptionInput").value.trim();
    const choiceBox = document.getElementById("customChoiceResult");
    const choiceValue = document.getElementById("customChoiceValue");
    if (choiceBox && choiceValue) {
      choiceValue.textContent = choiceText;
      choiceBox.style.display = "";
    }
  }
  const stageWrap = document.querySelector("#screen-az .progress-wrap");
  if (stageWrap) stageWrap.classList.add("voting-active");
  const countdownWrap = document.getElementById("voteCountdownWrap");
  const countdownBar = document.getElementById("voteCountdownBar");
  if (countdownWrap) countdownWrap.style.display = "";
  if (countdownBar) {
    countdownBar.classList.remove("running");
    void countdownBar.offsetWidth; // reinicia a animação CSS
    countdownBar.classList.add("running");
  }
  await new Promise(resolve => {
    state.advanceTimer = window.setTimeout(resolve, 3000);
  });
}

async function selectOption(value) {
  if (state.locked) return;
  const letter = ALPHABET[state.letterIdx];
  const itemName = itemNameOf(value);
  const themeName = state.themeName;
  const isCustomTheme = state.isCustomTheme;

  const opts = (!isCustomTheme && THEMES_DB[themeName] && THEMES_DB[themeName].items)
    ? THEMES_DB[themeName].items[letter] || []
    : [];
  const optionSlugs = opts.map(o => slugify(o.nome));
  const isOfficial = optionSlugs.includes(slugify(itemName));
  const alreadyVoted = state.selections[letter] &&
    itemNameOf(state.selections[letter]) === itemName;

  state.selections[letter] = value;
  lockLetterUI();

  document.getElementById("optionsGrid").querySelectorAll(".option-btn").forEach(btn => {
    btn.classList.toggle("selected-winner", btn.dataset.slug === slugify(itemName));
  });

  let counts = getLocalVoteCounts(themeName, letter);
  if (!alreadyVoted && !isCustomTheme && isOfficial) {
    if (window.AZFirebase && window.AZFirebase.ready && !window.AZFirebase.offline) {
      try {
        await window.AZFirebase.recordVote(themeName, letter, itemName);
        counts = (await window.AZFirebase.getVotes(themeName, letter)) || counts;
      } catch (e) {
        counts = bumpLocalVoteCount(themeName, letter, slugify(itemName));
      }
    } else {
      counts = bumpLocalVoteCount(themeName, letter, slugify(itemName));
    }
  }

  await revealVoteResult(optionSlugs, counts, !isOfficial && !isCustomTheme);
  advanceLetter();
}

function submitCustomOption() {
  if (state.locked) return;
  const input = document.getElementById("customOptionInput");
  const val = input.value.trim();
  if (!val) return;

  const letter = ALPHABET[state.letterIdx];
  const checkbox = document.getElementById("suggestCustomItem");
  if (checkbox && checkbox.checked) {
    if (getSuggestionCountToday() >= SUGGESTION_LIMIT_PER_DAY) {
      showToast("Limite de sugestões do dia atingido. Volte amanhã! 🙂");
    } else {
      bumpSuggestionCount();
      if (window.AZFirebase && !window.AZFirebase.offline) {
        window.AZFirebase.sendSuggestion("new_item", state.themeName, letter, val).catch(() => {});
      }
      showToast("Sugestão de item enviada! Obrigado 🙂");
    }
    checkbox.checked = false;
  }
  selectOption(val);
}

function skipLetter() {
  if (state.locked) return;
  const letter = ALPHABET[state.letterIdx];
  delete state.selections[letter];
  advanceLetter();
}

function prevLetter() {
  if (state.locked) return;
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

// ----------------------------------------------------------------------------
// MODAL DE SUGESTÕES
// ----------------------------------------------------------------------------
function openSuggestThemeModal() {
  const modal = document.getElementById("suggestModal");
  if (!modal) return;
  modal.style.display = "";
  const hint = document.getElementById("suggestModalHint");
  if (hint) hint.textContent = "Ex: Desenhos dos anos 2000, Times de Futebol, Animes... Se for item, informe tema e letra.";
  const typeTheme = document.querySelector('input[name="suggestType"][value="new_theme"]');
  if (typeTheme) typeTheme.checked = true;
  const letterSel = document.getElementById("suggestLetter");
  if (letterSel) letterSel.value = "";
  const input = document.getElementById("suggestInput");
  if (input) { input.value = ""; input.focus(); }
}

function closeSuggestModal() {
  const modal = document.getElementById("suggestModal");
  if (modal) modal.style.display = "none";
}

async function sendSuggestionFromModal() {
  const input = document.getElementById("suggestInput");
  const text = input ? input.value.trim() : "";
  if (!text) {
    showToast("Digite sua sugestão antes de enviar 🙂");
    return;
  }
  const typeEl = document.querySelector('input[name="suggestType"]:checked');
  const suggestionType = typeEl ? typeEl.value : "new_theme";
  const letterSel = document.getElementById("suggestLetter");
  const letter = letterSel ? letterSel.value : "";
  const themeForSuggestion = suggestionType === "new_item" ? (state.themeName || "Geral") : "Geral";

  if (getSuggestionCountToday() >= SUGGESTION_LIMIT_PER_DAY) {
    showToast("Limite de sugestões do dia atingido. Volte amanhã! 🙂");
    return;
  }
  bumpSuggestionCount();
  if (window.AZFirebase && !window.AZFirebase.offline) {
    await window.AZFirebase.sendSuggestion(
      suggestionType,
      themeForSuggestion,
      suggestionType === "new_item" ? letter : "",
      text
    );
  }
  showToast("Sugestão enviada! Em breve pode entrar no jogo. 🎉");
  closeSuggestModal();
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
    showToast("Copiado para a área de transferência!");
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

  let pngUrl;
  try {
    pngUrl = canvas.toDataURL("image/png");
  } catch (e) {
    showToast("Não foi possível gerar o card. Tente novamente.");
    return;
  }

  const fileName = `az-arena-${slugify(state.themeName)}.png`;
  const link = document.createElement("a");
  link.href = pngUrl;
  link.download = fileName;
  // anexa ao DOM: alguns navegadores ignoram o clique sem o elemento na página
  document.body.appendChild(link);
  link.click();
  link.remove();

  // fallback/dupla garantia no mobile: se o download não pegou, abre a imagem
  window.setTimeout(() => {
    try {
      const w = window.open(pngUrl, "_blank");
      if (!w) showToast("Card gerado! Segure a imagem para salvar.");
    } catch (e) {
      showToast("Card gerado! Segure a imagem para salvar.");
    }
  }, 600);

  showToast("Card gerado com sucesso! 📸");
}

/* ============================================================
   KORAV — BANNERS ALEATÓRIOS POR VISITA + CARROSSEL HOME
   Um banner diferente a cada carregamento (sem repetir a estampa
   entre carrossel, faixa e resultado na mesma página).
   ============================================================ */
(function koravRandomizeBanners() {
  const CAROUSEL_FILES = [
    "banner_400_tianlong_1200x400.png",
    "banner_400_synthesis_1200x400.png",
    "banner_400_vandal_1200x400.png",
    "banner_400_mystique_1200x400.png",
    "banner_400_soulless_1200x400.png",
    "banner_400_doom_1200x400.png",
    "banner_400_rebellion_1200x400.png",
    "banner_400_bellator_1200x400.png",
    "banner_400_sthenos_1200x400.png",
    "banner_400_virtualmuse_1200x400.png"
  ];
  const FAIXA_FILES = [
    "banner_faixa_baekho_1200x160.png",
    "banner_faixa_mystique_1200x160.png",
    "banner_faixa_soulless_1200x160.png",
    "banner_faixa_rebellion_1200x160.png",
    "banner_faixa_virtualmuse_1200x160.png"
  ];
  // SLOT 4/5 — verticais laterais (artes reais 160x600 em assets/banners/verticais/)
  const VERTICAL_DIR = "verticais/";
  const VERTICAL_FILES = [
    "banner_vert_bellator_160x600.png",
    "banner_vert_doom_160x600.png",
    "banner_vert_synthesis_160x600.png",
    "banner_vert_tianlong_160x600.png",
    "banner_vert_virtualmuse_160x600.png"
  ];
  const stamped = f =>
    f.replace("banner_400_", "").replace("banner_faixa_", "")
     .replace("banner_vert_", "").replace("banner_vertical_", "")
     .replace("_1200x400.png", "").replace("_1200x160.png", "")
     .replace("_320x1200.png", "").replace("_160x600.png", "")
     .replace("_160x600_placeholder.svg", "");

  function pick(pool, excludeStamp) {
    const ok = pool.filter(f => stamped(f) !== excludeStamp);
    return ok[Math.floor(Math.random() * ok.length)];
  }

  window.koravRandomizeBanners = function () {
    // 1) carrossel
    const carIdx = Math.floor(Math.random() * CAROUSEL_FILES.length);
    const carouselStamp = stamped(CAROUSEL_FILES[carIdx]);
    // 2) faixa (sem repetir estampa do carrossel)
    const faixaFile = pick(FAIXA_FILES, carouselStamp);
    const faixaStamp = stamped(faixaFile);
    // 3) resultado (sem repetir carrossel nem faixa)
    let resultFile = pick(CAROUSEL_FILES, carouselStamp);
    if (stamped(resultFile) === faixaStamp) resultFile = pick(CAROUSEL_FILES, faixaStamp);

    // aplica
    const track = document.getElementById("koravTrack");
    if (track) track.style.transform = `translateX(-${carIdx * 100}%)`;
    const dots = document.querySelectorAll("#koravDots button");
    dots.forEach((d, i) => d.classList.toggle("active", i === carIdx));

    const fitaImg = document.getElementById("koravFitaImg");
    if (fitaImg) {
      fitaImg.src = `assets/banners/${faixaFile}`;
      fitaImg.alt = "KORAV — " + faixaStamp.toUpperCase();
    }
    const resImg = document.getElementById("koravResultImg");
    if (resImg) {
      resImg.src = `assets/banners/${resultFile}`;
      resImg.alt = "KORAV — " + stamped(resultFile).toUpperCase();
    }

    // 4/5) verticais laterais — sorteio sem repetir estampa entre si nem com o carrossel
    const leftImg = document.getElementById("koravSideLeftImg");
    const rightImg = document.getElementById("koravSideRightImg");
    if (leftImg && VERTICAL_FILES.length) {
      let leftFile = pick(VERTICAL_FILES, carouselStamp);
      let guard = 0;
      while (stamped(leftFile) === "") leftFile = VERTICAL_FILES[Math.floor(Math.random() * VERTICAL_FILES.length)], guard++;
      if (guard > 50) leftFile = VERTICAL_FILES[0];
      if (leftImg) {
        leftImg.onerror = function () { this.onerror = null; this.src = `assets/banners/${VERTICAL_DIR}${VERTICAL_FILES[1] || VERTICAL_FILES[0]}`; };
        leftImg.src = `assets/banners/${VERTICAL_DIR}${leftFile}`;
        if (stamped(leftFile)) leftImg.alt = "KORAV — " + stamped(leftFile).toUpperCase();
      }
      if (rightImg) {
        let rightFile = pick(VERTICAL_FILES, stamped(leftFile));
        if (stamped(rightFile) === stamped(leftFile) && VERTICAL_FILES.length > 1) {
          rightFile = VERTICAL_FILES.find(f => stamped(f) !== stamped(leftFile)) || rightFile;
        }
        rightImg.onerror = function () { this.onerror = null; this.src = `assets/banners/${VERTICAL_DIR}${VERTICAL_FILES[0]}`; };
        rightImg.src = `assets/banners/${VERTICAL_DIR}${rightFile}`;
        if (stamped(rightFile)) rightImg.alt = "KORAV — " + stamped(rightFile).toUpperCase();
      }
    }
    // devolve o índice p/ o carrossel continuar a partir dele
    return carIdx;
  };
})();

/* ============================================================
   KORAV — CARROSSEL HOME (auto-rotate 5s, setas, dots, swipe, pause)
   ============================================================ */
(function koravCarouselInit() {
  const carousel = document.getElementById("koravCarousel");
  if (!carousel) return;

  const track = document.getElementById("koravTrack");
  const dotsWrap = document.getElementById("koravDots");
  const slides = track ? track.querySelectorAll(".korav-slide") : [];
  const total = slides.length;
  if (total <= 1) return;

  let idx = 0;
  let timer = null;
  let startX = 0;
  let isDragging = false;

  // cria dots
  slides.forEach((_, i) => {
    const btn = document.createElement("button");
    btn.setAttribute("aria-label", `Ir para slide ${i + 1}`);
    btn.setAttribute("role", "tab");
    if (i === 0) btn.classList.add("active");
    btn.onclick = () => go(i);
    dotsWrap.appendChild(btn);
  });
  const dots = dotsWrap.querySelectorAll("button");

  // SORTEIO POR VISITA: escolhe slide inicial + faixa + banner de resultado
  if (typeof window.koravRandomizeBanners === "function") {
    const picked = window.koravRandomizeBanners();
    if (typeof picked === "number") {
      idx = picked;
      update();
    }
  }
  function update() {
    track.style.transform = `translateX(-${idx * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle("active", i === idx));
    dots.forEach((d, i) => d.setAttribute("aria-selected", i === idx));
  }

  function go(i) {
    idx = (i + total) % total;
    update();
    resetTimer();
  }

  function next() { go(idx + 1); }
  function prev() { go(idx - 1); }

  // expõe para onclick inline
  window.koravNext = next;
  window.koravPrev = prev;

  function startTimer() {
    timer = setInterval(next, 5000);
  }
  function resetTimer() {
    clearInterval(timer);
    startTimer();
  }

  // pausa no hover/foco
  carousel.addEventListener("mouseenter", () => clearInterval(timer));
  carousel.addEventListener("focusin", () => clearInterval(timer));
  carousel.addEventListener("mouseleave", startTimer);
  carousel.addEventListener("focusout", startTimer);

  // swipe touch
  carousel.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
    isDragging = true;
    clearInterval(timer);
  }, { passive: true });

  carousel.addEventListener("touchmove", e => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    if (Math.abs(dx) > 40) {
      isDragging = false;
      dx > 0 ? prev() : next();
    }
  }, { passive: true });

  carousel.addEventListener("touchend", () => {
    isDragging = false;
    startTimer();
  });

  // teclado
  carousel.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    else if (e.key === "ArrowRight") { e.preventDefault(); next(); }
  });

  startTimer();
})();

function resetGame() {
  if (state.advanceTimer) {
    window.clearTimeout(state.advanceTimer);
    state.advanceTimer = null;
  }
  state.locked = false;
  document.getElementById("headerThemeBadge").textContent = "Escolha um Tema";
  showScreen("screen-themes");
}

initThemes();


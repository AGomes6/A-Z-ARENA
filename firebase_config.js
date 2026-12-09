// firebase_config.js - Configuração do Firebase Realtime Database (SDK Modular v10 via CDN)
// ==================================================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  increment,
  push,
  serverTimestamp,
  get,
  child
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

// COLE SUAS CREDENCIAIS DO FIREBASE ABAIXO (Console do Firebase → Configurações do projeto)

const firebaseConfig = {
  apiKey: "",               // ex: "AIzaSy......................"
  authDomain: "",           // ex: "seu-projeto.firebaseapp.com"
  databaseURL: "",          // ex: "https://seu-projeto-default-rtdb.firebaseio.com"
  projectId: "",            // ex: "seu-projeto-id"
  storageBucket: "",        // ex: "seu-projeto.appspot.com"
  messagingSenderId: "",    // ex: "123456789012"
  appId: ""                 // ex: "1:123456789012:web:abcdef123456"
};

// -----------------------------------------------------------------------------
// Estado e API exposta globalmente para o app.js (script não-module)
// -----------------------------------------------------------------------------
window.AZFirebase = {
  db: null,
  ready: false,
  offline: true, // começa offline até que credenciais sejam preenchidas

  // Inicializa o Firebase com fallback offline seguro.
  init() {
    try {
      if (
        !firebaseConfig.apiKey ||
        !firebaseConfig.databaseURL
      ) {
        console.warn(
          "[Firebase] Credenciais não preenchidas. Modo OFFLINE ativo — o jogo funciona normalmente com dados locais."
        );
        return;
      }

      const app = initializeApp(firebaseConfig);
      this.db = getDatabase(app);
      this.ready = true;
      this.offline = false;
      console.log("[Firebase] Conectado com sucesso ao Realtime Database.");
    } catch (e) {
      console.error("[Firebase] Falha ao inicializar. Modo OFFLINE ativo.", e);
      this.ready = false;
      this.offline = true;
    }
  },

  // Gera slug do tema para usar como nó no banco (mesma lógica do app.js)
  themeSlug(themeName) {
    return themeName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  },

  // Registra +1 voto atômico para um item específico
  async recordVote(themeName, letter, itemName) {
    if (!this.ready || this.offline) {
      return { simulated: true };
    }
    try {
      const slug = this.themeSlug(themeName);
      const itemSlug = slugifyLocal(itemName);
      const voteRef = ref(this.db, `votes/${slug}/${letter}/${itemSlug}`);
      await set(voteRef, increment(1));
      return { simulated: false, success: true };
    } catch (e) {
      console.error("[Firebase] Erro ao registrar voto:", e);
      return { simulated: true, error: e.message };
    }
  },

  // Lê votos atuais de uma letra (retorna objeto { itemSlug: numeroVotos })
  async getVotes(themeName, letter) {
    if (!this.ready || this.offline) {
      return null;
    }
    try {
      const slug = this.themeSlug(themeName);
      const snap = await get(child(ref(this.db), `votes/${slug}/${letter}`));
      return snap.val() || {};
    } catch (e) {
      console.error("[Firebase] Erro ao ler votos:", e);
      return null;
    }
  },

  // Envia sugestão para o nó suggestions/
  async sendSuggestion(type, theme, letter, suggestionText) {
    if (!this.ready || this.offline) {
      console.warn("[Firebase] Modo OFFLINE: sugestão não enviada ao banco.");
      return { simulated: true };
    }
    try {
      const suggestionsRef = ref(this.db, "suggestions");
      const newRef = push(suggestionsRef);
      await set(newRef, {
        type, // 'new_theme' | 'new_item'
        theme,
        letter: letter || "",
        suggestionText,
        createdAt: serverTimestamp()
      });
      return { simulated: false, success: true };
    } catch (e) {
      console.error("[Firebase] Erro ao enviar sugestão:", e);
      return { simulated: true, error: e.message };
    }
  }
};

// Helper local de slugify (mesma lógica do app.js, usada para montar caminhos)
function slugifyLocal(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Inicializa imediatamente ao carregar
window.AZFirebase.init();

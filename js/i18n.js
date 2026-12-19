/* Adili client-side i18n — English default; originals preserved for safe switching. */
(() => {
  "use strict";

  const STORAGE_KEY = "adili.demo.settings";
  const LEGACY_LANG = "foodo.language";
  const DEFAULT_LANG = "English";

  const DICTS = {
    English: {
      Dashboard: "Dashboard",
      Analytics: "Analytics",
      Products: "Products",
      Categories: "Categories",
      Orders: "Orders",
      Customers: "Customers",
      Messages: "Messages",
      Settings: "Settings",
      Logout: "Logout",
      "Export Report": "Export Report",
      Notifications: "Notifications",
      "Profile Settings": "Profile Settings",
      Appearance: "Appearance",
      "Dark Mode": "Dark Mode",
      Language: "Language",
      "Dashboard Layout": "Dashboard Layout",
      Default: "Default",
      Compact: "Compact",
      "Sign In": "Sign In",
      "Get Started": "Get Started",
      Home: "Home",
      Features: "Features",
      Pricing: "Pricing",
      "About Us": "About Us",
      "Learn More": "Learn More",
      "Get Started Free": "Get Started Free",
      "Sign Out": "Sign Out",
      Search: "Search",
      Save: "Save",
      Cancel: "Cancel",
      Apply: "Apply",
      From: "From",
      To: "To",
      "View All": "View All",
      "Low Stock Alerts": "Low Stock Alerts",
      "Top Customers": "Top Customers",
      "Recent Orders": "Recent Orders",
      "Sales Overview": "Sales Overview",
      "Total Revenue": "Total Revenue",
      "Total Orders": "Total Orders",
      "Total Customers": "Total Customers",
      "Total Products": "Total Products"
    },
    Filipino: {
      Dashboard: "Dashboard",
      Analytics: "Analitika",
      Products: "Mga Produkto",
      Categories: "Mga Kategorya",
      Orders: "Mga Order",
      Customers: "Mga Customer",
      Messages: "Mga Mensahe",
      Settings: "Mga Setting",
      Logout: "Mag-logout",
      "Export Report": "I-export ang Ulat",
      Notifications: "Mga Abiso",
      "Profile Settings": "Mga Setting ng Profile",
      Appearance: "Hitsura",
      "Dark Mode": "Madilim na Mode",
      Language: "Wika",
      "Dashboard Layout": "Layout ng Dashboard",
      Default: "Default",
      Compact: "Compact",
      "Sign In": "Mag-sign In",
      "Get Started": "Magsimula",
      Home: "Home",
      Features: "Mga Feature",
      Pricing: "Presyo",
      "About Us": "Tungkol sa Amin",
      "Learn More": "Alamin Pa",
      "Get Started Free": "Magsimula nang Libre",
      "Sign Out": "Mag-sign Out",
      Search: "Maghanap",
      Save: "I-save",
      Cancel: "Kanselahin",
      Apply: "I-apply",
      From: "Mula",
      To: "Hanggang",
      "View All": "Tingnan Lahat",
      "Low Stock Alerts": "Mga Alerto sa Stock",
      "Top Customers": "Nangungunang Customer",
      "Recent Orders": "Mga Kamakailang Order",
      "Sales Overview": "Pangkalahatang-ideya ng Benta",
      "Total Revenue": "Kabuuang Kita",
      "Total Orders": "Kabuuang Order",
      "Total Customers": "Kabuuang Customer",
      "Total Products": "Kabuuang Produkto"
    },
    Spanish: {
      Dashboard: "Panel",
      Analytics: "Analítica",
      Products: "Productos",
      Categories: "Categorías",
      Orders: "Pedidos",
      Customers: "Clientes",
      Messages: "Mensajes",
      Settings: "Ajustes",
      Logout: "Cerrar sesión",
      "Export Report": "Exportar informe",
      Notifications: "Notificaciones",
      "Profile Settings": "Ajustes de perfil",
      Appearance: "Apariencia",
      "Dark Mode": "Modo oscuro",
      Language: "Idioma",
      "Dashboard Layout": "Diseño del panel",
      Default: "Predeterminado",
      Compact: "Compacto",
      "Sign In": "Iniciar sesión",
      "Get Started": "Empezar",
      Home: "Inicio",
      Features: "Funciones",
      Pricing: "Precios",
      "About Us": "Nosotros",
      "Learn More": "Saber más",
      "Get Started Free": "Empezar gratis",
      "Sign Out": "Cerrar sesión",
      Search: "Buscar",
      Save: "Guardar",
      Cancel: "Cancelar",
      Apply: "Aplicar",
      From: "Desde",
      To: "Hasta",
      "View All": "Ver todo",
      "Low Stock Alerts": "Alertas de stock bajo",
      "Top Customers": "Mejores clientes",
      "Recent Orders": "Pedidos recientes",
      "Sales Overview": "Resumen de ventas",
      "Total Revenue": "Ingresos totales",
      "Total Orders": "Pedidos totales",
      "Total Customers": "Clientes totales",
      "Total Products": "Productos totales"
    },
    Japanese: {
      Dashboard: "ダッシュボード",
      Analytics: "分析",
      Products: "商品",
      Categories: "カテゴリ",
      Orders: "注文",
      Customers: "顧客",
      Messages: "メッセージ",
      Settings: "設定",
      Logout: "ログアウト",
      "Export Report": "レポート出力",
      Notifications: "通知",
      "Profile Settings": "プロフィール設定",
      Appearance: "外観",
      "Dark Mode": "ダークモード",
      Language: "言語",
      "Dashboard Layout": "レイアウト",
      Default: "標準",
      Compact: "コンパクト",
      "Sign In": "サインイン",
      "Get Started": "始める",
      Home: "ホーム",
      Features: "機能",
      Pricing: "料金",
      "About Us": "私たちについて",
      "Learn More": "詳しく見る",
      "Get Started Free": "無料で始める",
      "Sign Out": "サインアウト",
      Search: "検索",
      Save: "保存",
      Cancel: "キャンセル",
      Apply: "適用",
      From: "開始",
      To: "終了",
      "View All": "すべて見る",
      "Low Stock Alerts": "在庫アラート",
      "Top Customers": "上位顧客",
      "Recent Orders": "最近の注文",
      "Sales Overview": "売上概要",
      "Total Revenue": "総売上",
      "Total Orders": "総注文数",
      "Total Customers": "総顧客数",
      "Total Products": "総商品数"
    },
    French: {
      Dashboard: "Tableau de bord",
      Analytics: "Analytique",
      Products: "Produits",
      Categories: "Catégories",
      Orders: "Commandes",
      Customers: "Clients",
      Messages: "Messages",
      Settings: "Paramètres",
      Logout: "Déconnexion",
      "Export Report": "Exporter le rapport",
      Notifications: "Notifications",
      "Profile Settings": "Paramètres du profil",
      Appearance: "Apparence",
      "Dark Mode": "Mode sombre",
      Language: "Langue",
      "Dashboard Layout": "Mise en page",
      Default: "Par défaut",
      Compact: "Compact",
      "Sign In": "Se connecter",
      "Get Started": "Commencer",
      Home: "Accueil",
      Features: "Fonctionnalités",
      Pricing: "Tarifs",
      "About Us": "À propos",
      "Learn More": "En savoir plus",
      "Get Started Free": "Commencer gratuitement",
      "Sign Out": "Se déconnecter",
      Search: "Rechercher",
      Save: "Enregistrer",
      Cancel: "Annuler",
      Apply: "Appliquer",
      From: "Du",
      To: "Au",
      "View All": "Tout voir",
      "Low Stock Alerts": "Alertes de stock",
      "Top Customers": "Meilleurs clients",
      "Recent Orders": "Commandes récentes",
      "Sales Overview": "Aperçu des ventes",
      "Total Revenue": "Revenu total",
      "Total Orders": "Commandes totales",
      "Total Customers": "Clients totaux",
      "Total Products": "Produits totaux"
    }
  };

  DICTS.Hindi = DICTS.English;
  DICTS.Cebuano = DICTS.Filipino;
  DICTS.Korean = DICTS.English;
  DICTS["Chinese (Mandarin)"] = DICTS.English;
  DICTS.Arabic = DICTS.English;
  DICTS.German = DICTS.English;

  function readSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (e) {}
    return {};
  }

  function writeSettings(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {}
  }

  function getLanguage() {
    const s = readSettings();
    if (s.language && typeof s.language === "string" && DICTS[s.language]) {
      return s.language;
    }
    try {
      const legacy = localStorage.getItem(LEGACY_LANG);
      if (legacy && DICTS[legacy]) return legacy;
    } catch (e) {}
    return DEFAULT_LANG;
  }

  function t(key, lang) {
    const dict = DICTS[lang] || DICTS.English;
    return dict[key] || DICTS.English[key] || key;
  }

  function ensureOriginal(node, attr, value) {
    if (!node.hasAttribute(attr)) {
      node.setAttribute(attr, value);
    }
    return node.getAttribute(attr);
  }

  function translateTree(root, lang) {
    const scope = root || document.body;
    if (!scope) return;

    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    nodes.forEach((node) => {
      const parent = node.parentElement;
      if (!parent) return;
      const tag = parent.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "CODE" || tag === "PRE") return;
      if (parent.closest("[data-no-i18n], input, textarea, select, option")) return;

      const raw = node.nodeValue;
      if (!raw || !raw.trim()) return;

      const trimmed = raw.trim();
      if (trimmed.length > 48) return;

      // Capture original English once (from first paint / English source HTML)
      if (!parent.dataset.i18nText && DICTS.English[trimmed]) {
        parent.dataset.i18nText = trimmed;
      }
      const original = parent.dataset.i18nText;
      if (!original) return;

      const translated = t(original, lang);
      const leading = raw.match(/^\s*/)[0];
      const trailing = raw.match(/\s*$/)[0];
      node.nodeValue = leading + translated + trailing;
    });

    document.querySelectorAll("[aria-label]").forEach((el) => {
      if (el.closest("[data-no-i18n]")) return;
      const current = el.getAttribute("aria-label");
      if (!current) return;
      const original = ensureOriginal(el, "data-i18n-aria", current);
      // If original was already translated, try reverse-lookup is skipped; prefer stored
      const key = DICTS.English[original] ? original : original;
      const source = DICTS.English[key] ? key : (el.getAttribute("data-i18n-aria") || current);
      // Re-read stored original only
      const base = el.getAttribute("data-i18n-aria") || current;
      if (!el.hasAttribute("data-i18n-aria-locked")) {
        // lock first English-looking value
        if (DICTS.English[base] || lang === DEFAULT_LANG) {
          el.setAttribute("data-i18n-aria", base);
          el.setAttribute("data-i18n-aria-locked", "1");
        }
      }
      const orig = el.getAttribute("data-i18n-aria") || base;
      el.setAttribute("aria-label", t(orig, lang));
    });

    document.querySelectorAll("[placeholder]").forEach((el) => {
      if (el.closest("[data-no-i18n]")) return;
      const current = el.getAttribute("placeholder");
      if (!current) return;
      if (!el.hasAttribute("data-i18n-ph")) {
        el.setAttribute("data-i18n-ph", current);
      }
      const orig = el.getAttribute("data-i18n-ph");
      el.setAttribute("placeholder", t(orig, lang));
    });

    document.documentElement.lang =
      lang === "Filipino" || lang === "Cebuano" ? "fil" :
      lang === "Spanish" ? "es" :
      lang === "Japanese" ? "ja" :
      lang === "French" ? "fr" :
      lang === "German" ? "de" :
      lang === "Korean" ? "ko" :
      lang === "Arabic" ? "ar" :
      lang === "Hindi" ? "hi" :
      lang.indexOf("Chinese") === 0 ? "zh" : "en";
  }

  function applyLanguage(lang) {
    const chosen = DICTS[lang] ? lang : DEFAULT_LANG;
    const settings = readSettings();
    settings.language = chosen;
    writeSettings(settings);
    try {
      localStorage.setItem(LEGACY_LANG, chosen);
    } catch (e) {}

    translateTree(document.body, chosen);
    window.dispatchEvent(new CustomEvent("adili:language", { detail: { language: chosen } }));
    return chosen;
  }

  window.AdiliI18n = {
    getLanguage,
    applyLanguage,
    t,
    DEFAULT_LANG,
    languages: [
      "English",
      "Filipino",
      "Spanish",
      "Japanese",
      "French",
      "Hindi",
      "Cebuano",
      "Korean",
      "Chinese (Mandarin)",
      "Arabic",
      "German"
    ]
  };

  document.addEventListener("DOMContentLoaded", () => {
    // Ensure default is English when nothing valid is stored
    const current = getLanguage();
    if (!readSettings().language) {
      const s = readSettings();
      s.language = DEFAULT_LANG;
      writeSettings(s);
    }
    applyLanguage(current || DEFAULT_LANG);
  });
})();

// Nom du site, repris dans les vidéos, le bracelet, le GPX et les fichiers téléchargés
const BRAND = "Loopace";

// Adresses courtes : une ancienne adresse (loopace.fr/parcours.html) devient loopace.fr/parcours dans la barre du navigateur
if (location.protocol.startsWith("http")) {
  const old = location.pathname.match(/^(.*\/)(index|parcours|allure|seance|triathlon|courses|mentions-legales)\.html$/);
  if (old) window.history.replaceState(null, "", old[1] + (old[2] === "index" ? "" : old[2]) + location.search + location.hash);
}

// Logos du kit Loopace, intégrés au code (copies de assets/loopace-logo-*.png et loopace-icone-192.png).
// En « data: », ils peuvent être dessinés dans les vidéos, le bracelet et la fiche imprimable,
// même quand le site est ouvert en double-cliquant le fichier (file://).
const LOGO_ON_DARK = "data:image/png;base64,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";   // texte blanc doux, pour fond sombre
const LOGO_ON_LIGHT = "data:image/png;base64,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"; // texte vert sombre, pour fond clair
const LOGO_ICON = "data:image/webp;base64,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";
function dataImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}
function svgImage(svg) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

// Couleurs d'accent du thème (définies dans le CSS : styles.css, ou theme-logo.css s'il est chargé)
const rootStyle = getComputedStyle(document.documentElement);
const ACCENT = rootStyle.getPropertyValue("--pink").trim() || "#B7E532";
const ACCENT2 = rootStyle.getPropertyValue("--lilac").trim() || "#4cb873";
function accentRgba(alpha, hex = ACCENT) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

// Triathlon : page privée. Son lien n'apparaît que dans un navigateur où le mot de passe a déjà été entré.
try {
  if (localStorage.getItem("loopace-tri-access")) document.querySelectorAll("[data-tri]").forEach((el) => { el.hidden = false; });
} catch { /* stockage indisponible */ }

// Cartes : on rouvre là où tu étais la dernière fois (plutôt que sur toute la France)
const MAP_VIEW_KEY = "loopace-carte";
function rememberMapView(map) {
  try {
    const v = JSON.parse(localStorage.getItem(MAP_VIEW_KEY));
    if (v && Number.isFinite(v.lat) && Number.isFinite(v.lng)) map.setView([v.lat, v.lng], v.z || 13);
  } catch { /* rien d'enregistré */ }
  map.on("moveend", () => {
    if (map.getZoom() < 10) return; // vue d'ensemble : on garde la dernière vue « locale »
    const c = map.getCenter();
    try { localStorage.setItem(MAP_VIEW_KEY, JSON.stringify({ lat: +c.lat.toFixed(4), lng: +c.lng.toFixed(4), z: map.getZoom() })); } catch { /* stockage indisponible */ }
  });
}

// Thème clair / sombre : bouton dans le menu, choix gardé pour la prochaine visite
(function themeToggle() {
  const links = document.querySelector(".nav__links");
  if (!links) return;
  const root = document.documentElement;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "theme-toggle";
  btn.innerHTML = `<svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg><svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>`;
  const label = () => {
    const light = root.dataset.theme === "light";
    btn.title = light ? "Passer en sombre" : "Passer en clair";
    btn.setAttribute("aria-label", btn.title);
  };
  btn.addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light";
    else delete root.dataset.theme;
    try { localStorage.setItem("loopace-theme", light ? "light" : "dark"); } catch { /* navigation privée */ }
    label();
    document.dispatchEvent(new CustomEvent("loopace:theme"));
  });
  label();
  links.append(btn);
})();
const isLightTheme = () => document.documentElement.dataset.theme === "light";
// Couleur d'une variable du thème au moment de l'appel (elle change avec le bouton clair/sombre)
const cssVar = (name, fallback = ACCENT) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

// Fond de carte qui suit le thème : « Sombre » ou « Plan » (sauf si on a choisi Sentiers ou Satellite)
function themedBaseLayer(map, layers) {
  const pick = () => (isLightTheme() ? layers.Plan : layers.Sombre);
  let current = pick();
  current.addTo(map);
  map.on("baselayerchange", (e) => { current = e.layer; });
  document.addEventListener("loopace:theme", () => {
    if (current !== layers.Sombre && current !== layers.Plan) return;
    map.removeLayer(current);
    current = pick();
    current.addTo(map);
  });
}

// Fenêtre d'import commune (parcours, séance) : glisser-déposer ou parcourir, avec les explications du format.
// onFiles(files) lit les fichiers ; s'il lève une erreur, elle s'affiche dans la fenêtre, sinon la fenêtre se ferme.
function openImportDialog({ title, intro = "", formats, accept, multiple = false, help = [], onFiles }) {
  let dlg = document.getElementById("importDialog");
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "importDialog";
    dlg.className = "import-dialog";
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // clic à côté : fermer
    document.body.append(dlg);
  }
  dlg.innerHTML = `
    <div class="import-dialog__body">
      <div class="import-dialog__head">
        <h2>${title}</h2>
        <button type="button" class="import-dialog__close" aria-label="Fermer">✕</button>
      </div>
      ${intro ? `<p class="import-dialog__intro">${intro}</p>` : ""}
      <label class="import-drop">
        <svg class="import-drop__ico" viewBox="0 0 24 24" fill="none" stroke="url(#lpGrad)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>
        <strong>Glisse ${multiple ? "tes fichiers" : "ton fichier"} ici</strong>
        <span>ou</span>
        <span class="btn import-drop__btn">Parcourir mes fichiers</span>
        <small>${formats}</small>
        <input type="file" accept="${accept}"${multiple ? " multiple" : ""} hidden>
      </label>
      ${help.length ? `<ul class="import-dialog__help">${help.map((h) => `<li>${h}</li>`).join("")}</ul>` : ""}
      <p class="import-dialog__msg" role="status" hidden></p>
    </div>`;
  const body = dlg.querySelector(".import-dialog__body");
  const drop = dlg.querySelector(".import-drop");
  const input = drop.querySelector("input");
  const msg = dlg.querySelector(".import-dialog__msg");
  dlg.querySelector(".import-dialog__close").addEventListener("click", () => dlg.close());
  async function handle(list) {
    const files = [...list];
    if (!files.length) return;
    msg.hidden = false;
    msg.classList.remove("is-error");
    msg.textContent = files.length > 1 ? `Lecture de ${files.length} fichiers…` : `Lecture de ${files[0].name}…`;
    drop.classList.add("is-busy");
    try {
      await onFiles(multiple ? files : files.slice(0, 1));
      dlg.close();
    } catch (e) {
      msg.textContent = e.message || "Impossible de lire ce fichier.";
      msg.classList.add("is-error");
    } finally {
      drop.classList.remove("is-busy");
    }
  }
  input.addEventListener("change", () => {
    handle(input.files);
    input.value = ""; // permet de reprendre le même fichier
  });
  // Toute la fenêtre accepte le dépôt
  body.addEventListener("dragover", (e) => {
    e.preventDefault();
    drop.classList.add("is-over");
  });
  body.addEventListener("dragleave", (e) => { if (!body.contains(e.relatedTarget)) drop.classList.remove("is-over"); });
  body.addEventListener("drop", (e) => {
    e.preventDefault();
    drop.classList.remove("is-over");
    handle(e.dataTransfer.files);
  });
  dlg.showModal();
}

// Textes de la fenêtre d'import d'un parcours (Parcours, Allure, Triathlon)
const ROUTE_IMPORT_TEXT = {
  title: "Importer un parcours",
  intro: "Le parcours officiel de ta course (souvent donné par l'organisateur) ou une sortie enregistrée par ta montre.",
  formats: "Fichier .gpx, .tcx ou .fit",
  accept: ".gpx,.tcx,.fit",
};

// Enregistrement bloqué par le navigateur : on le dit clairement plutôt que de perdre les données sans rien dire
(function checkStorage() {
  let ok = false;
  try {
    const k = "loopace-test";
    localStorage.setItem(k, "1");
    ok = localStorage.getItem(k) === "1";
    localStorage.removeItem(k);
  } catch { /* bloqué */ }
  if (ok) {
    // Demande au navigateur de ne pas effacer les données de lui-même quand l'espace manque
    try { navigator.storage?.persist?.(); } catch { /* sans importance */ }
    return;
  }
  const bar = document.createElement("div");
  bar.className = "storage-warn";
  bar.setAttribute("role", "alert");
  bar.innerHTML = `<p><strong>Ton navigateur bloque l'enregistrement sur ce site.</strong> Tes parcours et tes séances ne seront pas gardés. Dans Chrome : clique sur l'icône à gauche de l'adresse › <em>Paramètres du site</em> › autorise <em>Cookies et données des sites</em>. Si tu es en navigation privée, ouvre Loopace dans une fenêtre normale.</p><button type="button" class="storage-warn__close" aria-label="Fermer">×</button>`;
  bar.querySelector("button").addEventListener("click", () => bar.remove());
  document.body.append(bar);
})();

// Accueil : « Reprendre » avec les derniers parcours et la séance enregistrés dans ce navigateur
(function resume() {
  const box = document.getElementById("resume");
  if (!box) return;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const km = (m) => (m / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  const items = [];
  try {
    const routes = JSON.parse(localStorage.getItem("rotiby-parcours")) || [];
    routes.slice(0, 2).forEach((r) => {
      const id = encodeURIComponent(r.id);
      items.push(`<li><a class="h-resume__main" href="parcours?route=${id}"><strong>${esc(r.name)}</strong><span>${km(r.distance || 0)} km${r.gain != null ? ` · D+ ${r.gain} m` : ""}</span></a><a class="h-resume__go" href="allure?route=${id}#routeSection">Prédire mes temps →</a></li>`);
    });
    const seance = JSON.parse(localStorage.getItem("rotiby-seance"));
    const text = (seance?.text || "").trim();
    if (text && !text.startsWith("Warm up\n21 min @ 06:19-07:22")) { // pas l'exemple
      const first = text.split("\n")[0].slice(0, 40);
      items.push(`<li><a class="h-resume__main" href="seance"><strong>Ma séance</strong><span>${esc(first)}…</span></a><a class="h-resume__go" href="seance">Créer la boucle →</a></li>`);
    }
  } catch { /* rien d'enregistré ou stockage bloqué */ }
  if (!items.length) return;
  document.getElementById("resumeList").innerHTML = items.join("");
  box.hidden = false;
})();

// Apparition des éléments au défilement
const observer = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("is-visible");
      observer.unobserve(e.target);
    }
  }),
  { threshold: 0.15 }
);
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 80}ms`;
  observer.observe(el);
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();


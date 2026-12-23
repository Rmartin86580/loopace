/* =========================================================
   Bracelet d'allure Loopace : bande à imprimer + fond d'écran téléphone
   Partagé par le calculateur d'allure et le planificateur triathlon.
   Utilise $ et fmtTime de la page, et ACCENT / BRAND / svgImage de script.js.
   plan = { name, time, info: [lignes], paceHead, profile: [[mètres, altitude], …] (facultatif), splits: [
     { label, cum, paceTxt, grade, finish }   ← une ligne de passage
     { section: "VÉLO" }                      ← un intertitre (triathlon)
   ] }
   ========================================================= */
const PINK = "#B7E532";  // citron Loopace (sur fond sombre)
const BAND_DPI = 300;
const MM = BAND_DPI / 25.4; // pixels par millimètre à 300 dpi
const BAND_WIDTH_MM = 35;

// Logo Loopace (version texte clair : toujours posé sur un bandeau vert sombre)
let bandLogo = null;
const bandLogoReady = dataImage(LOGO_ON_DARK).then((img) => (bandLogo = img));

// Dessine le logo centré sur cx ; baseline = bas des lettres ; fs = hauteur des lettres
function drawLogo(ctx, cx, baseline, fs) {
  if (!bandLogo) {
    ctx.save();
    ctx.font = `800 ${fs}px Syne`;
    ctx.fillStyle = "#F7FAEF";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(BRAND, cx, baseline);
    ctx.restore();
    return;
  }
  const h = fs * 1.3; // l'image comprend la jambe du « p »
  const w = h * (bandLogo.width / bandLogo.height);
  ctx.drawImage(bandLogo, cx - w / 2, baseline - fs * 1.05, w, h);
}

const gradeMark = (g) => (g >= 3 ? "▲" : g <= -3 ? "▼" : "");
const gradeColor = (g, onLight) => (g >= 3 ? (onLight ? "#c2410c" : "#ff9a8a") : g <= -3 ? (onLight ? "#0f766e" : "#7dd3c0") : null);

function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxW) t = t.slice(0, -1);
  return `${t}…`;
}

// Paysage de l'accueil, chargé à la première ouverture. Page ouverte sans serveur (file://) :
// le navigateur interdirait d'enregistrer l'image, on garde alors le fond uni.
let bandRelief = null;
let bandReliefReady = null;
const loadRelief = () => (bandReliefReady ||= location.protocol.startsWith("http")
  ? dataImage("assets/relief-sombre.webp?v=1").then((img) => (bandRelief = img))
  : Promise.resolve());

const NIGHT = "#12241B";
const isNumber = (label) => /^\d/.test(label);

// Répartit les lignes en 1 ou 2 colonnes, sans laisser un titre d'étape seul en bas de la première
function columns(rows, two) {
  if (!two) return [rows];
  let cut = Math.ceil(rows.length / 2);
  while (cut > 1 && rows[cut - 1].section) cut--;
  return [rows.slice(0, cut), rows.slice(cut)];
}

// Texte en une ligne : on réduit un peu la police avant de couper avec « … »
function fitFont(ctx, text, maxW, size, min, font) {
  let s = size;
  ctx.font = font(s);
  while (s > min && ctx.measureText(text).width > maxW) ctx.font = font((s -= size * 0.02));
  return fitText(ctx, text, maxW);
}

// Profil du parcours : courbe citron, remplissage léger
function drawProfile(ctx, profile, x, y, w, h, line) {
  const total = profile[profile.length - 1][0];
  const alts = profile.map((p) => p[1]);
  const lo = Math.min(...alts);
  const span = Math.max(Math.max(...alts) - lo, 40); // un parcours plat reste plat
  const px = (p) => [x + (p[0] / total) * w, y + h - ((p[1] - lo) / span) * h];
  ctx.save();
  ctx.beginPath();
  profile.forEach((p, i) => ctx[i ? "lineTo" : "moveTo"](...px(p)));
  ctx.strokeStyle = PINK;
  ctx.lineWidth = line;
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.stroke();
  ctx.lineTo(x + w, y + h + line);
  ctx.lineTo(x, y + h + line);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "rgba(183, 229, 50, .32)");
  g.addColorStop(1, "rgba(183, 229, 50, 0)");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

/* ---------- Bracelet à imprimer (fond blanc, 35 mm de large) ---------- */
function drawBand(plan) {
  const last = plan.splits[plan.splits.length - 1];
  const finish = last?.finish ? last : null;
  const rows = finish ? plan.splits.slice(0, -1) : plan.splits;
  const parts = columns(rows, rows.length > 45);
  const cols = parts.length;
  const perCol = Math.max(...parts.map((p) => p.length));
  const colW = BAND_WIDTH_MM * MM;
  const rowH = 5.2 * MM;
  const pad = 2.6 * MM;
  const profH = plan.profile?.length > 1 ? 6 * MM : 0;
  const headH = 15.4 * MM + plan.info.length * 3.6 * MM + (profH ? profH + 2 * MM : 1.4 * MM);
  const finishH = finish ? 10.5 * MM : 0;
  const footH = 7.5 * MM;
  const W = Math.round(colW * cols);
  const H = Math.round(headH + (perCol + 1) * rowH + finishH + footH);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  const inter = (weight) => (s) => `${weight} ${s}px Inter`;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // En-tête : nom, temps visé, infos, profil du parcours
  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, 0, W, headH);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,.88)";
  ctx.fillText(fitFont(ctx, plan.name, W - 2 * pad, 3.2 * MM, 2.5 * MM, inter(600)), pad, 5 * MM);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(fitFont(ctx, fmtTime(plan.time), colW - 2 * pad, 7.6 * MM, 4 * MM, (s) => `600 ${s}px Syne`), pad, 12.4 * MM);
  ctx.fillStyle = "rgba(255,255,255,.72)";
  plan.info.forEach((line, i) => ctx.fillText(fitFont(ctx, line, W - 2 * pad, 2.6 * MM, 2.1 * MM, inter(500)), pad, (16.8 + i * 3.6) * MM));
  if (profH) drawProfile(ctx, plan.profile, 0, headH - profH - 0.3 * MM, W, profH, 0.35 * MM);

  for (let col = 0; col < cols; col++) {
    const x0 = col * colW;
    const slice = parts[col];
    // Colonnes : km | repère de pente | allure (alignée à droite) | passage (aligné à droite)
    const markX = pad + 7.4 * MM;
    const paceX = colW * 0.52;
    let y = headH;
    ctx.textBaseline = "middle";
    ctx.font = inter(600)(2 * MM);
    ctx.fillStyle = "#6b7a70";
    ctx.textAlign = "left";
    ctx.fillText(plan.labelHead || "KM", x0 + pad, y + rowH / 2);
    ctx.textAlign = "right";
    ctx.fillText(plan.paceHead, x0 + paceX, y + rowH / 2);
    ctx.fillText("PASSAGE", x0 + colW - pad, y + rowH / 2);
    y += rowH;
    slice.forEach((s, i) => {
      const mid = y + rowH / 2;
      if (s.section) {
        ctx.fillStyle = NIGHT;
        ctx.fillRect(x0, y, colW, rowH);
        ctx.textAlign = "left";
        ctx.font = inter(700)(2.4 * MM);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(s.section, x0 + pad, mid);
        y += rowH;
        return;
      }
      // Un repère tous les 5 km quand il y a une ligne par km ; sinon de simples filets
      const abs = (col ? parts[0].length : 0) + i;
      const near = rows[abs - 1] || rows[abs + 1];
      const key = Number(s.label) % 5 === 0 && Math.abs(Number(near?.label) - Number(s.label)) === 1;
      if (key) {
        ctx.fillStyle = "#e6efd0";
        ctx.fillRect(x0, y, colW, rowH);
      } else {
        ctx.fillStyle = "#dfe6d8";
        ctx.fillRect(x0 + pad, y, colW - 2 * pad, 2);
      }
      const color = gradeColor(s.grade, true);
      ctx.textAlign = "left";
      ctx.fillStyle = NIGHT;
      // L'étiquette peut être longue (« 1 500 ») : elle s'arrête avant l'allure
      ctx.font = inter(600)(2.8 * MM);
      ctx.fillText(s.label, x0 + pad, mid);
      const mark = gradeMark(s.grade);
      if (mark) {
        ctx.font = inter(700)(1.9 * MM);
        ctx.fillStyle = color;
        ctx.fillText(mark, x0 + markX, mid);
      }
      ctx.textAlign = "right";
      ctx.font = inter(500)(2.5 * MM);
      ctx.fillStyle = color || "#4a5a50";
      ctx.fillText(s.paceTxt, x0 + paceX, mid);
      // Passage : police réduite si le temps dépasse l'heure (h:mm:ss)
      ctx.font = inter(800)((s.cum >= 3600 ? 3.1 : 3.5) * MM);
      ctx.fillStyle = NIGHT;
      ctx.fillText(fmtTime(s.cum), x0 + colW - pad, mid);
      y += rowH;
    });
    if (col > 0) {
      ctx.fillStyle = "#c9d3c0";
      ctx.fillRect(x0, headH, 2, H - headH - footH - finishH);
    }
  }

  // Arrivée et logo
  const y = H - footH - finishH;
  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, y, W, finishH + footH);
  if (finish) {
    const number = isNumber(finish.label);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = inter(700)(2.4 * MM);
    ctx.fillText(number ? "Arrivée" : finish.label, pad, y + 5 * MM);
    ctx.fillStyle = "rgba(255,255,255,.72)";
    ctx.font = inter(500)(2.2 * MM);
    ctx.fillText(number ? `${finish.label} ${(plan.labelHead || "KM").toLowerCase()}` : finish.paceTxt, pad, y + 8.2 * MM);
    ctx.textAlign = "right";
    ctx.fillStyle = PINK;
    ctx.font = inter(800)((finish.cum >= 3600 ? 4.4 : 5) * MM);
    ctx.fillText(fmtTime(finish.cum), W - pad, y + 7.4 * MM);
    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.fillRect(pad, y + finishH, W - 2 * pad, 2);
  }
  ctx.textAlign = "center";
  drawLogo(ctx, W / 2, H - footH / 2 + 3 * MM * 0.36, 3 * MM);
  // Trait de découpe
  ctx.strokeStyle = "#bbb";
  ctx.lineWidth = 2;
  ctx.setLineDash([12, 10]);
  ctx.strokeRect(1, 1, W - 2, H - 2);
  return c;
}

/* ---------- Fond d'écran (écran de verrouillage) ---------- */
// À lire en courant : peu de lignes et de gros chiffres. Au-delà de 24 passages, un sur 2, 5 ou 10
// (les étapes, les transitions et l'arrivée restent toujours).
const PACE_UNITS = { ALLURE: " /km", "KM/H": " km/h", "/100 M": " /100 m" };
function wallRows(rows) {
  for (const n of [1, 2, 5, 10, 20, 50]) {
    let i = 0;
    const kept = rows.filter((s) => {
      if (s.section) { i = 0; return true; }
      if (s.finish || !isNumber(s.label) || s.label === "0") return true;
      return ++i % n === 0;
    });
    if (kept.length <= 24 || n === 50) return { rows: kept, every: n };
  }
}

function drawWallpaper(plan) {
  const W = 1170;
  const H = 2532;
  const m = 84;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  const inter = (weight) => (s) => `${weight} ${s}px Inter`;

  // Ciel uni derrière l'heure du téléphone, collines juste dessous, puis fond calme pour les chiffres
  ctx.fillStyle = NIGHT;
  ctx.fillRect(0, 0, W, H);
  let g = ctx.createRadialGradient(W / 2, 620, 0, W / 2, 620, 1100);
  g.addColorStop(0, "#214430");
  g.addColorStop(1, "rgba(33, 68, 48, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  if (bandRelief) {
    const top = 430;
    const h = 1060;
    const w = h * (bandRelief.width / bandRelief.height);
    const layer = document.createElement("canvas");
    layer.width = W;
    layer.height = h;
    const l = layer.getContext("2d");
    l.drawImage(bandRelief, (W - w) * 0.42, 0, w, h);
    l.globalCompositeOperation = "destination-in";
    const fade = l.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, "rgba(0,0,0,0)");
    fade.addColorStop(0.2, "#000");
    fade.addColorStop(0.42, "#000");
    fade.addColorStop(0.8, "rgba(0,0,0,0)");
    l.fillStyle = fade;
    l.fillRect(0, 0, W, h);
    ctx.drawImage(layer, 0, top);
    // Voile sous les textes
    g = ctx.createLinearGradient(0, 760, 0, 1060);
    g.addColorStop(0, "rgba(18, 36, 27, 0)");
    g.addColorStop(1, "rgba(18, 36, 27, .72)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 760, W, H - 760);
  }

  // Le haut reste libre pour l'heure de l'écran de verrouillage
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,.92)";
  ctx.fillText(fitFont(ctx, plan.name, W - 2 * m, 48, 38, inter(600)), m, 960);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(fitFont(ctx, fmtTime(plan.time), W - 2 * m, 150, 90, (s) => `600 ${s}px Syne`), m, 1096);
  ctx.fillStyle = "rgba(255,255,255,.72)";
  ctx.fillText(fitFont(ctx, plan.info.join(" · "), W - 2 * m, 38, 28, inter(500)), m, 1168);
  let y = 1216;
  if (plan.profile?.length > 1) {
    drawProfile(ctx, plan.profile, m, y + 6, W - 2 * m, 104, 6);
    y += 140;
  }

  // Passages : une colonne jusqu'à 11 lignes, deux au-delà ; le bas reste libre pour les boutons du téléphone
  const { rows, every } = wallRows(plan.splits);
  const hasLegs = rows.some((s) => s.section);
  const parts = columns(rows, rows.length > 11);
  const cols = parts.length;
  const perCol = Math.max(...parts.map((p) => p.length));
  const gap = 64;
  const colW = (W - 2 * m - gap * (cols - 1)) / cols;
  const rowH = Math.min(98, (2270 - y) / perCol);
  const size = Math.min(cols === 1 ? 56 : 50, rowH * 0.6);
  ctx.textBaseline = "middle";
  for (let col = 0; col < cols; col++) {
    const x0 = m + col * (colW + gap);
    parts[col].forEach((s, i) => {
      const ry = y + i * rowH;
      const mid = ry + rowH / 2;
      if (i) {
        ctx.fillStyle = "rgba(255,255,255,.13)";
        ctx.fillRect(x0, ry, colW, 2);
      }
      ctx.textAlign = "left";
      if (s.section) {
        ctx.font = inter(700)(size * 0.68);
        ctx.fillStyle = "rgba(255,255,255,.92)";
        ctx.fillText(s.section, x0, mid + 4);
        return;
      }
      ctx.font = inter(500)(size * 0.88);
      ctx.fillStyle = s.finish ? PINK : "rgba(255,255,255,.66)";
      const label = s.finish && isNumber(s.label) ? "Arrivée" : s.label;
      ctx.fillText(label, x0, mid + 3);
      // Pente et allure : seulement si chaque ligne montre un passage (sinon elles ne vaudraient que pour le dernier km)
      const mark = every === 1 ? gradeMark(s.grade) : "";
      if (mark) {
        ctx.font = inter(700)(size * 0.58);
        ctx.fillStyle = gradeColor(s.grade, false);
        ctx.fillText(mark, x0 + size * (s.finish ? 3.6 : 1.5), mid + 3);
      }
      ctx.textAlign = "right";
      if (cols === 1 && every === 1 && s.paceTxt) {
        ctx.font = inter(500)(size * 0.76);
        ctx.fillStyle = "rgba(255,255,255,.6)";
        ctx.fillText(s.paceTxt + (hasLegs ? "" : PACE_UNITS[plan.paceHead] || ""), x0 + colW * 0.64, mid + 3);
      }
      ctx.font = inter(700)(size);
      ctx.fillStyle = s.finish ? PINK : "#ffffff";
      ctx.fillText(fmtTime(s.cum), x0 + colW, mid + 3);
    });
  }

  // Logo en bas, entre les boutons du téléphone
  drawLogo(ctx, W / 2, H - 128, 50);
  return c;
}

/* ---------- Fenêtre ---------- */
const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "parcours";
const bandFiles = {};

let bandPlan = null;
async function openBand(plan) {
  if (!plan) return;
  // Polices, logo et paysage, avant de dessiner
  await Promise.all([...["600 40px Syne", "500 40px Inter", "600 40px Inter", "700 40px Inter", "800 40px Inter"].map((f) => document.fonts.load(f)), bandLogoReady, loadRelief()]);
  bandPlan = plan;
  const band = drawBand(plan);
  const wall = drawWallpaper(plan);
  for (const [key, canvas] of [["band", band], ["wall", wall]]) {
    const prev = $(key === "band" ? "bandPreview" : "wallPreview");
    prev.innerHTML = "";
    canvas.className = "band-canvas";
    prev.append(canvas);
    bandFiles[key] = canvas;
  }
  $("bandSize").textContent = `${BAND_WIDTH_MM * (band.width > BAND_WIDTH_MM * MM + 1 ? 2 : 1)} × ${Math.round(band.height / MM)} mm`;
  if (!$("bandModal").open) $("bandModal").showModal(); // déjà ouverte : on redessine seulement
}

function downloadCanvas(canvas, name) {
  canvas.toBlob((blob) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, "image/png");
}

// Impression à la taille réelle (35 mm de large) via une page invisible
function printBand() {
  const canvas = bandFiles.band;
  const widthMm = canvas.width / MM;
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.append(frame);
  const doc = frame.contentDocument;
  doc.open();
  doc.write(`<!doctype html><html><head><title>Bracelet d'allure</title><style>
    @page { margin: 10mm; } body { margin: 0; }
    img { width: ${widthMm.toFixed(1)}mm; display: block; }
    p { font: 9pt sans-serif; color: #666; }
  </style></head><body><img src="${canvas.toDataURL("image/png")}"><p>Imprimer à 100 % (taille réelle), découper le long des pointillés.</p></body></html>`);
  doc.close();
  frame.contentWindow.onafterprint = () => frame.remove();
  doc.querySelector("img").onload = () => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
    setTimeout(() => frame.remove(), 60000);
  };
}

$("bandClose").addEventListener("click", () => $("bandModal").close());
$("bandModal").addEventListener("click", (e) => { if (e.target === $("bandModal")) $("bandModal").close(); });
$("bandDownload").addEventListener("click", () => downloadCanvas(bandFiles.band, `bracelet-${slug(bandPlan.name)}.png`));
$("bandPrint").addEventListener("click", printBand);
$("wallDownload").addEventListener("click", () => downloadCanvas(bandFiles.wall, `fond-ecran-${slug(bandPlan.name)}.png`));

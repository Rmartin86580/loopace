/* =========================================================
   Altitude et dénivelé : un seul calcul pour tout le site
   (Parcours, Allure, Séance, Triathlon, import de fichier, vidéo 3D).
   - En France : altimétrie de l'IGN (altitude du sol, gratuite, sans clé),
     un point tous les 25 m environ
   - Ailleurs, ou si l'IGN ne répond pas : Open-Meteo (100 points au plus)
   - D+ / D− : altitude lissée sur ±100 m, puis bosses et creux de moins de 3 m ignorés
   Un « profil » est une liste de [distance m, altitude m].
   ========================================================= */
const Altitude = (() => {
  const IGN_URL = "https://data.geopf.fr/altimetrie/1.0/calcul/alti/rest/elevation.json";
  const METEO_URL = "https://api.open-meteo.com/v1/elevation";
  const STEP = 25; // m entre deux points
  const MAX_POINTS = 600;
  const RADIUS = 100; // lissage, m
  const MIN_CLIMB = 3; // m

  // Zones couvertes par l'IGN [lat min, lat max, lng min, lng max] : métropole, Antilles, Guyane, Réunion, Mayotte
  const IGN_ZONES = [[41.2, 51.2, -5.3, 9.7], [14.3, 18.2, -63.2, -60.7], [2, 6, -54.7, -51.5], [-21.5, -20.8, 55.1, 55.9], [-13.1, -12.6, 44.9, 45.4]];
  const inFrance = (line) => IGN_ZONES.some(([a, b, c, d]) => line.every(([lat, lng]) => lat >= a && lat <= b && lng >= c && lng <= d));

  function dist(a, b) {
    const r = Math.PI / 180;
    const x = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
    return 6371000 * 2 * Math.asin(Math.sqrt(x));
  }

  // Points régulièrement espacés le long d'un tracé [[lat, lng, altitude?], …]
  function sample(line, max = MAX_POINTS) {
    const cum = [0];
    for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + dist(line[i - 1], line[i]));
    const total = cum[cum.length - 1];
    const n = Math.min(max, Math.max(2, Math.round(total / STEP) + 1));
    const out = [];
    let j = 1;
    for (let k = 0; k < n; k++) {
      const d = (total * k) / (n - 1);
      while (j < line.length - 1 && cum[j] < d) j++;
      const a = line[j - 1];
      const b = line[j];
      const t = Math.min(1, Math.max(0, (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1)));
      out.push({
        d,
        lat: a[0] + (b[0] - a[0]) * t,
        lng: a[1] + (b[1] - a[1]) * t,
        ele: a[2] != null && b[2] != null ? a[2] + (b[2] - a[2]) * t : null,
      });
    }
    return out;
  }

  async function askIgn(samples) {
    const res = await fetch(IGN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lon: samples.map((s) => s.lng.toFixed(6)).join("|"),
        lat: samples.map((s) => s.lat.toFixed(6)).join("|"),
        resource: "ign_rge_alti_wld",
        delimiter: "|",
        indent: "false",
        measures: "false",
        zonly: "true",
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`IGN ${res.status}`);
    return (await res.json()).elevations;
  }

  async function askMeteo(samples) {
    const res = await fetch(`${METEO_URL}?latitude=${samples.map((s) => s.lat.toFixed(5)).join(",")}&longitude=${samples.map((s) => s.lng.toFixed(5)).join(",")}`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    return (await res.json()).elevation;
  }

  // Hors de sa zone, l'IGN répond −99999
  const valid = (eles, n) => Array.isArray(eles) && eles.length === n && eles.every((e) => Number.isFinite(e) && e > -1000);

  // Altitude le long d'un tracé [[lat, lng], …] → [{ d, lat, lng, ele }, …] ; erreur si aucun service ne répond
  async function along(line) {
    const flat = line.map((p) => [p[0], p[1]]);
    if (inFrance(flat)) {
      try {
        const samples = sample(flat);
        const eles = await askIgn(samples);
        if (valid(eles, samples.length)) return samples.map((s, i) => ({ ...s, ele: eles[i] }));
      } catch { /* IGN indisponible : on passe à Open-Meteo */ }
    }
    const samples = sample(flat, 100);
    const eles = await askMeteo(samples);
    if (!valid(eles, samples.length)) throw new Error("Altitude indisponible");
    return samples.map((s, i) => ({ ...s, ele: eles[i] }));
  }

  // Profil enregistrable, au décimètre
  const toProfile = (samples) => samples.map((s) => [Math.round(s.d), Math.round(s.ele * 10) / 10]);

  // Moyenne sur ±100 m (points voisins compris quand le profil en a peu, jusqu'à 200 m d'écart)
  function smooth(profile) {
    if (profile.length < 3) return profile.map((p) => [p[0], p[1]]);
    const step = (profile[profile.length - 1][0] - profile[0][0]) / (profile.length - 1);
    const radius = step <= 200 ? Math.max(RADIUS, step * 1.1) : RADIUS;
    let from = 0;
    let to = 0;
    let sum = 0;
    return profile.map(([d]) => {
      while (to < profile.length && profile[to][0] <= d + radius) sum += profile[to++][1];
      while (profile[from][0] < d - radius) sum -= profile[from++][1];
      return [d, sum / (to - from)];
    });
  }

  // D+ et D− cumulés en chaque point d'un profil DÉJÀ lissé, sans les bosses et creux de moins de 3 m
  function cumulate(smoothed) {
    const z = smoothed.map((p) => p[1]);
    const turns = [0];
    let dir = 0;
    let hi = 0;
    let lo = 0;
    for (let i = 1; i < z.length; i++) {
      if (z[i] > z[hi]) hi = i;
      if (z[i] < z[lo]) lo = i;
      if (dir >= 0 && z[hi] - z[i] >= MIN_CLIMB) { turns.push(hi); dir = -1; lo = i; hi = i; }
      else if (dir <= 0 && z[i] - z[lo] >= MIN_CLIMB) { turns.push(lo); dir = 1; hi = i; lo = i; }
    }
    if (dir) turns.push(dir > 0 ? hi : lo);
    const gain = z.map(() => 0);
    const loss = z.map(() => 0);
    let g = 0;
    let l = 0;
    for (let t = 1; t < turns.length; t++) {
      const a = turns[t - 1];
      const b = turns[t];
      const up = z[b] - z[a];
      let best = 0;
      for (let i = a + 1; i <= b; i++) {
        if (Math.abs(up) >= MIN_CLIMB) best = Math.max(best, up > 0 ? z[i] - z[a] : z[a] - z[i]);
        gain[i] = g + (up > 0 ? best : 0);
        loss[i] = l + (up > 0 ? 0 : best);
      }
      g = gain[b] = Math.max(g, gain[b]);
      l = loss[b] = Math.max(l, loss[b]);
    }
    for (let i = turns[turns.length - 1] + 1; i < z.length; i++) { gain[i] = g; loss[i] = l; }
    return { gain, loss };
  }

  // D+ et D− d'un profil (« lissé : true » s'il l'est déjà)
  function climb(profile, isSmooth = false) {
    const c = cumulate(isSmooth ? profile : smooth(profile));
    return { gain: Math.round(c.gain[c.gain.length - 1] || 0), loss: Math.round(c.loss[c.loss.length - 1] || 0) };
  }

  return { sample, along, toProfile, smooth, cumulate, climb };
})();

// Une seule fois : les parcours déjà enregistrés reçoivent leur D+ / D− recalculé depuis leur propre profil
// (l'ancien calcul comptait toutes les petites bosses). Le tracé et le profil ne changent pas.
if (typeof localStorage !== "undefined") {
  try {
    if (!localStorage.getItem("loopace-denivele")) {
      const list = JSON.parse(localStorage.getItem("rotiby-parcours"));
      if (Array.isArray(list) && list.length) {
        localStorage.setItem("rotiby-parcours", JSON.stringify(list.map((r) => (r.gain != null && r.profile?.length > 1 ? { ...r, ...Altitude.climb(r.profile) } : r))));
      }
      localStorage.setItem("loopace-denivele", "1");
    }
  } catch { /* stockage bloqué ou plein : les anciens chiffres restent */ }
}

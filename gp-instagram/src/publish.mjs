// Publie les carrousels listés dans out/manifest.json sur Instagram (API officielle Meta).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOKEN = process.env.IG_ACCESS_TOKEN, IG = process.env.IG_USER_ID, BASE = process.env.IMAGES_BASE_URL; // ex. https://raw.githubusercontent.com/USER/REPO/images
const HOST = process.env.GRAPH_HOST || "https://graph.facebook.com", V = process.env.GRAPH_VERSION || "v23.0";
if (!TOKEN || !IG || !BASE) { console.log("Clés Instagram absentes : publication ignorée (mode test)."); process.exit(0); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(method, p, params = {}, essai = 0) {
  const url = new URL(`${HOST}/${V}/${p}`);
  const body = new URLSearchParams({ ...params, access_token: TOKEN });
  const res = method === "GET" ? await fetch(`${url}?${body}`) : await fetch(url, { method, body });
  const json = await res.json().catch(() => ({}));
  if (json.error && [4, 17, 32, 613].includes(json.error.code) && essai < 4) { // limite de requêtes : on patiente puis on réessaie
    console.log(`Limite Instagram atteinte, pause de 10 min (essai ${essai + 1}/4)…`); await sleep(600000); return api(method, p, params, essai + 1);
  }
  if (!res.ok || json.error) throw new Error(`Instagram : ${json.error?.message || res.status} (code ${json.error?.code ?? "?"})`);
  return json;
}
async function waitReady(id, tries = 40) {
  for (let k = 0; k < tries; k++) {
    const s = await api("GET", id, { fields: "status_code" });
    if (s.status_code === "FINISHED") return;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error(`Traitement du média en échec (${s.status_code})`);
    await sleep(6000);
  }
  throw new Error("Traitement du média trop long");
}
async function urlOk(u) { for (let k = 0; k < 20; k++) { const r = await fetch(u, { method: "HEAD" }).catch(() => null); if (r?.ok) return; await sleep(3000); } throw new Error(`Image introuvable en ligne : ${u}`); }

// Suivi des publications : un petit fichier par publication (aucun conflit possible entre deux exécutions).
const stateDir = path.join(ROOT, "state");
fs.mkdirSync(stateDir, { recursive: true });
const legacyPath = path.join(stateDir, "published.json");
const state = fs.existsSync(legacyPath) ? JSON.parse(fs.readFileSync(legacyPath, "utf8")) : {};
for (const f of fs.readdirSync(stateDir)) if (f.endsWith(".post.json")) state[f.replace(".post.json", "")] = JSON.parse(fs.readFileSync(path.join(stateDir, f), "utf8"));
const saveState = (id, v) => { state[id] = v; fs.writeFileSync(path.join(stateDir, `${id}.post.json`), JSON.stringify(v)); };
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "out", "manifest.json"), "utf8"));
let failed = 0;
for (const post of manifest.posts) {
  if (state[post.id]) { console.log(`${post.id} : déjà publiée, ignorée.`); continue; }
  try {
    if (post.video) {
      let container;
      const file = path.join(ROOT, "out", post.video), bytes = fs.readFileSync(file);
      try { // 1) envoi direct du fichier vidéo à Meta (ne dépend d'aucun hébergement)
        const c = await api("POST", `${IG}/media`, { media_type: "REELS", upload_type: "resumable", caption: post.caption, share_to_feed: "false" });
        const r = await fetch(`https://rupload.facebook.com/ig-api-upload/${V}/${c.id}`, { method: "POST", headers: { Authorization: `OAuth ${TOKEN}`, offset: "0", file_size: String(bytes.length) }, body: bytes });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false) throw new Error(`envoi direct refusé (${r.status})`);
        container = c.id;
      } catch (e1) { // 2) repli : Meta télécharge la vidéo depuis GitHub
        console.log(`Reel : ${e1.message}, essai par lien public…`);
        const u = `${BASE}/${post.video}`;
        await urlOk(u);
        container = (await api("POST", `${IG}/media`, { media_type: "REELS", video_url: u, caption: post.caption, share_to_feed: "false" })).id;
      }
      await waitReady(container, 100);
      const pub = await api("POST", `${IG}/media_publish`, { creation_id: container });
      saveState(post.id, { mediaId: pub.id, at: new Date().toISOString() });
      console.log(`${post.id} : Reel publié ✓`);
      await sleep(60000);
      continue;
    }
    const children = [];
    for (const img of post.images) {
      const u = `${BASE}/${post.id}/${path.basename(img)}`; await urlOk(u);
      const c = await api("POST", `${IG}/media`, { image_url: u, is_carousel_item: "true" });
      children.push(c.id);
    }
    for (const c of children) await waitReady(c);
    const parent = await api("POST", `${IG}/media`, { media_type: "CAROUSEL", children: children.join(","), caption: post.caption });
    await waitReady(parent.id);
    const pub = await api("POST", `${IG}/media_publish`, { creation_id: parent.id });
    saveState(post.id, { mediaId: pub.id, at: new Date().toISOString() });
    console.log(`${post.id} : publiée ✓`);
    await sleep(120000); // petite pause entre deux publications
  } catch (e) { failed++; console.error(`${post.id} : ÉCHEC – ${e.message}`); }
}
process.exit(failed ? 1 : 0);

// Génère les publications du jour (images + légendes) dans ./out, puis les publie si les clés Instagram sont présentes.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as C from "./content.mjs";
import * as S from "./sky.mjs";
import { coverHtml, signHtml, renderAll } from "./render.mjs";
import { buildReel } from "./reel.mjs";
import { numerologyPost, renderNumerology } from "./numerologie.mjs";
import { buildNumerologyReel } from "./reelnum.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.split("=")[1];
const date = arg("date") || S.parisToday();
const only = arg("only"); // ex. --only=lune
const OUT = path.join(ROOT, "out");
fs.rmSync(OUT, { recursive: true, force: true });

const halves = [[0, 5], [6, 11]];
const pick = (arr, seed, n) => { const out = []; for (let k = 0; out.length < n; k++) { const v = arr[(seed * 7 + k * 5) % arr.length]; if (!out.includes(v)) out.push(v); } return out; };
const seedOf = (ymd) => Number(ymd.replaceAll("-", "")) % 997;
const tags = (extra) => [...new Set([...extra, ...pick(C.HASHTAGS.slice(0, 16), seedOf(date), 6)])].slice(0, 5).join(" ");

const posts = []; // {id, kind, part, images:[path], caption}

async function build(kind, theme, meta) {
  const jobs = [];
  for (let part = 0; part < 2; part++) {
    const [a, b] = halves[part];
    const id = `${date}-${kind}-${part + 1}`;
    const dir = path.join(OUT, id);
    const cover = meta.cover(part, a, b);
    jobs.push({ html: coverHtml(theme, cfg, cover), file: path.join(dir, "0.jpg") });
    for (let i = a; i <= b; i++) {
      jobs.push({ html: signHtml(theme, cfg, { i, eyebrow: meta.eyebrow, date: meta.dateLabel, ...meta.sign(i) }), file: path.join(dir, `${i - a + 1}.jpg`) });
    }
    posts.push({ id, kind, part: part + 1, images: jobs.filter((j) => j.file.startsWith(dir)).map((j) => path.relative(OUT, j.file)), caption: meta.caption(part, a, b) });
  }
  await renderAll(jobs);
}

const CTAS = [
  "💬 Quel est ton signe ? Dis-le-nous en commentaire 👇",
  "🔖 Enregistre cette publication pour y revenir ce soir.",
  "📩 Envoie-la à quelqu'un de ton signe.",
  "✨ Cette énergie te parle ? Raconte-nous en commentaire.",
  "🌙 Suis @guidance_perso pour retrouver ton énergie chaque matin.",
  "🔁 Partage en story pour que tes proches trouvent leur signe.",
];
const cta = () => CTAS[seedOf(date) % CTAS.length];
const tail = () => `${cta()}\n\n🔗 Ta guidance complète : lien en bio (${cfg.siteApp}). Consultations : ${cfg.siteBoutique}`;
const sparkle = (a, b) => `${C.SIGNS[a]} → ${C.SIGNS[b]}`;

// ── Lune du jour (fond marine) ──
if (cfg.publierLuneChaqueJour && (!only || only === "lune")) {
  const d = S.noonParis(date); const ms = S.moonSign(d); const ph = S.moonPhase(d); const label = S.labelDay(date);
  const hook = C.HOOKS[seedOf(date) % C.HOOKS.length];
  await build("lune", "nuit", {
    eyebrow: "Énergie du jour", dateLabel: label,
    cover: (part, a, b) => ({ eyebrow: label, l1: "Les 12", l2: "énergies", l3: "du jour", size: 152, sub: `La Lune est en <b style="color:#f3ecdc">${C.SIGNS[ms]}</b><br><span style="font-size:28px">${ph.name}</span>`, range: sparkle(a, b) }),
    sign: (i) => { const h = (ms - i + 12) % 12; return { key: C.MOON_KEY[ms], paras: [C.MOON_LONG[ms], `Pour toi, ${C.SIGNS[i]}, cela touche <b>${C.HOUSE[h]}</b>. ${C.HOUSE_DETAIL[h]}`, C.SIGN_NUANCE[i], `Conseil : ${C.lc(C.HOUSE_TIP[h])}`] }; },
    caption: (part, a, b) => `${ph.emoji} Énergie du jour · ${label}\n\n${hook}\nLa Lune est en ${C.SIGNS[ms]} (${ph.name.toLowerCase()}). ${C.MOON_LINE[ms]}\n\n👉 Glisse pour trouver ton signe : ${sparkle(a, b)}${part === 0 ? "\n(la suite, de la Balance aux Poissons, est dans la publication suivante)" : "\n(les premiers signes, du Bélier à la Vierge, sont dans l'autre publication)"}\n\n${tail()}\n\n${tags(["#energiedujour", "#horoscopedujour"])}`,
  });
}

// ── Semaine (fond or), le lundi ──
if (cfg.publierSemaineLeLundi && S.weekday(date) === 1 && (!only || only === "semaine")) {
  const end = S.addDays(date, 6); const ss = S.sunSign(S.noonParis(S.addDays(date, 2)));
  const range = `${S.labelShort(date)} – ${S.labelShort(end)}`;
  await build("semaine", "or", {
    eyebrow: "Énergie de la semaine", dateLabel: range,
    cover: (part, a, b) => ({ eyebrow: range, l1: "Les 12", l2: "énergies", l3: "de la semaine", size: 140, sub: `Le Soleil est en <b>${C.SIGNS[ss]}</b>`, range: sparkle(a, b) }),
    sign: (i) => { const h = (ss - i + 12) % 12; return { key: C.SUN_KEY[ss], paras: [`Cette semaine, le Soleil en ${C.SIGNS[ss]} apporte ${C.lc(C.SUN_LINE[ss])}`, `Pour toi, ${C.SIGNS[i]}, cela touche <b>${C.HOUSE[h]}</b>. ${C.HOUSE_DETAIL[h]}`, C.SIGN_NUANCE[i], `Conseil de la semaine : ${C.lc(C.HOUSE_TIP[h])}`] }; },
    caption: (part, a, b) => `🌞 Énergie de la semaine · ${range}\n\nCette semaine, le Soleil est en ${C.SIGNS[ss]}. ${C.SUN_LINE[ss]}\n\n👉 Glisse pour trouver ton signe : ${sparkle(a, b)}\n\n${tail()}\n\n${tags(["#energiedelasemaine", "#horoscopedelasemaine"])}`,
  });
}

// ── Mois (fond or), le 1er ──
if (cfg.publierMoisLe1er && date.endsWith("-01") && (!only || only === "mois")) {
  const [y, m] = date.split("-").map(Number); const mname = C.MONTHS[m - 1];
  const s1 = S.sunSign(S.noonParis(date)); const lastDay = S.addDays(new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10), -1);
  const s2 = S.sunSign(S.noonParis(lastDay));
  const sunTxt = s1 === s2 ? `le Soleil traverse le ${C.SIGNS[s1]}` : `le Soleil passe du ${C.SIGNS[s1]} au ${C.SIGNS[s2]}`;
  const label = `${mname.charAt(0).toUpperCase() + mname.slice(1)} ${y}`;
  const de = /^[aeiouéèêh]/i.test(mname) ? `d'${mname}` : `de ${mname}`;
  await build("mois", "or", {
    eyebrow: "Énergie du mois", dateLabel: label,
    cover: (part, a, b) => ({ eyebrow: label, l1: "Les 12", l2: "énergies", l3: de, size: 140, sub: `Ce mois-ci, ${sunTxt}`, range: sparkle(a, b) }),
    sign: (i) => { const h = (s1 - i + 12) % 12; return { key: C.SUN_KEY[s1], paras: [`Ce mois-ci, le Soleil en ${C.SIGNS[s1]} apporte ${C.lc(C.SUN_LINE[s1])}`, `Pour toi, ${C.SIGNS[i]}, cela touche <b>${C.HOUSE[h]}</b>. ${C.HOUSE_DETAIL[h]}`, C.SIGN_NUANCE[i], `Conseil du mois : ${C.lc(C.HOUSE_TIP[h])}`] }; },
    caption: (part, a, b) => `🌞 Énergie du mois · ${label}\n\nCe mois-ci, ${sunTxt}. ${C.SUN_LINE[s1]}\n\n👉 Glisse pour trouver ton signe : ${sparkle(a, b)}\n\n${tail()}\n\n${tags(["#energiedumois", "#horoscopedumois"])}`,
  });
}

// ── Reel du jour (vidéo) ──
if (cfg.publierReelChaqueJour !== false && (!only || only === "reel")) {
  const d = S.noonParis(date); const ms = S.moonSign(d); const ph = S.moonPhase(d); const label = S.labelDay(date);
  try {
    const r = await buildReel({ date, cfg, OUT, ms, ph, label, phaseAngle: S.moonPhaseAngle(d) });
    const hook = ["Quelle est l'énergie de ton signe aujourd'hui ?", "Reste jusqu'à ton signe 👀", "Ton signe est dans cette vidéo ✨", "12 signes, 12 énergies : trouvez la vôtre."][seedOf(date) % 4];
    posts.unshift({ id: `${date}-reel`, kind: "reel", part: 1, video: r.file, images: [], caption: `${ph.emoji} ${hook}\n\nÉnergie du jour · ${label}. La Lune est en ${C.SIGNS[ms]} (${ph.name.toLowerCase()}). ${C.MOON_LINE[ms]}\n\n${cta()}\n\n🔗 Ta guidance complète : lien en bio (${cfg.siteApp}). Consultations : ${cfg.siteBoutique}\n\n${tags(["#reelsastro", "#energiedujour"])}` });
    console.log(`Reel prêt : ${r.seconds} s (${r.long ? "long" : "court"})`);
  } catch (e) { console.error("Reel non généré :", e.message); }
}

// ── Numérologie du mois (le 1er) : carrousel + Reel ──
if (cfg.publierNumerologieLe1er !== false && date.endsWith("-01") && (!only || only === "numero")) {
  try {
    const p = numerologyPost({ date, cfg, OUT }); await renderNumerology(p);
    posts.push({ id: p.id, kind: "numero", part: 1, images: p.jobs.map((j) => path.relative(OUT, j.file)), caption: p.caption });
    const r = await buildNumerologyReel({ date, cfg, OUT });
    posts.push({ id: `${date}-numero-reel`, kind: "reel", part: 1, video: r.file, images: [], caption: `🔢 Quel est le nombre de ton mois ?\n\nNumérologie · ${p.label} : le nombre du mois est le ${p.S.n.um}. ${p.N.key} : ${p.N.energy}\n\n✨ Et toi, quel est ton nombre ? Découvre ta numérologie personnelle avec ta date de naissance : lien en bio (${cfg.siteApp}).\n\n#numerologie #numerologiedumois #reelsspiritualite #chemindevie #guidancespirituelle` });
    console.log("Numérologie prête");
  } catch (e) { console.error("Numérologie non générée :", e.message); }
}

fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify({ date, posts }, null, 2));
console.log(`${posts.length} publication(s) préparée(s) pour le ${date} :`, posts.map((p) => p.id).join(", ") || "aucune");

// Numérologie du mois : nombre universel du mois = (année réduite + mois) réduit. Les nombres maîtres 11 et 22 sont conservés.
import path from "node:path";
import { THEMES, css, head, logo, footer, esc, renderAll } from "./render.mjs";
import * as C from "./content.mjs";

const digits = (n) => String(n).split("").reduce((a, d) => a + Number(d), 0);
export function reduce(n, keepMaster = true) { while (n > 9 && !(keepMaster && (n === 11 || n === 22))) n = digits(n); return n; }
export function numerologyMonth(year, month) {
  const raw = digits(year);                 // 2027 → 11
  const yearNum = reduce(raw);              // 11 (nombre maître)
  const yearBase = reduce(raw, false);      // 2
  const monthNum = reduce(month, false);    // janvier = 1, novembre = 2…
  const sum = yearBase + monthNum;
  const um = reduce(sum);
  return { raw, yearNum, yearBase, monthNum, sum, um };
}
export const monthDe = (m) => (/^[aeiouéèêh]/i.test(C.MONTHS[m - 1]) ? `d'${C.MONTHS[m - 1]}` : `de ${C.MONTHS[m - 1]}`);

export const NUM = {
  1: { key: "Nouveau départ", title: "Le mois de l'initiative", year: "une année pour démarrer et poser de nouvelles bases",
    energy: "Un 1 ouvre un cycle. C'est le moment de lancer ce que tu repoussais, de te faire confiance et de prendre les devants. L'énergie est franche, tournée vers l'action et l'indépendance.",
    faire: ["Lance un projet, même petit", "Décide sans attendre l'accord de tout le monde", "Affirme ce que tu veux vraiment"],
    attention: "L'impatience ou l'envie de tout faire seul peut fatiguer. Demande de l'aide quand tu en as besoin.", question: "Qu'est-ce que je commence ce mois-ci, rien que pour moi ?" },
  2: { key: "Coopération", title: "Le mois de l'écoute", year: "une année de patience, de partenariats et de douceur",
    energy: "Un 2 invite à ralentir et à relier. L'énergie est douce, tournée vers les relations, la patience et la coopération. Les choses avancent mieux à deux que tout seul.",
    faire: ["Écoute avant de répondre", "Renforce un lien qui compte", "Avance sans forcer, avec patience"],
    attention: "La sensibilité est plus vive : évite de te perdre dans les doutes ou de t'effacer pour l'autre.", question: "De quelle relation ai-je envie de prendre soin ?" },
  3: { key: "Expression", title: "Le mois de la créativité", year: "une année pour s'exprimer, créer et tisser du lien",
    energy: "Un 3 apporte de la légèreté, de la parole et de la créativité. On a envie de s'exprimer, de sortir, de rencontrer du monde. C'est un mois pour montrer ce que tu as à dire.",
    faire: ["Crée, écris, partage tes idées", "Sors et vois du monde", "Mets de la joie dans ton quotidien"],
    attention: "L'éparpillement guette : choisis deux ou trois priorités plutôt que dix.", question: "Qu'ai-je envie d'exprimer en ce moment ?" },
  4: { key: "Construction", title: "Le mois des fondations", year: "une année pour construire, structurer et durer",
    energy: "Un 4 demande de l'ordre et de la constance. L'énergie est concrète : on pose des bases solides, on organise, on avance pas à pas vers ce qui dure.",
    faire: ["Organise ton budget, ton espace, ton temps", "Termine ce qui traîne", "Pose une routine simple et tiens-la"],
    attention: "La rigidité peut peser : garde un peu de souplesse.", question: "Quelle base solide puis-je poser ce mois-ci ?" },
  5: { key: "Changement", title: "Le mois du mouvement", year: "une année de liberté, de mouvement et d'ouverture",
    energy: "Un 5 apporte du mouvement, de la nouveauté et un besoin de liberté. Les imprévus sont possibles, et ils peuvent ouvrir des portes si tu restes souple.",
    faire: ["Essaie quelque chose de nouveau", "Voyage, même près de chez toi", "Reste souple face aux changements de plan"],
    attention: "L'envie de tout bouger peut mener à l'impulsivité : respire avant de décider.", question: "Qu'est-ce que j'ai envie de changer, tout doucement ?" },
  6: { key: "Harmonie", title: "Le mois du cœur", year: "une année pour le foyer, l'amour et la responsabilité",
    energy: "Un 6 met l'accent sur la famille, la maison, l'amour et la responsabilité. L'énergie est chaleureuse, tournée vers le soin et la recherche d'équilibre.",
    faire: ["Prends soin de ton foyer et de tes proches", "Cherche l'équilibre entre donner et recevoir", "Embellis ton environnement"],
    attention: "Tu peux vouloir trop en faire pour les autres : pense à toi aussi.", question: "Qu'est-ce qui me fait me sentir bien chez moi ?" },
  7: { key: "Introspection", title: "Le mois du silence", year: "une année pour comprendre, réfléchir et se recentrer",
    energy: "Un 7 invite à se retirer pour mieux voir. L'énergie est tournée vers la réflexion, l'étude, la spiritualité et le besoin de calme.",
    faire: ["Prends du temps pour toi, seul(e)", "Lis, apprends, médite", "Fais confiance à ton intuition"],
    attention: "Ne te coupe pas trop des autres : le retrait doit rester doux.", question: "De quel silence ai-je besoin ?" },
  8: { key: "Réalisation", title: "Le mois de l'ambition", year: "une année pour concrétiser et assumer ses ambitions",
    energy: "Un 8 met en avant la concrétisation, le travail et la bonne gestion des ressources. L'énergie est tournée vers l'ambition, l'autorité et les résultats concrets.",
    faire: ["Fixe un objectif clair et réaliste", "Prends tes responsabilités", "Fais le point sur ton énergie et ton budget"],
    attention: "Le contrôle ou la pression peuvent s'installer : garde du temps pour souffler.", question: "Quel objectif concret mérite mon énergie ?" },
  9: { key: "Achèvement", title: "Le mois du bilan", year: "une année pour conclure, lâcher prise et préparer un nouveau cycle",
    energy: "Un 9 clôt un cycle. L'énergie est tournée vers le bilan, le lâcher-prise et la générosité. C'est le moment de faire de la place pour la suite.",
    faire: ["Fais le tri : objets, habitudes, pensées", "Pardonne ou prends du recul", "Donne, aide, transmets"],
    attention: "La nostalgie peut être forte : accueille-la sans t'y installer.", question: "Qu'est-ce que je suis prêt(e) à laisser derrière moi ?" },
  11: { key: "Inspiration", title: "Le mois de l'intuition", year: "une année d'inspiration et d'éveil",
    energy: "Le 11 est un nombre maître : il amplifie la sensibilité, l'intuition et l'inspiration. L'énergie est intense, tournée vers les idées et la vision d'ensemble.",
    faire: ["Écoute tes intuitions et note-les", "Partage une idée qui t'inspire", "Prends soin de toi : sommeil et calme"],
    attention: "La tension intérieure peut monter : ancre-toi dans des gestes simples.", question: "Que me souffle mon intuition en ce moment ?" },
  22: { key: "Grande construction", title: "Le mois du bâtisseur", year: "une année pour bâtir quelque chose de solide et de grand",
    energy: "Le 22 est un nombre maître : il relie la vision et le concret. L'énergie est tournée vers les grands projets et tout ce qui peut durer.",
    faire: ["Donne forme à une grande idée", "Planifie à long terme", "Entoure-toi de personnes fiables"],
    attention: "Viser grand ne dispense pas d'avancer pas à pas.", question: "Quel projet ai-je envie de bâtir pour durer ?" },
};

// Textes du calcul, partagés entre les images et le Reel.
export function calcSteps(year, month) {
  const n = numerologyMonth(year, month); const mname = C.MONTHS[month - 1];
  const ySteps = String(year).split("").join(" + ") + " = " + n.raw + (n.raw > 9 ? " → " + (n.raw === 11 || n.raw === 22 ? `${String(n.raw).split("").join(" + ")} = ${n.yearBase}` : String(n.raw).split("").join(" + ") + " = " + n.yearBase) : "");
  const mLine = month > 9 ? `${mname} = ${month} → ${String(month).split("").join(" + ")} = ${n.monthNum}` : `${mname} = ${n.monthNum}`;
  const master = (v) => (v === 11 || v === 22 ? ` (nombre maître ${v})` : "");
  return { n, ySteps, mLine, masterYear: n.raw === 11 || n.raw === 22 ? n.raw : null, sumLine: `${n.yearBase} + ${n.monthNum} = ${n.sum}${n.sum !== n.um ? ` → ${String(n.sum).split("").join(" + ")} = ${n.um}` : ""}`, masterMonth: master(n.um) };
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function numerologyPost({ date, cfg, OUT }) {
  const [y, m] = date.split("-").map(Number); const T = THEMES.or;
  const S = calcSteps(y, m), N = NUM[S.n.um], mname = C.MONTHS[m - 1], label = `${cap(mname)} ${y}`;
  const eyebrow = `Numérologie · ${label}`;
  const shell = (inner, small = true) => `<!doctype html><html><head>${head}<style>${css(T)}
.h{font-family:'Crimson Text',serif;font-weight:600;line-height:1.05}.row{border:2px solid ${T.line};border-radius:18px;padding:20px 36px;margin-top:16px;text-align:left}
.row small{display:block;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:${T.sub};font-weight:700}.row b{display:block;font-size:46px;margin-top:8px;font-family:'Crimson Text',serif}
.hl{background:${T.chip};color:${T.chipInk}}.hl small{color:#c1a562}
li{list-style:none;margin-top:26px;padding-left:46px;position:relative;font-size:36px;line-height:1.3;font-weight:600}li:before{content:"";position:absolute;left:0;top:14px;width:18px;height:18px;border-radius:50%;background:${T.accent}}
</style></head><body><div class="frame"></div><div class="frame2"></div>${logo(T, 96, 72)}
<div class="c eyebrow" style="top:190px;font-size:26px">${esc(eyebrow)}</div>${inner}</body></html>`;
  const slides = [];
  // 1 couverture
  slides.push(`<!doctype html><html><head>${head}<style>${css(T)}</style></head><body><div class="frame"></div><div class="frame2"></div>
${logo(T, 190, 80)}
<div class="c eyebrow" style="top:300px">Numérologie du mois</div>
<div class="c serif" style="top:350px;font-size:112px;font-weight:600;line-height:1">${esc(label)}</div>
<div class="ring" style="width:430px;height:430px;top:520px;border-width:3px;opacity:1"></div><div class="c serif" style="top:540px;font-size:${S.n.um > 9 ? 280 : 330}px;font-weight:600;line-height:1.1">${S.n.um}</div>
<div class="c serif" style="top:990px;font-size:80px;font-style:italic;color:${T.accent}">${esc(N.key)}</div>
<div class="c" style="top:1100px;font-size:38px;color:${T.sub}">${esc(N.title)}</div>
<div class="c" style="bottom:96px;font-size:28px;letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:${T.accent}">Glisse pour tout comprendre →</div></body></html>`);
  // 2 calcul
  slides.push(shell(`<div class="c h" style="top:262px;font-size:92px">Comment on<br>le calcule ?</div>
<div style="position:absolute;left:96px;right:96px;top:450px">
<div class="row"><small>Année ${y}</small><b>${esc(S.ySteps)}</b></div>
<div class="row"><small>Mois</small><b>${esc(S.mLine)}</b></div>
<div class="row hl"><small>Nombre du mois</small><b>${esc(S.sumLine)}</b></div></div>
<div class="c" style="top:960px;padding:0 96px;font-size:29px;line-height:1.4;text-align:left">${S.masterYear ? `Le ${S.masterYear} est un <b>nombre maître</b> : on garde sa tonalité, mais on additionne sa forme réduite (${S.n.yearBase}) pour obtenir le nombre du mois.` : `L'année ${y} se réduit à ${S.n.yearBase}. On y ajoute le numéro du mois pour obtenir l'énergie du mois.`}</div>
${footer(T, cfg)}`));
  // 3 énergie
  slides.push(shell(`<div class="c h" style="top:262px;font-size:80px">L'énergie du mois</div>
<div class="c serif" style="top:392px;font-size:200px;font-weight:600;line-height:1">${S.n.um}</div>
<div class="c serif" style="top:620px;font-size:64px;font-style:italic;color:${T.accent}">${esc(N.key)}</div>
<div class="c" style="top:730px;padding:0 96px;font-size:31px;line-height:1.45;text-align:left"><p>${esc(N.energy)}</p>
<p style="margin-top:18px;color:${T.sub}">En ${y}, ${esc(NUM[S.n.yearNum].year)}. Le mois ${monthDe(m)} s'inscrit dans ce mouvement.</p></div>${footer(T, cfg)}`));
  // 4 à faire
  slides.push(shell(`<div class="c h" style="top:262px;font-size:76px">Ce mois-ci,<br>tu es invité(e) à…</div>
<ul style="position:absolute;left:110px;right:96px;top:520px">${N.faire.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
<div style="position:absolute;left:96px;right:96px;top:900px" class="row"><small>À garder en tête</small><span style="display:block;font-size:30px;line-height:1.4;margin-top:10px">${esc(N.attention)}</span></div>${footer(T, cfg)}`));
  // 5 question
  slides.push(shell(`<div class="c eyebrow" style="top:330px">La question du mois</div>
<div class="c serif" style="top:430px;padding:0 100px;font-size:86px;font-style:italic;line-height:1.15;font-weight:600">« ${esc(N.question)} »</div>
<div class="c" style="top:800px;padding:0 110px;font-size:32px;line-height:1.45;color:${T.sub}">Prends deux minutes pour y répondre par écrit, sans te censurer. Tu peux aussi nous dire en commentaire ce que ça t'inspire.</div>${footer(T, cfg)}`));
  // 6 appel
  slides.push(shell(`<div class="c h" style="top:262px;font-size:92px">Et toi, quel est<br><i style="color:${T.accent}">ton</i> nombre ?</div>
<div class="c" style="top:610px;padding:0 100px;font-size:34px;line-height:1.45">Découvre ta <b>numérologie personnelle</b>, calculée avec ta date de naissance : ton chemin de vie, ton année personnelle et plus encore.</div>
<div class="row" style="position:absolute;left:96px;right:96px;top:900px"><small>Astuce</small><span style="display:block;font-size:29px;line-height:1.4;margin-top:10px">Ton année personnelle : jour + mois de ta naissance + année en cours, réduits à un seul chiffre.</span></div>${footer(T, cfg)}`));
  const id = `${date}-numero`, dir = path.join(OUT, id);
  const jobs = slides.map((html, k) => ({ html, file: path.join(dir, `${k}.jpg`) }));
  const caption = `🔢 Numérologie ${monthDe(m).replace("de ", "de ").replace("d'", "d'")} ${y} · le nombre du mois est le ${S.n.um}\n\n${N.key} : ${N.energy}\n\n👉 Glisse pour comprendre le calcul, ce que ce nombre t'invite à faire et la question du mois.\n\n✨ Et toi, quel est ton nombre ? Découvre ta numérologie personnelle avec ta date de naissance : lien en bio (${cfg.siteApp}).\n💬 Dis-nous en commentaire ce que ce nombre t'inspire.\n\n#numerologie #numerologiedumois #chemindevie #spiritualite #guidancespirituelle`;
  return { id, jobs, caption, S, N, label };
}
export async function renderNumerology(p) { await renderAll(p.jobs); }

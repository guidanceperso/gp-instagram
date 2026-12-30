import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { SIGNS, GLYPHS } from "./content.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const png = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets", f)).toString("base64");

export const THEMES = {
  nuit: { bg: "radial-gradient(900px 900px at 50% 38%, #26385f 0%, #1b2741 48%, #0f1830 100%)", ink: "#f3ecdc", sub: "#c9cfdc", accent: "#c1a562", line: "#c1a56266", logo: "logo_ivoire.png", chip: "#c1a562", chipInk: "#1b2741" },
  or: { bg: "radial-gradient(900px 900px at 50% 36%, #efdcab 0%, #d9bf80 55%, #c1a562 100%)", ink: "#1b2741", sub: "#35415f", accent: "#1b2741", line: "#1b274155", logo: "logo_orig.png", chip: "#1b2741", chipInk: "#f3ecdc" },
};

export const css = (t) => `*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;background:${t.bg};color:${t.ink};font-family:'Inter',sans-serif;position:relative;overflow:hidden}
.frame{position:absolute;inset:34px;border:2px solid ${t.line}}.frame2{position:absolute;inset:48px;border:1px solid ${t.line}}
.c{position:absolute;left:0;right:0;text-align:center}
.eyebrow{font-size:30px;letter-spacing:.34em;text-transform:uppercase;color:${t.accent};font-weight:700}
.serif{font-family:'Crimson Text',serif}.glyph{font-family:'DejaVu Sans',sans-serif;color:${t.accent};line-height:1}
.ring{position:absolute;left:50%;transform:translateX(-50%);border:2px solid ${t.line};border-radius:50%}
.cta{display:inline-block;background:${t.chip};color:${t.chipInk};border-radius:999px;padding:18px 40px;font-weight:700;font-size:32px}`;
export const head = `<meta charset="utf-8"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,600;1,600&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">`;
export const logo = (t, h, top) => `<img src="${png(t.logo)}" style="position:absolute;left:50%;transform:translateX(-50%);top:${top}px;height:${h}px">`;
export const footer = (t, cfg) => `<div class="c" style="bottom:92px"><span class="cta">Ta guidance complète · ${cfg.siteApp}</span><div style="margin-top:22px;font-size:25px;color:${t.sub}">Consultations : ${cfg.siteBoutique}</div></div>`;
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// cover: {eyebrow, l1, l2, l3, sub, range, size}
export function coverHtml(theme, cfg, c) {
  const t = THEMES[theme];
  return `<!doctype html><html><head>${head}<style>${css(t)}</style></head><body><div class="frame"></div><div class="frame2"></div>
<div class="ring" style="width:880px;height:880px;top:230px;opacity:.7"></div><div class="ring" style="width:640px;height:640px;top:350px;opacity:.5"></div>
${logo(t, 210, 80)}
<div class="c" style="top:370px"><div class="eyebrow">${esc(c.eyebrow)}</div>
<div class="serif" style="font-size:${c.size || 140}px;line-height:1.02;margin:40px 0 26px;font-weight:600">${esc(c.l1)}<br><span style="color:${t.accent};font-style:italic">${esc(c.l2)}</span><br>${esc(c.l3)}</div>
<div style="font-size:34px;color:${t.sub};padding:0 80px">${c.sub}</div></div>
<div class="c" style="bottom:110px;font-size:28px;letter-spacing:.18em;color:${t.accent};text-transform:uppercase;font-weight:600">${esc(c.range)} · glisse →</div></body></html>`;
}
// sign: {i, eyebrow, date, key, body, tip}  ou  {i, eyebrow, date, key, paras:[p1,p2,p3,p4]} (version avec plus de texte)
export function signHtml(theme, cfg, s) {
  const t = THEMES[theme];
  if (s.paras) {
    const [p1, p2, p3, p4] = s.paras;
    return `<!doctype html><html><head>${head}<style>${css(t)}</style></head><body><div class="frame"></div><div class="frame2"></div>
${logo(t, 96, 72)}
<div class="c" style="top:182px"><div class="eyebrow" style="font-size:26px">${esc(s.eyebrow)}</div><div style="font-size:34px;color:${t.ink};margin-top:8px;font-weight:600">${esc(s.date)}</div></div>
<div class="ring" style="width:200px;height:200px;top:285px"></div><div class="glyph c" style="top:300px;font-size:120px">${GLYPHS[s.i]}</div>
<div class="c serif" style="top:505px;font-size:92px;font-weight:600;line-height:1">${SIGNS[s.i]}</div>
<div class="c serif" style="top:610px;font-size:46px;font-style:italic;color:${t.accent}">${esc(s.key)}</div>
<div class="c" style="top:672px;padding:0 92px;font-size:29px;line-height:1.42;text-align:left">
<p>${p1}</p><p style="margin-top:14px">${p2}</p><p style="margin-top:14px;color:${t.accent};font-weight:600">${p3}</p><p style="margin-top:14px;color:${t.sub}">${p4}</p></div>
${footer(t, cfg)}</body></html>`;
  }
  return `<!doctype html><html><head>${head}<style>${css(t)}</style></head><body><div class="frame"></div><div class="frame2"></div>
${logo(t, 118, 80)}
<div class="c" style="top:212px"><div class="eyebrow">${esc(s.eyebrow)}</div><div style="font-size:38px;color:${t.ink};margin-top:10px;font-weight:600">${esc(s.date)}</div></div>
<div class="ring" style="width:330px;height:330px;top:318px"></div><div class="glyph c" style="top:350px;font-size:210px">${GLYPHS[s.i]}</div>
<div class="c serif" style="top:700px;font-size:128px;font-weight:600;line-height:1">${SIGNS[s.i]}</div>
<div class="c serif" style="top:846px;font-size:64px;font-style:italic;color:${t.accent}">${esc(s.key)}</div>
<div class="c" style="top:944px;padding:0 110px;font-size:35px;line-height:1.4">${s.body}<br><span style="color:${t.sub}">${esc(s.tip)}</span></div>
${footer(t, cfg)}</body></html>`;
}

export async function renderAll(jobs, size = { width: 1080, height: 1350 }) { // jobs: [{html, file}]
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: size });
  for (const j of jobs) {
    await p.setContent(j.html, { waitUntil: "networkidle" }).catch(async () => { await p.setContent(j.html); });
    await p.evaluate(() => document.fonts && document.fonts.ready);
    await p.waitForTimeout(300);
    fs.mkdirSync(path.dirname(j.file), { recursive: true });
    await p.screenshot({ path: j.file, type: "jpeg", quality: 92 });
  }
  await b.close();
}

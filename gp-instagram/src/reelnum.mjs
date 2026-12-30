// Reel de la numérologie du mois (animation image par image + musique originale), fond or.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { chromium } from "playwright";
import * as C from "./content.mjs";
import { makeMusic } from "./music.mjs";
import { calcSteps, NUM, monthDe } from "./numerologie.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const png = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets", f)).toString("base64");
const FPS = 30;
function ffmpegBin() { if (spawnSync("ffmpeg", ["-version"]).status === 0) return "ffmpeg"; spawnSync("sudo", ["apt-get", "install", "-y", "ffmpeg"], { stdio: "inherit" }); return "ffmpeg"; }

const PAGE = (P) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,600;1,600&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;position:relative;background:radial-gradient(1200px 1200px at 50% 38%,#efdcab 0%,#d9bf80 55%,#c1a562 100%);color:#1b2741;font-family:'Inter',sans-serif}
.abs{position:absolute;left:0;right:0;text-align:center;will-change:transform,opacity}
.serif{font-family:'Crimson Text',serif}.sub{color:#35415f}.navy{color:#1b2741}
.eyebrow{font-size:32px;letter-spacing:.3em;text-transform:uppercase;font-weight:700}
.row{position:absolute;left:90px;right:90px;border:3px solid #1b274155;border-radius:24px;padding:26px 40px;text-align:left}
.row small{display:block;font-size:28px;letter-spacing:.14em;text-transform:uppercase;color:#35415f;font-weight:700}
.row b{display:block;font-size:64px;margin-top:10px;font-family:'Crimson Text',serif}
.hl{background:#1b2741;color:#f3ecdc}.hl small{color:#c1a562}
.ring{position:absolute;border:3px solid #1b274166;border-radius:50%}
.cta{display:inline-block;background:#1b2741;color:#f3ecdc;border-radius:999px;padding:24px 56px;font-weight:700;font-size:46px}
.bul{position:absolute;left:120px;right:90px;font-size:52px;line-height:1.25;font-weight:600;padding-left:62px}
.bul:before{content:"";position:absolute;left:0;top:18px;width:26px;height:26px;border-radius:50%;background:#1b2741}
</style></head><body>
<div class="ring" id="r1" style="left:90px;top:360px;width:900px;height:900px"></div><div class="ring" id="r2" style="left:190px;top:460px;width:700px;height:700px"></div>
<img id="logo" src="${png("logo_orig.png")}" style="position:absolute;left:50%;transform-origin:50% 0">
<div id="h0" class="abs eyebrow"></div>
<div id="h1" class="abs serif" style="font-size:150px;line-height:1.05;font-weight:600">Quel est<br>le nombre</div>
<div id="h2" class="abs serif" style="font-size:150px;line-height:1.05;font-weight:600;font-style:italic">de ton mois ?</div>
<div id="cT" class="abs serif" style="font-size:96px;line-height:1.05;font-weight:600">Comment on<br>le calcule ?</div>
<div class="row" id="c1"><small>Année</small><b id="c1t"></b></div>
<div class="row" id="c2"><small>Mois</small><b id="c2t"></b></div>
<div class="row hl" id="c3"><small>Nombre du mois</small><b id="c3t"></b></div>
<div id="badge" style="position:absolute;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;border:4px solid #1b2741;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 0 90px 10px #efdcab"><span class="serif" id="bnum" style="font-size:${P.um > 9 ? 300 : 360}px;font-weight:600;line-height:1"></span></div>
<div id="eK" class="abs serif" style="font-size:96px;font-style:italic"></div>
<div id="eT" class="abs sub" style="font-size:44px"></div>
<div id="eX" class="abs" style="font-size:44px;line-height:1.42;padding:0 90px;font-weight:500"></div>
<div id="dH" class="abs serif" style="font-size:104px;line-height:1.05;font-weight:600">Ce mois-ci,<br>tu es invité(e) à…</div>
<div class="bul" id="d1"></div><div class="bul" id="d2"></div><div class="bul" id="d3"></div>
<div id="qA" class="abs sub" style="font-size:36px;letter-spacing:.14em;text-transform:uppercase;font-weight:700">À garder en tête</div>
<div id="qAt" class="abs" style="font-size:44px;line-height:1.4;padding:0 100px;font-weight:600"></div>
<div id="qL" class="abs eyebrow">La question du mois</div>
<div id="qT" class="abs serif" style="font-size:90px;line-height:1.15;font-style:italic;padding:0 80px;font-weight:600"></div>
<div id="oT" class="abs serif" style="font-size:104px;line-height:1.05;font-weight:600">Et toi,<br>quel est <i>ton</i> nombre ?</div>
<div id="oX" class="abs" style="font-size:44px;line-height:1.4;padding:0 90px">Découvre ta <b>numérologie personnelle</b>, calculée avec ta date de naissance.</div>
<div id="oC" class="abs"><span class="cta">${P.site}</span></div>
<div id="oS" class="abs sub" style="font-size:36px;letter-spacing:.12em;text-transform:uppercase;font-weight:700">Lien en bio · Suis @guidance_perso</div>
<script>
const P=${JSON.stringify(P)};const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));const eo=x=>1-Math.pow(1-cl(x),3);const sm=x=>{x=cl(x);return x*x*(3-2*x)};const lerp=(a,b,k)=>a+(b-a)*k;
const place=(el,top,op,dy=0,sc=1)=>{el.style.top=top+"px";el.style.opacity=op;el.style.transform="translateY("+dy+"px) scale("+sc+")"};
$("h0").textContent=P.label;$("c1t").textContent=P.ySteps;$("c2t").textContent=P.mLine;$("c3t").textContent=P.sumLine;$("bnum").textContent=P.um;
$("eK").textContent=P.key;$("eT").textContent=P.title;$("eX").textContent=P.energy;
["d1","d2","d3"].forEach((id,i)=>$(id).textContent=P.faire[i]);$("qAt").textContent=P.attention;$("qT").textContent="« "+P.question+" »";
const D=P.D,tB=D.hook,tC=tB+D.calc,tD=tC+D.energy,tE=tD+D.faire,tF=tE+D.q,tEnd=tF+D.outro;
const fadeOut=(t,end,d=0.35)=>1-sm((t-(end-d))/d);
window.draw=function(t){
  const rot=t*6;$("r1").style.transform="rotate("+rot+"deg) scale("+(1+0.02*Math.sin(t))+")";$("r2").style.transform="rotate("+(-rot*1.3)+"deg)";const ro=(t<tB||t>=tF)?0.75:0.13;$("r1").style.opacity=ro;$("r2").style.opacity=ro;
  // logo
  const lg=$("logo");let lh=lerp(230,100,sm((t-tB)/0.6)),lt=lerp(240,110,sm((t-tB)/0.6));if(t>=tF-0.3){const k=sm((t-(tF-0.3))/0.6);lh=lerp(100,230,k);lt=lerp(110,190,k)}
  lg.style.height=lh+"px";lg.style.top=lt+"px";lg.style.opacity=eo(t/0.5);lg.style.transform="translateX(-50%)";
  // accroche
  const ho=t<tB?fadeOut(t,tB):0;
  place($("h0"),560,eo((t-0.1)/0.5)*ho,0);
  place($("h1"),660,eo((t-0.35)/0.6)*ho,(1-eo((t-0.35)/0.6))*40);
  place($("h2"),960,eo((t-0.9)/0.6)*ho,(1-eo((t-0.9)/0.6))*40);
  // calcul
  const cu=t-tB,co=t>=tB&&t<tC?fadeOut(t,tC,0.1)*0+1:0;
  const showCalc=t>=tB&&t<tD?1:0;
  const rowsOut=t<tC-0.4?1:1-sm((t-(tC-0.4))/0.4);
  place($("cT"),290,showCalc*eo(cu/0.5)*rowsOut,(1-eo(cu/0.5))*30);
  [["c1",520,0.7],["c2",700,2.2],["c3",880,3.7]].forEach(([id,top,dl])=>{const v=eo((cu-dl)/0.5);place($(id),top,showCalc*v*rowsOut,(1-v)*34)});
  // badge (le nombre)
  const bIn=eo((cu-5.2)/0.7),toC=sm((t-tC)/0.8);let by=lerp(1420,520,toC),bs=lerp(0.8,0.55,toC);
  let bo=t<tB+5.2?0:(t<tD?bIn:1-sm((t-tD)/0.4));
  const b=$("badge");b.style.opacity=bo;b.style.transform="translate(540px,"+by+"px) scale("+(t<tC?lerp(0.3,0.8,bIn):bs)+")";
  // énergie
  const eu=t-tC,eOn=t>=tC&&t<tD?fadeOut(t,tD):0;
  place($("eK"),820,eOn*eo((eu-0.5)/0.5),(1-eo((eu-0.5)/0.5))*30);
  place($("eT"),960,eOn*eo((eu-0.9)/0.5),(1-eo((eu-0.9)/0.5))*30);
  place($("eX"),1060,eOn*eo((eu-1.4)/0.7),(1-eo((eu-1.4)/0.7))*30);
  // à faire
  const du=t-tD,dOn=t>=tD&&t<tE?fadeOut(t,tE):0;
  place($("dH"),330,dOn*eo(du/0.5),(1-eo(du/0.5))*30);
  [["d1",760,0.9],["d2",960,2.8],["d3",1160,4.7]].forEach(([id,top,dl])=>{const v=eo((du-dl)/0.5);place($(id),top,dOn*v,(1-v)*34)});
  // question
  const qu=t-tE,qOn=t>=tE&&t<tF?fadeOut(t,tF):0;
  place($("qA"),520,qOn*eo((qu-0.2)/0.5),(1-eo((qu-0.2)/0.5))*30);place($("qAt"),600,qOn*eo((qu-0.5)/0.5),(1-eo((qu-0.5)/0.5))*30);
  place($("qL"),960,qOn*eo((qu-2.6)/0.5),0);place($("qT"),1040,qOn*eo((qu-3.0)/0.7),(1-eo((qu-3.0)/0.7))*34);
  // fin
  const ou=t-tF,oOn=t>=tF?1:0;
  place($("oT"),600,oOn*eo((ou-0.4)/0.6),(1-eo((ou-0.4)/0.6))*40);place($("oX"),960,oOn*eo((ou-1.1)/0.5),(1-eo((ou-1.1)/0.5))*30);
  place($("oC"),1180,oOn*eo((ou-1.7)/0.5),(1-eo((ou-1.7)/0.5))*30,lerp(.9,1,eo((ou-1.7)/0.5)));place($("oS"),1330,oOn*eo((ou-2.3)/0.5),0);
};
window.draw(0);
</script></body></html>`;

export async function buildNumerologyReel({ date, cfg, OUT }) {
  const [y, m] = date.split("-").map(Number);
  const S = calcSteps(y, m), N = NUM[S.n.um], mname = C.MONTHS[m - 1];
  const D = { hook: 2.8, calc: 8.2, energy: 8.0, faire: 8.0, q: 6.6, outro: 5.0 };
  const total = D.hook + D.calc + D.energy + D.faire + D.q + D.outro;
  const P = { um: S.n.um, label: `${mname.charAt(0).toUpperCase() + mname.slice(1)} ${y}`, ySteps: S.ySteps, mLine: S.mLine, sumLine: S.sumLine, key: N.key, title: N.title, energy: N.energy, faire: N.faire, attention: N.attention, question: N.question, site: cfg.siteApp, D };
  const dir = path.join(OUT, "reelnum"); fs.mkdirSync(dir, { recursive: true });
  const wav = path.join(dir, "music.wav");
  const bellTimes = [D.hook + 0.2, D.hook + 2.7, D.hook + 4.2, D.hook + 5.2, D.hook + D.calc, D.hook + D.calc + D.energy, D.hook + D.calc + D.energy + 0.9, D.hook + D.calc + D.energy + 2.8, D.hook + D.calc + D.energy + 4.7, D.hook + D.calc + D.energy + D.faire, D.hook + D.calc + D.energy + D.faire + D.q];
  makeMusic({ file: wav, total, rootMidi: 48 + (S.n.um % 12), bellTimes, seed: Number(date.replaceAll("-", "")) + 7, dayNum: Math.floor(Date.UTC(y, m - 1, 1) / 86400000) });
  const ff = ffmpegBin(), final = path.join(dir, "reel.mp4"), part = path.join(dir, "reel.part.mp4");
  const enc = spawn(ff, ["-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", "-f", "mp4", part], { stdio: ["pipe", "ignore", "pipe"] });
  let err = ""; enc.stderr.on("data", (b) => { err = (err + b).slice(-800); });
  const done = new Promise((res, rej) => enc.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg a échoué : " + err)))));
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(PAGE(P), { waitUntil: "networkidle" }).catch(async () => { await pg.setContent(PAGE(P)); });
  await pg.evaluate(() => document.fonts && document.fonts.ready); await pg.waitForTimeout(400);
  for (let f = 0, n = Math.round(total * FPS); f < n; f++) {
    await pg.evaluate((t) => window.draw(t), f / FPS);
    const img = await pg.screenshot({ type: "jpeg", quality: 88 });
    if (!enc.stdin.write(img)) await new Promise((r) => enc.stdin.once("drain", r));
  }
  enc.stdin.end(); await done; await b.close();
  fs.renameSync(part, final); fs.rmSync(wav, { force: true });
  return { file: "reelnum/reel.mp4", seconds: total, S, N };
}

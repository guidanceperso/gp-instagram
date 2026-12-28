// Reel du jour : vraie animation (roue du zodiaque qui tourne, Lune réelle, transitions), image par image, avec musique originale.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { chromium } from "playwright";
import * as C from "./content.mjs";
import { makeMusic } from "./music.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const png = (f) => "data:image/png;base64," + fs.readFileSync(path.join(ROOT, "assets", f)).toString("base64");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const FPS = 30;

function ffmpegBin() {
  if (spawnSync("ffmpeg", ["-version"]).status === 0) return "ffmpeg";
  console.log("Installation de ffmpeg…");
  spawnSync("sudo", ["apt-get", "install", "-y", "ffmpeg"], { stdio: "inherit" });
  return "ffmpeg";
}

const PAGE = (P) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,600;1,600&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1920px;overflow:hidden;position:relative;background:radial-gradient(1200px 1200px at 50% 38%,#26385f 0%,#1b2741 52%,#0c1429 100%);color:#f3ecdc;font-family:'Inter',sans-serif}
.abs{position:absolute;left:0;right:0;text-align:center;will-change:transform,opacity}
.serif{font-family:'Crimson Text',serif}.gold{color:#c1a562}.sub{color:#c9cfdc}
.eyebrow{font-size:32px;letter-spacing:.34em;text-transform:uppercase;color:#c1a562;font-weight:700}
.glyph{position:absolute;left:0;top:0;font-family:'DejaVu Sans',sans-serif;line-height:1;width:100px;height:100px;margin:-50px 0 0 -50px;display:flex;align-items:center;justify-content:center;font-size:64px}
.star{position:absolute;border-radius:50%;background:#f3ecdc}
.cta{display:inline-block;background:#c1a562;color:#1b2741;border-radius:999px;padding:24px 56px;font-weight:700;font-size:46px}
</style></head><body>
<div id="stars"></div>
<img id="logo" src="${png("logo_ivoire.png")}" style="position:absolute;left:50%;transform-origin:50% 0">
<div id="hookDate" class="abs eyebrow"></div>
<div id="hook0" class="abs serif" style="font-size:150px;line-height:1.05;font-weight:600">Quelle est</div>
<div id="hook1" class="abs serif gold" style="font-size:150px;line-height:1.05;font-weight:600;font-style:italic">votre énergie</div>
<div id="hook2" class="abs serif" style="font-size:150px;line-height:1.05;font-weight:600">du jour ?</div>
<div id="wheel" style="position:absolute;left:0;top:0;width:1080px;height:1920px">
  <svg id="ring" width="1080" height="1920" style="position:absolute;left:0;top:0"></svg>
  <div id="glyphs"></div>
  <div id="mark" style="position:absolute;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#e4cc95;box-shadow:0 0 28px 8px #c1a56299"></div>
</div>
<svg id="moon" width="400" height="400" viewBox="-200 -200 400 400" style="position:absolute;left:0;top:0"></svg>
<div id="mA" class="abs sub" style="font-size:46px"></div>
<div id="mB" class="abs serif" style="font-size:150px;font-weight:600;line-height:1"></div>
<div id="mC" class="abs sub" style="font-size:40px"></div>
<div id="mD" class="abs serif gold" style="font-size:70px;font-style:italic"></div>
<div id="mE" class="abs gold" style="font-size:36px;letter-spacing:.14em;text-transform:uppercase;font-weight:600"></div>
<div id="sName" class="abs serif" style="font-size:150px;font-weight:600;line-height:1"></div>
<div id="sKey" class="abs serif gold" style="font-size:66px;font-style:italic"></div>
<div id="sTxt" class="abs" style="font-size:46px;line-height:1.3;font-weight:600;padding:0 90px"></div>
<div id="sTip" class="abs sub" style="font-size:38px;padding:0 110px"></div>
<div id="oTitle" class="abs serif" style="font-size:124px;line-height:1.05;font-weight:600">Votre guidance<br><span class="gold" style="font-style:italic">complète</span></div>
<div id="oCta" class="abs"><span class="cta">${P.site}</span></div>
<div id="oFollow" class="abs sub" style="font-size:42px;line-height:1.4">Suivez @guidance_perso<br>pour votre énergie chaque matin</div>
<div id="oSave" class="abs gold" style="font-size:36px;letter-spacing:.14em;text-transform:uppercase;font-weight:600">Enregistrez pour demain</div>
<div id="oShop" class="abs sub" style="font-size:32px">Consultations : ${P.shop}</div>
<script>
const P=${JSON.stringify(P)};
const CX=540,CY=650,R=330;
const $=id=>document.getElementById(id);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const sm=x=>{x=cl(x);return x*x*(3-2*x)};
const eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const eo=x=>1-Math.pow(1-cl(x),3);
const lerp=(a,b,k)=>a+(b-a)*k;
// étoiles
(function(){let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};let h="";for(let i=0;i<70;i++){const sz=2+r()*4;h+='<div class="star" data-p="'+r()*6.28+'" data-v="'+(0.6+r())+'" style="left:'+r()*1080+'px;top:'+r()*1920+'px;width:'+sz+'px;height:'+sz+'px"></div>'}$("stars").innerHTML=h})();
const stars=[...document.querySelectorAll(".star")];
// roue
(function(){let h='<circle cx="'+CX+'" cy="'+CY+'" r="'+(R-62)+'" fill="none" stroke="#c1a56244" stroke-width="2"/><circle cx="'+CX+'" cy="'+CY+'" r="'+(R+62)+'" fill="none" stroke="#c1a56244" stroke-width="2"/>';
$("ring").innerHTML=h;
let g="";for(let j=0;j<12;j++)g+='<div class="glyph" id="g'+j+'">'+P.glyphs[j]+'</div>';$("glyphs").innerHTML=g})();
let ticks=null;
(function(){const t=document.createElementNS("http://www.w3.org/2000/svg","g");t.id="ticks";let h="";for(let j=0;j<12;j++){const a=(j*30+15)*Math.PI/180;h+='<line x1="'+(CX+Math.sin(a)*(R-62))+'" y1="'+(CY-Math.cos(a)*(R-62))+'" x2="'+(CX+Math.sin(a)*(R+62))+'" y2="'+(CY-Math.cos(a)*(R+62))+'" stroke="#c1a56255" stroke-width="2"/>'}t.innerHTML=h;$("ring").appendChild(t);ticks=t})();
// Lune réelle
(function(){const a=P.phase,k=(1-Math.cos(a*Math.PI/180))/2,waxing=a<180,r=150,rx=r*Math.abs(1-2*k);
const sweep=k<.5?0:1;const lit=k<.02?"":k>.98?'<circle r="'+r+'" fill="#f3ecdc"/>':'<path d="M0,'+(-r)+' A'+r+','+r+' 0 0,1 0,'+r+' A'+rx+','+r+' 0 0,'+sweep+' 0,'+(-r)+'Z" fill="#f3ecdc"/>';
$("moon").innerHTML='<defs><radialGradient id="gl"><stop offset="55%" stop-color="#c1a562" stop-opacity=".45"/><stop offset="100%" stop-color="#c1a562" stop-opacity="0"/></radialGradient></defs><circle r="196" fill="url(#gl)"/><circle r="'+r+'" fill="#16213a" stroke="#c1a56288" stroke-width="3"/><g transform="'+(waxing?"":"scale(-1,1)")+'" opacity=".96">'+lit+'</g>';})();
const place=(el,top,op,dy=0,sc=1,blur=0)=>{el.style.top=top+"px";el.style.opacity=op;el.style.transform="translateY("+dy+"px) scale("+sc+")";el.style.filter=blur>0.1?"blur("+blur+"px)":"none"};
const T=P.T, tMoon=T.hook, tSigns=T.hook+T.moon, tOut=tSigns+12*T.sl;
const rotMoon=-P.ms*30, rot0=rotMoon-30*((12-P.ms)%12);
const rotAt=k=>rot0-30*k;
function rotation(t){
  if(t<tMoon)return rotMoon+90;
  if(t<tMoon+1.4)return lerp(rotMoon+90,rotMoon,eo((t-tMoon)/1.4));
  if(t<tSigns)return rotMoon;
  const k=Math.min(11,Math.floor((t-tSigns)/T.sl)),u=t-tSigns-k*T.sl;
  const from=k===0?rotMoon:rotAt(k-1),to=rotAt(k),d=k===0?0.8:0.3;
  if(t>=tOut)return rotAt(11);
  return lerp(from,to,eio(u/d));
}
function line(el,top,u,delay,dur){const v=eo((u-delay)/dur);place(el,top,v,(1-v)*34)}
window.draw=function(t){
  // étoiles
  stars.forEach(s=>{const p=+s.dataset.p,v=+s.dataset.v;s.style.opacity=(0.25+0.45*(0.5+0.5*Math.sin(t*v*1.6+p)))*(t>tOut+0.2?0.6:1);s.style.transform="translateY("+(-t*6*v)+"px)"});
  const rot=rotation(t);
  const wheelOp=t<tMoon?0:t<tMoon+0.8?eo((t-tMoon)/0.8):t>tOut?1-eo((t-tOut)/0.6):1;
  const wheelSc=t<tMoon+1.4?lerp(.86,1,eo((t-tMoon)/1.4)):1;
  const wheel=$("wheel");wheel.style.opacity=wheelOp;wheel.style.transform="translate("+CX+"px,"+CY+"px) scale("+wheelSc+") translate("+(-CX)+"px,"+(-CY)+"px)";
  ticks.setAttribute("transform","rotate("+rot+" "+CX+" "+CY+")");
  for(let j=0;j<12;j++){const ang=j*30+rot;let d=((ang+540)%360)-180;const w=sm(1-Math.abs(d)/34);const rad=ang*Math.PI/180;
    const x=CX+Math.sin(rad)*R,y=CY-Math.cos(rad)*R,sc=1+0.75*w;
    const g=$("g"+j);g.style.transform="translate("+x+"px,"+y+"px) scale("+sc+")";g.style.color=w>.5?"#e4cc95":"#f3ecdc";g.style.opacity=0.42+0.58*w;g.style.textShadow=w>.4?"0 0 26px #c1a562aa":"none"}
  {const ang=P.ms*30+rot,rad=ang*Math.PI/180,rr=R+84;$("mark").style.transform="translate("+(CX+Math.sin(rad)*rr)+"px,"+(CY-Math.cos(rad)*rr)+"px)";$("mark").style.opacity=t<tMoon+0.6?0:Math.min(wheelOp,1)*(0.75+0.25*Math.sin(t*4))}
  // Lune
  const mIn=eo((t-tMoon)/1.0),mSc=t<tSigns?lerp(.3,1,mIn):lerp(1,.62,eio((t-tSigns)/0.8)),mOp=t<tMoon?0:t>tOut?1-eo((t-tOut)/0.6):mIn;
  const moon=$("moon");moon.style.opacity=mOp;moon.style.transform="translate("+(CX-200)+"px,"+(CY-200)+"px) scale("+mSc+")";
  // logo
  const lg=$("logo");let lh,lt,lo;
  if(t<tMoon){lh=220;lt=lerp(250,250,0);lo=eo(t/0.5)*(1-sm((t-(tMoon-0.3))/0.3)*0)}else{const k=eio((t-tMoon)/0.7);lh=lerp(220,100,k);lt=lerp(250,115,k);lo=1}
  if(t>=tOut-0.2){const k=sm((t-(tOut-0.2))/0.6);lh=lerp(100,260,k);lt=lerp(115,330,k)}
  lg.style.height=lh+"px";lg.style.top=lt+"px";lg.style.opacity=lo;lg.style.transform="translateX(-50%)";
  // hook
  const hOut=1-sm((t-(tMoon-0.35))/0.35);
  place($("hookDate"),560-lt*0+0,t<tMoon?cl(t/0.5)*hOut:0,0);$("hookDate").textContent=P.label;$("hookDate").style.top="560px";
  [["hook0",690,0.25],["hook1",850,0.6],["hook2",1010,0.95]].forEach(([id,top,dl])=>{const v=eo((t-dl)/0.55)*(t<tMoon?hOut:0);place($(id),top,v,(1-v)*40,1,(1-v)*6)});
  // scène Lune
  const mu=t-tMoon,mOut=1-sm((t-(tSigns-0.15))/0.15);const mv=t>=tMoon&&t<tSigns?1:0;
  const MT=1090;
  line($("mA"),MT,mu,0.5,0.5);$("mA").textContent="La Lune est en";
  line($("mB"),MT+60,mu,0.75,0.6);$("mB").textContent=P.moonName;
  line($("mC"),MT+250,mu,1.15,0.5);$("mC").textContent=P.phaseName;
  line($("mD"),MT+320,mu,1.5,0.5);$("mD").textContent="Énergie : "+P.keyMoon;
  if(P.T.moon>3.4)line($("mE"),MT+440,mu,T.moon-1.1,0.5),$("mE").textContent="Ce que cela change pour vous ↓";else line($("mE"),MT+440,mu,T.moon-0.9,0.4),$("mE").textContent="Pour chaque signe ↓";
  ["mA","mB","mC","mD","mE"].forEach(id=>{const e=$(id);e.style.opacity=mv*(+e.style.opacity)*mOut});
  // scène signes
  let sv=0,k=0,u=0;if(t>=tSigns&&t<tOut){sv=1;k=Math.min(11,Math.floor((t-tSigns)/T.sl));u=t-tSigns-k*T.sl}
  const out=k<11?1-sm((u-(T.sl-0.1))/0.1):1-sm((u-(T.sl-0.2))/0.2),env=sv*out;
  const S=P.signs[k]||P.signs[0];
  const ST=1090;
  $("sName").textContent=S.name;$("sKey").textContent=P.sunKey||S.key;$("sTxt").textContent=S.txt;$("sTip").textContent=S.tip;
  const e=(dl,dur)=>eo((u-(k===0?0.75:0.2)-dl)/dur)*env;
  place($("sName"),ST,e(0,0.35),(1-e(0,0.35))*50,1,(1-e(0,0.35))*8);
  place($("sKey"),ST+190,e(0.1,0.3),(1-e(0.1,0.3))*34);
  place($("sTxt"),ST+300,e(0.2,0.3),(1-e(0.2,0.3))*34);
  place($("sTip"),ST+450,P.long?e(0.32,0.3):0,(1-e(0.32,0.3))*30);
  // outro
  const ou=t-tOut,oo=t>=tOut?1:0;
  place($("oTitle"),720,oo*eo((ou-0.3)/0.6),(1-eo((ou-0.3)/0.6))*40);
  place($("oCta"),1010,oo*eo((ou-0.8)/0.5),(1-eo((ou-0.8)/0.5))*30,lerp(.9,1,eo((ou-0.8)/0.5)));
  place($("oFollow"),1160,oo*eo((ou-1.2)/0.5),(1-eo((ou-1.2)/0.5))*30);
  place($("oSave"),1320,oo*eo((ou-1.6)/0.5),(1-eo((ou-1.6)/0.5))*30);
  place($("oShop"),1400,oo*eo((ou-1.9)/0.5),0);
};
window.draw(0);
</script></body></html>`;

export async function buildReel({ date, cfg, OUT, ms, ph, label, phaseAngle }) {
  const [y, m, d] = date.split("-").map(Number);
  const long = true; // un seul format, avec le temps de lire (et le petit conseil sous chaque signe)
  const T = { hook: 2.8, moon: 3.8, sl: 2.4, outro: 3.6 };
  const total = T.hook + T.moon + 12 * T.sl + T.outro;
  const signs = C.SIGNS.map((name, i) => { const h = (ms - i + 12) % 12; return { name, key: C.MOON_KEY[ms], txt: cap(C.HOUSE[h]), tip: C.HOUSE_TIP[h] }; });
  const P = { ms, moonName: C.SIGNS[ms], phase: phaseAngle, phaseName: ph.name, keyMoon: C.MOON_KEY[ms], label, signs, glyphs: C.GLYPHS, long, T, site: cfg.siteApp, shop: cfg.siteBoutique };
  const dir = path.join(OUT, "reel"); fs.mkdirSync(dir, { recursive: true });
  const wav = path.join(dir, "music.wav");
  const bellTimes = Array.from({ length: 12 }, (_, k) => T.hook + T.moon + k * T.sl + 0.05);
  makeMusic({ file: wav, total, rootMidi: 48 + ms, bellTimes: [T.hook + 0.9, ...bellTimes], seed: Number(date.replaceAll("-", "")), dayNum: Math.floor(Date.UTC(y, m - 1, d) / 86400000) });

  const ff = ffmpegBin(), final = path.join(dir, "reel.mp4"), part = path.join(dir, "reel.part.mp4");
  const enc = spawn(ff, ["-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", wav, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", "-f", "mp4", part], { stdio: ["pipe", "ignore", "pipe"] });
  let err = ""; enc.stderr.on("data", (b) => { err = (err + b).slice(-800); });
  const done = new Promise((res, rej) => enc.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg a échoué : " + err)))));
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(PAGE(P), { waitUntil: "networkidle" }).catch(async () => { await pg.setContent(PAGE(P)); });
  await pg.evaluate(() => document.fonts && document.fonts.ready); await pg.waitForTimeout(400);
  const frames = Math.round(total * FPS);
  for (let f = 0; f < frames; f++) {
    await pg.evaluate((t) => window.draw(t), f / FPS);
    const img = await pg.screenshot({ type: "jpeg", quality: 88 });
    if (!enc.stdin.write(img)) await new Promise((r) => enc.stdin.once("drain", r));
  }
  enc.stdin.end(); await done; await b.close();
  fs.renameSync(part, final); fs.rmSync(wav, { force: true });
  return { file: "reel/reel.mp4", seconds: total, long };
}

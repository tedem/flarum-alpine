// Builds the landing page (landing/index.html, landing/tr.html) and the card
// pages that cards.mjs photographs. No dependencies: node marketing/src/build.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { links, price, site, t } from './content.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ed = (e) => `<span class="ed${/Pro/.test(e) ? ' p' : ''}">${e}</span>`;
const ul = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const ridge = (c) => `<svg class="ridge" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true"><path class="r1" d="M0 170 150 95l90 50L420 30l120 95 80-45 190 110 150-120 110 70 170-115 200 120v115H0Z"/><path class="r2" d="M0 215l190-85 130 60 180-95 170 95 150-50 180 75 190-105 250 100v50H0Z"/></svg>`;

const fonts = (p) => [400, 500, 600, 700].map((w) => `@font-face{font-family:Barlow;font-weight:${w};font-display:swap;src:url(${p}/barlow-latin-${w}-normal.woff2) format("woff2")}@font-face{font-family:Barlow;font-weight:${w};font-display:swap;src:url(${p}/barlow-latin-ext-${w}-normal.woff2) format("woff2");unicode-range:U+0100-02BA,U+1E00-1E9F,U+20A0-20C0}`).join('\n');

const css = `${fonts('fonts')}
:root{color-scheme:light dark;--bg:light-dark(#fff,#0c0c12);--ink:light-dark(#17171f,#f3f3f8);--soft:light-dark(#4d4d5c,#b3b3c4);--line:light-dark(#dedee8,#2b2b38);--panel:light-dark(#f2f2fa,#15151e);--brand:#4f39f6;--link:light-dark(#4f39f6,#a3a8ff);--field:light-dark(#4f39f6,#2a1fa0);--deep:#1c1463;--sun:#ffb02e}
*{box-sizing:border-box;min-width:0}
html{scroll-behavior:smooth;scroll-padding-top:72px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Barlow,system-ui,sans-serif;overflow-x:clip}
img{max-width:100%;height:auto;display:block}
h1,h2,h3,p,ul,ol,dl,dd{margin:0}h1,h2,h3{line-height:1.08;font-weight:700;letter-spacing:-.018em;text-wrap:balance}
h1{font-size:clamp(34px,5vw,56px)}h2{font-size:clamp(28px,3.6vw,42px)}h3{font-size:22px;line-height:1.25}
a{color:var(--link)}:focus-visible{outline:3px solid var(--sun);outline-offset:3px;border-radius:6px}
.w{max-width:1200px;margin:auto}.band{padding:clamp(48px,7vw,96px) max(5vw,16px)}.soft{color:var(--soft);max-width:62ch;margin-top:14px}
.btn{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:10px;font:600 17px Barlow,sans-serif;text-decoration:none;background:var(--brand);color:#fff;border:1px solid transparent;white-space:nowrap}
.btn.alt{background:transparent;color:inherit;border-color:currentColor}.btn:hover{filter:brightness(1.1)}
.row{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.ed{display:inline-block;padding:2px 10px;border-radius:99px;font-size:14px;font-weight:600;border:1px solid var(--line);color:var(--soft)}.ed.p{background:var(--sun);border-color:var(--sun);color:#2b1a00}
header{position:sticky;top:0;z-index:9;background:var(--field);color:#fff;padding:0 max(5vw,16px)}
header .w{display:flex;align-items:center;gap:26px;height:64px}header a{color:inherit;text-decoration:none;font-weight:500}header .logo{display:flex;gap:10px;align-items:center;font-weight:700;font-size:19px}header .logo img{width:32px;border-radius:8px;box-shadow:0 0 0 1px #fff5}header a:hover{text-decoration:underline}
header .plat{display:flex;gap:2px;margin-right:auto;padding:3px;border-radius:10px;background:#0003;font-size:15px}header .plat a{padding:4px 11px;border-radius:7px}header .plat [aria-current]{background:#fff;color:#2b1fb0}
header .lang{border:1px solid #fff8;border-radius:8px;padding:6px 12px}
.hero{background:var(--field);color:#fff;position:relative;padding:clamp(32px,5vw,64px) max(5vw,16px) 0}
.hero .top{display:grid;grid-template-columns:1.15fr 1fr;gap:20px 56px;align-items:end;position:relative;z-index:1}.hero p.lead{font-size:19px;line-height:1.55}.hero .btn{background:#fff;color:#2b1fb0}.hero .btn.alt{background:transparent;color:#fff}
.hero .stage{position:relative;z-index:1;margin-top:40px}.ridge{position:absolute;left:0;right:0;bottom:0;width:100%;height:46%}.r1{fill:#3a28c9}.r2{fill:var(--deep)}:root[data-theme=dark] .r1{fill:#21188a}
.below{background:var(--deep);color:#fff;padding:22px max(5vw,16px) 34px}.below .w{display:flex;flex-wrap:wrap;gap:8px 32px;justify-content:space-between}.below p{color:#d6d3ff;font-size:15px;max-width:56ch}.below ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:4px 24px;font-weight:600}
.tools{display:flex;flex-wrap:wrap;gap:10px 24px;justify-content:space-between;align-items:center;margin-bottom:14px}
.seg{display:flex;flex-wrap:wrap;gap:4px;background:#0003;border-radius:12px;padding:4px}.seg button{font:600 16px Barlow,sans-serif;color:#fff;background:none;border:0;border-radius:9px;min-height:44px;padding:0 16px;cursor:pointer}.seg button[aria-pressed=true]{background:#fff;color:#2b1fb0}
.cmp{--x:64%;position:relative;aspect-ratio:16/10;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -20px #0c0640a8;touch-action:pan-y;cursor:ew-resize;user-select:none}
.cmp img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;pointer-events:none}.cmp .a{clip-path:inset(0 calc(100% - var(--x)) 0 0)}
.cmp i{position:absolute;top:0;bottom:0;left:var(--x);width:4px;margin-left:-2px;background:var(--sun);pointer-events:none}.cmp i::after{content:"";position:absolute;top:50%;left:50%;width:48px;height:48px;margin:-24px;border-radius:50%;background:var(--sun) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48' fill='none' stroke='%232b1a00' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m18 16-8 8 8 8M30 16l8 8-8 8'/%3E%3C/svg%3E")}
.cmp input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.cmp:has(input:focus-visible){outline:3px solid var(--sun);outline-offset:3px}
.cmp b{position:absolute;bottom:14px;padding:5px 13px;border-radius:99px;font-size:15px;font-weight:600;pointer-events:none;background:#17171f;color:#fff}.cmp .l{right:14px}.cmp .r{left:14px;background:var(--brand)}
.gain{display:grid;grid-template-columns:5fr 7fr;gap:28px 64px;align-items:center;margin-top:clamp(44px,6vw,84px)}.gain:nth-child(odd) .t{order:2}.gain:nth-child(odd){grid-template-columns:7fr 5fr}.gain h3{font-size:clamp(24px,2.6vw,32px);margin:12px 0 10px}.gain p{color:var(--soft)}
.shot{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#fff}
ul{padding:0;list-style:none}.t ul,.list ul{margin-top:16px;display:grid;gap:8px}.t li,.list li{padding-left:28px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%2300a86b' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 11 4 4 8-10'/%3E%3C/svg%3E") 0 4px/20px no-repeat;line-height:1.45}
.phone{background:var(--panel);padding-bottom:0}.phone .w{display:grid;grid-template-columns:1fr 1.5fr;gap:32px 56px;align-items:center}.phones{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(10px,2vw,22px);align-items:end}.phones img{border:6px solid #17171f;border-bottom:0;border-radius:26px 26px 0 0;aspect-ratio:39/72;object-fit:cover;object-position:top;width:100%}.phones img:nth-child(2){aspect-ratio:39/80}
.color .w{display:grid;grid-template-columns:1fr 1.5fr;gap:32px 56px;align-items:center}.sw{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}.sw button{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:none;color:inherit;font:500 16px Barlow,sans-serif;cursor:pointer}.sw button::before{content:"";width:18px;height:18px;border-radius:50%;background:var(--c)}.sw button[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}
.pulse{background:#0c0c12;color:#f3f3f8}.pulse .w{display:grid;grid-template-columns:1fr 1.5fr;gap:32px 56px;align-items:center}.pulse .soft{color:#b3b3c4}.pulse .shot{border-color:#2b2b38;background:#0c0c12}
.eds{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:36px}.eds>div{border:1px solid var(--line);border-radius:18px;padding:clamp(22px,3vw,38px);display:flex;flex-direction:column}.eds .pro{background:var(--field);color:#fff;border:0}.eds h3{font-size:32px}.eds .s{color:var(--soft)}.eds .pro .s{color:#dcd9ff}.eds .pro li{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill='none' stroke='%23ffb02e' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 11 4 4 8-10'/%3E%3C/svg%3E")}.eds .row{margin-top:auto;padding-top:28px}.eds .pro .btn{background:#fff;color:#2b1fb0}.price{font-size:40px;font-weight:700;line-height:1.1;margin-top:8px}.list b{display:block;margin-top:20px}
.upd{background:var(--sun);color:#2b1a00}.upd .soft{color:#4d3200}.upd dl{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:40px}.upd dt{font-weight:700;font-size:20px;line-height:1.25}.upd dd{margin-top:8px;color:#4d3200}.upd a{color:#2b1a00;font-weight:600}
.two{display:grid;grid-template-columns:1fr 1fr;gap:56px}ol.st{padding:0;list-style:none;counter-reset:s;display:grid;gap:22px;margin-top:28px}ol.st li{counter-increment:s;padding-left:50px;position:relative}ol.st li::before{content:counter(s);position:absolute;left:0;top:-3px;width:34px;height:34px;border-radius:50%;background:var(--brand);color:#fff;font-weight:700;display:grid;place-items:center}
pre{margin:12px 0 0;background:#17171f;color:#f3f3f8;border-radius:12px;padding:16px;overflow-x:auto;font:15px/1.7 ui-monospace,Menlo,monospace}.cp{margin-top:10px;font:600 15px Barlow,sans-serif;min-height:44px;padding:0 16px;border-radius:9px;border:1px solid var(--line);background:none;color:inherit;cursor:pointer}
details{border-bottom:1px solid var(--line);padding:6px 0}details:first-of-type{margin-top:18px}summary{cursor:pointer;font-weight:600;font-size:18px;padding:10px 0}details p{color:var(--soft);padding-bottom:14px}
.end{background:var(--field);color:#fff;position:relative;text-align:center;padding-bottom:clamp(150px,20vw,260px)}.end .w{position:relative;z-index:1}.end p{margin-top:14px;font-size:19px}.end .row{justify-content:center}.end .btn{background:#fff;color:#2b1fb0}.end .btn.alt{background:none;color:#fff}
footer{background:var(--deep);color:#d6d3ff;padding:28px max(5vw,16px) 36px;font-size:15px}footer .w{display:flex;flex-wrap:wrap;gap:10px 24px}footer a{color:#fff}footer p{margin-right:auto}
@media(max-width:860px){header .nav{display:none}.hero .top,.gain,.gain:nth-child(odd),.phone .w,.color .w,.pulse .w,.two,.eds{grid-template-columns:minmax(0,1fr)}.gain:nth-child(odd) .t{order:0}.upd dl{grid-template-columns:1fr 1fr}}
@media(max-width:560px){header .w{gap:12px}.upd dl{grid-template-columns:1fr}.cmp{aspect-ratio:4/5}.cmp img{object-position:24% top}.seg button{padding:0 12px}.phones img{border-width:4px;border-radius:18px 18px 0 0}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;

const js = `{
const $=(s)=>document.querySelector(s),all=(s)=>document.querySelectorAll(s);
const box=$('.cmp'),range=$('#cmp-range');let page='home',edition='pro';
range.addEventListener('input',()=>box.style.setProperty('--x',range.value+'%'));
const press=(group,b)=>group.querySelectorAll('button').forEach((x)=>x.setAttribute('aria-pressed',x===b));
const show=()=>{$('.cmp .f').src='assets/'+page+'-flarum.jpg';$('.cmp .a').src='assets/'+page+'-'+edition+'.jpg';$('.cmp .r').textContent=$('[data-ed='+edition+']').textContent};
all('[data-page]').forEach((b)=>b.addEventListener('click',()=>{page=b.dataset.page;press(b.parentNode,b);show()}));
all('[data-ed]').forEach((b)=>b.addEventListener('click',()=>{edition=b.dataset.ed;press(b.parentNode,b);show()}));
all('[data-accent]').forEach((b)=>b.addEventListener('click',()=>{$('#accent').src='assets/accent-'+b.dataset.accent+'.jpg';press(b.parentNode,b)}));
$('.cp').addEventListener('click',async(e)=>{const b=e.currentTarget;try{await navigator.clipboard.writeText($('pre').textContent);b.textContent=b.dataset.done;setTimeout(()=>b.textContent=b.dataset.copy,1800)}catch{getSelection().selectAllChildren($('pre'))}});
}`;

const colors = { indigo: '#4f39f6', emerald: '#009966', orange: '#f54900', rose: '#ec003f', violet: '#7f22fe' };
const img = (f, alt, w, h, extra = '') => `<img src="assets/${f}.jpg" alt="${esc(alt)}" width="${w}" height="${h}" ${extra}>`;
const lazy = 'loading="lazy"';
const address = (file) => site + (file === 'index.html' ? '' : file);

function page(c) {
  return `<!DOCTYPE html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${esc(c.desc)}">
<meta property="og:title" content="${esc(c.h1)}"><meta property="og:description" content="${esc(c.desc)}"><meta property="og:image" content="${site}assets/og-${c.lang}.jpg"><meta property="og:url" content="${address(c.file)}"><meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${address(c.file)}"><link rel="alternate" hreflang="${c.lang}" href="${address(c.file)}"><link rel="alternate" hreflang="${c.otherLang}" href="${address(c.other)}"><link rel="icon" href="assets/logo.svg">
<style>${css}</style>
</head>
<body>
<header><div class="w"><a class="logo" href="#top"><img src="assets/logo.svg" alt="" width="32" height="32">Alpine</a><div class="plat"><a href="../mybb/${c.file === 'index.html' ? '' : c.file}">MyBB</a><a href="#top" aria-current="page">Flarum</a></div>${c.nav.map(([h, l]) => `<a class="nav" href="${h}">${l}</a>`).join('')}<a class="lang" href="${c.other}" lang="${c.otherLang}">${c.otherName}</a></div></header>
<main id="top">
<section class="hero" id="compare"><div class="w"><div class="top"><h1>${c.h1}</h1><div><p class="lead">${c.lead}</p><div class="row"><a class="btn" href="#install">${c.get}</a><a class="btn alt" href="#editions">${c.nav[2][1]}</a></div></div></div>
<div class="stage"><div class="tools"><div class="seg" role="group" aria-label="${c.nav[0][1]}">${Object.entries(c.pages).map(([k, l], i) => `<button type="button" data-page="${k}" aria-pressed="${!i}">${l}</button>`).join('')}</div><div class="seg" role="group" aria-label="${c.vs}"><button type="button" data-ed="free" aria-pressed="false">${c.free}</button><button type="button" data-ed="pro" aria-pressed="true">${c.proName}</button></div></div>
<div class="cmp">${img('home-flarum', c.flarum, 1800, 1125, 'class="f"')}${img('home-pro', c.proName, 1800, 1125, 'class="a"')}<b class="l">${c.flarum}</b><b class="r">${c.proName}</b><i></i><input id="cmp-range" type="range" min="0" max="100" value="64" aria-label="${c.cmp}"></div></div></div>${ridge()}</section>
<div class="below"><div class="w"><p>${c.cmp}. ${c.cmpNote}</p>${ul(c.facts)}</div></div>
<section class="band" id="gains"><div class="w"><h2>${c.gainsH}</h2><div>${c.gains.map(([f, e, h, p, l, alt]) => `<div class="gain"><div class="t">${ed(e)}<h3>${h}</h3><p>${p}</p>${ul(l)}</div><div class="shot">${img(f, alt, ...size[f], lazy)}</div></div>`).join('\n')}</div></div></section>
<section class="band phone"><div class="w"><div>${ed('Free')}<h2 style="margin-top:12px">${c.phoneH}</h2><p class="soft">${c.phoneP}</p></div><div class="phones">${['phone-free', 'phone-thread', 'phone-dark'].map((f, i) => img(f, c.phoneAlt[i], 780, 1688, lazy)).join('')}</div></div></section>
<section class="band color"><div class="w"><div>${ed(c.colorEd)}<h2 style="margin-top:12px">${c.colorH}</h2><p class="soft">${c.colorP}</p><div class="sw" role="group" aria-label="${c.colorH}">${Object.entries(c.colorNames).map(([k, l], i) => `<button type="button" data-accent="${k}" style="--c:${colors[k]}" aria-pressed="${!i}">${l}</button>`).join('')}</div><p class="soft">${c.colorMore}</p></div><div class="shot"><img id="accent" src="assets/accent-indigo.jpg" alt="${c.colorH}" width="1800" height="1125" ${lazy}></div></div></section>
<section class="band pulse"><div class="w"><div class="t"><h2>${c.sideH}</h2><p class="soft">${c.sideP}</p>${ul(c.sideList)}</div><div class="shot">${img('home-dark', c.darkAlt, 1800, 1125, lazy)}</div></div></section>
<section class="band" id="editions"><div class="w"><h2>${c.edH}</h2><p class="soft">${c.edP}</p><div class="eds"><div><h3>${c.free}</h3><p class="s">${c.freeTag}</p><div class="list">${ul(c.freeList)}</div><div class="row"><a class="btn" href="#install">${c.get}</a></div></div><div class="pro"><h3>${c.proName}</h3><p class="s">${c.proTag}</p>${price ? `<p class="price">${price[c.lang]}</p>` : ''}<div class="list"><b>${c.everything}</b>${ul(c.proList)}</div><div class="row"><a class="btn" href="${links.buy}">${c.pro}</a></div></div></div></div></section>
<section class="band upd" id="updates"><div class="w"><h2>${c.upH}</h2><p class="soft">${c.upP}</p><dl>${c.up.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="row"><a href="${links.changelog}">${c.upLink}</a><a href="${links.discord}">Discord</a></div></div></section>
<section class="band" id="install"><div class="w two"><div><h2>${c.inH}</h2><ol class="st"><li>${c.inSteps[0]}<pre>composer require tedem/flarum-alpine
php flarum cache:clear</pre><button class="cp" type="button" data-copy="${c.copy}" data-done="${c.copied}">${c.copy}</button></li><li>${c.inSteps[1]}</li><li>${c.inSteps[2]}</li></ol></div><div><h2>${c.faqH}</h2>${c.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
<section class="band end"><div class="w"><h2>${c.endH}</h2><p>${c.endP}</p><div class="row"><a class="btn" href="#install">${c.get}</a><a class="btn alt" href="${links.buy}">${c.pro}</a></div></div>${ridge()}</section>
</main>
<footer><div class="w"><p>${c.foot}</p><a href="${links.repo}">GitHub</a><a href="${links.repo}/blob/main/LICENSE.md">${c.license}</a><a href="${links.discord}">Discord</a><a href="https://tedem.dev/contact">${c.contact}</a></div></footer>
<script>${js}</script>
</body>
</html>
`;
}
const size = { 'best-answer': [1776, 764], guide: [2340, 1520], 'answer-post': [1776, 556], members: [1710, 872], 'tags-cards': [2342, 712], composer: [1970, 1160] };

// --- Cards: 1200 x 675, photographed at twice the size. -----------------------
const cardCss = `${fonts('../landing/fonts')}
*{box-sizing:border-box}body{margin:0;width:1200px;height:675px;overflow:hidden;background:#4f39f6;color:#fff;font:22px/1.4 Barlow,sans-serif;position:relative}
h1{margin:0;font-size:50px;line-height:1.08;letter-spacing:-.018em;text-wrap:balance}p{margin:14px 0 0;color:#e4e1ff;text-wrap:pretty}
.ridge{position:absolute;left:0;bottom:0;width:100%;height:300px}.r1{fill:#3a28c9}.r2{fill:#1c1463}
.in{position:absolute;inset:0;padding:44px 52px}.brand{position:absolute;left:52px;bottom:30px;display:flex;align-items:center;gap:12px;font-weight:700;font-size:22px}.brand img{width:38px;border-radius:9px;box-shadow:0 0 0 1px #fff5}
.ed{display:inline-block;padding:3px 14px;border-radius:99px;font-size:18px;font-weight:700;background:#fff;color:#2b1fb0;margin-bottom:16px}.ed.p{background:#ffb02e;color:#2b1a00}
.s{border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 26px 50px -14px #0c0640b0;position:absolute}.s img{display:block;width:100%;height:100%;object-fit:cover;object-position:top left}
.tag{position:absolute;padding:6px 16px;border-radius:99px;font-weight:700;font-size:19px;background:#17171f;color:#fff}.tag.a{background:#ffb02e;color:#2b1a00}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:24px;position:relative;font-size:18px;line-height:1.3}.cols>div{border-radius:16px;padding:20px 26px;background:#fff;color:#17171f}.cols>div+div{background:#ffb02e;color:#2b1a00}.cols b{font-size:26px}ul{margin:8px 0 0;padding-left:20px}li{margin-top:5px}
.up{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:34px;position:relative}.up div{background:#ffb02e;color:#2b1a00;border-radius:14px;padding:38px 30px;font-weight:700;font-size:30px;line-height:1.2}`;
const shot = (f, x, y, w, h, st = '') => `<div class="s" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${st}"><img src="../landing/assets/${f}.jpg"></div>`;
const tag = (s, x, y, a) => `<span class="tag${a ? ' a' : ''}" style="left:${x}px;top:${y}px">${s}</span>`;
const text = ([h, e, p], w = 400) => `<div class="in" style="width:${w + 104}px">${e ? ed(e) : ''}<h1>${h}</h1>${p ? `<p>${p}</p>` : ''}</div>`;
const pair = (k) => (c, d) => `${text([d[0]], 1096)}${shot(`${k}-flarum`, 52, 128, 620, 388)}${shot(`${k}-pro`, 420, 196, 728, 455)}${tag(c.flarum, 72, 466)}${tag(c.proName, 440, 600, 1)}`;
const cards = {
  home: pair('home'), thread: pair('thread'),
  phone: (c, d) => `${text(d, 400)}${shot('phone-flarum', 520, 108, 270, 571, 'border:6px solid #17171f;border-radius:30px')}${shot('phone-free', 850, 46, 298, 632, 'border:6px solid #17171f;border-radius:30px')}${tag(c.flarum, 540, 600)}${tag(c.free, 870, 600, 1)}`,
  answer: (c, d) => text(d) + shot('best-answer', 500, 60, 800, 344) + shot('answer-post', 560, 400, 740, 232),
  react: (c, d) => text(d) + shot('answer-post', 500, 70, 800, 250) + shot('members', 560, 300, 640, 326),
  write: (c, d) => text(d) + shot('guide-free', 500, 50, 900, 585),
  colors: (c, d) => text(d) + ['violet', 'rose', 'orange', 'emerald'].map((a, i) => shot(`accent-${a}`, 510 + i * 50, 40 + i * 120, 640, 400)).join(''),
  dark: (c, d) => text(d) + shot('home-dark-free', 500, 50, 880, 550) + shot('phone-dark', 930, 214, 220, 465, 'border:5px solid #17171f;border-radius:26px'),
  tags: (c, d) => text(d) + shot('tags-free', 500, 60, 890, 556),
  pulse: (c, d) => text(d) + shot('home-free', 620, 60, 800, 500) + shot('sidebar', 500, 36, 186, 605),
  editions: (c, d) => `<div class="in"><h1>${d[0]}</h1><div class="cols"><div><b>${c.free}</b>${ul(c.freeList.slice(0, 8))}</div><div><b>${c.proName}</b>${ul([c.everything, ...c.proList.slice(0, 8)])}</div></div></div>`,
  updates: (c, d) => `<div class="in"><h1>${d[0]}</h1><p style="max-width:920px">${c.upP}</p><div class="up">${c.cardUp.map((x) => `<div>${x}</div>`).join('')}</div></div>`,
};
mkdirSync(`${root}build`, { recursive: true });
for (const c of Object.values(t)) {
  writeFileSync(`${root}landing/${c.file}`, page(c));
  Object.entries(cards).forEach(([k, f], i) => writeFileSync(`${root}build/${c.lang}-${String(i + 1).padStart(2, '0')}-${k}.html`, `<!DOCTYPE html><html lang="${c.lang}"><meta charset="utf-8"><style>${cardCss}</style>${ridge()}${f(c, c.cards[k])}${['home', 'thread'].includes(k) ? '' : `<div class="brand"><img src="../landing/assets/logo.svg">${c.title}</div>`}</html>`));
}

// The README banner and the repository's social preview: 1280 x 640, English.
writeFileSync(`${root}build/banner.html`, `<!DOCTYPE html><html lang="en"><meta charset="utf-8"><style>${cardCss}body{width:1280px;height:640px}h1{font-size:74px}</style>${ridge()}${shot('home-pro', 640, 90, 800, 500)}${shot('phone-dark', 990, 198, 212, 448, 'border:5px solid #17171f;border-radius:26px')}<div class="in" style="width:620px;padding-top:150px"><img src="../landing/assets/logo.svg" style="width:72px;border-radius:17px;box-shadow:0 0 0 2px #fff5"><h1 style="margin-top:22px">${t.en.title}</h1><p style="font-size:29px">${t.en.h1.replace('. ', '.<br>')}</p></div></html>`);

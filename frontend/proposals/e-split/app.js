/* Ondernemers Vlaanderen — Propuesta E "Split" (editorial). Datos: ../../shared/directory.json vía loadDirectory (+ dims.json). */
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SNAP="cubic-bezier(.2,.8,.2,1)",EXPO="cubic-bezier(.16,1,.3,1)";
const mqRed=matchMedia("(prefers-reduced-motion: reduce)"),mqFine=matchMedia("(hover:hover) and (pointer:fine)"),mqWall=matchMedia("(max-width:700px), (prefers-reduced-motion: reduce)"),mqWide=matchMedia("(min-width:821px)");
const reduced=()=>mqRed.matches;
const src=p=>/^(https?:|\/)/.test(p)?p:"../../"+p;
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const DTF=new Intl.DateTimeFormat("nl-BE",{day:"numeric",month:"long",year:"numeric"}),MSF=new Intl.DateTimeFormat("nl-BE",{month:"short"});
const pd=iso=>{const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d)};
const SHOW_COUNTS=false; /* Gunter: de bezoeker mag het aantal members/partners niet kunnen afleiden. Zet op true om de aantallen weer te tonen. */
let D,DIMS={},PEOPLE=[],COMP=[],BY={},EVBY={},PARTNERS=[],dirO;
const dim=(p,def)=>DIMS[p]||def;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- reloj compartido (un solo rAF) ---------- */
const TASKS=new Set();let raf=0;
function loop(t){raf=0;for(const f of [...TASKS])if(f(t)===false)TASKS.delete(f);if(TASKS.size)raf=requestAnimationFrame(loop)}
function addTask(f){TASKS.add(f);if(!raf)raf=requestAnimationFrame(loop)}

/* ---------- reveal (una sola instancia de IO) ---------- */
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const e=x.target;e.classList.add("in");io.unobserve(e);setTimeout(()=>e.classList.add("done"),1800)}),{threshold:.08,rootMargin:"0px 0px -6% 0px"});
const observe=root=>$$(".rv:not(.in)",root).forEach(e=>io.observe(e));

/* ---------- máscara de palabras (titulares) ---------- */
function maskWords(el){if(el.dataset.m)return;el.dataset.m="1";const label=el.textContent.trim().replace(/\s+/g," ");let n=0;
 const walk=node=>[...node.childNodes].forEach(c=>{
  if(c.nodeType===3){if(!c.textContent.trim())return;const fr=document.createDocumentFragment();
   c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){fr.append(" ");return}
    const w=document.createElement("span"),s=document.createElement("span");w.className="w";w.setAttribute("aria-hidden","true");s.style.setProperty("--s",Math.min(n++,9));s.textContent=t;w.append(s);fr.append(w)});c.replaceWith(fr)}
  else if(c.nodeType===1)walk(c)});
 walk(el);el.setAttribute("aria-label",label)}

/* ---------- utilidades de datos ---------- */
const cleanUrl=u=>{try{let x=new URL(String(u).replace(/&#038;/g,"&"));if(/(^|\.)facebook\.com$/.test(x.hostname)&&x.searchParams.get("u"))x=new URL(x.searchParams.get("u"));["fbclid","utm_id","utm_source","utm_medium","utm_campaign","h","__tn__"].forEach(k=>x.searchParams.delete(k));x.search=[...x.searchParams].length?x.search:"";return x.href}catch{return ""}};
const hostOf=u=>{try{return new URL(cleanUrl(u)).hostname.replace(/^www\./,"")}catch{return""}};
const loc=p=>[p.municipality,p.province].filter(Boolean).join(", ");
const href=p=>`#/${p.kind}/${p.slug}`;
const firstSentence=t=>{const m=String(t||"").match(/^(.+?[.!?])(\s|$)/);return m?m[1]:t};
const COMPOF={};
const PODCAST={"lies-van-hoof":{t:"Perfect skin by Lies — in gesprek",d:"Over huid, mindset en ondernemen met aandacht. Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:"32 min"}};

/* ---------- plantillas ---------- */
function photo(p,full,mode){const f=p.photo[full?"full":"thumb"],[w,h]=dim(f,p.kind==="onderneming"?[480,320]:[480,720]);
 const ld=mode==="prio"?'fetchpriority="high"':mode==="eager"?'loading="eager"':'loading="lazy"';
 return `<div class="ph" data-vt="${p.slug}" style="aspect-ratio:${w}/${h}"><img src="${src(f)}" alt="${esc(p.kind==="onderneming"?p.name:"Portret van "+p.name)}" width="${w}" height="${h}" ${ld} decoding="async"></div>`}
function card(p,i){return `<a class="card rv" href="${href(p)}" data-vt-host style="--d:${(i%6)*60}ms">${photo(p)}<div class="meta"><b>${esc(p.name)}</b><small>${esc(p.subtitle)}</small>${loc(p)?`<small class="loc">${esc(loc(p))}</small>`:""}</div></a>`}
const tile=p=>`<a class="tile" href="${href(p)}" data-vt-host>${photo(p,false,"eager")}<b>${esc(p.name)}</b><small>${esc(p.subtitle)}</small></a>`;
/* placa de marca / logo: texto como marca por defecto; sirve para partners sin retrato */
const mono=n=>{const w=String(n).split(/[\s&]+/).filter(x=>/^[A-Za-zÀ-ÿ0-9]/.test(x));return((w[0]||"?")[0]+(w[1]?w[1][0]:(w[0]||"")[1]||"")).toUpperCase()};
const LOGO={};
const plate=(name,cls="",logo="")=>`<span class="plate ${cls}">${logo?`<img class="lg" src="${esc(src(logo))}" alt="" loading="lazy" decoding="async">`:`<i class="mono" aria-hidden="true">${esc(mono(name))}</i>`}<span class="nm">${esc(name)}</span></span>`;
const logoCard=(name,logo,w=2,h=3)=>`<div class="ph" style="aspect-ratio:${w}/${h}">${plate(name,"logo",logo)}</div>`;
function cover(p,i=0,o={}){const body=p.photo?photo(p,o.full,o.eager?"eager":""):logoCard(p.subtitle||p.name,LOGO[p.slug]);
 return `<a class="cov ${o.rv===false?"":"rv"}" href="${href(p)}" data-vt-host style="--d:${(i%4)*80}ms">${body}${p.photo?plate(p.subtitle||p.name,"",LOGO[p.slug]):""}<span class="cb"><b>${esc(p.name)}</b><small>Partner · Business Club</small></span></a>`}
const coverCta=i=>`<a class="cov cta rv" href="#/word-partner" style="--d:${(i%4)*80}ms">${plate("Jouw logo hier","logo")}<span class="cb"><small>Business Club</small><h3>Jouw bedrijf hier?</h3><p>Word partner: je bedrijf én je gezicht op het platform.</p><span class="lnk">Word partner <i class="ar">→</i></span></span></a>`;
const club27=()=>`<div class="club27 rv"><div><p class="kick">Business Club</p><h3>Business Club — meer zichtbaarheid vanaf <em>2027</em></h3></div><div><p>Partners krijgen nog meer plaats op het platform en op de events: het logo van je bedrijf én het gezicht van de ondernemer erachter.</p><a class="btn gold mag" href="#/word-partner">Word partner <i class="ar">→</i></a></div></div>`;
const choose=()=>`<a class="opt rv" href="#/word-lid"><span class="kick">Member</span><h3>Word <em>member</em></h3><p>Artistiek portret, online ondernemersprofiel en netwerk &amp; events. €350 per jaar, excl. btw.</p><span class="go">Aanvragen <i class="ar">→</i></span></a><a class="opt rv" href="#/word-partner" style="--d:80ms"><span class="kick">Partner · Business Club</span><h3>Word <em>partner</em></h3><p>Jouw bedrijf én het gezicht erachter, samen in de kijker met een eigen partnerprofiel.</p><span class="go">Aanvragen <i class="ar">→</i></span></a>`;
const PILLARS=[["01","Artistiek portret","In je werkoutfit, met een object uit je vak. In studio The Spot in Zottegem of op jouw locatie."],["02","Online profiel","Permanent online en vindbaar per provincie, gemeente en sector."],["03","Social media","Een publicatie per jaar op onze social media."],["04","Netwerk & events","Netwerkevents waar je andere ondernemers ontmoet."]];
const pillars=()=>PILLARS.map((p,i)=>`<article class="row rv" style="--d:${i*70}ms"><span class="n">${p[0]}</span><h3>${p[1]}</h3><p>${p[2]}</p></article>`).join("");
const tli=(e,i)=>{const d=pd(e.date);return `<li class="tli rv" style="--d:${i*80}ms"><time class="tld" datetime="${e.date}" aria-label="${DTF.format(d)}"><b>${d.getDate()}</b><span>${MSF.format(d).replace(".","")}</span></time><div><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p></div><a class="lnk" href="#/contact">Meer info aanvragen <i class="ar">→</i></a></li>`};
const tl=list=>`<ol class="tl">${list.map(tli).join("")}</ol>`;
const pe=(e,i)=>`<a class="pe rv" href="#/event/${e.slug}" style="--d:${(i%4)*50}ms"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><h3>${esc(e.title)}</h3><span class="pl">${esc(e.place)}</span><span class="th" aria-hidden="true"><img src="${src(e.cover)}" alt="" width="900" height="600" loading="eager" decoding="async"></span></a>`;
const plist=list=>`<div class="plist">${list.map(pe).join("")}</div>`;
const founder=(page)=>`<div class="fsplit rv"><div class="fph"><div class="ph" style="aspect-ratio:2/3"><img src="../../shared/people/gunter-broodcoorens.webp" alt="Portret van Gunter Broodcoorens, oprichter van Ondernemers Vlaanderen" width="720" height="1080" ${page?'fetchpriority="high"':'loading="lazy"'} decoding="async"></div></div><div class="ftx"><p class="kick">Oprichter</p>${page?'<h1 tabindex="-1">Gunter <em>Broodcoorens</em></h1>':'<h3>Gunter <em>Broodcoorens</em></h3>'}<p class="sub">Fotograaf en merkstrateeg</p><p class="lead">Gunter Broodcoorens is oprichter van Ondernemers Vlaanderen en heeft zijn photostudio The Spot in Zottegem.</p><blockquote>“Ik geloof dat authenticiteit verkoopt.”</blockquote><p class="ctas"><a class="btn gold mag" href="#/contact">Contact <i class="ar">→</i></a></p></div></div>`;

/* ---------- directorio ---------- */
const PAGE=24;
function Directory(fRoot,lRoot){
 const list=PEOPLE,S={q:"",prov:"",mun:"",sec:"",shown:PAGE};
 const munAll=D.provinces.flatMap(p=>p.municipalities.map(m=>({...m,prov:p.slug})));
 fRoot.innerHTML=`<div class="filters"><label class="f">Zoek<input type="search" name="q" placeholder="Zoek een ondernemer" autocomplete="off"></label><label class="f">Provincie<select name="prov"><option value="">Alle provincies</option>${D.provinces.map(p=>`<option value="${p.slug}">${esc(p.label)}</option>`).join("")}</select></label><label class="f">Gemeente<select name="mun"></select></label><label class="f">Sector<select name="sec"><option value="">Alle sectoren</option>${D.sectors.map(s=>`<option value="${s.slug}">${esc(s.label)}</option>`).join("")}</select></label><button class="clear" type="button">Filters wissen</button></div>`;
 lRoot.innerHTML=`<p class="count" role="status" aria-live="polite" ${SHOW_COUNTS?"":"hidden"}></p><div class="cards"></div><div class="more"><button class="btn mag" type="button">Meer laden</button></div>`;
 const q=$("[name=q]",fRoot),sp=$("[name=prov]",fRoot),sm=$("[name=mun]",fRoot),ss=$("[name=sec]",fRoot),cnt=$(".count",lRoot),grid=$(".cards",lRoot),more=$(".more",lRoot);
 const match=p=>(!S.q||norm([p.name,p.subtitle,p.municipality].join(" ")).includes(S.q))&&(!S.prov||p.provinceSlug===S.prov)&&(!S.mun||p.municipalitySlug===S.mun)&&(!S.sec||p.sectorSlug===S.sec);
 const filtered=()=>list.filter(match);
 function fillMun(){const ms=S.prov?munAll.filter(m=>m.prov===S.prov):munAll;sm.innerHTML=`<option value="">Alle gemeenten</option>`+(S.prov?ms.map(m=>`<option value="${m.slug}">${esc(m.label)}</option>`):D.provinces.map(p=>`<optgroup label="${esc(p.label)}">${p.municipalities.map(m=>`<option value="${m.slug}">${esc(m.label)}</option>`).join("")}</optgroup>`)).join("");sm.value=S.mun}
 function render(append){const res=filtered(),vis=res.slice(0,S.shown);
  if(SHOW_COUNTS)cnt.textContent=`${res.length} van ${list.length} ondernemers`;
  if(!append)grid.innerHTML=res.length?vis.map(card).join(""):`<div class="empty"><p>Geen ondernemers gevonden voor deze zoekopdracht.</p><button class="clear" type="button">Filters wissen</button></div>`;
  else{const from=grid.children.length;grid.insertAdjacentHTML("beforeend",vis.slice(from).map((p,i)=>card(p,i)).join(""))}
  observe(grid);more.hidden=res.length<=S.shown;$("button",more).textContent=SHOW_COUNTS?`Meer laden (${Math.min(S.shown,res.length)} van ${res.length})`:"Meer laden"}
 function set(patch,keep){Object.assign(S,patch);if(S.mun&&!S.prov){const m=munAll.find(x=>x.slug===S.mun);if(m)S.prov=m.prov}
  if(S.mun&&S.prov&&!munAll.some(m=>m.slug===S.mun&&m.prov===S.prov))S.mun="";
  if(!keep)S.shown=PAGE;q.value=S.q;sp.value=S.prov;ss.value=S.sec;fillMun();render()}
 const reset=()=>set({q:"",prov:"",mun:"",sec:""});
 q.addEventListener("input",()=>{S.q=norm(q.value.trim());S.shown=PAGE;render()});
 sp.addEventListener("change",()=>set({prov:sp.value,mun:""}));sm.addEventListener("change",()=>set({mun:sm.value}));ss.addEventListener("change",()=>set({sec:ss.value}));
 fRoot.addEventListener("click",e=>{if(e.target.closest(".clear"))reset()});lRoot.addEventListener("click",e=>{if(e.target.closest(".clear"))reset()});
 $("button",more).addEventListener("click",()=>{const n=grid.children.length;S.shown+=PAGE;render(true);grid.children[n]?.focus({preventScroll:false})});
 fillMun();render();
 return{S,set,reset,filtered,list}}

/* ---------- lightbox ---------- */
const lb=$("#lb"),lbs=$("#lbs");let LB={list:[],i:0,opener:null,cur:null};
const dur=ms=>reduced()?0:ms;
function lbShow(i,dir){const old=LB.cur,n=LB.list.length;i=(i+n)%n;LB.i=i;const im=document.createElement("img");im.alt=LB.list[i].alt;im.decoding="async";im.src=src(LB.list[i].src);im.style.opacity=0;lbs.append(im);LB.cur=im;$("#lbc").textContent=`${i+1} / ${n}`;
 const go=()=>{im.animate([{opacity:0,transform:`translateX(${dir*(reduced()?0:36)}px)`},{opacity:1,transform:"translateX(0)"}],{duration:dur(250),easing:SNAP,fill:"forwards"});
  if(old){const cs=getComputedStyle(old);old.animate([{opacity:cs.opacity,transform:cs.transform==="none"?"translateX(0)":cs.transform},{opacity:0,transform:`translateX(${-dir*(reduced()?0:36)}px)`}],{duration:dur(250),easing:SNAP,fill:"forwards"}).finished.then(()=>old.remove(),()=>old.remove())}};
 im.decode?im.decode().then(go,go):(im.onload=go);
 [i+1,i-1].forEach(j=>{const k=(j+n)%n;if(k!==i)new Image().src=src(LB.list[k].src)})}
function lbOpen(list,i,opener){LB={list,i,opener,cur:null};lbs.innerHTML="";lb.showModal();lbShow(i,0);$("#lbx").focus({preventScroll:true});$$(".lb-n").forEach(b=>b.hidden=list.length<2)}
lb.addEventListener("close",()=>{LB.opener?.focus({preventScroll:true});lbs.innerHTML=""});
lb.addEventListener("click",e=>{if(e.target===lb||e.target===lbs)lb.close()});
$("#lbx").onclick=()=>lb.close();$("#lbp").onclick=()=>lbShow(LB.i-1,-1);$("#lbn").onclick=()=>lbShow(LB.i+1,1);
lb.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")lbShow(LB.i-1,-1);if(e.key==="ArrowRight")lbShow(LB.i+1,1)});
let sw=null;
lbs.addEventListener("pointerdown",e=>{if(!LB.cur||LB.list.length<2)return;sw={x:e.clientX,dx:0,t:performance.now()};lbs.setPointerCapture(e.pointerId);LB.cur.getAnimations().forEach(a=>a.cancel());LB.cur.style.opacity=1});
lbs.addEventListener("pointermove",e=>{if(!sw)return;sw.dx=e.clientX-sw.x;LB.cur.style.transform=`translateX(${sw.dx}px)`;LB.cur.style.opacity=String(Math.max(.35,1-Math.abs(sw.dx)/(innerWidth*.8)))});
const swEnd=()=>{if(!sw)return;const dx=sw.dx,v=Math.abs(dx)/(performance.now()-sw.t);sw=null;const im=LB.cur;
 if(Math.abs(dx)>60||v>.5&&Math.abs(dx)>25)lbShow(LB.i+(dx<0?1:-1),dx<0?1:-1);
 else im.animate([{transform:`translateX(${dx}px)`,opacity:im.style.opacity},{transform:"translateX(0)",opacity:1}],{duration:dur(300),easing:EXPO}).finished.finally(()=>{im.style.transform="";im.style.opacity=1})};
lbs.addEventListener("pointerup",swEnd);lbs.addEventListener("pointercancel",swEnd);

/* ---------- vistas de ficha ---------- */
function navPN(list,i,fn){const a=list[i-1],b=list[i+1];return `<nav class="pn" aria-label="Volgende en vorige">${a?`<a class="pv" href="${fn(a).h}" data-replace><small>← Vorige</small><span>${esc(fn(a).t)}</span></a>`:"<span></span>"}${b?`<a class="nx" href="${fn(b).h}" data-replace><small>Volgende →</small><span>${esc(fn(b).t)}</span></a>`:""}</nav>`}
function galHtml(items){return `<div class="gal" role="list">${items.map((g,i)=>{const [w,h]=dim(g.src,[1100,733]);return `<button type="button" role="listitem" data-gi="${i}" style="aspect-ratio:${w}/${h}" aria-label="Open foto ${i+1} van ${items.length}"><img src="${src(g.src)}" alt="${esc(g.alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"></button>`}).join("")}</div>`}
let detailGal=[];
function renderDetail(r){const v=$("#v-detail");
 if(r.kind==="event"){const e=EVBY[r.slug],i=D.events.indexOf(e),[cw,ch]=dim(e.cover,[900,600]);
  detailGal=e.gallery.map((s,k)=>({src:s,alt:`${e.title} — foto ${k+1}`}));
  v.innerHTML=`<div class="wrap art"><a class="back" href="#/agenda" data-back="agenda">← Terug naar de agenda</a><p class="kick">Event</p><h1 tabindex="-1" style="font-size:clamp(2.2rem,5.4vw,5rem);line-height:1">${esc(e.title)}</h1><div class="meta-l"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><span>${esc(e.place)}</span></div>
  <div class="evhero"><div class="ph" data-vt="e-${e.slug}" style="aspect-ratio:${cw}/${ch}"><img src="${src(e.cover)}" alt="" width="${cw}" height="${ch}" fetchpriority="high" decoding="async"></div></div>
  ${e.video?`<div class="vidbox"><h2 class="h3x">Bekijk de aftermovie</h2><video controls preload="none" playsinline poster="${src(e.cover)}" src="${esc(e.video)}"></video></div>`:""}
  ${detailGal.length?galHtml(detailGal):""}${navPN(D.events,i,x=>({h:"#/event/"+x.slug,t:x.title}))}</div>`;return e.title}
 const p=BY[r.slug],res=dirO.filtered(),ord=res.some(x=>x.slug===p.slug)?res:dirO.list,i=ord.indexOf(p),web=cleanUrl(p.website),C=COMPOF[p.slug],POD=PODCAST[p.slug],isP=PARTNERS.includes(p);
 detailGal=((C?C.gallery:p.gallery)||[]).map((s,k)=>({src:s,alt:`${(C||p).name} — foto ${k+1}`}));
 v.innerHTML=`<article class="wrap art"><a class="back" href="#/${isP?"partners":"ondernemers"}" data-back="${isP?"partners":"ondernemers"}">← Terug naar het overzicht</a><div class="agrid">${photo(p,true,"prio")}<div class="atxt">${isP?'<p class="badge">Partner · Business Club</p>':""}<p class="kick">${esc(p.sector)}</p><h1 tabindex="-1">${esc(p.name)}</h1><p class="sub">// ${esc(p.subtitle)}</p>
 <div class="pills"><button class="pill" type="button" data-f="sec" data-v="${p.sectorSlug}">${esc(p.sector)}</button>${p.province?`<button class="pill" type="button" data-f="prov" data-v="${p.provinceSlug}">${esc(p.province)}</button>`:""}${p.municipality?`<button class="pill" type="button" data-f="mun" data-v="${p.municipalitySlug}">${esc(p.municipality)}</button>`:""}</div>
 <div class="bio">${p.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div><div class="dbtns">${web?`<a class="btn gold mag" href="${esc(web)}" target="_blank" rel="noopener">Bezoek de website <i class="ar">↗</i></a>`:""}<a class="btn mag" href="#/${isP?"word-partner":"word-lid"}">Word ${isP?"partner":"member"} <i class="ar">→</i></a></div>
 ${C||POD?`<nav class="ptabs" aria-label="Op dit profiel">${C?'<a href="#reportage" data-sc>Reportage</a>':""}${POD?'<a href="#podcast" data-sc>Podcast</a>':""}</nav>`:""}</div></div>
 ${C?`<section class="ext" id="reportage"><div class="head"><div><p class="kick">Reportage · Onderneming</p><h2>${esc(C.name)}</h2><p class="sub">// ${esc(C.subtitle)}</p></div>${hostOf(C.website)?`<a class="btn mag" href="${esc(cleanUrl(C.website))}" target="_blank" rel="noopener">${esc(hostOf(C.website))} <i class="ar">↗</i></a>`:""}</div><div class="extg">${photo(C,true)}<div class="bio">${C.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div></div>${detailGal.length?galHtml(detailGal):""}</section>`:detailGal.length?galHtml(detailGal):""}
 ${POD?`<section class="ext" id="podcast"><div class="head"><div><p class="kick">Podcast</p><h2>${esc(POD.t)}</h2></div></div><div class="pod"><button class="playb" type="button" aria-label="Afspelen (voorbeeld)" disabled><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg></button><div><p>${esc(POD.d)}</p><div class="wave" aria-hidden="true">${Array.from({length:42},(_,n)=>`<i style="--h:${20+Math.abs(Math.sin(n*1.7)*80)|0}%"></i>`).join("")}</div><small>${POD.len} · voorbeeld, geen echte opname</small></div></div></section>`:""}
 ${navPN(ord,i,x=>({h:href(x),t:x.name}))}</article>`;return p.name}
$("#v-detail").addEventListener("click",e=>{const g=e.target.closest("[data-gi]");if(g)lbOpen(detailGal,+g.dataset.gi,g);
 const s=e.target.closest("[data-sc]");if(s){e.preventDefault();$(s.getAttribute("href")).scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"});return}
 const f=e.target.closest("[data-f]");if(f){const k=f.dataset.f;dirO.set({q:"",prov:"",mun:"",sec:"",[k]:f.dataset.v});navigate("#/ondernemers")}});

/* ---------- router con View Transitions ---------- */
const TITLES={home:"Ondernemers Vlaanderen — het premium ondernemersplatform",ondernemers:"Members",agenda:"Agenda",concept:"Concept",partners:"Business Club",founder:"Founder",contact:"Contact",privacy:"Privacybeleid"};
const NAVOF={ondernemers:"ondernemers",agenda:"agenda",concept:"concept",partners:"partners",founder:"founder",contact:"contact"};
const SEC={"":"home",ondernemers:"ondernemers",concept:"concept",agenda:"agenda",partners:"partners",founder:"founder",contact:"contact","word-lid":"contact","word-partner":"contact",privacy:"privacy"};
function parse(h){const a=h.replace(/^#\/?/,"").split("/").filter(Boolean).map(decodeURIComponent);
 if(a[0]==="ondernemer"){const p=BY[a[1]];if(p&&p.kind==="ondernemer")return{view:"detail",kind:"ondernemer",slug:a[1]}}
 else if(a[0]==="event"){if(EVBY[a[1]])return{view:"detail",kind:"event",slug:a[1]}}
 else if(a[0] in SEC||!a.length)return{view:SEC[a[0]||""],tab:a[0]==="contact"?"contact":a[0]==="word-partner"?"partner":"apply"};
 return{view:"home"}}
let idx=0,cur={view:null,key:null},trail=[],scrollMem={},lastHost=null,heroSeen=false;
const key=r=>r.view==="detail"?r.kind+"/"+r.slug:r.view+(r.view==="contact"?":"+r.tab:"");
const visibleVT=(root,sel)=>$$(sel,root).find(e=>e.getBoundingClientRect().height>0)||null;
function route(hash,{pop=false,initial=false}={}){
 const r=parse(hash||"#/"),k=key(r),from=cur;
 if(from.key===k)return;
 if(from.view==="contact"&&r.view==="contact"){setTab(r.tab);cur={...r,key:k,hash};setTitle(r);return}
 if(from.key)scrollMem[from.hash]=scrollY;
 let oldEl=null;
 if(r.view==="detail")oldEl=lastHost?$("[data-vt]",lastHost):null;
 else if(from.view==="detail")oldEl=$("#v-detail [data-vt]");
 if(oldEl)oldEl.style.viewTransitionName="vt-photo";
 const vtSlug=from.view==="detail"?(from.kind==="event"?"e-":"")+from.slug:null;
 let nw=null;
 const upd=()=>{
  if(oldEl)oldEl.style.viewTransitionName="";
  let title=TITLES[r.view];
  if(r.view==="detail")title=renderDetail(r);
  $$(".view").forEach(v=>v.hidden=v.dataset.view!==r.view);
  if(r.view==="home"&&!heroSeen){heroSeen=true;requestAnimationFrame(()=>$("#hero").classList.add("go"))}
  if(r.view==="contact")setTab(r.tab);
  cur={...r,key:k,hash};trail[idx]=hash;
  document.title=(r.view==="home"?"":title+" — ")+(r.view==="home"?title:"Ondernemers Vlaanderen");
  const restore=(pop||from.view==="detail")&&scrollMem[hash]!=null;scrollTo({top:restore?scrollMem[hash]:0,behavior:"instant"});
  if(r.view==="detail")nw=$("#v-detail [data-vt]");else if(vtSlug)nw=visibleVT($("#v-"+r.view),`[data-vt="${vtSlug}"]`);
  if(nw&&oldEl&&nw!==oldEl)nw.style.viewTransitionName="vt-photo";
  observe($("#v-"+r.view));wallMeasure();
  setNav(r);hd.classList.remove("hide");closeMenu();
  $(`#v-${r.view} h1`)?.focus({preventScroll:true});
  scrollTask();
  if(!document.startViewTransition||reduced()){const v=$("#v-"+r.view);v.classList.remove("enter");void v.offsetWidth;if(!reduced())v.classList.add("enter")}};
 lastHost=null;
 if(!initial&&document.startViewTransition&&!reduced()&&document.visibilityState==="visible"){let ran=false;const run=()=>{if(!ran){ran=true;upd()}};const t=document.startViewTransition(run);setTimeout(run,450);t.ready.catch(()=>{});t.updateCallbackDone.catch(()=>{});t.finished.catch(()=>{}).finally(()=>{if(nw)nw.style.viewTransitionName="";if(oldEl)oldEl.style.viewTransitionName=""})}else upd()}
function setTitle(r){document.title=(r.tab==="contact"?"Contact":r.tab==="partner"?"Word partner":"Word member")+" — Ondernemers Vlaanderen"}
function navigate(h,{replace=false}={}){if(h===location.hash||(h==="#/"&&!location.hash)){scrollTo({top:0,behavior:reduced()?"auto":"smooth"});closeMenu();return}
 if(replace)history.replaceState({i:idx},"",h);else history.pushState({i:++idx},"",h);route(h)}
addEventListener("popstate",e=>{idx=e.state?.i??0;route(location.hash,{pop:true})});
document.addEventListener("click",e=>{
 const hostEl=e.target.closest("[data-vt-host]");if(hostEl)lastHost=hostEl;
 const b=e.target.closest("[data-back]");
 if(b&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const h=b.getAttribute("href");if(idx>0&&trail[idx-1]===h)history.back();else navigate(h);return}
 const a=e.target.closest('a[href^="#/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==="_blank")return;
 e.preventDefault();navigate(a.getAttribute("href"),{replace:a.hasAttribute("data-replace")})});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!lb.open&&menuEl.classList.contains("open")){closeMenu();$("#burger").focus()}});

/* ---------- cabecera + menú ---------- */
const hd=$("#hd"),menuEl=$("#menu"),burger=$("#burger");
function setNav(r){const n=r.view==="detail"?(r.kind==="ondernemer"?(PARTNERS.includes(BY[r.slug])?"partners":"ondernemers"):"agenda"):NAVOF[r.view];
 $$("#links a").forEach(a=>a.dataset.nav===n?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"))}
function setMenu(o){menuEl.classList.toggle("open",o);menuEl.setAttribute("aria-hidden",String(!o));menuEl.inert=!o;burger.setAttribute("aria-expanded",String(o));hd.classList.toggle("menu-open",o);document.documentElement.style.overflow=o?"hidden":""}
const closeMenu=()=>setMenu(false);
burger.onclick=()=>setMenu(!menuEl.classList.contains("open"));
addEventListener("resize",()=>{if(innerWidth>1100)closeMenu()});

/* ---------- scroll: cabecera, parallax del hero, numerales, portretwand (todo en un rAF) ---------- */
const wallEl=$("#wall"),wtrack=$("#wtrack"),wbar=$("#wbar"),pv=$("#pv");let wdist=0,lastY=0,tick=false;
function wallMeasure(){if(cur.view&&cur.view!=="home")return;if(mqWall.matches){wdist=0;wallEl.style.removeProperty("--dist");wtrack.style.transform="";return}
 wdist=Math.max(0,Math.round(wtrack.scrollWidth-innerWidth));wallEl.style.setProperty("--dist",wdist+"px")}
function scrollTask(){tick=false;const y=scrollY,dy=y-lastY;
 if(menuEl.classList.contains("open")||hd.contains(document.activeElement))hd.classList.remove("hide");else if(y>160&&dy>6)hd.classList.add("hide");else if(dy<-6||y<160)hd.classList.remove("hide");
 hd.classList.toggle("solid",y>40);lastY=y;
 if(cur.view==="home"&&!reduced()){
  if(y<innerHeight&&mqWide.matches)pv.style.transform=`translate3d(0,${Math.min(y*.04,24).toFixed(1)}px,0)`;
  if(wdist){const r=wallEl.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){const p=clamp(-r.top/wdist,0,1);wtrack.style.transform=`translate3d(${(-p*wdist).toFixed(1)}px,0,0)`;wbar.style.transform=`scaleX(${p.toFixed(4)})`}}
  if(mqWide.matches)for(const n of $$("#v-home .num")){const r=n.getBoundingClientRect();if(r.bottom>-100&&r.top<innerHeight+100)n.style.transform=`translate3d(0,${clamp((r.top+r.height/2-innerHeight/2)*-.05,-24,24).toFixed(1)}px,0)`}}
 return false}
addEventListener("scroll",()=>{if(!tick){tick=true;addTask(scrollTask)}},{passive:true});
let rzT=0;addEventListener("resize",()=>{clearTimeout(rzT);rzT=setTimeout(()=>{wallMeasure();scrollTask()},120)});
mqWall.addEventListener("change",()=>{wallMeasure();scrollTask()});

/* ---------- vídeo del hero ---------- */
function heroVideo(){const v=$("#bg"),c=navigator.connection||{};if(reduced()||c.saveData||/2g/.test(c.effectiveType||""))return;
 v.src="assets/hero-bg.mp4";v.addEventListener("canplay",()=>{v.classList.add("on");play()},{once:true});v.load();
 let see=true;const play=()=>{if(see&&cur.view==="home"&&!document.hidden)v.play().catch(()=>{});else v.pause()};
 new IntersectionObserver(es=>{see=es[0].isIntersecting;play()}).observe($("#hero"));document.addEventListener("visibilitychange",play);addEventListener("hashchange",play)}

/* ---------- botones magnéticos (≤6px, solo puntero fino) ---------- */
document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||!mqFine.matches||reduced())return;const b=e.target.closest?.(".mag");if(!b)return;const r=b.getBoundingClientRect(),c=v=>clamp(v,-6,6);b.style.setProperty("--mx",c((e.clientX-r.left-r.width/2)*.12)+"px");b.style.setProperty("--my",c((e.clientY-r.top-r.height/2)*.18)+"px")});
document.addEventListener("pointerout",e=>{const b=e.target.closest?.(".mag");if(b&&!b.contains(e.relatedTarget)){b.style.removeProperty("--mx");b.style.removeProperty("--my")}});

/* ---------- formularios ---------- */
const API=/^https?:/.test(location.protocol)&&!/[?&]noapi=1/.test(location.search);
function setTab(t){$$(".seg button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===t)));const a=t!=="contact";$$("#cf .ap").forEach(x=>x.hidden=!a);$$("#cf .co").forEach(x=>x.hidden=a);$("#cfl").textContent=a?"Verstuur mijn aanvraag":"Verstuur bericht";$("#cf").dataset.ep=a?"apply":"contact";$("#cf").dataset.m=t==="partner"?"partner":"member";$("#ckick").textContent=t==="contact"?"Contact":t==="partner"?"Word partner":"Word member";$("#cnote").hidden=!a}
$(".seg").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const h={apply:"#/word-lid",partner:"#/word-partner",contact:"#/contact"}[b.dataset.t];history.replaceState({i:idx},"",h);route(h)});
$$("form").forEach(f=>f.addEventListener("submit",async e=>{e.preventDefault();
 const msg=$(".msg",f),fd=Object.fromEntries(new FormData(f));msg.className="msg";
 if(fd.website_hp)return;
 if(!/^\S+@\S+\.\S+$/.test(f.email.value.trim())||!f.consent.checked||(f.firstName&&!f.firstName.value.trim())){msg.classList.add("err");msg.textContent="Vul de verplichte velden (naam, geldig e-mailadres) in en geef je toestemming.";return}
 const ep=f.dataset.ep;let body={email:fd.email,consent:true};
 if(ep==="contact")body={...body,firstName:fd.firstName,lastName:fd.lastName,phone:fd.phone,company:fd.company,topic:fd.topic,message:fd.message};
 if(ep==="apply")body={...body,firstName:fd.firstName,lastName:fd.lastName,company:fd.company,vat:fd.vat,phone:fd.phone,website:fd.website,membership:f.dataset.m||"member",answers:[1,2,3,4,5].map(i=>fd["a"+i]||"")};
 if(!API){msg.classList.add("err");msg.textContent="Demo-modus: de backend is hier niet bereikbaar, er is niets verzonden.";return}
 msg.textContent="Bezig…";
 try{const r=await fetch("/api/"+ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(r.status===429)throw new Error("Te veel pogingen, probeer later opnieuw.");
  if(r.status===400){msg.classList.add("err");msg.textContent="Controleer de ingevulde velden.";return}
  if(!r.ok)throw 0;
  msg.textContent="Bedankt! We nemen snel contact op.";f.reset()
 }catch(err){msg.classList.add("err");msg.textContent=err&&err.message?err.message:"Demo-modus: de backend is hier niet bereikbaar, er is niets verzonden."}}));

/* ---------- arranque ---------- */
async function boot(){
 maskWords($("#h1home"));
 $$(".gt").forEach(maskWords);
 try{[D,DIMS]=await Promise.all([loadDirectory("../../shared/"),fetch("dims.json").then(r=>r.ok?r.json():{}).catch(()=>({}))])}
 catch{$("#v-home").innerHTML='<div class="wrap vhead"><h1>Gegevens niet beschikbaar</h1><p class="lead">De ondernemersgegevens konden niet geladen worden. Open deze pagina via een webserver.</p></div>';return}
 PEOPLE=D.people.filter(p=>p.kind==="ondernemer");COMP=D.people.filter(p=>p.kind==="onderneming");D.people.forEach(p=>BY[p.slug]=p);D.events.forEach(e=>EVBY[e.slug]=e);
 if(Array.isArray(D.partners)&&D.partners.length){D.partners.forEach(x=>{if(x.logo)LOGO[x.slug]=x.logo});PARTNERS=D.partners.map(x=>BY[x.slug]).filter(Boolean)}
 if(!PARTNERS.length)PARTNERS=["gunther-de-vleeshouwer","rob-simons","tom-noyez","niels-van-rijsselberghe","anja-de-mil","tanja-de-loore","dimitri-maes","saskia-monseur"].map(s=>BY[s]).filter(Boolean);
 history.scrollRestoration="manual";history.replaceState({i:0},"",location.href);trail[0]=location.hash;
 COMP.forEach(c=>{const p=PEOPLE.find(x=>hostOf(x.website)&&hostOf(x.website)===hostOf(c.website));if(p)COMPOF[p.slug]=c});
 $("#hchoose2").innerHTML=$("#cchoose").innerHTML=$("#pchoose").innerHTML=choose();heroVideo();
 const mem=[...PEOPLE.filter(p=>p.featured),...PEOPLE].filter((p,i,a)=>!PARTNERS.includes(p)&&a.indexOf(p)===i).slice(0,14);
 $("#wtrack").innerHTML=mem.map(tile).join("")+`<a class="tile endt" href="#/ondernemers"><span>Ontdek <em>alle</em> members</span><span class="go">Naar het directory <i class="ar">→</i></span></a>`;
 $("#hfounder").innerHTML=founder(false);$("#vfounder").innerHTML=`<div class="fpage">${founder(true)}</div>`;
 $("#hpillars").innerHTML=$("#cpillars").innerHTML=pillars();
 $("#hpartners").innerHTML=PARTNERS.map((p,i)=>cover(p,i)).join("");
 $("#hclub").innerHTML=club27();$("#pclub").innerHTML=club27();
 $("#pspreads").innerHTML=PARTNERS.map((p,i)=>`<article class="spread rv">${cover(p,0,{full:true,rv:false,eager:i<2})}<div class="sp-t"><span class="bn" aria-hidden="true">${String(i+1).padStart(2,"0")}</span>${plate(p.subtitle||p.name,"inline",LOGO[p.slug])}<h2>${esc(p.name)}</h2><p class="sub">// ${esc(p.subtitle)}</p><p class="t">${esc(firstSentence((p.bio||[])[0]||""))}</p><div class="row"><a class="btn gold mag" href="${href(p)}" data-vt-host>Bekijk profiel <i class="ar">→</i></a>${cleanUrl(p.website)?`<a class="btn mag" href="${esc(cleanUrl(p.website))}" target="_blank" rel="noopener">${esc(hostOf(p.website))} <i class="ar">↗</i></a>`:""}</div></div></article>`).join("");
 $("#hagenda").innerHTML=tl(D.upcoming)+`<div style="margin-top:clamp(36px,5vw,72px)">${plist(D.events.slice(0,4))}</div>`;
 $("#upcs").innerHTML=tl(D.upcoming);$("#evpast").innerHTML=plist(D.events);
 $("#faq").innerHTML=D.faq.map(f=>`<details class="rv"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
 dirO=Directory($("#dir-o-filters"),$("#dir-o"));setTab("apply");
 $$(".view").forEach(v=>observe(v));
 route(location.hash,{initial:true});
 hd.classList.remove("hide");setNav(cur);wallMeasure();scrollTask();
 addEventListener("load",()=>{wallMeasure();scrollTask()},{once:true});
 document.fonts?.ready.then(()=>{wallMeasure();scrollTask()});
 document.documentElement.dataset.ready="1"}
boot();

/* ---------- tema de color ---------- */
(()=>{const root=document.documentElement,btn=$("#themeBtn"),pop=$("#themePop"),meta=document.querySelector('meta[name=theme-color]'),TC={goud:"#0a0a0a",platina:"#0c0d0f",nacht:"#0a1220",smaragd:"#07130f"};
 const cur=()=>root.dataset.theme||"goud";
 function sync(){const t=cur();btn.dataset.t=t;pop.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===t)));meta.content=TC[t]}
 function apply(t){if(t===cur())return;if(!reduced()){root.classList.add("tt");setTimeout(()=>root.classList.remove("tt"),300)}
  if(t==="goud")delete root.dataset.theme;else root.dataset.theme=t;try{localStorage.setItem("ov-theme-e",t)}catch(e){}sync()}
 const open=o=>{pop.hidden=!o;btn.setAttribute("aria-expanded",String(o))};
 btn.onclick=()=>{open(pop.hidden);if(!pop.hidden)(pop.querySelector("[aria-pressed=true]")||pop.firstElementChild).focus()};
 pop.addEventListener("click",e=>{const b=e.target.closest("button");if(b){apply(b.dataset.t);open(false);btn.focus()}});
 pop.addEventListener("keydown",e=>{const bs=[...pop.querySelectorAll("button")],i=bs.indexOf(document.activeElement);
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();bs[(i+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length].focus()}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pop.hidden){open(false);btn.focus()}});
 document.addEventListener("pointerdown",e=>{if(!pop.hidden&&!$("#theme").contains(e.target))open(false)});
 sync()})();

/* Ondernemers Vlaanderen — Propuesta D (comunidad). Datos: ../../shared/directory.json (+ dims.json de esta carpeta). */
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SNAP="cubic-bezier(.2,.8,.2,1)",EXPO="cubic-bezier(.16,1,.3,1)";
const mqRed=matchMedia("(prefers-reduced-motion: reduce)"),mqFine=matchMedia("(hover:hover) and (pointer:fine)"),mqWide=matchMedia("(min-width:900px)"),mqMob=matchMedia("(max-width:700px)");
const reduced=()=>mqRed.matches;
const src=p=>/^(https?:|\/)/.test(p)?p:"../../"+p;
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const DTF=new Intl.DateTimeFormat("nl-BE",{day:"numeric",month:"long",year:"numeric"}),MTF=new Intl.DateTimeFormat("nl-BE",{month:"long",year:"numeric"}),MSF=new Intl.DateTimeFormat("nl-BE",{month:"short"});
const pd=iso=>{const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d)};
const SHOW_COUNTS=false; /* Gunter: de bezoeker mag het aantal members/partners niet kunnen afleiden. Zet op true om de aantallen weer te tonen. */
let D,DIMS={},PEOPLE=[],COMP=[],BY={},EVBY={},ALLEV=[],dirO,dirC;
const dim=(p,def)=>DIMS[p]||def;

/* ---------- reloj compartido (un solo rAF) ---------- */
const TASKS=new Set();let raf=0;
function loop(t){raf=0;for(const f of [...TASKS])if(f(t)===false)TASKS.delete(f);if(TASKS.size)raf=requestAnimationFrame(loop)}
function addTask(f){TASKS.add(f);if(!raf)raf=requestAnimationFrame(loop)}

/* ---------- reveal (una sola instancia de IO) ---------- */
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const e=x.target;e.classList.add("in");io.unobserve(e);setTimeout(()=>e.classList.add("done"),1500)}),{threshold:.08,rootMargin:"0px 0px -6% 0px"});
const observe=root=>$$(".rv:not(.in)",root).forEach(e=>io.observe(e));

/* ---------- plantillas ---------- */
const loc=p=>[p.municipality,p.province].filter(Boolean).join(" · ");
const href=p=>`#/${p.kind}/${p.slug}`;
function photo(p,full,eager){const f=p.photo[full?"full":"thumb"],[w,h]=dim(f,p.kind==="onderneming"?[480,320]:[480,720]);
 return `<div class="ph" data-vt="${p.slug}" style="aspect-ratio:${w}/${h}"><img src="${src(f)}" alt="${esc(p.kind==="onderneming"?p.name:"Portret van "+p.name)}" width="${w}" height="${h}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async"></div>`}
function card(p,i,pt){return `<a class="card rv${pt?" pt":""}" href="${href(p)}" data-vt-host data-slug="${p.slug}" data-mun="${p.municipalitySlug}" style="--d:${(i%6)*60}ms">${photo(p)}<div class="meta">${pt?'<span class="pb">Partner</span>':""}<b>${esc(p.name)}</b><small>${esc(p.subtitle)}</small>${loc(p)?`<small class="loc">${esc(loc(p))}</small>`:""}</div></a>`}
const choose=()=>`<a class="glass opt gold rv" href="#/word-lid"><span class="kick">Members Club</span><h3>Word member</h3><p>Artistiek portret, online ondernemersprofiel en netwerk &amp; events. €350 per jaar, excl. btw.</p><span class="go">Aanvragen <i class="ar">→</i></span></a><a class="glass opt rv" href="#/word-partner" style="--d:70ms"><span class="kick">Business Club</span><h3>Word partner</h3><p>Jouw bedrijf én het gezicht erachter, samen in de kijker met een eigen partnerprofiel.</p><span class="go">Aanvragen <i class="ar">→</i></span></a>`;
const PODCAST={"lies-van-hoof":{t:"Perfect skin by Lies — in gesprek",d:"Over huid, mindset en ondernemen met aandacht. Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:"32 min"}};
const COMPOF={};const hostOf=u=>{try{return new URL(cleanUrl(u)).hostname.replace(/^www\./,"")}catch{return""}};
const PILLARS=[["01","Artistiek portret","Artistiek ondernemersportret. In de stijl die jezelf wenst, eventueel in je werkoutfit op met een object uit jouw vak. In onze photostudios over gans Vlaanderen of op jouw locatie."],["02","Online profiel","Permanent online en vindbaar per provincie, gemeente en sector."],["03","Social media","Een publicatie per jaar op onze social media."],["04","Netwerk & events","Netwerkevents waar je andere ondernemers ontmoet."]];
const pillars=()=>PILLARS.map((p,i)=>`<article class="prow rv" style="--d:${i*70}ms"><span class="n">${p[0]}</span><h3>${p[1]}</h3><p>${p[2]}</p></article>`).join("");
function evCard(e,i=0){const [w,h]=[3,2];return `<a class="evc rv" href="#/event/${e.slug}" data-vt-host data-ek="${e.date}" style="--d:${(i%2)*70}ms"><div class="ph" data-vt="e-${e.slug}" style="aspect-ratio:${w}/${h}"><img src="${src(e.cover)}" alt="" width="900" height="600" loading="lazy" decoding="async"></div><div class="body"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p><small>${e.photoCount?e.photoCount+" foto's":""}${e.photoCount&&e.video?" · ":""}${e.video?"aftermovie":""}</small></div></a>`}
function upcBlock(e,i=0){const d=pd(e.date);return `<article class="solid upc rv" data-ek="${e.date}" style="--d:${i*70}ms"><div class="dbig" aria-hidden="true"><b>${d.getDate()}</b><span>${MSF.format(d).replace(".","")}</span></div><div><h3>${esc(e.title)}</h3><p><time datetime="${e.date}">${DTF.format(d)}</time> · ${esc(e.place)}</p><a href="#/contact">Meer info aanvragen</a></div></article>`}
const cleanUrl=u=>{try{let x=new URL(String(u).replace(/&#038;/g,"&"));if(/(^|\.)facebook\.com$/.test(x.hostname)&&x.searchParams.get("u"))x=new URL(x.searchParams.get("u"));["fbclid","utm_id","utm_source","utm_medium","utm_campaign"].forEach(k=>x.searchParams.delete(k));return x.href}catch{return ""}};

/* ---------- partners: verhalen, logo-kaart, Business Club ---------- */
let LOGO_PARTNERS=[];const PLOGO={}; /* partners zonder portret: {name,url,logo?}. Nog geen gegevens: niets verzinnen. */
function pullQuote(p){const ss=p.bio.flatMap(t=>t.match(/[^.!?]+(?:[.!?]+|$)/g)||[]).map(x=>x.trim()).filter(Boolean),ok=ss.filter(x=>x.length>=40&&x.length<=170);
 let q=ok.find(x=>!/^Ik ben\b/i.test(x))||ok[0]||ss.find(x=>x.length>=20)||ss[0]||"";if(q.length>170)q=q.slice(0,167).replace(/\s+\S*$/,"")+"…";return q}
const MARK='<svg class="lmark" viewBox="0 0 56 56" aria-hidden="true"><rect x="1" y="1" width="54" height="54" rx="14" fill="none" stroke="currentColor" stroke-opacity=".5"/><path d="M28 12 44 28 28 44 12 28Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M28 20 36 28 28 36 20 28Z" fill="currentColor"/></svg>';
function logoCard(c){const inner=c.logo?`<img src="${esc(src(c.logo))}" alt="${esc(c.name)}" loading="lazy" decoding="async" width="200" height="120">`:`${MARK}<span class="lname">${esc(c.name)}</span>`,web=c.url?cleanUrl(c.url):"";
 return web?`<a class="lcard" href="${esc(web)}" target="_blank" rel="noopener">${inner}</a>`:`<div class="lcard${c.ph?" ph0":""}">${inner}</div>`}
function story(p,i){const web=cleanUrl(p.website),q=pullQuote(p);
 return `<article class="story glass rv${i%2?" flip":""}" data-vt-host><a class="st-media" href="${href(p)}" aria-label="Profiel van ${esc(p.name)}">${photo(p,true)}</a><div class="st-head"><p class="badge">Partner · Business Club</p><h2><a href="${href(p)}">${esc(p.subtitle)}</a></h2><p class="who">${esc(p.name)}</p>${PLOGO[p.slug]?`<img class="st-logo" src="${esc(src(PLOGO[p.slug]))}" alt="Logo ${esc(p.subtitle)}" loading="lazy" decoding="async" height="40">`:""}</div><div class="st-body">${q?`<blockquote>${esc(q)}</blockquote>`:""}<div class="pills"><span class="pill">${esc(p.sector)}</span>${p.municipality?`<span class="pill plain">${esc(p.municipality)}</span>`:""}</div><div class="dbtns"><a class="btn gold mag" href="${href(p)}">Bekijk het profiel <i class="ar">→</i></a>${web?`<a class="btn mag" href="${esc(web)}" target="_blank" rel="noopener">${esc(hostOf(p.website))} <i class="ar">↗</i></a>`:""}</div></div></article>`}
const bcBlock=()=>`<section class="bcblock glass rv"><div><p class="kick">Business Club</p><h2>Business Club — <em>meer zichtbaarheid vanaf 2027</em></h2><p class="lead">Partners tonen hun bedrijfslogo én het gezicht erachter, met een eigen online ondernemersprofiel en een vaste plek op de events.</p><div class="ctas"><a class="btn gold mag" href="#/word-partner">Word partner <i class="ar">→</i></a><a class="btn mag" href="#/concept">Het concept</a></div></div>${logoCard({name:"Jouw logo hier",ph:true})}</section>`;

/* ---------- directorio (filtros + lista) ---------- */
const PAGE=24;
function Directory(kind,fRoot,lRoot,{row,onChange,onHover}={}){
 const list=kind==="ondernemer"?PEOPLE:COMP,word=kind==="ondernemer"?["ondernemer","ondernemers"]:["onderneming","ondernemingen"];
 const S={q:"",prov:"",mun:"",sec:"",shown:PAGE};
 const munAll=D.provinces.flatMap(p=>p.municipalities.map(m=>({...m,prov:p.slug})));
 fRoot.innerHTML=`<div class="filters glass ${row?"row":""}"><label class="f">Zoeken<input type="search" name="q" placeholder="Zoek een ${word[0]}" autocomplete="off" aria-label="Zoek een ${word[0]}"></label><label class="f">Provincie<select name="prov"><option value="">Alle provincies</option>${D.provinces.map(p=>`<option value="${p.slug}">${esc(p.label)}</option>`).join("")}</select></label><label class="f">Gemeente<select name="mun"></select></label><div class="f" role="group" aria-label="Sector">Sector<div class="chips"><button class="chip" type="button" data-sec="" aria-pressed="true">Alle</button>${D.sectors.map(s=>`<button class="chip" type="button" data-sec="${s.slug}" aria-pressed="false">${esc(s.label)}</button>`).join("")}</div></div><button class="btn clear" type="button">Filters wissen</button></div>`;
 lRoot.innerHTML=`<p class="count" role="status" aria-live="polite"></p><div class="cards ${kind==="ondernemer"?"c4":"c3 wide"}"></div><div class="more"><button class="btn mag" type="button">Meer laden</button></div>`;
 const q=fRoot.querySelector("[name=q]"),sp=fRoot.querySelector("[name=prov]"),sm=fRoot.querySelector("[name=mun]"),chips=$$(".chip",fRoot),cnt=$(".count",lRoot),grid=$(".cards",lRoot),more=$(".more",lRoot);
 const match=p=>(!S.q||norm([p.name,p.subtitle,p.municipality].join(" ")).includes(S.q))&&(!S.prov||p.provinceSlug===S.prov)&&(!S.mun||p.municipalitySlug===S.mun)&&(!S.sec||p.sectorSlug===S.sec);
 const filtered=()=>list.filter(match);
 function fillMun(){const ms=S.prov?munAll.filter(m=>m.prov===S.prov):munAll;sm.innerHTML=`<option value="">Alle gemeenten</option>`+(S.prov?ms.map(m=>`<option value="${m.slug}">${esc(m.label)}</option>`):D.provinces.map(p=>`<optgroup label="${esc(p.label)}">${p.municipalities.map(m=>`<option value="${m.slug}">${esc(m.label)}</option>`).join("")}</optgroup>`)).join("");sm.value=S.mun}
 function render(append){const res=filtered(),total=list.length,vis=res.slice(0,S.shown);
  cnt.textContent=SHOW_COUNTS?`${res.length===total?res.length:res.length+" van "+total} ${res.length===1&&total===1?word[0]:word[1]}`:"";
  if(!append){grid.innerHTML=res.length?vis.map((p,i)=>card(p,i)).join(""):`<div class="empty"><p>Geen ${word[1]} gevonden voor deze zoekopdracht.</p><button class="btn clear" type="button">Filters wissen</button></div>`}
  else{const from=grid.children.length;grid.insertAdjacentHTML("beforeend",vis.slice(from).map((p,i)=>card(p,i)).join(""))}
  observe(grid);more.hidden=res.length<=S.shown;const mb=$("button",more);mb.textContent=SHOW_COUNTS?`Meer laden (${Math.min(S.shown,res.length)} van ${res.length})`:"Meer laden";
  onChange&&onChange(res,S)}
 function set(patch,keep){Object.assign(S,patch);if(S.mun&&!S.prov){const m=munAll.find(x=>x.slug===S.mun);if(m)S.prov=m.prov}
  if(S.mun&&S.prov&&!munAll.some(m=>m.slug===S.mun&&m.prov===S.prov)&&munAll.some(m=>m.slug===S.mun))S.mun="";
  if(!keep)S.shown=PAGE;q.value=S.q;sp.value=S.prov;fillMun();chips.forEach(c=>c.setAttribute("aria-pressed",String(c.dataset.sec===S.sec)));render()}
 const reset=()=>set({q:"",prov:"",mun:"",sec:""});
 q.addEventListener("input",()=>{S.q=norm(q.value.trim());S.shown=PAGE;render()});
 sp.addEventListener("change",()=>set({prov:sp.value,mun:""}));
 sm.addEventListener("change",()=>set({mun:sm.value}));
 chips.forEach(c=>c.addEventListener("click",()=>set({sec:c.dataset.sec})));
 fRoot.addEventListener("click",e=>{if(e.target.closest(".clear"))reset()});lRoot.addEventListener("click",e=>{if(e.target.closest(".clear"))reset()});
 $("button",more).addEventListener("click",()=>{const n=grid.children.length;S.shown+=PAGE;render(true);grid.children[n]?.focus({preventScroll:false})});
 if(onHover){lRoot.addEventListener("mouseover",e=>{const c=e.target.closest(".card");onHover(c?c.dataset.mun:null)});lRoot.addEventListener("mouseleave",()=>onHover(null))}
 fillMun();render();
 return{S,set,reset,filtered,list}}

/* ---------- agenda / calendario ---------- */
let calCur,calSel="";
function renderCal(){const y=calCur.getFullYear(),mo=calCur.getMonth(),first=(new Date(y,mo,1).getDay()+6)%7,days=new Date(y,mo+1,0).getDate(),today=new Date(),ts=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;
 $("#calt").textContent=MTF.format(calCur);
 const by={};ALLEV.forEach(e=>{const d=pd(e.date);if(d.getFullYear()===y&&d.getMonth()===mo)by[d.getDate()]=e});
 let h=["ma","di","wo","do","vr","za","zo"].map(d=>`<div class="dn">${d}</div>`).join("")+"<span></span>".repeat(first);
 for(let d=1;d<=days;d++){const e=by[d],iso=`${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;h+=e?`<button class="day ev ${e.up?"up":"pa"} ${iso===ts?"today":""} ${calSel===e.date?"sel":""}" data-ek="${e.date}" aria-pressed="${calSel===e.date}" aria-label="${DTF.format(pd(e.date))}: ${esc(e.title)}">${d}</button>`:`<span class="day ${iso===ts?"today":""}">${d}</span>`}
 h+="<span></span>".repeat(42-first-days);$("#g7").innerHTML=h;
 const ks=ALLEV.map(e=>e.date).sort(),a=pd(ks[0]),b=pd(ks[ks.length-1]);
 $("#prev").disabled=y*12+mo<=a.getFullYear()*12+a.getMonth();$("#next").disabled=y*12+mo>=b.getFullYear()*12+b.getMonth()}
function selEvent(date,scroll){calSel=calSel===date&&!scroll?"":date;$$("[data-ek]").forEach(e=>{if(!e.classList.contains("day"))e.classList.toggle("sel",e.dataset.ek===calSel)});renderCal();
 if(calSel&&scroll){const t=$$(`#v-agenda [data-ek="${calSel}"]`).find(e=>!e.classList.contains("day"));t?.scrollIntoView({block:"center",behavior:reduced()?"auto":"smooth"})}}
function buildAgenda(){const up=D.upcoming,past=D.events;
 $("#upcs").innerHTML=up.map(upcBlock).join("")||"<p>Nieuwe data volgen binnenkort.</p>";$("#evpast").innerHTML=past.map(evCard).join("");
 $("#hagenda").innerHTML=up.map(upcBlock).join("")+past.slice(0,2).map(evCard).join("");
 calCur=up[0]?pd(up[0].date):new Date();calCur.setDate(1);renderCal();
 $("#prev").onclick=()=>{calCur=new Date(calCur.getFullYear(),calCur.getMonth()-1,1);renderCal()};$("#next").onclick=()=>{calCur=new Date(calCur.getFullYear(),calCur.getMonth()+1,1);renderCal()};
 $("#g7").addEventListener("click",e=>{const b=e.target.closest(".day.ev");if(!b)return;calSel=calSel===b.dataset.ek?"":b.dataset.ek;$$("#v-agenda [data-ek]").forEach(x=>{if(!x.classList.contains("day"))x.classList.toggle("sel",x.dataset.ek===calSel)});renderCal();if(calSel){const t=$$(`#v-agenda [data-ek="${calSel}"]`).find(x=>!x.classList.contains("day"));t?.scrollIntoView({block:"center",behavior:reduced()?"auto":"smooth"})}})}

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
lbs.addEventListener("pointerdown",e=>{if(!LB.cur||LB.list.length<2)return;sw={x:e.clientX,dx:0,id:e.pointerId,t:performance.now()};lbs.setPointerCapture(e.pointerId);LB.cur.getAnimations().forEach(a=>a.cancel());LB.cur.style.opacity=1});
lbs.addEventListener("pointermove",e=>{if(!sw)return;sw.dx=e.clientX-sw.x;LB.cur.style.transform=`translateX(${sw.dx}px)`;LB.cur.style.opacity=String(Math.max(.35,1-Math.abs(sw.dx)/(innerWidth*.8)))});
const swEnd=e=>{if(!sw)return;const dx=sw.dx,v=Math.abs(dx)/(performance.now()-sw.t);sw=null;const im=LB.cur;
 if(Math.abs(dx)>60||v>.5&&Math.abs(dx)>25)lbShow(LB.i+(dx<0?1:-1),dx<0?1:-1);
 else{im.animate([{transform:`translateX(${dx}px)`,opacity:im.style.opacity},{transform:"translateX(0)",opacity:1}],{duration:dur(300),easing:EXPO}).finished.finally(()=>{im.style.transform="";im.style.opacity=1})}};
lbs.addEventListener("pointerup",swEnd);lbs.addEventListener("pointercancel",swEnd);

/* ---------- vistas de ficha ---------- */
function navPN(list,i,fn){const a=list[i-1],b=list[i+1];return `<nav class="pn" aria-label="Volgende en vorige">${a?`<a class="pv" href="${fn(a).h}" data-replace><small>← Vorige</small><span>${esc(fn(a).t)}</span></a>`:"<span></span>"}${b?`<a class="nx" href="${fn(b).h}" data-replace><small>Volgende →</small><span>${esc(fn(b).t)}</span></a>`:""}</nav>`}
function galHtml(items){return `<div class="gal" role="list">${items.map((g,i)=>{const [w,h]=dim(g.src,[1100,733]);return `<button type="button" role="listitem" data-gi="${i}" style="aspect-ratio:${w}/${h}" aria-label="Open foto ${i+1} van ${items.length}"><img src="${src(g.src)}" alt="${esc(g.alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"></button>`}).join("")}</div>`}
let detailGal=[];
function renderDetail(r){const v=$("#v-detail");
 if(r.kind==="event"){const e=EVBY[r.slug],i=D.events.indexOf(e),[cw,ch]=dim(e.cover,[900,600]);
  detailGal=e.gallery.map((s,k)=>({src:s,alt:`${e.title} — foto ${k+1}`}));
  v.innerHTML=`<div class="wrap detail"><a class="back" href="#/agenda" data-back="agenda">← Terug naar de agenda</a><p class="kick">Event</p><h1 tabindex="-1">${esc(e.title)}</h1><div class="meta-l"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><span>${esc(e.place)}</span>${e.photoCount?`<span>${e.photoCount} foto's</span>`:""}</div>
  <div class="evhero"><div class="ph" data-vt="e-${e.slug}" style="aspect-ratio:${cw}/${ch}"><img src="${src(e.cover)}" alt="" width="${cw}" height="${ch}" fetchpriority="high" decoding="async"></div></div>
  ${e.video?`<div class="vidbox"><h2 class="h3x">Bekijk de aftermovie</h2><video controls preload="none" playsinline poster="${src(e.cover)}" src="${esc(e.video)}"></video></div>`:""}
  ${detailGal.length?galHtml(detailGal):""}${navPN(D.events,i,x=>({h:"#/event/"+x.slug,t:x.title}))}</div>`;return e.title}
 const p=BY[r.slug],res=dirO.filtered(),isP=PARTNERS.includes(p),ord=isP?PARTNERS:res.some(x=>x.slug===p.slug)?res:dirO.list,i=ord.indexOf(p),web=cleanUrl(p.website),C=COMPOF[p.slug],POD=PODCAST[p.slug],pq=isP?pullQuote(p):"";
 detailGal=((C?C.gallery:p.gallery)||[]).map((s,k)=>({src:s,alt:`${(C||p).name} — foto ${k+1}`}));
 v.innerHTML=`<div class="wrap detail"><a class="back" href="#/${isP?"partners":"ondernemers"}" data-back="${isP?"partners":"ondernemers"}">← Terug naar het overzicht</a><div class="dgrid">${photo(p,true,true)}<div class="dtxt">${isP?'<p class="badge">Partner · Business Club</p>':""}<p class="kick">${esc(p.sector)}</p><h1 tabindex="-1">${esc(p.name)}</h1><p class="sub">// ${esc(p.subtitle)}</p>${pq?`<blockquote class="pq">${esc(pq)}</blockquote>`:""}
 <div class="pills"><button class="pill" data-f="sec" data-v="${p.sectorSlug}">${esc(p.sector)}</button>${p.province?`<button class="pill plain" data-f="prov" data-v="${p.provinceSlug}">${esc(p.province)}</button>`:""}${p.municipality?`<button class="pill plain" data-f="mun" data-v="${p.municipalitySlug}">${esc(p.municipality)}</button>`:""}</div>
 <div class="bio">${p.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div><div class="dbtns">${web?`<a class="btn gold mag" href="${esc(web)}" target="_blank" rel="noopener">Bezoek de website <i class="ar">↗</i></a>`:""}<a class="btn mag" href="#/${isP?"word-partner":"word-lid"}">Word ${isP?"partner":"member"} <i class="ar">→</i></a></div>
 ${C||POD||isP?`<nav class="ptabs" aria-label="Op dit profiel">${isP?'<a href="#bedrijf" data-sc>Over het bedrijf</a>':""}${C?'<a href="#reportage" data-sc>Reportage</a>':""}${POD?'<a href="#podcast" data-sc>Podcast</a>':""}</nav>`:""}</div></div>
 ${isP?`<section class="ext rv" id="bedrijf"><div class="head"><div><p class="kick">Business Club</p><h2>Over het bedrijf</h2></div></div><div class="about"><div class="lcard big">${PLOGO[p.slug]?`<img src="${esc(src(PLOGO[p.slug]))}" alt="Logo ${esc(p.subtitle)}" width="200" height="120" decoding="async">`:`${MARK}<span class="lname">${esc(p.subtitle)}</span>`}${web?`<a class="btn gold mag" href="${esc(web)}" target="_blank" rel="noopener">${esc(hostOf(p.website))} <i class="ar">↗</i></a>`:""}</div><div><p class="lead" style="margin-top:0">${esc(p.name)} is partner van de Business Club: het bedrijf én het gezicht erachter staan samen op het platform.</p><p class="note">${PLOGO[p.slug]?"":"Het bedrijfslogo wordt hier getoond zodra het is aangeleverd. "}Reportage en podcast kunnen aan dit profiel worden toegevoegd.</p><div class="dbtns"><a class="btn mag" href="#/contact">Reportage of podcast toevoegen <i class="ar">→</i></a></div></div></div></section>`:""}
 ${C?`<section class="ext rv" id="reportage"><div class="head"><div><p class="kick">Reportage · Onderneming</p><h2>${esc(C.name)}</h2><p class="sub">// ${esc(C.subtitle)}</p></div>${hostOf(C.website)?`<a class="btn mag" href="${esc(cleanUrl(C.website))}" target="_blank" rel="noopener">${esc(hostOf(C.website))} <i class="ar">↗</i></a>`:""}</div><div class="extg">${photo(C,true)}<div class="bio">${C.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div></div>${detailGal.length?galHtml(detailGal):""}</section>`:detailGal.length?galHtml(detailGal):""}
 ${POD?`<section class="ext rv" id="podcast"><div class="head"><div><p class="kick">Podcast</p><h2>${esc(POD.t)}</h2></div></div><div class="pod glass"><button class="playb" type="button" aria-label="Afspelen (voorbeeld)" disabled><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg></button><div><p>${esc(POD.d)}</p><div class="wave" aria-hidden="true">${Array.from({length:42},(_,n)=>`<i style="--h:${20+Math.abs(Math.sin(n*1.7)*60)|0}%"></i>`).join("")}</div><small>${POD.len} · voorbeeldweergave</small></div></div></section>`:""}
 ${isP?bcBlock():""}${navPN(ord,i,x=>({h:href(x),t:x.name}))}</div>`;return p.name}
$("#v-detail").addEventListener("click",e=>{const g=e.target.closest("[data-gi]");if(g)lbOpen(detailGal,+g.dataset.gi,g);
 const s=e.target.closest("[data-sc]");if(s){e.preventDefault();$(s.getAttribute("href")).scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"});return}
 const f=e.target.closest("[data-f]");if(f){const k=f.dataset.f;dirO.set({q:"",prov:"",mun:"",sec:"",[k]:f.dataset.v});navigate("#/ondernemers")}});

/* ---------- router con View Transitions ---------- */
const TITLES={home:"Ondernemers Vlaanderen — het premium ondernemersplatform",ondernemers:"Members",agenda:"Agenda",concept:"Concept",partners:"Business Club",founder:"Founder",contact:"Contact",privacy:"Privacybeleid"};
const NAVOF={ondernemers:"ondernemers",agenda:"agenda",concept:"concept",partners:"partners",founder:"founder",contact:"contact"};
const SEC={"":"home",ondernemers:"ondernemers",concept:"concept",agenda:"agenda",partners:"partners",founder:"founder",contact:"contact","word-lid":"contact","word-partner":"contact",privacy:"privacy"};
function parse(h){const a=h.replace(/^#\/?/,"").split("/").filter(Boolean).map(decodeURIComponent);
 if(a[0]==="ondernemer"){const p=BY[a[1]];if(p&&p.kind===a[0])return{view:"detail",kind:a[0],slug:a[1]}}
 else if(a[0]==="event"){if(EVBY[a[1]])return{view:"detail",kind:"event",slug:a[1]}}
 else if(a[0] in SEC||!a.length)return{view:SEC[a[0]||""],tab:a[0]==="contact"?"contact":a[0]==="word-partner"?"partner":"apply"};
 return{view:"home"}}
let idx=0,cur={view:null,key:null},trail=[],scrollMem={},lastHost=null,heroSeen=false;
const key=r=>r.view==="detail"?r.kind+"/"+r.slug:r.view+(r.view==="contact"?":"+r.tab:"");
function visibleVT(root,sel){return $$(sel,root).find(e=>e.getBoundingClientRect().height>0)||null}
function route(hash,{pop=false,initial=false}={}){
 const r=parse(hash||"#/"),k=key(r),from=cur;
 if(from.key===k)return;
 if(from.view==="contact"&&r.view==="contact"){setTab(r.tab);cur={...r,key:k,hash};setTitle(r);return}
 if(from.key)scrollMem[from.hash]=scrollY;
 let oldEl=null,newSlug=null;
 if(r.view==="detail")oldEl=lastHost?$("[data-vt]",lastHost):null;
 else if(from.view==="detail"&&from.kind!=="x")oldEl=$("#v-detail [data-vt]");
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
  observe($("#v-"+r.view));
  setNav(r);$("#hd").classList.remove("hide");closeMenu();
  const h1=$(`#v-${r.view} h1`);h1?.focus({preventScroll:true});
  if(!document.startViewTransition||reduced()){const v=$("#v-"+r.view);v.classList.remove("enter");void v.offsetWidth;if(!reduced())v.classList.add("enter")}};
 lastHost=null;
 if(!initial&&document.startViewTransition&&!reduced()&&document.visibilityState==="visible"){let ran=false;const run=()=>{if(!ran){ran=true;upd()}};const t=document.startViewTransition(run);setTimeout(run,450);t.ready.catch(()=>{});t.updateCallbackDone.catch(()=>{});t.finished.catch(()=>{}).finally(()=>{if(nw)nw.style.viewTransitionName="";if(oldEl)oldEl.style.viewTransitionName=""})}else upd()}
function setTitle(r){document.title=(r.tab==="contact"?"Contact":r.tab==="partner"?"Word partner":"Word member")+" — Ondernemers Vlaanderen"}
function navigate(h,{replace=false}={}){if(h===location.hash||(h==="#/"&&!location.hash)){scrollTo({top:0,behavior:reduced()?"auto":"smooth"});return}
 if(replace)history.replaceState({i:idx},"",h);else history.pushState({i:++idx},"",h);route(h)}
addEventListener("popstate",e=>{idx=e.state?.i??0;route(location.hash,{pop:true})});
document.addEventListener("click",e=>{
 const hostEl=e.target.closest("[data-vt-host]");if(hostEl)lastHost=hostEl;
 const b=e.target.closest("[data-back]");
 if(b&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const h=b.getAttribute("href");if(idx>0&&trail[idx-1]===h)history.back();else navigate(h);return}
 const a=e.target.closest('a[href^="#/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==="_blank")return;
 e.preventDefault();navigate(a.getAttribute("href"),{replace:a.hasAttribute("data-replace")})});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!lb.open){if(!$("#menu").hidden){closeMenu();$("#burger").focus()}}});

/* ---------- cabecera ---------- */
const hd=$("#hd"),nav=$("#nav"),ind=$("#ind");
function setNav(r){const n=r.view==="detail"?(r.kind==="ondernemer"?(PARTNERS.includes(BY[r.slug])?"partners":"ondernemers"):"agenda"):NAVOF[r.view];
 $$("#links a").forEach(a=>{const on=a.dataset.nav===n;on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current");if(on){ind.style.opacity=1;ind.style.transform=`translateX(${a.offsetLeft+14}px) scaleX(${(a.offsetWidth-28)/100})`}});if(!n)ind.style.opacity=0}
function closeMenu(){$("#menu").hidden=true;$("#burger").setAttribute("aria-expanded","false")}
$("#burger").onclick=()=>{const o=$("#menu").hidden;$("#menu").hidden=!o;$("#burger").setAttribute("aria-expanded",String(o))};
let lastY=0,tick=false;
function scrollTask(){tick=false;const y=scrollY,dy=y-lastY;
 if(!$("#menu").hidden||hd.contains(document.activeElement)){hd.classList.remove("hide")}else if(y>140&&dy>6)hd.classList.add("hide");else if(dy<-6||y<140)hd.classList.remove("hide");
 nav.classList.toggle("compact",y>40);lastY=y;
 if(!reduced()&&mqWide.matches){if(cur.view==="home"&&y<innerHeight)$("#hero .hero-media").style.setProperty("--py",Math.min(24,y*.06).toFixed(1)+"px");
  if(cur.view==="partners")for(const s of $$("#v-partners .st-media")){const r=s.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)s.style.setProperty("--py",(((r.top+r.height/2)/innerHeight-.5)*-28).toFixed(1)+"px")}}
 return false}
addEventListener("scroll",()=>{if(!tick){tick=true;addTask(scrollTask)}},{passive:true});
addEventListener("resize",()=>setNav(cur));

/* ---------- vídeo del hero ---------- */
function heroVideo(){const v=$("#bg"),c=navigator.connection||{};if(reduced()||c.saveData||/2g/.test(c.effectiveType||""))return;
 v.src="assets/hero-bg.mp4";v.addEventListener("canplay",()=>{v.classList.add("on");play()},{once:true});v.load();
 let see=true;const play=()=>{if(see&&cur.view==="home"&&!document.hidden)v.play().catch(()=>{});else v.pause()};
 new IntersectionObserver(es=>{see=es[0].isIntersecting;play()}).observe($("#hero"));document.addEventListener("visibilitychange",play);addEventListener("hashchange",play)}

/* ---------- botones magnéticos ---------- */
document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||!mqFine.matches||reduced())return;const b=e.target.closest?.(".mag");if(!b)return;const r=b.getBoundingClientRect(),c=v=>Math.max(-6,Math.min(6,v));b.style.setProperty("--mx",c((e.clientX-r.left-r.width/2)*.12)+"px");b.style.setProperty("--my",c((e.clientY-r.top-r.height/2)*.18)+"px")});
document.addEventListener("pointerout",e=>{const b=e.target.closest?.(".mag");if(b&&!b.contains(e.relatedTarget)){b.style.removeProperty("--mx");b.style.removeProperty("--my")}});

/* ---------- formularios ---------- */
const API=/^https?:/.test(location.protocol)&&!/[?&]noapi=1/.test(location.search);
function setTab(t){$$(".seg[aria-label=Formulier] button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===t)));const a=t!=="contact";$$("#cf .ap").forEach(x=>x.hidden=!a);$$("#cf .co").forEach(x=>x.hidden=a);$("#cfbtn").firstChild.textContent=a?"Verstuur mijn aanvraag ":"Verstuur bericht ";$("#cf").dataset.ep=a?"apply":"contact";$("#cf").dataset.m=t==="partner"?"partner":"member";$("#v-contact .vhead .kick").textContent=t==="contact"?"Contact":"Aanvraag";$("#cnote").hidden=!a}
$(".seg[aria-label=Formulier]").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const h={apply:"#/word-lid",partner:"#/word-partner",contact:"#/contact"}[b.dataset.t];history.replaceState({i:idx},"",h);route(h)});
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
let PARTNERS=[];
function words(){$$("[data-words]").forEach(l=>{let n=window.__w||0;l.innerHTML=l.dataset.words.split(" ").map(w=>`<span class="w"><span style="--s:${++n}">${esc(w)}</span></span>`).join(" ");window.__w=n;l.setAttribute("aria-label",l.dataset.words);l.querySelectorAll(".w").forEach(x=>x.setAttribute("aria-hidden","true"))})}
function firstSentence(t){const m=t.match(/^(.+?[.!?])(\s|$)/);return m?m[1]:t}
async function boot(){
 words();
 try{[D,DIMS]=await Promise.all([loadDirectory("../../shared/"),fetch("dims.json").then(r=>r.ok?r.json():{}).catch(()=>({}))])}
 catch{$("#v-home").innerHTML='<div class="wrap vhead"><h1>Gegevens niet beschikbaar</h1><p class="lead">De ondernemersgegevens konden niet geladen worden. Open deze pagina via een webserver.</p></div>';return}
 PEOPLE=D.people.filter(p=>p.kind==="ondernemer");COMP=D.people.filter(p=>p.kind==="onderneming");D.people.forEach(p=>BY[p.slug]=p);D.events.forEach(e=>EVBY[e.slug]=e);
 ALLEV=[...D.upcoming.map(e=>({...e,up:true})),...D.events.map(e=>({...e,up:false}))];
 const PSLUGS=D.partners;
 PARTNERS=PSLUGS.map(x=>BY[x.slug]).filter(Boolean);PSLUGS.forEach(x=>{if(x.logo&&BY[x.slug])PLOGO[x.slug]=x.logo});
 LOGO_PARTNERS=PSLUGS.filter(x=>!BY[x.slug]&&x.name).map(x=>({name:x.name,logo:x.logo||""}));
 history.scrollRestoration="manual";history.replaceState({i:0},"",location.href);trail[0]=location.hash;
 COMP.forEach(c=>{const p=PEOPLE.find(x=>hostOf(x.website)&&hostOf(x.website)===hostOf(c.website));if(p)COMPOF[p.slug]=c});
 $("#hchoose").innerHTML=choose().replace(/ rv/g,"");$("#hchoose2").innerHTML=$("#cchoose").innerHTML=choose();heroVideo();
 const feat=[...PEOPLE.filter(p=>p.featured),...PEOPLE].filter((p,i,a)=>!PARTNERS.includes(p)&&a.indexOf(p)===i).slice(0,12);
 $("#hfeat").innerHTML=feat.map((p,i)=>card(p,i)).join("");$("#hfounder").innerHTML=$("#v-founder .founder").outerHTML;
 $("#hpillars").innerHTML=$("#cpillars").innerHTML=pillars();
 $("#pcards").innerHTML=PARTNERS.map(story).join("")+bcBlock();
 document.querySelectorAll("[data-bio]").forEach(e=>e.innerHTML=window.FOUNDER_BIO);document.querySelectorAll("[data-quote]").forEach(e=>e.textContent="“"+window.FOUNDER_QUOTE+"”");
 const grid=q=>ovPartnerGrid(PSLUGS.map(x=>x.slug?BY[x.slug]:x).filter(x=>x&&ovMatch(x,q)),(p,i)=>card(p,i,true))+bcBlock();
 const shown=el=>el.querySelectorAll(".rv").forEach(e=>e.classList.add("in"));
 $("#hpartners").innerHTML=grid("");
 ovSearch($("#hpartners"),"Zoek een partner",q=>{$("#hpartners").innerHTML=grid(q);shown($("#hpartners"))});
 ovSearch($("#hfeat"),"Zoek een member",q=>{const l=q?PEOPLE.filter(p=>!PARTNERS.includes(p)&&ovMatch(p,q)).slice(0,12):feat;$("#hfeat").innerHTML=l.map((p,i)=>card(p,i)).join("")||"<p>Geen ondernemers gevonden.</p>";shown($("#hfeat"))});
 const lg=$("#plogos");if(LOGO_PARTNERS.length){lg.innerHTML=ovPartnerGrid(D.partners.filter(x=>x.logo));lg.style.display="block";lg.hidden=false}
 $("#faq").innerHTML=D.faq.map(f=>`<details class="solid rv"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
 dirO=Directory("ondernemer",$("#dir-o-filters"),$("#dir-o"),{row:true});
 buildAgenda();setTab("apply");
 $$(".view").forEach(v=>observe(v));
 route(location.hash,{initial:true});
 $("#hd").classList.remove("hide");setNav(cur);
 document.documentElement.dataset.ready="1"}
boot();

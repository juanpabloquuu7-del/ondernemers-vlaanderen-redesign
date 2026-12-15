/* Ondernemers Vlaanderen — Propuesta F "Profiel": het online ondernemersprofiel als product. Datos: ../../shared/ (loadDirectory) + dims.json. */
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SNAP="cubic-bezier(.2,.8,.2,1)",EXPO="cubic-bezier(.16,1,.3,1)";
const mqRed=matchMedia("(prefers-reduced-motion: reduce)"),mqFine=matchMedia("(hover:hover) and (pointer:fine)"),mqDesk=matchMedia("(min-width:960px)");
const reduced=()=>mqRed.matches;
const src=p=>/^(https?:|\/)/.test(p)?p:"../../"+p;
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const DTF=new Intl.DateTimeFormat("nl-BE",{day:"numeric",month:"long",year:"numeric"}),MTF=new Intl.DateTimeFormat("nl-BE",{month:"short"});
const pd=iso=>{const [y,m,d]=iso.split("-").map(Number);return new Date(y,m-1,d)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Gunter: de bezoeker mag het aantal members/partners niet kunnen afleiden. Zet op true om de aantallen weer te tonen. */
const SHOW_COUNTS=false;
let D,DIMS={},PEOPLE=[],COMP=[],BY={},EVBY={},ALLEV=[],PARTNERS=[],COMPOF={},dirHome,dirPage;
const dim=(p,def)=>DIMS[p]||def;
const PARTNER_SLUGS=["gunther-de-vleeshouwer","rob-simons","tom-noyez","niels-van-rijsselberghe","anja-de-mil","tanja-de-loore","dimitri-maes","saskia-monseur"];
const STORY={person:"stijn-van-den-bossche",company:"oaks-and-things"};

/* ---------- reloj compartido: un solo rAF ---------- */
const TASKS=new Set();let raf=0;
function loop(t){raf=0;for(const f of [...TASKS])if(f(t)===false)TASKS.delete(f);if(TASKS.size)raf=requestAnimationFrame(loop)}
function addTask(f){TASKS.add(f);if(!raf)raf=requestAnimationFrame(loop)}

/* ---------- reveal: un solo IntersectionObserver ---------- */
const io=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const e=x.target;e.classList.add("in");io.unobserve(e)}),{threshold:.08,rootMargin:"0px 0px -6% 0px"});
const observe=root=>$$(".rv:not(.in)",root).forEach(e=>io.observe(e));

/* ---------- helpers de datos ---------- */
const cleanUrl=u=>{try{let x=new URL(String(u).replace(/&#038;/g,"&"));if(/(^|\.)facebook\.com$/.test(x.hostname)&&x.searchParams.get("u"))x=new URL(x.searchParams.get("u"));["fbclid","utm_id","utm_source","utm_medium","utm_campaign","__tn__","c[0]"].forEach(k=>x.searchParams.delete(k));x.hash="";return x.href}catch{return""}};
const hostOf=u=>{try{return new URL(cleanUrl(u)).hostname.replace(/^www\./,"")}catch{return""}};
const loc=p=>[p.municipality,p.province].filter(Boolean).join(", ");
const href=p=>`#/${p.kind}/${p.slug}`;
const gray=p=>PARTNERS.includes(p);
function photo(p,full,eager){const f=p.photo[full?"full":"thumb"],[w,h]=dim(f,p.kind==="onderneming"?[480,320]:[480,720]);
 return `<div class="ph" data-vt="${p.slug}" style="aspect-ratio:${w}/${h}"><img src="${src(f)}" alt="${esc(p.kind==="onderneming"?p.name:"Portret van "+p.name)}" width="${w}" height="${h}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async"></div>`}
const mcard=(p,i)=>`<a class="mc rv" href="${href(p)}" data-vt-host data-slug="${p.slug}" style="--d:${i<6?i*60:0}ms">${photo(p)}<div class="meta"><b>${esc(p.name)}</b><small>${esc(p.subtitle)}</small>${loc(p)?`<small class="loc">${esc(loc(p))}</small>`:""}</div></a>`;

/* ---------- planes member / partner (hero + cierre concept) ---------- */
const PLANS=[
 {h:"#/word-lid",k:"Member · €350 per jaar excl. btw",t:"Word member",c:"plan-m",li:["Artistiek portret en online ondernemersprofiel","Publicatie op social media","Uitnodigingen voor netwerkevents"]},
 {h:"#/word-partner",k:"Partner · Business Club",t:"Word partner",c:"plan-p",li:["Jouw bedrijf én het gezicht erachter","Partnerprofiel met portret en merkplaat","Meer zichtbaarheid vanaf 2027"]}];
const plansHtml=(hero)=>PLANS.map((p,i)=>`<a class="plan ${p.c} ${hero?"h-step":"rv"}" href="${p.h}" style="--s:${6+i};--d:${i*70}ms"><span class="plan-k">${p.k}</span><h2>${p.t}</h2><ul>${p.li.map(l=>`<li>${l}</li>`).join("")}</ul><span class="go" aria-hidden="true"><i class="ar">→</i></span></a>`).join("");

/* ---------- contenido de concept ---------- */
const PILLARS=[["01","Artistiek portret","In je werkoutfit, met een object uit je vak. In studio The Spot in Zottegem of op jouw locatie."],["02","Online profiel","Permanent online en vindbaar per provincie, gemeente en sector."],["03","Social media","Een publicatie per jaar op onze social media."],["04","Netwerk & events","Netwerkevents waar je andere ondernemers ontmoet."]];
const crows=()=>PILLARS.map((p,i)=>`<article class="crow rv" style="--d:${i*70}ms"><span class="n">${p[0]}</span><h3>${p[1]}</h3><p>${p[2]}</p></article>`).join("");
const PODCAST={"lies-van-hoof":{t:"Perfect skin by Lies — in gesprek",d:"Over huid, mindset en ondernemen met aandacht. Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:"32:00"}};
const PODDEMO={t:"Oaks and Things — in gesprek",d:"Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:"24:10"};

/* ---------- módulos de la ficha de perfil (los usan el scrollytelling y la ficha completa) ---------- */
const wave=(n=44)=>`<div class="wave" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i style="--h:${22+Math.abs(Math.sin(k*1.7)*58+Math.sin(k*.6)*14)|0}%;--k:${k}"></i>`).join("")}</div>`;
const chips=p=>`<div class="pills"><span class="pill">${esc(p.sector)}</span>${p.province?`<span class="pill plain">${esc(p.province)}</span>`:""}${p.municipality?`<span class="pill plain">${esc(p.municipality)}</span>`:""}</div>`;
function M(kind,p,c,o={}){
 if(kind==="portrait")return `<div class="mod">${photo(p,true,o.eager)}</div>`;
 if(kind==="id")return `<div class="mod m-id"><p class="badge">${gray(p)?"Partner · Business Club":"Ondernemersprofiel"}</p><h3>${esc(p.name)}</h3><p class="sub">// ${esc(p.subtitle)}</p></div>`;
 if(kind==="bio")return `<div class="mod m-bio">${chips(p)}<div class="bio">${p.bio.slice(0,o.all?99:2).map(t=>`<p>${esc(t)}</p>`).join("")}</div></div>`;
 if(kind==="rep"){const g=(c.gallery||[]).slice(0,3),more=(c.gallery||[]).length-g.length;
  return `<div class="mod m-rep"><div class="m-rep-main">${photo(c)}</div><div class="m-rep-side"><p class="kick">Reportage · bedrijf</p><b>${esc(c.name)}</b><div class="thumbs">${g.map(s=>{const [w,h]=dim(s,[1100,733]);return `<span class="th" style="aspect-ratio:${w}/${h}"><img src="${src(s)}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async"></span>`}).join("")}${more>0?`<span class="th more">+${more}</span>`:""}</div></div></div>`}
 if(kind==="pod"){const P=o.pod||PODDEMO;return `<div class="mod m-pod"><button class="playb" type="button" aria-label="Afspelen (voorbeeld)" aria-pressed="false"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path class="pl" fill="currentColor" d="M8 5v14l11-7z"/><path class="pa" fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button><div class="pod-b"><p class="pt">${esc(P.t)}</p>${wave()}<div class="pod-m"><span class="tag">voorbeeld</span><span>${P.len}</span></div></div></div>`}
 return ""}

/* ---------- scrollytelling ---------- */
const STEPS=[["01","Een artistiek portret","In je werkoutfit, met een object uit je vak. In studio The Spot in Zottegem of op jouw locatie.",["portrait","id"]],
 ["02","Je verhaal, vindbaar","Je bio, plus sector, provincie en gemeente: zo vinden klanten en andere ondernemers je.",["bio"]],
 ["03","Een reportage over je bedrijf","Foto's en tekst over je onderneming, als uitbreiding op je profiel. €500 eenmalig voor members.",["rep"]],
 ["04","Je stem: een podcast","Laat je horen met een podcast op je profiel. €500 eenmalig voor members.",["pod"]]];
const ST={el:null,lvl:-1,vis:false,k:1};
function buildStory(){const p=BY[STORY.person],c=BY[STORY.company];ST.el=$("#story");
 const steps=STEPS.map((s,i)=>`<li class="st rv" data-i="${i}"><span class="st-n">${s[0]}</span><div><h3>${s[1]}</h3><p>${s[2]}</p><div class="st-mod">${s[3].map(k=>`<div class="mm-${k}">${M(k,p,c)}</div>`).join("")}</div></div></li>`).join("");
 ST.el.innerHTML=`<div class="story-track"><div class="story-stick"><div class="wrap story-grid">
  <div class="story-l"><p class="kick line">Het product</p><h2 id="st-h">Jouw online <em>ondernemersprofiel</em>, stap voor stap.</h2><div class="st-list"><i class="st-line" aria-hidden="true"><b id="stfill"></b></i><ol>${steps}</ol></div><a class="btn gold mag" href="#/word-lid">Word member <i class="ar">→</i></a></div>
  <div class="story-r" aria-hidden="true"><div class="pf" id="pf"><div class="pf-bar"><i></i><i></i><i></i><span>Ondernemersprofiel · ${esc(p.name)}</span></div>
   <div class="pf-top"><div class="slot s1" data-l="Portret">${M("portrait",p,c)}</div><div class="pf-r"><div class="slot s1b" data-l="Naam">${M("id",p,c)}</div><div class="slot s2" data-l="Bio en vindbaarheid">${M("bio",p,c)}</div></div></div>
   <div class="slot s3" data-l="Reportage">${M("rep",p,c)}</div><div class="slot s4" data-l="Podcast">${M("pod",p,c)}</div></div></div>
 </div></div></div>`;
 ST.pf=$("#pf");ST.fill=$("#stfill");ST.slots=[[".s1",".s1b"],[".s2"],[".s3"],[".s4"]].map(a=>a.map(s=>$(s,ST.pf)));ST.steps=$$(".st",ST.el);
 new IntersectionObserver(es=>{ST.vis=es[0].isIntersecting;if(ST.vis)addTask(storyTask)},{rootMargin:"20% 0px"}).observe(ST.el);
 fitCard()}
function setLevel(l){if(l===ST.lvl)return;ST.lvl=l;ST.pf.dataset.step=l;
 ST.slots.forEach((a,i)=>a.forEach(s=>s.classList.toggle("on",i<l)));
 ST.steps.forEach((s,i)=>{s.classList.toggle("act",i===l-1);s.classList.toggle("pas",i<l-1)})}
function fitCard(){if(!ST.pf||!mqDesk.matches)return;ST.pf.style.zoom=1;const h=ST.pf.offsetHeight,w=ST.pf.offsetWidth,r=$(".story-r",ST.el).getBoundingClientRect();
 ST.k=clamp(Math.min((r.width)/w,(innerHeight-120)/h,1.15),.5,1.15);ST.pf.style.zoom=ST.k}
function storyTask(){if(!ST.vis)return false;const r=ST.el.getBoundingClientRect(),vh=innerHeight;
 if(mqDesk.matches){const total=r.height-vh,p=clamp(-r.top/total,0,1),lvl=r.top>vh*.4?0:Math.min(3,Math.floor(p*4))+1;setLevel(lvl);
  ST.fill.style.transform=`scaleY(${lvl?clamp(p,.03,1):0})`}
 else{const list=$(".st-list",ST.el).getBoundingClientRect();let best=-1,bd=1e9;ST.steps.forEach((s,i)=>{const b=s.getBoundingClientRect(),d=Math.abs(b.top+b.height*.4-vh*.55);if(b.top<vh*.8&&b.bottom>vh*.1&&d<bd){bd=d;best=i}});
  setLevel(best+1);ST.fill.style.transform=`scaleY(${clamp((vh*.6-list.top)/list.height,0,1)})`}
 return false}
addEventListener("scroll",()=>{if(ST.vis)addTask(storyTask)},{passive:true});

/* ---------- partners: tarjeta-perfil con retrato B/N + placa de marca ---------- */
const initials=n=>n.split(/\s+/).filter(Boolean).slice(0,2).map(w=>[...w][0]).join("").toUpperCase();
/* Placa de marca: si hay logo (logoSrc) lo muestra; si no, wordmark tipográfico por defecto. Sirve también para partners sin retrato. */
const plate=(name,logoSrc)=>`<span class="plate">${logoSrc?`<img src="${esc(src(logoSrc))}" alt="${esc(name)}" loading="lazy" decoding="async">`:`<svg class="mark" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 2l2.6 6.4L21 9l-4.8 4.4L17.6 20 12 16.6 6.4 20l1.4-6.6L3 9l6.4-.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg><span class="wm">${esc(name)}</span>`}</span>`;
function pcard(p,i,big){const hasP=!!(p&&p.photo);
 if(!hasP)return `<a class="pc logo-only rv" href="#/word-partner" style="--d:${i*60}ms"><div class="plate-wrap">${plate(p.name,p.logo)}</div><div class="body"><h3>${esc(p.name)}</h3></div></a>`;
 return `<a class="pc ${big?"big":""} rv" href="${href(p)}" data-vt-host style="--d:${i<6?(i%4)*60:0}ms"><div class="pc-ph">${photo(p)}<span class="pbadge">Partner</span>${plate(p.subtitle,p.logo)}</div><div class="body"><h3>${esc(p.name)}</h3><p class="sec-l">${esc(p.sector)}</p>${big?`<p class="ex">${esc(firstSentence(p.bio[0]||""))}</p><p class="loc">${esc(loc(p))}</p><span class="more">Bekijk profiel <i class="ar">→</i></span>`:`<p class="loc">${esc(loc(p))}</p>`}</div></a>`}
function firstSentence(t){const m=t.match(/^(.{40,200}?[.!?])(\s|$)/);return m?m[1]:t.slice(0,170)}
const soon=()=>`<div class="soon rv"><div><p class="kick line">Business Club · vanaf 2027</p><h3>Meer zichtbaarheid <em>vanaf 2027</em></h3><p>Partners krijgen vanaf 2027 meer plaats op het platform en op de events: jouw bedrijf én het gezicht erachter, samen in de kijker. Heb je geen portret bij de hand? Dan toont je partnerprofiel voorlopig je logo.</p><a class="btn gold mag" href="#/word-partner">Word partner <i class="ar">→</i></a></div><div class="slots" aria-label="Voorbeeld: logo-plaat voor partners zonder portret">${["Jouw logo","Jouw bedrijf"].map(n=>`<span class="slot-logo">${plate(n)}<small>voorbeeld</small></span>`).join("")}</div></div>`;

/* ---------- directorio: fila de filtros + cuadrícula de 6 ---------- */
const PAGE=24;
function Directory(root,{list,page=PAGE,home=false}){
 const S={q:"",prov:"",mun:"",sec:"",shown:page};
 const munAll=D.provinces.flatMap(p=>p.municipalities.map(m=>({...m,prov:p.slug})));
 root.innerHTML=`<div class="filters" role="search"><label class="f">Zoek<input type="search" name="q" placeholder="Zoek een ondernemer" autocomplete="off"></label><label class="f">Provincie<select name="prov"><option value="">Alle provincies</option>${D.provinces.map(p=>`<option value="${p.slug}">${esc(p.label)}</option>`).join("")}</select></label><label class="f">Gemeente<select name="mun"></select></label><label class="f">Sector<select name="sec"><option value="">Alle sectoren</option>${D.sectors.map(s=>`<option value="${s.slug}">${esc(s.label)}</option>`).join("")}</select></label><button class="clear" type="button">Filters wissen</button></div><p class="count" role="status" aria-live="polite"></p><div class="g6"></div><div class="more">${home?`<a class="btn gold mag" href="#/ondernemers">Alle members <i class="ar">→</i></a>`:`<button class="btn mag" type="button">Meer laden</button>`}</div>`;
 const q=$("[name=q]",root),sp=$("[name=prov]",root),sm=$("[name=mun]",root),ss=$("[name=sec]",root),cnt=$(".count",root),grid=$(".g6",root),more=$(".more",root);
 const match=p=>(!S.q||norm([p.name,p.subtitle,p.municipality].join(" ")).includes(S.q))&&(!S.prov||p.provinceSlug===S.prov)&&(!S.mun||p.municipalitySlug===S.mun)&&(!S.sec||p.sectorSlug===S.sec);
 const filtered=()=>list.filter(match);
 function fillMun(){const ms=S.prov?munAll.filter(m=>m.prov===S.prov):munAll;sm.innerHTML=`<option value="">Alle gemeenten</option>`+(S.prov?ms.map(m=>`<option value="${m.slug}">${esc(m.label)}</option>`).join(""):D.provinces.map(p=>`<optgroup label="${esc(p.label)}">${p.municipalities.map(m=>`<option value="${m.slug}">${esc(m.label)}</option>`).join("")}</optgroup>`).join(""));sm.value=S.mun}
 const active=()=>!!(S.q||S.prov||S.mun||S.sec);
 function render(append){const res=filtered(),vis=res.slice(0,S.shown);
  cnt.textContent=SHOW_COUNTS?`${res.length} van ${list.length} ondernemers`:"";cnt.hidden=!SHOW_COUNTS;
  if(!append)grid.innerHTML=res.length?vis.map(mcard).join(""):`<div class="empty"><p>Geen ondernemers gevonden voor deze zoekopdracht.</p><button class="clear" type="button">Filters wissen</button></div>`;
  else{const from=grid.children.length;grid.insertAdjacentHTML("beforeend",vis.slice(from).map((p,i)=>mcard(p,i)).join(""))}
  observe(grid);$(".clear",root).classList.toggle("on",active());
  if(!home){more.hidden=res.length<=S.shown;const mb=$("button",more);mb.textContent=SHOW_COUNTS?`Meer laden (${Math.min(S.shown,res.length)} van ${res.length})`:"Meer laden"}}
 function set(patch,keep){Object.assign(S,patch);if(S.mun&&!S.prov){const m=munAll.find(x=>x.slug===S.mun);if(m)S.prov=m.prov}
  if(S.mun&&S.prov&&!munAll.some(m=>m.slug===S.mun&&m.prov===S.prov))S.mun="";
  if(!keep)S.shown=page;q.value=S.q;sp.value=S.prov;ss.value=S.sec;fillMun();render()}
 const reset=()=>{q.value="";set({q:"",prov:"",mun:"",sec:""})};
 q.addEventListener("input",()=>{S.q=norm(q.value.trim());S.shown=page;render()});
 sp.addEventListener("change",()=>set({prov:sp.value,mun:""}));sm.addEventListener("change",()=>set({mun:sm.value}));ss.addEventListener("change",()=>set({sec:ss.value}));
 root.addEventListener("click",e=>{if(e.target.closest(".clear"))reset()});
 if(!home)$("button",more).addEventListener("click",()=>{const n=grid.children.length;S.shown+=PAGE;render(true);grid.children[n]?.focus({preventScroll:false})});
 fillMun();render();return{S,set,reset,filtered,list}}

/* ---------- agenda: tira de calendario + tarjetas ---------- */
function eventsAll(){return [...ALLEV].sort((a,b)=>b.date.localeCompare(a.date))}
function strip(){const ev=eventsAll();
 return `<div class="strip-w"><button class="sq sl" type="button" aria-label="Vorige events" data-sd="-1">←</button><div class="strip" role="list" tabindex="0" aria-label="Tijdlijn van events">${ev.map(e=>{const d=pd(e.date),t=e.up?"button":"a",a=e.up?`data-ek="${e.date}" type="button"`:`href="#/event/${e.slug}" data-vt-host`;
  return `<${t} class="ec ${e.up?"up":""}" role="listitem" ${a}><span class="dot" aria-hidden="true"></span><b class="dd">${d.getDate()}</b><span class="mm">${MTF.format(d).replace(".","")} ${d.getFullYear()}</span><span class="tt">${esc(e.title.split(" // ")[0])}</span><small>${e.up?"Komend":e.video?"Aftermovie":e.photoCount?e.photoCount+" foto's":"Terugblik"}</small></${t}>`}).join("")}</div><button class="sq sr" type="button" aria-label="Volgende events" data-sd="1">→</button></div>`}
function evCard(e,i=0){return `<a class="evc rv" href="#/event/${e.slug}" data-vt-host data-ek="${e.date}" style="--d:${(i%3)*70}ms"><div class="ph" data-vt="e-${e.slug}" style="aspect-ratio:3/2"><img src="${src(e.cover)}" alt="" width="900" height="600" loading="lazy" decoding="async"></div><div class="body"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p><small>${e.photoCount?e.photoCount+" foto's":""}${e.photoCount&&e.video?" · ":""}${e.video?"aftermovie":""}</small></div></a>`}
function upcBlock(e,i=0){const d=pd(e.date);return `<article class="upc rv" data-ek="${e.date}" style="--d:${i*70}ms"><div class="dbig" aria-hidden="true"><b>${d.getDate()}</b><span>${MTF.format(d).replace(".","")}</span></div><div><p class="kick">Komend</p><h3>${esc(e.title)}</h3><p><time datetime="${e.date}">${DTF.format(d)}</time> · ${esc(e.place)}</p><a class="lnk" href="#/contact">Meer info aanvragen <i class="ar">→</i></a></div></article>`}
function buildAgenda(){const up=D.upcoming,past=D.events;
 $("#astrip").innerHTML=strip();$("#hstrip").innerHTML=strip();
 $("#upcs").innerHTML=up.map(upcBlock).join("");$("#evpast").innerHTML=past.map(evCard).join("");
 $("#hagenda").innerHTML=up.map(upcBlock).join("")+past.slice(0,2).map(evCard).join("")}
document.addEventListener("click",e=>{const b=e.target.closest("[data-sd]");if(b){const s=$(".strip",b.parentElement);s.scrollBy({left:+b.dataset.sd*s.clientWidth*.8,behavior:reduced()?"auto":"smooth"});return}
 const c=e.target.closest(".ec.up");if(c){const root=c.closest(".view"),t=$$(`.upc[data-ek="${c.dataset.ek}"]`,root)[0];if(t){t.scrollIntoView({block:"center",behavior:reduced()?"auto":"smooth"});t.classList.remove("ping");void t.offsetWidth;t.classList.add("ping")}}});

/* ---------- lightbox ---------- */
const lb=$("#lb"),lbs=$("#lbs");let LB={list:[],i:0,opener:null,cur:null};
const dur=ms=>reduced()?0:ms;
function lbShow(i,dir){const old=LB.cur,n=LB.list.length;i=(i+n)%n;LB.i=i;const im=document.createElement("img");im.alt=LB.list[i].alt;im.decoding="async";im.src=src(LB.list[i].src);im.style.opacity=0;lbs.append(im);LB.cur=im;$("#lbc").textContent=`${i+1} / ${n}`;
 const go=()=>{im.animate([{opacity:0,transform:`translateX(${dir*(reduced()?0:36)}px)`},{opacity:1,transform:"translateX(0)"}],{duration:dur(250),easing:SNAP,fill:"forwards"});
  if(old){const cs=getComputedStyle(old);old.animate([{opacity:cs.opacity,transform:cs.transform==="none"?"translateX(0)":cs.transform},{opacity:0,transform:`translateX(${-dir*(reduced()?0:36)}px)`}],{duration:dur(250),easing:SNAP,fill:"forwards"}).finished.then(()=>old.remove(),()=>old.remove())}};
 im.decode?im.decode().then(go,go):(im.onload=go);
 [i+1,i-1].forEach(j=>{const k=(j+n)%n;if(k!==i)new Image().src=src(LB.list[k].src)})}
function lbOpen(list,i,opener){LB={list,i,opener,cur:null};lbs.innerHTML="";lb.showModal();lbShow(i,0);$("#lbx").focus({preventScroll:true});$$(".lb-n").forEach(b=>b.hidden=list.length<2);if(!reduced())lb.animate([{opacity:0,transform:"scale(.96)"},{opacity:1,transform:"scale(1)"}],{duration:260,easing:EXPO})}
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
  v.innerHTML=`<div class="wrap detail"><a class="back" href="#/agenda" data-back="agenda">← Terug naar de agenda</a><p class="kick">Event</p><h1 tabindex="-1" class="et">${esc(e.title)}</h1><div class="meta-l"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><span>${esc(e.place)}</span>${e.photoCount?`<span>${e.photoCount} foto's</span>`:""}</div>
  <div class="evhero"><div class="ph" data-vt="e-${e.slug}" style="aspect-ratio:${cw}/${ch}"><img src="${src(e.cover)}" alt="" width="${cw}" height="${ch}" fetchpriority="high" decoding="async"></div></div>
  ${e.video?`<div class="vidbox"><h2 class="h3x">Bekijk de aftermovie</h2><video controls preload="none" playsinline poster="${src(e.cover)}" src="${esc(e.video)}"></video></div>`:""}
  ${detailGal.length?`<h2 class="h3x">Foto's</h2>`+galHtml(detailGal):""}${navPN(D.events,i,x=>({h:"#/event/"+x.slug,t:x.title}))}</div>`;return e.title}
 const p=BY[r.slug],ord=dirPage.filtered().some(x=>x.slug===p.slug)?dirPage.filtered():dirPage.list,i=ord.indexOf(p),web=cleanUrl(p.website),C=COMPOF[p.slug],POD=PODCAST[p.slug],isP=gray(p);
 detailGal=((C?C.gallery:p.gallery)||[]).map((s,k)=>({src:s,alt:`${(C||p).name} — foto ${k+1}`}));
 const bk=isP?"partners":"ondernemers";
 v.innerHTML=`<div class="wrap detail"><a class="back" href="#/${bk}" data-back="${bk}">← Terug naar het overzicht</a>
 <article class="pf big"><div class="pf-bar"><i></i><i></i><i></i><span>Ondernemersprofiel · ${esc(p.name)}</span></div>
  <div class="pf-top"><div class="pf-ph">${M("portrait",p,C,{eager:true})}</div><div class="pf-r"><div class="dtxt">${M("id",p,C).replace("<h3>","<h1 tabindex=\"-1\">").replace("</h3>","</h1>")}${M("bio",p,C,{all:true})}<div class="dbtns">${web?`<a class="btn gold mag" href="${esc(web)}" target="_blank" rel="noopener">Bezoek de website <i class="ar">↗</i></a>`:""}<a class="btn mag" href="#/${isP?"word-partner":"word-lid"}">Word ${isP?"partner":"member"} <i class="ar">→</i></a></div>
  ${C||POD?`<nav class="ptabs" aria-label="Op dit profiel">${C?'<a href="#reportage" data-sc>Reportage</a>':""}${POD?'<a href="#podcast" data-sc>Podcast</a>':""}</nav>`:""}</div></div></div>
  ${C?`<section class="pf-sec" id="reportage"><div class="head"><div><p class="kick">Reportage · bedrijf</p><h2>${esc(C.name)}</h2><p class="sub">// ${esc(C.subtitle)}</p></div>${hostOf(C.website)?`<a class="btn mag" href="${esc(cleanUrl(C.website))}" target="_blank" rel="noopener">${esc(hostOf(C.website))} <i class="ar">↗</i></a>`:""}</div><div class="extg">${photo(C,true)}<div class="bio">${C.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div></div>${detailGal.length?galHtml(detailGal):""}</section>`:detailGal.length?`<section class="pf-sec">${galHtml(detailGal)}</section>`:""}
  ${POD?`<section class="pf-sec" id="podcast"><div class="head"><div><p class="kick">Podcast</p><h2>${esc(POD.t)}</h2></div></div>${M("pod",p,C,{pod:POD})}<p class="fine" style="margin-top:12px">${esc(POD.d)} Er is nog geen echte audio: dit is een voorbeeldweergave.</p></section>`:""}
 </article>${navPN(ord,i,x=>({h:href(x),t:x.name}))}</div>`;return p.name}
$("#v-detail").addEventListener("click",e=>{const g=e.target.closest("[data-gi]");if(g)lbOpen(detailGal,+g.dataset.gi,g);
 const s=e.target.closest("[data-sc]");if(s){e.preventDefault();$(s.getAttribute("href")).scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"});return}});
/* reproductor de podcast: maqueta (sin audio) */
document.addEventListener("click",e=>{const b=e.target.closest(".playb");if(!b)return;const m=b.closest(".m-pod"),on=!m.classList.contains("play");m.classList.toggle("play",on);b.setAttribute("aria-pressed",String(on))});

/* ---------- founder ---------- */
const founder=()=>`<div class="founder"><div class="ph" style="aspect-ratio:2/3"><img src="../../shared/people/gunter-broodcoorens.webp" alt="Portret van Gunter Broodcoorens, oprichter van Ondernemers Vlaanderen" width="720" height="1080" loading="lazy" decoding="async"></div><div><p class="kick">Oprichter</p><h3>Fotograaf en merkstrateeg</h3><p class="lead">Gunter Broodcoorens is oprichter van Ondernemers Vlaanderen en heeft zijn photostudio The Spot in Zottegem.</p><blockquote>“Ik geloof dat authenticiteit verkoopt.”</blockquote><p class="ctas"><a class="btn gold mag" href="#/contact">Contact <i class="ar">→</i></a></p></div></div>`;

/* ---------- formularios (3 pestañas) ---------- */
const formHtml=()=>`<div class="seg" role="group" aria-label="Formulier"><button type="button" aria-pressed="true" data-t="apply">Word member</button><button type="button" aria-pressed="false" data-t="partner">Word partner</button><button type="button" aria-pressed="false" data-t="contact">Contact</button></div>
<form class="cf" novalidate><p class="cnote">Je betaalt niets bij het aanvragen.</p>
 <div class="row2"><label class="f">Voornaam<input name="firstName" autocomplete="given-name" required></label><label class="f">Naam<input name="lastName" autocomplete="family-name" required></label></div>
 <div class="row2"><label class="f">Bedrijf<input name="company" autocomplete="organization"></label><label class="f ap">Btw-nummer<input name="vat" placeholder="BE0123456789"></label></div>
 <div class="row2"><label class="f">E-mailadres<input name="email" type="email" autocomplete="email" inputmode="email" required></label><label class="f">GSM/Telefoon<input name="phone" type="tel" autocomplete="tel" inputmode="tel"></label></div>
 <label class="f ap">Website of LinkedIn<input name="website" inputmode="url"></label>
 <label class="f co">Reden<select name="topic"><option value="question">Vraag</option><option value="join">Lid worden</option><option value="message">Bericht</option></select></label>
 <label class="f co">Bericht<textarea name="message"></textarea></label>
 <div class="ap qs"><label class="f">1. Wie ben je?<textarea name="a1"></textarea></label><label class="f">2. Wat doet jouw bedrijf?<textarea name="a2"></textarea></label><label class="f">3. Wat heeft je ertoe gebracht om te ondernemen?<textarea name="a3"></textarea></label><label class="f">4. Waarin onderscheidt jouw bedrijf zich?<textarea name="a4"></textarea></label><label class="f qwide">5. Waar wil je met je bedrijf naartoe?<textarea name="a5"></textarea></label></div>
 <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
 <label class="chk"><input type="checkbox" name="consent" required><span>Ik ga akkoord met het <a href="#/privacy">privacybeleid</a>.</span></label>
 <button class="btn gold mag" type="submit"><span class="bt">Verstuur mijn aanvraag</span> <i class="ar">→</i></button><p class="msg" role="status"></p></form>`;
function setTab(root,t){$$(".seg button",root).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===t)));const a=t!=="contact",f=$("form",root);
 $$(".ap",f).forEach(x=>x.hidden=!a);$$(".co",f).forEach(x=>x.hidden=a);$(".bt",f).textContent=a?"Verstuur mijn aanvraag":"Verstuur bericht";f.dataset.ep=a?"apply":"contact";f.dataset.m=t==="partner"?"partner":"member";$(".cnote",f).hidden=!a;
 const k=$("#ckick");if(k&&root.id==="cform")k.textContent=t==="contact"?"Contact":t==="partner"?"Word partner":"Word member"}
document.addEventListener("click",e=>{const b=e.target.closest(".seg button");if(!b)return;const root=b.closest(".formpanel");
 if(root.dataset.route){const h={apply:"#/word-lid",partner:"#/word-partner",contact:"#/contact"}[b.dataset.t];history.replaceState({i:idx},"",h);route(h)}else setTab(root,b.dataset.t)});
const API=/^https?:/.test(location.protocol)&&!/[?&]noapi=1/.test(location.search);
document.addEventListener("submit",async e=>{const f=e.target;if(!f.matches("form"))return;e.preventDefault();
 const msg=$(".msg",f),fd=Object.fromEntries(new FormData(f));msg.className="msg";
 if(fd.website_hp)return;
 if(!/^\S+@\S+\.\S+$/.test((f.email.value||"").trim())||!f.consent.checked||(f.firstName&&!f.firstName.value.trim())){msg.classList.add("err");msg.textContent="Vul de verplichte velden (naam, geldig e-mailadres) in en geef je toestemming.";return}
 const ep=f.dataset.ep;let body={email:fd.email,consent:true};
 if(ep==="contact")body={...body,firstName:fd.firstName,lastName:fd.lastName,phone:fd.phone,company:fd.company,topic:fd.topic,message:fd.message};
 if(ep==="apply")body={...body,firstName:fd.firstName,lastName:fd.lastName,company:fd.company,vat:fd.vat,phone:fd.phone,website:fd.website,membership:f.dataset.m||"member",answers:[1,2,3,4,5].map(i=>fd["a"+i]||"")};
 if(!API){msg.classList.add("err");msg.textContent="Demo-modus: de backend is hier niet bereikbaar, er is niets verzonden.";return}
 msg.textContent="Bezig…";
 try{const r=await fetch("/api/"+ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(r.status===429)throw new Error("Te veel pogingen, probeer later opnieuw.");
  if(r.status===400){msg.classList.add("err");msg.textContent="Controleer de ingevulde velden.";return}
  if(!r.ok)throw 0;msg.textContent="Bedankt! We nemen snel contact op.";f.reset()
 }catch(err){msg.classList.add("err");msg.textContent=err&&err.message?err.message:"Demo-modus: de backend is hier niet bereikbaar, er is niets verzonden."}});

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
 if(from.view==="contact"&&r.view==="contact"){setTab($("#cform"),r.tab);cur={...r,key:k,hash};document.title=(r.tab==="contact"?"Contact":r.tab==="partner"?"Word partner":"Word member")+" — Ondernemers Vlaanderen";return}
 if(from.key)scrollMem[from.hash]=scrollY;
 let oldEl=null;
 if(r.view==="detail")oldEl=lastHost?$("[data-vt]",lastHost):null;else if(from.view==="detail")oldEl=$("#v-detail [data-vt]");
 if(oldEl)oldEl.style.viewTransitionName="vt-photo";
 const vtSlug=from.view==="detail"?(from.kind==="event"?"e-":"")+from.slug:null;
 let nw=null;
 const upd=()=>{
  if(oldEl)oldEl.style.viewTransitionName="";
  let title=TITLES[r.view];if(r.view==="detail")title=renderDetail(r);
  $$(".view").forEach(v=>v.hidden=v.dataset.view!==r.view);
  if(r.view==="home"&&!heroSeen){heroSeen=true;/* el hero arranca con las tipografias cargadas (max. 1,4 s): sin salto visible de texto */Promise.race([document.fonts?document.fonts.ready:0,new Promise(z=>setTimeout(z,1400))]).then(()=>requestAnimationFrame(()=>$("#hero").classList.add("go")))}
  if(r.view==="contact")setTab($("#cform"),r.tab);
  cur={...r,key:k,hash};trail[idx]=hash;
  document.title=r.view==="home"?title:title+" — Ondernemers Vlaanderen";
  const restore=(pop||from.view==="detail")&&scrollMem[hash]!=null;scrollTo({top:restore?scrollMem[hash]:0,behavior:"instant"});
  if(r.view==="detail")nw=$("#v-detail [data-vt]");else if(vtSlug)nw=visibleVT($("#v-"+r.view),`[data-vt="${vtSlug}"]`);
  if(nw&&oldEl&&nw!==oldEl)nw.style.viewTransitionName="vt-photo";
  observe($("#v-"+r.view));setNav(r);$("#hd").classList.remove("hide");closeMenu();
  if(r.view==="home"){fitCard();addTask(storyTask)}
  const h1=$(`#v-${r.view} h1`);h1?.focus({preventScroll:true});
  if(!document.startViewTransition||reduced()){const v=$("#v-"+r.view);v.classList.remove("enter");void v.offsetWidth;if(!reduced())v.classList.add("enter")}};
 lastHost=null;
 if(!initial&&document.startViewTransition&&!reduced()&&document.visibilityState==="visible"){let ran=false;const run=()=>{if(!ran){ran=true;upd()}};const t=document.startViewTransition(run);setTimeout(run,450);t.ready.catch(()=>{});t.updateCallbackDone.catch(()=>{});t.finished.catch(()=>{}).finally(()=>{if(nw)nw.style.viewTransitionName="";if(oldEl)oldEl.style.viewTransitionName=""})}else upd()}
function navigate(h,{replace=false}={}){if(h===location.hash||(h==="#/"&&!location.hash)){scrollTo({top:0,behavior:reduced()?"auto":"smooth"});return}
 if(replace)history.replaceState({i:idx},"",h);else history.pushState({i:++idx},"",h);route(h)}
addEventListener("popstate",e=>{idx=e.state?.i??0;route(location.hash,{pop:true})});
document.addEventListener("click",e=>{
 const hostEl=e.target.closest("[data-vt-host]");if(hostEl)lastHost=hostEl;
 const b=e.target.closest("[data-back]");
 if(b&&!e.metaKey&&!e.ctrlKey){e.preventDefault();const h=b.getAttribute("href");if(idx>0&&trail[idx-1]===h)history.back();else navigate(h);return}
 const a=e.target.closest('a[href^="#/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==="_blank")return;
 e.preventDefault();navigate(a.getAttribute("href"),{replace:a.hasAttribute("data-replace")})});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!lb.open&&!$("#menu").hidden){closeMenu();$("#burger").focus()}});

/* ---------- cabecera + parallax: mismo bucle de scroll ---------- */
const hd=$("#hd"),nav=$("#nav"),ind=$("#ind"),hpx=$("#hpx");let heroVis=true;
function setNav(r){const n=r.view==="detail"?(r.kind==="ondernemer"?(gray(BY[r.slug])?"partners":"ondernemers"):"agenda"):NAVOF[r.view];
 $$("#links a").forEach(a=>{const on=a.dataset.nav===n;on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current");if(on){ind.style.opacity=1;ind.style.transform=`translateX(${a.offsetLeft+14}px) scaleX(${(a.offsetWidth-28)/100})`}});if(!n)ind.style.opacity=0}
function closeMenu(){$("#menu").hidden=true;$("#burger").setAttribute("aria-expanded","false")}
$("#burger").onclick=()=>{const o=$("#menu").hidden;$("#menu").hidden=!o;$("#burger").setAttribute("aria-expanded",String(o))};
let lastY=0,tick=false;
function scrollTask(){tick=false;const y=scrollY,dy=y-lastY;
 if(!$("#menu").hidden||hd.contains(document.activeElement)){hd.classList.remove("hide")}else if(y>140&&dy>6)hd.classList.add("hide");else if(dy<-6||y<140)hd.classList.remove("hide");
 nav.classList.toggle("compact",y>40);
 if(heroVis&&mqDesk.matches&&!reduced()&&cur.view==="home")hpx.style.transform=`translate3d(0,${Math.min(24,y*.05)}px,0)`;
 lastY=y;return false}
addEventListener("scroll",()=>{if(!tick){tick=true;addTask(scrollTask)}},{passive:true});
let rz=0;addEventListener("resize",()=>{cancelAnimationFrame(rz);rz=requestAnimationFrame(()=>{setNav(cur);fitCard();if(ST.vis)addTask(storyTask)})});

/* ---------- vídeo del hero ---------- */
function heroVideo(){const v=$("#bg"),c=navigator.connection||{};if(reduced()||c.saveData||/2g/.test(c.effectiveType||""))return;
 v.src="assets/hero-bg.mp4";v.addEventListener("canplay",()=>{v.classList.add("on");play()},{once:true});v.load();
 let see=true;const play=()=>{if(see&&cur.view==="home"&&!document.hidden)v.play().catch(()=>{});else v.pause()};
 new IntersectionObserver(es=>{see=heroVis=es[0].isIntersecting;play()}).observe($("#hero"));document.addEventListener("visibilitychange",play);addEventListener("hashchange",play)}

/* ---------- botones magnéticos (solo puntero fino) ---------- */
document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse"||!mqFine.matches||reduced())return;const b=e.target.closest?.(".mag");if(!b)return;const r=b.getBoundingClientRect(),c=v=>clamp(v,-6,6);b.style.setProperty("--mx",c((e.clientX-r.left-r.width/2)*.12)+"px");b.style.setProperty("--my",c((e.clientY-r.top-r.height/2)*.18)+"px")});
document.addEventListener("pointerout",e=>{const b=e.target.closest?.(".mag");if(b&&!b.contains(e.relatedTarget)){b.style.removeProperty("--mx");b.style.removeProperty("--my")}});

/* ---------- arranque ---------- */
function words(){$$("[data-words]").forEach(l=>{const t=l.textContent.trim();let n=0;l.setAttribute("aria-label",t);l.innerHTML=t.split(" ").map(w=>`<span class="w" aria-hidden="true"><span style="--s:${1+ ++n}">${esc(w)}</span></span>`).join(" ")})}
async function boot(){
 words();
 try{const j=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject());[D,DIMS]=await Promise.all([loadDirectory("../../shared/"),j("dims.json").catch(()=>({}))])}
 catch{$("#v-home").innerHTML='<div class="wrap vhead"><h1>Gegevens niet beschikbaar</h1><p class="lead">De ondernemersgegevens konden niet geladen worden. Open deze pagina via een webserver.</p></div>';return}
 PEOPLE=D.people.filter(p=>p.kind==="ondernemer");COMP=D.people.filter(p=>p.kind==="onderneming");D.people.forEach(p=>BY[p.slug]=p);D.events.forEach(e=>EVBY[e.slug]=e);
 ALLEV=[...D.upcoming.map(e=>({...e,up:true})),...D.events.map(e=>({...e,up:false}))];
 /* Business Club: si la API trae d.partners [{slug,name,logo}] se usa (orden + logo); si no, los 8 slugs de spec-v3. Sin retrato -> tarjeta solo-logo. */
 PARTNERS=(Array.isArray(D.partners)&&D.partners.length?D.partners:PARTNER_SLUGS.map(slug=>({slug}))).map(x=>{const p=BY[x.slug];if(p){if(x.logo)p.logo=x.logo;return p}return x.name?{slug:x.slug,name:x.name,logo:x.logo||"",kind:"ondernemer"}:null}).filter(Boolean);
 history.scrollRestoration="manual";history.replaceState({i:0},"",location.href);trail[0]=location.hash;
 COMP.forEach(c=>{const p=PEOPLE.find(x=>hostOf(x.website)&&hostOf(x.website)===hostOf(c.website));if(p)COMPOF[p.slug]=c});
 $("#plans-hero").innerHTML=plansHtml(true);$("#plans-c").innerHTML=plansHtml(false);heroVideo();
 buildStory();
 const homeList=[...PEOPLE.filter(p=>p.featured),...PEOPLE].filter((p,i,a)=>!PARTNERS.includes(p)&&a.indexOf(p)===i);
 dirHome=Directory($("#home-dir"),{list:homeList,page:12,home:true});dirPage=Directory($("#dir-o"),{list:PEOPLE});
 const pc=PARTNERS.map((p,i)=>pcard(p,i)).join("");$("#hpartners").innerHTML=pc;$("#hsoon").innerHTML=$("#psoon").innerHTML=soon();
 $("#plist").innerHTML=PARTNERS.map((p,i)=>pcard(p,i,true)).join("");
 $("#perks").innerHTML=[["Partnerprofiel","Een volledig online ondernemersprofiel met je portret, je merkplaat en je verhaal."],["Meer zichtbaarheid vanaf 2027","Meer plaats op het platform en op de events."],["Business Club events","Netwerkmomenten zoals The Coffee Bar // Business Club."]].map((x,i)=>`<li class="rv" style="--d:${i*70}ms"><b>${x[0]}</b><span>${x[1]}</span></li>`).join("");
 $("#hfounder").innerHTML=$("#founder-full").innerHTML=founder();
 $("#hpillars").innerHTML=$("#cpillars").innerHTML=crows();
 $("#faq").innerHTML=D.faq.map(f=>`<details class="rv"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
 buildAgenda();
 $("#hform").innerHTML=$("#cform").innerHTML=formHtml();setTab($("#hform"),"apply");setTab($("#cform"),"apply");
 $$(".view").forEach(v=>observe(v));
 route(location.hash,{initial:true});
 $("#hd").classList.remove("hide");setNav(cur);
 document.documentElement.dataset.ready="1";
 if(document.fonts)document.fonts.ready.then(()=>{fitCard();setNav(cur)})}
boot();

/* ---------- selector de tema (data-theme en <html>; el script del <head> aplica el guardado antes del primer pintado) ---------- */
(function(){const root=document.documentElement,btn=$("#tpb"),pop=$("#tpp"),opts=$$(".tp-o"),B=window.OVT||{},meta=$('meta[name=theme-color]');let tm=0;
 const cur=()=>root.getAttribute("data-theme")||"goud";
 const sync=()=>{const t=cur();opts.forEach(o=>o.setAttribute("aria-pressed",String(o.dataset.t===t)));if(meta&&B[t])meta.content=B[t]};
 const apply=t=>{if(!B[t]||t===cur())return;if(!reduced()){root.classList.add("th-anim");clearTimeout(tm);tm=setTimeout(()=>root.classList.toggle("th-anim",false),320)}
  if(t==="goud")root.removeAttribute("data-theme");else root.setAttribute("data-theme",t);try{localStorage.setItem("ov-theme-f",t)}catch(e){}sync()};
 const open=(on,focus=true)=>{pop.hidden=!on;btn.setAttribute("aria-expanded",String(on));if(on&&focus)($('.tp-o[aria-pressed=true]')||opts[0]).focus()};
 btn.onclick=()=>open(pop.hidden);
 opts.forEach(o=>o.onclick=()=>apply(o.dataset.t));
 pop.addEventListener("keydown",e=>{const i=opts.indexOf(document.activeElement),k=e.key;
  if(k==="ArrowDown"||k==="ArrowRight"){e.preventDefault();opts[(i+1)%opts.length].focus()}
  else if(k==="ArrowUp"||k==="ArrowLeft"){e.preventDefault();opts[(i-1+opts.length)%opts.length].focus()}
  else if(k==="Home"){e.preventDefault();opts[0].focus()}else if(k==="End"){e.preventDefault();opts[opts.length-1].focus()}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pop.hidden){open(false);btn.focus()}});
 document.addEventListener("pointerdown",e=>{if(!pop.hidden&&!e.target.closest("#tp"))open(false)});
 pop.addEventListener("focusout",e=>{if(!pop.hidden&&e.relatedTarget&&!e.relatedTarget.closest("#tp"))open(false)});
 const tp=$("#tp");let ly=scrollY;addEventListener("scroll",()=>{const y=scrollY,d=y-ly;if(Math.abs(d)<8)return;ly=y;tp.classList.toggle("away",d>0&&y>140&&pop.hidden&&!tp.contains(document.activeElement))},{passive:true});tp.addEventListener("focusin",()=>tp.classList.toggle("away",false));
 sync()})();

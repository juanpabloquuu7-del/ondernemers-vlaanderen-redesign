"use strict";
/* Ondernemers Vlaanderen — F "Mozaïek". Vanilla JS, hash-router, View Transitions met fallback. */
const SHOW_COUNTS=false; /* Gunter: de bezoeker mag het aantal members/partners niet kunnen afleiden. Zet op true om aantallen te tonen (nu nergens gebruikt). */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const EXPO="cubic-bezier(.16,1,.3,1)";
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const src=p=>/^(https?:|\/)/.test(p)?p:"../../"+p;
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const hostOf=u=>{try{return new URL(cleanUrl(u)).hostname.replace(/^www\./,"")}catch{return ""}};
function cleanUrl(u){if(!u)return "";try{const x=new URL(String(u).replace(/&#0?38;/g,"&"));return x.origin+(x.pathname==="/"?"":x.pathname)}catch{return ""}}
const initials=n=>{const w=String(n).replace(/[^\p{L}\s]/gu," ").split(/\s+/).filter(Boolean);return(w.length>1?w[0][0]+w[1][0]:(w[0]||"").slice(0,2)).toUpperCase()};
const MONTHS=["jan","feb","mrt","apr","mei","jun","jul","aug","sep","okt","nov","dec"];
const pd=s=>new Date(s+"T12:00:00");
const fmt=s=>{const d=pd(s);return{d:String(d.getDate()),m:MONTHS[d.getMonth()],y:String(d.getFullYear())}};
const longDate=s=>new Intl.DateTimeFormat("nl-BE",{day:"numeric",month:"long",year:"numeric"}).format(pd(s));
let D,DIMS={},PEOPLE=[],BY={},COMPOF={},PARTNERS=[],PLOGO={},LOGO_PARTNERS=[],EVBY={};
const dim=(p,def)=>DIMS[p]||def;
const PODCAST={"lies-van-hoof":{t:"Perfect skin by Lies — in gesprek",d:"Over huid, mindset en ondernemen met aandacht. Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:32*60}};
const PILLARS=[["01","Artistiek portret","Artistiek ondernemersportret. In de stijl die jezelf wenst, eventueel in je werkoutfit op met een object uit jouw vak. In onze photostudios over gans Vlaanderen of op jouw locatie."],["02","Online profiel","Permanent online en vindbaar per provincie, gemeente en sector."],["03","Social media","Een publicatie per jaar op onze social media."],["04","Netwerk & events","Netwerkevents waar je andere ondernemers ontmoet."]];
const STEPS=[["Vertel je verhaal","<a href=\"#/word-lid\">Beantwoord 5 korte vragen →</a>"],["Kennismaking","We bellen je en plannen de sessie."],["Fotosessie","Ondernemersportret: bij jou of in 1 van onze photostudios over gans Vlaanderen."],["Profiel online","Jouw profiel staat permanent online."]];
const loc=p=>[p.municipality,p.province].filter(Boolean).join(", ");
const href=p=>"#/ondernemer/"+p.slug;
const isPartner=p=>PARTNERS.includes(p);

/* ---------- onderdelen ---------- */
const portrait=(p,full,cls="",eager=false)=>`<img${cls?` class="${cls}"`:""} src="${src(full?p.photo.full:p.photo.thumb)}" alt="${esc(p.name)}${p.subtitle?", "+esc(p.subtitle):""}" width="${full?1000:480}" height="${full?1499:719}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const decor=(p,eager)=>`<img src="${src(p.photo.thumb)}" alt="" width="480" height="719" ${eager?"":'loading="lazy"'} decoding="async">`;
const plate=(p,big)=>{const logo=PLOGO[p.slug];return `<div class="plate">${logo?`<img src="${esc(src(logo))}" alt="Logo ${esc(p.subtitle)}" height="40" loading="lazy" decoding="async">`:`<span class="mono" aria-hidden="true">${esc(initials(p.subtitle||p.name))}</span><span class="pn">${esc(p.subtitle||p.name)}</span>`}</div>`};
function pullQuote(p){const t=(p.bio||[]).join(" ").replace(/\s+/g," "),s=(t.match(/[^.!?]+[.!?]+/g)||[]).map(x=>x.trim());
 const good=s.find(x=>x.length>=50&&x.length<=190&&!/^(Ik ben|Mijn naam|Hallo)/i.test(x));return good||s[0]||""}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,seed){const r=mulberry(seed),b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}

/* ---------- thema ---------- */
const THEME_COLOR={goud:"#0a0a0a",nacht:"#0a1220",platina:"#0c0d0f",smaragd:"#07130f"};
function setTheme(t,save){if(!THEME_COLOR[t])return;document.documentElement.dataset.theme=t;$("meta[name=theme-color]").content=THEME_COLOR[t];
 $$("#kpop button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.th===t)));if(save){try{localStorage.setItem("mz-theme",t)}catch{}}}
function initTheme(){const kb=$("#kbtn"),pop=$("#kpop"),close=(f)=>{pop.hidden=true;kb.setAttribute("aria-expanded","false");if(f)kb.focus()};
 setTheme(document.documentElement.dataset.theme,false);
 kb.addEventListener("click",()=>{const o=pop.hidden;pop.hidden=!o;kb.setAttribute("aria-expanded",String(o));if(o)$("button[aria-pressed=true]",pop).focus()});
 pop.addEventListener("click",e=>{const b=e.target.closest("button");if(b)setTheme(b.dataset.th,true)});
 pop.addEventListener("keydown",e=>{const bs=$$("button",pop),i=bs.indexOf(document.activeElement);if(e.key==="ArrowDown"||e.key==="ArrowRight"){e.preventDefault();bs[(i+1)%bs.length].focus()}if(e.key==="ArrowUp"||e.key==="ArrowLeft"){e.preventDefault();bs[(i-1+bs.length)%bs.length].focus()}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!pop.hidden)close(true);if($("#links").dataset.open!==undefined)menu(false)}});
 document.addEventListener("pointerdown",e=>{if(!pop.hidden&&!$("#kleur").contains(e.target))close(false)});
 $("#kleur").addEventListener("focusout",e=>{if(!pop.hidden&&!$("#kleur").contains(e.relatedTarget))close(false)})}

/* ---------- menu ---------- */
function menu(o){const l=$("#links");if(o)l.dataset.open="";else delete l.dataset.open;$("#burger").setAttribute("aria-expanded",String(!!o))}
$("#burger").addEventListener("click",()=>menu($("#links").dataset.open===undefined));
$("#links").addEventListener("click",e=>{if(e.target.closest("a"))menu(false)});

/* ---------- observer (één) ---------- */
let doorsVis=false,ctaVis=false;
const io=new IntersectionObserver(es=>{for(const e of es){const t=e.target;
 if(t.id==="doors"){doorsVis=e.isIntersecting;dockState();continue}
 if(t.classList.contains("t-cta")){ctaVis=e.isIntersecting;dockState()}
 if(t.hasAttribute("data-live"))t.classList.toggle("live",e.isIntersecting);
 if(e.isIntersecting&&t.classList.contains("rv")&&!t.classList.contains("in")){t.classList.add("in");if(!t.hasAttribute("data-live"))io.unobserve(t)}}},{rootMargin:"0px 0px -6% 0px",threshold:.08});
const observe=r=>$$(".rv,[data-live]",r).forEach(el=>io.observe(el));
function dockState(){$("#dock").classList.toggle("off",cur&&cur.name==="home"&&(doorsVis||ctaVis))}

/* ---------- home ---------- */
function buildClubs(){
 const lm=$("#hm"),pg=$("#hp"),feat=[...PEOPLE.filter(p=>p.featured),...PEOPLE].filter((p,i,a)=>!isPartner(p)&&a.indexOf(p)===i).slice(0,6);
 const members=q=>{lm.innerHTML=(q?PEOPLE.filter(p=>!isPartner(p)&&ovMatch(p,q)).slice(0,12):feat).map(card).join("")||"<p>Geen ondernemers gevonden.</p>"};
 const partners=q=>{pg.innerHTML=ovPartnerGrid(D.partners.map(x=>x.slug?BY[x.slug]:x).filter(x=>x&&ovMatch(x,q)),card)};
 members("");partners("");ovSearch(lm,"Zoek een member",members);ovSearch(pg,"Zoek een partner",partners)}
function buildHome(){
 const pool=shuffle(PEOPLE.filter(p=>!isPartner(p)),7),feat=PEOPLE.filter(p=>p.featured&&!isPartner(p));
 HOME.pool=[...feat,...pool.filter(p=>!feat.includes(p))].slice(0,30);
 $("#collage").innerHTML=HOME.pool.slice(0,6).map((p,i)=>`<div class="cell">${decor(p,i<6)}</div>`).join("");
 const col=(list)=>{const one=list.map(p=>`<div class="rp">${decor(p)}<div class="cap2"><b>${esc(p.name)}</b><small>${esc(p.subtitle)}</small></div></div>${plate(p)}`).join("");return one+one};
 const A=PARTNERS.filter((_,i)=>i%2===0),B=PARTNERS.filter((_,i)=>i%2===1);
 $("#ribbon").innerHTML=`<div class="rcol">${col(A)}</div><div class="rcol b">${col(B)}</div>`;
 const up=D.upcoming||[],n=up[0],rest=[...up.slice(1).map(e=>({...e,up:1})),...D.events.slice(0,3)].slice(0,3),f=n&&fmt(n.date);
 $("#evtile").innerHTML=`<div class="evnext">${n?`<p class="eyebrow">Volgend event</p><p class="big"><b>${f.d}</b><span>${f.m}<br>${f.y}</span></p><p class="tt">${esc(n.title)}</p><p class="pl">${esc(n.place)}</p>`:""}</div>
  <div class="evlist"><h2><a class="stretch" href="#/agenda">Events &amp; <em>agenda</em></a></h2>${rest.map(e=>{const g=fmt(e.date);return `<div class="evr"><time datetime="${e.date}"><b>${g.d}</b>${g.m}</time><div class="t">${esc(e.title.replace(/^Ondernemers Vlaanderen komt naar /,""))}<small>${esc(e.place.split(",").slice(-1)[0].trim().replace(/^\d{4}\s*/,""))}</small></div></div>`}).join("")}</div>`;
 $("#crows").innerHTML=PILLARS.map(p=>`<li><span>${p[0]}</span>${p[1]}</li>`).join("");
 $$(".tile",$("#mosaic")).forEach((t,i)=>{t.style.setProperty("--d",i*90+"ms");const s=document.createElement("i");s.className="spot";s.setAttribute("aria-hidden","true");t.prepend(s)});
 setCta("member");
}
const HOME={pool:[],shown:new Set(),last:-1};
function rotateCollage(){
 const tile=$(".t-members");if(!tile.classList.contains("live")||document.hidden||reduced()||cur.name!=="home")return;
 const cells=$$("#collage .cell");let i;do{i=Math.floor(Math.random()*cells.length)}while(i===HOME.last&&cells.length>1);HOME.last=i;
 const used=new Set($$("#collage img").map(m=>m.getAttribute("src"))),cand=HOME.pool.filter(p=>!used.has(src(p.photo.thumb)));if(!cand.length)return;
 const p=cand[Math.floor(Math.random()*cand.length)],cell=cells[i],old=$("img",cell),im=new Image();im.width=480;im.height=719;im.decoding="async";im.alt="";im.src=src(p.photo.thumb);im.style.opacity=0;
 const go=()=>{cell.append(im);const a=im.animate([{opacity:0,transform:"scale(1.12)"},{opacity:1,transform:"none"}],{duration:1100,easing:EXPO,fill:"forwards"});a.finished.then(()=>{old&&old.remove();im.style.opacity=1;a.cancel()},()=>{})};
 im.decode?im.decode().then(go,go):(im.onload=go)}
const CTA={member:["Een artistiek portret, online ondernemersprofiel en netwerk. €350 per jaar, excl. btw.","#/word-lid",1],partner:["Jouw bedrijf én het gezicht erachter, samen in de kijker met een eigen profiel in de Business Club.","#/word-partner",1],contact:["Een vraag over het concept, de prijzen of de events? Stuur ons een bericht, we antwoorden persoonlijk.","#/contact",0]};
function setCta(k){const c=CTA[k];$$("#ctaseg button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===k)));$("#ctablurb").textContent=c[0];$("#ctago").href=c[1];$("#ctafree").style.visibility=c[2]?"visible":"hidden"}
$("#ctaseg").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setCta(b.dataset.t)});
document.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;const t=e.target.closest?.(".tile");if(!t)return;const s=t.firstElementChild;if(!s||!s.classList.contains("spot"))return;const r=t.getBoundingClientRect();s.style.transform=`translate(${(e.clientX-r.left).toFixed(0)}px,${(e.clientY-r.top).toFixed(0)}px)`},{passive:true});

/* ---------- pagina-schil ---------- */
const NAVOF={ondernemers:"ondernemers",ondernemer:"ondernemers",partners:"partners",agenda:"agenda",event:"agenda",concept:"concept",founder:"founder",contact:"contact","word-lid":"contact","word-partner":"contact"};
const phead=(n,eyebrow,title,lead,cls="")=>`<header class="phead ${cls}" data-n="${n}"><p class="eyebrow">${eyebrow}</p><h1 tabindex="-1">${title}</h1>${lead?`<p class="lead">${lead}</p>`:""}</header>`;
const ctaBox=(kind)=>kind==="partner"?`<div class="rbox gold"><p>Zichtbaar als partner?</p><a class="btn gold sm" href="#/word-partner">Word partner <i class="ar" aria-hidden="true">→</i></a></div>`:`<div class="rbox gold"><p>Ook jouw gezicht erbij?</p><a class="btn gold sm" href="#/word-lid">Word member <i class="ar" aria-hidden="true">→</i></a></div>`;
const alsoLinks=(cur)=>{const L=[["#/ondernemers","Members","ondernemers"],["#/partners","Business Club","partners"],["#/agenda","Events & agenda","agenda"],["#/concept","Concept","concept"],["#/founder","Founder","founder"]].filter(l=>l[2]!==cur);return `<div class="rbox"><h3>Ontdek ook</h3>${L.map(l=>`<a class="rl" href="${l[0]}">${esc(l[1])}<span aria-hidden="true">→</span></a>`).join("")}</div>`};
const shell=(head,rail,main)=>`<div class="sheet">${head}<div class="pgrid"><aside class="rail">${rail}</aside><div class="main pbody">${main}</div></div></div>`;

/* ---------- members: directory ---------- */
const DIR={q:"",prov:"",mun:"",sec:"",n:24};
const dirFiltered=()=>{const q=norm(DIR.q);return PEOPLE.filter(p=>(!DIR.prov||p.provinceSlug===DIR.prov)&&(!DIR.mun||p.municipalitySlug===DIR.mun)&&(!DIR.sec||p.sectorSlug===DIR.sec)&&(!q||norm(p.name+" "+p.subtitle+" "+p.municipality+" "+p.sector).includes(q)))};
const munOpts=()=>{const ps=DIR.prov?D.provinces.filter(x=>x.slug===DIR.prov):D.provinces;const m=ps.flatMap(x=>x.municipalities);return m.sort((a,b)=>a.label.localeCompare(b.label,"nl"))};
const opts=(list,sel,all)=>`<option value="">${all}</option>`+list.map(x=>`<option value="${esc(x.slug)}"${x.slug===sel?" selected":""}>${esc(x.label)}</option>`).join("");
function card(p,i){return `<a class="pc" href="${href(p)}" data-slug="${p.slug}" style="--i:${i%12}"><div class="ph">${portrait(p)}${isPartner(p)?'<span class="pb">Partner</span>':""}</div><h3>${esc(p.name)}</h3><p>${esc(p.subtitle)}</p>${loc(p)?`<p class="loc">${esc(loc(p))}</p>`:""}</a>`}
function paintDir(){const list=dirFiltered(),g=$("#dg");if(!g)return;
 g.innerHTML=list.slice(0,DIR.n).map(card).join("");
 $("#dempty").hidden=list.length>0;$("#dmore").hidden=list.length<=DIR.n;
 $("#dclear").classList.toggle("on",!!(DIR.q||DIR.prov||DIR.mun||DIR.sec));
 $("#dmun").innerHTML=opts(munOpts(),DIR.mun,"Alle gemeenten")}
function pageMembers(){
 const main=`<form class="filters" id="dfil" role="search" aria-label="Filter ondernemers" onsubmit="return false">
  <label class="f">Zoek<input id="dq" type="search" placeholder="Naam, bedrijf of plaats" value="${esc(DIR.q)}" autocomplete="off"></label>
  <label class="f">Provincie<select id="dprov">${opts(D.provinces,DIR.prov,"Alle provincies")}</select></label>
  <label class="f">Gemeente<select id="dmun"></select></label>
  <label class="f">Sector<select id="dsec">${opts(D.sectors,DIR.sec,"Alle sectoren")}</select></label>
  <button class="clear" id="dclear" type="button">Filters wissen</button></form>
  <div class="dgrid" id="dg"></div>
  <div class="empty" id="dempty" hidden role="status"><b>Geen resultaten</b>Pas je zoekopdracht of filters aan.</div>
  <div class="more" id="dmore"><button class="btn" id="dmorebtn" type="button">Toon meer ondernemers</button></div>`;
 return {title:"Members",html:shell(phead("01","Members","Alle <em>ondernemers</em>","Portretten van ondernemers uit heel Vlaanderen. Zoek op naam, plaats of sector."),alsoLinks("ondernemers")+ctaBox("member"),main),after(){paintDir();
  const fil=$("#dfil");
  let tm;$("#dq").addEventListener("input",e=>{clearTimeout(tm);tm=setTimeout(()=>{DIR.q=e.target.value;DIR.n=24;paintDir()},140)});
  $("#dprov").addEventListener("change",e=>{DIR.prov=e.target.value;DIR.mun="";DIR.n=24;paintDir()});
  $("#dmun").addEventListener("change",e=>{DIR.mun=e.target.value;DIR.n=24;paintDir()});
  $("#dsec").addEventListener("change",e=>{DIR.sec=e.target.value;DIR.n=24;paintDir()});
  $("#dclear").addEventListener("click",()=>{Object.assign(DIR,{q:"",prov:"",mun:"",sec:"",n:24});$("#dq").value="";$("#dprov").value="";$("#dsec").value="";paintDir()});
  $("#dmorebtn").addEventListener("click",()=>{const from=DIR.n;DIR.n+=24;const list=dirFiltered();$("#dg").insertAdjacentHTML("beforeend",list.slice(from,DIR.n).map((p,i)=>card(p,i)).join(""));$("#dmore").hidden=list.length<=DIR.n;$("#dg").children[from]?.querySelector("a,img")});
 }}}

/* ---------- partners ---------- */
function partnerRow(p,i){const web=cleanUrl(p.website),q=pullQuote(p);
 return `<article class="prow rv" data-slug="${p.slug}" style="--d:${(i%3)*60}ms"><a class="ph" href="${href(p)}" aria-label="Profiel van ${esc(p.name)}">${portrait(p)}</a><div><span class="badge">Partner · Business Club</span><h2><a href="${href(p)}">${esc(p.subtitle)}</a></h2><p class="who">${esc(p.name)}</p>${q?`<blockquote>${esc(q)}</blockquote>`:""}<div class="pills"><span class="pill g">${esc(p.sector)}</span>${p.municipality?`<span class="pill">${esc(p.municipality)}</span>`:""}</div><div class="actions"><a class="btn gold sm" href="${href(p)}">Bekijk het profiel <i class="ar" aria-hidden="true">→</i></a>${web?`<a class="btn sm" href="${esc(web)}" target="_blank" rel="noopener">${esc(hostOf(p.website))} ↗</a>`:""}</div></div></article>`}
function pagePartners(){
 const perks=[["01","Logo én gezicht","Je bedrijfslogo samen met het portret van de ondernemer erachter."],["02","Online ondernemersprofiel","Een eigen profielpagina met bedrijf, reportage en podcast."],["03","Meer zichtbaarheid vanaf 2027","Een vaste plek op het platform en op de events van de Business Club."]];
 const main=`<section class="sec"><div class="perks">${perks.map((x,i)=>`<div class="perk rv" style="--d:${i*70}ms"><span class="n">${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p></div>`).join("")}</div></section>
  <section class="sec"><h2 class="h2x">Onze <em>partners</em></h2>${PARTNERS.map(partnerRow).join("")}</section>
  ${LOGO_PARTNERS.length?`<section class="sec"><h2 class="h2x">Ook in de <em>Business Club</em></h2><div>${ovPartnerGrid(D.partners.filter(x=>x.logo))}</div></section>`:""}
  <section class="sec"><div class="forwho rv"><div><p class="eyebrow">Business Club</p><h2>Meer zichtbaarheid <em>vanaf 2027</em></h2></div><div><p>Partners tonen hun bedrijfslogo én het gezicht erachter, met een eigen online ondernemersprofiel.</p><div class="actions"><a class="btn gold" href="#/word-partner">Word partner <i class="ar" aria-hidden="true">→</i></a><a class="btn" href="#/concept">Het concept</a></div></div></div></section>`;
 return {title:"Business Club",html:shell(phead("02","Partners · Business Club","De <em>Business Club</em>","Partners tonen hun bedrijf én de ondernemer erachter, met een eigen plek op het platform en op de events."),alsoLinks("partners")+ctaBox("partner"),main)}}

/* ---------- profiel (hoofdproduct) ---------- */
const UPSELL={bedrijf:["Bedrijf","Voeg je bedrijf toe aan je profiel","Logo, verhaal en website van je onderneming, naast je portret. Zo ziet een bezoeker meteen wie en wat erachter zit.","€500"],reportage:["Reportage","Een reportage over jouw bedrijf","Een bedrijfsreportage met sfeerbeelden van je zaak en je team, als galerij op je profiel.","€500"],podcast:["Podcast","Laat je stem horen","Een podcast-opname met jou als gast, rechtstreeks beluisterbaar op je profiel.","€500"]};
const upsell=k=>{const u=UPSELL[k];return `<div class="upsell"><span class="tag">${u[0]} · nog niet toegevoegd</span><h3>${u[1]}</h3><p>${u[2]}</p><p class="price">${u[3]} <small>eenmalig voor leden, excl. btw</small></p><a class="btn gold sm" href="#/contact">Vraag het aan <i class="ar" aria-hidden="true">→</i></a></div>`};
const galHtml=(items)=>`<div class="gal">${items.map((g,i)=>{const [w,h]=dim(g.src,[1100,733]);return `<button type="button" data-gi="${i}" aria-label="Open foto ${i+1} van ${items.length}"><img src="${src(g.src)}" alt="${esc(g.alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"></button>`}).join("")}</div>`;
let galList=[];
function profilePanels(p,C,POD,isP){const web=cleanUrl(p.website),cweb=C&&cleanUrl(C.website),gal=((C?C.gallery:p.gallery)||[]).map((s,k)=>({src:s,alt:`${(C||p).name} — foto ${k+1}`}));galList=gal;
 const q=isP?pullQuote(p):"";
 const prof=`<div class="bio">${q?`<blockquote class="pq">${esc(q)}</blockquote>`:""}${p.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div><div class="actions">${web?`<a class="btn gold" href="${esc(web)}" target="_blank" rel="noopener">Bezoek de website ↗</a>`:""}<a class="btn" href="#/${isP?"word-partner":"word-lid"}">Word ${isP?"partner":"member"} <i class="ar" aria-hidden="true">→</i></a></div>`;
 let bed;
 if(C)bed=`<div class="cohead"><div><p class="eyebrow">Onderneming</p><h2>${esc(C.name)}</h2><p class="sub">${esc(C.subtitle)}</p></div>${cweb?`<a class="btn sm" href="${esc(cweb)}" target="_blank" rel="noopener">${esc(hostOf(C.website))} ↗</a>`:""}</div><div class="cogrid"><div class="cophoto"><img src="${src(C.photo.full)}" alt="${esc(C.name)}" width="1024" height="683" decoding="async"></div><div><div class="bio">${C.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div><div class="pills"><span class="pill g">${esc(C.sector)}</span>${C.municipality?`<span class="pill">${esc(C.municipality)}</span>`:""}</div></div></div>`;
 else if(isP)bed=`<div class="cohead"><div><p class="eyebrow">Business Club</p><h2>${esc(p.subtitle)}</h2><p class="sub">Partner van Ondernemers Vlaanderen</p></div>${web?`<a class="btn sm" href="${esc(web)}" target="_blank" rel="noopener">${esc(hostOf(p.website))} ↗</a>`:""}</div><div class="cogrid"><div class="cobrand">${PLOGO[p.slug]?`<img src="${esc(src(PLOGO[p.slug]))}" alt="Logo ${esc(p.subtitle)}" height="90">`:`<span class="mono" aria-hidden="true">${esc(initials(p.subtitle))}</span><span class="pn">${esc(p.subtitle)}</span>`}</div><div class="bio"><p>${esc(p.name)} is partner van de Business Club: het bedrijf én het gezicht erachter staan samen op het platform.</p>${PLOGO[p.slug]?"":'<p>Het bedrijfslogo wordt hier getoond zodra het is aangeleverd.</p>'}</div></div>`;
 else bed=upsell("bedrijf");
 const rep=gal.length?`<div class="cohead"><div><p class="eyebrow">Reportage</p><h2>${esc((C||p).name)}</h2><p class="sub">${gal.length} foto's, tik om te vergroten</p></div></div>${galHtml(gal)}`:upsell("reportage");
 const pod=POD?`<div class="cohead"><div><p class="eyebrow">Podcast</p><h2>${esc(POD.t)}</h2></div></div><div class="pod" id="pod"><button class="playb" id="playb" type="button" aria-label="Afspelen (voorbeeld)"><svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg><svg class="pa" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button><div><span class="tag">Voorbeeld</span><p class="d">${esc(POD.d)}</p><div class="wave" aria-hidden="true"><div class="bars">${bars()}</div><div class="bars fill" id="wfill">${bars()}</div></div><div class="time"><span id="tnow">0:00</span><span>${Math.floor(POD.len/60)}:${String(POD.len%60).padStart(2,"0")}</span></div></div></div><p class="note">Voorbeeldweergave van de podcastmodule: er wordt geen echte audio afgespeeld.</p>`:upsell("podcast");
 return {profiel:prof,bedrijf:bed,reportage:rep,podcast:pod,has:{profiel:1,bedrijf:!!C||isP,reportage:!!gal.length,podcast:!!POD}}}
const bars=()=>Array.from({length:56},(_,n)=>`<i style="--h:${18+Math.abs(Math.sin(n*1.7)*Math.cos(n*.45))*74|0}%"></i>`).join("");
const TABS=[["profiel","Profiel"],["bedrijf","Bedrijf"],["reportage","Reportage"],["podcast","Podcast"]];
function pageProfile(slug,tab){
 const p=BY[slug];if(!p)return null;const isP=isPartner(p),C=COMPOF[slug],POD=PODCAST[slug],P=profilePanels(p,C,POD,isP);
 const list=isP?PARTNERS:dirFiltered().some(x=>x.slug===slug)?dirFiltered():PEOPLE,i=list.indexOf(p),a=list[i-1],b=list[i+1];
 tab=TABS.some(t=>t[0]===tab)?tab:"profiel";
 const web=cleanUrl(p.website);
 const gl=galList,peekD={bedrijf:["Bedrijf",C?C.name:p.subtitle,C?C.photo.thumb:null],reportage:["Reportage",gl.length+" foto's",gl[0]?gl[0].src:null],podcast:["Podcast",POD?POD.t.split(" — ")[0]:"",null]};
 const peek=["bedrijf","reportage","podcast"].filter(k=>P.has[k]).map(k=>{const d=peekD[k];return `<button type="button" class="peekc" data-goto="${k}">${d[2]?`<span class="pimgs"><img src="${src(d[2])}" alt="" width="480" height="320" loading="lazy" decoding="async"></span>`:`<span class="pimgs ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M8 5v14l11-7z"/></svg></span>`}<span class="pt"><small>${d[0]}</small>${esc(d[1])}</span></button>`}).join("");
 const rail=`<a class="back bk-d" href="#/${isP?"partners":"ondernemers"}" data-back>← Terug naar het overzicht</a><div class="rbox"><h3>Gegevens</h3><dl><div><dt>Sector</dt><dd>${esc(p.sector)}</dd></div>${loc(p)?`<div><dt>Locatie</dt><dd>${esc(loc(p))}</dd></div>`:""}${web?`<div><dt>Website</dt><dd><a href="${esc(web)}" target="_blank" rel="noopener">${esc(hostOf(p.website))} ↗</a></dd></div>`:""}</dl></div>${ctaBox(isP?"partner":"member")}`;
 const card=`<article class="pcard" data-pk="${slug}"><div class="phd"><div class="pimg">${portrait(p,true,"",true)}</div><div class="pid">${peek?`<div class="peek" aria-label="Wat staat er op dit profiel">${peek}</div>`:""}<div class="pnm">${isP?'<span class="badge">Partner · Business Club</span>':""}<p class="sect">${esc(p.sector)}</p><h1 tabindex="-1">${esc(p.name)}</h1><p class="sub">${esc(p.subtitle)}</p></div></div></div>
  <div class="tabs" role="tablist" aria-label="Profiel van ${esc(p.name)}">${TABS.map(t=>`<button class="tab" role="tab" id="tab-${t[0]}" data-k="${t[0]}" aria-controls="pn-${t[0]}" aria-selected="${t[0]===tab}" tabindex="${t[0]===tab?0:-1}"${P.has[t[0]]?" data-has":""}>${t[1]}<i class="dot" title="${P.has[t[0]]?"":"nog niet toegevoegd"}"></i></button>`).join("")}<i class="tind" id="tind" aria-hidden="true"></i></div>
  ${TABS.map(t=>`<section class="panel" role="tabpanel" id="pn-${t[0]}" aria-labelledby="tab-${t[0]}" ${t[0]===tab?"":"hidden"} tabindex="0">${P[t[0]]}</section>`).join("")}</article>
  <nav class="pn2" aria-label="Vorige en volgende">${a?`<a class="pv" href="${href(a)}"><small>← Vorige</small><span>${esc(a.name)}</span></a>`:""}${b?`<a class="nx" href="${href(b)}"><small>Volgende →</small><span>${esc(b.name)}</span></a>`:""}</nav>`;
 return {title:p.name,html:`<div class="sheet"><div class="pgrid"><aside class="rail">${rail}</aside><div class="main"><a class="back bk-m" href="#/${isP?"partners":"ondernemers"}" data-back>← Terug naar het overzicht</a>${card}</div></div></div>`,tab,after(){initTabs(tab,POD)}}}
let tabCur="profiel";
function placeInd(){const t=$(".tab[aria-selected=true]"),ind=$("#tind");if(!t||!ind)return;ind.style.transform=`translateX(${t.offsetLeft}px) scaleX(${(t.offsetWidth/100).toFixed(3)})`}
function initTabs(tab,POD){tabCur=tab;const tl=$(".tabs");const ti=$("#tind");ti.style.transition="none";placeInd();setTimeout(()=>{ti.style.transition=""},80);
 document.fonts?.ready.then(placeInd);
 const sel=(k,focus)=>{if(k===tabCur)return;const keys=TABS.map(t=>t[0]),dir=keys.indexOf(k)>keys.indexOf(tabCur)?1:-1,old=$("#pn-"+tabCur),nu=$("#pn-"+k);
  $$(".tab").forEach(b=>{const on=b.dataset.k===k;b.setAttribute("aria-selected",String(on));b.tabIndex=on?0:-1});tabCur=k;placeInd();
  if(focus)$("#tab-"+k).focus();
  const sl=location.hash.split("/");history.replaceState(history.state,"","#/ondernemer/"+sl[2]+(k==="profiel"?"":"/"+k));
  if(reduced()){old.hidden=true;nu.hidden=false;return}
  old.animate([{opacity:1},{opacity:0,transform:`translateX(${-dir*16}px)`}],{duration:140,easing:"ease-out",fill:"forwards"}).finished.then(()=>{old.hidden=true;old.getAnimations().forEach(a=>a.cancel());nu.hidden=false;nu.animate([{opacity:0,transform:`translateX(${dir*30}px)`,clipPath:"inset(0 0 14% 0)"},{opacity:1,transform:"none",clipPath:"inset(0 0 0 0)"}],{duration:700,easing:EXPO})},()=>{})};
 tl.addEventListener("click",e=>{const b=e.target.closest(".tab");if(b)sel(b.dataset.k,false)});
 $(".peek")?.addEventListener("click",e=>{const b=e.target.closest("[data-goto]");if(!b)return;sel(b.dataset.goto,false);tl.scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"})});
 tl.addEventListener("keydown",e=>{const ks=TABS.map(t=>t[0]);let i=ks.indexOf(tabCur);if(e.key==="ArrowRight")i=(i+1)%ks.length;else if(e.key==="ArrowLeft")i=(i-1+ks.length)%ks.length;else if(e.key==="Home")i=0;else if(e.key==="End")i=ks.length-1;else return;e.preventDefault();sel(ks[i],true)});
 if(POD)initPod(POD)}
let podTimer=0;
function initPod(POD){const pod=$("#pod"),fill=$("#wfill"),btn=$("#playb"),now=$("#tnow");let anim=null;const SPEED=POD.len/30; /* demo: volledige "aflevering" in 30 s */
 const show=t=>{const s=Math.floor(t*SPEED);now.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
 btn.addEventListener("click",()=>{if(!anim){anim=fill.animate([{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:30000,easing:"linear",fill:"forwards"});anim.onfinish=()=>{pod.classList.remove("playing");clearInterval(podTimer);anim=null;fill.style.clipPath="inset(0 100% 0 0)";show(0)};}
  else if(anim.playState==="running"){anim.pause();pod.classList.remove("playing");clearInterval(podTimer);btn.setAttribute("aria-label","Afspelen (voorbeeld)");return}
  anim.play();pod.classList.add("playing");btn.setAttribute("aria-label","Pauzeren");clearInterval(podTimer);podTimer=setInterval(()=>{if(!document.body.contains(pod)){clearInterval(podTimer);return}show(anim.currentTime/1000)},250)})}

/* ---------- agenda ---------- */
function evCard(e,i){return `<a class="evc rv" href="#/event/${e.slug}" data-slug="${e.slug}" style="--d:${(i%3)*60}ms"><div class="ph"><img src="${src(e.cover)}" alt="" width="${dim(e.cover,[900,600])[0]}" height="${dim(e.cover,[900,600])[1]}" loading="lazy" decoding="async"></div><time datetime="${e.date}">${longDate(e.date)}</time><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p></a>`}
function pageAgenda(){
 const up=(D.upcoming||[]).map(e=>{const f=fmt(e.date);return `<div class="evrow rv"><div class="d"><b>${f.d}</b><span>${f.m} ${f.y}</span></div><div><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p></div><a class="btn sm" href="#/word-lid">Erbij zijn <i class="ar" aria-hidden="true">→</i></a></div>`}).join("");
 const main=`<section class="sec" id="komend"><h2 class="h2x">Komende <em>events</em></h2>${up||'<p class="lead2">Binnenkort volgen nieuwe events.</p>'}</section><section class="sec" id="afgelopen"><h2 class="h2x">Afgelopen <em>events</em></h2><div class="evgrid">${D.events.map(evCard).join("")}</div></section>`;
 const rail=`<div class="rbox"><h3>Op deze pagina</h3><a class="rl" href="#komend" data-sc>Komende events <span aria-hidden="true">↓</span></a><a class="rl" href="#afgelopen" data-sc>Afgelopen events <span aria-hidden="true">↓</span></a></div>`+alsoLinks("agenda")+ctaBox("member");
 return {title:"Agenda",html:shell(phead("03","Events &amp; agenda","De <em>agenda</em>","Netwerkevents van Ondernemers Vlaanderen: wat komt en wat geweest is, met foto's en aftermovies."),rail,main)}}
function pageEvent(slug){const e=EVBY[slug];if(!e)return null;const i=D.events.indexOf(e),a=D.events[i-1],b=D.events[i+1],[cw,ch]=dim(e.cover,[900,600]);galList=(e.gallery||[]).map((s,k)=>({src:s,alt:`${e.title} — foto ${k+1}`}));
 const main=`<div class="meta-l"><time datetime="${e.date}">${longDate(e.date)}</time><span>${esc(e.place)}</span></div><div class="evhero"><img src="${src(e.cover)}" alt="" width="${cw}" height="${ch}" fetchpriority="high" decoding="async"></div>
 ${e.video?`<div class="vidbox sec"><h2 class="h2x">Bekijk de <em>aftermovie</em></h2><video controls preload="none" playsinline poster="${src(e.cover)}" src="${esc(e.video)}"></video></div>`:""}
 ${galList.length?`<section class="sec"><h2 class="h2x">Foto's</h2>${galHtml(galList)}</section>`:""}
 <nav class="pn2" aria-label="Vorige en volgende event">${b?`<a class="pv" href="#/event/${b.slug}"><small>← Ouder</small><span>${esc(b.title)}</span></a>`:""}${a?`<a class="nx" href="#/event/${a.slug}"><small>Recenter →</small><span>${esc(a.title)}</span></a>`:""}</nav>`;
 return {title:e.title,html:shell(phead("03","Event",esc(e.title),""),`<a class="back" href="#/agenda" data-back>← Terug naar de agenda</a>`+ctaBox("member"),main)}}

/* ---------- concept / founder / privacy ---------- */
function pageConcept(){
 const main=`<section class="sec">${PILLARS.map((p,i)=>`<div class="crow rv" style="--d:${i*60}ms"><span class="n">${p[0]}</span><h3>${p[1]}</h3><p>${p[2]}</p></div>`).join("")}</section>
 <section class="sec"><h2 class="h2x">Wat kost <em>het</em>?</h2><div class="prices"><article class="price g rv"><p class="k">Lid</p><p class="amt">€350<small>/jaar excl. btw</small></p><ul><li>Artistiek portret</li><li>Online profiel</li><li>Publicatie op social media</li><li>Uitnodigingen voor events</li></ul></article><article class="price rv" style="--d:140ms"><p class="k">Extra opties (geen verplichting)</p><ul class="ex"><li><span>Bedrijfsreportage</span><b>€500 <small>eenmalig</small></b></li><li><span>Podcast</span><b>€500 <small>eenmalig</small></b></li></ul></article></div><p class="fine">Je betaalt niets bij het aanvragen. Jaarlijks verlengbaar; opzeggen kan door 1 maand vooraf te verwittigen.</p></section>
 <section class="sec"><div class="forwho rv"><div><p class="eyebrow">Voor wie</p><h2>Voor iedereen die <em>ondernemend</em> in het leven staat</h2></div><p>Handelaars, kmo's, vrije beroepen en zelfstandigen: iedereen met een btw-nummer of een eigen onderneming kan lid worden.</p></div></section>
 <section class="sec"><h2 class="h2x">Zo werkt <em>het</em></h2><ol class="steps">${STEPS.map((s,i)=>`<li class="rv" style="--d:${i*70}ms"><span class="n">${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join("")}</ol></section>
 <section class="sec"><h2 class="h2x">Veelgestelde <em>vragen</em></h2>${D.faq.map(f=>`<details class="q"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</section>
 <section class="sec"><div class="actions"><a class="btn gold" href="#/word-lid">Word member <i class="ar" aria-hidden="true">→</i></a><a class="btn" href="#/word-partner">Word partner <i class="ar" aria-hidden="true">→</i></a></div></section>`;
 return {title:"Concept",html:shell(phead("04","Concept","Jouw zichtbaarheid in enkele <em>stappen</em>","Ondernemers Vlaanderen brengt members, partners, podcasts en events samen."),alsoLinks("concept")+ctaBox("member"),main)}}
function pageFounder(){
 const main=`<div class="fgrid2"><div class="ph rv"><img src="../../shared/people/gunter-broodcoorens.webp" alt="Portret van Gunter Broodcoorens, oprichter van Ondernemers Vlaanderen" width="720" height="1080" decoding="async"></div><div><p class="eyebrow">Oprichter</p><h2 class="h2x" style="margin-top:12px">Fotograaf en merkstrateeg</h2><div class="lead2">${window.FOUNDER_BIO}</div><blockquote>“${window.FOUNDER_QUOTE}”</blockquote><div class="actions"><a class="btn gold" href="#/contact">Contact <i class="ar" aria-hidden="true">→</i></a><a class="btn" href="#/concept">Het concept</a></div></div></div>`;
 return {title:"Founder",html:shell(phead("05","Founder","Gunter <em>Broodcoorens</em>",""),alsoLinks("founder")+ctaBox("member"),main)}}
const pagePrivacy=()=>({title:"Privacybeleid",html:shell(phead("§","Juridisch","Privacy<em>beleid</em>","Tekst te bevestigen door klant."),alsoLinks("")+ctaBox("member"),`<p class="lead2">De volledige privacy- en cookietekst wordt door de klant aangeleverd (tekst te bevestigen door klant). Gegevens uit de formulieren worden enkel gebruikt om je aanvraag of vraag op te volgen.</p>`)});

/* ---------- formulieren ---------- */
const FORMS={member:{ep:"apply",m:"member",h:"#/word-lid",t:"Word member"},partner:{ep:"apply",m:"partner",h:"#/word-partner",t:"Word partner"},contact:{ep:"contact",m:"",h:"#/contact",t:"Contact"}};
function pageForm(kind){
 const main=`<div class="fpanel"><div class="pillseg" role="group" aria-label="Formulier" id="fseg">${Object.entries(FORMS).map(([k,f])=>`<button type="button" data-t="${k}" aria-pressed="${k===kind}">${f.t}</button>`).join("")}</div><p class="free" id="ffree">Je betaalt niets bij het aanvragen.</p>
 <form class="frm" id="cf" novalidate><div class="fields" style="display:grid;gap:14px">
  <div class="row2"><label class="f">Voornaam<input name="firstName" autocomplete="given-name" required></label><label class="f">Naam<input name="lastName" autocomplete="family-name" required></label></div>
  <div class="row2"><label class="f">Bedrijf<input name="company" autocomplete="organization"></label><label class="f ap">Btw-nummer<input name="vat" placeholder="BE0123456789"></label></div>
  <div class="row2"><label class="f">E-mailadres<input name="email" type="email" autocomplete="email" inputmode="email" required></label><label class="f">GSM/Telefoon<input name="phone" type="tel" autocomplete="tel" inputmode="tel"></label></div>
  <label class="f ap">Website of LinkedIn<input name="website" inputmode="url"></label>
  <label class="f co">Reden<select name="topic"><option value="question">Vraag</option><option value="join">Lid worden</option><option value="message">Bericht</option></select></label>
  <label class="f co">Bericht<textarea name="message"></textarea></label>
  <div class="qs ap"><label class="f">1. Wie ben je?<textarea name="a1"></textarea></label><label class="f">2. Wat doet jouw bedrijf?<textarea name="a2"></textarea></label><label class="f">3. Wat heeft je ertoe gebracht om te ondernemen?<textarea name="a3"></textarea></label><label class="f">4. Waarin onderscheidt jouw bedrijf zich?<textarea name="a4"></textarea></label><label class="f wide">5. Waar wil je met je bedrijf naartoe?<textarea name="a5"></textarea></label></div>
  <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <label class="chk"><input type="checkbox" name="consent" required><span>Ik ga akkoord met het <a href="#/privacy">privacybeleid</a>.</span></label>
  <div><button class="btn gold" type="submit" id="cfbtn"><span>Verstuur mijn aanvraag</span> <i class="ar" aria-hidden="true">→</i></button></div><p class="msg" role="status"></p></div>
  <div class="done" role="status"><h3>Bedankt!</h3><p id="donetx">We nemen snel contact met je op.</p><a class="btn sm" href="#/">Terug naar het mozaïek</a></div></form></div>`;
 const rail=`<div class="rbox"><h3>Persoonlijk antwoord</h3><dl><div><dt>Adres</dt><dd>Vosken 1, 9620 Zottegem</dd></div><div><dt>Studio</dt><dd>The Spot, Zottegem</dd></div></dl></div>`+alsoLinks("contact");
 return {title:FORMS[kind].t,html:shell(phead("&amp;","Aanvraag",'Laat je <em>zien</em>.',"Vraag je lidmaatschap aan of stel ons een vraag. We antwoorden persoonlijk.","fhead"),rail,main),after(){setFormTab(kind)}}}
function setFormTab(k){const f=FORMS[k],form=$("#cf");if(!form)return;form.classList.remove("sent");const ap=k!=="contact";
 $$("#fseg button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===k)));$$(".ap",form).forEach(x=>x.hidden=!ap);$$(".co",form).forEach(x=>x.hidden=ap);
 $("#cfbtn span").textContent=ap?"Verstuur mijn aanvraag":"Verstuur bericht";form.dataset.ep=f.ep;form.dataset.m=f.m||"member";$("#ffree").style.visibility=ap?"visible":"hidden";
 document.title=f.t+" — Ondernemers Vlaanderen";const cs=$(".dock a[aria-current]");$$(".dock a").forEach(a=>{if(a.dataset.d===k)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 if(cur)cur.tab=k}
document.addEventListener("click",e=>{const b=e.target.closest("#fseg button");if(!b)return;const k=b.dataset.t;history.replaceState(history.state,"",FORMS[k].h);cur={name:k==="member"?"word-lid":k==="partner"?"word-partner":"contact",tab:k};setFormTab(k);setNav()});
const API=/^https?:/.test(location.protocol)&&!/[?&]noapi=1/.test(location.search);
document.addEventListener("submit",async e=>{const f=e.target;if(!f.matches("form.frm,form.nl"))return;e.preventDefault();
 const msg=$(".msg",f),fd=Object.fromEntries(new FormData(f));msg.className="msg";if(fd.website_hp)return;
 if(!/^\S+@\S+\.\S+$/.test((fd.email||"").trim())||!f.consent.checked||(f.firstName&&!f.firstName.value.trim())){msg.classList.add("err");msg.textContent="Vul de verplichte velden (naam, geldig e-mailadres) in en geef je toestemming.";return}
 const ep=f.dataset.ep;let body={email:fd.email,consent:true};
 if(ep==="contact")body={...body,firstName:fd.firstName,lastName:fd.lastName,phone:fd.phone,company:fd.company,topic:fd.topic,message:fd.message};
 if(ep==="apply")body={...body,firstName:fd.firstName,lastName:fd.lastName,company:fd.company,vat:fd.vat,phone:fd.phone,website:fd.website,membership:f.dataset.m||"member",answers:[1,2,3,4,5].map(i=>fd["a"+i]||"")};
 const ok=(demo)=>{if(f.classList.contains("frm")){if(demo)$("#donetx").textContent="Demo-modus: de backend is hier niet bereikbaar, er is niets verzonden.";f.classList.add("sent")}else{msg.textContent=demo?"Demo-modus: er is niets verzonden.":"Bedankt! Je bent ingeschreven."}};
 if(!API){ok(true);return}
 msg.textContent="Bezig…";
 try{const r=await fetch("/api/"+ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(r.status===429)throw new Error("Te veel pogingen, probeer later opnieuw.");
  if(r.status===400){msg.classList.add("err");msg.textContent="Controleer de ingevulde velden.";return}
  if(!r.ok)throw 0;msg.textContent="";ok(false);f.reset()
 }catch(err){if(err&&err.message){msg.classList.add("err");msg.textContent=err.message}else ok(true)}});

/* ---------- lightbox ---------- */
const lb=$("#lb"),lbs=$("#lbs");let LB={i:0,opener:null,cur:null};
function lbShow(i,dir){const n=galList.length,old=LB.cur;i=(i+n)%n;LB.i=i;const im=document.createElement("img");im.alt=galList[i].alt;im.src=src(galList[i].src);im.decoding="async";lbs.append(im);LB.cur=im;$("#lbc").textContent=`${i+1} / ${n}`;
 const go=()=>{im.animate([{opacity:0,transform:`translateX(${dir*(reduced()?0:36)}px)`},{opacity:1,transform:"none"}],{duration:reduced()?1:300,easing:EXPO,fill:"forwards"});if(old)old.animate([{opacity:1},{opacity:0}],{duration:reduced()?1:220,fill:"forwards"}).finished.then(()=>old.remove(),()=>old.remove())};
 im.decode?im.decode().then(go,go):(im.onload=go)}
function lbOpen(i,opener){LB.opener=opener;LB.cur=null;lbs.innerHTML="";lb.showModal();lbShow(i,0);$("#lbx").focus({preventScroll:true});$$(".lb-n").forEach(b=>b.hidden=galList.length<2)}
lb.addEventListener("close",()=>{LB.opener?.focus({preventScroll:true});lbs.innerHTML=""});
lb.addEventListener("click",e=>{if(e.target===lb||e.target===lbs)lb.close()});
$("#lbx").onclick=()=>lb.close();$("#lbp").onclick=()=>lbShow(LB.i-1,-1);$("#lbn").onclick=()=>lbShow(LB.i+1,1);
lb.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")lbShow(LB.i-1,-1);if(e.key==="ArrowRight")lbShow(LB.i+1,1)});
$("#page").addEventListener("click",e=>{const g=e.target.closest("[data-gi]");if(g)lbOpen(+g.dataset.gi,g);const s=e.target.closest("[data-sc]");if(s){e.preventDefault();$(s.getAttribute("href")).scrollIntoView({behavior:reduced()?"auto":"smooth",block:"start"})}
 const bk=e.target.closest("[data-back]");if(bk&&history.length>1&&document.referrer.startsWith(location.origin)&&prevRoute&&["ondernemers","partners","agenda"].includes(prevRoute.name)){e.preventDefault();history.back()}});

/* ---------- router + View Transitions ---------- */
const TITLES={home:"Ondernemers Vlaanderen — het premium ondernemersplatform"};
let cur=null,prevRoute=null,homeY=0,first=true;
function parse(h){const a=(h||"").replace(/^#\/?/,"").split("/").filter(Boolean).map(decodeURIComponent),n=a[0]||"home";
 if(n==="ondernemer"&&a[1])return{name:"ondernemer",slug:a[1],tab:a[2]};
 if(n==="event"&&a[1])return{name:"event",slug:a[1]};
 if(["ondernemers","partners","agenda","concept","founder","word-lid","word-partner","contact","privacy"].includes(n))return{name:n};
 return{name:"home"}}
const tileId=r=>({ondernemers:"members",partners:"club",agenda:"events",event:"events",concept:"concept",founder:"founder","word-lid":"cta","word-partner":"cta",contact:"cta"}[r.name]||(r.name==="ondernemer"?(isPartner(BY[r.slug]||{})?"club":"members"):null));
const tileEl=r=>{const id=tileId(r);return id?$(`#mosaic [data-id="${id}"]`):null};
const headEl=()=>$("#page .pcard")||$("#page .phead");
const anchorEl=r=>(r.name==="ondernemer"||r.name==="event")?$(`#page [data-slug="${r.slug}"]`):null;
function build(r){switch(r.name){
 case"ondernemers":return pageMembers();case"partners":return pagePartners();case"ondernemer":return pageProfile(r.slug,r.tab);case"agenda":return pageAgenda();case"event":return pageEvent(r.slug);
 case"concept":return pageConcept();case"founder":return pageFounder();case"word-lid":return pageForm("member");case"word-partner":return pageForm("partner");case"contact":return pageForm("contact");case"privacy":return pagePrivacy()}}
function setNav(){const k=cur?NAVOF[cur.name]:"";$$(".links a").forEach(a=>{if(a.dataset.nav===k)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
 const d=cur&&cur.name==="word-lid"?"member":cur&&cur.name==="word-partner"?"partner":cur&&cur.name==="contact"?"contact":"";$$(".dock a").forEach(a=>{if(a.dataset.d===d)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});dockState()}
function show(r,doc){ /* vult #page of toont #home */
 const home=$("#home"),page=$("#page");
 if(r.name==="home"){page.hidden=true;page.innerHTML="";home.hidden=false;document.title=TITLES.home;return}
 const v=build(r);if(!v){location.replace("#/");return}
 home.hidden=true;page.hidden=false;page.innerHTML=v.html;document.title=v.title+" — Ondernemers Vlaanderen";observe(page);v.after&&v.after();
 if(r.name==="ondernemer"&&r.tab&&r.tab!=="profiel"){/* diepe link */}}
function route(){
 const r=parse(location.hash),old=cur;prevRoute=old;cur=r;
 const toHome=r.name==="home",fromHome=!old||old.name==="home";
 if(r.name==="word-lid"||r.name==="word-partner"||r.name==="contact")r.tab=r.name==="word-lid"?"member":r.name==="word-partner"?"partner":"contact";
 const finish=()=>{setNav();if(!toHome){const h=$("#page h1");h&&h.focus({preventScroll:true})}};
 if(first||!old){first=false;show(r);setNav();window.scrollTo(0,0);return}
 if(old.name==="home")homeY=scrollY;
 const same=old.name===r.name&&old.slug===r.slug;
 const run=()=>{show(r);window.scrollTo(0,toHome?homeY:0)};
 if(!document.startViewTransition||reduced()||same){run();finish();return}
 let oldEl=fromHome?tileEl(r):(anchorEl(r)||headEl());
 if(oldEl&&!fromHome&&oldEl===headEl()&&anchorEl(r)===null){/* head */}
 if(oldEl)oldEl.style.viewTransitionName="mz";
 let ran=false;
 const vt=document.startViewTransition(()=>{ran=true;if(oldEl)oldEl.style.viewTransitionName="";run();
  const nu=toHome?tileEl(old):(anchorEl(old)||headEl());if(nu)nu.style.viewTransitionName="mz";finish()});
 setTimeout(()=>{if(!ran)vt.skipTransition()},1200);
 vt.finished.finally(()=>{$$("[style*=view-transition-name]").forEach(e=>e.style.viewTransitionName="")})}
window.addEventListener("hashchange",route);
document.addEventListener("click",e=>{const a=e.target.closest("a[href^='#/']");if(a&&a.getAttribute("href")===location.hash&&location.hash!=="#/"){e.preventDefault();window.scrollTo({top:0,behavior:reduced()?"auto":"smooth"})}else if(a&&a.getAttribute("href")==="#/"&&(location.hash==="#/"||!location.hash)){e.preventDefault();window.scrollTo({top:0,behavior:reduced()?"auto":"smooth"})}});

/* ---------- herordenen (FLIP) bij breekpunt ---------- */
const mqs=[matchMedia("(max-width:1023px)"),matchMedia("(max-width:699px)")],lvl=()=>mqs.filter(m=>m.matches).length;
let lastRects=new Map(),lastLvl=0;
const snap=()=>{lastRects=new Map($$("#mosaic .tile").map(t=>[t,{x:t.offsetLeft,y:t.offsetTop}]))}; /* offsets: no les afecta ninguna transformación en curso */
addEventListener("resize",()=>{if($("#home").hidden)return;const l=lvl();if(l!==lastLvl&&lastRects.size&&!reduced()){
  $$("#mosaic .tile").forEach(t=>{const o=lastRects.get(t);if(!o)return;const dx=o.x-t.offsetLeft,dy=o.y-t.offsetTop;if(Math.abs(dx)+Math.abs(dy)<2)return;t.animate([{transform:`translate(${dx}px,${dy}px)`,opacity:.55},{transform:"none",opacity:1}],{duration:850,easing:EXPO})})}
 lastLvl=l;snap()});

/* ---------- video ---------- */
function heroVideo(){const v=$("#hv");if(!v)return;if(reduced()||(navigator.connection&&navigator.connection.saveData)){v.removeAttribute("autoplay");v.poster="assets/hero-poster.jpg";return}
 const go=()=>v.play().catch(()=>{});v.addEventListener("loadeddata",go,{once:true});v.load();go();
 document.addEventListener("visibilitychange",()=>{document.hidden?v.pause():(cur&&cur.name==="home"&&!reduced()&&go())})}

/* ---------- arranque ---------- */
async function boot(){
 initTheme();
 try{[D,DIMS]=await Promise.all([loadDirectory("../../shared/"),fetch("dims.json").then(r=>r.ok?r.json():{}).catch(()=>({}))])}
 catch{$("#home").innerHTML='<div class="wrap"><h1>Gegevens niet beschikbaar</h1><p>De ondernemersgegevens konden niet geladen worden. Open deze pagina via een webserver.</p></div>';return}
 PEOPLE=D.people.filter(p=>p.kind==="ondernemer");const COMP=D.people.filter(p=>p.kind==="onderneming");D.people.forEach(p=>BY[p.slug]=p);D.events.forEach(e=>EVBY[e.slug]=e);
 const PS=D.partners;
 PARTNERS=PS.map(x=>BY[x.slug]).filter(Boolean);PS.forEach(x=>{if(x.logo&&BY[x.slug])PLOGO[x.slug]=x.logo});
 LOGO_PARTNERS=PS.filter(x=>!BY[x.slug]&&x.name).map(x=>({slug:"p-"+norm(x.name).replace(/\W+/g,"-"),name:x.name,logo:x.logo||""}));
 COMP.forEach(c=>{const p=PEOPLE.find(x=>hostOf(x.website)&&hostOf(x.website)===hostOf(c.website));if(p)COMPOF[p.slug]=c});
 buildHome();buildClubs();heroVideo();
 history.scrollRestoration="manual";
 route();
 observe(document);io.observe($("#doors"));
 snap();lastLvl=lvl();
 setInterval(rotateCollage,2800);
 document.documentElement.dataset.ready="1"}
/* nieuwsbrief/formulier-teksten van deze pagina's gebruiken dezelfde submit-afhandeling */
boot();

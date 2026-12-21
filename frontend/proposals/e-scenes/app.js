/* Ondernemers Vlaanderen — E "Scènes". Eén film, zes scènes. Hash-router, geen libraries. */
"use strict";
const SHOW_COUNTS=false; /* Gunter: de bezoeker mag het aantal members/partners niet kunnen afleiden. true = aantallen tonen. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const src=f=>/^(https?:)?\/\//.test(f)||f[0]==="/"?f:"../../"+f;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const view=$("#view");
let D,DIMS={},PEOPLE=[],COMP=[],BY={},EVBY={},ALLEV=[],PARTNERS=[],LOGOP=[];const PLOGO={},COMPOF={};
const dim=(f,fb)=>DIMS[f]||fb;
const PODCAST={"lies-van-hoof":{t:"Perfect skin by Lies — in gesprek",d:"Over huid, mindset en ondernemen met aandacht. Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:"32 min"}};
const STEPS=[["01","Vertel je verhaal","Beantwoord 5 korte vragen."],["02","Kennismaking","We bellen je en plannen de sessie."],["03","Fotosessie","Je artistiek portret, in studio of op locatie."],["04","Profiel online","Jouw profiel staat permanent online."]];
const PILLARS=[["Artistiek portret","In je werkoutfit, met een object uit je vak. In studio The Spot in Zottegem of op jouw locatie."],["Online profiel","Permanent online en vindbaar per provincie, gemeente en sector."],["Social media","Een publicatie per jaar op onze social media."],["Netwerk & events","Netwerkevents waar je andere ondernemers ontmoet."]];
const SCENES=["Begin","Members","Business club","Events","Concept","Founder"];

/* ---------- helpers ---------- */
const pd=s=>new Date(s+"T12:00:00");
const DTF=new Intl.DateTimeFormat("nl-BE",{day:"numeric",month:"long",year:"numeric"}),MSF=new Intl.DateTimeFormat("nl-BE",{month:"short"}),YF=new Intl.DateTimeFormat("nl-BE",{year:"numeric"});
const slugify=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const cleanUrl=u=>{try{let x=new URL(String(u).replace(/&#038;/g,"&"));if(/(^|\.)facebook\.com$/.test(x.hostname)&&x.searchParams.get("u"))x=new URL(x.searchParams.get("u"));["fbclid","utm_id","utm_source","utm_medium","utm_campaign"].forEach(k=>x.searchParams.delete(k));return x.href}catch{return""}};
const hostOf=u=>{try{return new URL(cleanUrl(u)).hostname.replace(/^www\./,"")}catch{return""}};
const loc=p=>[p.municipality,p.province].filter(Boolean).join(", ");
const isPartner=p=>PARTNERS.includes(p);
const lastEm=n=>{const w=String(n).trim().split(/\s+/);if(w.length<2)return `<em>${esc(n)}</em>`;const l=w.pop();return esc(w.join(" "))+" <em>"+esc(l)+"</em>"};
const ar='<i class="ar" aria-hidden="true">→</i>';
function pimg(p,o={}){const c=p.kind==="onderneming",[tw,th]=dim(p.photo.thumb,c?[480,320]:[480,719]),[fw,fh]=dim(p.photo.full,c?[1024,683]:[1000,1499]);
 const f=o.full?p.photo.full:p.photo.thumb,[w,h]=o.full?[fw,fh]:[tw,th],alt=c?p.name:"Portret van "+p.name;
 return `<img src="${esc(src(f))}"${o.full?"":` srcset="${esc(src(p.photo.thumb))} ${tw}w, ${esc(src(p.photo.full))} ${fw}w" sizes="${o.sizes||"240px"}"`} alt="${esc(alt)}" width="${w}" height="${h}" ${o.eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`}
function plaque(p,big){const web=hostOf(p.website),lg=PLOGO[p.slug];
 return `<div class="plaque${big?" big":""}"><span class="pl-k">Partner · Business Club</span>${lg?`<img src="${esc(src(lg))}" alt="Logo ${esc(p.subtitle)}" width="220" height="90" loading="lazy">`:`<span class="pl-n">${esc(p.subtitle)}</span>`}${web?`<span class="pl-w">${esc(web)}</span>`:""}<i class="tk a"></i><i class="tk b"></i></div>`}

/* ---------- reveal + scènes: één IntersectionObserver ---------- */
const io="IntersectionObserver"in window?new IntersectionObserver(es=>es.forEach(en=>{const e=en.target;
 if(e.classList.contains("scene")){if(!en.isIntersecting)e.classList.remove("on");else if(en.boundingClientRect.top<innerHeight*.72)e.classList.add("on")}
 else if(en.isIntersecting){e.classList.add("in");io.unobserve(e)}}),{threshold:[0,.08,.2,.35,.5],rootMargin:"0px 0px -6% 0px"}):null;
function watch(root){$$(".rv,.scene",root).forEach(e=>io?io.observe(e):e.classList.add(e.classList.contains("scene")?"on":"in"))}

/* ---------- vormen: formulier (member / partner / contact) ---------- */
function formHTML(tab,pg){return `<div class="fm" data-tab="${tab}" data-pg="${pg?1:0}">
 <div class="pills" role="group" aria-label="Formulier"><button type="button" data-t="member" aria-pressed="false">Word member</button><button type="button" data-t="partner" aria-pressed="false">Word partner</button><button type="button" data-t="contact" aria-pressed="false">Contact</button></div>
 <p class="free" data-free>Je betaalt niets bij het aanvragen. <span>De gegevens blijven voor iedereen gelijk.</span></p>
 <form class="ff" novalidate>
  <div class="r2"><label class="fld">Voornaam<input name="firstName" autocomplete="given-name" required></label><label class="fld">Naam<input name="lastName" autocomplete="family-name" required></label></div>
  <div class="r2"><label class="fld">Bedrijf<input name="company" autocomplete="organization"></label><label class="fld ap">Btw-nummer<input name="vat" placeholder="BE0123456789"></label></div>
  <div class="r2"><label class="fld">E-mailadres<input name="email" type="email" autocomplete="email" inputmode="email" required></label><label class="fld">GSM/Telefoon<input name="phone" type="tel" autocomplete="tel" inputmode="tel"></label></div>
  <label class="fld ap">Website of LinkedIn<input name="website" inputmode="url"></label>
  <label class="fld co">Reden<select name="topic"><option value="question">Vraag</option><option value="join">Lid worden</option><option value="message">Bericht</option></select></label>
  <label class="fld co">Bericht<textarea name="message" rows="3"></textarea></label>
  <div class="qs ap">
   <label class="fld">1. Wie ben je?<textarea name="a1" rows="2"></textarea></label>
   <label class="fld">2. Wat doet jouw bedrijf?<textarea name="a2" rows="2"></textarea></label>
   <label class="fld">3. Wat heeft je ertoe gebracht om te ondernemen?<textarea name="a3" rows="2"></textarea></label>
   <label class="fld">4. Waarin onderscheidt jouw bedrijf zich?<textarea name="a4" rows="2"></textarea></label>
   <label class="fld wide">5. Waar wil je met je bedrijf naartoe?<textarea name="a5" rows="2"></textarea></label>
  </div>
  <input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <label class="chk"><input type="checkbox" name="consent" required><span>Ik ga akkoord met het <a href="#/privacy">privacybeleid</a>.</span></label>
  <div class="frow"><button class="btn fill" type="submit"><span data-lbl>Verstuur mijn aanvraag</span>${ar}</button><p class="msg" role="status" aria-live="polite"></p></div>
 </form></div>`}
const TABH={member:"#/word-lid",partner:"#/word-partner",contact:"#/contact"};
const TABT={member:"Word member",partner:"Word partner",contact:"Contact"};
function setTab(fm,t,push){fm.dataset.tab=t;$$(".pills button",fm).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.t===t)));
 const a=t!=="contact";$$(".ap",fm).forEach(x=>x.hidden=!a);$$(".co",fm).forEach(x=>x.hidden=a);$("[data-free]",fm).hidden=!a;
 $("[data-lbl]",fm).textContent=a?"Verstuur mijn aanvraag":"Verstuur bericht";$(".msg",fm).textContent="";
 if(push&&fm.dataset.pg==="1"){history.replaceState(null,"",TABH[t]);curKey=TABH[t];document.title=TABT[t]+" — Ondernemers Vlaanderen";const k=$(".pgk");if(k)k.textContent=a?"Aanvraag":"Contact";setBar(t)}}
const API=/^https?:/.test(location.protocol)&&!/[?&]noapi=1/.test(location.search);
document.addEventListener("click",e=>{const b=e.target.closest(".pills button");if(b)setTab(b.closest(".fm"),b.dataset.t,true)});
document.addEventListener("submit",async e=>{const f=e.target.closest("form");if(!f)return;e.preventDefault();
 const nl=f.classList.contains("nl"),fm=f.closest(".fm"),msg=$(".msg",f),fd=Object.fromEntries(new FormData(f));msg.className="msg";
 if(fd.website_hp)return;
 const bad=(t)=>{msg.classList.add("err");msg.textContent=t};
 if(!/^\S+@\S+\.\S+$/.test(String(fd.email||"").trim()))return bad("Vul een geldig e-mailadres in.");
 if(!nl&&!String(fd.firstName||"").trim())return bad("Vul je voornaam in.");
 if(!f.consent.checked)return bad("Geef je toestemming om verder te gaan.");
 let ep="newsletter/subscribe",body={email:fd.email.trim(),consent:true};
 if(!nl){const t=fm.dataset.tab;
  if(t==="contact"){ep="contact";body={...body,firstName:fd.firstName,lastName:fd.lastName,phone:fd.phone,company:fd.company,topic:fd.topic,message:fd.message}}
  else{ep="apply";body={...body,firstName:fd.firstName,lastName:fd.lastName,company:fd.company,vat:fd.vat,phone:fd.phone,website:fd.website,membership:t,answers:[1,2,3,4,5].map(i=>fd["a"+i]||"")}}}
 const ok=()=>{f.reset();msg.classList.add("ok");msg.textContent=nl?"Bedankt, je bent ingeschreven.":"Bedankt! We nemen snel contact op."};
 if(!API){ok();msg.textContent+=" (Demomodus: er is niets verzonden.)";return}
 msg.textContent="Bezig…";
 try{const r=await fetch("/api/"+ep,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(r.status===429)return bad("Te veel pogingen, probeer later opnieuw.");
  if(r.status===400)return bad("Controleer de ingevulde velden.");
  if(!r.ok)throw 0;ok()}catch{bad("Versturen is nu niet gelukt. Probeer het later opnieuw.")}});

/* ---------- lightbox ---------- */
const lb=$("#lb"),lbimg=$("#lbimg");let lbList=[],lbI=0;
function lbShow(i){lbI=(i+lbList.length)%lbList.length;lbimg.src=lbList[lbI];lbimg.alt="Foto "+(lbI+1)}
lb.addEventListener("click",e=>{const a=e.target.closest("[data-lb]");if(a){const k=a.dataset.lb;if(k==="x")lb.close();else lbShow(lbI+(k==="n"?1:-1));return}if(e.target===lb)lb.close()});
lb.addEventListener("keydown",e=>{if(e.key==="ArrowRight")lbShow(lbI+1);if(e.key==="ArrowLeft")lbShow(lbI-1)});
document.addEventListener("click",e=>{const g=e.target.closest("[data-gal]");if(!g)return;e.preventDefault();lbList=$$("[data-gal='"+g.dataset.gal+"']").map(x=>x.getAttribute("href"));lbShow(lbList.indexOf(g.getAttribute("href")));lb.showModal()});

/* ---------- Kleur ---------- */
const kbtn=$("#kbtn"),kpop=$("#kpop");
function applyTheme(t){const r=document.documentElement;r.dataset.theme=t;try{localStorage.setItem("ov-e-theme",t)}catch{}
 const m=$('meta[name="theme-color"]');if(m)m.content=window.__THEMES[t];$$("button",kpop).forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.th===t)))}
function kToggle(o){kpop.hidden=!o;kbtn.setAttribute("aria-expanded",String(o))}
kbtn.addEventListener("click",()=>kToggle(kpop.hidden));
kpop.addEventListener("click",e=>{const b=e.target.closest("button");if(b){applyTheme(b.dataset.th);kbtn.focus()}});
document.addEventListener("click",e=>{if(!kpop.hidden&&!e.target.closest("#kleur"))kToggle(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!kpop.hidden){kToggle(false);kbtn.focus()}else if(menuOpen)closeMenu(true)}});

/* ---------- menu (overlay) ---------- */
const menu=$("#menu"),menubtn=$("#menubtn");let menuOpen=false;
function setInert(v){["#view",".bar",".rail"].forEach(s=>{const e=$(s);if(e)e.inert=v})}
function openMenu(){menuOpen=true;menu.classList.add("open");menu.setAttribute("aria-hidden","false");menubtn.setAttribute("aria-expanded","true");document.documentElement.classList.add("menu-open");setInert(true);setTimeout(()=>$("a",menu).focus(),60)}
function closeMenu(f){if(!menuOpen)return;menuOpen=false;menu.classList.remove("open");menu.setAttribute("aria-hidden","true");menubtn.setAttribute("aria-expanded","false");document.documentElement.classList.remove("menu-open");setInert(false);if(f)menubtn.focus()}
menubtn.addEventListener("click",()=>menuOpen?closeMenu(true):openMenu());
menu.addEventListener("click",e=>{if(e.target.closest("a"))closeMenu()});

/* ---------- HOME: de zes scènes ---------- */
function members(){return PEOPLE.filter(p=>!isPartner(p)).sort((a,b)=>(b.featured-a.featured)).slice(0,12)}
const dateBox=(e)=>{const d=pd(e.date);return `<b>${d.getDate()}</b><small>${MSF.format(d).replace(".","")}</small>`};
function homeHTML(){
 const M=members(),UP=ALLEV.filter(e=>e.up),PAST=ALLEV.filter(e=>!e.up),EV=[...UP,...PAST.slice(0,4)];
 const mnames=M.map((p,i)=>`<a class="bn${i?"":" cur"}" href="#/ondernemer/${p.slug}" tabindex="-1" data-i="${i}">${esc(p.name)}</a>`).join("")+`<a class="bn" href="#/ondernemers" tabindex="-1" data-i="${M.length}">Alle <em>members</em></a>`;
 const mmeta=M.map((p,i)=>`<span class="${i?"":"cur"}">${esc(p.subtitle)}${loc(p)?" · "+esc(loc(p)):""}</span>`).join("")+`<span>Zoek op provincie, gemeente en sector</span>`;
 const mcards=M.map((p,i)=>`<a class="mc${i?"":" cur"}" href="#/ondernemer/${p.slug}" data-i="${i}" style="--i:${i}" aria-label="${esc(p.name)}, ${esc(p.subtitle)}"><div class="ph">${pimg(p,{sizes:"(max-width:700px) 62vw, 380px"})}</div><span class="mn" aria-hidden="true">${String(i+1).padStart(2,"0")}</span></a>`).join("")
  +`<a class="mc mall" href="#/ondernemers" data-i="${M.length}" style="--i:${M.length}"><span>Bekijk alle<br><em>members</em></span><i class="ar big" aria-hidden="true">→</i></a>`;
 const slides=PARTNERS.map((p,i)=>`<article class="pslide${i?"":" cur"}" data-i="${i}" aria-roledescription="dia" aria-label="${esc(p.name)}"${i?' aria-hidden="true"':""}>
   <a class="pp ph" href="#/ondernemer/${p.slug}" tabindex="${i?-1:0}">${pimg(p,{full:true,eager:i===0})}</a>
   <div class="pt"><span class="pidx" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><p class="eyebrow">Partner · Business club</p><h2 class="pname">${lastEm(p.name)}</h2><p class="ploc">${esc(loc(p))}</p>${plaque(p)}<div class="pbt"><a class="btn fill" href="#/ondernemer/${p.slug}" tabindex="${i?-1:0}">Bekijk profiel${ar}</a></div></div></article>`).join("");
 const thumbs=PARTNERS.map((p,i)=>`<button type="button" class="pth${i?"":" cur"}" data-i="${i}" aria-label="${esc(p.name)}, ${esc(p.subtitle)}" aria-pressed="${i?"false":"true"}"><img src="${esc(src(p.photo.thumb))}" alt="" width="48" height="72" loading="lazy" decoding="async"></button>`).join("");
 const logos=LOGOP.map(l=>`<span class="lg">${l.logo?`<img src="${esc(src(l.logo))}" alt="${esc(l.name)}" width="120" height="48" loading="lazy">`:esc(l.name)}</span>`).join("");
 const evrows=EV.map((e,i)=>{const d=pd(e.date);return `<li><a class="er${i?"":" cur"}" href="#/event/${e.slug}" data-i="${i}"><span class="ed">${dateBox(e)}</span><span class="et"><span class="chip${e.up?" up":""}">${e.up?"Binnenkort":"Terugblik · "+YF.format(d)}</span><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p></span><i class="ar" aria-hidden="true">→</i></a></li>`}).join("");
 const evview=EV.map((e,i)=>{const d=pd(e.date);return `<figure class="evf${i?"":" cur"}" data-i="${i}">${e.cover?`<img src="${esc(src(e.cover))}" alt="" width="900" height="600" loading="lazy" decoding="async">`:`<div class="evplate"><span aria-hidden="true">${d.getDate()}</span><p>${esc(DTF.format(d))}</p></div>`}<figcaption>${e.up?"Binnenkort":"Terugblik"}</figcaption></figure>`}).join("");
 const crows=STEPS.map((s,i)=>`<li class="crow" style="--i:${i}"><span class="cn" aria-hidden="true">${s[0]}</span><h3>${s[1]}</h3><p>${s[2]}</p></li>`).join("");
 return `
<section class="scene s0 on" id="sc0" data-name="Begin" aria-label="Begin">
 <div class="s0-in">
  <p class="eyebrow rl"><span>Ondernemers Vlaanderen · het premium ondernemersplatform</span></p>
  <h1 class="mega"><span class="ln"><span>Het platform</span></span><span class="ln"><span>voor Vlaamse</span></span><span class="ln"><span><em>ondernemers</em>.</span></span></h1>
  <div class="s0-foot">
   <p class="lead">Een artistiek portret, een online profiel en een netwerk dat samenkomt op events. Kies hoe je erbij hoort.</p>
   <div class="doors">
    <a class="door" href="#/word-lid"><span class="dnum" aria-hidden="true">01</span><span class="dk">Member</span><b>Word member</b><span class="dd">Artistiek portret, online ondernemersprofiel en netwerk. €350 per jaar, excl. btw.</span><i class="ar big" aria-hidden="true">→</i></a>
    <a class="door" href="#/word-partner"><span class="dnum" aria-hidden="true">02</span><span class="dk">Business club</span><b>Word partner</b><span class="dd">Jouw bedrijf én het gezicht erachter, samen in de kijker met een eigen partnerprofiel.</span><i class="ar big" aria-hidden="true">→</i></a>
   </div>
  </div>
 </div>
 <p class="cue" aria-hidden="true"><i></i>Scroll</p>
</section>

<section class="scene s1" id="sc1" data-name="Members" aria-label="Members">
 <header class="sh"><p class="eyebrow rl"><span>Ontdek onze members</span></p><div class="shr"><a class="more" href="#/ondernemers">Bekijk alle members${ar}</a><div class="arrows"><button type="button" class="arw" data-m="-1" aria-label="Vorige members">←</button><button type="button" class="arw" data-m="1" aria-label="Volgende members">→</button></div></div></header>
 <div class="bigname" id="bignames">${mnames}</div>
 <p class="bigmeta" id="bigmeta">${mmeta}</p>
 <div class="track" id="mtrack" role="region" aria-label="Members, sleep of scroll opzij" tabindex="0">${mcards}</div>
</section>

<section class="scene s2" id="sc2" data-name="Business club" aria-label="Business club">
 <header class="sh"><p class="eyebrow rl"><span>Ontdek onze business club</span></p><div class="shr"><span class="since">Meer zichtbaarheid vanaf 2027</span><a class="more" href="#/partners">Alle partners${ar}</a></div></header>
 <div class="stage" id="pstage" role="group" aria-roledescription="carrousel" aria-label="Partners van de business club">${slides}</div>
 <div class="pctl"><button type="button" class="arw" data-p="-1" aria-label="Vorige partner">←</button><div class="pths">${thumbs}</div><button type="button" class="arw" data-p="1" aria-label="Volgende partner">→</button></div>
 <div class="plogos"><span class="pk">Ook partner</span>${logos}<a class="lg ghost" href="#/word-partner">Jouw logo hier</a><a class="lg ghost" href="#/word-partner">Jouw logo hier</a></div>
</section>

<section class="scene s3" id="sc3" data-name="Events" aria-label="Events en agenda">
 <header class="sh"><p class="eyebrow rl"><span>Events &amp; agenda</span></p><div class="shr"><a class="more" href="#/agenda">Alle events${ar}</a></div></header>
 <div class="evgrid"><ol class="evlist" id="evlist">${evrows}</ol><div class="evview" id="evview" aria-hidden="true">${evview}</div></div>
</section>

<section class="scene s4" id="sc4" data-name="Concept" aria-label="Concept">
 <header class="sh"><p class="eyebrow rl"><span>Concept</span></p><div class="shr"><a class="more" href="#/concept">Het volledige concept${ar}</a></div></header>
 <h2 class="h2 ln"><span>Jouw zichtbaarheid in enkele <em>stappen</em></span></h2>
 <ol class="crows">${crows}</ol>
</section>

<section class="scene s5" id="sc5" data-name="Founder" aria-label="Founder en aanvraag">
 <div class="s5l"><div class="fph"><img src="${esc(src("shared/people/gunter-broodcoorens.webp"))}" alt="Portret van Gunter Broodcoorens, oprichter van Ondernemers Vlaanderen" width="720" height="1080" loading="lazy" decoding="async"></div>
  <div class="fcap"><p class="eyebrow rl"><span>Founder</span></p><h2 class="fname">Gunter <em>Broodcoorens</em></h2><p>Fotograaf en merkstrateeg. Oprichter van Ondernemers Vlaanderen, met photostudio The Spot in Zottegem.</p><blockquote>“Ik geloof dat authenticiteit verkoopt.”</blockquote><a class="ulink" href="#/founder">Meer over Gunter</a></div></div>
 <div class="s5r"><p class="eyebrow rl"><span>Aanvragen</span></p><h2 class="mega">Laat je <em>zien</em>.</h2><p class="lead">Vraag je lidmaatschap aan of stel ons een vraag. We antwoorden persoonlijk.</p>${formHTML("member",false)}</div>
</section>`}

function footerHTML(){return `<footer class="foot"><div class="foot-in"><div><a class="brand" href="#/">Ondernemers <em>Vlaanderen</em></a><address>Vosken 1, 9620 Zottegem</address><p><a class="ulink" href="#/privacy">Privacybeleid</a></p></div>
 <form class="nl" novalidate><p class="eyebrow">Nieuwsbrief</p><div class="nlr"><label class="fld">E-mailadres<input name="email" type="email" autocomplete="email" inputmode="email" required></label><button class="btn fill" type="submit">Inschrijven</button></div><input class="hp" name="website_hp" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="chk"><input type="checkbox" name="consent" required><span>Ik ga akkoord met het <a href="#/privacy">privacybeleid</a>.</span></label><p class="msg" role="status" aria-live="polite"></p></form></div>
 <p class="credit">Ontwerp: Juan Pablo</p></footer>`}

/* ---------- HOME: gedrag ---------- */
let homeT=[],activeScene=-1;
function initHome(){
 const names=$$(".bn",view),metas=$$("#bigmeta span",view),cards=$$(".mc",view),track=$("#mtrack");let mcur=0;
 const setM=i=>{if(i===mcur||i<0||i>=names.length)return;mcur=i;names.forEach((n,k)=>n.classList.toggle("cur",k===i));metas.forEach((n,k)=>n.classList.toggle("cur",k===i));cards.forEach((c,k)=>c.classList.toggle("cur",k===i));names.forEach((n,k)=>n.tabIndex=k===i?0:-1)};
 cards.forEach((c,i)=>{c.addEventListener("pointerenter",ev=>{if(ev.pointerType==="mouse")setM(i)});c.addEventListener("focus",()=>setM(i))});
 let sr=0;track.addEventListener("scroll",()=>{if(sr)return;sr=requestAnimationFrame(()=>{sr=0;const c=cards[0],w=c.offsetWidth+parseFloat(getComputedStyle(track).columnGap||24);setM(Math.min(cards.length-1,Math.round(track.scrollLeft/w)))})},{passive:true});
 $$("[data-m]",view).forEach(b=>b.addEventListener("click",()=>{const c=cards[0],w=c.offsetWidth+parseFloat(getComputedStyle(track).columnGap||24);track.scrollBy({left:w*(+b.dataset.m),behavior:RM.matches?"auto":"smooth"})}));
 /* slepen met de muis */
 let dn=null,moved=0;track.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button)return;dn={x:e.clientX,s:track.scrollLeft};moved=0});
 addEventListener("pointermove",e=>{if(!dn)return;const dx=e.clientX-dn.x;if(Math.abs(dx)>5){moved=1;track.classList.add("drag")}if(moved)track.scrollLeft=dn.s-dx});
 addEventListener("pointerup",()=>{if(!dn)return;dn=null;setTimeout(()=>track.classList.remove("drag"),0)});
 track.addEventListener("click",e=>{if(moved){e.preventDefault();moved=0}},true);
 track.addEventListener("dragstart",e=>e.preventDefault());
 fitNames();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitNames);

 /* partners: één plan tegelijk */
 const sl=$$(".pslide",view),ths=$$(".pth",view);let pc=0,ptimer=0,user=false;
 const setP=(i,u)=>{i=(i+sl.length)%sl.length;if(i===pc)return;if(u)user=true;const o=sl[pc];o.classList.remove("cur");o.classList.add("out");o.setAttribute("aria-hidden","true");$$("a",o).forEach(a=>a.tabIndex=-1);setTimeout(()=>o.classList.remove("out"),900);
  pc=i;const n=sl[i];n.classList.add("cur");n.removeAttribute("aria-hidden");$$("a",n).forEach(a=>a.tabIndex=0);ths.forEach((t,k)=>{t.classList.toggle("cur",k===i);t.setAttribute("aria-pressed",String(k===i))})};
 $$("[data-p]",view).forEach(b=>b.addEventListener("click",()=>setP(pc+ +b.dataset.p,true)));
 ths.forEach((t,i)=>t.addEventListener("click",()=>setP(i,true)));
 const st=$("#pstage");let tx=0,ty=0;st.addEventListener("touchstart",e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;user=true},{passive:true});
 st.addEventListener("touchend",e=>{const dx=e.changedTouches[0].clientX-tx,dy=e.changedTouches[0].clientY-ty;if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.4)setP(pc+(dx<0?1:-1),true)},{passive:true});
 homeKey=e=>{if(activeScene!==2||e.target.closest("input,textarea,select"))return;if(e.key==="ArrowRight"){setP(pc+1,true)}else if(e.key==="ArrowLeft"){setP(pc-1,true)}};
 const tick=()=>{if(!user&&activeScene===2&&!RM.matches&&!document.hidden&&!st.matches(":hover,:focus-within"))setP(pc+1)};
 homeT.push(setInterval(tick,7000));

 /* events: lijst stuurt het beeld */
 const rows=$$(".er",view),figs=$$(".evf",view);let ec=0;
 const setE=i=>{if(i===ec)return;ec=i;rows.forEach((r,k)=>r.classList.toggle("cur",k===i));figs.forEach((f,k)=>f.classList.toggle("cur",k===i))};
 rows.forEach((r,i)=>{r.addEventListener("pointerenter",()=>setE(i));r.addEventListener("focus",()=>setE(i))});

 /* formulier-scène */
 const fm=$(".fm",view);if(fm)setTab(fm,"member");
 view.classList.remove("rdy");requestAnimationFrame(()=>view.classList.add("rdy"));
}
let homeKey=null;document.addEventListener("keydown",e=>{if(homeKey&&!menuOpen&&!lb.open&&!e.metaKey&&!e.ctrlKey&&!e.altKey)homeKey(e)});
function fitNames(){const box=$("#bignames");if(!box)return;$$(".bn",box).forEach(n=>{n.style.fontSize=""});
 const w=box.clientWidth;$$(".bn",box).forEach(n=>{const r=n.scrollWidth;if(r>w)n.style.fontSize=Math.floor(parseFloat(getComputedStyle(n).fontSize)*w/r)+"px"})}
if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener("loadingdone",()=>fitNames());
let fr=0;addEventListener("resize",()=>{cancelAnimationFrame(fr);fr=requestAnimationFrame(fitNames)});

/* ---------- raster + scrollstand ---------- */
const rail=$("#rail");
rail.innerHTML=`<div class="rc"><b id="rn">01</b><span>/ ${String(SCENES.length).padStart(2,"0")}</span></div><div class="rl"><i id="rp"></i><ol>${SCENES.map((n,i)=>`<li><button type="button" data-sc="${i}" aria-label="Scène ${i+1}: ${n}"><i></i></button></li>`).join("")}</ol></div><p class="rname" id="rname">${SCENES[0]}</p>`;
rail.addEventListener("click",e=>{const b=e.target.closest("[data-sc]");if(!b)return;const s=$("#sc"+b.dataset.sc);if(s)s.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"})});
let sy=0;
function onScroll(){sy=0;if(!document.documentElement.classList.contains("is-home"))return;const sc=$$(".scene",view);if(!sc.length)return;
 let a=0;sc.forEach((s,i)=>{const r=s.getBoundingClientRect();if(r.top<=innerHeight*.5)a=i});
 const max=document.documentElement.scrollHeight-innerHeight;$("#rp").style.transform="scaleY("+(max>0?Math.min(1,scrollY/max):0).toFixed(3)+")";
 if(a!==activeScene){activeScene=a;$("#rn").textContent=String(a+1).padStart(2,"0");$("#rname").textContent=SCENES[a];$$("[data-sc]",rail).forEach((b,i)=>{b.toggleAttribute("aria-current",i===a);if(i===a)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current")});
  document.documentElement.style.setProperty("--vv",a===0?".55":".8");const v=$("#veil");if(v)v.style.opacity=a===0?".55":".82"}}
addEventListener("scroll",()=>{if(!sy)sy=requestAnimationFrame(onScroll)},{passive:true});
addEventListener("resize",()=>{if(!sy)sy=requestAnimationFrame(onScroll)});

/* ---------- PAGINA'S ---------- */
const pageHead=(k,h,lead)=>`<header class="phead"><p class="eyebrow rl rv"><span class="pgk">${k}</span></p><h1 class="mega rv" style="--d:60ms" tabindex="-1">${h}</h1>${lead?`<p class="lead rv" style="--d:120ms">${lead}</p>`:""}</header>`;
const doors=()=>`<div class="doors2"><a class="door" href="#/word-lid"><span class="dnum" aria-hidden="true">01</span><span class="dk">Member</span><b>Word member</b><span class="dd">Artistiek portret, online profiel en netwerk. €350 per jaar, excl. btw.</span><i class="ar big" aria-hidden="true">→</i></a><a class="door" href="#/word-partner"><span class="dnum" aria-hidden="true">02</span><span class="dk">Business club</span><b>Word partner</b><span class="dd">Je bedrijf én het gezicht erachter, met een eigen partnerprofiel.</span><i class="ar big" aria-hidden="true">→</i></a></div>`;

/* directory */
const DS={q:"",prov:"",mun:"",sec:"",n:24};
function dirList(){const q=DS.q.trim().toLowerCase();return PEOPLE.filter(p=>(!DS.prov||p.provinceSlug===DS.prov)&&(!DS.mun||p.municipalitySlug===DS.mun)&&(!DS.sec||p.sectorSlug===DS.sec)&&(!q||[p.name,p.subtitle,p.municipality,p.sector].join(" ").toLowerCase().includes(q)))}
function pcard(p,i){return `<a class="pc rv" href="#/ondernemer/${p.slug}" style="--d:${(i%6)*55}ms"><div class="ph">${pimg(p,{sizes:"(max-width:600px) 46vw,(max-width:900px) 30vw,(max-width:1200px) 24vw,16vw"})}</div><b>${esc(p.name)}</b><span>${esc(p.subtitle)}</span>${loc(p)?`<small>${esc(loc(p))}</small>`:""}${isPartner(p)?'<i class="pb">Partner</i>':""}</a>`}
function dirPage(){const prov=D.provinces,muns=DS.prov?(prov.find(x=>x.slug===DS.prov)||{municipalities:[]}).municipalities:prov.flatMap(x=>x.municipalities).sort((a,b)=>a.label.localeCompare(b.label));
 return `<div class="page">${pageHead("Members","Alle <em>ondernemers</em>","Ontdek de ondernemers van het platform. Zoek op naam, provincie, gemeente of sector.")}
 <div class="filters rv" style="--d:140ms" role="search"><label class="fld">Zoek<input id="f-q" type="search" placeholder="Naam, bedrijf of plaats" value="${esc(DS.q)}" autocomplete="off"></label>
 <label class="fld">Provincie<select id="f-prov"><option value="">Alle provincies</option>${prov.map(x=>`<option value="${x.slug}"${DS.prov===x.slug?" selected":""}>${esc(x.label)}</option>`).join("")}</select></label>
 <label class="fld">Gemeente<select id="f-mun"><option value="">Alle gemeenten</option>${muns.map(x=>`<option value="${x.slug}"${DS.mun===x.slug?" selected":""}>${esc(x.label)}</option>`).join("")}</select></label>
 <label class="fld">Sector<select id="f-sec"><option value="">Alle sectoren</option>${D.sectors.map(x=>`<option value="${x.slug}"${DS.sec===x.slug?" selected":""}>${esc(x.label)}</option>`).join("")}</select></label>
 <button type="button" class="clr" id="f-clr">Filters wissen</button></div>
 <p class="cnt" id="dcnt" aria-live="polite"></p><div class="grid6" id="dgrid"></div><div class="more-w"><button type="button" class="btn" id="dmore">Meer laden</button></div></div>`}
function dirInit(){const g=$("#dgrid"),more=$("#dmore");
 const draw=(reset)=>{const l=dirList(),sh=l.slice(0,DS.n);g.innerHTML=sh.length?sh.map(pcard).join(""):`<p class="empty">Geen ondernemers gevonden. Probeer andere filters.</p>`;watch(g);more.hidden=l.length<=DS.n;$("#dcnt").textContent=SHOW_COUNTS?l.length+" resultaten":""};
 draw();let t;
 $("#f-q").addEventListener("input",e=>{clearTimeout(t);t=setTimeout(()=>{DS.q=e.target.value;DS.n=24;draw()},140)});
 $("#f-prov").addEventListener("change",e=>{DS.prov=e.target.value;DS.mun="";DS.n=24;const muns=DS.prov?D.provinces.find(x=>x.slug===DS.prov).municipalities:D.provinces.flatMap(x=>x.municipalities).sort((a,b)=>a.label.localeCompare(b.label));$("#f-mun").innerHTML='<option value="">Alle gemeenten</option>'+muns.map(x=>`<option value="${x.slug}">${esc(x.label)}</option>`).join("");draw()});
 $("#f-mun").addEventListener("change",e=>{DS.mun=e.target.value;DS.n=24;draw()});
 $("#f-sec").addEventListener("change",e=>{DS.sec=e.target.value;DS.n=24;draw()});
 $("#f-clr").addEventListener("click",()=>{Object.assign(DS,{q:"",prov:"",mun:"",sec:"",n:24});view.innerHTML=dirPage()+footerHTML();dirInit();watch(view)});
 more.addEventListener("click",()=>{DS.n+=24;draw()})}

/* partners */
function partnersPage(){
 const rows=PARTNERS.map((p,i)=>`<article class="prow ${i%2?"flip":""}"><a class="prp ph rv" href="#/ondernemer/${p.slug}">${pimg(p,{full:true,sizes:"(max-width:800px) 80vw, 40vw"})}</a>
  <div class="prt"><span class="pidx rv" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><p class="eyebrow rl rv"><span>Partner · Business club</span></p><h2 class="pname rv" style="--d:60ms">${lastEm(p.name)}</h2><p class="ploc rv" style="--d:130ms">${esc(loc(p))} · ${esc(p.sector)}</p><div class="rv" style="--d:170ms">${plaque(p)}</div><p class="rv pq" style="--d:200ms">${esc(first(p.bio[0]))}</p><div class="pbt rv" style="--d:230ms"><a class="btn fill" href="#/ondernemer/${p.slug}">Bekijk online profiel${ar}</a></div></div></article>`).join("");
 const logos=LOGOP.map(l=>`<span class="lg">${l.logo?`<img src="${esc(src(l.logo))}" alt="${esc(l.name)}" width="120" height="48" loading="lazy">`:esc(l.name)}</span>`).join("");
 return `<div class="page wide">${pageHead("Partners · Business club","De <em>business club</em>","Business Club — meer zichtbaarheid vanaf 2027. Partners tonen hun bedrijf én de ondernemer erachter, met een eigen online ondernemersprofiel en een vaste plek op de events.")}
 <div class="prows">${rows}</div>
 <section class="plstrip rv"><p class="eyebrow rl"><span>Ook partner</span></p><div class="plogos2">${logos}<a class="lg ghost" href="#/word-partner">Jouw logo hier</a><a class="lg ghost" href="#/word-partner">Jouw logo hier</a><a class="lg ghost" href="#/word-partner">Jouw logo hier</a></div></section>
 <section class="cta rv"><h2 class="h2">Jouw bedrijf én het gezicht <em>erachter</em>.</h2><div class="btns"><a class="btn fill" href="#/word-partner">Word partner${ar}</a><a class="btn" href="#/concept">Het concept</a></div></section></div>`}
const first=t=>{t=String(t||"");const m=t.match(/^(.+?[.!?])(\s|$)/);let r=m?m[1]:t;if(r.length>170)r=r.slice(0,167).replace(/\s+\S*$/,"")+"…";return r};

/* profiel (film-ficha) */
function personPage(slug){const p=BY[slug];if(!p||p.kind!=="ondernemer")return notFound();
 const part=isPartner(p),ord=part?PARTNERS:PEOPLE,i=ord.indexOf(p),nx=ord[(i+1)%ord.length],web=cleanUrl(p.website),C=COMPOF[p.slug],POD=PODCAST[p.slug];
 const nav=[C?'<a href="#bedrijf" data-sc>Het bedrijf</a>':"",C&&C.gallery.length?'<a href="#reportage" data-sc>Reportage</a>':"",POD?'<a href="#podcast" data-sc>Podcast</a>':"",part&&!C?'<a href="#bedrijf" data-sc>Over het bedrijf</a>':""].filter(Boolean).join("");
 let ex="",n=0;const X=(k,t)=>`<p class="eyebrow rl"><span>Extra ${String(++n).padStart(2,"0")} · ${k}</span></p>`;
 if(C){ex+=`<section class="extra" id="bedrijf"><div class="xhead rv">${X("Het bedrijf")}<h2 class="h2">${lastEm(C.name)}</h2></div><div class="xgrid"><figure class="xcover ph rv">${pimg(C,{full:true,sizes:"(max-width:900px) 92vw, 52vw"})}</figure><div class="xtxt rv" style="--d:80ms"><p class="pco">${esc(C.subtitle)}</p>${C.bio.flatMap(t=>t.split(/(?<=[a-z)]\.)(?=[A-Z“])/)).map(t=>`<p>${esc(t)}</p>`).join("")}<p class="dbtns">${cleanUrl(C.website)?`<a class="btn" href="${esc(cleanUrl(C.website))}" target="_blank" rel="noopener">${esc(hostOf(C.website))} <i class="ar" aria-hidden="true">↗</i></a>`:""}</p></div></div></section>`;
  if(C.gallery.length)ex+=`<section class="extra" id="reportage"><div class="xhead rv">${X("Bedrijfsreportage")}<h2 class="h2">De <em>reportage</em></h2></div><div class="strip rv">${C.gallery.map((g,k)=>{const [w,h]=dim(g,[1400,933]);return `<a class="sf" href="${esc(src(g))}" data-gal="g-${C.slug}" aria-label="Foto ${k+1} vergroten"><img src="${esc(src(g))}" alt="Reportage ${esc(C.name)}, foto ${k+1}" width="${w}" height="${h}" loading="lazy" decoding="async" style="aspect-ratio:${w}/${h}"></a>`}).join("")}</div></section>`}
 if(POD)ex+=`<section class="extra" id="podcast"><div class="xhead rv">${X("Podcast")}<h2 class="h2">${esc(POD.t)}</h2></div><div class="pod rv"><button class="playb" type="button" aria-label="Afspelen (voorbeeld)" aria-pressed="false"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path class="pp1" fill="currentColor" d="M8 5v14l11-7z"/><path class="pp2" fill="currentColor" d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg></button><div class="podm"><p>${esc(POD.d)}</p><div class="wave" aria-hidden="true">${Array.from({length:56},(_,k)=>`<i style="--h:${18+Math.abs(Math.sin(k*1.7)*70)|0}%;--k:${k}"></i>`).join("")}</div><div class="pbar" aria-hidden="true"><i></i></div><small><b>Voorbeeld</b> · ${esc(POD.len)} · demoweergave, geen echte audio</small></div></div></section>`;
 if(part&&!C)ex+=`<section class="extra" id="bedrijf"><div class="xhead rv">${X("Over het bedrijf")}<h2 class="h2">${lastEm(p.subtitle)}</h2></div><div class="xgrid"><div class="rv">${plaque(p,true)}</div><div class="xtxt rv" style="--d:80ms"><p>${esc(p.name)} is partner van de business club: het bedrijf én het gezicht erachter staan samen op het platform.</p><p class="note">${PLOGO[p.slug]?"":"Het bedrijfslogo wordt hier getoond zodra het is aangeleverd. "}Reportage en podcast kunnen aan dit profiel worden toegevoegd.</p><p class="dbtns"><a class="btn" href="#/contact">Reportage of podcast toevoegen${ar}</a></p></div></div></section>`;
 return `<article class="ficha"><div class="fp"><div class="fpi ph">${pimg(p,{full:true,eager:true,sizes:"(max-width:900px) 100vw, 46vw"})}</div></div>
 <div class="fb"><a class="back" href="#/${part?"partners":"ondernemers"}">← Terug naar het overzicht</a>${part?'<p class="badge">Partner · Business club</p>':""}<p class="eyebrow rl"><span>${esc(p.sector)}</span></p>
 <h1 class="mega nm" tabindex="-1">${lastEm(p.name)}</h1><p class="pco">${esc(p.subtitle)}</p><p class="ploc">${esc(loc(p))}</p>
 <div class="bio">${p.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div>
 <div class="dbtns">${web?`<a class="btn fill" href="${esc(web)}" target="_blank" rel="noopener">Bezoek de website <i class="ar" aria-hidden="true">↗</i></a>`:""}<a class="btn" href="#/${part?"word-partner":"word-lid"}">Word ${part?"partner":"member"}${ar}</a></div>
 ${nav?`<nav class="xnav" aria-label="Extra's op dit profiel"><span>Extra's</span>${nav}</nav>`:""}</div></article>
 ${ex}
 <section class="nextp"><a href="#/ondernemer/${nx.slug}"><span class="eyebrow">Volgend profiel</span><b>${esc(nx.name)}</b><i class="ar big" aria-hidden="true">→</i></a></section>`}

/* agenda + event */
function evRow(e,i){const d=pd(e.date);return `<a class="ar2 rv" href="#/event/${e.slug}" style="--d:${i*60}ms"><span class="ed">${dateBox(e)}</span><span class="et"><span class="chip${e.up?" up":""}">${e.up?"Binnenkort":"Terugblik · "+YF.format(d)}</span><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p></span><i class="ar big" aria-hidden="true">→</i></a>`}
function evCard(e,i){const d=pd(e.date);return `<a class="evc rv" href="#/event/${e.slug}" style="--d:${(i%3)*60}ms"><div class="ph"><img src="${esc(src(e.cover))}" alt="" width="900" height="600" loading="lazy" decoding="async"></div><time datetime="${e.date}">${DTF.format(d)}</time><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p></a>`}
function agendaPage(){const UP=ALLEV.filter(e=>e.up),PAST=ALLEV.filter(e=>!e.up);
 return `<div class="page">${pageHead("Events & agenda","Events &amp; <em>agenda</em>","Netwerkevents waar je andere ondernemers ontmoet. Eerst wat eraan komt, daarna de terugblik.")}
 <section class="aup"><p class="eyebrow rl rv"><span>Binnenkort</span></p>${UP.map(evRow).join("")||'<p class="empty">Binnenkort volgen er nieuwe events.</p>'}</section>
 <section class="apast"><p class="eyebrow rl rv"><span>Terugblik</span></p><div class="evgrid3">${PAST.map(evCard).join("")}</div></section></div>`}
function eventPage(slug){const e=EVBY[slug]||ALLEV.find(x=>x.slug===slug);if(!e)return notFound();const d=pd(e.date);
 if(e.up)return `<div class="page">${pageHead("Binnenkort",esc(e.title),"")}<div class="evup"><div class="evbig" aria-hidden="true"><b>${d.getDate()}</b><span>${MSF.format(d).replace(".","")} ${d.getFullYear()}</span></div><div class="xtxt"><p class="pco"><time datetime="${e.date}">${DTF.format(d)}</time></p><p>${esc(e.place)}</p><p>Wil je erbij zijn? Vraag meer info aan of word member om uitgenodigd te worden op onze netwerkevents.</p><p class="dbtns"><a class="btn fill" href="#/contact">Meer info aanvragen${ar}</a><a class="btn" href="#/word-lid">Word member</a></p></div></div><p><a class="back" href="#/agenda">← Terug naar de agenda</a></p></div>`;
 const [cw,ch]=[1600,900];
 return `<article class="evpage"><div class="evhero"><div class="ph"><img src="${esc(src(e.cover))}" alt="" width="${cw}" height="${ch}" fetchpriority="high" decoding="async"></div><div class="evh-t"><a class="back" href="#/agenda">← Terug naar de agenda</a><p class="eyebrow rl"><span>Terugblik</span></p><h1 class="mega" tabindex="-1">${esc(e.title)}</h1><p class="pco"><time datetime="${e.date}">${DTF.format(d)}</time> · ${esc(e.place)}</p></div></div>
 ${e.gallery.length?`<div class="page"><div class="masonry">${e.gallery.map((g,k)=>{const [w,h]=dim(g,[1100,733]);return `<a class="mf rv" href="${esc(src(g))}" data-gal="ev" aria-label="Foto ${k+1} vergroten"><img src="${esc(src(g))}" alt="Foto ${k+1} van ${esc(e.title)}" width="${w}" height="${h}" loading="lazy" decoding="async" style="aspect-ratio:${w}/${h}"></a>`}).join("")}</div></div>`:""}</article>`}

/* concept */
function conceptPage(){
 const steps=STEPS.map((s,i)=>`<li class="crow rv" style="--i:0;--d:${i*70}ms"><span class="cn" aria-hidden="true">${s[0]}</span><h3>${s[1]}</h3><p>${s[2]}</p></li>`).join("");
 return `<div class="page">${pageHead("Concept","Jouw zichtbaarheid in enkele <em>stappen</em>","Ondernemers Vlaanderen brengt members, partners, podcasts en events samen.")}
 <ol class="crows lit">${steps}</ol>
 <section class="blk"><p class="eyebrow rl rv"><span>Wat zit erin</span></p><div class="pill4">${PILLARS.map((p,i)=>`<article class="rv" style="--d:${i*60}ms"><h3>${p[0]}</h3><p>${p[1]}</p></article>`).join("")}</div></section>
 <section class="blk"><p class="eyebrow rl rv"><span>Wat kost het?</span></p><div class="prices">
  <article class="price rv"><p class="pk">Lid</p><p class="amt"><b>€350</b><span>/jaar excl. btw</span></p><ul><li>Artistiek portret</li><li>Online profiel</li><li>Publicatie op social media</li><li>Uitnodigingen voor events</li></ul></article>
  <article class="price rv" style="--d:70ms"><p class="pk">Bedrijfsreportage</p><p class="amt"><b>€1.000</b><span>excl. btw</span></p><ul><li>Bedrijfsreportage</li><li>Inclusief 1 jaar zichtbaarheid</li></ul></article>
  <article class="price rv" style="--d:140ms"><p class="pk">Extra's voor leden</p><ul class="ex"><li><span>Bedrijfsreportage</span><b>€500 <small>eenmalig</small></b></li><li><span>Podcast</span><b>€500 <small>eenmalig</small></b></li></ul></article></div>
  <p class="fine rv">Je betaalt niets bij het aanvragen. Jaarlijks verlengbaar; opzeggen kan door 1 maand vooraf te verwittigen.</p></section>
 <section class="forwho rv"><p class="eyebrow rl"><span>Voor wie</span></p><h2 class="h2">Voor iedereen met een <em>btw-nummer</em> of onderneming.</h2><p class="lead">Handelaars, kmo's, vrije beroepen en zelfstandigen: iedereen met een btw-nummer of een eigen onderneming kan lid worden.</p></section>
 <section class="blk"><p class="eyebrow rl rv"><span>Veelgestelde vragen</span></p><div class="faq">${D.faq.map((f,i)=>`<details class="rv" style="--d:${i*40}ms"><summary>${esc(f.q)}<i aria-hidden="true"></i></summary><p>${esc(f.a)}</p></details>`).join("")}</div></section>
 <section class="cta rv"><h2 class="h2">Kies jouw <em>plek</em>.</h2>${doors()}</section></div>`}

function founderPage(){return `<article class="ficha founder"><div class="fp"><div class="fpi ph"><img src="${esc(src("shared/people/gunter-broodcoorens.webp"))}" alt="Portret van Gunter Broodcoorens, oprichter van Ondernemers Vlaanderen" width="720" height="1080" fetchpriority="high" decoding="async"></div></div>
 <div class="fb"><p class="eyebrow rl"><span>Founder</span></p><h1 class="mega nm" tabindex="-1">Gunter <em>Broodcoorens</em></h1><p class="pco">Fotograaf en merkstrateeg</p>
 <div class="bio"><p>Gunter Broodcoorens is oprichter van Ondernemers Vlaanderen en heeft zijn photostudio The Spot in Zottegem.</p></div><blockquote class="quote">“Ik geloof dat authenticiteit verkoopt.”</blockquote>
 <div class="dbtns"><a class="btn fill" href="#/contact">Contact${ar}</a><a class="btn" href="#/word-lid">Word member</a></div></div></article>`}
function formPage(t){return `<div class="page narrow">${pageHead(t==="contact"?"Contact":"Aanvraag","Laat je <em>zien</em>.","Vraag je lidmaatschap aan of stel ons een vraag. We antwoorden persoonlijk.").replace('class="pgk"','class="pgk"')}<div class="rv" style="--d:140ms">${formHTML(t,true)}</div></div>`}
const privacyPage=()=>`<div class="page narrow">${pageHead("Juridisch","Privacy<em>beleid</em>","De volledige privacy- en cookietekst wordt door de klant aangeleverd (tekst te bevestigen door klant). Gegevens uit de formulieren worden enkel gebruikt om je aanvraag of vraag op te volgen.")}</div>`;
const notFound=()=>`<div class="page narrow">${pageHead("404","Deze scène <em>bestaat niet</em>.","")}<p class="dbtns"><a class="btn fill" href="#/">Terug naar het begin${ar}</a></p></div>`;

/* ---------- router ---------- */
const TITLES={"":"Ondernemers Vlaanderen — het premium ondernemersplatform",ondernemers:"Members",partners:"Business club",agenda:"Events & agenda",concept:"Concept",founder:"Founder",privacy:"Privacybeleid","word-lid":"Word member","word-partner":"Word partner",contact:"Contact"};
const NAVOF={"":"home",ondernemers:"ondernemers",ondernemer:"ondernemers",partners:"partners",agenda:"agenda",event:"agenda",concept:"concept",founder:"founder",contact:"contact","word-lid":"contact","word-partner":"contact"};
let curKey=null,busy=false,again=false,curName="";
function setBar(t){$$("[data-cta]").forEach(a=>{if(a.dataset.cta===t)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")})}
function render(){const a=location.hash.replace(/^#\/?/,"").split("/").filter(Boolean),name=a[0]||"",slug=a[1]?decodeURIComponent(a[1]):"",h=document.documentElement;
 homeT.forEach(clearInterval);homeT=[];homeKey=null;activeScene=-1;curName=name;
 let html,title=TITLES[name];
 const form=name==="word-lid"?"member":name==="word-partner"?"partner":name==="contact"?"contact":"";
 if(name==="")html=homeHTML();
 else if(name==="ondernemers")html=dirPage();
 else if(name==="partners")html=partnersPage();
 else if(name==="ondernemer"){html=personPage(slug);const p=BY[slug];title=p?p.name:"Niet gevonden"}
 else if(name==="agenda")html=agendaPage();
 else if(name==="event"){html=eventPage(slug);const e=EVBY[slug]||ALLEV.find(x=>x.slug===slug);title=e?e.title:"Niet gevonden"}
 else if(name==="concept")html=conceptPage();
 else if(name==="founder")html=founderPage();
 else if(form)html=formPage(form);
 else if(name==="privacy")html=privacyPage();
 else{html=notFound();title="Niet gevonden"}
 h.classList.toggle("is-home",name==="");h.dataset.page=name||"home";
 view.innerHTML=html+(name===""?"":"")+footerHTML();
 if(name==="")view.insertAdjacentHTML("beforeend","");
 document.title=(name===""?title:title+" — Ondernemers Vlaanderen");
 const nv=NAVOF[name]||"";$$("#mlinks a").forEach(x=>x.toggleAttribute("aria-current",x.dataset.nav===nv));$$("#mlinks a").forEach(x=>{if(x.dataset.nav!==nv)x.removeAttribute("aria-current");else x.setAttribute("aria-current","page")});
 setBar(form==="member"?"member":form==="partner"?"partner":"");
 const v=$("#veil");if(v)v.style.opacity=name===""?".55":".88";
 if(name==="")initHome();
 if(name==="ondernemers")dirInit();
 if(form){const fm=$(".fm",view);setTab(fm,form)}
 const pb=$(".playb",view);if(pb)pb.addEventListener("click",()=>{const on=pb.getAttribute("aria-pressed")!=="true";pb.setAttribute("aria-pressed",String(on));$(".pod",view).classList.toggle("playing",on)});
 watch(view);onScroll();
 /* sneltoetsen binnen de ficha */
}
document.addEventListener("click",e=>{const a=e.target.closest("[data-sc]");if(a&&a.tagName==="A"&&a.getAttribute("href")[0]==="#"&&a.getAttribute("href").length>1&&a.getAttribute("href")[1]!=="/"){e.preventDefault();const t=$(a.getAttribute("href"));if(t)t.scrollIntoView({behavior:RM.matches?"auto":"smooth",block:"start"})}});
const cut=$("#cut");
async function go(first){const key=location.hash||"#/";if(!first&&key===curKey)return;if(busy){again=true;return}busy=true;
 const anim=!first&&!RM.matches;
 if(anim){cut.style.transition="transform .5s cubic-bezier(.7,0,.84,0)";cut.style.transform="translateY(0)";await wait(520)}
 curKey=key;render();scrollTo(0,0);
 if(!first){const m=$("h1",view);if(m)m.focus({preventScroll:true})}
 if(anim){await wait(60);cut.style.transition="transform .9s cubic-bezier(.16,1,.3,1)";cut.style.transform="translateY(-100%)";await wait(900);cut.style.transition="none";cut.style.transform="translateY(100%)"}
 busy=false;if(again){again=false;go()}}
addEventListener("hashchange",()=>go());

/* ---------- arranque ---------- */
async function boot(){
 history.scrollRestoration="manual";
 const bg=$("#bg");if(RM.matches){bg.removeAttribute("autoplay");bg.pause()}else{const pl=bg.play();if(pl&&pl.catch)pl.catch(()=>{})}
 RM.addEventListener("change",()=>{if(RM.matches)bg.pause();else bg.play().catch(()=>{})});
 applyTheme(document.documentElement.dataset.theme);
 try{[D,DIMS]=await Promise.all([loadDirectory("../../shared/"),fetch("dims.json").then(r=>r.ok?r.json():{}).catch(()=>({}))])}
 catch{view.innerHTML='<div class="page narrow"><h1 class="mega">Gegevens niet <em>beschikbaar</em></h1><p class="lead">De ondernemersgegevens konden niet geladen worden. Open deze pagina via een webserver.</p></div>';return}
 PEOPLE=D.people.filter(p=>p.kind==="ondernemer");COMP=D.people.filter(p=>p.kind==="onderneming");D.people.forEach(p=>BY[p.slug]=p);
 const UPS=(D.upcoming||[]).map(e=>({...e,slug:"up-"+slugify(e.title+" "+e.date),up:true,gallery:[],cover:""}));UPS.forEach(e=>EVBY[e.slug]=e);
 D.events.forEach(e=>EVBY[e.slug]=e);
 ALLEV=[...UPS.sort((a,b)=>a.date.localeCompare(b.date)),...D.events.map(e=>({...e,up:false})).sort((a,b)=>b.date.localeCompare(a.date))];
 const PS=Array.isArray(D.partners)&&D.partners.length?D.partners:["gunther-de-vleeshouwer","rob-simons","tom-noyez","niels-van-rijsselberghe","anja-de-mil","tanja-de-loore","dimitri-maes","saskia-monseur"].map(slug=>({slug}));
 PARTNERS=PS.map(x=>BY[x.slug]).filter(Boolean);PS.forEach(x=>{if(x.logo&&BY[x.slug])PLOGO[x.slug]=x.logo});
 LOGOP=PS.filter(x=>!BY[x.slug]&&x.name).map(x=>({name:x.name,logo:x.logo||""})); /* partners zonder portret: logo of naam; niets verzinnen */
 COMP.forEach(c=>{const p=PEOPLE.find(x=>hostOf(x.website)&&hostOf(x.website)===hostOf(c.website));if(p)COMPOF[p.slug]=c});
 await go(true);
 document.documentElement.dataset.ready="1";
}
boot();

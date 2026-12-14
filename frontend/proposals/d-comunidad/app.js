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
function card(p,i){return `<a class="card rv" href="${href(p)}" data-vt-host data-slug="${p.slug}" data-mun="${p.municipalitySlug}" style="--d:${(i%4)*70}ms">${photo(p)}<div class="meta"><b>${esc(p.name)}</b><small>${esc(p.subtitle)}</small>${loc(p)?`<small class="loc">${esc(loc(p))}</small>`:""}</div></a>`}
const choose=()=>`<a class="glass opt gold rv" href="#/word-lid"><span class="kick">Member</span><h3>Word member</h3><p>Artistiek portret, online ondernemersprofiel en netwerk &amp; events. €350 per jaar, excl. btw.</p><span class="go">Aanvragen <i class="ar">→</i></span></a><a class="glass opt rv" href="#/word-partner" style="--d:70ms"><span class="kick">Partner · Business Club</span><h3>Word partner</h3><p>Jouw bedrijf én het gezicht erachter, samen in de kijker met een eigen partnerprofiel.</p><span class="go">Aanvragen <i class="ar">→</i></span></a>`;
const PODCAST={"lies-van-hoof":{t:"Perfect skin by Lies — in gesprek",d:"Over huid, mindset en ondernemen met aandacht. Voorbeeld van de podcastmodule op een ondernemersprofiel.",len:"32 min"}};
const COMPOF={};const hostOf=u=>{try{return new URL(cleanUrl(u)).hostname.replace(/^www\./,"")}catch{return""}};
const PILLARS=[["01","Artistiek portret","In je werkoutfit, met een object uit je vak. In studio The Spot in Zottegem of op jouw locatie."],["02","Online profiel","Permanent online en vindbaar per provincie, gemeente en sector."],["03","Social media","Een publicatie per jaar op onze social media."],["04","Netwerk & events","Netwerkevents waar je andere ondernemers ontmoet."]];
const pillars=()=>PILLARS.map((p,i)=>`<article class="prow rv" style="--d:${i*70}ms"><span class="n">${p[0]}</span><h3>${p[1]}</h3><p>${p[2]}</p></article>`).join("");
function evCard(e,i=0){const [w,h]=[3,2];return `<a class="evc rv" href="#/event/${e.slug}" data-vt-host data-ek="${e.date}" style="--d:${(i%2)*70}ms"><div class="ph" data-vt="e-${e.slug}" style="aspect-ratio:${w}/${h}"><img src="${src(e.cover)}" alt="" width="900" height="600" loading="lazy" decoding="async"></div><div class="body"><time datetime="${e.date}">${DTF.format(pd(e.date))}</time><h3>${esc(e.title)}</h3><p>${esc(e.place)}</p><small>${e.photoCount?e.photoCount+" foto's":""}${e.photoCount&&e.video?" · ":""}${e.video?"aftermovie":""}</small></div></a>`}
function upcBlock(e,i=0){const d=pd(e.date);return `<article class="solid upc rv" data-ek="${e.date}" style="--d:${i*70}ms"><div class="dbig" aria-hidden="true"><b>${d.getDate()}</b><span>${MSF.format(d).replace(".","")}</span></div><div><h3>${esc(e.title)}</h3><p><time datetime="${e.date}">${DTF.format(d)}</time> · ${esc(e.place)}</p><a href="#/contact">Meer info aanvragen</a></div></article>`}
const cleanUrl=u=>{try{const x=new URL(String(u).replace(/&#038;/g,"&"));["fbclid","utm_id","utm_source","utm_medium","utm_campaign"].forEach(k=>x.searchParams.delete(k));return x.href}catch{return ""}};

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
  if(!append){grid.innerHTML=res.length?vis.map(card).join(""):`<div class="empty"><p>Geen ${word[1]} gevonden voor deze zoekopdracht.</p><button class="btn clear" type="button">Filters wissen</button></div>`}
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

/* ---------- mapa de Flandes (posiciones aproximadas por provincia/municipio) ---------- */
const K=426,PX=l=>(l-2.5)*.63*K,PY=b=>(51.55-b)*K;
const J={1:[3.50,51.31],2:[3.58,50.74],3:[4.17,51.30],4:[4.15,51.00],5:[3.98,50.74],6:[5.03,51.04],7:[5.12,50.76],8:[5.24,51.40],0:[2.55,51.09]};
const CH={coast:[J[0],[2.90,51.23],[3.22,51.35],[3.37,51.37],[3.45,51.33],J[1]],WO:[J[1],[3.50,51.17],[3.43,51.04],[3.52,50.95],[3.60,50.85],J[2]],
 sWVL:[J[2],[3.40,50.76],[3.30,50.76],[3.12,50.79],[2.95,50.80],[2.88,50.85],[2.73,50.87],[2.60,50.95],J[0]],
 nOVL:[J[1],[3.55,51.30],[3.78,51.27],[3.97,51.23],J[3]],OA:[J[3],[4.20,51.15],J[4]],BO:[J[4],[4.12,50.93],[4.12,50.85],[4.02,50.79],J[5]],sOVL:[J[5],[3.85,50.76],[3.70,50.75],J[2]],
 nANT:[J[3],[4.24,51.38],[4.43,51.47],[4.75,51.49],[5.10,51.47],J[8]],AL:[J[8],[5.20,51.28],[5.14,51.15],J[6]],AB:[J[6],[4.80,51.03],[4.60,51.02],[4.45,50.995],[4.30,51.00],J[4]],
 nLIM:[J[8],[5.45,51.30],[5.65,51.22],[5.80,51.10],[5.75,50.95],[5.68,50.80],[5.55,50.76],[5.30,50.76],J[7]],LB:[J[6],[5.07,50.97],[5.12,50.88],J[7]],
 sBRA:[J[7],[4.93,50.73],[4.70,50.72],[4.52,50.74],[4.35,50.76],[4.24,50.74],[4.10,50.73],J[5]]};
const rv=a=>[...a].reverse(),cat=(...c)=>c.flatMap((x,i)=>i?x.slice(1):x);
const PROV={
 "west-vlaanderen":{label:"West-Vlaanderen",lab:[3.0,51.02],pts:cat(CH.coast,CH.WO,CH.sWVL)},
 "oost-vlaanderen":{label:"Oost-Vlaanderen",lab:[3.86,51.17],pts:cat(CH.nOVL,CH.OA,CH.BO,CH.sOVL,rv(CH.WO))},
 "antwerpen":{label:"Antwerpen",lab:[4.65,51.30],pts:cat(CH.nANT,CH.AL,CH.AB,rv(CH.OA))},
 "limburg":{label:"Limburg",lab:[5.50,51.14],pts:cat(CH.nLIM,rv(CH.LB),rv(CH.AL))},
 "brabant":{label:"Vlaams-Brabant",lab:[4.75,50.88],pts:cat(rv(CH.AB),CH.LB,CH.sBRA,rv(CH.BO))},
 "henegouwen":{label:"Henegouwen",lab:[3.75,50.66],pts:[J[2],[3.70,50.75],[3.85,50.76],J[5],[3.98,50.60],[3.45,50.60],[3.40,50.76]],hen:true}};
const BRU=Array.from({length:14},(_,i)=>[4.36+.12*Math.cos(i/14*6.283),50.85+.06*Math.sin(i/14*6.283)]);
const MUN={aalst:[4.04,50.94],brakel:[3.74,50.80],deinze:[3.53,50.98],denderleeuw:[4.07,50.89],destelbergen:[3.80,51.05],"erpe-mere":[3.97,50.93],evergem:[3.70,51.11],gent:[3.72,51.05],geraardsbergen:[3.88,50.79],herzele:[3.88,50.89],lede:[3.98,50.97],liedekerke:[4.08,50.87],lierde:[3.83,50.83],lokeren:[3.99,51.10],melle:[3.80,50.99],merelbeke:[3.74,50.99],ninove:[4.02,50.83],oosterzele:[3.82,50.95],oudenaarde:[3.61,50.85],ronse:[3.60,50.76],"sint-lievens-houtem":[3.87,50.93],"sint-martens-latem":[3.63,51.02],"sint-niklaas":[4.14,51.17],waasmunster:[4.07,51.10],wachtebeke:[3.87,51.17],welle:[4.00,50.90],wetteren:[3.88,51.00],zottegem:[3.81,50.87],"sint-gilles-waas":[4.12,51.22],
 anzegem:[3.47,50.83],ardooie:[3.20,51.00],beernem:[3.33,51.13],bredene:[2.97,51.24],brugge:[3.22,51.21],"de-haan":[3.03,51.27],"de-panne":[2.59,51.08],hooglede:[3.08,50.98],ieper:[2.89,50.85],knokke:[3.30,51.33],kortrijk:[3.26,50.83],kuurne:[3.28,50.85],lauwe:[3.20,50.80],oostende:[2.92,51.22],oostrozebeke:[3.35,50.93],roeselare:[3.12,50.95],torhout:[3.10,51.07],veurne:[2.67,51.07],
 ekeren:[4.42,51.28],kontich:[4.45,51.13],olmen:[5.06,51.19],"oud-turnhout":[5.0,51.32],schilde:[4.58,51.24],schoten:[4.50,51.25],
 boortmeerbeek:[4.57,50.97],haacht:[4.64,50.98],herne:[4.05,50.76],leefdaal:[4.58,50.82],londerzeel:[4.31,50.98],"londerzeel-oost-vlaanderen":[4.31,50.98],oetingen:[4.10,50.80],overijse:[4.53,50.77],
 genk:[5.50,50.97],hasselt:[5.34,50.93],"heusden-zolder":[5.29,51.03],"houthalen-helchteren":[5.37,51.03],lummen:[5.20,50.98],"sint-truiden":[5.19,50.82],zonhoven:[5.38,50.99],vloesberg:[3.73,50.70]};
function MapView(root,svg,tip,dir){
 let pts=[],world,dots={};
 const proj=a=>a.map(([l,b])=>[PX(l),PY(b)]),pstr=a=>proj(a).map(p=>p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
 const bbox={};for(const k in PROV){const a=proj(PROV[k].pts);bbox[k]=[Math.min(...a.map(p=>p[0])),Math.min(...a.map(p=>p[1])),Math.max(...a.map(p=>p[0])),Math.max(...a.map(p=>p[1]))]}
 function build(){
  const mob=mqMob.matches?1.5:1,groups={};
  PEOPLE.forEach(p=>{const k=p.municipalitySlug||(p.provinceSlug?"~"+p.provinceSlug:"");if(!k)return;(groups[k]=groups[k]||{k,prov:p.provinceSlug,label:p.municipality||PROV[p.provinceSlug]?.label+" (gemeente onbekend)",n:0}).n++});
  pts=Object.values(groups).map(g=>{let x,y;if(g.k[0]==="~"){const l=PROV[g.prov].lab;x=PX(l[0]);y=PY(l[1])+16}else if(MUN[g.k]){x=PX(MUN[g.k][0]);y=PY(MUN[g.k][1])}else{console.warn("sin coordenada",g.k);return null}
   return{...g,ox:x,oy:y,x,y,r:(5.5+Math.sqrt(g.n)*2)*mob}}).filter(Boolean);
  for(let it=0;it<200;it++)for(let i=0;i<pts.length;i++){const a=pts[i];a.x+=(a.ox-a.x)*.008;a.y+=(a.oy-a.y)*.008;for(let j=i+1;j<pts.length;j++){const b=pts[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,m=a.r+b.r+2;if(d<m){const f=(m-d)/2/d;a.x-=dx*f;a.y-=dy*f;b.x+=dx*f;b.y+=dy*f}}}
  svg.innerHTML=`<g class="world"><g>${Object.entries(PROV).map(([k,p])=>`<polygon class="prov ${p.hen?"hen":""}" data-p="${k}" points="${pstr(p.pts)}" ${p.hen?"":`tabindex="-1"`}><title>${esc(p.label)}</title></polygon>`).join("")}<polygon class="prov bru" points="${pstr(BRU)}"><title>Brussel</title></polygon>${Object.entries(PROV).map(([k,p])=>`<text class="plab" x="${PX(p.lab[0]).toFixed(1)}" y="${PY(p.lab[1]).toFixed(1)}">${esc(p.label)}</text>`).join("")}</g><g class="dg map-in">${pts.map((p,i)=>`<g class="dotg" data-k="${p.k}" role="button" tabindex="0" style="--i:${i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><circle class="pulse" r="${p.r}"/><circle class="dot ${p.k[0]==="~"?"pv":""}" r="${p.r}"/><circle class="hit" r="${Math.max(p.r,14)}"/><text class="mlab ${p.n>=3?"big":""}" x="${p.r+4}" y="4">${esc(p.k[0]==="~"?"":p.label)}</text></g>`).join("")}</g></g>`;
  world=$(".world",svg);dots={};$$(".dotg",svg).forEach(g=>dots[g.dataset.k]=g);setTimeout(()=>$(".dg",svg)?.classList.remove("map-in"),1800);sync(dir.filtered(),dir.S)}
 function sync(res,S){
  const c={};res.forEach(p=>{const k=p.municipalitySlug||(p.provinceSlug?"~"+p.provinceSlug:"");c[k]=(c[k]||0)+1});
  pts.forEach(p=>{const g=dots[p.k],n=c[p.k]||0;g.classList.toggle("dim",!n);g.classList.toggle("sel",S.mun===p.k);const t=SHOW_COUNTS?`${p.label}: ${n===p.n?p.n:n+" van "+p.n} ${p.n===1?"ondernemer":"ondernemers"}`:p.label;g.setAttribute("aria-label",t);g.dataset.tip=t});
  $$(".prov[data-p]",svg).forEach(e=>e.classList.toggle("on",e.dataset.p===S.prov));
  let tr="none";svg.classList.toggle("zoomed",!!S.prov);
  if(S.prov&&bbox[S.prov]){const[a,b,c2,d]=bbox[S.prov],z=Math.min(900/(c2-a+80),430/(d-b+60),2.4);tr=`translate(${(450-z*(a+c2)/2).toFixed(1)}px,${(215-z*(b+d)/2).toFixed(1)}px) scale(${z.toFixed(3)})`}
  world.style.transform=tr}
 function hot(k){Object.values(dots).forEach(g=>g.classList.toggle("hot",g.dataset.k===k&&!!k))}
 function showTip(g){const r=g.getBoundingClientRect(),w=root.getBoundingClientRect();tip.textContent=g.dataset.tip;tip.style.left=(r.left+r.width/2-w.left)+"px";tip.style.top=(r.top-w.top)+"px";tip.classList.add("on")}
 svg.addEventListener("click",e=>{const g=e.target.closest(".dotg"),S=dir.S;
  if(g){const k=g.dataset.k;if(k[0]==="~"){const p=k.slice(1);dir.set({prov:S.prov===p&&!S.mun?"":p,mun:""})}else dir.set(S.mun===k?{mun:""}:{mun:k,prov:groupsProv(k)})}
  else{const p=e.target.closest(".prov[data-p]");if(p&&!PROV[p.dataset.p].hen)dir.set({prov:S.prov===p.dataset.p?"":p.dataset.p,mun:""})}});
 const groupsProv=k=>pts.find(p=>p.k===k)?.prov||"";
 svg.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList?.contains("dotg")){e.preventDefault();e.target.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
 svg.addEventListener("mouseover",e=>{const g=e.target.closest(".dotg");if(g){showTip(g);$$(".card.hl").forEach(c=>c.classList.remove("hl"));if(!g.dataset.k.startsWith("~"))$$(`.card[data-mun="${g.dataset.k}"]`,$("#dir-o")).forEach(c=>c.classList.add("hl"))}});
 svg.addEventListener("mouseout",e=>{if(e.target.closest(".dotg")){tip.classList.remove("on");$$(".card.hl").forEach(c=>c.classList.remove("hl"))}});
 svg.addEventListener("focusin",e=>{const g=e.target.closest?.(".dotg");if(g)showTip(g)});svg.addEventListener("focusout",()=>tip.classList.remove("on"));
 mqMob.addEventListener("change",build);
 return{build,sync,hot}}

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
 $("#upcs").innerHTML=up.map(upcBlock).join("");$("#evpast").innerHTML=past.map(evCard).join("");
 $("#hagenda").innerHTML=up.map(upcBlock).join("")+past.slice(0,2).map(evCard).join("");
 calCur=pd(up[0].date);calCur.setDate(1);renderCal();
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
 const p=BY[r.slug],res=dirO.filtered(),ord=res.some(x=>x.slug===p.slug)?res:dirO.list,i=ord.indexOf(p),web=cleanUrl(p.website),C=COMPOF[p.slug],POD=PODCAST[p.slug],isP=PARTNERS.includes(p);
 detailGal=((C?C.gallery:p.gallery)||[]).map((s,k)=>({src:s,alt:`${(C||p).name} — foto ${k+1}`}));
 v.innerHTML=`<div class="wrap detail"><a class="back" href="#/${isP?"partners":"ondernemers"}" data-back="${isP?"partners":"ondernemers"}">← Terug naar het overzicht</a><div class="dgrid">${photo(p,true,true)}<div class="dtxt">${isP?'<p class="badge">Partner · Business Club</p>':""}<p class="kick">${esc(p.sector)}</p><h1 tabindex="-1">${esc(p.name)}</h1><p class="sub">// ${esc(p.subtitle)}</p>
 <div class="pills"><button class="pill" data-f="sec" data-v="${p.sectorSlug}">${esc(p.sector)}</button>${p.province?`<button class="pill plain" data-f="prov" data-v="${p.provinceSlug}">${esc(p.province)}</button>`:""}${p.municipality?`<button class="pill plain" data-f="mun" data-v="${p.municipalitySlug}">${esc(p.municipality)}</button>`:""}</div>
 <div class="bio">${p.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div><div class="dbtns">${web?`<a class="btn gold mag" href="${esc(web)}" target="_blank" rel="noopener">Bezoek de website <i class="ar">↗</i></a>`:""}<a class="btn mag" href="#/${isP?"word-partner":"word-lid"}">Word ${isP?"partner":"member"} <i class="ar">→</i></a></div>
 ${C||POD?`<nav class="ptabs" aria-label="Op dit profiel">${C?'<a href="#reportage" data-sc>Reportage</a>':""}${POD?'<a href="#podcast" data-sc>Podcast</a>':""}</nav>`:""}</div></div>
 ${C?`<section class="ext rv" id="reportage"><div class="head"><div><p class="kick">Reportage · Onderneming</p><h2>${esc(C.name)}</h2><p class="sub">// ${esc(C.subtitle)}</p></div>${hostOf(C.website)?`<a class="btn mag" href="${esc(cleanUrl(C.website))}" target="_blank" rel="noopener">${esc(hostOf(C.website))} <i class="ar">↗</i></a>`:""}</div><div class="extg">${photo(C,true)}<div class="bio">${C.bio.map(t=>`<p>${esc(t)}</p>`).join("")}</div></div>${detailGal.length?galHtml(detailGal):""}</section>`:detailGal.length?galHtml(detailGal):""}
 ${POD?`<section class="ext rv" id="podcast"><div class="head"><div><p class="kick">Podcast</p><h2>${esc(POD.t)}</h2></div></div><div class="pod glass"><button class="playb" type="button" aria-label="Afspelen (voorbeeld)" disabled><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg></button><div><p>${esc(POD.d)}</p><div class="wave" aria-hidden="true">${Array.from({length:42},(_,n)=>`<i style="--h:${20+Math.abs(Math.sin(n*1.7)*60)|0}%"></i>`).join("")}</div><small>${POD.len} · voorbeeldweergave</small></div></div></section>`:""}
 ${navPN(ord,i,x=>({h:href(x),t:x.name}))}</div>`;return p.name}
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
 try{const j=u=>fetch(u).then(r=>r.ok?r.json():Promise.reject());[D,DIMS]=await Promise.all([j("../../shared/directory.json"),j("dims.json").catch(()=>({}))])}
 catch{$("#v-home").innerHTML='<div class="wrap vhead"><h1>Gegevens niet beschikbaar</h1><p class="lead">De ondernemersgegevens konden niet geladen worden. Open deze pagina via een webserver.</p></div>';return}
 PEOPLE=D.people.filter(p=>p.kind==="ondernemer");COMP=D.people.filter(p=>p.kind==="onderneming");D.people.forEach(p=>BY[p.slug]=p);D.events.forEach(e=>EVBY[e.slug]=e);
 ALLEV=[...D.upcoming.map(e=>({...e,up:true})),...D.events.map(e=>({...e,up:false}))];
 PARTNERS=["gunther-de-vleeshouwer","rob-simons","tom-noyez","niels-van-rijsselberghe","anja-de-mil","tanja-de-loore","dimitri-maes","saskia-monseur"].map(s=>BY[s]).filter(Boolean);
 history.scrollRestoration="manual";history.replaceState({i:0},"",location.href);trail[0]=location.hash;
 COMP.forEach(c=>{const p=PEOPLE.find(x=>hostOf(x.website)&&hostOf(x.website)===hostOf(c.website));if(p)COMPOF[p.slug]=c});
 $("#hchoose").innerHTML=choose().replace(/ rv/g,"");$("#hchoose2").innerHTML=$("#cchoose").innerHTML=choose();heroVideo();
 const feat=[...PEOPLE.filter(p=>p.featured),...PEOPLE].filter((p,i,a)=>!PARTNERS.includes(p)&&a.indexOf(p)===i).slice(0,8);
 $("#hfeat").innerHTML=feat.map(card).join("");$("#hfounder").innerHTML=$("#v-founder .founder").outerHTML;
 $("#hpillars").innerHTML=$("#cpillars").innerHTML=pillars();
 const pc=PARTNERS.map((p,i)=>`<a class="glass pcard rv" href="${href(p)}" data-vt-host style="--d:${(i%3)*70}ms">${photo(p)}<div class="body"><span class="co">${esc(p.subtitle)}</span><h3>${esc(p.name)}</h3></div></a>`).join("")+`<a class="glass pcard cta rv" href="#/word-partner"><div class="body"><span class="co">Business Club</span><h3>Jouw bedrijf hier?</h3><p>Word partner en toon je bedrijf én je gezicht op het platform.</p><span class="btn gold">Word partner <i class="ar">→</i></span></div></a>`;
 $("#pcards").innerHTML=pc;$("#hpartners").innerHTML=pc;
 $("#faq").innerHTML=D.faq.map(f=>`<details class="solid rv"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
 let mv;
 dirO=Directory("ondernemer",$("#dir-o-filters"),$("#dir-o"),{onChange:(res,S)=>mv&&mv.sync(res,S),onHover:k=>mv&&mv.hot(k)});
 mv=MapView($("#mapbox"),$("#map"),$("#tip"),dirO);mv.build();
 buildAgenda();setTab("apply");
 $$(".view").forEach(v=>observe(v));
 route(location.hash,{initial:true});
 $("#hd").classList.remove("hide");setNav(cur);
 document.documentElement.dataset.ready="1"}
boot();

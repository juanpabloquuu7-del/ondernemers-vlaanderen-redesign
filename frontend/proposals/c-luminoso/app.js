(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function U(p){return '../../'+p}
var rmq=matchMedia('(prefers-reduced-motion: reduce)');function RM(){return rmq.matches}
var fine=matchMedia('(hover:hover) and (pointer:fine)');
var DATA={people:[],events:[],upcoming:[],faq:[],provinces:[],sectors:[]},DIMS={},P={partners:[],testimonials:[]};
var byKind={ondernemer:[],onderneming:[]};

/* ---------- one shared rAF loop ---------- */
var tasks=[],raf=0;
function schedule(fn){if(tasks.indexOf(fn)<0)tasks.push(fn);if(!raf)raf=requestAnimationFrame(loop)}
function loop(t){raf=0;tasks=tasks.filter(function(fn){return fn(t)!==false});if(tasks.length)raf=requestAnimationFrame(loop)}

/* ---------- reveal + counters (single IntersectionObserver) ---------- */
var seen=new WeakSet();
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){
  var i=0;es.forEach(function(e){
    if(!e.isIntersecting)return;var t=e.target;io.unobserve(t);
    t.style.setProperty('--d',Math.min(i++,5)*70+'ms');
    if(t.hasAttribute('data-count'))countUp(t);else t.classList.add('in');
  });
},{threshold:.12,rootMargin:'0px 0px -5% 0px'}):null;
function observe(root){
  $$('.rv,[data-count]',root).forEach(function(el){
    if(seen.has(el))return;seen.add(el);
    if(!io){el.classList.add('in');if(el.hasAttribute('data-count'))el.textContent=el.dataset.count;return}
    io.observe(el);
  });
}
function countUp(el){
  var to=+el.dataset.count;
  if(RM()){el.textContent=to;return}
  var t0=0,dur=1600;el.textContent='0';
  schedule(function(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur);el.textContent=Math.round(to*(p>=1?1:1-Math.pow(2,-10*p)));return p<1});
}

/* ---------- data ---------- */
function fmtD(iso){var d=new Date(iso+'T12:00:00');return {day:d.getDate(),mon:d.toLocaleDateString('nl-BE',{month:'short'}).replace('.',''),y:d.getFullYear()}}
function dim(path,def){return DIMS[path]||def}
function prep(){
  DATA.people.forEach(function(p,i){p.idx=i+1;byKind[p.kind].push(p)});
  P.sector={};DATA.sectors.forEach(function(s){P.sector[s.slug]=s.label});
}

/* ---------- cards ---------- */
function loc(p){return [p.municipality,p.province].filter(Boolean).join(', ')}
function card(p,fresh){
  var co=p.kind==='onderneming',d=dim(p.photo.thumb,co?[900,600]:[480,720]);
  return '<a class="frame rv" href="#/'+p.kind+'/'+esc(p.slug)+'" data-slug="'+esc(p.slug)+'"><span class="ph '+(co?'r32':'r23')+'"><img src="'+esc(U(p.photo.thumb))+'" width="'+d[0]+'" height="'+d[1]+'" alt="'+(co?'Foto van ':'Portret van ')+esc(p.name)+'" loading="lazy" decoding="async"></span><span class="no">'+(co?'ONDERNEMING ':'N° ')+String(p.idx).padStart(3,'0')+'</span><strong>'+esc(p.name)+'</strong><span class="r">'+esc(p.subtitle)+'</span><span class="loc">'+esc(loc(p))+'</span></a>';
}

/* ---------- directories ---------- */
var S={ondernemer:{q:'',prov:'',gem:'',sec:'',shown:24},onderneming:{q:'',prov:'',gem:'',sec:'',shown:24}};
var L={ondernemer:{one:'ondernemer',many:'ondernemers',h:'Ondernemers',kick:'Directory',lede:'Een contactblad van het netwerk. Klik op een portret voor het volledige profiel.',q:'Zoek een ondernemer',route:'ondernemers'},
       onderneming:{one:'onderneming',many:'ondernemingen',h:'Ondernemingen',kick:'Bedrijven',lede:'Vlaamse ondernemingen met een eigen bedrijfsreportage.',q:'Zoek een onderneming',route:'ondernemingen'}};
function filtered(kind){
  var s=S[kind],q=norm(s.q);
  return byKind[kind].filter(function(p){return (!s.prov||p.provinceSlug===s.prov)&&(!s.gem||p.municipalitySlug===s.gem)&&(!s.sec||p.sectorSlug===s.sec)&&(!q||norm(p.name+' '+p.subtitle+' '+p.municipality).indexOf(q)>-1)});
}
function provOpts(kind){
  var present={};byKind[kind].forEach(function(p){present[p.provinceSlug]=1});
  return DATA.provinces.filter(function(p){return present[p.slug]});
}
function gemOpts(kind,prov){
  var present={};byKind[kind].forEach(function(p){if(p.provinceSlug===prov)present[p.municipalitySlug]=1});
  var pr=DATA.provinces.filter(function(x){return x.slug===prov})[0];
  return pr?pr.municipalities.filter(function(m){return present[m.slug]}):[];
}
function buildDir(kind){
  var l=L[kind],root=$('#v-'+l.route);
  root.innerHTML='<section><div class="wrap"><p class="kick">'+l.kick+'</p><h1 tabindex="-1" data-focus>'+(kind==='ondernemer'?'De <em>ondernemers</em>.':'De <em>ondernemingen</em>.')+'</h1><p class="lede">'+l.lede+'</p>'+
  '<div class="filters" style="margin-top:36px" role="search">'+
  '<label class="q">'+l.q+'<input type="search" data-f="q" autocomplete="off" placeholder="Naam, beroep of gemeente"></label>'+
  '<label>Provincie<select data-f="prov"><option value="">Alle provincies</option>'+provOpts(kind).map(function(p){return '<option value="'+p.slug+'">'+esc(p.label)+'</option>'}).join('')+'</select></label>'+
  '<label>Gemeente<select data-f="gem" disabled><option value="">Alle gemeenten</option></select></label>'+
  '<label>Sector<select data-f="sec"><option value="">Alle sectoren</option>'+DATA.sectors.map(function(s){return '<option value="'+s.slug+'">'+esc(s.label)+'</option>'}).join('')+'</select></label>'+
  '<button class="btn ghost" type="button" data-clear disabled>Filters wissen</button></div>'+
  '<p class="count" aria-live="polite"></p><div class="sheet'+(kind==='onderneming'?' co':'')+'"></div><div class="more"><button class="btn ghost" type="button" data-more>Meer laden</button></div></div></section>';
  function on(e){
    var f=e.target.dataset.f;if(!f)return;var s=S[kind];s[f]=e.target.value;s.shown=24;
    if(f==='prov'){s.gem='';fillGem(kind)}
    if(f==='q'){clearTimeout(on.t);on.t=setTimeout(function(){paint(kind)},140)}else paint(kind);
  }
  root.addEventListener('input',on);
  root.addEventListener('click',function(e){
    if(e.target.closest('[data-clear]')){var s=S[kind];s.q=s.prov=s.gem=s.sec='';s.shown=24;$$('[data-f]',root).forEach(function(i){i.value=''});fillGem(kind);paint(kind)}
    if(e.target.closest('[data-more]')){more(kind)}
  });
  root.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.dataset.f==='q')e.preventDefault()});
  paint(kind);
}
function fillGem(kind){
  var root=$('#v-'+L[kind].route),sel=$('[data-f=gem]',root),s=S[kind],o=s.prov?gemOpts(kind,s.prov):[];
  sel.innerHTML='<option value="">Alle gemeenten</option>'+o.map(function(m){return '<option value="'+m.slug+'">'+esc(m.label)+'</option>'}).join('');
  sel.disabled=!s.prov;sel.value=s.gem;
}
function paint(kind){
  var root=$('#v-'+L[kind].route),s=S[kind],list=filtered(kind),l=L[kind];
  var sheet=$('.sheet',root);
  sheet.innerHTML=list.length?list.slice(0,s.shown).map(function(p){return card(p,true)}).join(''):'<p class="empty">Geen '+l.many+' gevonden voor deze zoekopdracht. Pas je filters aan of wis ze.</p>';
  $('.count',root).textContent=list.length+' '+(list.length===1?l.one:l.many)+(list.length>s.shown?' · '+s.shown+' getoond':'');
  var m=$('[data-more]',root);m.hidden=list.length<=s.shown;m.textContent='Meer laden ('+Math.max(0,list.length-s.shown)+' resterend)';
  $('[data-clear]',root).disabled=!(s.q||s.prov||s.gem||s.sec);
  observe(sheet);
}
function more(kind){
  var root=$('#v-'+L[kind].route),s=S[kind],list=filtered(kind),from=s.shown;s.shown+=24;
  var sheet=$('.sheet',root);
  sheet.insertAdjacentHTML('beforeend',list.slice(from,s.shown).map(function(p){return card(p,true)}).join(''));
  $('.count',root).textContent=list.length+' '+L[kind].many+(list.length>s.shown?' · '+s.shown+' getoond':'');
  var m=$('[data-more]',root);m.hidden=list.length<=s.shown;m.textContent='Meer laden ('+Math.max(0,list.length-s.shown)+' resterend)';
  observe(sheet);
  var f=$('.frame:nth-child('+(from+1)+')',sheet);if(f)f.focus({preventScroll:true});
}

/* ---------- home ---------- */
var FEAT=['christiaan-van-bignoot','michele-thissen','rob-simons'];
function home(){
  var feat=FEAT.map(function(s){return DATA.people.filter(function(p){return p.slug===s})[0]}).filter(Boolean);
  var rest=DATA.people.filter(function(p){return p.featured&&FEAT.indexOf(p.slug)<0});
  feat=feat.concat(rest).slice(0,4);
  $('#home-feat').innerHTML=feat.map(function(p){return card(p)}).join('');
  $('#home-co').innerHTML=byKind.onderneming.map(function(p){return card(p)}).join('');
  $('#home-up').innerHTML=DATA.upcoming.map(upRow).join('');
  var c=$('#c-ond');c.dataset.count=byKind.ondernemer.length;c.textContent=c.dataset.count;
  c=$('#c-ev');c.dataset.count=DATA.events.length+DATA.upcoming.length;c.textContent=c.dataset.count;
  c=$('#c-par');c.dataset.count=P.partners.length;c.textContent=c.dataset.count;
  $('#pillars-home').innerHTML=$('#pillars-concept').innerHTML=pillars();
  mosaic();
}
function pillars(){
  var a=[['Artistiek portret','Een artistiek portret in je werkoutfit, met een voorwerp uit jouw vak. In studio The Spot in Zottegem of op jouw locatie.'],['Online profiel','Een permanent online profiel, vindbaar per provincie, gemeente en sector.'],['Social media','Een jaarlijkse publicatie op onze sociale media.'],['Netwerk & events','Uitnodigingen voor netwerkevents met andere ondernemers en partners.']];
  return a.map(function(x,i){return '<div class="pillar rv"><b>0'+(i+1)+'</b><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></div>'}).join('');
}
function upRow(e){var d=fmtD(e.date);return '<article class="up rv"><time datetime="'+esc(e.date)+'"><b>'+d.day+'</b><span>'+esc(d.mon)+' '+d.y+'</span></time><div><h3>'+esc(e.title)+'</h3><p>'+esc(e.place)+'</p></div></article>'}
function mosaic(){
  var ppl=byKind.ondernemer.slice(0,12);
  function t(i,second){var p=ppl[i];return '<div class="tile p"><img src="'+esc(U(p.photo.thumb))+'" width="480" height="720" alt=""'+(second?' loading="lazy"':'')+' decoding="async"></div>'}
  function c(x,s){return '<div class="tile '+x+'"></div>'}
  var cols=[[0,'gold s',4,8,'ivory w'],['ivory w',1,5,'gold s',9],[2,6,'ivory s',10,'gold w']];
  var html=cols.map(function(col,ci){
    var mk=function(sec){return '<div class="mgrp"'+(sec?' aria-hidden="true"':'')+'>'+col.map(function(x){return typeof x==='number'?t(x,sec):c(x)}).join('')+'</div>'};
    return '<div class="mcol">'+mk(0)+mk(1)+'</div>';
  }).join('');
  $('#mosaic').innerHTML=html;
}

/* ---------- agenda / events ---------- */
function evCard(e){
  var d=dim(e.cover,[900,600]);
  return '<a class="evc rv" href="#/event/'+esc(e.slug)+'" data-slug="'+esc(e.slug)+'"><span class="ph r32"><img src="'+esc(U(e.cover))+'" width="'+d[0]+'" height="'+d[1]+'" alt="Sfeerbeeld van '+esc(e.title)+'" loading="lazy" decoding="async"></span><div><small>'+esc(e.dateLabel)+'</small><h3>'+esc(e.title)+'</h3><p>'+esc(e.place)+'</p><span class="cnt">'+e.photoCount+' foto’s'+(e.video?' · aftermovie':'')+'</span></div></a>';
}
function agenda(){
  $('#ag-up').innerHTML=DATA.upcoming.map(upRow).join('');
  $('#ag-past').innerHTML=DATA.events.map(evCard).join('');
  $('#faq').innerHTML=DATA.faq.map(function(f,i){return '<details><summary>'+esc(f.q)+'</summary><div class="ans">'+esc(f.a)+'</div></details>'}).join('');
}

/* ---------- partners / proof ---------- */
function ex(t){t=String(t||'').trim();if(/[.!?…”"]$/.test(t))return t;var k=Math.max(t.lastIndexOf('. '),t.lastIndexOf('! '),t.lastIndexOf('? '));if(k>50)return t.slice(0,k+1);return t.slice(0,t.lastIndexOf(' ')).replace(/[\s,;:–-]+$/,'')+'…'}
function im(i,alt,cls,lazy){return '<img'+(cls?' class="'+cls+'"':'')+' src="'+esc(i.url)+'" width="'+i.width+'" height="'+i.height+'" alt="'+esc(alt)+'"'+(lazy?' loading="lazy"':'')+'>'}
function partners(){
  var club=P.partners.filter(function(p){return p.tier==='club'}),rest=P.partners.filter(function(p){return p.tier!=='club'});
  function pc(p,big){return '<article class="pc rv'+(big?' big':'')+'">'+(p.portrait?im(p.portrait,'Portret van '+(p.person||p.name),'pt',true):'<div>'+im(p.logo,p.name,'lg',true)+'</div>')+'<div>'+(p.portrait?im(p.logo,p.name,'lg',true):'')+'<small>'+(big?'Business Club':'Partner')+'</small><h3>'+esc(p.name)+'</h3>'+(p.person?'<p class="who">'+esc(p.person)+'</p>':'')+(p.bio?'<p>'+esc(ex(p.bio))+'</p>':'')+'</div></article>'}
  $('#club').innerHTML=club.map(function(p){return pc(p,true)}).join('');
  $('#partners-rest').innerHTML=rest.map(function(p){return pc(p,false)}).join('');
  $('#proof-logos').innerHTML=P.partners.map(function(p){return im(p.logo,p.name,'',false)}).join('');
  var t=P.testimonials.filter(function(t){return !/^Placeholder/i.test(t.quote)})[0],q=$('#quote');
  q.hidden=!t;if(t)q.innerHTML='“'+esc(t.quote)+'”<cite>'+esc(t.name)+' · '+esc(t.company)+'</cite>';
}

/* ---------- gallery (justified rows, lightbox) ---------- */
function gallery(paths,alt){
  return '<div class="gal" data-gal>'+paths.map(function(p,i){var d=dim(p,[1400,933]);return '<button type="button" class="g" data-i="'+i+'" style="--r:'+(d[0]/d[1]).toFixed(4)+'" aria-label="Foto '+(i+1)+' van '+paths.length+' vergroten"><span class="ph"><img src="'+esc(U(p))+'" width="'+d[0]+'" height="'+d[1]+'" alt="'+esc(alt)+' foto '+(i+1)+'" loading="lazy" decoding="async"></span></button>'}).join('')+'</div>';
}
var galObs=null;
function layoutGal(g){
  var items=$$('.g',g),w=g.clientWidth;if(!w||!items.length)return;
  var H=w<600?150:w<1000?190:220,rs=items.map(function(it){return +it.style.getPropertyValue('--r')}),tot=rs.reduce(function(a,b){return a+b},0);
  var n=Math.min(items.length,Math.max(1,Math.round(tot*H/w)));
  var target=tot/n,N=items.length,pre=[0];rs.forEach(function(r,i){pre.push(pre[i]+r)});
  var dp=[],cut=[];for(var k=0;k<=n;k++){dp.push([]);cut.push([])}
  for(var i=0;i<=N;i++){dp[0][i]=i?Infinity:0}
  for(k=1;k<=n;k++)for(i=0;i<=N;i++){dp[k][i]=Infinity;for(var j=0;j<i;j++){var c=dp[k-1][j]+Math.pow(pre[i]-pre[j]-target,2);if(c<dp[k][i]){dp[k][i]=c;cut[k][i]=j}}}
  var rows=[],e=N;for(k=n;k>=1;k--){var st=cut[k][e];rows.unshift(items.slice(st,e));e=st}
  var key=rows.map(function(r){return r.length}).join(',');if(g.dataset.key===key)return;g.dataset.key=key;
  var frag=document.createDocumentFragment();rows.forEach(function(r){var d=document.createElement('div');d.className='grow';r.forEach(function(it){d.appendChild(it)});frag.appendChild(d)});
  g.innerHTML='';g.appendChild(frag);
}
function initGal(root,paths){
  var g=$('[data-gal]',root);if(!g)return;
  layoutGal(g);
  if('ResizeObserver' in window){galObs&&galObs.disconnect();galObs=new ResizeObserver(function(){var all=$$('.g',g);if(all.length)layoutGal(g)});galObs.observe(g)}
  g.addEventListener('click',function(e){var b=e.target.closest('.g');if(b)openLB(paths,+b.dataset.i,b)});
}
var lb=$('#lb'),stage=$('.lb-stage',lb),lbList=[],lbI=0,lbOpener=null,lbCur=null;
function lbShow(i,instant){
  lbI=(i+lbList.length)%lbList.length;
  var img=new Image();img.className='lb-img';img.alt='Foto '+(lbI+1)+' van '+lbList.length;img.draggable=false;img.src=U(lbList[lbI]);
  var old=lbCur;lbCur=img;stage.appendChild(img);
  requestAnimationFrame(function(){requestAnimationFrame(function(){img.classList.add('on')})});
  if(old){old.classList.remove('on');setTimeout(function(){old.remove()},300)}
  if(instant)img.classList.add('on');
  $('.lb-count',lb).textContent=(lbI+1)+' / '+lbList.length;
  [1,-1].forEach(function(d){var n=new Image();n.src=U(lbList[(lbI+d+lbList.length)%lbList.length])});
}
function openLB(list,i,opener){lbList=list;lbOpener=opener;stage.innerHTML='';lbCur=null;lbShow(i,true);lb.showModal();$('.lb-btn.x',lb).focus({preventScroll:true})}
$('.lb-btn.x',lb).onclick=function(){lb.close()};
$('.lb-btn.p',lb).onclick=function(){lbShow(lbI-1)};$('.lb-btn.n',lb).onclick=function(){lbShow(lbI+1)};
lb.addEventListener('close',function(){stage.innerHTML='';lbCur=null;if(lbOpener&&document.contains(lbOpener))lbOpener.focus({preventScroll:true})});
lb.addEventListener('click',function(e){if(e.target===lb||e.target===stage)lb.close()});
lb.addEventListener('keydown',function(e){if(e.key==='ArrowLeft'){lbShow(lbI-1)}else if(e.key==='ArrowRight'){lbShow(lbI+1)}});
(function(){ /* swipe: 1:1 finger tracking */
  var x0=0,dx=0,t0=0,id=null;
  stage.addEventListener('pointerdown',function(e){if(id!==null||e.pointerType==='mouse'&&e.button)return;id=e.pointerId;x0=e.clientX;dx=0;t0=e.timeStamp;try{stage.setPointerCapture(id)}catch(_){}if(lbCur)lbCur.style.transition='none'});
  stage.addEventListener('pointermove',function(e){if(e.pointerId!==id||!lbCur)return;dx=e.clientX-x0;lbCur.style.transform='translate3d('+dx+'px,0,0)'});
  function end(e){
    if(e.pointerId!==id)return;id=null;var v=Math.abs(dx)/Math.max(1,e.timeStamp-t0),cur=lbCur;
    if(cur){cur.style.transition='';cur.style.transform=''}
    if(Math.abs(dx)>70||(Math.abs(dx)>20&&v>.4)){lbShow(lbI+(dx<0?1:-1))}
    dx=0;
  }
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
})();

/* ---------- detail views ---------- */
var listRoute=null;
function ctxList(p){var l=filtered(p.kind);return l.indexOf(p)>-1?l:byKind[p.kind]}
function detailPerson(p){
  var co=p.kind==='onderneming',list=ctxList(p),i=list.indexOf(p),prev=list[(i-1+list.length)%list.length],next=list[(i+1)%list.length];
  var back=listRoute&&/^#\/(ondernemers|ondernemingen|)$/.test(listRoute)?listRoute:'#/'+L[p.kind].route;
  var d=dim(p.photo.full,co?[1400,933]:[1000,1499]);
  var chips=[p.sector&&'<span class="chip g">'+esc(p.sector)+'</span>',p.province&&'<span class="chip">'+esc(p.province)+'</span>',p.municipality&&'<span class="chip">'+esc(p.municipality)+'</span>'].concat((p.extras||[]).map(function(x){return '<span class="chip">'+(x==='podcast'?'Podcast':'Reportage')+'</span>'})).filter(Boolean).join('');
  var gal=co&&p.gallery&&p.gallery.length?'<div class="gal-wrap rv"><h2>Fotogalerij</h2>'+gallery(p.gallery,p.name)+'</div>':'';
  return {back:back,title:p.name,html:'<section><div class="wrap"><a class="btn ghost back" href="'+back+'" data-back><span class="arrow" aria-hidden="true">←</span> Terug naar het overzicht</a>'+
  '<article class="detail'+(co?' co':'')+'"><div class="pic rv"><span class="ph"><img class="d-photo" src="'+esc(U(p.photo.full))+'" width="'+d[0]+'" height="'+d[1]+'" style="aspect-ratio:'+(co?'3/2':'2/3')+';object-fit:cover" alt="'+(co?'Foto van ':'Portret van ')+esc(p.name)+'" fetchpriority="high"></span></div>'+
  '<div><p class="kick rv">'+(co?'Onderneming':'Ondernemer')+' · N° '+String(p.idx).padStart(3,'0')+'</p><h1 class="rv" tabindex="-1" data-focus>'+esc(p.name)+'</h1><p class="sub rv">// '+esc(p.subtitle)+'</p>'+
  '<div class="bio rv">'+(p.bio||[]).map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div><div class="chips rv">'+chips+'</div>'+
  (p.website?'<div class="acts rv"><a class="btn" href="'+esc(p.website)+'" target="_blank" rel="noopener">Bezoek de website <span class="arrow" aria-hidden="true">↗</span></a></div>':'')+'</div></article>'+gal+
  '<nav class="pn" aria-label="Andere profielen"><a href="#/'+p.kind+'/'+esc(prev.slug)+'"><small>← Vorige</small><span>'+esc(prev.name)+'</span></a><a href="#/'+p.kind+'/'+esc(next.slug)+'"><small>Volgende →</small><span>'+esc(next.name)+'</span></a></nav></div></section>',gal:co?p.gallery:null};
}
function detailEvent(e){
  var back=listRoute&&/^#\/(agenda|)$/.test(listRoute)?listRoute:'#/agenda',d=dim(e.cover,[900,600]);
  var i=DATA.events.indexOf(e),prev=DATA.events[(i-1+DATA.events.length)%DATA.events.length],next=DATA.events[(i+1)%DATA.events.length];
  return {back:back,title:e.title,html:'<section><div class="wrap"><a class="btn ghost back" href="'+back+'" data-back><span class="arrow" aria-hidden="true">←</span> Terug naar de agenda</a>'+
  '<p class="kick rv">'+esc(e.dateLabel)+'</p><h1 class="rv" tabindex="-1" data-focus style="font-size:clamp(1.9rem,4vw,3.2rem);max-width:24ch">'+esc(e.title)+'</h1><p class="lede rv">'+esc(e.place)+' · '+e.photoCount+' foto’s</p>'+
  (e.video?'<div class="vid rv"><button class="btn" type="button" data-video="'+esc(e.video)+'" data-poster="'+esc(U(e.cover))+'">Bekijk de aftermovie <span class="arrow" aria-hidden="true">→</span></button></div>':'')+
  '<div class="gal-wrap rv" style="margin-top:36px">'+gallery(e.gallery,e.title)+'</div>'+
  '<nav class="pn" aria-label="Andere events"><a href="#/event/'+esc(prev.slug)+'"><small>← Vorige</small><span>'+esc(prev.title)+'</span></a><a href="#/event/'+esc(next.slug)+'"><small>Volgende →</small><span>'+esc(next.title)+'</span></a></nav></div></section>',gal:e.gallery};
}

/* ---------- router ---------- */
var STATIC={home:'Ondernemers Vlaanderen — Het premium ondernemersplatform',ondernemers:'Ondernemers',ondernemingen:'Ondernemingen',concept:'Concept',agenda:'Agenda',partners:'Partners',founder:'Founder','word-lid':'Word lid',contact:'Contact',privacy:'Privacybeleid',cookies:'Cookiebeleid'};
var cur=null,scrollPos={},pending=null,detailOf=null;
function parse(){
  var h=(location.hash||'').replace(/^#\/?/,''),a=h.split('/'),k=decodeURIComponent(a[0]||'');
  if((k==='ondernemer'||k==='onderneming')&&a[1]){var p=DATA.people.filter(function(x){return x.slug===a[1]&&x.kind===k})[0];if(p)return {view:'detail',key:h,item:p,nav:L[k].route}}
  if(k==='event'&&a[1]){var e=DATA.events.filter(function(x){return x.slug===a[1]})[0];if(e)return {view:'detail',key:h,item:e,nav:'agenda'}}
  if(k==='privacy'||k==='cookies')return {view:'legal',key:k,nav:'',anchor:k};
  if(STATIC[k]&&k!=='home')return {view:k,key:k,nav:k};
  return {view:'home',key:'',nav:''};
}
var vt=!!document.startViewTransition;
function swap(fn,fromEl){
  if(!document.startViewTransition||RM()||!cur||document.hidden){fn(false);return}
  if(fromEl)fromEl.style.viewTransitionName='ph';
  var t=document.startViewTransition(function(){fn(true)});
  t.ready.catch(function(){});t.updateCallbackDone.catch(function(){});t.finished.catch(function(){}).then(function(){$$('[style*="view-transition-name"]').forEach(function(el){el.style.viewTransitionName=''})});
}
function route(){
  var r=parse(),prev=cur;if(prev&&prev.key===r.key)return;
  var leavingDetail=prev&&prev.view==='detail',shared=null;
  if(prev)scrollPos[prev.key]=window.scrollY;
  if(prev&&prev.view!=='detail')listRoute='#/'+prev.key;
  if(pending){shared=pending;pending=null}
  else if(leavingDetail&&r.view!=='detail'){shared=$('.d-photo',$('#v-detail'))&&$('.d-photo',$('#v-detail')).parentNode}
  swap(function(withVT){
    var ctx=null;
    if(r.view==='detail'){
      var it=r.item;ctx=it.slug&&it.kind?detailPerson(it):detailEvent(it);
      var box=$('#v-detail');box.innerHTML=ctx.html;detailOf=it;
      initGal(box,ctx.gal||[]);
      if(withVT&&shared&&!leavingDetail){var dp=$('.d-photo',box);if(dp){dp.parentNode.style.viewTransitionName='ph';dp.parentNode.parentNode.classList.add('in')}}
      observe(box);
    }
    cur=r;
    $$('.view').forEach(function(v){v.hidden=v.dataset.view!==r.view});
    $$('nav.main a').forEach(function(a){if(a.dataset.nav===r.nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    document.title=(r.view==='detail'?ctx.title:STATIC[r.key||'home'])+(r.view==='home'?'':' — Ondernemers Vlaanderen');
    var y=leavingDetail&&r.view!=='detail'&&scrollPos[r.key]!=null?scrollPos[r.key]:0;
    window.scrollTo({top:y,behavior:'instant'});
    if(leavingDetail&&r.view!=='detail'&&withVT&&detailOf){var tgt=$('.frame[data-slug="'+detailOf.slug+'"] .ph,.evc[data-slug="'+detailOf.slug+'"] .ph',$('.view[data-view="'+r.view+'"]'));if(tgt)tgt.style.viewTransitionName='ph'}
    observe($('.view[data-view="'+r.view+'"]'));
    if(!withVT&&!RM()&&prev){var v=$('.view[data-view="'+r.view+'"]');v.classList.remove('view-in');void v.offsetWidth;v.classList.add('view-in')}
    headerShow();closeMenu();
    if(r.anchor){var a=$('#'+r.anchor);if(a)setTimeout(function(){window.scrollTo({top:a.getBoundingClientRect().top+scrollY-90,behavior:'instant'})},0)}
    else focusView(r,leavingDetail&&detailOf?detailOf:null,prev);
  },shared);
}
function focusView(r,backTo,prev){
  if(!prev)return;
  var v=$('.view[data-view="'+r.view+'"]'),t=null;
  if(backTo&&r.view!=='detail')t=$('.frame[data-slug="'+backTo.slug+'"],.evc[data-slug="'+backTo.slug+'"]',v);
  if(!t)t=$('[data-focus]',v)||$('h1,h2',v);
  if(t){if(!t.hasAttribute('tabindex')&&!/^(A|BUTTON)$/.test(t.tagName))t.tabIndex=-1;t.focus({preventScroll:true})}
}
document.addEventListener('click',function(e){
  var a=e.target.closest('a.frame,a.evc');
  if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&e.button===0)pending=$('.ph',a);
  var vb=e.target.closest('[data-video]');
  if(vb){var vd=document.createElement('video');vd.controls=true;vd.preload='none';vd.playsInline=true;vd.poster=vb.dataset.poster;vd.src=vb.dataset.video;vd.setAttribute('aria-label','Aftermovie');vb.replaceWith(vd);vd.play().catch(function(){});vd.focus()}
});
window.addEventListener('hashchange',route);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'&&cur&&cur.view==='detail'&&!lb.open&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!$('#top').hasAttribute('data-open')){var b=$('[data-back]');if(b)location.hash=b.getAttribute('href')}
});

/* ---------- header: hide on scroll down, active section, menu ---------- */
var hd=$('#top'),mb=$('.menu-btn'),lastY=0;
function closeMenu(){hd.removeAttribute('data-open');mb.setAttribute('aria-expanded',false)}
function headerShow(){hd.classList.remove('hide');lastY=scrollY}
mb.onclick=function(){var o=hd.toggleAttribute('data-open');mb.setAttribute('aria-expanded',o)};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&hd.hasAttribute('data-open')){closeMenu();mb.focus()}});
function onScroll(){
  var y=scrollY;
  if(!hd.hasAttribute('data-open')){if(y>160&&y>lastY+4)hd.classList.add('hide');else if(y<lastY-4||y<=160)hd.classList.remove('hide')}
  lastY=y;
  var mw=$('.mosaic-wrap[data-par]');
  if(mw&&!RM()&&innerWidth>860&&y<1100)mw.style.transform='translate3d(0,'+Math.min(24,y*.04).toFixed(1)+'px,0)';else if(mw)mw.style.transform='';
  return false;
}
addEventListener('scroll',function(){schedule(onScroll)},{passive:true});

/* ---------- magnetic buttons (fine pointers) ---------- */
document.addEventListener('pointermove',function(e){
  if(!fine.matches||RM()||e.pointerType!=='mouse')return;
  var b=e.target.closest&&e.target.closest('.btn:not(.back)');
  if(!b||b.disabled)return;var r=b.getBoundingClientRect();
  b.style.setProperty('--mx',Math.max(-6,Math.min(6,(e.clientX-r.left-r.width/2)*.12))+'px');
  b.style.setProperty('--my',Math.max(-4,Math.min(4,(e.clientY-r.top-r.height/2)*.12))+'px');
},{passive:true});
document.addEventListener('pointerout',function(e){var b=e.target.closest&&e.target.closest('.btn');if(b&&!b.contains(e.relatedTarget)){b.style.removeProperty('--mx');b.style.removeProperty('--my')}},{passive:true});

/* ---------- hero pause ---------- */
var pb=$('.pause'),mw0=$('.mosaic-wrap');
pb.onclick=function(){var p=mw0.classList.toggle('paused');pb.setAttribute('aria-pressed',p);pb.textContent=p?'Hervat beweging':'Pauzeer beweging'};
setTimeout(function(){var h=$('.hero');if(h)h.classList.add('done')},3200);

/* ---------- forms (/api/apply, /api/contact, /api/newsletter/subscribe) ---------- */
function submit(id,path,build){
  var f=$(id),msg=$('.msg',f);
  f.addEventListener('submit',function(e){
    e.preventDefault();msg.className='msg';
    if(!f.checkValidity()){msg.className='msg err';msg.textContent='Controleer de gemarkeerde velden en geef je akkoord.';f.reportValidity();return}
    var hp=f.elements.hp||f.elements.website_hp||(id==='#f-news'?f.elements.website:null);if(hp&&hp.value)return;
    msg.textContent='Bezig…';
    fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(build(f))})
      .then(function(r){if(r.status===404||r.status===405||r.status===501)throw 0;if(r.status===429)throw 'rate';if(!r.ok)throw 'bad';msg.textContent='Dank je wel, we hebben je bericht ontvangen.';f.reset()})
      .catch(function(x){msg.className='msg err';msg.textContent=x==='rate'?'Te veel pogingen, probeer later opnieuw.':x==='bad'?'Er ging iets mis, controleer je gegevens.':'Demo: de server is niet verbonden, er is niets verzonden.'});
  });
}
function v(f,n){return f.elements[n]?f.elements[n].value:''}
submit('#f-news','newsletter/subscribe',function(f){return {email:v(f,'email'),consent:true}});
submit('#f-contact','contact',function(f){return {firstName:v(f,'firstName'),lastName:v(f,'lastName'),email:v(f,'email'),phone:v(f,'phone'),company:v(f,'company'),topic:v(f,'topic'),message:v(f,'message'),consent:true}});
submit('#f-apply','apply',function(f){return {firstName:v(f,'firstName'),lastName:v(f,'lastName'),company:v(f,'company'),vat:v(f,'vat'),email:v(f,'email'),phone:v(f,'phone'),website:v(f,'website'),answers:['a1','a2','a3','a4','a5'].map(function(n){return v(f,n)}),consent:true}});

/* ---------- boot ---------- */
function json(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
var noapi=location.protocol==='file:'||/[?&]noapi=1/.test(location.search);
Promise.all([json('../../shared/directory.json'),json('dims.json').catch(function(){return {}}),json('partners.json').catch(function(){return P})]).then(function(r){
  DATA=r[0];DIMS=r[1];P=r[2];prep();
  home();agenda();partners();buildDir('ondernemer');buildDir('onderneming');
  route();
  if(!noapi)['partners','testimonials'].forEach(function(k){fetch('/api/'+k).then(function(x){if(!x.ok)throw 0;return x.json()}).then(function(j){if(Array.isArray(j)&&j.length){P[k]=j;partners()}}).catch(function(){})});
  if(!cur)route();
});
})();

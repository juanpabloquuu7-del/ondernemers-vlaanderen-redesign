(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var A=function(p){return '../../'+p};
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
var MN=['JAN','FEB','MRT','APR','MEI','JUN','JUL','AUG','SEP','OKT','NOV','DEC'];
var TITLE='Ondernemers Vlaanderen';
var D,DIMS={},PEOPLE=[],OND=[],BED=[],BY={},EV=[],EVBY={};

/* ---------- rAF compartido (sin setInterval) ---------- */
var tasks=[],raf=0;
function loop(t){raf=0;tasks=tasks.filter(function(f){return f(t)!==false});if(tasks.length)raf=requestAnimationFrame(loop)}
function add(f){tasks.push(f);if(!raf)raf=requestAnimationFrame(loop)}

/* ---------- reveals: UNA sola instancia de IntersectionObserver ---------- */
var io=null;
function onIn(el){
  el.classList.add('in');
  if(el.classList.contains('num'))countUp(el);
}
if('IntersectionObserver' in window&&!reduce){
  io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){onIn(x.target);io.unobserve(x.target)}})},{threshold:.1,rootMargin:'0px 0px -40px 0px'});
}
function watch(root){$$('.rv:not(.in),.num:not(.done)',root).forEach(function(el){if(io)io.observe(el);else onIn(el)})}
function countUp(el){
  if(el.classList.contains('done'))return;el.classList.add('done');
  var to=+el.dataset.to||0;
  if(reduce){el.textContent=to;return}
  var t0=0;
  add(function(t){if(!t0)t0=t;var p=Math.min((t-t0)/1600,1),e=p===1?1:1-Math.pow(2,-10*p);el.textContent=Math.round(to*e);return p<1});
}
function stagger(el,i){el.style.setProperty('--d',(Math.min(i,5)*.07).toFixed(2)+'s')}

/* ---------- datos ---------- */
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function dims(src,fw,fh){var d=DIMS[src];return d?{w:d[0],h:d[1]}:{w:fw||1500,h:fh||1000}}

/* ---------- tarjetas ---------- */
function card(p,i,rv){
  var c=p.kind==='onderneming',loc=[p.municipality,p.province].filter(Boolean).join(' · ');
  return '<li class="pc'+(rv?' rv':'')+'" data-slug="'+esc(p.slug)+'" style="--d:'+(Math.min(i,5)*.07).toFixed(2)+'s"><a href="#/'+p.kind+'/'+esc(p.slug)+'"><div class="ph'+(c?' l':'')+'"><img src="'+A(p.photo.thumb)+'" width="480" height="'+(c?320:719)+'" alt="'+(c?'Foto van ':'Portret van ')+esc(p.name)+'" loading="lazy" decoding="async"></div><h3>'+esc(p.name)+'</h3><p class="sub">'+esc(p.subtitle)+'</p>'+(loc?'<p class="loc">'+esc(loc)+'</p>':'')+'</a></li>';
}
function evCard(e,i){
  return '<li class="ev rv" data-slug="'+esc(e.slug)+'" style="--d:'+(Math.min(i,5)*.07).toFixed(2)+'s"><a href="#/event/'+esc(e.slug)+'"><div class="ph l"><img src="'+A(e.cover)+'" width="900" height="600" alt="Sfeerbeeld van '+esc(e.title)+'" loading="lazy" decoding="async"></div><p class="meta"><span>'+esc(e.dateLabel)+'</span>'+(e.photoCount?'<span>'+e.photoCount+' foto’s</span>':'')+(e.video?'<span>Aftermovie</span>':'')+'</p><h3>'+esc(e.title)+'</h3><p class="where">'+esc(e.place)+'</p></a></li>';
}
function upBlock(u){
  var d=new Date(u.date+'T12:00:00');
  return '<article class="up rv"><div class="date"><b>'+d.getDate()+'</b><span>'+MN[d.getMonth()]+'</span></div><div><h3>'+esc(u.title)+'</h3><p class="where">'+esc(u.place)+'</p></div></article>';
}

/* ---------- home ---------- */
function renderHome(){
  var feat=['christiaan-van-bignoot','michele-thissen','rob-simons'].map(function(s){return BY[s]});
  var rest=OND.filter(function(p){return p.featured&&feat.indexOf(p)<0})[0];if(rest)feat.push(rest);
  $('#g-feat').innerHTML=feat.map(function(p,i){return card(p,i,1)}).join('');
  $('#g-bed').innerHTML=BED.map(function(p,i){return card(p,i,1)}).join('');
  $('#strip').innerHTML=OND.slice(0,6).map(function(p,i){return '<img src="'+A(p.photo.thumb)+'" width="480" height="719" alt="" style="--i:'+i+'">'}).join('');
  $('#n-ond').dataset.to=OND.length;$('#n-ev').dataset.to=EV.length+D.upcoming.length;
  $('#faq').innerHTML=D.faq.map(function(f){return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'}).join('');
  $('#h-next').innerHTML=D.upcoming.map(upBlock).join('');
  $('#h-past').innerHTML=EV.slice(0,3).map(evCard).join('');
  $('#quotes').innerHTML=['tom-noyez','anja-de-mil','christiaan-van-bignoot'].map(function(s,i){
    var p=BY[s],q=(p.bio[0]||'').split(/(?<=[.?!])(?=\s|[A-Z])/)[0].trim();
    return '<figure class="q rv" style="--d:'+i*.08+'s"><blockquote>'+esc(q)+'</blockquote><figcaption><a href="#/ondernemer/'+p.slug+'">'+esc(p.name)+'</a>, '+esc(p.subtitle)+'</figcaption></figure>'}).join('');
  var P=[['niels-van-rijsselberghe','SBB Accountants & Adviseurs','club'],['gunther-de-vleeshouwer','INVESTINSPAIN','club'],['tom-noyez','Noyez Performance','partner']];
  $('#pgrid').innerHTML=P.map(function(x,i){var p=BY[x[0]];
    return '<article class="pt rv'+(x[2]==='club'?' club':'')+'" style="--d:'+i*.08+'s"><a href="#/ondernemer/'+p.slug+'"><div class="ph"><img src="'+A(p.photo.thumb)+'" width="480" height="719" alt="Portret van '+esc(p.name)+'" loading="lazy" decoding="async"></div><div class="t">'+(x[2]==='club'?'<span class="tag" style="align-self:flex-start">Business Club</span>':'<span class="tag" style="align-self:flex-start">Partner</span>')+'<h3>'+esc(x[1])+'</h3><p class="who">'+esc(p.name)+'</p><p>'+esc(p.subtitle)+'</p></div></a></article>'}).join('');
  watch($('#v-home'));
}

/* ---------- directorio con filtros ---------- */
var F={q:'',p:'',g:'',s:''},PAGE=24,shown=PAGE,mode='ondernemers';
function listOf(){return mode==='ondernemers'?OND:BED}
function matches(p){
  if(F.p&&p.provinceSlug!==F.p)return false;
  if(F.g&&p.municipalitySlug!==F.g)return false;
  if(F.s&&p.sectorSlug!==F.s)return false;
  if(F.q){var h=norm(p.name+' '+p.subtitle+' '+p.municipality);return F.q.split(/\s+/).every(function(w){return h.indexOf(w)>-1})}
  return true;
}
function filtered(){return listOf().filter(matches)}
function fillSelects(){
  $('#f-p').insertAdjacentHTML('beforeend',D.provinces.map(function(p){return '<option value="'+esc(p.slug)+'">'+esc(p.label)+'</option>'}).join(''));
  $('#f-s').insertAdjacentHTML('beforeend',D.sectors.map(function(p){return '<option value="'+esc(p.slug)+'">'+esc(p.label)+'</option>'}).join(''));
}
function fillGem(){
  var pr=D.provinces.filter(function(p){return p.slug===F.p})[0],g=$('#f-g');
  g.innerHTML='<option value="">Alle gemeenten</option>'+(pr?pr.municipalities.map(function(m){return '<option value="'+esc(m.slug)+'">'+esc(m.label)+'</option>'}).join(''):'');
  g.disabled=!pr;g.value=F.g;
}
function renderList(){
  var c=mode==='onderneming'||mode==='ondernemingen',all=listOf(),f=filtered(),n=f.length,slice=f.slice(0,shown),g=$('#grid');
  g.className='grid'+(mode==='ondernemingen'?' c':'');
  g.innerHTML=slice.length?slice.map(function(p,i){return card(p,i,1)}).join(''):'<li class="empty">Geen '+(mode==='ondernemingen'?'ondernemingen':'ondernemers')+' gevonden. <button class="clear" type="button" data-clear style="min-height:44px">Filters wissen</button></li>';
  var word=mode==='ondernemingen'?(n===1?'onderneming':'ondernemingen'):(n===1?'ondernemer':'ondernemers');
  $('#count').textContent=(n===all.length?n:n+' van '+all.length)+' '+word;
  $('#clear').hidden=!(F.q||F.p||F.g||F.s);
  var more=$('#more');more.hidden=n<=shown;if(n>shown)more.textContent='Meer laden ('+(n-shown)+')';
  watch(g);
}
function appendMore(){
  var f=filtered(),from=shown;shown+=PAGE;
  $('#grid').insertAdjacentHTML('beforeend',f.slice(from,shown).map(function(p,i){return card(p,i,1)}).join(''));
  var n=f.length,more=$('#more');more.hidden=n<=shown;if(n>shown)more.textContent='Meer laden ('+(n-shown)+')';
  watch($('#grid'));
}
function setMode(m){
  if(mode===m&&$('#grid').children.length)return;
  mode=m;shown=PAGE;
  var o=m==='ondernemers';
  $('#l-eb').textContent=o?'Ondernemers':'Ondernemingen';$('#l-em').textContent=o?'ondernemers':'ondernemingen';
  $('#f-ql').textContent=o?'Zoek een ondernemer':'Zoek een onderneming';
  $('#l-lead').textContent=o?'Portretten van Vlaamse ondernemers. Zoek op naam, beroep of gemeente, of filter op provincie en sector.':'Bedrijfsreportages van Vlaamse ondernemingen, met een galerij van hun werk.';
  renderList();
}
function onFilter(){shown=PAGE;renderList()}
var qt;
$('#f-q').addEventListener('input',function(e){clearTimeout(qt);qt=setTimeout(function(){F.q=norm(e.target.value).trim();onFilter()},120)});
$('#f-p').addEventListener('change',function(e){F.p=e.target.value;F.g='';fillGem();onFilter()});
$('#f-g').addEventListener('change',function(e){F.g=e.target.value;onFilter()});
$('#f-s').addEventListener('change',function(e){F.s=e.target.value;onFilter()});
function clearF(){F={q:'',p:'',g:'',s:''};$('#f-q').value='';$('#f-p').value='';$('#f-s').value='';fillGem();onFilter()}
$('#clear').addEventListener('click',clearF);
$('#grid').addEventListener('click',function(e){if(e.target.closest('[data-clear]'))clearF()});
$('#more').addEventListener('click',appendMore);

/* ---------- agenda ---------- */
function renderAgenda(){
  $('#a-next').innerHTML=D.upcoming.map(upBlock).join('');
  $('#a-past').innerHTML=EV.map(evCard).join('');
  watch($('#v-agenda'));
}

/* ---------- fichas ---------- */
var OPEN_SLUG='';
function chips(p){
  return [p.sector,p.province,p.municipality].filter(Boolean).map(function(c){return '<span class="tag">'+esc(c)+'</span>'}).join('')+
    (p.extras||[]).map(function(x){return '<span class="tag" style="background:rgba(195,163,80,.12)">'+(x==='podcast'?'Podcast':'Bedrijfsreportage')+'</span>'}).join('');
}
function galHtml(items,label,alt){
  return '<ul class="gal" aria-label="'+esc(label)+'">'+items.map(function(src,i){var d=dims(src);
    return '<li style="--r:'+(d.w/d.h).toFixed(3)+'"><button type="button" data-lb="'+i+'" aria-label="Foto '+(i+1)+' vergroten"><img src="'+A(src)+'" width="'+d.w+'" height="'+d.h+'" alt="'+esc(alt)+' '+(i+1)+'" loading="lazy" decoding="async"></button></li>'}).join('')+'</ul>';
}
var LBITEMS=[];
function renderPerson(p){
  var c=p.kind==='onderneming',list=filtered().indexOf(p)>-1&&mode===(c?'ondernemingen':'ondernemers')?filtered():(c?BED:OND),i=list.indexOf(p),
      prev=list[(i-1+list.length)%list.length],next=list[(i+1)%list.length],back=c?'#/ondernemingen':'#/ondernemers',
      ph=dims(p.photo.full,c?1024:1000,c?683:1499);
  LBITEMS=(p.gallery||[]).map(function(s){var d=dims(s);return {src:A(s),w:d.w,h:d.h,alt:p.name}});
  $('#detail').innerHTML='<a class="back st" href="'+back+'" data-back>Terug naar het overzicht</a>'+
   '<div class="d-grid'+(c?' land':'')+'"><div class="d-ph'+(c?' l':'')+'" id="d-ph"><img src="'+A(p.photo.full)+'" width="'+ph.w+'" height="'+ph.h+'" alt="'+(c?'Foto van ':'Portret van ')+esc(p.name)+'" fetchpriority="high" decoding="async"></div>'+
   '<div class="d-body"><p class="eyebrow st" style="--i:0">'+(c?'Onderneming':'Ondernemer')+'</p><h1 class="st" style="--i:1" tabindex="-1">'+esc(p.name)+'</h1>'+(p.subtitle?'<p class="subt st" style="--i:2">// '+esc(p.subtitle)+'</p>':'')+
   '<div class="chips st" style="--i:3">'+chips(p)+'</div><div class="bio st" style="--i:4">'+(p.bio||[]).map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>'+
   (p.website?'<div class="d-act st" style="--i:5"><a class="btn arrow" href="'+esc(p.website)+'" target="_blank" rel="noopener">Bezoek de website</a></div>':'')+'</div></div>'+
   (LBITEMS.length?'<h2 class="gal-t">Galerij</h2>'+galHtml(p.gallery,'Galerij van '+p.name,p.name):'')+
   '<nav class="pn" aria-label="Andere profielen"><a href="#/'+prev.kind+'/'+prev.slug+'" rel="prev"><small>&larr; Vorige</small><span>'+esc(prev.name)+'</span></a><a href="#/'+next.kind+'/'+next.slug+'" rel="next"><small>Volgende &rarr;</small><span>'+esc(next.name)+'</span></a></nav>';
  document.title=p.name+' — '+TITLE;
  var m=$('meta[name=description]');
}
function renderEvent(e){
  LBITEMS=e.gallery.map(function(s){var d=dims(s,1100,733);return {src:A(s),w:d.w,h:d.h,alt:e.title}});
  var i=EV.indexOf(e),prev=EV[(i-1+EV.length)%EV.length],next=EV[(i+1)%EV.length];
  $('#detail').innerHTML='<a class="back st" href="#/agenda" data-back>Terug naar de agenda</a>'+
   '<div style="margin-top:20px;max-width:900px"><p class="eyebrow st" style="--i:0">'+esc(e.dateLabel)+'</p><h1 class="st" style="--i:1;font-size:clamp(2rem,4.6vw,3.6rem);line-height:1.08" tabindex="-1">'+esc(e.title)+'</h1><p class="lead st" style="--i:2">'+esc(e.place)+(e.photoCount?' · '+e.photoCount+' foto’s':'')+'</p></div>'+
   (e.video?'<div class="vid st" style="--i:3"><h2>Bekijk de aftermovie</h2><video controls preload="none" playsinline poster="'+A(e.cover)+'" src="'+esc(e.video)+'"></video></div>':'')+
   (e.gallery.length?galHtml(e.gallery,'Foto’s van '+e.title,e.title)+(e.photoCount>e.gallery.length?'<p class="note">Een selectie van '+e.gallery.length+' van de '+e.photoCount+' foto’s.</p>':''):(e.video?'':'<p class="lead">Foto’s volgen binnenkort.</p>'))+
   '<nav class="pn" aria-label="Andere events"><a href="#/event/'+prev.slug+'" rel="prev"><small>&larr; Vorige</small><span>'+esc(prev.title)+'</span></a><a href="#/event/'+next.slug+'" rel="next"><small>Volgende &rarr;</small><span>'+esc(next.title)+'</span></a></nav>';
  document.title=e.title+' — '+TITLE;
}

/* ---------- lightbox ---------- */
var lb=$('#lb'),stage=$('#lb-s'),lbI=0,lbOpen=false,lbFrom=null;
function lbShow(i,first){
  i=(i+LBITEMS.length)%LBITEMS.length;lbI=i;var it=LBITEMS[i];
  var old=$$('.lb-i',stage),n=new Image();
  n.className='lb-i';n.alt=it.alt;n.width=it.w;n.height=it.h;n.src=it.src;n.draggable=false;
  if(first||reduce&&!old.length)n.style.animation='none';
  old.forEach(function(o){o.classList.add('out');setTimeout(function(){o.remove()},260)});
  stage.appendChild(n);
  $('#lb-c').textContent=(i+1)+' / '+LBITEMS.length;
  [i+1,i-1].forEach(function(j){var s=LBITEMS[(j+LBITEMS.length)%LBITEMS.length];(new Image()).src=s.src});
  $('#lb-p').hidden=$('#lb-n').hidden=LBITEMS.length<2;
}
function lbOpenAt(i,from){
  lbFrom=from;lbOpen=true;lb.setAttribute('aria-hidden','false');lbShow(i,true);
  lb.classList.add('on');document.documentElement.style.overflow='hidden';$('#lb-x').focus({preventScroll:true});
}
function lbClose(){
  if(!lbOpen)return;lbOpen=false;lb.classList.remove('on');lb.setAttribute('aria-hidden','true');document.documentElement.style.overflow='';
  setTimeout(function(){if(!lbOpen)stage.innerHTML=''},320);
  if(lbFrom&&document.contains(lbFrom))lbFrom.focus({preventScroll:true});
}
$('#detail').addEventListener('click',function(e){var b=e.target.closest('[data-lb]');if(b)lbOpenAt(+b.dataset.lb,b)});
$('#lb-x').addEventListener('click',lbClose);
$('#lb-p').addEventListener('click',function(){lbShow(lbI-1)});
$('#lb-n').addEventListener('click',function(){lbShow(lbI+1)});
lb.addEventListener('click',function(e){if(e.target===lb||e.target===stage)lbClose()});
/* swipe 1:1 */
(function(){
  var x0=null,y0=0,t0=0,dx=0,id=null,lock=false;
  stage.addEventListener('pointerdown',function(e){if(x0!==null)return;x0=e.clientX;y0=e.clientY;t0=e.timeStamp;dx=0;id=e.pointerId;lock=false});
  stage.addEventListener('pointermove',function(e){
    if(x0===null||e.pointerId!==id)return;
    var mx=e.clientX-x0,my=e.clientY-y0;
    if(!lock&&Math.abs(mx)>8&&Math.abs(mx)>Math.abs(my)){lock=true;stage.classList.add('drag');try{stage.setPointerCapture(id)}catch(_){}}
    if(lock){dx=mx;stage.style.transform='translateX('+dx+'px)'}
  });
  function end(e){
    if(x0===null||e&&e.pointerId!==id)return;
    var v=Math.abs(dx)/Math.max(1,e.timeStamp-t0),go=lock&&(Math.abs(dx)>60||v>.4);
    x0=null;stage.classList.remove('drag');stage.style.transform='';
    if(go)lbShow(lbI+(dx<0?1:-1));
  }
  stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
})();
document.addEventListener('keydown',function(e){
  if(lbOpen){
    if(e.key==='Escape'){e.preventDefault();lbClose()}
    else if(e.key==='ArrowRight')lbShow(lbI+1);
    else if(e.key==='ArrowLeft')lbShow(lbI-1);
    else if(e.key==='Tab'){var f=$$('#lb button').filter(function(b){return !b.hidden}),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
    return;
  }
  if(e.key==='Escape'){
    if($('#nav').classList.contains('open'))return menu(false);
    if(cur&&cur.view==='detail'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))goBack();
  }
});

/* ---------- router por hash ---------- */
var cur=null,pos={},navCount=0,isPop=false,lastCard=null,lastSlug='';
var VIEWS={home:'#v-home',list:'#v-list',agenda:'#v-agenda',detail:'#v-detail'};
function parse(){
  var h=location.hash,m;
  if((m=h.match(/^#\/(ondernemer|onderneming)\/([^/?]+)$/)))return{view:'detail',kind:m[1],slug:decodeURIComponent(m[2]),key:h};
  if((m=h.match(/^#\/event\/([^/?]+)$/)))return{view:'detail',kind:'event',slug:decodeURIComponent(m[1]),key:h};
  if(h==='#/ondernemers'||h==='#/ondernemingen')return{view:'list',mode:h.slice(2),key:h};
  if(h==='#/agenda')return{view:'agenda',key:h};
  return{view:'home',anchor:h.length>1&&h[1]!=='/'?decodeURIComponent(h.slice(1)):'',key:'#'};
}
function goBack(){
  var b=$('[data-back]');
  if(navCount>0)history.back();else if(b)location.hash=b.getAttribute('href');
}
document.addEventListener('click',function(e){
  var a=e.target.closest('a[data-back]');
  if(a&&navCount>0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();history.back();return}
  var c=e.target.closest('.pc>a,.ev>a');
  if(c){
    $$('.vt').forEach(function(x){x.classList.remove('vt');var p=$('.ph',x);if(p)p.style.viewTransitionName=''});
    lastCard=c.querySelector('.ph');lastSlug=c.parentNode.dataset.slug;
    if(c.parentNode.classList.contains('pc')&&document.startViewTransition&&!reduce&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){lastCard.style.viewTransitionName='ov-photo';c.parentNode.classList.add('vt')}
  }
});
addEventListener('popstate',function(){isPop=true});

function show(r,prevKey){
  Object.keys(VIEWS).forEach(function(k){$(VIEWS[k]).hidden=k!==r.view});
  if(r.view==='list')setMode(r.mode);
  else if(r.view==='detail'){
    if(r.kind==='event'){var e=EVBY[r.slug];e?renderEvent(e):notFound()}
    else{var p=BY[r.slug];p&&p.kind===r.kind?renderPerson(p):notFound()}
    var ph=$('#d-ph');if(ph&&!reduce)ph.style.viewTransitionName='ov-photo';
    watch($('#v-detail'));
  }else if(r.view==='agenda')document.title='Agenda — '+TITLE;
  if(r.view==='list')document.title=(r.mode==='ondernemers'?'Ondernemers':'Ondernemingen')+' — '+TITLE;
  if(r.view==='home')document.title=TITLE+' — Het premium ondernemersplatform';
  if(r.view!=='detail')$$('.pc.vt .ph,.ev.vt .ph').forEach(function(x){x.style.viewTransitionName=''});
}
function notFound(){document.title='Niet gevonden — '+TITLE;$('#detail').innerHTML='<a class="back" href="#/ondernemers" data-back>Terug naar het overzicht</a><h1 tabindex="-1" style="margin-top:24px">Deze pagina bestaat niet</h1><p class="lead">We vonden geen profiel of event met dit adres.</p>'}

function route(){
  if(!D)return;
  var r=parse(),prev=cur,pop=isPop;isPop=false;
  var changed=!prev||prev.view!==r.view||prev.kind!==r.kind&&r.view==='detail'||prev.slug!==r.slug||prev.mode!==r.mode;
  if(prev)pos[prev.key]=scrollY;
  if(prev)navCount++;
  var from=lastCard;
  if(!changed){cur=r;if(r.view==='home')activeNav();return}
  cur=r;
  var swap=function(){
    show(r);
    var y=0;
    if(r.view==='detail')y=0;
    else if(pop&&pos[r.key]!=null)y=pos[r.key];
    else if(r.view==='home'&&r.anchor){var el=document.getElementById(r.anchor);if(el)y=el.getBoundingClientRect().top+scrollY-96}
    scrollTo({top:Math.max(0,y),left:0,behavior:'instant'});
    if(pop&&prev&&prev.view==='detail'&&r.view!=='detail'&&lastSlug){
      var li=$('[data-slug="'+CSS.escape(lastSlug)+'"]',$(VIEWS[r.view]));
      if(li){var ph=$('.ph',li);if(ph&&!reduce&&vt){ph.style.viewTransitionName='ov-photo';li.classList.add('vt')}}
    }
    activeNav();
  };
  var vt=!!document.startViewTransition&&!reduce&&prev;
  var after=function(){
    if(r.view==='home'&&!r.anchor){}
    var f=null;
    if(pop&&prev&&prev.view==='detail'&&lastSlug)f=$('[data-slug="'+CSS.escape(lastSlug)+'"] a',$(VIEWS[r.view]));
    if(!f&&r.view!=='home')f=$('h1',$(VIEWS[r.view]));
    if(f){if(f.tagName==='H1'||f.tagName==='A')f.focus({preventScroll:true})}
    $$('.vt').forEach(function(x){x.classList.remove('vt');var p=$('.ph',x);if(p)p.style.viewTransitionName=''});
    var d=$('#d-ph');if(d&&r.view!=='detail')d.style.viewTransitionName='';
  };
  if(vt){
    var ran=false,once=function(){if(ran)return;ran=true;swap()};
    var t=document.startViewTransition(once);
    setTimeout(once,700); /* red de seguridad si el navegador no pinta (pestaña en segundo plano) */
    var nop=function(){};t.ready.catch(nop);t.updateCallbackDone.catch(nop);
    t.finished.then(after,after);setTimeout(after,1400);
  }else{
    swap();
    if(prev&&!reduce){var v=$(VIEWS[r.view]);v.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.16,1,.3,1)'})}
    after();
  }
  menu(false);
}
addEventListener('hashchange',route);

/* ---------- cabecera ---------- */
var nav=$('#nav'),burger=$('#burger'),lastY=0,sects=['concept','partners','founder','contact'];
function menu(o){nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)}
burger.addEventListener('click',function(){menu(!nav.classList.contains('open'))});
function activeNav(){
  var k='';
  if(cur){
    if(cur.view==='list')k=cur.mode;
    else if(cur.view==='agenda')k='agenda';
    else if(cur.view==='detail')k=cur.kind==='event'?'agenda':cur.kind==='onderneming'?'ondernemingen':'ondernemers';
    else{
      var y=innerHeight*.4;
      sects.forEach(function(id){var el=document.getElementById(id);if(!el)return;var b=el.getBoundingClientRect();if(b.top<=y&&b.bottom>y)k=id});
      if(!k&&document.getElementById('word-lid').getBoundingClientRect().top<=y)k='contact';
    }
  }
  $$('#links a').forEach(function(a){if(a.dataset.k===k)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
}
var par=$('[data-par]'),pv=$('#bg');
function onScroll(){
  var y=scrollY;
  nav.classList.toggle('compact',y>40);
  if(!nav.classList.contains('open')){
    if(y>260&&y>lastY+6)nav.classList.add('hide');else if(y<lastY-6||y<120)nav.classList.remove('hide');
  }
  lastY=y;
  if(par&&!reduce&&innerWidth>=768&&y<innerHeight*1.2)pv.style.transform='translateY('+Math.min(24,y*.06).toFixed(1)+'px)';
  activeNav();
}
var sched=false;
addEventListener('scroll',function(){if(!sched){sched=true;add(function(){sched=false;onScroll();return false})}},{passive:true});
document.addEventListener('focusin',function(e){if(nav.contains(e.target))nav.classList.remove('hide')});

/* ---------- botones magnéticos (solo puntero fino) ---------- */
if(fine&&!reduce){
  document.addEventListener('pointermove',function(e){
    var b=e.target.closest&&e.target.closest('.btn');
    if(!b||b.disabled)return;
    var r=b.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width*12,y=(e.clientY-r.top-r.height/2)/r.height*12;
    b.style.translate=Math.max(-6,Math.min(6,x))+'px '+Math.max(-6,Math.min(6,y))+'px';
  },{passive:true});
  document.addEventListener('pointerout',function(e){var b=e.target.closest&&e.target.closest('.btn');if(b)b.style.translate=''},{passive:true});
}

/* ---------- formularios ---------- */
$$('[data-f]').forEach(function(b){b.addEventListener('click',function(){$$('[data-f]').forEach(function(x){x.setAttribute('aria-selected',x===b)});$('#f-apply').hidden=b.dataset.f!=='apply';$('#f-contact').hidden=b.dataset.f!=='contact'})});
$$('form[data-endpoint]').forEach(function(f){
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var st=$('.status',f),fd=new FormData(f);
    var set=function(t,c){st.textContent=t;st.className='status '+(c||'')};
    if(fd.get('website_hp'))return set('Bedankt!','ok');
    var bad=$$('[required]',f).filter(function(i){return i.type==='checkbox'?!i.checked:!i.value.trim()})[0];
    if(bad){bad.focus();return set(bad.type==='checkbox'?'Bevestig de toestemming om verder te gaan.':'Vul alle verplichte velden in.','err')}
    var em=$('input[type=email]',f);if(em&&!/^\S+@\S+\.\S+$/.test(em.value)){em.focus();return set('Dit e-mailadres lijkt niet te kloppen.','err')}
    var body={};fd.forEach(function(v,k){if(k==='website_hp'||k==='answers')return;body[k]=v});
    body.consent=true;
    if(f.dataset.kind==='apply')body.answers=$$('[name=answers]',f).map(function(t){return t.value.trim()});
    var btn=$('button[type=submit]',f);btn.disabled=true;set('Verzenden…');
    fetch(f.dataset.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){if(r.status===201||r.ok){f.reset();set('Bedankt! We hebben je bericht ontvangen.','ok')}else if(r.status===429)set('Te veel pogingen. Probeer later opnieuw.','err');else if(r.status===404||r.status>=500)set('Demo: er is nog geen server gekoppeld, je bericht is niet verzonden.','err');else set('Controleer je gegevens en probeer opnieuw.','err')})
      .catch(function(){set('Demo: geen verbinding met de server, je bericht is niet verzonden.','err')})
      .then(function(){btn.disabled=false});
  });
});

/* ---------- video hero ---------- */
(function(){
  var v=$('#bg'),c=navigator.connection||{};
  if(reduce||c.saveData){v.classList.add('on');return}
  v.src='assets/hero-bg.mp4';v.addEventListener('canplay',function(){v.classList.add('on');v.play().catch(function(){})},{once:true});v.load();
})();

/* ---------- arranque ---------- */
Promise.all([fetch('../../shared/directory.json').then(function(r){return r.json()}),fetch('dims.json').then(function(r){return r.json()}).catch(function(){return{}})]).then(function(a){
  D=a[0];DIMS=a[1];PEOPLE=D.people;
  PEOPLE.forEach(function(p){BY[p.slug]=p});
  OND=PEOPLE.filter(function(p){return p.kind==='ondernemer'});BED=PEOPLE.filter(function(p){return p.kind==='onderneming'});
  EV=D.events;EV.forEach(function(e){EVBY[e.slug]=e});
  fillSelects();renderHome();renderAgenda();
  /* mismo filtro para ondernemers y ondernemingen: la vista de lista se re-renderiza al cambiar de modo */
  route();onScroll();
  watch(document);
}).catch(function(){$('#v-home').insertAdjacentHTML('afterbegin','<p class="load">De gegevens konden niet geladen worden. Probeer het later opnieuw.</p>')});
})();

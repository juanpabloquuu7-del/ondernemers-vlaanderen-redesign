(function(){
'use strict';
var RMq=matchMedia('(prefers-reduced-motion: reduce)'),RM=function(){return RMq.matches};
var FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
var API=window.OV_API||'/api',NOAPI=/[?&]noapi=1/.test(location.search);
var BASE='../../',HOME_TITLE=document.title;
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
var D,DIMS={},byslug={},evs={};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function norm(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase()}
function excerpt(b){b=String(b||'').replace(/\s+/g,' ').trim();if(b.length<=150)return b;var s=b.slice(0,150),m=s.match(/^[\s\S]*[.!?]["”’]?(?=\s|$)/);if(m&&m[0].length>40)return m[0];return s.replace(/\s+\S*$/,'').replace(/[\s,;:\-–—]+$/,'')+'…'}
function loc(p){return [p.municipality,p.province].filter(Boolean).join(', ')}
var MON=['JAN','FEB','MRT','APR','MEI','JUN','JUL','AUG','SEP','OKT','NOV','DEC'];
var longDate=new Intl.DateTimeFormat('nl-BE',{day:'numeric',month:'long',year:'numeric'});
function dt(s){return new Date(s+'T12:00:00')}

/* ---------- un solo rAF compartido ---------- */
var tasks=[],raf=0;
function sched(fn){if(tasks.indexOf(fn)<0)tasks.push(fn);if(!raf)raf=requestAnimationFrame(tick)}
function tick(t){raf=0;var cur=tasks;tasks=[];cur.forEach(function(f){if(f(t)!==false)tasks.push(f)});if(tasks.length&&!raf)raf=requestAnimationFrame(tick)}

/* ---------- reveal: una sola instancia ---------- */
var io;
function observe(){
  if(!io)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -6% 0px'});
  $$('.rv:not(.in)').forEach(function(el){io.observe(el)});
}

/* ---------- tarjeta / imágenes ---------- */
function card(p,i){
  var land=p.kind==='onderneming',w=480,h=land?320:720;
  return '<a class="card rv" href="#/'+p.kind+'/'+p.slug+'" data-slug="'+p.slug+'" style="--i:'+(i<6?i:0)+'"><div class="ph" style="aspect-ratio:'+w+'/'+h+'"><img src="'+BASE+p.photo.thumb+'" alt="" width="'+w+'" height="'+h+'" loading="lazy" decoding="async"></div><span class="t">'+esc(p.name)+'</span><span class="s">'+esc(p.subtitle)+'</span><span class="loc">'+esc(loc(p))+'</span></a>';
}
function dim(src){var d=DIMS[src];return d||[1100,734]}

/* ---------- directorio ---------- */
function Dir(kind,root){
  var all=D.people.filter(function(p){return p.kind===kind}),isP=kind==='ondernemer',one=isP?'ondernemer':'onderneming',many=isP?'ondernemers':'ondernemingen';
  var st={q:'',prov:'',mun:'',sec:''},list=all,n=24,PAGE=24;
  root.innerHTML='<form class="filters" role="search" onsubmit="return false"><label class="f-q">Zoek een '+one+'<input type="search" placeholder="Naam, beroep of gemeente" autocomplete="off"></label>'+
   '<label>Provincie<select class="sp"><option value="">Alle provincies</option>'+D.provinces.map(function(p){return '<option value="'+p.slug+'">'+esc(p.label)+'</option>'}).join('')+'</select></label>'+
   '<label>Gemeente<select class="sm" disabled><option value="">Alle gemeenten</option></select></label>'+
   '<label>Sector<select class="ss"><option value="">Alle sectoren</option>'+D.sectors.map(function(p){return '<option value="'+p.slug+'">'+esc(p.label)+'</option>'}).join('')+'</select></label>'+
   '<button type="button" class="linkbtn clear">Filters wissen</button></form>'+
   '<p class="count" role="status" aria-live="polite"></p><div class="grid '+(isP?'g-p':'g-c')+'"></div>'+
   '<div class="empty" hidden><h3>Geen '+many+' gevonden</h3><p>Pas je zoekopdracht aan of wis de filters.</p><button type="button" class="btn ghost clear">Filters wissen</button></div>'+
   '<div class="more"><button type="button" class="btn ghost">Meer laden</button></div>';
  var q=$('input',root),sp=$('.sp',root),sm=$('.sm',root),ss=$('.ss',root),grid=$('.grid',root),cnt=$('.count',root),empty=$('.empty',root),more=$('.more',root),mb=$('.more .btn',root),tm;
  function filter(){
    var qq=norm(st.q.trim());
    list=all.filter(function(p){
      if(st.prov&&p.provinceSlug!==st.prov)return false;if(st.mun&&p.municipalitySlug!==st.mun)return false;if(st.sec&&p.sectorSlug!==st.sec)return false;
      return !qq||norm(p.name+' '+p.subtitle+' '+p.municipality).indexOf(qq)>-1});
    n=PAGE;draw()}
  function draw(){
    grid.innerHTML=list.slice(0,n).map(function(p,i){return card(p,i)}).join('');
    meta();observe()}
  function meta(){
    var f=st.q||st.prov||st.mun||st.sec;
    cnt.textContent=(f?list.length+' van '+all.length:list.length)+' '+(list.length===1&&!f?one:many)+(f?' gevonden':'');
    empty.hidden=list.length>0;grid.hidden=!list.length;
    more.hidden=n>=list.length;mb.textContent='Meer laden ('+Math.min(n,list.length)+' van '+list.length+')'}
  mb.addEventListener('click',function(){
    var from=n;n+=PAGE;
    grid.insertAdjacentHTML('beforeend',list.slice(from,n).map(function(p,i){return card(p,i)}).join(''));meta();observe()});
  q.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(function(){st.q=q.value;filter()},120)});
  sp.addEventListener('change',function(){
    st.prov=sp.value;st.mun='';var pr=D.provinces.filter(function(p){return p.slug===st.prov})[0];
    sm.innerHTML='<option value="">Alle gemeenten</option>'+(pr?pr.municipalities.map(function(m){return '<option value="'+m.slug+'">'+esc(m.label)+'</option>'}).join(''):'');sm.disabled=!pr;filter()});
  sm.addEventListener('change',function(){st.mun=sm.value;filter()});
  ss.addEventListener('change',function(){st.sec=ss.value;filter()});
  $$('.clear',root).forEach(function(b){b.addEventListener('click',function(){q.value='';sp.value=sm.value=ss.value='';sm.disabled=true;sm.innerHTML='<option value="">Alle gemeenten</option>';st={q:'',prov:'',mun:'',sec:''};filter()})});
  draw();
}

/* ---------- home ---------- */
function build(){
  var P=D.people,ond=P.filter(function(p){return p.kind==='ondernemer'});
  var partners=[['niels-van-rijsselberghe','SBB Accountants & Adviseurs'],['gunther-de-vleeshouwer','INVESTINSPAIN'],['tom-noyez','Noyez Performance']];
  /* marquee */
  var nm=partners.map(function(x){return x[1]});nm=nm.concat(nm);var mh=nm.map(function(x){return '<div class="logo">'+esc(x)+'</div>'}).join('');$('#marquee').innerHTML=mh+mh;
  /* contadores */
  var cs=[[ond.length,'Ondernemers'],[D.events.length+D.upcoming.length,'Events in 2026'],[partners.length,'Partners']];
  $('#cnt').innerHTML=cs.map(function(c){return '<div><b data-to="'+c[0]+'">'+(RM()?c[0]:0)+'</b><span>'+c[1]+'</span></div>'}).join('');
  /* faq */
  $('#faq').innerHTML=D.faq.map(function(f){return '<details><summary>'+esc(f.q)+'</summary><p>'+esc(f.a)+'</p></details>'}).join('');
  /* destacados */
  var ft=P.filter(function(p){return p.featured&&p.kind==='ondernemer'});
  $('#feat').innerHTML=ft.map(function(p,i){return card(p,i)}).join('');
  $('#feat').insertAdjacentHTML('afterend','<div style="margin-top:36px"><a class="btn ghost arrow" href="#all">Bekijk alle '+ond.length+' ondernemers</a></div>');
  Dir('ondernemer',$('#dir-ondernemer'));Dir('onderneming',$('#dir-onderneming'));
  /* agenda */
  $('#upcoming').innerHTML=D.upcoming.map(function(u,i){var d=dt(u.date);return '<article class="up rv" style="--i:'+i+'"><div class="dbox"><b>'+d.getDate()+'</b><span>'+MON[d.getMonth()]+' '+d.getFullYear()+'</span></div><div><h3>'+esc(u.title)+'</h3><p>'+esc(u.place)+'</p></div></article>'}).join('');
  $('#past').innerHTML=D.events.map(function(e,i){var c=dim(e.cover);
    return '<a class="card ecard rv" href="#/event/'+e.slug+'" data-slug="'+e.slug+'" style="--i:'+(i<6?i%2:0)+'"><div class="ph" style="aspect-ratio:'+c[0]+'/'+c[1]+'"><img src="'+BASE+e.cover+'" alt="" width="'+c[0]+'" height="'+c[1]+'" loading="lazy" decoding="async">'+
    '<span class="badge">'+(e.photoCount?e.photoCount+' foto’s':'')+(e.video?(e.photoCount?' · ':'')+'aftermovie':'')+'</span></div><span class="t">'+esc(e.title)+'</span><span class="loc">'+esc(e.dateLabel)+' · '+esc(e.place)+'</span></a>'}).join('');
  /* partners */
  $('#parGrid').innerHTML=partners.map(function(x,i){var p=byslug[x[0]];
    return '<a class="pcard rv" href="#/ondernemer/'+p.slug+'" data-slug="'+p.slug+'" style="--i:'+i+'"><div class="ph" style="aspect-ratio:480/720"><img src="'+BASE+p.photo.thumb+'" alt="" width="480" height="720" loading="lazy" decoding="async"></div><div class="body"><span class="tier">Partner</span><h3>'+esc(p.name)+'</h3><span class="co">'+esc(x[1])+'</span><p>'+esc(excerpt(p.bio[0]))+'</p></div></a>'}).join('');
  observe();
}

/* ---------- detalle ---------- */
function chip(t){return t?'<span class="chip">'+esc(t)+'</span>':''}
function pageTitle(t){document.title=t+' — Ondernemers Vlaanderen'}
function personView(p){
  var land=p.kind==='onderneming',list=D.people.filter(function(x){return x.kind===p.kind}),i=list.indexOf(p),pv=list[(i-1+list.length)%list.length],nx=list[(i+1)%list.length];
  var w=land?480:480,h=land?320:720;
  var h2='<button class="back" data-back><span>←</span>Terug naar het overzicht</button><div class="fiche'+(land?' land':'')+'">'+
   '<div class="fphoto" style="aspect-ratio:'+w+'/'+h+'"><img src="'+BASE+p.photo.thumb+'" alt="Portret van '+esc(p.name)+'" width="'+w+'" height="'+h+'" id="fimg"></div>'+
   '<div class="finfo fxs"><p class="eyebrow">'+(land?'Onderneming':'Ondernemer')+'</p><h1 id="ftitle" tabindex="-1">'+esc(p.name)+'</h1><p class="sub">// '+esc(p.subtitle)+'</p>'+
   '<div class="chips">'+chip(p.sector)+chip(p.province)+chip(p.municipality)+(p.extras||[]).map(function(x){return chip(x==='podcast'?'Podcast':'Reportage')}).join('')+'</div>'+
   '<div class="bio">'+p.bio.map(function(b){return '<p>'+esc(b)+'</p>'}).join('')+'</div>'+
   (p.website?'<div class="acts"><a class="btn arrow" href="'+esc(p.website)+'" target="_blank" rel="noopener">Bezoek de website</a></div>':'')+'</div></div>';
  if(p.gallery&&p.gallery.length)h2+='<div class="gal" data-gal>'+p.gallery.map(function(g,k){var d=dim(g);return '<button class="gi" data-k="'+k+'" style="--ar:'+(d[0]/d[1]).toFixed(4)+'" aria-label="Foto '+(k+1)+' vergroten"><img src="'+BASE+g+'" alt="'+esc(p.name)+' — foto '+(k+1)+'" width="'+d[0]+'" height="'+d[1]+'" loading="lazy" decoding="async"></button>'}).join('')+'</div>';
  h2+='<nav class="pager" aria-label="Andere profielen"><a class="pv" href="#/'+p.kind+'/'+pv.slug+'" data-rep><small>← Vorige</small><b>'+esc(pv.name)+'</b></a><a class="nx" href="#/'+p.kind+'/'+nx.slug+'" data-rep><small>Volgende →</small><b>'+esc(nx.name)+'</b></a></nav>';
  return {html:h2,title:p.name,gal:(p.gallery||[]).map(function(g,k){return {src:BASE+g,alt:p.name+' — foto '+(k+1)}}),full:BASE+p.photo.full};
}
function eventView(e){
  var imgs=e.gallery.length?e.gallery:[e.cover];
  var h2='<button class="back" data-back><span>←</span>Terug naar de agenda</button><div class="evh"><p class="when">'+esc(longDate.format(dt(e.date)))+'</p><h1 id="ftitle" tabindex="-1">'+esc(e.title)+'</h1><p class="place">'+esc(e.place)+'</p>'+
   (e.photoCount>e.gallery.length&&e.gallery.length?'<p class="place">Selectie van '+e.gallery.length+' uit '+e.photoCount+' foto’s</p>':'')+
   (e.video?'<div class="acts"><button class="btn arrow" id="vbtn" type="button">Bekijk de aftermovie</button></div>':'')+'</div>'+
   (e.video?'<div class="vid" id="vid" hidden></div>':'')+
   '<div class="gal" data-gal>'+imgs.map(function(g,k){var d=dim(g);return '<button class="gi" data-k="'+k+'" style="--ar:'+(d[0]/d[1]).toFixed(4)+'" aria-label="Foto '+(k+1)+' vergroten"><img src="'+BASE+g+'" alt="'+esc(e.title)+' — foto '+(k+1)+'" width="'+d[0]+'" height="'+d[1]+'" loading="lazy" decoding="async"></button>'}).join('')+'</div>';
  return {html:h2,title:e.title,gal:imgs.map(function(g,k){return {src:BASE+g,alt:e.title+' — foto '+(k+1)}}),video:e.video,cover:BASE+e.cover};
}

/* ---------- router con View Transitions ---------- */
var home=$('#home'),view=$('#view'),viewIn=$('#viewIn'),mode='home',savedY=0,lastSlug='',curGal=[];
history.scrollRestoration='manual';
var RX=/^#\/(ondernemer|onderneming|event)\/([\w-]+)/;
function show(h,restore){
  var m=h.match(RX),it=m&&(m[1]==='event'?evs[m[2]]:(byslug[m[2]]&&byslug[m[2]].kind===m[1]?byslug[m[2]]:null));
  if(it){
    if(mode==='home')savedY=scrollY;
    var v=m[1]==='event'?eventView(it):personView(it);curGal=v.gal;lastSlug=m[2];
    viewIn.innerHTML=v.html;home.hidden=true;view.hidden=false;mode='view';pageTitle(v.title);
    scrollTo({top:0,behavior:'instant'});
    var fi=$('#fimg');if(fi){var im=new Image();im.src=v.full;im.onload=function(){if(fi.isConnected)fi.src=v.full}}
    var vb=$('#vbtn');if(vb)vb.onclick=function(){var box=$('#vid');box.innerHTML='<video controls preload="none" playsinline poster="'+esc(v.cover)+'" src="'+esc(v.video)+'"></video>';box.hidden=false;var vd=$('video',box);vd.play().catch(function(){});vb.hidden=true;box.scrollIntoView({behavior:RM()?'auto':'smooth',block:'center'})};
    $('#ftitle').focus({preventScroll:true});
    observe();
  }else{
    var was=mode;mode='home';view.hidden=true;viewIn.innerHTML='';home.hidden=false;document.title=HOME_TITLE;
    if(was==='view'){
      if(restore)scrollTo({top:savedY,behavior:'instant'});
      else{var el=m?null:document.getElementById(h.slice(1));scrollTo({top:el?el.getBoundingClientRect().top+scrollY:0,behavior:'instant'})}
      var c=$$('.card[data-slug="'+lastSlug+'"]').filter(function(a){var r=a.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight})[0];
      if(c){var pe=$('.ph',c);pe.style.viewTransitionName='ph';c.focus({preventScroll:true});show.named=pe}
    }
  }
  if(!document.startViewTransition||RM()){var t=mode==='view'?view:home;t.classList.remove('fx');void t.offsetWidth;t.classList.add('fx')}
  onScroll();
}
function go(h,opts){
  opts=opts||{};
  var run=function(){
    if(opts.rep)history.replaceState(history.state,'',h);else if(opts.push!==false)history.pushState({app:1},'',h);
    show(h,opts.restore)};
  vt(run,opts.from);
}
function vt(fn,fromEl){
  if(!document.startViewTransition||RM()){fn();return}
  var named=fromEl&&$('.fphoto,.ph',fromEl);if(named&&named.classList.contains('ph'))named.style.viewTransitionName='ph';else named=null;
  var t=document.startViewTransition(function(){fn()});
  t.ready.catch(function(){});t.updateCallbackDone.catch(function(){});t.finished.then(clean,clean);
  function clean(){if(named)named.style.viewTransitionName='';if(show.named){show.named.style.viewTransitionName='';show.named=null}}
}
document.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey)return;
  var a=e.target.closest('a[href^="#"]'),b=e.target.closest('[data-back]');
  if(b){e.preventDefault();
    if(history.state&&history.state.app){history.back()}
    else{var sec=/^#\/event/.test(location.hash)?'#agenda':(/onderneming\//.test(location.hash)?'#ondernemingen':'#ondernemers');go(sec,{rep:1,restore:false})}
    return}
  if(!a)return;
  var h=a.getAttribute('href');
  if(a.dataset.tab)selectTab(a.dataset.tab);
  if(RX.test(h)){e.preventDefault();go(h,{from:a,rep:a.hasAttribute('data-rep')})}
  else if(mode==='view'){e.preventDefault();go(h,{restore:false})}
  if(a.closest('#menu'))menu(false);
});
addEventListener('popstate',function(){var h=location.hash,isV=RX.test(h);
  if(!isV&&mode==='home')return;
  vt(function(){show(h,true)})});

/* ---------- lightbox ---------- */
var lb=$('#lb'),lbS=$('#lbS'),front=$('#lbA'),back=$('#lbB'),LB={i:0,list:[],op:null},lbIn=['#home','#view','#nav','footer'];
function lbShow(i){
  var n=LB.list.length;i=(i+n)%n;LB.i=i;var it=LB.list[i],b=back;
  b.alt=it.alt;b.src=it.src;
  var done=function(){if(LB.i!==i)return;b.classList.add('on');front.classList.remove('on');back=front;front=b};
  (b.decode?b.decode():Promise.resolve()).then(done,done);
  $('#lbCap').textContent=(i+1)+' / '+n;
  var nx=new Image();nx.src=LB.list[(i+1)%n].src;
}
function lbOpen(list,i,op){LB.list=list;LB.op=op;front.classList.remove('on');back.classList.remove('on');front.removeAttribute('src');back.removeAttribute('src');
  lb.classList.add('open');lb.setAttribute('aria-hidden','false');document.documentElement.classList.add('lock');lbIn.forEach(function(s){var e=$(s);e&&e.setAttribute('inert','')});
  lbShow(i);$('#lbC').focus()}
function lbClose(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');document.documentElement.classList.remove('lock');lbIn.forEach(function(s){var e=$(s);e&&e.removeAttribute('inert')});LB.op&&LB.op.focus&&LB.op.focus({preventScroll:true})}
document.addEventListener('click',function(e){var g=e.target.closest('.gi');if(g)lbOpen(curGal,+g.dataset.k,g)});
$('#lbC').onclick=lbClose;$('#lbP').onclick=function(){lbShow(LB.i-1)};$('#lbN').onclick=function(){lbShow(LB.i+1)};
lb.addEventListener('click',function(e){if(e.target===lb)lbClose()});
document.addEventListener('keydown',function(e){
  if(!lb.classList.contains('open'))return;
  if(e.key==='Escape'){e.preventDefault();lbClose()}
  else if(e.key==='ArrowLeft')lbShow(LB.i-1);else if(e.key==='ArrowRight')lbShow(LB.i+1);
  else if(e.key==='Tab'){var bs=$$('button',lb).filter(function(b){return b.offsetParent!==null}),f=bs[0],l=bs[bs.length-1];
    if(e.shiftKey&&document.activeElement===f){e.preventDefault();l.focus()}else if(!e.shiftKey&&document.activeElement===l){e.preventDefault();f.focus()}}
});
(function(){var x0=0,t0=0,dx=0,on=false;
  lbS.addEventListener('pointerdown',function(e){on=true;x0=e.clientX;t0=e.timeStamp;dx=0;lbS.classList.add('drag');lbS.setPointerCapture(e.pointerId)});
  lbS.addEventListener('pointermove',function(e){if(!on)return;dx=e.clientX-x0;lbS.style.transform='translate3d('+dx+'px,0,0)'});
  function end(e){if(!on)return;on=false;lbS.classList.remove('drag');lbS.style.transform='';var v=Math.abs(dx)/Math.max(1,e.timeStamp-t0);
    if(Math.abs(dx)>60||(Math.abs(dx)>24&&v>.4))lbShow(LB.i+(dx<0?1:-1))}
  lbS.addEventListener('pointerup',end);lbS.addEventListener('pointercancel',end)})();

/* ---------- menú, pestañas, formularios ---------- */
var menuEl=$('#menu'),burger=$('#burger'),navEl=$('#nav');
function menu(o){menuEl.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)}
burger.onclick=function(){menu(!menuEl.classList.contains('open'))};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&menuEl.classList.contains('open')){menu(false);burger.focus()}});
var tabBtns=$$('.forms .tabs button');
function pick(b){tabBtns.forEach(function(x){x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1});$('#f-apply').hidden=b.dataset.f!=='apply';$('#f-contact').hidden=b.dataset.f!=='contact'}
function selectTab(n){pick($('#tb-'+n))}
tabBtns.forEach(function(b,i){b.addEventListener('click',function(){pick(b)});
  b.addEventListener('keydown',function(e){var j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabBtns.length-1:-1;if(j<0)return;e.preventDefault();j=(j+tabBtns.length)%tabBtns.length;pick(tabBtns[j]);tabBtns[j].focus()})});
function demo(m,f){m.className='msg ok';m.textContent='Demo-modus: er is nog geen server gekoppeld, er is niets verstuurd (POST '+API+'/'+f.dataset.ep+').'}
$$('form[data-ep]').forEach(function(f){f.addEventListener('submit',function(e){
  e.preventDefault();var msg=$('.msg',f),fd=new FormData(f);
  if(fd.get('website_hp'))return;
  if(!f.checkValidity()){msg.className='msg err';msg.textContent='Controleer de verplichte velden en het akkoord.';var bad=f.querySelector(':invalid');bad&&bad.focus();return}
  var body={};fd.forEach(function(v,k){if(k!=='website_hp'&&!/^a\d$/.test(k))body[k]=v});body.consent=true;
  if(f.dataset.ep==='apply')body.answers=[1,2,3,4,5].map(function(n){return fd.get('a'+n)||''});
  if(NOAPI){demo(msg,f);return}
  var btn=$('button[type=submit]',f);btn.disabled=true;
  fetch(API+'/'+f.dataset.ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
   .then(function(r){if(r.ok){msg.className='msg ok';msg.textContent='Bedankt! We nemen snel contact op.';f.reset()}else if(r.status===429){msg.className='msg err';msg.textContent='Te veel pogingen. Probeer het later opnieuw.'}else if(r.status===404||r.status===405||r.status===501){demo(msg,f)}else{msg.className='msg err';msg.textContent='Er ging iets mis. Controleer je gegevens.'}})
   .catch(function(){demo(msg,f)}).then(function(){btn.disabled=false});
})});

/* botones magnéticos (≤6px, solo puntero fino) */
if(FINE&&!RM()){
  document.addEventListener('pointermove',function(e){var b=e.target.closest&&e.target.closest('.btn');if(!b||b.disabled)return;var r=b.getBoundingClientRect();
    b.style.setProperty('--mx',Math.max(-6,Math.min(6,(e.clientX-r.left-r.width/2)*.12))+'px');b.style.setProperty('--my',Math.max(-6,Math.min(6,(e.clientY-r.top-r.height/2)*.2))+'px')},{passive:true});
  document.addEventListener('pointerout',function(e){var b=e.target.closest&&e.target.closest('.btn');if(b&&!b.contains(e.relatedTarget)){b.style.setProperty('--mx','0px');b.style.setProperty('--my','0px')}},{passive:true});
}

/* ---------- scroll-linked (un solo rAF) ---------- */
var big=$('#bigline'),words=[],steps=$$('.step'),numEl=$('#stepNum'),prog=$('#prog'),heroIn=$('#heroIn'),heroMedia=$('#heroMedia'),bg=$('#bgtext'),secOnd=$('#ondernemers'),fph=$('#founderPh'),stepsEl=$('#steps'),curStep=-1,lastN=0,lastY=0,ticking=false;
(function(){
  function walk(n,g){n.childNodes.forEach(function(c){
    if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}var s=document.createElement('span');s.className='w'+(g?' g':'');s.textContent=t;words.push(s);f.appendChild(s)});c.replaceWith(f)}
    else if(c.nodeType===1)walk(c,c.classList.contains('g'))})}
  walk(big,false);
  /* titular del hero: palabra a palabra con máscara */
  var h1=$('#h1'),k=0;
  (function split(n){[].slice.call(n.childNodes).forEach(function(c){
    if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(t){if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}var w=document.createElement('span');w.className='wm';w.style.setProperty('--w',k++);w.innerHTML='<span>'+esc(t)+'</span>';f.appendChild(w)});c.replaceWith(f)}
    else if(c.nodeType===1)split(c)})})(h1);
})();
heroMedia.addEventListener('animationend',function(){heroMedia.classList.add('done')});
function clamp(v){return v<0?0:v>1?1:v}
function onScroll(){
  ticking=false;
  var vh=innerHeight,vw=innerWidth,y=scrollY,rm=RM(),i;
  navEl.classList.toggle('compact',y>40);
  if(y<120||y<lastY-3)navEl.classList.remove('off');else if(y>vh*.6&&y>lastY+3&&!menuEl.classList.contains('open'))navEl.classList.add('off');
  lastY=y;
  if(mode!=='home')return false;
  /* lecturas */
  var rb=big.getBoundingClientRect(),rs=stepsEl.getBoundingClientRect(),ro=secOnd.getBoundingClientRect(),rf=fph.getBoundingClientRect(),best=-1,bd=1e9;
  if(vw>860&&rs.bottom>-vh&&rs.top<vh*2)steps.forEach(function(s,k){var q=s.getBoundingClientRect(),d=Math.abs(q.top+q.height/2-vh/2);if(d<bd){bd=d;best=k}});
  if(!rm){
    if(y<vh*1.1){
      heroIn.style.transform='translate3d(0,'+(y*.14).toFixed(1)+'px,0)';heroIn.style.opacity=Math.max(0,1-y/(vh*.75)).toFixed(3);
      if(heroMedia.classList.contains('done')){heroMedia.style.transform=vw>900?'translate3d(0,'+Math.min(24,y*.04).toFixed(1)+'px,0) scale('+(1+y/vh*.05).toFixed(4)+')':''}
    }
    var pg=clamp((ro.top*-1+vh*.2)/(ro.height+vh*.2));bg.style.transform='translate3d('+(-pg*vw*.3).toFixed(1)+'px,0,0)';
    if(vw>860){prog.style.transform='scaleY('+clamp((vh*.5-rs.top-vh*.14)/(rs.height-vh*.3)).toFixed(3)+')'}
    var fp=clamp((vh*.95-rf.top)/(vh*.65));fph.style.clipPath='inset('+((1-fp)*40).toFixed(2)+'% 0 0 0 round 6px)';fph.firstElementChild.style.transform='scale('+(1+(1-fp)*.18).toFixed(4)+')';
  }
  var p=clamp((vh*.85-rb.top)/(vh*.55+rb.height*.6)),n=Math.round(p*words.length);
  if(rm){if(lastN!==words.length){words.forEach(function(w){w.classList.add('on')});lastN=words.length}}
  else if(n!==lastN){for(i=Math.min(n,lastN);i<Math.max(n,lastN);i++)words[i].classList.toggle('on',i<n);lastN=n}
  if(best>-1&&best!==curStep){var first=curStep<0;curStep=best;steps.forEach(function(s,k){s.classList.toggle('on',k===best)});numEl.textContent='0'+(best+1);
    if(!first&&!rm&&numEl.animate)numEl.animate([{opacity:.15,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.16,1,.3,1)'})}
  return false;
}
addEventListener('scroll',function(){if(!ticking){ticking=true;sched(onScroll)}},{passive:true});
addEventListener('resize',function(){curStep=-1;sched(onScroll)});

/* contadores: count-up expo-out 1.6 s al entrar */
function countUp(el){
  var to=+el.dataset.to,t0=0;
  if(RM()){el.textContent=to;return}
  sched(function step(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1600),e=k>=1?1:1-Math.pow(2,-10*k);el.textContent=Math.round(to*e);return k<1});
}
/* sección activa en la cabecera */
function navSpy(){
  var map={};$$('#menu a').forEach(function(a){map[a.getAttribute('href').slice(1)]=a});map.join=$('#menu a[data-tab=contact]');
  var s=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var a=map[e.target.id];$$('#menu a').forEach(function(x){x.removeAttribute('aria-current')});a&&a.setAttribute('aria-current','true')}})},{rootMargin:'-40% 0px -55% 0px'});
  Object.keys(map).forEach(function(id){var el=document.getElementById(id);el&&s.observe(el)});
  new IntersectionObserver(function(es){if(es[0].isIntersecting)$$('#menu a').forEach(function(x){x.removeAttribute('aria-current')})},{rootMargin:'0px 0px -85% 0px'}).observe($('#top'));
}
function video(){
  var vid=$('#hv'),lite=RM()||matchMedia('(max-width:700px)').matches||(navigator.connection&&navigator.connection.saveData);
  if(lite){vid.remove();return}
  vid.src=vid.dataset.src;
  new IntersectionObserver(function(es){es.forEach(function(e){e.isIntersecting?vid.play().catch(function(){}):vid.pause()})}).observe(vid);
}

/* ---------- arranque ---------- */
Promise.all([fetch('../../shared/directory.json').then(function(r){return r.json()}),fetch('dims.json').then(function(r){return r.ok?r.json():{}}).catch(function(){return {}})]).then(function(r){
  D=r[0];DIMS=r[1];D.people.forEach(function(p){byslug[p.slug]=p});D.events.forEach(function(e){evs[e.slug]=e});
  build();
  var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){$$('b[data-to]',e.target).forEach(countUp);cio.unobserve(e.target)}})},{threshold:.5});cio.observe($('#cnt'));
  navSpy();video();
  var h=location.hash;
  if(RX.test(h))show(h,false);else{onScroll();if(h.length>1){var el=document.getElementById(h.slice(1));el&&el.scrollIntoView()}}
}).catch(function(){
  $('#dir-ondernemer').innerHTML='<p class="lead">De gegevens konden niet geladen worden. Probeer het later opnieuw.</p>';observe();
});
})();

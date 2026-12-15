// Beheerpaneel (NL). Praat met /api/admin/* op dezelfde server (cookie-sessie). Geen dependencies.
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const app = $('#app');
let dir = { provinces: [], sectors: [] }; // lijsten voor de keuzemenu's (uit /api/directory)
let tab = 'members';

function toast(msg, bad) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'on' + (bad ? ' bad' : '');
  clearTimeout(toast.h);
  toast.h = setTimeout(() => (t.className = ''), 3000);
}

async function api(path, opts = {}) {
  const init = { credentials: 'same-origin', ...opts };
  if (opts.json !== undefined) {
    init.method ||= 'POST';
    init.headers = { 'content-type': 'application/json' };
    init.body = JSON.stringify(opts.json);
  }
  const r = await fetch('/api/admin' + path, init);
  if (r.status === 401) { showLogin(); throw new Error('401'); }
  if (r.status === 204) return null;
  const ct = r.headers.get('content-type') || '';
  const body = ct.includes('json') ? await r.json() : await r.text();
  if (!r.ok) {
    const e = new Error(body.errors ? Object.entries(body.errors).map(([k, v]) => `${k}: ${v}`).join(' · ') : body.error || 'Fout');
    e.shown = true;
    throw e;
  }
  return body;
}
const fail = (e) => { if (e.message !== '401') toast(e.message === 'Failed to fetch' ? 'Geen verbinding met de server' : e.message, true); };

// ---------- start / login ----------
async function start() {
  try {
    await api('/newsletter'); // sessiecheck + serverdetectie
  } catch (e) {
    if (e.message === '401') return;
    return showNoServer();
  }
  fetch('/api/directory').then((r) => r.json()).then((d) => (dir = d)).catch(() => {}).finally(showApp);
}

function showNoServer() {
  app.innerHTML = `<div class="warn"><h2>Admin werkt alleen met de server</h2>
    <p>Deze pagina heeft de Ondernemers Vlaanderen-server nodig om foto's, members en events te beheren. Op de statische versie (GitHub Pages) is dat niet mogelijk.</p>
    <p class="muted">Open het paneel via het adres van de server, bijvoorbeeld <code>https://jouw-server/admin/</code>.</p></div>`;
}

function showLogin() {
  app.innerHTML = `<form class="login" id="lf"><h1>Inloggen</h1><p class="muted">Beheer van Ondernemers Vlaanderen.</p>
    <div class="field"><label for="pw">Wachtwoord</label><input id="pw" type="password" autocomplete="current-password" autofocus required></div>
    <p class="err" id="le" role="alert"></p><button class="btn">Inloggen</button></form>`;
  $('#lf').onsubmit = async (ev) => {
    ev.preventDefault();
    const r = await fetch('/api/admin/login', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: $('#pw').value }) });
    if (r.ok) return start();
    $('#le').textContent = r.status === 429 ? 'Te veel pogingen, probeer het zo opnieuw.' : 'Wachtwoord klopt niet.';
  };
}

const TABS = { members: 'Members', partners: 'Partners', events: 'Events', news: 'Nieuwsbrief', forms: 'Aanvragen' };
function showApp() {
  app.innerHTML = `<header><span class="brand">Ondernemers <em>Vlaanderen</em> · beheer</span>
    <nav aria-label="Beheer">${Object.entries(TABS).map(([k, v]) => `<button data-t="${k}">${v}</button>`).join('')}</nav>
    <button class="btn ghost sm" id="out">Uitloggen</button></header><main id="main"></main>`;
  app.querySelectorAll('nav button').forEach((b) => (b.onclick = () => go(b.dataset.t)));
  $('#out').onclick = async () => { await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' }); showLogin(); };
  go(tab);
}
function go(t) {
  tab = t;
  app.querySelectorAll('nav button').forEach((b) => (b.dataset.t === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  ({ members: viewMembers, partners: viewPartners, events: viewEvents, news: viewNews, forms: viewForms })[t]().catch(fail);
}

// ---------- hulpjes: formulier in een dialog, afbeeldingen ----------
const field = (id, label, input, cls = '') => `<div class="field ${cls}"><label for="${id}">${label}</label>${input}</div>`;
const input = (id, v, extra = '') => `<input id="${id}" value="${esc(v)}" ${extra}>`;
const options = (list, cur) => list.map((x) => `<option ${x === cur ? 'selected' : ''}>${esc(x)}</option>`).join('');

async function upload(file) {
  const fd = new FormData();
  fd.append('file', file);
  return api('/upload', { method: 'POST', body: fd });
}

// Eén foto (single) of meerdere (galerij). Klikken of slepen. `state.value` houdt de Image(s) bij.
function imageField(box, state, { multiple = false, label }) {
  const draw = () => {
    const v = state.value;
    const list = multiple ? v : v ? [v] : [];
    box.innerHTML = `<label>${label}</label>
      <div class="drop" tabindex="0" role="button">${!multiple && v ? `<img src="${esc(v.thumb || v.url)}" alt="">` : ''}
      <span>${multiple ? 'Sleep foto’s hierheen of klik om te kiezen (meerdere mogelijk)' : v ? 'Sleep een nieuwe foto of klik om te vervangen' : 'Sleep een foto hierheen of klik om te kiezen'}</span></div>
      <input type="file" accept="image/*" hidden ${multiple ? 'multiple' : ''}>
      ${multiple && list.length ? `<div class="thumbs">${list.map((g, i) => `<div><img src="${esc(g.thumb || g.url)}" alt=""><button type="button" data-i="${i}" aria-label="Foto verwijderen">×</button></div>`).join('')}</div>` : ''}`;
    const drop = $('.drop', box), fi = $('input', box);
    drop.onclick = () => fi.click();
    drop.onkeydown = (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), fi.click());
    drop.ondragover = (e) => (e.preventDefault(), drop.classList.add('over'));
    drop.ondragleave = () => drop.classList.remove('over');
    drop.ondrop = (e) => (e.preventDefault(), drop.classList.remove('over'), add(e.dataTransfer.files));
    fi.onchange = () => add(fi.files);
    box.querySelectorAll('.thumbs button').forEach((b) => (b.onclick = () => (state.value.splice(+b.dataset.i, 1), draw())));
  };
  const add = async (files) => {
    const imgs = [...files].filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) return toast('Kies een afbeelding', true);
    $('.drop span', box).textContent = 'Bezig met uploaden…';
    try {
      for (const f of multiple ? imgs : imgs.slice(0, 1)) {
        const r = await upload(f);
        multiple ? state.value.push(r) : (state.value = r);
      }
    } catch (e) { fail(e); }
    draw();
  };
  draw();
}

// Opent dialog met `html`; `onSave(dialog)` geeft het te bewaren object terug (of gooit). `onDelete` optioneel.
function editor(title, html, { onSave, onDelete }) {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog"><h2>${title}</h2>${html}<p class="err" id="ee" role="alert"></p>
    <div class="actions"><span>${onDelete ? '<button type="button" class="btn danger" id="del">Verwijderen</button>' : ''}</span>
    <span><button type="button" class="btn ghost" id="cx">Annuleren</button> <button class="btn" id="ok">Bewaren</button></span></div></form>`;
  document.body.append(d);
  d.showModal();
  d.addEventListener('close', () => d.remove());
  $('#cx', d).onclick = () => d.close();
  $('form', d).onsubmit = async (ev) => {
    ev.preventDefault();
    const ok = $('#ok', d);
    ok.disabled = true;
    try { await onSave(d); d.close(); toast('Bewaard'); } catch (e) { $('#ee', d).textContent = e.message; ok.disabled = false; }
  };
  if (onDelete) $('#del', d).onclick = async () => {
    if (!confirm('Zeker weten? Dit verwijdert het definitief en kan niet ongedaan gemaakt worden.')) return;
    try { await onDelete(); d.close(); toast('Verwijderd'); } catch (e) { $('#ee', d).textContent = e.message; }
  };
  return d;
}
const clean = ({ id, status, ...rest }) => rest;

// ---------- Members ----------
async function viewMembers() {
  const list = await api('/members');
  const main = $('#main');
  main.innerHTML = `<h1>Members</h1><div class="bar"><div class="grow"><label class="muted" for="q">Zoeken</label><input id="q" type="search" placeholder="Naam, bedrijf of gemeente"></div>
    <button class="btn" id="new">+ Nieuwe member</button></div><div id="list"></div>`;
  const draw = () => {
    const q = $('#q').value.trim().toLowerCase();
    const rows = list.filter((m) => !q || [m.name, m.subtitle, m.company, m.municipality, m.province].join(' ').toLowerCase().includes(q));
    $('#list').innerHTML = rows.map((m) => `<div class="row"><img loading="lazy" src="${esc(m.photo?.thumb || m.photo?.url)}" alt="">
      <div class="t"><b>${esc(m.name)}</b><span>${esc(m.subtitle || m.company || m.role || '')}</span></div>
      <span class="muted hide-s">${esc([m.municipality, m.province].filter(Boolean).join(', '))}</span>
      <button class="btn ghost sm" data-id="${m.id}">Bewerken</button></div>`).join('') || '<p class="muted">Geen resultaten.</p>';
    $('#list').querySelectorAll('button').forEach((b) => (b.onclick = () => editMember(list.find((m) => m.id == b.dataset.id), refresh)));
  };
  const refresh = () => viewMembers().catch(fail);
  $('#q').oninput = draw;
  $('#new').onclick = () => editMember(null, refresh);
  draw();
}

function editMember(m, done) {
  const cur = m || { kind: 'person', sector: dir.sectors[0]?.label || '', province: '', municipality: '', bio: '' };
  const photo = { value: cur.photo }, gallery = { value: [...(cur.gallery || [])] };
  const provs = dir.provinces.map((p) => p.label);
  const d = editor(m ? `${esc(m.name)} bewerken` : 'Nieuwe member', `
    <div id="ph" class="field"></div>
    <div class="grid2">${field('f-name', 'Naam', input('f-name', cur.name, 'required'))}
    ${field('f-sub', 'Functie of bedrijf (onder de naam)', input('f-sub', cur.subtitle ?? cur.company ?? cur.role ?? ''))}</div>
    <div class="grid2">${field('f-kind', 'Type', `<select id="f-kind"><option value="person" ${cur.kind === 'person' ? 'selected' : ''}>Ondernemer (portret)</option><option value="company" ${cur.kind === 'company' ? 'selected' : ''}>Onderneming (bedrijf)</option></select>`)}
    ${field('f-sector', 'Sector', `<select id="f-sector">${options(dir.sectors.map((s) => s.label), cur.sector)}</select>`)}</div>
    <div class="grid2">${field('f-prov', 'Provincie', `<select id="f-prov"><option value="">—</option>${options(provs, cur.province)}</select>`)}
    ${field('f-muni', 'Gemeente', input('f-muni', cur.municipality, 'list="munis"') + '<datalist id="munis"></datalist>')}</div>
    ${field('f-bio', 'Biografie (een lege regel = nieuwe alinea)', `<textarea id="f-bio">${esc(cur.bio)}</textarea>`)}
    ${field('f-web', 'Website', input('f-web', cur.website, 'type="url" placeholder="https://"'))}
    <div class="grid2">${field('f-rep', 'Link naar reportage', input('f-rep', cur.reportageUrl, 'type="url" placeholder="https://"'))}
    ${field('f-pod', 'Link naar podcast', input('f-pod', cur.podcastUrl, 'type="url" placeholder="https://"'))}</div>
    <div id="gl" class="field"></div>
    <div class="field"><label><input type="checkbox" id="f-feat" style="width:auto;min-height:0" ${cur.featured ? 'checked' : ''}> Uitgelicht op de homepage</label></div>`, {
    async onSave(d) {
      if (!photo.value) throw new Error('Voeg eerst een foto toe.');
      const v = (id) => $(id, d).value.trim();
      const body = {
        ...clean(cur), name: v('#f-name'), subtitle: v('#f-sub'), kind: v('#f-kind'), sector: v('#f-sector'),
        province: v('#f-prov'), municipality: v('#f-muni'), bio: v('#f-bio'), website: v('#f-web'),
        reportageUrl: v('#f-rep'), podcastUrl: v('#f-pod'), featured: $('#f-feat', d).checked, photo: photo.value, gallery: gallery.value,
      };
      delete body.company; delete body.role; // vervangen door "functie of bedrijf"
      await api(m ? `/members/${m.id}` : '/members', { method: m ? 'PUT' : 'POST', json: body });
      done();
    },
    onDelete: m && (async () => { await api(`/members/${m.id}`, { method: 'DELETE' }); done(); }),
  });
  imageField($('#ph', d), photo, { label: 'Foto' });
  imageField($('#gl', d), gallery, { multiple: true, label: 'Galerij (optioneel, vooral voor ondernemingen)' });
  const munis = () => {
    const p = dir.provinces.find((x) => x.label === $('#f-prov', d).value);
    $('#munis', d).innerHTML = (p?.municipalities || []).map((x) => `<option value="${esc(x.label)}">`).join('');
  };
  $('#f-prov', d).onchange = munis;
  munis();
}

// ---------- Partners ----------
async function viewPartners() {
  const [partners, members] = await Promise.all([api('/partners'), api('/members')]);
  partners.sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.id - b.id);
  const bySlug = Object.fromEntries(members.map((m) => [m.slug, m]));
  const main = $('#main');
  const refresh = () => viewPartners().catch(fail);
  main.innerHTML = `<h1>Partners <em>Business Club</em></h1><p class="muted">Deze members verschijnen als partner op de website, in deze volgorde. Het portret komt van de member; het logo is optioneel.</p>
    <div class="bar"><div class="grow"><label for="pm">Member als partner toevoegen</label><select id="pm"><option value="">Kies een member…</option>${members.filter((m) => !partners.some((p) => (p.memberSlug || p.slug) === m.slug)).map((m) => `<option value="${esc(m.slug)}">${esc(m.name)}${m.subtitle ? ' — ' + esc(m.subtitle) : ''}</option>`).join('')}</select></div>
    <button class="btn" id="add">Toevoegen</button></div><div id="list"></div>`;
  $('#list').innerHTML = partners.map((p, i) => {
    const m = bySlug[p.memberSlug || p.slug];
    return `<div class="row"><img src="${esc(m?.photo?.thumb || m?.photo?.url || '')}" alt="">
      <div class="t"><b>${esc(p.name)}</b><span>${m ? esc(m.name) : '<span class="badge bad">geen member gevonden</span>'} ${p.logo ? '· logo ✓' : ''}</span></div>
      <button class="btn ghost sm" data-up="${i}" aria-label="Omhoog" ${i ? '' : 'disabled'}>↑</button>
      <button class="btn ghost sm" data-dn="${i}" aria-label="Omlaag" ${i < partners.length - 1 ? '' : 'disabled'}>↓</button>
      <button class="btn ghost sm" data-ed="${i}">Bewerken</button></div>`;
  }).join('') || '<p class="muted">Nog geen partners.</p>';
  const move = async (i, j) => {
    const a = partners.slice();
    [a[i], a[j]] = [a[j], a[i]];
    try {
      await Promise.all(a.map((p, n) => p.order === n ? 0 : api(`/partners/${p.id}`, { method: 'PUT', json: { ...clean(p), order: n } })));
    } catch (e) { fail(e); }
    refresh();
  };
  $('#list').querySelectorAll('[data-up]').forEach((b) => (b.onclick = () => move(+b.dataset.up, +b.dataset.up - 1)));
  $('#list').querySelectorAll('[data-dn]').forEach((b) => (b.onclick = () => move(+b.dataset.dn, +b.dataset.dn + 1)));
  $('#list').querySelectorAll('[data-ed]').forEach((b) => (b.onclick = () => editPartner(partners[+b.dataset.ed], refresh)));
  $('#add').onclick = async () => {
    const m = bySlug[$('#pm').value];
    if (!m) return toast('Kies eerst een member', true);
    try {
      await api('/partners', { json: { name: m.subtitle || m.name, tier: 'club', memberSlug: m.slug, slug: m.slug, person: m.name, order: partners.length } });
      toast('Partner toegevoegd');
    } catch (e) { fail(e); }
    refresh();
  };
}
function editPartner(p, done) {
  const logo = { value: p.logo };
  const d = editor('Partner bewerken', `${field('p-name', 'Bedrijfsnaam', input('p-name', p.name, 'required'))}<div id="lg"></div>
    <p class="muted">Het portret van de ondernemer verander je bij Members.</p>`, {
    async onSave(d) {
      const body = { ...clean(p), name: $('#p-name', d).value.trim(), logo: logo.value };
      if (!body.logo) delete body.logo;
      await api(`/partners/${p.id}`, { method: 'PUT', json: body });
      done();
    },
    onDelete: async () => { await api(`/partners/${p.id}`, { method: 'DELETE' }); done(); },
  });
  $('#del', d).textContent = 'Geen partner meer';
  imageField($('#lg', d), logo, { label: 'Logo (optioneel)' });
}

// ---------- Events ----------
const dateOf = (e) => String(e.startsAt).slice(0, 10);
async function viewEvents() {
  const list = await api('/events');
  list.sort((a, b) => dateOf(b).localeCompare(dateOf(a)));
  const refresh = () => viewEvents().catch(fail);
  const rows = (l) => l.map((e) => `<div class="row"><img src="${esc(e.image?.thumb || e.image?.url || '')}" alt="" style="height:44px">
    <div class="t"><b>${esc(e.title)}</b><span>${dateOf(e).split('-').reverse().join('/')} · ${esc([e.venue, e.city].filter(Boolean).join(', '))} · ${(e.gallery || []).length} foto’s</span></div>
    <button class="btn ghost sm" data-id="${e.id}">Bewerken</button></div>`).join('') || '<p class="muted">Geen events.</p>';
  $('#main').innerHTML = `<h1>Events</h1><div class="bar"><button class="btn" id="new">+ Nieuw event</button></div>
    <h3>Aankomend</h3><div id="up">${rows(list.filter((e) => e.status === 'upcoming').reverse())}</div>
    <h3 style="margin-top:2rem">Afgelopen</h3><div id="past">${rows(list.filter((e) => e.status === 'past'))}</div>`;
  $('#main').querySelectorAll('.row button').forEach((b) => (b.onclick = () => editEvent(list.find((e) => e.id == b.dataset.id), refresh)));
  $('#new').onclick = () => editEvent(null, refresh);
}
function editEvent(e, done) {
  const cur = e || {};
  const cover = { value: cur.image }, gallery = { value: [...(cur.gallery || [])] };
  const d = editor(e ? 'Event bewerken' : 'Nieuw event', `
    ${field('e-title', 'Titel', input('e-title', cur.title, 'required'))}
    <div class="grid2">${field('e-date', 'Datum', input('e-date', e ? dateOf(e) : '', 'type="date" required'))}
    ${field('e-venue', 'Locatie', input('e-venue', cur.venue, 'required'))}</div>
    <div class="grid2">${field('e-city', 'Gemeente (optioneel)', input('e-city', cur.city))}
    ${field('e-video', 'Aftermovie (link naar video)', input('e-video', cur.videoUrl, 'type="url" placeholder="https://"'))}</div>
    <div id="cv" class="field"></div><div id="gl" class="field"></div>
    ${field('e-desc', 'Beschrijving (optioneel)', `<textarea id="e-desc" style="min-height:90px">${esc(cur.description)}</textarea>`)}`, {
    async onSave(d) {
      const date = $('#e-date', d).value;
      const body = {
        ...clean(cur), title: $('#e-title', d).value.trim(), startsAt: date === (e && dateOf(e)) ? cur.startsAt : `${date}T20:00:00Z`,
        venue: $('#e-venue', d).value.trim(), city: $('#e-city', d).value.trim(), videoUrl: $('#e-video', d).value.trim(),
        description: $('#e-desc', d).value, image: cover.value, gallery: gallery.value, photoCount: gallery.value.length > (cur.photoCount || 0) ? undefined : cur.photoCount,
      };
      if (date !== (e && dateOf(e))) delete body.endsAt;
      if (!body.image) delete body.image;
      await api(e ? `/events/${e.id}` : '/events', { method: e ? 'PUT' : 'POST', json: body });
      done();
    },
    onDelete: e && (async () => { await api(`/events/${e.id}`, { method: 'DELETE' }); done(); }),
  });
  imageField($('#cv', d), cover, { label: 'Coverfoto' });
  imageField($('#gl', d), gallery, { multiple: true, label: 'Fotogalerij' });
}

// ---------- Nieuwsbrief ----------
const csvRows = (t) => t.trim().split(/\r?\n/).slice(1).filter(Boolean).map((l) => [...l.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1].replace(/""/g, '"')));
async function viewNews() {
  const [n, csv] = await Promise.all([api('/newsletter'), api('/subscribers.csv')]);
  const rows = csvRows(csv);
  const state = n.configured ? `<span class="badge ok">Gekoppeld met ${n.provider === 'brevo' ? 'Brevo' : 'Mailchimp'}</span>`
    : n.provider === 'none' ? '<span class="badge bad">Niet gekoppeld</span> <span class="muted">Inschrijvingen worden alleen hier bewaard.</span>'
    : `<span class="badge bad">${n.provider} onvolledig</span> <span class="muted">API-sleutel of lijst-ID ontbreekt.</span>`;
  $('#main').innerHTML = `<h1>Nieuwsbrief</h1>
    <div class="card"><h3>Koppeling</h3><p>${state}</p>
    <p class="muted">Een koppeling stel je in op de server (bestand <code>.env</code>), daarna de server herstarten. Inschrijvingen worden altijd ook hier bewaard.</p>
    <pre>NEWSLETTER_PROVIDER=brevo        # of: mailchimp
NEWSLETTER_API_KEY=...           # API-sleutel van Brevo of Mailchimp
NEWSLETTER_LIST_ID=...           # Brevo: nummer van de lijst · Mailchimp: audience ID</pre>
    <p class="muted">Mailchimp: de regio (bv. us21) wordt uit het einde van de API-sleutel gehaald.</p></div>
    <div class="bar"><h3 class="grow">${rows.length} inschrijvingen</h3><a class="btn" href="/api/admin/subscribers.csv" download>CSV downloaden</a></div>
    <div class="card"><table><thead><tr><th>E-mail</th><th>Ingeschreven op</th></tr></thead><tbody>${rows.slice().reverse().map((r) => `<tr><td>${esc(r[0])}</td><td>${esc((r[2] || '').slice(0, 10))}</td></tr>`).join('') || '<tr><td colspan="2" class="muted">Nog geen inschrijvingen.</td></tr>'}</tbody></table></div>`;
}

// ---------- Aanvragen ----------
const LABEL = { member: 'Word member', partner: 'Word partner', contact: 'Contact' };
async function viewForms() {
  const all = (await api('/submissions')).map((s) => ({ ...s, kind: s.type === 'contact' ? 'contact' : s.data.membership || 'member' }));
  const main = $('#main');
  let f = 'all';
  const draw = () => {
    const l = all.filter((s) => f === 'all' || s.kind === f);
    main.innerHTML = `<h1>Aanvragen</h1><div class="bar" role="group" aria-label="Filter">${['all', 'member', 'partner', 'contact'].map((k) => `<button class="btn sm ${k === f ? '' : 'ghost'}" data-f="${k}">${k === 'all' ? 'Alle' : LABEL[k]} (${all.filter((s) => k === 'all' || s.kind === k).length})</button>`).join('')}</div>
      ${l.map((s) => `<div class="card" style="margin-bottom:1rem"><div class="bar" style="margin:0"><span class="badge">${LABEL[s.kind]}</span><b>${esc(s.data.firstName)} ${esc(s.data.lastName)}</b><span class="muted">${esc(s.data.company || '')}</span><span class="muted" style="margin-left:auto">${esc(s.createdAt.slice(0, 10))}</span></div>
      <dl><dt>E-mail</dt><dd><a href="mailto:${esc(s.data.email)}">${esc(s.data.email)}</a></dd>
      ${s.data.phone ? `<dt>Telefoon</dt><dd>${esc(s.data.phone)}</dd>` : ''}${s.data.vat ? `<dt>Btw-nummer</dt><dd>${esc(s.data.vat)}</dd>` : ''}${s.data.website ? `<dt>Website</dt><dd>${esc(s.data.website)}</dd>` : ''}
      ${s.data.message ? `<dt>Bericht${s.data.topic ? ' (' + esc(s.data.topic) + ')' : ''}</dt><dd>${esc(s.data.message)}</dd>` : ''}
      ${(s.data.answers || []).map((a, i) => `<dt>Vraag ${i + 1}</dt><dd>${esc(a)}</dd>`).join('')}</dl></div>`).join('') || '<p class="muted">Nog geen aanvragen.</p>'}`;
    main.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => ((f = b.dataset.f), draw())));
  };
  draw();
}

start();

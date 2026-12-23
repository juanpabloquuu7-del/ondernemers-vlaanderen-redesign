/* Partners in de volgorde die de klant vraagt (mail 23/12): eerst de twee grootste, dan de vier, dan de rest (man/vrouw om en om). */
(() => {
const P = (file, name, extra) => ({ name, logo: "shared/partners/" + file, ...extra });
window.OV_PARTNERS = [
  P("pareto.svg", "Pareto", { tier: 1 }), P("leasebroker.png", "LeaseBroker", { tier: 1, zoom: 1.5 }),
  P("conversal.png", "Conversal", { tier: 2 }), P("studio4.svg", "STUDIO4", { tier: 2, zoom: 0.9 }),
  { slug: "gunther-de-vleeshouwer" }, { slug: "rob-simons" },
  ...["anja-de-mil", "tom-noyez", "tanja-de-loore", "niels-van-rijsselberghe", "saskia-monseur", "dimitri-maes", "lander-kerstens", "karel-van-de-casserie-2"].map((slug) => ({ slug })),
  P("solid-mailings.png", "SOLID mailings"), P("yellow-mouse.png", "Yellow Mouse"), P("le-parfum-de-nathalie.svg", "Le Parfum de Nathalie"),
  P("goonie.png", "Goonie Productions", { tone: 0.85, zoom: 1.35 }), P("digiconsult.svg", "DigiConsult"), P("buro86.svg", "Buro86"), P("wine-guy.png", "The Wine Guy", { tone: 4, zoom: 1.2 }),
];

/* Tekst van de huidige site (ondernemersvlaanderen.be/founder), op vraag van de klant. */
window.FOUNDER_BIO = `<p>Met meer dan 15 jaar ervaring als professioneel fotograaf heeft Gunter Broodcoorens zich gevestigd als één van de meest veelzijdige beeldmakers van België. Vanuit zijn photostudio te Zottegem werkt hij zowel voor bedrijven, magazines &amp; particulieren.</p>
<p>Zijn werk verscheen op covers van Nina (Het Laatste Nieuws) en Knack Weekend. Hij is de vaste huisfotograaf van de Versluys Groep en werkt samen met prestigieuze merken zoals Hotel La Réserve in Knokke.</p>
<p>Ondernemers Vlaanderen is geboren uit zijn overtuiging dat elk bedrijf een gezicht heeft en dat dat gezicht het krachtigste marketinginstrument is dat er bestaat. Door ondernemers in beeld te brengen met dezelfde kwaliteit als covers van nationale magazines, tilt hij personal branding naar een hoger niveau.</p>
<p><a href="https://studio4.be/" target="_blank" rel="noopener">studio4.be</a> · <a href="https://gunterbroodcoorens.com/" target="_blank" rel="noopener">gunterbroodcoorens.com</a></p>`;
window.FOUNDER_QUOTE = "Ik geloof dat authenticiteit verkoopt. Een sterk portret toont niet alleen wie je bent, maar ook waar je voor staat. Dat is wat mensen verbindt.";

const fold = (t) => String(t || "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
window.ovMatch = (x, q) => !q || fold([x.name, x.subtitle, x.municipality, x.sector].join(" ")).includes(fold(q));

/* Zoekbalk boven een blok (members en partners). */
window.ovSearch = function (before, label, onInput, onEnter) {
  const f = document.createElement("form");
  f.className = "ov-search"; f.setAttribute("role", "search");
  f.innerHTML = `<input type="search" aria-label="${label}" placeholder="${label}" autocomplete="off">`;
  const i = f.firstChild;
  f.addEventListener("submit", (e) => { e.preventDefault(); if (onEnter) onEnter(i.value.trim()); });
  if (onInput) i.addEventListener("input", () => onInput(i.value.trim()));
  before.before(f);
  return f;
};

/* Partnerraster: portretten met de kaart van de voorstel zelf, logo's als tegel. */
window.ovPartnerGrid = function (list, portrait) {
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tile = (x) => `<figure class="ov-logo${x.tier ? " ov-t" + x.tier : ""}${x.tone ? " ov-tone" : ""}"><span class="ov-mark"><img src="${esc(/^(https?:|\/)/.test(x.logo) ? x.logo : "../../" + x.logo)}" alt="${esc(x.name)}" loading="lazy" decoding="async" style="--z:${x.zoom || 1};--l:${x.tone || 1}"></span></figure>`;
  const top = list.filter((x) => x.tier), people = list.filter((x) => x.photo), wall = list.filter((x) => !x.photo && !x.tier);
  // vult de laatste rij van 4 op, behalve bij een kleine zoekuitslag
  const join = (n, text) => (n > 4 && n % 4 ? `<a class="ov-join" style="grid-column:span ${4 - (n % 4)}" href="#/word-partner"><span>${text}</span><b>Word partner →</b></a>` : "");
  const html = top.map(tile).join("") + people.map((x, i) => portrait(x, i)).join("") + join(people.length, "Jouw gezicht hier?") + wall.map(tile).join("") + join(wall.length, "Jouw logo hier?");
  return `<div class="ov-pgrid">${html || "<p>Geen partners gevonden.</p>"}</div>`;
};

document.head.insertAdjacentHTML("beforeend", `<style>
.ov-pgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(10px,1.4vw,20px);text-align:left}
.ov-logo,.ov-join{margin:0;min-width:0;height:clamp(110px,11vw,160px);align-self:start;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12);border-radius:16px;transition:border-color .3s,background-color .3s}
.ov-mark{display:block;position:relative;width:100%;height:100%}
.ov-mark img{position:absolute;left:17%;top:24%;width:66%;height:52%;object-fit:contain;transform:scale(var(--z));filter:brightness(0) invert(1);opacity:.9}
.ov-tone .ov-mark img{filter:grayscale(1) brightness(var(--l));opacity:.9}
.ov-logo:hover,.ov-join:hover{border-color:rgba(195,163,80,.6);background:rgba(255,255,255,.07)}
.ov-logo.ov-t1,.ov-logo.ov-t2{grid-column:span 2;height:clamp(130px,14vw,200px)}
.ov-t1 .ov-mark img,.ov-t2 .ov-mark img{left:27%;width:46%;top:27%;height:46%}
.ov-join{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;align-self:stretch;height:auto;min-height:clamp(110px,11vw,160px);border-style:dashed;border-color:rgba(195,163,80,.45);color:#fff;text-decoration:none;text-align:center;padding:14px}
.ov-join b{color:#C3A350}
.ov-search{display:block;margin:0 0 22px;max-width:460px}
.ov-search input{width:100%;min-height:48px;padding:0 20px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.45);color:#fff;font:inherit;font-size:16px}
.ov-search input::placeholder{color:rgba(255,255,255,.66)}
.ov-search input:focus-visible{outline:2px solid #C3A350;outline-offset:2px}
@media(max-width:900px){.ov-pgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>`);
})();

/* Carga el directorio: /api/directory si hay backend (lo editado en el panel se ve en la web); si no, el JSON estático (GitHub Pages). */
window.loadDirectory = async function (rel) {
  // El JSON estático envejece: un evento de ayer ya no es "próximo".
  const fresh = (d) => ({ ...d, upcoming: (d.upcoming || []).filter((e) => e.date >= new Date().toLocaleDateString("sv")), partners: d.partners?.length ? d.partners : window.OV_PARTNERS });
  const live = /^https?:/.test(location.protocol) && !/[?&]noapi=1/.test(location.search);
  if (live) {
    try {
      const r = await fetch("/api/directory", { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        if (d && Array.isArray(d.people) && d.people.length) return fresh(d);
      }
    } catch (e) {}
  }
  const r = await fetch((rel || "../../shared/") + "directory.json");
  if (!r.ok) throw new Error("directory.json");
  return fresh(await r.json());
};

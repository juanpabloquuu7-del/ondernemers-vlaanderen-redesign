import sharp from 'sharp';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadConfig, type Config } from './config.js';
import { openDb, repo, type DB } from './db.js';

const DAY = 86_400_000;
const iso = (offsetDays: number, hour = 19) => {
  const d = new Date(Date.now() + offsetDays * DAY);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
};

// Imágenes de relleno (color liso) con proporciones distintas para probar el layout.
async function placeholder(dir: string, name: string, w: number, h: number, color: string) {
  mkdirSync(join(dir, 'seed'), { recursive: true });
  await sharp({ create: { width: w, height: h, channels: 3, background: color } })
    .webp()
    .toFile(join(dir, 'seed', `${name}.webp`));
  return { url: `/uploads/seed/${name}.webp`, width: w, height: h };
}

type Person = { slug: string; name: string; photo: { url: string; width: number; height: number }; bio: string; source?: string };
type Extra = { company?: string; role?: string; sector: string; province?: string; municipality?: string };

// Datos solo deducibles de la bio de cada persona (nada inventado). Resto: sector "Ondernemer", Vlaanderen.
const EXTRA: Record<string, Extra> = {
  'niels-van-rijsselberghe': { company: 'SBB Accountants & Adviseurs', sector: 'Financieel' },
  'gunther-de-vleeshouwer': { company: 'INVESTINSPAIN', role: 'Founder', sector: 'Ondernemer' },
  'tom-noyez': { company: 'Noyez Performance', sector: 'Ondernemer' },
  'laura-calleeuw': { role: 'Interieurarchitect', sector: 'Interieur' },
  'karen-rigole': { company: 'Home 4 You Gent', role: 'Zaakvoerder', sector: 'Vastgoed', province: 'Oost-Vlaanderen', municipality: 'Gent' },
  'neven-soldo': { company: 'SOLDO CREPI', sector: 'Bouw' },
  'michele-thissen': { company: "A Woman's Empire", role: 'Oprichter', sector: 'Ondernemer' },
  'natalie-de-nul': { company: 'VORM', sector: 'Interieur' },
};
const PARTNERS: [string, 'club' | 'partner'][] = [
  ['niels-van-rijsselberghe', 'club'],
  ['gunther-de-vleeshouwer', 'club'],
  ['tom-noyez', 'partner'],
];

// Extracto ≤140 caracteres: frase completa o corte en palabra con "…".
export function excerpt(text: string, max = 140) {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= max && /[.!?”"]$/.test(t)) return t;
  const cut = t.slice(0, max - 1).replace(/\s+\S*$/, '').replace(/[\s,;:–-]+$/, '');
  return `${cut}…`;
}

function loadPeople(frontendDir?: string): { people: Person[]; dir: string } | null {
  if (!frontendDir) return null;
  const dir = resolve(frontendDir, 'shared');
  const file = join(dir, 'people.json');
  if (!existsSync(file)) return null;
  try {
    const people = JSON.parse(readFileSync(file, 'utf8')) as Person[];
    return people.every((p) => existsSync(join(dir, 'people', `${p.slug}.webp`))) ? { people, dir } : null;
  } catch {
    return null;
  }
}

// Copia el retrato real a uploads/people/<slug>.webp conservando su tamaño (sin recortar).
async function portrait(uploadDir: string, dir: string, p: Person) {
  mkdirSync(join(uploadDir, 'people'), { recursive: true });
  const src = join(dir, 'people', `${p.slug}.webp`);
  copyFileSync(src, join(uploadDir, 'people', `${p.slug}.webp`));
  const m = await sharp(src).metadata();
  return { url: `/uploads/people/${p.slug}.webp`, width: m.width ?? p.photo.width, height: m.height ?? p.photo.height };
}

// Logo de relleno (placeholder) con el nombre de la empresa.
async function logoFor(dir: string, n: number, name: string) {
  mkdirSync(join(dir, 'seed'), { recursive: true });
  const esc = name.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300"><text x="300" y="165" font-size="34" font-family="sans-serif" fill="#1f1f1f" text-anchor="middle">${esc}</text></svg>`;
  await sharp({ create: { width: 600, height: 300, channels: 3, background: '#caa24a' } })
    .composite([{ input: Buffer.from(svg) }])
    .webp()
    .toFile(join(dir, 'seed', `partner-logo-${n}.webp`));
  return { url: `/uploads/seed/partner-logo-${n}.webp`, width: 600, height: 300 };
}

// Borra y recrea todo el contenido. Miembros/partners reales si existe ../frontend/shared/people.json
// (FRONTEND_DIR); si no, datos ficticios. Events y testimonials siempre son de ejemplo. No toca solicitudes ni suscriptores.
export async function seed(db: DB, cfg: Pick<Config, 'uploadDir'> & { frontendDir?: string }) {
  const dir = cfg.uploadDir;
  const img = (n: string, w: number, h: number, c: string) => placeholder(dir, n, w, h, c);
  const ratios: [number, number][] = [[800, 1000], [1000, 800], [900, 900], [800, 1200]];
  const tones = ['#2b2b2b', '#3a3226', '#463c28', '#1f1f1f'];

  const people = [
    ['Joris Vanhoutte', 'person', 'Vanhoutte Interieur', 'Zaakvoerder', 'Interieur', 'West-Vlaanderen', 'Kortrijk'],
    ['Femke De Wilde', 'person', 'Atelier Wilde', 'Oprichter', 'Mode', 'Oost-Vlaanderen', 'Gent'],
    ['Bram Claessens', 'person', 'Claessens Advies', 'Consultant', 'Financieel advies', 'Antwerpen', 'Mechelen'],
    ['Lien Peeters', 'person', 'Peeters Fysio', 'Kinesist', 'Gezondheid', 'Limburg', 'Hasselt'],
    ['Wouter Smets', 'person', 'Smets Bouw', 'Aannemer', 'Bouw', 'Vlaams-Brabant', 'Leuven'],
    ['Sanne Maes', 'person', 'Studio Maes', 'Grafisch ontwerper', 'Marketing', 'Antwerpen', 'Antwerpen'],
  ] as const;
  const companies = [
    ['Brouwerij De Kleine Reus', 'company', undefined, undefined, 'Horeca', 'Oost-Vlaanderen', 'Aalst'],
    ['Houtbewerking Janssens', 'company', undefined, undefined, 'Bouw', 'Limburg', 'Genk'],
  ] as const;

  const members = repo(db, 'members');
  members.clear();
  const partners = repo(db, 'partners');
  partners.clear();
  const real = loadPeople(cfg.frontendDir);
  if (real) {
    const photos = new Map<string, Awaited<ReturnType<typeof portrait>>>();
    for (const p of real.people) {
      const x = EXTRA[p.slug] ?? { sector: 'Ondernemer' };
      const photo = await portrait(dir, real.dir, p);
      photos.set(p.slug, photo);
      members.create(
        {
          kind: 'person',
          name: p.name,
          company: x.company,
          role: x.role,
          sector: x.sector,
          province: x.province ?? 'Vlaanderen',
          municipality: x.municipality ?? 'Vlaanderen',
          photo,
          bio: excerpt(p.bio),
          website: p.source,
        },
        p.name,
      );
    }
    for (const [n, [slug, tier]] of PARTNERS.entries()) {
      const p = real.people.find((q) => q.slug === slug);
      const company = EXTRA[slug]?.company;
      if (!p || !company) continue;
      partners.create(
        {
          name: company,
          tier,
          logo: await logoFor(dir, n, company),
          portrait: photos.get(slug),
          person: p.name,
          bio: excerpt(p.bio),
          website: p.source,
        },
        company,
      );
    }
  } else {
    let i = 0;
    for (const [name, kind, company, role, sector, province, municipality] of [...people, ...companies]) {
      const [w, h] = ratios[i % ratios.length];
      members.create(
        {
          kind,
          name,
          company,
          role,
          sector,
          province,
          municipality,
          photo: await img(`member-${i}`, w, h, tones[i % tones.length]),
          bio: `${name} is actief in ${sector.toLowerCase()} in ${municipality}. Fictief voorbeeldprofiel voor ontwikkeling.`,
          website: `https://voorbeeld-${i}.example.test`,
          reportageUrl: i % 3 === 0 ? 'https://www.youtube.com/embed/voorbeeld' : undefined,
          podcastUrl: i % 4 === 0 ? 'https://open.spotify.com/embed/episode/voorbeeld' : undefined,
        },
        name,
      );
      i++;
    }

    const ps = [
      ['Bouwgroep Verhaegen', 'club', 'Dirk Verhaegen'],
      ['Notariaat Van Damme', 'club', 'Els Van Damme'],
      ['Transport Goossens', 'partner', undefined],
      ['Drukkerij Hermans', 'partner', undefined],
    ] as const;
    for (const [n, [name, tier, person]] of ps.entries()) {
      partners.create(
        {
          name,
          tier,
          logo: await img(`partner-logo-${n}`, 600, 300, '#caa24a'),
          portrait: person ? await img(`partner-portrait-${n}`, 800, 1000, '#2b2b2b') : undefined,
          person,
          bio: 'Fictieve partner voor ontwikkeling.',
          website: `https://partner-${n}.example.test`,
        },
        name,
      );
    }
  }

  const events = repo(db, 'events');
  events.clear();
  const es = [
    ['Voorbeeld: Netwerkavond Gent', 21, 'Het Pakhuis', 'Gent'],
    ['Voorbeeld: Ondernemersontbijt Hasselt', 45, 'Hotel De Linde', 'Hasselt'],
    ['Voorbeeld: Zomerborrel Antwerpen', -30, 'Zaal Schelde', 'Antwerpen'],
    ['Voorbeeld: Portretdag Kortrijk', -90, 'Studio 12', 'Kortrijk'],
  ] as const;
  for (const [n, [title, days, venue, city]] of es.entries()) {
    events.create(
      {
        title,
        startsAt: iso(days),
        endsAt: iso(days, 22),
        venue,
        city,
        image: await img(`event-${n}`, 1600, 900, '#3a3226'),
        description: 'Voorbeeld-evenement (fictief), alleen voor ontwikkeling.',
        ticketUrl: `https://app.payit.be/voorbeeld-${n}`,
        gallery: days < 0 ? [await img(`event-${n}-g1`, 1200, 800, '#463c28')] : undefined,
      },
      title,
    );
  }

  const t = repo(db, 'testimonials');
  t.clear();
  for (const n of [1, 2, 3]) {
    t.create({ name: 'Voorbeeld Naam', company: `Voorbeeld Bedrijf ${n}`, quote: 'Voorbeeld-getuigenis (fictief): hier komt later een echte getuigenis.' });
  }

  const popup = { image: (await img('popup', 800, 600, '#caa24a')).url, href: '/events', active: true };
  db.prepare("INSERT INTO settings (key, value) VALUES ('popup', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(popup));
}

// Los 8 partners de la Business Club (spec v3), en orden. Su ficha es el member con el mismo slug.
const BUSINESS_CLUB = [
  'gunther-de-vleeshouwer', 'rob-simons', 'tom-noyez', 'niels-van-rijsselberghe',
  'anja-de-mil', 'tanja-de-loore', 'dimitri-maes', 'saskia-monseur',
];

// Carga frontend/shared/directory.json completo (160 perfiles, eventos con galería, próximos, FAQ, partners).
// Las imágenes NO se copian: se referencian como /shared/dir/... (el backend sirve FRONTEND_DIR en "/").
// Borra y recrea members, partners, events y testimonials; no toca solicitudes, suscriptores ni popup.
export async function seedDirectory(db: DB, cfg: { frontendDir?: string }) {
  const root = resolve(cfg.frontendDir ?? '../frontend');
  const d = JSON.parse(readFileSync(join(root, 'shared', 'directory.json'), 'utf8'));
  const img = async (rel: string) => {
    const m = await sharp(join(root, rel)).metadata();
    return { url: `/${rel}`, width: m.width!, height: m.height! };
  };
  const members = repo(db, 'members');
  const partners = repo(db, 'partners');
  const events = repo(db, 'events');
  for (const r of [members, partners, events, repo(db, 'testimonials')]) r.clear();

  for (const p of d.people) {
    const photo = { ...(await img(p.photo.full)), thumb: `/${p.photo.thumb}` };
    members.create({
      slug: p.slug,
      kind: p.kind === 'onderneming' ? 'company' : 'person',
      name: p.name,
      subtitle: p.subtitle || undefined,
      featured: p.featured,
      sector: p.sector,
      province: p.province,
      municipality: p.municipality,
      photo,
      bio: p.bio.join('\n\n'),
      website: p.website || undefined,
      source: p.source || undefined,
      gallery: p.gallery.length ? await Promise.all(p.gallery.map(img)) : undefined,
      extras: p.extras,
    });
  }
  for (const [order, slug] of BUSINESS_CLUB.entries()) {
    const p = d.people.find((q: any) => q.slug === slug);
    if (p) partners.create({ slug, name: p.subtitle || p.name, tier: 'club', memberSlug: slug, person: p.name, order });
  }
  for (const e of d.events) {
    events.create({
      slug: e.slug,
      title: e.title,
      startsAt: `${e.date}T20:00:00Z`,
      venue: e.place,
      image: e.cover ? await img(e.cover) : undefined,
      gallery: await Promise.all(e.gallery.map(img)),
      photoCount: e.photoCount,
      videoUrl: e.video || undefined,
      source: e.source,
    });
  }
  for (const u of d.upcoming) events.create({ title: u.title, startsAt: `${u.date}T20:00:00Z`, venue: u.place });
  const { faq, provinces, sectors } = d;
  db.prepare("INSERT INTO settings (key, value) VALUES ('directory', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify({ faq, provinces, sectors }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cfg = loadConfig();
  const db = openDb(cfg.dbPath);
  const full = existsSync(join(resolve(cfg.frontendDir), 'shared', 'directory.json'));
  const filled = (db.prepare('SELECT COUNT(*) n FROM members').get() as { n: number }).n > 0;
  if (filled && !process.argv.includes('--force')) {
    console.error('La base de datos ya tiene contenido: el seed lo BORRARÍA (incluye lo editado en el panel). Repite con --force si es lo que quieres.');
    process.exit(1);
  }
  if (full) {
    await seedDirectory(db, cfg);
    console.log('Seed del directorio completo listo (members, partners, events, FAQ).');
  } else {
    await seed(db, cfg);
    console.log('Seed listo (miembros/partners reales si hay people.json; events y testimonials de ejemplo).');
  }
}

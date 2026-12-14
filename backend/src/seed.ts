import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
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

// Borra y recrea todo el contenido (datos ficticios). No toca solicitudes ni suscriptores.
export async function seed(db: DB, cfg: Pick<Config, 'uploadDir'>) {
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

  const partners = repo(db, 'partners');
  partners.clear();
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

  const events = repo(db, 'events');
  events.clear();
  const es = [
    ['Netwerkavond Gent', 21, 'Het Pakhuis', 'Gent'],
    ['Ondernemersontbijt Hasselt', 45, 'Hotel De Linde', 'Hasselt'],
    ['Zomerborrel Antwerpen', -30, 'Zaal Schelde', 'Antwerpen'],
    ['Portretdag Kortrijk', -90, 'Studio 12', 'Kortrijk'],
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
        description: 'Fictief evenement voor ontwikkeling.',
        ticketUrl: `https://app.payit.be/voorbeeld-${n}`,
        gallery: days < 0 ? [await img(`event-${n}-g1`, 1200, 800, '#463c28')] : undefined,
      },
      title,
    );
  }

  const t = repo(db, 'testimonials');
  t.clear();
  t.create({ name: 'Joris Vanhoutte', company: 'Vanhoutte Interieur', quote: 'Fictieve getuigenis: een mooi portret en nieuwe contacten.' });
  t.create({ name: 'Femke De Wilde', company: 'Atelier Wilde', quote: 'Fictieve getuigenis: het netwerk werkt echt.' });
  t.create({ name: 'Wouter Smets', company: 'Smets Bouw', quote: 'Fictieve getuigenis: professioneel en warm.' });

  const popup = { image: (await img('popup', 800, 600, '#caa24a')).url, href: '/events', active: true };
  db.prepare("INSERT INTO settings (key, value) VALUES ('popup', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(popup));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cfg = loadConfig();
  const db = openDb(cfg.dbPath);
  await seed(db, cfg);
  console.log('Seed listo (datos ficticios).');
}

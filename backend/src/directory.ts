import { repo, slugify, type DB, type Row } from './db.js';
import { withStatus } from './routes/public.js';

type Img = { url: string; thumb?: string };
type Entry = { slug: string; label: string; municipalities?: Entry[] };

const para = (bio: unknown) =>
  String(bio ?? '').split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
const dmy = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(0, 4)}`;
const place = (e: Row) => [e.venue, e.city].filter(Boolean).join(', ');
// Busca la entrada por etiqueta y, si es nueva (alta desde el panel), la añade. Etiqueta vacía: sin slug.
const slugOf = (list: Entry[], label: string) => {
  if (!label) return { slug: '', label: '' } as Entry;
  let hit = list.find((x) => x.label === label);
  if (!hit) list.push((hit = { slug: slugify(label), label }));
  return hit;
};

// Misma forma que frontend/shared/directory.json, construida desde la base de datos.
export function buildDirectory(db: DB) {
  const saved = db.prepare("SELECT value FROM settings WHERE key = 'directory'").get() as { value: string } | undefined;
  const { faq = [], provinces = [], sectors = [] } = saved ? JSON.parse(saved.value) : {};

  const people = repo(db, 'members').list().map((m) => {
    const sector = slugOf(sectors, String(m.sector));
    const province = slugOf(provinces, String(m.province));
    const muni = province.slug
      ? slugOf((province.municipalities ??= []), String(m.municipality))
      : { label: String(m.municipality), slug: m.municipality ? slugify(String(m.municipality)) : '' };
    const photo = m.photo as Img;
    const extras = new Set((m.extras as string[] | undefined) ?? []);
    if (m.reportageUrl) extras.add('reportage');
    if (m.podcastUrl) extras.add('podcast');
    return {
      slug: m.slug,
      name: m.name,
      kind: m.kind === 'company' ? 'onderneming' : 'ondernemer',
      featured: !!m.featured,
      subtitle: m.subtitle ?? m.company ?? m.role ?? '',
      bio: para(m.bio),
      website: m.website ?? '',
      sector: sector.label,
      sectorSlug: sector.slug,
      province: province.label,
      provinceSlug: province.slug,
      municipality: muni.label,
      municipalitySlug: muni.slug,
      source: m.source ?? '',
      photo: { thumb: photo.thumb ?? photo.url, full: photo.url },
      gallery: ((m.gallery as Img[] | undefined) ?? []).map((g) => g.url),
      ...(extras.size && { extras: [...extras] }),
    };
  });

  const evs = repo(db, 'events').list().map((e) => ({ e, ...withStatus(e) }));
  const date = (e: Row) => String(e.startsAt).slice(0, 10);
  const upcoming = evs
    .filter((x) => x.status === 'upcoming')
    .sort((a, b) => date(a).localeCompare(date(b)) || a.id - b.id)
    .map(({ e }) => ({ date: date(e), title: e.title, place: place(e) }));
  const events = evs
    .filter((x) => x.status === 'past')
    .sort((a, b) => date(b).localeCompare(date(a)) || a.id - b.id)
    .map(({ e }) => {
      const gallery = ((e.gallery as Img[] | undefined) ?? []).map((g) => g.url);
      return {
        slug: e.slug,
        title: e.title,
        date: date(e),
        dateLabel: dmy(date(e)),
        place: place(e),
        cover: (e.image as Img | undefined)?.url ?? '',
        gallery: gallery.slice(0, 12),
        photoCount: (e.photoCount as number | undefined) ?? gallery.length,
        video: e.videoUrl ?? '',
        source: e.source ?? '',
      };
    });

  // Business Club: partners en su orden, solo si su ficha de member existe.
  const slugs = new Set(people.map((p) => p.slug));
  const partners = repo(db, 'partners')
    .list()
    .sort((a, b) => ((a.order as number) ?? 1e9) - ((b.order as number) ?? 1e9) || a.id - b.id)
    .filter((p) => slugs.has((p.memberSlug ?? p.slug) as string))
    .map((p) => ({ slug: p.memberSlug ?? p.slug, name: p.name, logo: (p.logo as Img | undefined)?.url ?? '' }));

  return { people, events, upcoming, faq, provinces, sectors, partners };
}

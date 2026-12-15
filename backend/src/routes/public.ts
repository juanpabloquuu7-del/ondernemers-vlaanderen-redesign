import type { FastifyPluginAsync } from 'fastify';
import type { Deps } from '../app.js';
import { repo, type Row } from '../db.js';
import { buildDirectory } from '../directory.js';

// Quita id (interno) y añade status calculado en eventos.
export const strip = ({ id: _id, ...rest }: Row) => {
  if (rest.slug === null) delete (rest as any).slug; // testimonials no tienen slug
  return rest;
};
export const withStatus = (e: Row) => {
  const end = Date.parse((e.endsAt as string) || (e.startsAt as string));
  return { ...e, status: end < Date.now() ? 'past' : 'upcoming' } as Row & { status: string };
};

const eq = (a: unknown, b: unknown) => String(a ?? '').toLowerCase() === String(b).toLowerCase();

export const publicRoutes: FastifyPluginAsync<Deps> = async (app, { db }) => {
  const members = repo(db, 'members');
  const partners = repo(db, 'partners');
  const events = repo(db, 'events');
  const testimonials = repo(db, 'testimonials');

  app.get('/directory', async (_req, reply) => reply.header('cache-control', 'no-store').send(buildDirectory(db)));

  app.get('/members', async (req) => {
    const q = req.query as Record<string, string | undefined>;
    const needle = q.q?.toLowerCase();
    return members
      .list()
      .filter(
        (m) =>
          (!q.province || eq(m.province, q.province)) &&
          (!q.municipality || eq(m.municipality, q.municipality)) &&
          (!q.sector || eq(m.sector, q.sector)) &&
          (!needle || [m.name, m.company, m.bio].some((v) => String(v ?? '').toLowerCase().includes(needle))),
      )
      .map(strip);
  });
  app.get('/members/:slug', async (req, reply) => {
    const m = members.getBySlug((req.params as any).slug);
    return m ? strip(m) : reply.code(404).send({ error: 'Not found' });
  });
  app.get('/companies', async () => members.list().filter((m) => m.kind === 'company').map(strip));

  app.get('/partners', async () => partners.list().map(strip));
  app.get('/partners/:slug', async (req, reply) => {
    const p = partners.getBySlug((req.params as any).slug);
    return p ? strip(p) : reply.code(404).send({ error: 'Not found' });
  });

  app.get('/events', async (req, reply) => {
    const when = (req.query as any).when as string | undefined;
    if (when && when !== 'upcoming' && when !== 'past') return reply.code(400).send({ errors: { when: 'upcoming|past' } });
    const list = events.list().map(withStatus).filter((e) => !when || e.status === when);
    list.sort((a, b) => String(a.startsAt).localeCompare(String(b.startsAt)));
    if (when === 'past') list.reverse();
    return list.map(strip);
  });
  app.get('/events/:slug', async (req, reply) => {
    const e = events.getBySlug((req.params as any).slug);
    return e ? strip(withStatus(e)) : reply.code(404).send({ error: 'Not found' });
  });

  app.get('/testimonials', async () => testimonials.list().map(strip));

  app.get('/popup', async () => {
    const r = db.prepare("SELECT value FROM settings WHERE key = 'popup'").get() as { value: string } | undefined;
    return r ? JSON.parse(r.value) : { image: '', href: '', active: false };
  });
};

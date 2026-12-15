import type { FastifyPluginAsync } from 'fastify';
import { randomBytes } from 'node:crypto';
import type { ZodType } from 'zod';
import type { Deps } from '../app.js';
import { RESOURCES, repo, type Resource, type Row } from '../db.js';
import { verifyPassword } from '../hash.js';
import { saveImage } from '../images.js';
import { EventIn, MemberIn, PartnerIn, PopupIn, TestimonialIn, errorsOf } from '../schemas.js';
import { withStatus } from './public.js';

const COOKIE = 'ov_session';
const TTL_MS = 8 * 60 * 60 * 1000;

const schemas: Record<Resource, ZodType<any>> = {
  members: MemberIn,
  partners: PartnerIn,
  events: EventIn,
  testimonials: TestimonialIn,
};
const slugSource = (r: Resource, d: Record<string, any>): string =>
  r === 'events' ? d.title : d.name;

const csvCell = (v: string) => {
  const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v; // evita inyección de fórmulas en Excel
  return `"${s.replace(/"/g, '""')}"`;
};

export const adminRoutes: FastifyPluginAsync<Deps> = async (root, { cfg, db }) => {
  // Sesiones en memoria: un reinicio del servidor obliga a volver a entrar (aceptable: un solo admin).
  const sessions = new Map<string, number>();

  await root.register(async (app) => {
    app.post(
      '/admin/login',
      { config: { rateLimit: { max: Math.min(cfg.rateLimitMax, 5), timeWindow: '1 minute' } } },
      async (req, reply) => {
        const pw = (req.body as any)?.password;
        if (typeof pw !== 'string' || !cfg.adminPasswordHash || !verifyPassword(pw, cfg.adminPasswordHash)) {
          return reply.code(401).send({ error: 'Invalid credentials' });
        }
        const token = randomBytes(32).toString('hex');
        sessions.set(token, Date.now() + TTL_MS);
        reply.setCookie(COOKIE, token, {
          httpOnly: true,
          sameSite: 'strict',
          secure: cfg.production,
          path: '/',
          maxAge: TTL_MS / 1000,
        });
        return { ok: true };
      },
    );

    app.post('/admin/logout', async (req, reply) => {
      const t = req.cookies[COOKIE];
      if (t) sessions.delete(t);
      reply.clearCookie(COOKIE, { path: '/' });
      return { ok: true };
    });
  });

  // Todo lo demás bajo /admin exige sesión.
  await root.register(async (app) => {
    app.addHook('preHandler', async (req, reply) => {
      const t = req.cookies[COOKIE];
      const exp = t ? sessions.get(t) : undefined;
      if (!exp || exp < Date.now()) {
        if (t) sessions.delete(t);
        return reply.code(401).send({ error: 'Unauthorized' });
      }
    });

    for (const name of RESOURCES) {
      const r = repo(db, name);
      const schema = schemas[name];
      const out = (row: Row) => (name === 'events' ? withStatus(row) : row);
      const idOf = (req: any) => Number(req.params.id);

      app.get(`/admin/${name}`, async () => r.list().map(out));
      app.post(`/admin/${name}`, async (req, reply) => {
        const p = schema.safeParse(req.body);
        if (!p.success) return reply.code(400).send({ errors: errorsOf(p.error) });
        return reply.code(201).send(out(r.create(p.data, slugSource(name, p.data))));
      });
      // PUT reemplaza el recurso completo (mismo cuerpo que POST).
      app.put(`/admin/${name}/:id`, async (req, reply) => {
        const p = schema.safeParse(req.body);
        if (!p.success) return reply.code(400).send({ errors: errorsOf(p.error) });
        const row = r.update(idOf(req), p.data);
        return row ? out(row) : reply.code(404).send({ error: 'Not found' });
      });
      app.delete(`/admin/${name}/:id`, async (req, reply) =>
        r.remove(idOf(req)) ? reply.code(204).send() : reply.code(404).send({ error: 'Not found' }),
      );
    }

    app.post('/admin/upload', async (req, reply) => {
      const file = await req.file();
      if (!file) return reply.code(400).send({ errors: { file: 'File required' } });
      const buf = await file.toBuffer();
      if (file.file.truncated) return reply.code(413).send({ error: 'File too large (max 10 MB)' });
      try {
        return reply.code(201).send(await saveImage(buf, cfg.uploadDir));
      } catch {
        return reply.code(400).send({ errors: { file: 'Not a valid image' } });
      }
    });

    // También sirve de "¿tengo sesión?" para el panel. Nunca devuelve la clave.
    app.get('/admin/newsletter', async () => ({
      provider: cfg.newsletter.provider,
      configured: cfg.newsletter.provider !== 'none' && !!cfg.newsletter.apiKey && !!cfg.newsletter.listId,
      subscribers: (db.prepare('SELECT COUNT(*) n FROM subscribers').get() as { n: number }).n,
    }));

    app.get('/admin/submissions', async () =>
      (db.prepare('SELECT * FROM submissions ORDER BY id DESC').all() as any[]).map((s) => ({
        id: s.id,
        type: s.type,
        createdAt: s.created_at,
        consentAt: s.consent_at,
        data: JSON.parse(s.data),
      })),
    );

    app.get('/admin/subscribers.csv', async (_req, reply) => {
      const rows = db.prepare('SELECT email, consent_at, created_at FROM subscribers ORDER BY id').all() as any[];
      const csv = ['email,consent_at,created_at', ...rows.map((r) => [r.email, r.consent_at, r.created_at].map(csvCell).join(','))].join('\r\n');
      return reply
        .header('content-type', 'text/csv; charset=utf-8')
        .header('content-disposition', 'attachment; filename="subscribers.csv"')
        .send(csv + '\r\n');
    });

    app.put('/admin/popup', async (req, reply) => {
      const p = PopupIn.safeParse(req.body);
      if (!p.success) return reply.code(400).send({ errors: errorsOf(p.error) });
      db.prepare("INSERT INTO settings (key, value) VALUES ('popup', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(JSON.stringify(p.data));
      return p.data;
    });
  });
};

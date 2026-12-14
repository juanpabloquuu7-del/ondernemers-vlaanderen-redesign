import type { FastifyPluginAsync } from 'fastify';
import type { ZodType } from 'zod';
import type { Deps } from '../app.js';
import { ApplyIn, ContactIn, SubscribeIn, errorsOf } from '../schemas.js';
import { forwardSubscriber } from '../notify.js';

// Campo trampa: un humano nunca lo rellena (el front lo oculta). Si viene con valor
// respondemos 201 igual para no dar pistas al bot, pero no guardamos nada.
const HONEYPOT = 'hp';

export const formRoutes: FastifyPluginAsync<Deps> = async (app, { cfg, db, mail, fetch }) => {
  const limit = { config: { rateLimit: { max: cfg.rateLimitMax, timeWindow: '1 minute' } } };
  const now = () => new Date().toISOString();

  const form = (path: string, schema: ZodType<any>, handle: (d: any) => Promise<void> | void) =>
    app.post(path, limit, async (req, reply) => {
      const raw = (req.body ?? {}) as Record<string, unknown>;
      if (raw[HONEYPOT]) return reply.code(201).send({ ok: true });
      const parsed = schema.safeParse(raw);
      if (!parsed.success) return reply.code(400).send({ errors: errorsOf(parsed.error) });
      await handle(parsed.data);
      return reply.code(201).send({ ok: true });
    });

  const notify = (subject: string, data: object) =>
    mail(subject, JSON.stringify(data, null, 2)).catch((e) => app.log.error(e, 'mail failed'));

  const save = (type: string, data: { consent?: boolean }) => {
    const { consent: _c, ...rest } = data;
    const t = now();
    db.prepare('INSERT INTO submissions (type, data, consent_at, created_at) VALUES (?, ?, ?, ?)').run(
      type,
      JSON.stringify(rest),
      t,
      t,
    );
    return rest;
  };

  form('/contact', ContactIn, (d) => notify('Nieuw contactbericht', save('contact', d)));
  form('/apply', ApplyIn, (d) => notify('Nieuwe aanvraag lidmaatschap', save('apply', d)));

  form('/newsletter/subscribe', SubscribeIn, async (d) => {
    const email = String(d.email).toLowerCase();
    const t = now();
    const isNew = db
      .prepare('INSERT OR IGNORE INTO subscribers (email, consent_at, created_at) VALUES (?, ?, ?)')
      .run(email, t, t).changes;
    if (!isNew) return; // ya suscrito: idempotente, no se reenvía ni se avisa
    await Promise.all([
      notify('Nieuwe nieuwsbrief-inschrijving', { email }),
      forwardSubscriber(cfg, email, fetch).catch((e) => app.log.error(e, 'newsletter forward failed')),
    ]);
  });
};

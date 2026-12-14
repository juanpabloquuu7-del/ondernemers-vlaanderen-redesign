import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import { existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Config } from './config.js';
import { openDb, type DB } from './db.js';
import { makeMailer, type Fetch, type Mail } from './notify.js';
import { publicRoutes } from './routes/public.js';
import { formRoutes } from './routes/forms.js';
import { adminRoutes } from './routes/admin.js';

export type Deps = { cfg: Config; db: DB; mail: Mail; fetch: Fetch };

export async function buildApp(cfg: Config, over: { db?: DB; mail?: Mail; fetch?: Fetch } = {}) {
  const app = Fastify({ logger: cfg.production || process.env.LOG === '1', trustProxy: cfg.production });
  const deps: Deps = {
    cfg,
    db: over.db ?? openDb(cfg.dbPath),
    mail: over.mail ?? makeMailer(cfg, { info: (m) => app.log.info(m), error: (e, m) => app.log.error(e, m) }),
    fetch: over.fetch ?? fetch,
  };

  if (cfg.corsOrigin) await app.register(cors, { origin: cfg.corsOrigin, credentials: true });
  await app.register(cookie);
  await app.register(rateLimit, { global: false });
  await app.register(multipart, { limits: { fileSize: 10 * 1024 * 1024, files: 1 } });
  mkdirSync(resolve(cfg.uploadDir), { recursive: true });
  await app.register(fastifyStatic, { root: resolve(cfg.uploadDir), prefix: '/uploads/' });

  // Mismo origen: el backend sirve el frontend (índice + propuestas) para que /api funcione sin CORS.
  if (cfg.frontendDir && existsSync(resolve(cfg.frontendDir))) {
    await app.register(fastifyStatic, { root: resolve(cfg.frontendDir), prefix: '/', decorateReply: false });
  }

  await app.register(
    async (api) => {
      await api.register(publicRoutes, deps);
      await api.register(formRoutes, deps);
      await api.register(adminRoutes, deps);
    },
    { prefix: '/api' },
  );

  app.addHook('onClose', async () => {
    deps.db.close();
  });
  return app;
}

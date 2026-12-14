import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { hashPassword } from '../src/hash.js';
import { seed } from '../src/seed.js';

export const PASSWORD = 'test-pass-123';

export async function setup(env: Record<string, string> = {}, withSeed = true) {
  const cfg = loadConfig({
    ADMIN_PASSWORD_HASH: hashPassword(PASSWORD),
    UPLOAD_DIR: mkdtempSync(join(tmpdir(), 'ov-up-')),
    RATE_LIMIT_MAX: '1000',
    ...env,
  });
  const db = openDb(':memory:');
  if (withSeed) await seed(db, cfg);
  const mails: { subject: string; text: string }[] = [];
  const calls: { url: string; init: any }[] = [];
  const app = await buildApp(cfg, {
    db,
    mail: async (subject, text) => void mails.push({ subject, text }),
    fetch: (async (url: any, init: any) => {
      calls.push({ url: String(url), init });
      return new Response('{}', { status: 201 });
    }) as typeof fetch,
  });
  const login = async () => {
    const r = await app.inject({ method: 'POST', url: '/api/admin/login', payload: { password: PASSWORD } });
    return { cookie: String(r.headers['set-cookie']).split(';')[0] };
  };
  return { app, db, cfg, mails, calls, login };
}

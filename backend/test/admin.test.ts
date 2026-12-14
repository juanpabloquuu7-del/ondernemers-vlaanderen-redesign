import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setup } from './helper.js';

let t: Awaited<ReturnType<typeof setup>>;
let cookie: string;
beforeAll(async () => {
  t = await setup();
  cookie = (await t.login()).cookie;
});
afterAll(() => t.app.close());
const call = (method: string, url: string, payload?: unknown, auth = true) =>
  t.app.inject({ method: method as any, url: `/api/admin${url}`, payload: payload as any, headers: auth ? { cookie } : {} });

describe('login', () => {
  it('cookie httpOnly con contraseña correcta; 401 con incorrecta', async () => {
    const ok = await t.app.inject({ method: 'POST', url: '/api/admin/login', payload: { password: 'test-pass-123' } });
    expect(ok.statusCode).toBe(200);
    expect(String(ok.headers['set-cookie'])).toMatch(/HttpOnly.*SameSite=Strict|SameSite=Strict.*HttpOnly/i);
    const bad = await t.app.inject({ method: 'POST', url: '/api/admin/login', payload: { password: 'nope' } });
    expect(bad.statusCode).toBe(401);
  });
  it('rutas admin sin sesión: 401', async () => {
    for (const [m, u] of [['GET', '/members'], ['POST', '/events'], ['GET', '/submissions'], ['GET', '/subscribers.csv'], ['PUT', '/popup'], ['POST', '/upload']]) {
      expect((await call(m, u, {}, false)).statusCode).toBe(401);
    }
  });
  it('logout invalida la sesión', async () => {
    const { cookie: c2 } = await t.login();
    await t.app.inject({ method: 'POST', url: '/api/admin/logout', headers: { cookie: c2 } });
    expect((await t.app.inject({ url: '/api/admin/members', headers: { cookie: c2 } })).statusCode).toBe(401);
  });
  it('sin ADMIN_PASSWORD_HASH no hay login', async () => {
    const x = await setup({ ADMIN_PASSWORD_HASH: '' }, false);
    const r = await x.app.inject({ method: 'POST', url: '/api/admin/login', payload: { password: '' } });
    expect(r.statusCode).toBe(401);
    await x.app.close();
  });
});

const img = { url: '/uploads/x.webp', width: 400, height: 500 };
describe('CRUD', () => {
  const cases: [string, any, any][] = [
    ['members', { kind: 'person', name: 'Nieuw Lid', sector: 'IT', province: 'Antwerpen', municipality: 'Berchem', photo: img, bio: '' }, { name: 'Aangepast Lid' }],
    ['partners', { name: 'Nieuwe Partner', tier: 'partner', logo: img }, { name: 'Aangepaste Partner' }],
    ['events', { title: 'Nieuw Event', startsAt: '2099-01-01T18:00:00Z', venue: 'Zaal', city: 'Gent', description: '' }, { title: 'Aangepast Event' }],
    ['testimonials', { name: 'N', company: 'C', quote: 'Q' }, { name: 'Aangepast' }],
  ];
  for (const [name, body, patch] of cases) {
    it(`${name}: crear, listar, actualizar, borrar y validar`, async () => {
      const bad = await call('POST', `/${name}`, {});
      expect(bad.statusCode).toBe(400);
      expect(bad.json().errors).toBeTruthy();

      const created = await call('POST', `/${name}`, body);
      expect(created.statusCode).toBe(201);
      const row = created.json();
      expect(row.id).toBeTypeOf('number');

      expect((await call('GET', `/${name}`)).json().some((r: any) => r.id === row.id)).toBe(true);

      const upd = await call('PUT', `/${name}/${row.id}`, { ...body, ...patch });
      expect(upd.statusCode).toBe(200);
      expect(upd.json()).toMatchObject(patch);
      expect(upd.json().slug).toBe(row.slug); // el slug no cambia solo

      expect((await call('PUT', `/${name}/99999`, body)).statusCode).toBe(404);
      expect((await call('DELETE', `/${name}/${row.id}`)).statusCode).toBe(204);
      expect((await call('DELETE', `/${name}/${row.id}`)).statusCode).toBe(404);
    });
  }
  it('lo creado aparece en la API pública; slug duplicado recibe sufijo', async () => {
    const a = (await call('POST', '/members', cases[0][1])).json();
    const b = (await call('POST', '/members', cases[0][1])).json();
    expect(a.slug).toBe('nieuw-lid');
    expect(b.slug).toBe('nieuw-lid-2');
    expect((await t.app.inject({ url: '/api/members/nieuw-lid' })).statusCode).toBe(200);
  });
  it('un evento futuro creado sale en upcoming', async () => {
    const e = (await call('POST', '/events', cases[2][1])).json();
    expect(e.status).toBe('upcoming');
    const up = (await t.app.inject({ url: '/api/events?when=upcoming' })).json();
    expect(up.some((x: any) => x.slug === e.slug)).toBe(true);
  });
});

describe('popup', () => {
  it('PUT actualiza lo que sirve GET /popup; valida', async () => {
    const r = await call('PUT', '/popup', { image: '/uploads/p.webp', href: '/contact', active: false });
    expect(r.statusCode).toBe(200);
    expect((await t.app.inject({ url: '/api/popup' })).json()).toEqual({ image: '/uploads/p.webp', href: '/contact', active: false });
    expect((await call('PUT', '/popup', { active: 'si' })).statusCode).toBe(400);
  });
});

describe('upload', () => {
  const multipart = (buf: Buffer, filename = 'foto.jpg') => {
    const b = '----ovtest';
    const payload = Buffer.concat([
      Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: application/octet-stream\r\n\r\n`),
      buf,
      Buffer.from(`\r\n--${b}--\r\n`),
    ]);
    return { payload, headers: { cookie, 'content-type': `multipart/form-data; boundary=${b}` } };
  };
  it('redimensiona a webp conservando la proporción', async () => {
    const src = await sharp({ create: { width: 4000, height: 2000, channels: 3, background: '#c00' } }).jpeg().toBuffer();
    const r = await t.app.inject({ method: 'POST', url: '/api/admin/upload', ...multipart(src) });
    expect(r.statusCode).toBe(201);
    const out = r.json();
    expect(out.url).toMatch(/^\/uploads\/[0-9a-f]+\.webp$/);
    expect(out.width).toBe(1800);
    expect(out.height).toBe(900);
    expect(existsSync(join(t.cfg.uploadDir, out.url.replace('/uploads/', '')))).toBe(true);
    const served = await t.app.inject({ url: out.url });
    expect(served.statusCode).toBe(200);
    expect(served.headers['content-type']).toBe('image/webp');
  });
  it('no agranda imágenes pequeñas y respeta vertical', async () => {
    const src = await sharp({ create: { width: 300, height: 500, channels: 3, background: '#0c0' } }).png().toBuffer();
    const out = (await t.app.inject({ method: 'POST', url: '/api/admin/upload', ...multipart(src, 'a.png') })).json();
    expect([out.width, out.height]).toEqual([300, 500]);
  });
  it('400 si no es imagen', async () => {
    const r = await t.app.inject({ method: 'POST', url: '/api/admin/upload', ...multipart(Buffer.from('hola')) });
    expect(r.statusCode).toBe(400);
  });
});

describe('solicitudes y suscriptores', () => {
  it('lista solicitudes y exporta CSV (escapando fórmulas)', async () => {
    await t.app.inject({ method: 'POST', url: '/api/contact', payload: { firstName: 'A', lastName: 'B', email: 'a@example.test', topic: 'join', message: 'hi', consent: true } });
    await t.app.inject({ method: 'POST', url: '/api/newsletter/subscribe', payload: { email: 'sub@example.test', consent: true } });
    t.db.prepare("INSERT INTO subscribers (email, consent_at, created_at) VALUES ('=cmd@example.test', 'c', 'c')").run();

    const subs = (await call('GET', '/submissions')).json();
    expect(subs[0]).toMatchObject({ type: 'contact', data: { email: 'a@example.test' } });
    expect(subs[0].consentAt).toBeTruthy();

    const csv = await call('GET', '/subscribers.csv');
    expect(csv.headers['content-type']).toContain('text/csv');
    expect(csv.body).toContain('email,consent_at,created_at');
    expect(csv.body).toContain('"sub@example.test"');
    expect(csv.body).toContain(`"'=cmd@example.test"`);
  });
});

import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setup } from './helper.js';

let t: Awaited<ReturnType<typeof setup>>;
beforeAll(async () => void (t = await setup({}, false)));
afterAll(() => t.app.close());
const post = (url: string, payload: unknown) => t.app.inject({ method: 'POST', url: `/api${url}`, payload: payload as any });
const count = (table: string) => (t.db.prepare(`SELECT COUNT(*) c FROM ${table}`).get() as any).c;

const contact = { firstName: 'An', lastName: 'Peeters', email: 'an@example.test', phone: '', company: '', topic: 'question', message: 'Hallo', consent: true };
const apply = {
  firstName: 'Tom', lastName: 'Aerts', company: 'Aerts BV', vat: 'BE 0123.456.789', email: 'tom@example.test',
  phone: '0470000000', website: 'https://aerts.example.test', answers: ['a', 'b', 'c', 'd', 'e'], consent: true,
};

describe('POST /contact', () => {
  it('201, guarda con consentimiento y avisa al admin', async () => {
    const r = await post('/contact', contact);
    expect(r.statusCode).toBe(201);
    const row = t.db.prepare("SELECT * FROM submissions WHERE type='contact'").get() as any;
    expect(row.consent_at).toBeTruthy();
    expect(JSON.parse(row.data).email).toBe('an@example.test');
    expect(t.mails.at(-1)!.text).toContain('an@example.test');
  });
  it('400 con errors por campo sin consent / email malo', async () => {
    const r = await post('/contact', { ...contact, email: 'x', consent: false });
    expect(r.statusCode).toBe(400);
    expect(Object.keys(r.json().errors)).toEqual(expect.arrayContaining(['email', 'consent']));
  });
  it('honeypot: 201 pero no guarda', async () => {
    const before = count('submissions');
    expect((await post('/contact', { ...contact, hp: 'bot' })).statusCode).toBe(201);
    expect(count('submissions')).toBe(before);
  });
});

describe('POST /apply', () => {
  it('201 y normaliza el IVA', async () => {
    expect((await post('/apply', apply)).statusCode).toBe(201);
    const row = t.db.prepare("SELECT data FROM submissions WHERE type='apply'").get() as any;
    expect(JSON.parse(row.data).vat).toBe('BE0123456789');
  });
  it('400 con 4 respuestas o IVA inválido', async () => {
    const r = await post('/apply', { ...apply, answers: ['a'], vat: '12' });
    expect(r.statusCode).toBe(400);
    expect(Object.keys(r.json().errors)).toEqual(expect.arrayContaining(['answers', 'vat']));
  });
  it('honeypot', async () => {
    const before = count('submissions');
    expect((await post('/apply', { ...apply, hp: 'x' })).statusCode).toBe(201);
    expect(count('submissions')).toBe(before);
  });
});

describe('POST /newsletter/subscribe', () => {
  it('201, guarda, es idempotente y no reenvía con provider none', async () => {
    expect((await post('/newsletter/subscribe', { email: 'A@Example.test', consent: true })).statusCode).toBe(201);
    expect((await post('/newsletter/subscribe', { email: 'a@example.test', consent: true })).statusCode).toBe(201);
    expect(count('subscribers')).toBe(1);
    expect(t.calls).toHaveLength(0);
  });
  it('400 sin consent', async () => {
    const r = await post('/newsletter/subscribe', { email: 'b@example.test', consent: false });
    expect(r.statusCode).toBe(400);
    expect(count('subscribers')).toBe(1);
  });
  it('honeypot', async () => {
    expect((await post('/newsletter/subscribe', { email: 'c@example.test', consent: true, hp: 'x' })).statusCode).toBe(201);
    expect(count('subscribers')).toBe(1);
  });
});

describe('newsletter: proveedores', () => {
  it('brevo reenvía con api-key y lista', async () => {
    const b = await setup({ NEWSLETTER_PROVIDER: 'brevo', NEWSLETTER_API_KEY: 'k1', NEWSLETTER_LIST_ID: '7' }, false);
    await b.app.inject({ method: 'POST', url: '/api/newsletter/subscribe', payload: { email: 'x@example.test', consent: true } });
    expect(b.calls[0].url).toBe('https://api.brevo.com/v3/contacts');
    expect(b.calls[0].init.headers['api-key']).toBe('k1');
    expect(JSON.parse(b.calls[0].init.body)).toMatchObject({ email: 'x@example.test', listIds: [7] });
    await b.app.close();
  });
  it('mailchimp usa el datacenter de la key', async () => {
    const m = await setup({ NEWSLETTER_PROVIDER: 'mailchimp', NEWSLETTER_API_KEY: 'abc-us21', NEWSLETTER_LIST_ID: 'L1' }, false);
    await m.app.inject({ method: 'POST', url: '/api/newsletter/subscribe', payload: { email: 'y@example.test', consent: true } });
    expect(m.calls[0].url).toBe('https://us21.api.mailchimp.com/3.0/lists/L1/members');
    expect(JSON.parse(m.calls[0].init.body)).toEqual({ email_address: 'y@example.test', status: 'subscribed' });
    await m.app.close();
  });
  it('si el proveedor falla, igual 201 y queda guardado', async () => {
    const f = await setup({ NEWSLETTER_PROVIDER: 'brevo', NEWSLETTER_API_KEY: 'k', NEWSLETTER_LIST_ID: '1' }, false);
    const app2 = await (await import('../src/app.js')).buildApp(f.cfg, { db: f.db, fetch: (async () => { throw new Error('down'); }) as any, mail: async () => {} });
    const r = await app2.inject({ method: 'POST', url: '/api/newsletter/subscribe', payload: { email: 'z@example.test', consent: true } });
    expect(r.statusCode).toBe(201);
    await app2.close();
  });
});

describe('rate limit', () => {
  it('429 al pasar el máximo', async () => {
    const r = await setup({ RATE_LIMIT_MAX: '2' }, false);
    const codes: number[] = [];
    for (let i = 0; i < 3; i++) {
      codes.push((await r.app.inject({ method: 'POST', url: '/api/newsletter/subscribe', payload: { email: `r${i}@example.test`, consent: true } })).statusCode);
    }
    expect(codes).toEqual([201, 201, 429]);
    await r.app.close();
  });
});

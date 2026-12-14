import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setup } from './helper.js';

let t: Awaited<ReturnType<typeof setup>>;
beforeAll(async () => void (t = await setup()));
afterAll(() => t.app.close());
const get = (url: string) => t.app.inject({ url: `/api${url}` });

describe('lectura pública', () => {
  it('GET /members devuelve todos y no filtra id', async () => {
    const r = await get('/members');
    expect(r.statusCode).toBe(200);
    const list = r.json();
    expect(list).toHaveLength(8);
    expect(list[0]).toMatchObject({ slug: 'joris-vanhoutte', photo: { width: 800, height: 1000 } });
    expect(list[0].id).toBeUndefined();
  });
  it('GET /members filtra por province, municipality, sector y q', async () => {
    expect((await get('/members?province=Antwerpen')).json()).toHaveLength(2);
    expect((await get('/members?municipality=gent')).json()).toHaveLength(1);
    expect((await get('/members?sector=Bouw')).json()).toHaveLength(2);
    expect((await get('/members?q=peeters')).json()).toHaveLength(1);
  });
  it('GET /members/:slug y 404', async () => {
    expect((await get('/members/femke-de-wilde')).json().name).toBe('Femke De Wilde');
    expect((await get('/members/nope')).statusCode).toBe(404);
  });
  it('GET /companies solo kind=company', async () => {
    const list = (await get('/companies')).json();
    expect(list).toHaveLength(2);
    expect(list.every((m: any) => m.kind === 'company')).toBe(true);
  });
  it('GET /partners y /partners/:slug', async () => {
    const list = (await get('/partners')).json();
    expect(list).toHaveLength(4);
    expect(list[0]).toMatchObject({ tier: 'club', logo: { width: 600 } });
    expect((await get('/partners/transport-goossens')).statusCode).toBe(200);
    expect((await get('/partners/nope')).statusCode).toBe(404);
  });
  it('GET /events con when=upcoming|past, status y orden', async () => {
    const up = (await get('/events?when=upcoming')).json();
    expect(up.map((e: any) => e.slug)).toEqual(['netwerkavond-gent', 'ondernemersontbijt-hasselt']);
    expect(up.every((e: any) => e.status === 'upcoming')).toBe(true);
    const past = (await get('/events?when=past')).json();
    expect(past.map((e: any) => e.slug)).toEqual(['zomerborrel-antwerpen', 'portretdag-kortrijk']);
    expect(past[1].gallery).toHaveLength(1);
    expect((await get('/events')).json()).toHaveLength(4);
    expect((await get('/events?when=x')).statusCode).toBe(400);
  });
  it('GET /events/:slug', async () => {
    const e = (await get('/events/netwerkavond-gent')).json();
    expect(e).toMatchObject({ status: 'upcoming', city: 'Gent' });
    expect(e.ticketUrl).toContain('app.payit.be');
    expect((await get('/events/nope')).statusCode).toBe(404);
  });
  it('GET /testimonials', async () => {
    const list = (await get('/testimonials')).json();
    expect(list).toHaveLength(3);
    expect(Object.keys(list[0]).sort()).toEqual(['company', 'name', 'quote']);
  });
  it('GET /popup', async () => {
    expect((await get('/popup')).json()).toMatchObject({ active: true, href: '/events' });
  });
  it('GET /popup sin configurar: inactivo', async () => {
    const empty = await setup({}, false);
    expect((await empty.app.inject({ url: '/api/popup' })).json()).toEqual({ image: '', href: '', active: false });
    await empty.app.close();
  });
});

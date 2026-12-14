import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { setup } from './helper.js';

let t: Awaited<ReturnType<typeof setup>>;
beforeAll(async () => void (t = await setup()));
afterAll(() => t.app.close());
const get = (url: string) => t.app.inject({ url: `/api${url}` });

describe('lectura pública', () => {
  it('GET /members devuelve las 12 personas reales y no filtra id', async () => {
    const r = await get('/members');
    expect(r.statusCode).toBe(200);
    const list = r.json();
    expect(list).toHaveLength(12);
    expect(list[0]).toMatchObject({ slug: 'ine-beyen', kind: 'person', photo: { url: '/uploads/people/ine-beyen.webp', width: 720, height: 1079 } });
    expect(list.every((m: any) => m.photo.url === `/uploads/people/${m.slug}.webp` && m.bio.length <= 140)).toBe(true);
    expect(list[0].id).toBeUndefined();
    expect(JSON.stringify(list)).not.toMatch(/jenny/i);
  });
  it('las fotos reales se sirven desde /uploads/people', async () => {
    const r = await t.app.inject({ url: '/uploads/people/tom-noyez.webp' });
    expect(r.statusCode).toBe(200);
    expect(r.headers['content-type']).toBe('image/webp');
  });
  it('GET /members filtra por province, municipality, sector y q', async () => {
    expect((await get('/members?province=Oost-Vlaanderen')).json()).toHaveLength(1);
    expect((await get('/members?municipality=gent')).json()).toHaveLength(1);
    expect((await get('/members?sector=Interieur')).json()).toHaveLength(2);
    expect((await get('/members?q=soldo')).json()).toHaveLength(1);
  });
  it('GET /members/:slug y 404', async () => {
    const m = (await get('/members/karen-rigole')).json();
    expect(m).toMatchObject({ name: 'Karen Rigole', company: 'Home 4 You Gent', role: 'Zaakvoerder', municipality: 'Gent' });
    expect((await get('/members/nope')).statusCode).toBe(404);
  });
  it('GET /companies: no hay empresas inventadas', async () => {
    expect((await get('/companies')).json()).toHaveLength(0);
  });
  it('GET /partners y /partners/:slug con retrato real', async () => {
    const list = (await get('/partners')).json();
    expect(list.map((p: any) => p.name)).toEqual(['SBB Accountants & Adviseurs', 'INVESTINSPAIN', 'Noyez Performance']);
    expect(list[0]).toMatchObject({ tier: 'club', person: 'Niels Van Rijsselberghe', logo: { width: 600 }, portrait: { url: '/uploads/people/niels-van-rijsselberghe.webp' } });
    expect((await get('/partners/noyez-performance')).statusCode).toBe(200);
    expect((await get('/partners/nope')).statusCode).toBe(404);
  });
  it('sin people.json el seed cae a datos ficticios', async () => {
    const f = await setup({ FRONTEND_DIR: '/nonexistent' });
    const list = (await f.app.inject({ url: '/api/members' })).json();
    expect(list).toHaveLength(8);
    expect(list[0].slug).toBe('joris-vanhoutte');
    expect((await f.app.inject({ url: '/api/partners' })).json()).toHaveLength(4);
    await f.app.close();
  });
  it('GET /events con when=upcoming|past, status y orden', async () => {
    const up = (await get('/events?when=upcoming')).json();
    expect(up.map((e: any) => e.slug)).toEqual(['voorbeeld-netwerkavond-gent', 'voorbeeld-ondernemersontbijt-hasselt']);
    expect(up.every((e: any) => e.status === 'upcoming')).toBe(true);
    const past = (await get('/events?when=past')).json();
    expect(past.map((e: any) => e.slug)).toEqual(['voorbeeld-zomerborrel-antwerpen', 'voorbeeld-portretdag-kortrijk']);
    expect(past[1].gallery).toHaveLength(1);
    expect((await get('/events')).json()).toHaveLength(4);
    expect((await get('/events?when=x')).statusCode).toBe(400);
  });
  it('GET /events/:slug', async () => {
    const e = (await get('/events/voorbeeld-netwerkavond-gent')).json();
    expect(e).toMatchObject({ status: 'upcoming', city: 'Gent' });
    expect(e.ticketUrl).toContain('app.payit.be');
    expect((await get('/events/nope')).statusCode).toBe(404);
  });
  it('GET /testimonials', async () => {
    const list = (await get('/testimonials')).json();
    expect(list).toHaveLength(3);
    expect(list.every((x: any) => x.name === 'Voorbeeld Naam')).toBe(true);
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

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { seedDirectory } from '../src/seed.js';
import { setup } from './helper.js';

const json = JSON.parse(readFileSync(resolve('../frontend/shared/directory.json'), 'utf8'));
// El seed referencia las imágenes como /shared/..., el JSON las trae relativas a frontend/.
const abs = (v: any): any =>
  typeof v === 'string' ? (v.startsWith('shared/') ? `/${v}` : v)
  : Array.isArray(v) ? v.map(abs)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, abs(x)]))
  : v;

let t: Awaited<ReturnType<typeof setup>>;
beforeAll(async () => {
  t = await setup({}, false);
  await seedDirectory(t.db, t.cfg);
});
afterAll(() => t.app.close());
const dir = async () => (await t.app.inject({ url: '/api/directory' })).json();

describe('GET /api/directory', () => {
  it('es público y reproduce directory.json tras el seed', async () => {
    const d = await dir();
    expect(d.people).toHaveLength(160);
    expect(d.events).toHaveLength(14);
    const { partners, ...rest } = d;
    expect(rest).toEqual(abs(json));
  });

  it('partners: 8, en orden, con ficha existente', async () => {
    const { partners, people } = await dir();
    expect(partners.map((p: any) => p.slug)).toEqual([
      'gunther-de-vleeshouwer', 'rob-simons', 'tom-noyez', 'niels-van-rijsselberghe',
      'anja-de-mil', 'tanja-de-loore', 'dimitri-maes', 'saskia-monseur',
    ]);
    expect(partners.every((p: any) => people.some((x: any) => x.slug === p.slug))).toBe(true);
  });

  it('refleja cambios del admin: orden de partners, evento nuevo, member editado', async () => {
    const { cookie } = await t.login();
    const call = (method: any, url: string, payload?: any) => t.app.inject({ method, url: `/api/admin${url}`, headers: { cookie }, payload });
    const ps = (await call('GET', '/partners')).json();
    const first = ps[0];
    await call('PUT', `/partners/${first.id}`, { name: first.name, memberSlug: first.memberSlug, order: 99 });
    const img = { url: '/uploads/x.webp', width: 10, height: 10 };
    await call('POST', '/events', { title: 'Nieuw feest', startsAt: '2020-05-01T20:00:00Z', venue: 'Gent', gallery: [img], image: img });
    const m = (await call('GET', '/members')).json().find((x: any) => x.slug === 'ine-beyen');
    await call('PUT', `/members/${m.id}`, { ...m, subtitle: 'Nieuwe titel', bio: 'Een\n\nTwee', municipality: 'Nergenshuizen', podcastUrl: 'https://p.example.test' });

    const d = await dir();
    expect(d.partners.at(-1).slug).toBe(first.memberSlug);
    expect(d.events.find((e: any) => e.slug === 'nieuw-feest')).toMatchObject({ date: '2020-05-01', dateLabel: '01/05/2020', cover: '/uploads/x.webp', place: 'Gent' });
    const p = d.people.find((x: any) => x.slug === 'ine-beyen');
    expect(p).toMatchObject({ subtitle: 'Nieuwe titel', bio: ['Een', 'Twee'], municipality: 'Nergenshuizen', municipalitySlug: 'nergenshuizen' });
    expect(p.extras.sort()).toEqual(['podcast', 'reportage']);
    expect(d.provinces.find((x: any) => x.slug === 'west-vlaanderen').municipalities.some((x: any) => x.label === 'Nergenshuizen')).toBe(true);
  });
});

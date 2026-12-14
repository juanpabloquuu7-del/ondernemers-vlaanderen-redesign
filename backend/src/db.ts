import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

export type DB = Database.Database;

export const RESOURCES = ['members', 'partners', 'events', 'testimonials'] as const;
export type Resource = (typeof RESOURCES)[number];

export function openDb(path: string): DB {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma('journal_mode = WAL');
  for (const t of RESOURCES) {
    // data = JSON del recurso (sin id ni slug). Los filtros son pocos y se hacen en JS.
    db.exec(`CREATE TABLE IF NOT EXISTS ${t} (
      id INTEGER PRIMARY KEY, slug TEXT UNIQUE, data TEXT NOT NULL)`);
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY, type TEXT NOT NULL, data TEXT NOT NULL,
      consent_at TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS subscribers (
      id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE,
      consent_at TEXT NOT NULL, created_at TEXT NOT NULL);
  `);
  return db;
}

export type Row = Record<string, unknown> & { id: number; slug: string | null };

const toRow = (r: { id: number; slug: string | null; data: string }): Row => ({
  ...JSON.parse(r.data),
  id: r.id,
  slug: r.slug,
});

export function slugify(s: string): string {
  return (
    s
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'item'
  );
}

export function repo(db: DB, table: Resource) {
  const uniqueSlug = (base: string, exceptId?: number) => {
    let slug = slugify(base);
    let n = 2;
    const taken = (s: string) =>
      db.prepare(`SELECT id FROM ${table} WHERE slug = ? AND id IS NOT ?`).get(s, exceptId ?? null);
    const root = slug;
    while (taken(slug)) slug = `${root}-${n++}`;
    return slug;
  };
  return {
    list: (): Row[] =>
      (db.prepare(`SELECT * FROM ${table} ORDER BY id`).all() as any[]).map(toRow),
    get: (id: number): Row | undefined => {
      const r = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as any;
      return r && toRow(r);
    },
    getBySlug: (slug: string): Row | undefined => {
      const r = db.prepare(`SELECT * FROM ${table} WHERE slug = ?`).get(slug) as any;
      return r && toRow(r);
    },
    // `body.slug` explícito gana; si no, se deriva de `source` (testimonials: sin slug).
    create(body: Record<string, any>, source?: string): Row {
      const { slug: given, ...data } = body;
      const slug = table === 'testimonials' ? null : uniqueSlug(given || source || '');
      const info = db
        .prepare(`INSERT INTO ${table} (slug, data) VALUES (?, ?)`)
        .run(slug, JSON.stringify(data));
      return this.get(Number(info.lastInsertRowid))!;
    },
    update(id: number, body: Record<string, any>): Row | undefined {
      const cur = this.get(id);
      if (!cur) return undefined;
      const { slug: given, ...data } = body;
      const slug = table === 'testimonials' ? null : given ? uniqueSlug(given, id) : cur.slug;
      db.prepare(`UPDATE ${table} SET slug = ?, data = ? WHERE id = ?`).run(
        slug,
        JSON.stringify(data),
        id,
      );
      return this.get(id);
    },
    remove: (id: number): boolean =>
      db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id).changes > 0,
    clear: () => db.exec(`DELETE FROM ${table}`),
  };
}

import sharp from 'sharp';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const MAX_SIDE = 1800;

// Redimensiona dentro de MAX_SIDE x MAX_SIDE sin recortar ni deformar (proporción original),
// respeta la rotación EXIF y guarda como webp. Lanza si no es una imagen.
export async function saveImage(buf: Buffer, dir: string) {
  const { data, info } = await sharp(buf)
    .rotate()
    .resize(MAX_SIDE, MAX_SIDE, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  mkdirSync(dir, { recursive: true });
  const name = `${randomBytes(8).toString('hex')}.webp`;
  writeFileSync(join(dir, name), data);
  return { url: `/uploads/${name}`, width: info.width, height: info.height };
}

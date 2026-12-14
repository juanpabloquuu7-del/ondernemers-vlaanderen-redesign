import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { pathToFileURL } from 'node:url';

export function hashPassword(pw: string): string {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString('hex')}$${scryptSync(pw, salt, 32).toString('hex')}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [alg, saltHex, hashHex] = stored.split('$');
  if (alg !== 'scrypt' || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = scryptSync(pw, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(actual, expected);
}

// CLI: npm run hash-password -- 'contraseña'
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pw = process.argv[2];
  if (!pw) {
    console.error("Uso: npm run hash-password -- 'contraseña'");
    process.exit(1);
  }
  console.log(hashPassword(pw));
}

import { buildApp } from './app.js';
import { loadConfig } from './config.js';

const cfg = loadConfig();
if (!cfg.adminPasswordHash) console.warn('ADMIN_PASSWORD_HASH vacío: el login de admin está desactivado.');
const app = await buildApp(cfg);
await app.listen({ port: cfg.port, host: '0.0.0.0' });
console.log(`API en http://localhost:${cfg.port}/api`);

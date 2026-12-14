export type Config = {
  port: number;
  production: boolean;
  dbPath: string;
  uploadDir: string;
  frontendDir: string;
  corsOrigin: string;
  adminPasswordHash: string;
  adminEmail: string;
  smtp: { host: string; port: number; user: string; pass: string; from: string } | null;
  newsletter: { provider: 'none' | 'brevo' | 'mailchimp'; apiKey: string; listId: string };
  rateLimitMax: number;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const provider = env.NEWSLETTER_PROVIDER || 'none';
  if (!['none', 'brevo', 'mailchimp'].includes(provider)) {
    throw new Error(`NEWSLETTER_PROVIDER inválido: ${provider}`);
  }
  return {
    port: Number(env.PORT || 3000),
    production: env.NODE_ENV === 'production',
    dbPath: env.DB_PATH || './data/app.sqlite',
    uploadDir: env.UPLOAD_DIR || './uploads',
    frontendDir: env.FRONTEND_DIR ?? '../frontend',
    corsOrigin: env.CORS_ORIGIN || '',
    adminPasswordHash: env.ADMIN_PASSWORD_HASH || '',
    adminEmail: env.ADMIN_EMAIL || '',
    smtp: env.SMTP_HOST
      ? {
          host: env.SMTP_HOST,
          port: Number(env.SMTP_PORT || 587),
          user: env.SMTP_USER || '',
          pass: env.SMTP_PASS || '',
          from: env.SMTP_FROM || env.ADMIN_EMAIL || 'no-reply@localhost',
        }
      : null,
    newsletter: {
      provider: provider as Config['newsletter']['provider'],
      apiKey: env.NEWSLETTER_API_KEY || '',
      listId: env.NEWSLETTER_LIST_ID || '',
    },
    rateLimitMax: Number(env.RATE_LIMIT_MAX || 10),
  };
}

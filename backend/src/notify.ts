import nodemailer from 'nodemailer';
import type { Config } from './config.js';

export type Mail = (subject: string, text: string) => Promise<void>;
export type Fetch = typeof fetch;

type Log = { info: (m: string) => void; error: (e: unknown, m: string) => void };

// Aviso al admin. Sin SMTP_HOST: modo log.
export function makeMailer(cfg: Config, log: Log): Mail {
  if (!cfg.smtp) {
    return async (subject, text) => log.info(`[mail:log] ${subject}\n${text}`);
  }
  const tx = nodemailer.createTransport({
    host: cfg.smtp.host,
    port: cfg.smtp.port,
    auth: cfg.smtp.user ? { user: cfg.smtp.user, pass: cfg.smtp.pass } : undefined,
  });
  const from = cfg.smtp.from;
  return async (subject, text) => {
    await tx.sendMail({ from, to: cfg.adminEmail, subject, text });
  };
}

// Reenvía un suscriptor al proveedor elegido. Lanza si el proveedor falla.
export async function forwardSubscriber(cfg: Config, email: string, f: Fetch): Promise<void> {
  const { provider, apiKey, listId } = cfg.newsletter;
  if (provider === 'none') return;
  let res: Response;
  if (provider === 'brevo') {
    res = await f('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: { 'api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify({ email, listIds: [Number(listId)], updateEnabled: true }),
    });
  } else {
    const dc = apiKey.split('-')[1] ?? 'us1';
    res = await f(`https://${dc}.api.mailchimp.com/3.0/lists/${listId}/members`, {
      method: 'POST',
      headers: {
        authorization: `Basic ${Buffer.from(`any:${apiKey}`).toString('base64')}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ email_address: email, status: 'subscribed' }),
    });
  }
  // 4xx de "ya existe" no es un fallo real (brevo 400 duplicate_parameter, mailchimp 400 Member Exists)
  if (!res.ok && res.status !== 400) throw new Error(`${provider} respondió ${res.status}`);
}

import { z } from 'zod';

const optStr = (max = 500) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), z.string().max(max).optional());
const optUrl = z.preprocess(
  (v) => (v === '' || v === null ? undefined : v),
  z.string().url().max(500).optional(),
);

export const Image = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  thumb: z.string().max(500).optional(), // miniatura opcional (si falta, se usa url)
});

export const MemberIn = z.object({
  slug: optStr(120),
  kind: z.enum(['person', 'company']),
  name: z.string().min(1).max(200),
  company: optStr(200),
  role: optStr(200),
  sector: z.string().min(1).max(120),
  province: z.string().max(120).default(''), // el sitio real tiene perfiles sin provincia/gemeente
  municipality: z.string().max(120).default(''),
  photo: Image,
  bio: z.string().max(10000).default(''), // párrafos separados por línea en blanco
  website: optUrl,
  reportageUrl: optUrl,
  podcastUrl: optUrl,
  subtitle: optStr(200), // función o empresa que se ve bajo el nombre
  featured: z.boolean().optional(),
  source: optStr(500),
  gallery: z.array(Image).max(50).optional(),
  extras: z.array(z.enum(['podcast', 'reportage'])).optional(), // reportage/podcast sin enlace propio
});

export const PartnerIn = z.object({
  slug: optStr(120),
  name: z.string().min(1).max(200),
  tier: z.enum(['club', 'partner']).default('club'),
  logo: Image.optional(),
  memberSlug: optStr(120), // ficha de member con el retrato/perfil de este partner
  order: z.number().int().optional(),
  portrait: Image.optional(),
  person: optStr(200),
  bio: optStr(5000),
  website: optUrl,
  reportageUrl: optUrl,
  podcastUrl: optUrl,
});

export const EventIn = z.object({
  slug: optStr(120),
  title: z.string().min(1).max(200),
  startsAt: z.iso.datetime({ offset: true }),
  endsAt: z.preprocess((v) => (v === '' ? undefined : v), z.iso.datetime({ offset: true }).optional()),
  venue: z.string().min(1).max(200),
  city: optStr(120),
  image: Image.optional(),
  description: z.string().max(10000).default(''),
  ticketUrl: optUrl,
  gallery: z.array(Image).max(50).optional(),
  videoUrl: optUrl, // aftermovie
  photoCount: z.number().int().nonnegative().optional(),
  source: optStr(500),
});

export const TestimonialIn = z.object({
  name: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  quote: z.string().min(1).max(2000),
});

export const PopupIn = z.object({
  image: z.string().max(500).default(''),
  href: z.string().max(500).default(''),
  active: z.boolean(),
});

const consent = z.literal(true, { error: 'Consent required' });
const email = z.string().trim().email().max(200);
const phone = z.string().trim().max(40).default('');

export const ContactIn = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email,
  phone,
  company: z.string().trim().max(200).default(''),
  topic: z.enum(['join', 'question', 'message']),
  message: z.string().trim().min(1).max(5000),
  consent,
});

export const ApplyIn = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  company: z.string().trim().min(1).max(200),
  vat: z
    .string()
    .trim()
    .transform((s) => s.replace(/[\s.]/g, '').toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{2}[0-9A-Z]{8,12}$/, 'Invalid VAT number')),
  email,
  phone,
  website: z.string().trim().max(300).default(''),
  membership: z.enum(['member', 'partner']).default('member'),
  answers: z.array(z.string().trim().min(1).max(2000)).length(5),
  consent,
});

export const SubscribeIn = z.object({ email, consent });

export function errorsOf(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[i.path.join('.') || '_'] ??= i.message;
  return out;
}

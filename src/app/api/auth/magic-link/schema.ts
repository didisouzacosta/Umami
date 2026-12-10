import { z } from 'zod';
import { EMAIL_PATTERN } from '@/lib/mail/address';

export const magicLinkRequestSchema = z
  .object({
    email: z
      .string()
      .trim()
      .max(255)
      .regex(EMAIL_PATTERN)
      .meta({ description: 'Email address of the account.' }),
    locale: z
      .string()
      .max(16)
      .optional()
      .meta({ description: 'Locale of the sign-in page (e.g. `pt-BR`), used for the email text.' }),
  })
  .meta({ id: 'MagicLinkRequest' });

export const magicLinkVerifySchema = z
  .object({
    token: z.string().min(1).max(256).meta({ description: 'Token from the magic link.' }),
  })
  .meta({ id: 'MagicLinkVerifyRequest' });

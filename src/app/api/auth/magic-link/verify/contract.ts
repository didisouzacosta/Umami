import { z } from 'zod';
import { defineOperation } from '@/openapi/operation';
import {
  apiErrorSchema,
  badRequestResponse,
  jsonResponse,
  serviceUnavailableResponse,
} from '@/openapi/schemas';
import { magicLinkVerifySchema } from '../schema';

const sessionTeamSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    logoUrl: z.string().nullable(),
  })
  .meta({ id: 'LoginTeam' });

const sessionUserSchema = z
  .object({
    id: z.uuid(),
    username: z.string(),
    role: z.string(),
    createdAt: z.iso.datetime().nullable(),
    isAdmin: z.boolean(),
    passwordChangeRequired: z.boolean(),
    teams: z.array(sessionTeamSchema),
  })
  .meta({ id: 'LoginUser' });

export const sessionResponseSchema = z
  .union([
    z.object({
      requiresTwoFactor: z.literal(true),
      partialToken: z.string(),
    }),
    z.object({
      token: z.string(),
      user: sessionUserSchema,
    }),
  ])
  .meta({ id: 'LoginResponse' });

const verifyMagicLinkOperation = defineOperation({
  method: 'post',
  path: '/api/auth/magic-link/verify',
  audience: 'public',
  auth: 'none',
  operation: {
    operationId: 'verifyMagicLink',
    summary: 'Sign in with a magic link',
    description:
      'Spends the single-use token from a magic link and signs the user in. Users with two-factor authentication receive a short-lived partial token to finish at POST /api/2fa/verify instead of a bearer token.',
    tags: ['Authentication'],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: magicLinkVerifySchema,
        },
      },
    },
    responses: {
      '200': jsonResponse(sessionResponseSchema, 'Signed in, or the TOTP step is required.'),
      '400': badRequestResponse,
      '401': {
        description: 'The link is invalid, expired or was already used.',
        content: {
          'application/json': {
            schema: apiErrorSchema,
            example: {
              error: { message: 'Unauthorized', code: 'magic-link-invalid', status: 401 },
            },
          },
        },
      },
      '503': serviceUnavailableResponse,
    },
  },
});

export const operations = [verifyMagicLinkOperation] as const;

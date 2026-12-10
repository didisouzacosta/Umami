import { defineOperation } from '@/openapi/operation';
import { apiErrorSchema } from '@/openapi/schemas';

const loginOperation = defineOperation({
  method: 'post',
  path: '/api/auth/login',
  audience: 'public',
  auth: 'none',
  operation: {
    operationId: 'login',
    summary: 'Log in (removed)',
    description:
      'Password sign-in was removed: this endpoint always responds 410 Gone. Sign in with POST /api/auth/magic-link and POST /api/auth/magic-link/verify, or authenticate scripts with an API key.',
    tags: ['Authentication'],
    deprecated: true,
    responses: {
      '410': {
        description: 'Password sign-in was removed.',
        content: {
          'application/json': {
            schema: apiErrorSchema,
            example: {
              error: {
                message:
                  'Password sign-in was removed. Sign in with a magic link, or use an API key.',
                code: 'password-login-removed',
                status: 410,
              },
            },
          },
        },
      },
    },
  },
});

export const operations = [loginOperation] as const;

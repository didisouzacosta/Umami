import { defineOperation } from '@/openapi/operation';
import { badRequestResponse, jsonResponse, okSchema } from '@/openapi/schemas';
import { magicLinkRequestSchema } from './schema';

const requestMagicLinkOperation = defineOperation({
  method: 'post',
  path: '/api/auth/magic-link',
  audience: 'public',
  auth: 'none',
  operation: {
    operationId: 'requestMagicLink',
    summary: 'Request a magic link',
    description:
      'Emails a single-use sign-in link, valid for 15 minutes, to the account with this address. The response is the same whether or not the account exists, and is sent before the link is created.',
    tags: ['Authentication'],
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: magicLinkRequestSchema,
        },
      },
    },
    responses: {
      '200': jsonResponse(okSchema, 'The request was accepted.'),
      '400': badRequestResponse,
    },
  },
});

export const operations = [requestMagicLinkOperation] as const;

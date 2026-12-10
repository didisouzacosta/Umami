// UMI-4.3: password sign-in was removed. The app signs in with a magic link
// (/api/auth/magic-link); scripts use an API key.
const PASSWORD_LOGIN_REMOVED = {
  message: 'Password sign-in was removed. Sign in with a magic link, or use an API key.',
  code: 'password-login-removed',
  status: 410,
} as const;

export async function POST(_request: Request) {
  return Response.json({ error: PASSWORD_LOGIN_REMOVED }, { status: 410 });
}

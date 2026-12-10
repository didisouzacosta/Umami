#!/usr/bin/env node
// Comparação visual local (fora do CI) das telas do Magic Link (UMI-4.5) com o layout aprovado em
// design/umi-4-magic-link/. Cada tela × largura × tema precisa de 95% ou mais de pixels iguais.
//
//   pnpm dev                                    # em outro terminal
//   node scripts/visual-compare.mjs [--url http://localhost:3000] [--only login,check-email]
//
// As respostas da API são simuladas no navegador (page.route), então não precisa de banco nem de
// e-mail. As capturas e os diffs ficam em .visual-compare/ (ignorada pelo git).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const designDir = join(root, 'design', 'umi-4-magic-link');
const outDir = join(root, '.visual-compare');
const THRESHOLD = 95;
const EMAIL = 'voce@exemplo.com';

const args = process.argv.slice(2);
const argValue = name => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
const baseUrl = (argValue('--url') ?? 'http://localhost:3000').replace(/\/$/, '');
const only = argValue('--only')?.split(',');

const VIEWPORTS = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
const THEMES = ['light', 'dark'];

const never = () => new Promise(() => {});
const json = (status, body) => route =>
  route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

async function submitEmail(page) {
  await page.getByLabel('E-mail').fill(EMAIL);
  await page.getByRole('button', { name: 'Enviar link' }).click();
}

async function clickSignIn(page) {
  await page.getByRole('button', { name: 'Entrar' }).click();
}

// Cada tela: a rota, a resposta simulada da API e como chegar ao estado.
const SCREENS = {
  login: { path: '/login', ready: page => page.getByLabel('E-mail').waitFor() },
  'login-sending': {
    path: '/login',
    api: { '/api/auth/magic-link': never },
    act: submitEmail,
    ready: page =>
      page.getByRole('button', { name: 'Enviar link' }).and(page.locator(':disabled')).waitFor(),
  },
  'login-error': {
    path: '/login',
    api: { '/api/auth/magic-link': json(500, { error: { message: 'error', status: 500 } }) },
    act: submitEmail,
    ready: page => page.getByText('Ocorreu um erro.').waitFor(),
    blur: true,
  },
  'check-email': {
    path: '/login',
    api: { '/api/auth/magic-link': json(200, { ok: true }) },
    act: submitEmail,
    ready: page => page.getByText('Confira seu e-mail').waitFor(),
    blur: true,
  },
  'magic-link': {
    path: '/login/magic-link?token=visual-compare',
    ready: page =>
      page.getByRole('button', { name: 'Entrar' }).and(page.locator(':enabled')).waitFor(),
  },
  'magic-link-sending': {
    path: '/login/magic-link?token=visual-compare',
    api: { '/api/auth/magic-link/verify': never },
    act: clickSignIn,
    ready: page =>
      page.getByRole('button', { name: 'Entrar' }).and(page.locator(':disabled')).waitFor(),
  },
  'magic-link-invalid': {
    path: '/login/magic-link?token=visual-compare',
    api: {
      '/api/auth/magic-link/verify': json(401, {
        error: { message: 'Unauthorized', code: 'magic-link-invalid', status: 401 },
      }),
    },
    act: clickSignIn,
    ready: page => page.getByText('Link inválido ou expirado').waitFor(),
    blur: true,
  },
  'magic-link-error': {
    path: '/login/magic-link?token=visual-compare',
    api: { '/api/auth/magic-link/verify': json(500, { error: { message: 'error', status: 500 } }) },
    act: clickSignIn,
    ready: page => page.getByText('Ocorreu um erro.').waitFor(),
    blur: true,
  },
};

function compare(actualPath, expectedPath, diffPath) {
  const actual = PNG.sync.read(readFileSync(actualPath));
  const expected = PNG.sync.read(readFileSync(expectedPath));

  if (actual.width !== expected.width || actual.height !== expected.height) {
    throw new Error(
      `${actualPath}: ${actual.width}x${actual.height} ≠ ${expected.width}x${expected.height}`,
    );
  }

  const { width, height } = expected;
  const diff = new PNG({ width, height });
  const different = pixelmatch(actual.data, expected.data, diff.data, width, height, {
    threshold: 0.1,
  });

  writeFileSync(diffPath, PNG.sync.write(diff));

  return 100 * (1 - different / (width * height));
}

async function capture(browser, name, screen, viewport, theme) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    colorScheme: theme,
    locale: 'pt-BR',
    reducedMotion: 'reduce',
  });

  // O app lê o tema e o idioma do localStorage, como depois de escolher nas configurações.
  await context.addInitScript(
    ([themeValue]) => {
      localStorage.setItem('umami.theme', JSON.stringify(themeValue));
      localStorage.setItem('umami.locale', JSON.stringify('pt-BR'));
      localStorage.removeItem('umami.auth');
    },
    [theme],
  );

  const page = await context.newPage();

  await page.route(
    '**/api/auth/verify',
    json(401, { error: { message: 'Unauthorized', status: 401 } }),
  );
  for (const [path, handler] of Object.entries(screen.api ?? {})) {
    await page.route(`**${path}`, handler);
  }

  await page.goto(`${baseUrl}${screen.path}`, { waitUntil: 'networkidle' });
  // O indicador do `next dev` não existe em produção nem no layout.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' });
  await page.evaluate(() => document.fonts.ready);
  await screen.act?.(page);
  await screen.ready(page);

  if (screen.blur) {
    await page.evaluate(() => document.activeElement?.blur());
  }

  await page.mouse.move(0, 0);
  // Deixa transições e o carregamento da fonte assentarem.
  await page.waitForTimeout(400);

  const file = join(outDir, `${name}-${viewport.width}-${theme}.png`);
  await page.screenshot({ path: file, animations: 'disabled', caret: 'hide' });
  await context.close();

  return file;
}

async function main() {
  mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch();
  const rows = [];

  try {
    for (const [name, screen] of Object.entries(SCREENS)) {
      if (only && !only.includes(name)) continue;

      for (const viewport of VIEWPORTS) {
        for (const theme of THEMES) {
          const key = `${name}-${viewport.width}-${theme}`;
          const actual = await capture(browser, name, screen, viewport, theme);
          const score = compare(
            actual,
            join(designDir, `${key}.png`),
            join(outDir, `${key}-diff.png`),
          );

          rows.push({ key, score });
          console.log(`${score >= THRESHOLD ? 'ok  ' : 'FAIL'} ${key} ${score.toFixed(2)}%`);
        }
      }
    }
  } finally {
    await browser.close();
  }

  const min = Math.min(...rows.map(row => row.score));
  const failed = rows.filter(row => row.score < THRESHOLD);

  console.log(
    `\n${rows.length} pares, mínimo ${min.toFixed(2)}%, ${failed.length} abaixo de ${THRESHOLD}%`,
  );
  writeFileSync(join(outDir, 'results.json'), JSON.stringify(rows, null, 2));

  process.exit(failed.length ? 1 : 0);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});

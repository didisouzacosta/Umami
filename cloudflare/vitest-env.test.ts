import { describe, expect, it } from 'vitest';
import { restoreEnv, snapshotEnv } from './vitest-env.mjs';

describe('snapshotEnv e restoreEnv', () => {
  it('desfaz valores trocados, chaves novas e chaves apagadas', () => {
    const env: Record<string, string | undefined> = { A: '1', B: '2' };
    const snapshot = snapshotEnv(env);

    env.A = 'trocado';
    delete env.B;
    env.CLOUD_MODE = '1';
    restoreEnv(env, snapshot);

    expect(env).toEqual({ A: '1', B: '2' });
  });

  it('a foto não muda quando o ambiente muda depois', () => {
    const env: Record<string, string | undefined> = { A: '1' };
    const snapshot = snapshotEnv(env);
    env.A = '2';
    expect(snapshot).toEqual({ A: '1' });
  });

  it('mantém o mesmo objeto, sem trocar a referência do ambiente', () => {
    const env: Record<string, string | undefined> = { A: '1' };
    const snapshot = snapshotEnv(env);
    env.B = 'x';
    restoreEnv(env, snapshot);
    expect(env).toBe(env);
    expect(Object.keys(env)).toEqual(['A']);
  });
});

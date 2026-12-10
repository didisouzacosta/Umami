import { describe, expect, it } from 'vitest';
import nextConfig from '../next.config';

// O AGENTS.md é curado à mão; com o padrão do Next 16, o `next dev` acrescenta um bloco
// gerenciado a ele toda vez que detecta um agente (UMI-29).
describe('next.config', () => {
  it('não deixa o next dev gerar regras de agente no AGENTS.md', () => {
    expect(nextConfig.agentRules).toBe(false);
  });
});

# Rotina de desenvolvimento

Toda mudança neste repositório, por menor que seja, passa pelo mesmo ciclo. Ele vale para pessoas e para agentes de IA. Nenhuma etapa é pulada; quando uma etapa reprova, a tarefa volta para a etapa indicada e o ciclo segue dali.

Gerenciador de tarefas: **Kaneo**, workspace *Personal*.

- Projeto **Umami · Redesign do painel** (sigla `UMR`): as tarefas do redesign.
- Projeto **Umami · Analytics** (sigla `UMI`): infraestrutura, Cloudflare, segurança e integração com os outros projetos.

## Colunas do Kaneo e o que significam

| Coluna | Slug | Entra quando |
|---|---|---|
| Backlog | `backlog` | a tarefa existe, mas ainda falta análise |
| To Do | `to-do` | a análise está escrita na tarefa e ela está pronta para começar |
| In Progress | `in-progress` | alguém está no layout ou na implementação |
| In Review | `in-review` | a implementação acabou e está no code review e na análise de segurança |
| Testing | `testing` | as revisões passaram; falta o teste manual nas telas e a aprovação do dono |
| Blocked | `blocked` | depende de algo fora da tarefa; o motivo fica num comentário |
| Done | `done` | aprovada, com commit na `main` |

## O ciclo

```
1 Análise → 2 Tarefa → 3 Layout (se houver UI) → 4 Testes (vermelho) → 5 Implementação (verde)
   → 6 Code review → 7 Análise de segurança → 8 Aprovação → 9 Fechamento
        ↑                    │ reprovou               │ reprovou
        └────────────────────┴────────────────────────┘
```

### 1. Análise

Antes de qualquer código:

- Leia o `AGENTS.md`, o `.claude/project-context.md` e o doc da seção afetada em `.claude/docs/`.
- Entenda o que existe hoje: rota, componentes, queries, permissões, textos (i18n) e testes.
- Escreva o que muda, o que não pode mudar e como provar que nada quebrou.
- No redesign, a regra é fixa: **a função da tela não muda**. Os critérios de aceite são o comportamento atual dela.

### 2. Tarefa

- Crie (ou atualize) a tarefa no Kaneo com: contexto, como chegar na tela, o que ela faz, critérios de aceite, como testar, arquivos envolvidos e dependências.
- Uma tarefa = uma entrega que dá para revisar sozinha (uma tela, um componente, um fluxo).
- Dependências entre tarefas viram relação `blocks` no Kaneo.
- Move para `to-do`.

### 3. Layout (só quando a tarefa tem interface)

- Desenhe no Figma, usando apenas componentes e tokens do design system (`.claude/redesign/design-system.md`).
- Cubra os estados: carregando, vazio, erro, com dados, e os modais e menus que a tela abre.
- Cubra os tamanhos 375, 768 e 1440 px e os temas claro e escuro.
- **O dono aprova o layout antes da implementação.** Sem aprovação, a tarefa não avança. Registre o link do quadro aprovado na tarefa.

### 4. Testes primeiro (TDD, vermelho)

- Escreva os testes que descrevem o comportamento esperado **antes** de mudar o código, e veja-os falhar pelo motivo certo.
- Lógica e componentes: Vitest (`pnpm test`), arquivos `*.test.ts(x)` ao lado do código.
- Fluxos de tela: Playwright (`pnpm test:e2e`), em `tests/`.
- No redesign, escreva primeiro o teste que **trava o comportamento atual** (o que a tela mostra e faz). Ele precisa passar antes e depois da troca visual. Depois vêm os testes dos componentes novos.

### 5. Implementação (verde)

- Implemente o mínimo para os testes passarem; depois refatore com os testes verdes.
- Siga as convenções do `AGENTS.md`: tokens em vez de valores soltos, textos em i18n e nenhuma mudança de API, rota ou query no redesign.
- No redesign, **o componente antigo sai no mesmo ciclo**. Quando a tela nova entra, o código visual velho que só ela usava é apagado. Não deixe duas versões vivas.
- Rode `pnpm test`, `pnpm lint` e `pnpm build` (o build da Cloudflare) antes de pedir revisão.
- Move para `in-review`.

### 6. Code review

- Rode `/code-review` sobre o diff da tarefa.
- Confira também: a tela bate com o layout aprovado (capturas em 375 e 1440, claro e escuro), não sobrou código morto, os textos novos estão nos arquivos de idioma, e há testes cobrindo o que mudou.
- Achado relevante → volta para a etapa 5 (ou 3, se o problema for de layout).

### 7. Análise de segurança

- Rode `/security-review` sobre o diff.
- Pontos fixos: nenhum segredo no código, nenhum dado pessoal em log, permissões de cada rota e ação preservadas, nenhuma rota pública nova e nada que mude o que o Cloudflare Access protege (ver `CLOUDFLARE.md`).
- Achado relevante → volta para a etapa 5.

### 8. Aprovação

- Move para `testing`. O dono confere nas telas (local ou staging) e aprova.
- Reprovou → comentário na tarefa com o motivo, e ela volta para a etapa indicada (3 ou 5).

### 9. Fechamento

- Commit na `main`, com mensagem que explica o porquê. Uma tarefa por commit sempre que possível, com antes e depois na tarefa.
- Na tarefa: comentário com o que foi feito, o commit, as capturas e qualquer pendência ou dependência descoberta (que vira tarefa nova, se for o caso).
- Move para `done`.
- Se a mudança alterou uma regra, uma tela ou o fluxo, atualize o doc correspondente em `.claude/` no mesmo commit.

## Definição de pronto

- [ ] Testes escritos antes e passando: `pnpm test`, e `pnpm test:e2e` quando a tarefa tem fluxo de tela.
- [ ] `pnpm lint` e `pnpm build` passam.
- [ ] Tela igual ao layout aprovado em 375, 768 e 1440 px, claro e escuro.
- [ ] Critérios de aceite da tarefa conferidos (no redesign, a função original da tela).
- [ ] `/code-review` e `/security-review` sem achados abertos.
- [ ] Código visual antigo removido; nenhum valor solto fora dos tokens.
- [ ] Docs em `.claude/` atualizados, se algo mudou.
- [ ] Tarefa comentada e movida para `done`.

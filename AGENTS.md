# AGENTS.md — Umami (fork Cloudflare)

Fork do **Umami** (analytics sem cookie, Next.js 16 + React 19 + `@umami/react-zen` + Prisma/Postgres) que roda inteiro na **Cloudflare**: um Worker (OpenNext) em `analytics.adrianosouzacosta.com.br`, atrás do Cloudflare Access, com Postgres pelo Hyperdrive. Uso interno do Adriano. Licença MIT (mantenha o `LICENSE`).

## Leia antes de mexer

1. [`.claude/project-briefing.md`](.claude/project-briefing.md): o que é, objetivos, fora de escopo, licença e relação com o upstream.
2. [`.claude/project-context.md`](.claude/project-context.md): stack, arquitetura, Cloudflare, auth, permissões, variáveis, testes e comandos.
3. [`.claude/development-workflow.md`](.claude/development-workflow.md): **a rotina obrigatória de toda tarefa** (análise → tarefa → layout → TDD → implementação → code review → segurança → aprovação → fechamento).
4. [`.claude/docs/`](.claude/docs/): regras de negócio por área (auth, navegação, sites, painel do site, relatórios, links/pixels/boards, configurações/times/admin, compartilhamento, coleta).
5. Redesign: [`.claude/redesign/plan.md`](.claude/redesign/plan.md) e [`.claude/redesign/screen-map.md`](.claude/redesign/screen-map.md), com a referência visual do Himetrica em [`.claude/redesign/himetrica-reference.md`](.claude/redesign/himetrica-reference.md) (forma) e os tokens vindos do Sentinel em [`.claude/redesign/sentinel-reference.md`](.claude/redesign/sentinel-reference.md) (cores).
6. Infra da Cloudflare: [`CLOUDFLARE.md`](CLOUDFLARE.md) e [`README.md`](README.md).
7. Tarefas: Kaneo, workspace *Personal*: **Umami · Redesign do painel** (`UMR`) e **Umami · Analytics** (`UMI`).

## Princípios

- **Não mudar funcionalidade sem pedido explícito.** No redesign, a função de cada tela é o critério de aceite: rotas, APIs, queries, permissões e estado na URL ficam iguais.
- **TDD sempre, só com testes unitários:** o teste vem antes do código e precisa falhar antes de passar. O app não tem testes de interface: a tela é conferida no fim da implementação por comparação visual com o layout aprovado (95% ou mais), localmente e nunca no CI.
- **Worktree terminada é apagada na hora:** `git worktree remove`, `git worktree prune` e a branch local integrada também. Nada fica ocupando disco. Detalhes em `.claude/development-workflow.md`.
- **Uma branch por tarefa, PR mergeado na `develop`; `main` é produção.**
  - Toda tarefa nasce numa branch própria e termina num PR para a `develop`, mergeado.
  - A `develop` não tem CI: o `pnpm verify` (lint do fork, testes, build e Gitleaks, os mesmos passos do CI) roda localmente antes do PR.
  - O push na `main` publica sozinho (GitHub Actions).
  - A `develop` só é promovida quando está 100% funcional no local e o dono pede.
- **Tarefas pequenas, com grooming:** toda demanda vira tarefa no Kaneo e passa pela skill `grooming` (conceito revisado, decisões com o dono, subtarefas pequenas, layout à parte quando houver tela) antes de qualquer execução. Depois segue o ciclo de `.claude/development-workflow.md`.
- **No redesign, todo o layout antes do código:** componentes, shell e todas as telas são desenhados e aprovados no FigCraft (tarefas `L*`) antes de qualquer implementação (tarefas `E*`).
- **No redesign, a diagramação vem antes do estilo:** relevância, posicionamento, espaçamento e alinhamento em grid são o primor; cor e enfeite vêm depois. Regras em [`.claude/redesign/design-system.md`](.claude/redesign/design-system.md#princípio-número-1-diagramação).
- **Design system e layout só no FigCraft.** Tokens, componentes e todo quadro de tela são criados no FigCraft (app de design local, arquivos `.figcraft`), pelo MCP `figcraft-app`. Nada é desenhado no Figma nem por outro caminho; sem o FigCraft na sessão, pare e avise o dono.
- **Tokens, não valores soltos.** Cores, espaçamentos, raios e tipografia vêm do design system (`--zen-*` e os tokens do redesign). Nada de hex ou medida solta nas telas.
- **Todo texto visível passa pelo i18n** (`useMessages`, `components/messages.ts`; 54 idiomas em `public/intl/messages`).
- **Segurança acima de conveniência:** nenhum segredo no repositório, nenhum dado pessoal em log, nada que abra caminho no Access. A coleta (`script.js`, `/api/send`, `/api/batch`) nunca pode quebrar.
- **Conflito mínimo com o upstream:** mudanças concentradas e isoladas (tema num arquivo, componentes próprios em pasta própria).

## Pegadinhas deste fork

- Ícone lucide novo → `node cloudflare/stubs/generate-lucide-react.mjs`, senão a tela quebra no Worker.
- O bundle do Worker beira o limite: não adicione dependências pesadas.
- Os testes de interface do upstream (`*.test.tsx`) não são reescritos: quando uma mudança nossa quebrar um deles, ele é apagado. Não crie novos.
- `pnpm deploy` é um comando do pnpm; o deploy do projeto é `pnpm run deploy` (e vai para **produção**).

## Comandos

```bash
pnpm install
pnpm dev             # precisa de .env com DATABASE_URL (Postgres local)
pnpm test            # vitest
pnpm verify          # antes de todo PR: lint do fork, pacotes, testes, build e Gitleaks (como o CI)
pnpm lint            # biome
pnpm check:messages  # i18n
pnpm build           # build da Cloudflare
pnpm run deploy      # produção: migrações + deploy do Worker (normalmente quem publica é o GitHub Actions, no push da main)
```

## Definição de pronto

Está em [`.claude/development-workflow.md`](.claude/development-workflow.md#definição-de-pronto). Resumo: testes primeiro e passando, `pnpm verify` ok, tela com 95% ou mais de similaridade com o layout aprovado (375, 768 e 1440 px, claro e escuro), `/code-review` e `/security-review` sem achados, docs de `.claude/` atualizados e tarefa do Kaneo comentada e em `done`.

# Rotina de desenvolvimento

Toda mudança neste repositório, por menor que seja, passa pelo mesmo ciclo. Ele vale para pessoas e para agentes de IA. Nenhuma etapa é pulada; quando uma etapa reprova, a tarefa volta para a etapa indicada e o ciclo segue dali.

Gerenciador de tarefas: **Kaneo**, workspace *Personal*.

- Projeto **Umami · Redesign do painel** (sigla `UMR`): as tarefas do redesign.
- Projeto **Umami · Analytics** (sigla `UMI`): infraestrutura, Cloudflare, segurança e integração com os outros projetos.

## Branches e publicação

| Branch | Para quê | O que o GitHub Actions faz (`.github/workflows/cloudflare.yml`) |
|---|---|---|
| branch da tarefa | Cada tarefa (ou subtarefa) nasce numa branch própria, criada a partir da `develop` (ex.: `umi-4-2-magic-link-core`). | Nada |
| `develop` | **Integração.** Só recebe PRs das branches de tarefa, mergeados. Nada de commit direto. | Nada: a verificação é local, com o `pnpm verify` (os mesmos passos do CI e o Gitleaks), antes do PR |
| `main` | Produção. Só recebe a `develop` promovida. | PRs para a `main`: **Testes e build** (`pnpm verify`), **Ensaio de deploy** (versão do Worker sem tráfego e migrações pendentes no resumo) e **Scan for secrets** (`gitleaks.yml`), todas obrigatórias. Push: testes e, se passar, migrations + deploy em `analytics.adrianosouzacosta.com.br` |

- **Promover `develop` → `main` só quando a `develop` estiver 100% funcional no local** (`pnpm verify` e conferência nas telas) e o dono pedir. A promoção é um PR da `develop` para a `main` (`gh pr create --repo didisouzacosta/Umami --base main --head develop`), mergeado só com as três checagens verdes, e o push da `main` publica sozinho.
- **A `main` é protegida no GitHub** (desde 2026-12-10, UMI-18.3): checagens obrigatórias **Testes e build**, **Ensaio de deploy** e **Scan for secrets**, valendo também para administradores; sem revisor obrigatório e sem exigir branch atualizada (toda promoção cria um merge que a `develop` não tem). Merge com checagem pendente ou vermelha é recusado, e push direto também, salvo de um commit que já passou nas três. Force-push e exclusão da `main` estão bloqueados.
- Nunca commit direto na `main`: até documentação entra pela `develop` e pela promoção.
- **Migração compatível com o código no ar.** O deploy da `main` aplica as migrações e só depois publica o Worker novo; se a publicação falhar, o código antigo continua no ar com o banco já migrado. Por isso toda migração precisa funcionar com o código que está em produção: acrescentar coluna, tabela ou índice pode; remover, renomear ou mudar o sentido de um dado, não (faça em duas promoções: primeiro o código para de usar, depois a migração remove).
  - O resumo do job **Ensaio de deploy**, no PR de promoção, lista as migrações pendentes. Quem promove confere cada uma contra o código no ar antes do merge.
  - Migração incompatível (como a `28_add_magic_link`, que trocou as senhas e deixou o painel cerca de 15 minutos sem login em 2026-12-10) só é promovida numa janela combinada com o dono.
  - O papel das migrações no PlanetScale precisa ser membro do papel `postgres`, dono das tabelas de `public` (ver `.claude/docs/auth.md`).
- **Worktree terminada é apagada na hora.** Vale para qualquer worktree: de sessão, de subagente (`isolation: worktree`) ou criada à mão. Assim que o trabalho dela é integrado na `develop` (ou descartado):
  1. `git worktree remove <caminho>`;
  2. `git worktree prune`;
  3. apagar a branch local se ela já foi integrada (`git branch -d <branch>`);
  4. conferir que a pasta saiu de `.claude/worktrees`.

  Sessão com worktree é arquivada ao terminar, porque arquivar também limpa a worktree dela. Nenhuma worktree fica ocupando disco. Quando não há motivo para isolar, crie a branch da tarefa na própria pasta, sem worktree.
- Segredos do deploy ficam só no GitHub (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `DIRECT_DATABASE_URL`); sem eles o deploy é pulado.

## Colunas do Kaneo e o que significam

| Coluna | Slug | Entra quando |
|---|---|---|
| Backlog | `backlog` | a tarefa existe, mas ainda falta análise |
| To Do | `to-do` | a análise está escrita na tarefa e ela está pronta para começar |
| In Progress | `in-progress` | alguém está no layout ou na implementação |
| In Review | `in-review` | a implementação acabou e está no code review e na análise de segurança |
| Testing | `testing` | as revisões passaram; falta o teste manual nas telas e a aprovação do dono |
| Blocked | `blocked` | depende de algo fora da tarefa; o motivo fica num comentário |
| Done | `done` | aprovada, com o PR mergeado na `develop` (e publicada quando a `develop` for promovida) |

## O ciclo

```
1 Análise → 2 Tarefa → 2b Grooming (skill grooming, com o dono) → 3 Layout (se houver UI)
   → 4 Testes (vermelho) → 5 Implementação (verde) → 6 Code review → 7 Análise de segurança
   → 8 Aprovação → 9 Fechamento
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
- Uma tarefa = uma entrega pequena que dá para revisar sozinha (uma tela, um componente, um fluxo).
- **Tarefa grande vira subtarefas** (relação `subtask` no Kaneo): cada subtarefa tem o próprio critério de aceite, passa pelo ciclo inteiro e fecha com o próprio commit. Layout, quando houver, é uma subtarefa à parte, antes da execução.
- Dependências entre tarefas viram relação `blocks` no Kaneo.
- Move para `to-do`.

### 2b. Grooming (obrigatório)

- **Nenhuma tarefa é executada sem grooming.** Rode a skill `grooming` (`.claude/skills/grooming/SKILL.md`).
- Ela revisa o conceito da tarefa (problema real, alternativa mais simples, princípios, segurança, impacto) e leva as decisões ao dono com o `/grill-me` (skill `grilling`): rodadas de perguntas, cada uma com uma recomendação.
- Depois grava no Kaneo: seção "Grooming", critérios de aceite verificáveis, plano de testes e subtarefas pequenas (layout à parte quando houver tela).
- A execução só começa depois que o dono confirma o resultado do grooming.

### 3. Layout (só quando a tarefa tem interface)

- O layout é feito **na execução**, como uma subtarefa própria, e não no grooming.
- **No redesign, todo o layout vem antes de todo o código** (decisão de 2026-12-11): as tarefas `L*` desenham componentes, shell e todas as telas no FigCraft; as tarefas `E*` só implementam depois, contra os quadros aprovados. Ver `.claude/redesign/plan.md`, regra 2.
- **Todo layout é criado pelo MCP do FigCraft instalado localmente** (servidor `figcraft-app`), usando apenas componentes e tokens do design system (`.claude/redesign/design-system.md`). **O próprio design system (variáveis, estilos e componentes) também é feito no FigCraft.** Nada é desenhado no Figma. Se o FigCraft não estiver disponível na sessão, pare e avise o dono: nem o layout nem o design system são feitos por outro caminho.
- Para o MCP funcionar, o app precisa estar aberto com `figcraft --control 7979` e o servidor `figcraft-app` (`figcraft-cli mcp --attach 7979`) configurado para este projeto no Claude Code.
- Cubra os estados: carregando, vazio, erro, com dados, e os modais e menus que a tela abre.
- Cubra os tamanhos 375, 768 e 1440 px e os temas claro e escuro.
- **O dono aprova o layout antes da implementação.** Sem aprovação, a tarefa não avança. Registre na tarefa o arquivo e o nome do quadro aprovado.
- O layout aprovado é a referência da comparação visual da etapa 5: a implementação precisa ser **igual ou superior a 95%** a ele.

### 4. Testes primeiro (TDD, vermelho)

- Escreva os testes que descrevem o comportamento esperado **antes** de mudar o código, e veja-os falhar pelo motivo certo.
- **Só testes unitários** (Vitest, `pnpm test`, arquivos `*.test.ts` ao lado do código): regras, hooks, funções, rotas da API, queries.
- **O app não tem testes de interface.** Não se escreve teste que renderiza tela ou componente, nem e2e de fluxo de tela. A tela é conferida pela comparação visual no fim da implementação (etapa 5).
- No redesign, a função da tela fica travada por testes unitários da lógica dela (dados, permissões, estado na URL), escritos antes da troca visual.

### 5. Implementação (verde)

- Implemente o mínimo para os testes passarem; depois refatore com os testes verdes.
- Siga as convenções do `AGENTS.md`: tokens em vez de valores soltos, textos em i18n e nenhuma mudança de API, rota ou query no redesign.
- No redesign, **o componente antigo sai no mesmo ciclo**. Quando a tela nova entra, o código visual velho que só ela usava é apagado. Não deixe duas versões vivas.
- **Comparação visual (só quando a tarefa tem tela), no fim da implementação:** capture a tela implementada e o quadro aprovado no mesmo tamanho (375, 768 e 1440 px, claro e escuro) e compare pixel a pixel. **Cada par precisa de similaridade igual ou superior a 95%.** Abaixo disso, a implementação continua. A comparação é local e nunca roda no CI. As porcentagens vão para o comentário da tarefa.
- Rode o **`pnpm verify`** antes de pedir revisão. Ele reproduz o job "Testes e build" do CI e para no primeiro erro: `pnpm install --frozen-lockfile` (pega o `package.json` alterado sem o lockfile), lint do código do fork (as pastas do CI; o lint do repositório inteiro tem erros herdados do upstream), `pnpm build:packages`, `pnpm test`, `pnpm build` (o build da Cloudflare) e, por fim, o Gitleaks.
  - **Gitleaks:** escaneia os commits `origin/develop..HEAD`, as mudanças staged e não staged e os arquivos novos não rastreados, com `--redact`. Sem o binário no PATH, só avisa (instale com `brew install gitleaks`). Outra base: `VERIFY_BASE=origin/main pnpm verify`.
  - Arquivos tocados fora das pastas do lint do CI: rode também `pnpm exec biome lint <arquivos>`.
- Move para `in-review`.

### 6. Code review

- Rode `/code-review` sobre o diff da tarefa.
- Confira também: a comparação visual deu 95% ou mais em todos os tamanhos e temas, não sobrou código morto, os textos novos estão nos arquivos de idioma, e há testes cobrindo o que mudou.
- Achado relevante → volta para a etapa 5 (ou 3, se o problema for de layout).

### 7. Análise de segurança

- Rode `/security-review` sobre o diff.
- Pontos fixos: nenhum segredo no código, nenhum dado pessoal em log, permissões de cada rota e ação preservadas, nenhuma rota pública nova e nada que mude o que o Cloudflare Access protege (ver `CLOUDFLARE.md`).
- Achado relevante → volta para a etapa 5.

### 8. Aprovação

- Move para `testing`. O dono confere nas telas (local ou staging) e aprova.
- Reprovou → comentário na tarefa com o motivo, e ela volta para a etapa indicada (3 ou 5).

### 9. Fechamento

- Commit na branch da tarefa, com mensagem que explica o porquê e cita a tarefa (ex.: `UMI-7`).
- **PR para a `develop`:** push da branch e `gh pr create --repo didisouzacosta/Umami --base develop`. Sem `--repo`, o `gh` aponta para o upstream.
- **Merge do PR:** a `develop` não tem CI, então o `pnpm verify` roda localmente antes. Depois do merge, a branch é apagada (remota e local) e a `develop` local é atualizada.
- Se a branch foi criada numa worktree, a worktree é apagada na hora (ver "Branches e publicação").
- Na tarefa: comentário com o que foi feito, o commit, as capturas e qualquer pendência ou dependência descoberta (que vira tarefa nova, se for o caso).
- Move para `done`.
- Se a mudança alterou uma regra, uma tela ou o fluxo, atualize o doc correspondente em `.claude/` no mesmo commit.
- **Sessão limpa a cada subtarefa:** o estado fica todo no commit e no comentário do Kaneo. O agente abre a próxima subtarefa numa **sessão nova, com contexto limpo**, ligada à conversa atual, e passa como instrução a tarefa do Kaneo e este ciclo. O agente não consegue rodar o `/compact` sozinho.
- **Até 3 sessões ao mesmo tempo** (decisão de 2026-12-14). A conversa principal coordena: escolhe as tarefas sem dependência entre si, abre uma sessão para cada uma e confere o resultado.
  - O grooming de uma tarefa é uma sessão própria, só de leitura. As subtarefas aprovadas viram as sessões seguintes.
  - Cada sessão que escreve código tem a sua worktree e a sua branch, com porta própria para o `next dev` (3078, 3079 ou 3080).
  - Duas sessões nunca mudam o mesmo componente. Arquivos em que todas acrescentam (galeria, `visual-compare.mjs`, `messages.ts`, traduções) podem conflitar: quem mergeia depois traz a `develop` para a sua branch, resolve e repete o `pnpm verify`.
  - As sessões laterais não gravam em `.claude/`: deixam o texto no relatório final, e a conversa principal grava.
  - **No fim de cada tarefa, o contexto é limpo:** PR mergeado, Kaneo fechado, worktree e branch apagadas e a sessão limpa. O que precisa durar fica no commit, no Kaneo e nos docs.

## Definição de pronto

- [ ] Testes unitários escritos antes e passando (`pnpm test`). Nenhum teste de interface novo.
- [ ] `pnpm verify` passa localmente (lint do fork, pacotes, testes, build e Gitleaks).
- [ ] PR da branch da tarefa mergeado na `develop`, e a branch apagada.
- [ ] Tela com 95% ou mais de similaridade com o layout aprovado em 375, 768 e 1440 px, claro e escuro (comparação local, fora do CI).
- [ ] Critérios de aceite da tarefa conferidos (no redesign, a função original da tela).
- [ ] `/code-review` e `/security-review` sem achados abertos.
- [ ] Código visual antigo removido; nenhum valor solto fora dos tokens.
- [ ] Docs em `.claude/` atualizados, se algo mudou.
- [ ] Tarefa comentada e movida para `done`.

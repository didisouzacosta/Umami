---
name: grooming
description: Refina uma tarefa do Umami antes de executá-la. Revisa o conceito, levanta riscos e decisões com o dono em rodadas de perguntas, quebra em subtarefas pequenas e grava tudo no Kaneo. Use antes de executar qualquer tarefa do projeto (UMI ou UMR), ou quando o dono pedir grooming ou refinamento.
---

# Grooming de tarefa

Nenhuma tarefa é executada sem grooming. O objetivo é chegar a um entendimento comum com o dono **antes** de qualquer código: o conceito faz sentido, o escopo é pequeno, as decisões estão tomadas e os critérios de aceite podem ser verificados.

## 1. Juntar os fatos (trabalho seu, nunca do dono)

- Leia a tarefa no Kaneo (descrição, comentários, relações) e os docs da área em `.claude/docs/`.
- Leia o código envolvido: rotas, componentes, queries, permissões, testes e textos de i18n.
- Para pesquisa ampla, use um subagente. Não pergunte ao dono nada que dá para descobrir sozinho.

## 2. Revisar o conceito

Responda por escrito, em poucas linhas:

- **Problema real:** o que o dono quer resolver, e se a proposta resolve.
- **Alternativa mais simples:** existe um jeito menor ou mais barato? Algo que já existe (no Umami, no upstream, na Cloudflare, nos outros projetos)?
- **Princípios do `AGENTS.md`:** conflito com o upstream, coleta intacta, Cloudflare Access, i18n, tokens do design system, tamanho do bundle.
- **Segurança:** modelo de ameaça da mudança (quem ataca, o quê, como); dados pessoais; o que passa a ser público.
- **Impacto:** outras tarefas (UMI e UMR), docs e testes que mudam junto.

## 3. Decisões com o dono: /grill-me

As decisões são tomadas com a skill **`grilling`** (a mesma do `/grill-me`): chame `Skill` com `grilling` e siga as regras dela. Elas são:

- **Árvore de decisões em rodadas.** Cada rodada pergunta toda a fronteira, numerada, com uma recomendação em cada pergunta, escrita de modo que "sim" aceite a recomendação.
- **Fatos são trabalho seu.** Pesquise em subagentes e nunca pergunte ao dono o que dá para descobrir no código.
- **Fim.** A sessão só termina quando a fronteira esvazia e o dono confirma que o entendimento é comum.

Leve para a primeira rodada o que saiu da revisão do conceito (etapa 2): os riscos e as alternativas viram perguntas.

## 4. Gravar no Kaneo

Com as decisões tomadas:

- Reescreva a tarefa com uma seção **Grooming (data)**: conceito revisado, decisões, riscos, fora de escopo.
- Escreva **critérios de aceite verificáveis** e o **plano de testes** (unitário; comparação visual de 95% ou mais quando houver tela; manual). O app não tem testes de interface.
- **Quebre em subtarefas pequenas** (relação `subtask`): cada uma pode ser revisada sozinha e fecha com um commit. Quando houver tela, o **layout é uma subtarefa à parte**, feita na execução pelo MCP do FigCraft local (`figcraft-app`), antes da implementação da tela. O design system também é feito no FigCraft; nada vai para o Figma. Dependências entre elas viram `blocks`.
- Atualize as tarefas afetadas, com um comentário ou uma relação `related`.
- Mova para `to-do`.

## 5. Confirmar

Mostre ao dono o resumo (conceito, decisões, subtarefas na ordem) e **só execute depois da confirmação dele**. A execução segue `.claude/development-workflow.md`.

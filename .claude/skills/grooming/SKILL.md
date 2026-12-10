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

## 3. Decisões em rodadas

Monte uma árvore de decisões: cada decisão abre as que dependem dela. A cada rodada, pergunte só a **fronteira**, as decisões cujos pré-requisitos já estão resolvidos. Pergunte todas elas de uma vez, numeradas, cada uma com a sua recomendação, escritas de modo que "sim" aceite a recomendação:

```
❓ **Q1** - **<título>**: <pergunta, com as opções>

➡️ <recomendação>
```

Espere as respostas. Elas mudam a árvore: recalcule a fronteira e faça a próxima rodada. Uma pergunta que depende de outra ainda aberta fica para a rodada seguinte. O grooming acaba quando a fronteira esvazia e nada fica assumido em silêncio.

## 4. Gravar no Kaneo

Com as decisões tomadas:

- Reescreva a tarefa com uma seção **Grooming (data)**: conceito revisado, decisões, riscos, fora de escopo.
- Escreva **critérios de aceite verificáveis** e o **plano de testes** (unitário, e2e, manual).
- **Quebre em subtarefas pequenas** (relação `subtask`): cada uma pode ser revisada sozinha e fecha com um commit. Quando houver tela, o **layout é uma subtarefa à parte**, antes da execução. Dependências entre elas viram `blocks`.
- Atualize as tarefas afetadas, com um comentário ou uma relação `related`.
- Mova para `to-do`.

## 5. Confirmar

Mostre ao dono o resumo (conceito, decisões, subtarefas na ordem) e **só execute depois da confirmação dele**. A execução segue `.claude/development-workflow.md`.

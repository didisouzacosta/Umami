# Briefing do projeto

## O que é

O **Umami** é um analytics web de código aberto, sem cookies e focado em privacidade. Este repositório é o fork do Adriano (`github.com/didisouzacosta/Umami`, fork de `umami-software/umami`, licença MIT). Ele roda **inteiro na Cloudflare**: um Worker (OpenNext) em `https://analytics.adrianosouzacosta.com.br`, atrás do Cloudflare Access, com Postgres (PlanetScale) pelo Hyperdrive. Não usa ClickHouse, Kafka nem Redis.

## Para quem

Uso **interno e pessoal**: o Adriano mede os próprios projetos web e mobile (Mensagem de Natal, TenhoHorario, Revelação Cantada, apps). Não é vendido nem oferecido a terceiros. Só o Adriano entra no painel.

## Objetivos atuais

1. **Manter a coleta estável e segura**: o `script.js` e o `/api/send` sempre no ar, o painel sempre trancado. Ver `CLOUDFLARE.md` e o projeto `UMI` no Kaneo.
2. **Redesign do painel**: repaginar todas as telas com a forma do Himetrica e as cores da E0.2 (accent violeta, tokens vindos do Sentinel), **sem mudar nenhuma funcionalidade**. Plano em `.claude/redesign/plan.md`, tarefas no projeto `UMR` do Kaneo.
3. **Continuar recebendo as versões novas do Umami** (rebase ou merge do `upstream/master`) com o mínimo de conflito.

## Fora de escopo (até pedido explícito)

- Funcionalidades novas, mudanças de API, de rota, de banco ou de regra de negócio.
- Recursos que dependem do Umami Cloud (cobrança, planos, integrações pagas).
- ClickHouse, Kafka ou Redis.
- Abrir o painel para outros usuários ou para a internet sem o Access.

## Licença e marca

- MIT: modificar, redesenhar e usar internamente é permitido. **Mantenha o `LICENSE` com o aviso de copyright da Umami Software, Inc.**
- A licença não cobre a marca (nome e logo "Umami"). Para uso interno não há problema. Se um dia o fork for distribuído, troque o nome e o logo para não parecer produto oficial.

## Relação com o upstream

- `upstream` = `umami-software/umami`. A `main` deste fork = `upstream/master` + os commits da Cloudflare + o redesign.
- O upstream tem uma branch `redesign` ativa (114 commits à frente do `master` em 09/12/2026). Quando ela entrar no `master`, haverá conflitos nas telas. Por isso o nosso redesign fica concentrado em tokens, em componentes de layout próprios e em telas trocadas inteiras. Ver os riscos em `.claude/redesign/plan.md`.

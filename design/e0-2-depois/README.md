# E0.2 · Depois dos tokens (conferência)

Capturas da UMR-78 (E0.2.5): as mesmas oito telas do "antes" (`design/e0-1-antes/`), agora com os tokens da
E0.2 (cores, tipografia de 13 px, raios, movimento, JetBrains Mono e cores dos gráficos). Mesmo roteiro, mesmos
tamanhos (375 × 812 e 1440 × 900, só a primeira dobra), claro e escuro, pt-BR: 32 PNGs com os mesmos nomes
(`<tela>-<largura>-<tema>.png`). Código da `develop` em `0f8c64159`, capturado em 2026-12-11.

Os números das telas (visitantes, "há N minutos", online) mudam porque o seed gera dados relativos à hora da
captura. Compare forma, cor e encaixe, não valores.

## Resultado

**Nenhuma tela quebrou.** Só cor, tipografia e medidas mudaram; os mesmos elementos estão nos mesmos lugares.

| Tela | O que mudou | Achado |
| --- | --- | --- |
| `login` | Fundo branco (`surface-raised`), botão violeta, anel de foco violeta no campo (que já abre focado) | Nenhum |
| `websites` | Botão primário e sparklines violeta; fundos novos | Nenhum |
| `overview` | Barras do gráfico violeta; selos de variação nos tons novos | Nenhum |
| `realtime` | Gráfico violeta | No celular, os cartões de métrica passam da borda direita, **igual ao antes** (não é dos tokens; fica para a E4.4) |
| `sessions` | Fundos e texto de 13 px | Cabeçalhos "Visualizações" e "Tipos de eventos" se encostam em 1440 px, **igual ao antes** (fica para a E4.7) |
| `funnel` | Barras violeta | Nenhum |
| `profile` | Fundos novos | Nenhum |
| `users` | Botão primário violeta | Nenhum |

**Tema escuro, barra lateral:** o item ativo usa `surface-sunken` (o canvas), que fica mais escuro que a própria
barra. Continua legível e segue a mesma lógica do tema claro (item ativo "afundado"), então não mudou nenhum token.
A barra lateral é refeita na E1.1, já com a referência do Himetrica (UMR-80).

## Troca de tema

Conferida à mão no `next dev`: menu do usuário (Tema → Dark) e Preferências (botão Light). Nos dois caminhos o
`<html data-theme>`, o `localStorage.theme` e o fundo da página (`#0b0d12` escuro, `#f6f7f9` claro) mudam na hora
e continuam assim depois de recarregar.

## Bundle do Worker

`pnpm build` e `wrangler deploy --dry-run`, mesmo método da UMR-70 (`.claude/redesign/design-system.md`).

| Medida | Base da UMR-70 (`8bbd29c5f`) | Depois da E0.2 (`0f8c64159`) | Diferença |
| --- | --- | --- | --- |
| Total Upload (`wrangler`) | 13.716,82 KiB | 14.020,94 KiB | +2,2% |
| gzip (`wrangler`, comprimido) | 3.365,34 KiB | 3.359,62 KiB | −0,2% |
| `worker.js` | 12.311.425 B | 12.622.841 B | +2,5% |
| `worker.js` em `gzip -9` | 2.760.218 B | 2.754.255 B | −0,2% |

O comprimido, que é o que pesa no arranque, não cresceu. A diferença no total inclui o que entrou na `develop` entre
as duas medidas (Magic Link e os arquivos da JetBrains Mono).

## Como reproduzir

O mesmo roteiro de `design/e0-1-antes/README.md` (Postgres de teste em `127.0.0.1`, seed com client Node,
`next dev` com variáveis de teste, Magic Link pelo provedor `log`, funil "Cadastro" pela API e Playwright).
Diferenças desta rodada:

- O tema vai em `localStorage.theme` (valor cru, lido pelo zen) e em `umami.theme` (JSON); o idioma em
  `umami.locale` (JSON).
- O limite de 3 Magic Links por 15 minutos vale também no banco de teste: guarde o token de sessão entre as
  rodadas ou apague `magic_link_token` no banco de teste.
- Se o `next dev` recarregar a página sem parar, apague `.next/dev` (ver `.claude/project-context.md`, seção 7).

# UMI-4 · Layout das telas do Magic Link

Referência visual da UMI-4.4. A comparação de 95% da UMI-4.5 usa estes PNGs.

- **Figma:** [Umami · Magic Link](https://www.figma.com/design/1gm8oXFyrzs9BLrevU09bd)
  - página **Telas**: uma seção por estado;
  - página **Componentes**: Logo, Button, TextField, FormField e FormError, com as variáveis `zen` nos modos Light e Dark.
- **Visual:** componentes e tokens atuais do `@umami/react-zen` (0.255), medidos no `/login` e no `/login/two-factor` de hoje. Não há visual novo: o redesign é da UMR-12/13.
- **Rota:** a página do link é `/login/magic-link`, que é o link que o núcleo (UMI-4.2) monta. A tarefa no Kaneo ainda diz `/login/verify`.

## Quadros

Cada PNG tem o tamanho exato do viewport: `<tela>-<largura>-<tema>.png`.

| Largura | Viewport | Topo do conteúdo (`15vh`) |
| --- | --- | --- |
| 375 | 375 × 812 | 122 px |
| 768 | 768 × 1024 | 154 px |
| 1440 | 1440 × 900 | 135 px |

Temas: `light` e `dark`. São 8 telas × 3 larguras × 2 temas = 48 PNGs.

| Tela | Rota | Estado |
| --- | --- | --- |
| `login` | `/login` | Padrão: campo de e-mail em foco (`autoFocus`) e "Enviar link" |
| `login-sending` | `/login` | Enviando: botão com spinner e desabilitado (`FormSubmitButton` durante o envio) |
| `login-error` | `/login` | Erro do formulário (`Form error`), como uma falha de rede ou o 429 do Worker |
| `check-email` | `/login` | Confira seu e-mail: texto neutro, validade, "Enviar de novo" e "Usar outro e-mail" |
| `magic-link` | `/login/magic-link` | Padrão: botão "Entrar" (o token só é gasto no POST) |
| `magic-link-sending` | `/login/magic-link` | Entrando: botão com spinner e desabilitado |
| `magic-link-invalid` | `/login/magic-link` | Link inválido ou expirado, com "Pedir novo link" (volta ao `/login`) |
| `magic-link-error` | `/login/magic-link` | Erro genérico (`Form error`), com "Entrar" de novo |

Depois do "Entrar", quem tem 2FA segue para o `/login/two-factor`, que não muda.

## Notas para a implementação (UMI-4.5)

- **Estrutura da página:** a mesma do `LoginPageWrapper` atual (`surface-raised`, `paddingTop: 15vh`). Por cima, uma coluna centralizada com `gap="6"`: Logo em `<Icon size="lg">`, depois `<Heading>umami</Heading>`.
- **Largura do conteúdo:** 300 px, como o `minWidth: 300` de hoje. Os textos quebram linha dentro dela (largura fixa de 300, não mínima).
- **`/login`:**
  - um `<Form>` com `<FormField label={E-mail}>` e `<TextField type="email" autoComplete="email" autoFocus>`;
  - um `<FormButtons>` com `<FormSubmitButton variant="primary">` a toda a largura;
  - abaixo de 768 px o campo usa `text-base`, que já é o comportamento do zen.
- **"Confira seu e-mail" e `/login/magic-link`:**
  - o padrão do `LoginTwoFactorPage`: `<Column gap="4">` com `<Heading size="xl">` e `<Text>`;
  - o texto da validade usa `<Text color="muted">`;
  - "Enviar de novo" é `<Button variant="outline">`, porque o `default` (`interactive-bg`) some no fundo escuro;
  - "Usar outro e-mail" é `<Button variant="quiet">`, como o alternador do 2FA;
  - "Entrar" fica num `<Form>` com `<FormButtons>`, para o erro aparecer no `Form error`;
  - "Pedir novo link" é `<Button variant="primary">` com link para `/login`.
- **E-mail do exemplo:** `voce@exemplo.com`. Nos quadros de comparação, use o mesmo valor.

## Textos novos (i18n)

Os textos ficam no namespace `magicLink` de `public/intl/messages`, nos 54 idiomas. Abaixo, o `pt-BR` e o `en-US`.

| Chave | pt-BR | en-US |
| --- | --- | --- |
| `magicLink.send-link` | Enviar link | Send link |
| `magicLink.check-email-title` | Confira seu e-mail | Check your email |
| `magicLink.check-email-description` | Se {email} tiver acesso ao Umami, o link para entrar já está a caminho. | If {email} has access to Umami, a sign-in link is on its way. |
| `magicLink.link-expiry` | O link vale por {minutes} minutos e só pode ser usado uma vez. | The link is valid for {minutes} minutes and can be used only once. |
| `magicLink.send-again` | Enviar de novo | Send again |
| `magicLink.use-another-email` | Usar outro e-mail | Use another email |
| `magicLink.sign-in-title` | Entrar no Umami | Sign in to Umami |
| `magicLink.sign-in-description` | Confirme para entrar neste navegador. | Confirm to sign in on this browser. |
| `magicLink.invalid-title` | Link inválido ou expirado | Invalid or expired link |
| `magicLink.invalid-description` | Cada link vale por {minutes} minutos e só pode ser usado uma vez. Peça um novo para entrar. | Each link is valid for {minutes} minutes and can be used only once. Request a new one to sign in. |
| `magicLink.request-new-link` | Pedir novo link | Request a new link |

Textos que já existem e são reaproveitados:
- `label.email`: E-mail / Email;
- `label.login`: Entrar / Login, no botão do `/login/magic-link`;
- `message.error`: Ocorreu um erro. / Something went wrong., no erro genérico.

O `{minutes}` é 15.

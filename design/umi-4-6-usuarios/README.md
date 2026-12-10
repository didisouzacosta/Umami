# UMI-4.6 · Layout de usuários e segurança sem senha

Referência visual da Parte C da UMI-4.6. A comparação de 95% usa estes PNGs.

- **Base:** as telas atuais com a mudança mínima. A API já está pronta na Parte A (didisouzacosta/Umami#10).
- **Visual:** componentes e tokens atuais do `@umami/react-zen` e os componentes comuns do app (`Panel`, `Badge`, `ConfirmationForm`). Não há visual novo: o redesign é da UMR.
- **Como foi feito:** as telas reais, com as mudanças propostas aplicadas num protótipo que não entrou no repositório, capturadas pelo Playwright com a API simulada no navegador (pt-BR, `reducedMotion`). Na Parte C, a implementação deve reproduzir o mesmo resultado, e o `scripts/visual-compare.mjs` ganha estas telas.
- **Dados do exemplo:**

  | Usuário | E-mail | Papel | Sites | Situação |
  | --- | --- | --- | --- | --- |
  | `admin` (logado) | `admin@exemplo.com` | admin | 4 | 2FA ativo, não obrigatório |
  | `maria` | `maria@exemplo.com` | user | 2 | |
  | `joao` | sem e-mail | view-only | 0 | usuário antigo |

## Quadros

Cada PNG tem o tamanho exato do viewport: `<tela>-<largura>-<tema>.png`. São 8 telas × 3 larguras × 2 temas = 48 PNGs.

| Largura | Viewport |
| --- | --- |
| 375 | 375 × 812 |
| 768 | 768 × 1024 |
| 1440 | 1440 × 900 |

| Tela | Rota | O que muda |
| --- | --- | --- |
| `users` | `/admin/users` | Coluna **E-mail** depois do nome (`2fr`, texto com `truncate`). Sem e-mail: `Badge variant="warning"` "Sem e-mail: não consegue entrar" |
| `user-add` | `/admin/users`, "Criar usuário" | Nome de usuário, **E-mail** (`TextField type="email"`, obrigatório) e Função. Sem senha |
| `user-edit` | `/admin/users/{id}`, aba Detalhes | Nome de usuário, **E-mail** e Função. Sem senha |
| `user-edit-no-email` | `/admin/users/{id}` de um usuário sem e-mail | O mesmo, com o `Badge` de aviso logo abaixo do campo de e-mail vazio |
| `profile` | `/settings/profile` | Linha **E-mail** (só leitura, como o nome e a função), entre o nome e a função |
| `security` | `/settings/security` | Sai o painel "Senha". Entra o painel **Sessões** depois do 2FA: título, descrição e o botão "Sair de todos os aparelhos" |
| `security-sign-out` | `/settings/security`, depois do botão | Confirmação: `Dialog` (largura 400) com `ConfirmationForm`, "Cancelar" e "Sair de todos os aparelhos" (`variant="danger"`) |
| `security-2fa-disable` | `/settings/security`, desligando o 2FA | O modal atual sem o campo de senha: descrição nova e só o código de 6 dígitos |

## Notas para a implementação (Parte C)

- **Lista (`UsersTable`):** a coluna nova é `<DataColumn id="email" label={E-mail} width="2fr">`. O valor é `<Text truncate>{email}</Text>` ou `<Badge variant="warning">`. A coluna não é ordenável (a API só ordena por nome, papel e data).
- **Formulários:**
  - o `UserAddForm` e o `UserEditForm` já trocaram a senha pelo e-mail na Parte A; o que falta é o aviso no `UserEditForm` (`{!user.email && <Badge …>}` depois do campo);
  - na edição, e-mail vazio não mexe no campo, porque a API não apaga e-mail.
- **Perfil (`ProfileSettings`):** `<Column><Label>E-mail</Label>{email}</Column>`. O e-mail vem do `useLoginQuery`, que já o recebe desde a Parte A. O usuário não troca o próprio e-mail (decisão 15).
- **Segurança (`UserSecurityPage`):**
  - painel novo: `<Panel><Column gap="4">` com `<Text weight="bold">Sessões</Text>`, `<Text>` com a descrição e `<Row>` com o botão;
  - o botão é um `<Button>` padrão com o ícone `LogOut` (já está no stub do lucide) dentro de um `DialogTrigger`, como fazia o `PasswordChangeButton`;
  - "Sair de todos os aparelhos" chama `POST /api/me/sessions/revoke`. Como a sessão atual também cai, o app segue para `/logout`, que apaga o token local e vai para o `/login`;
  - o painel aparece também no modo cloud: a rota não depende do modo.
- **Desativar o 2FA (`TwoFactorDisableModal`):** a estrutura não muda; só o texto da descrição troca de valor (abaixo).
- **Fora do escopo, vem do upstream:**
  - em 375 px, a aba Detalhes do usuário tem `width: 500` e passa da tela (o "Salvar" fica cortado);
  - os cartões da tabela também passam da largura.
  
  A tarefa não mexe nisso, e os quadros mostram o comportamento de hoje.

## Textos (i18n)

Os textos ficam em `public/intl/messages`, nos 54 idiomas, e as chaves em `components/messages.ts`. Abaixo, o `pt-BR` e o `en-US`.

### Chaves novas

| Chave | `messages.ts` | pt-BR | en-US |
| --- | --- | --- | --- |
| `label.sign-out-everywhere` | `labels.signOutEverywhere` | Sair de todos os aparelhos | Sign out of all devices |
| `message.sign-out-everywhere-description` | `messages.signOutEverywhereDescription` | Encerra a sessão em todos os navegadores e aparelhos, inclusive neste. Para voltar, peça um novo link. | Ends your session on every browser and device, including this one. To come back, request a new link. |
| `message.sign-out-everywhere-confirm` | `messages.signOutEverywhereConfirm` | Todas as suas sessões vão ser encerradas, inclusive esta. Você vai precisar de um novo link para entrar. | All of your sessions will end, including this one. You will need a new link to sign in. |
| `message.user-cannot-sign-in` | `messages.userCannotSignIn` | Sem e-mail: não consegue entrar | No email: can't sign in |

### Chave que muda de texto

| Chave | pt-BR | en-US |
| --- | --- | --- |
| `message.two-factor-disable-description` | Para confirmar, digite um código de verificação do seu aplicativo autenticador. | To confirm, enter a verification code from your authenticator app. |

O texto antigo pedia "sua senha e um código".

### Reaproveitadas

`label.email`, `label.sessions` (título do painel), `label.username`, `label.role`, `label.cancel`, `label.create-user`, `label.save` e as chaves atuais do 2FA.

### Saem (sem uso desde a Parte A)

- `label.password`, `label.change-password`, `label.current-password`, `label.new-password`, `label.confirm-password`;
- `message.min-password-length`, `message.no-match-password`, `message.incorrect-username-password`, `message.two-factor-error-incorrect-password`.

### Decisões para o dono

- **Perfil com e-mail:** a tarefa diz "se mudar". O layout mostra o e-mail só para leitura. Sem ele, o quadro `profile` fica igual ao de hoje.
- **Botão de sair:** o botão do painel usa o estilo padrão, e o vermelho (`danger`) fica só na confirmação, como nas exclusões do app.

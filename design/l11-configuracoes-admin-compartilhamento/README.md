# L11 · Configurações, equipes, administração e compartilhamento (FigCraft)

Os quadros da L11 (UMR-91) estão em `design/umami-redesign.figcraft`, página Telas, a partir de x 60000 (claro) e
x 80000 (escuro), y 178000 em diante:

- **L11.1 · Conta** (UMR-134): preferências, perfil, segurança e chaves de API;
- **L11.2 · Equipes** (UMR-135);
- **L11.3 · Administração** (UMR-136): usuários, sites, equipes e segurança geral;
- **L11.4 · Páginas compartilhadas** (UMR-137).

Os PNGs (escala 2) se chamam `l11-{1…4}-{estado}-{1440,768,375}-{claro,escuro}.png`. Cada estado existe nos três
tamanhos, com exceção de "Menu recolhido" (só 1440), "Menu aberto" e "Menu com poucas seções" (768 e 375). As decisões do
grooming estão na UMR-91.

Rotas, API, queries e estado na URL ficam iguais. Pessoas, e-mails, sites, chaves, códigos e IDs são todos de exemplo.

## Mudanças de função aprovadas

1. **Preferências:** "Redefinir" só aparece quando o valor é diferente do padrão, e a página avisa que as escolhas valem só
   naquele navegador.
2. **2FA da conta:** botão "Ativar" ou "Desativar" no lugar do switch. Na administração e nas equipes o switch continua.
3. **Excluir usuário:** mostra o que vai junto (sites, links, pixels, quadros e as equipes da pessoa) e pede para digitar
   `DELETE`. Na própria linha, "Excluir" não aparece.
4. **Código de acesso da equipe:** ao gerar outro, avisa que o antigo para de funcionar depois de salvar e que quem já está
   na equipe continua nela.
5. **Membros da equipe:** editar e remover somem nos casos que a API recusa (papel igual ou maior que o seu).
6. **Link compartilhado que não existe mais:** página com "Este link não existe mais" e o que fazer. Hoje a tela fica em
   branco.

## Regras de todas as telas

- **Nada cortado em 375** e nenhuma rolagem para o lado. As tabelas viram cartões, e os botões principais ocupam a largura.
- **Listas** usam a largura toda; formulários e ajustes ficam numa coluna de 768 px.
- **"Voltar"** abre a sidebar de Configurações e da Administração, como hoje no código. Faltava nos quadros da L5.2 e da L12.
- **Palavra digitada:** `DELETE` e `RESET` são iguais em todos os idiomas.
- **Carregando** usa skeleton. **Vazios que orientam** têm o botão de criar, só para quem pode usá-lo.

## Conta (L11.1)

- **Preferências:** dois cartões, "Datas e horas" e "Idioma e aparência", com a versão embaixo.
- **Perfil:** só leitura. Sem e-mail, um aviso explica que a pessoa não consegue entrar de novo.
- **Segurança:** 2FA e Sessões. Com a 2FA exigida, o botão dá lugar à explicação. Sem a chave do servidor, o erro diz o
  que falta.
- **Códigos de reserva:** o modal não tem X. "Fechar" só libera depois de marcar "Guardei os meus códigos de reserva".
- **Chaves de API:** a chave aparece inteira uma única vez, com o aviso e o botão de copiar.

## Equipes (L11.2)

- **Lista:** sem busca, como hoje. "Criar equipe" some para quem só visualiza.
- **Página da equipe:** dados, membros (com busca e paginação, como hoje) e, no fim, excluir (proprietário) ou sair (os
  outros). "Sair da equipe" saiu do cabeçalho e virou o último cartão.
- **Quem não edita** vê nome e ID como texto, sem campos nem "Salvar". O código de acesso não aparece.

## Administração (L11.3)

- **Listas:** editar e excluir são botões na linha, no lugar do menu de reticências. Em 768, a data de criação do usuário
  fica embaixo do nome.
- **Usuário:** abas Detalhes, Sites e Segurança. O próprio administrador não vê o campo de papel, e sim o motivo.
- **2FA:** por pessoa, por equipe e geral. Com a geral ligada, as outras ficam travadas e dizem por quê.
- **Equipe:** a mesma página da L11.2, com "Adicionar" nos membros e a exigência de 2FA.

## Páginas compartilhadas (L11.4)

- **Site:** a sidebar só tem as seções que o link permite e, no rodapé, tema, idioma e preferências. Não há trilha, menu do
  usuário nem botão de editar. Os grupos são títulos fixos. O botão de tema some quando o link força um tema.
- **Menu:** aberto (240 px) ou recolhido (64 px). Em 768 e 375, a barra tem o botão de menu e a marca, e o menu abre na
  gaveta de 288 px.
- **Filtro desligado no link:** "Filtro" some e o período continua.
- **Notas:** continuam no gráfico, só para ler.
- **Quadro, link e pixel:** só o conteúdo, centralizado em 1152 px, sem menu e sem ações.
- O rodapé de marca branca só existe no Umami Cloud e não foi desenhado.
- `/share/*` continua atrás do Cloudflare Access.

## Cabeçalho do site no tablet

Os quadros de 768 da L5, da L8 e da L9 foram refeitos: o período saiu do lado do nome do site e foi para a linha do filtro,
à direita. Os chips de filtro ficam na linha de baixo.

## Textos (para a implementação, pelo i18n)

| Onde | Hoje | No layout |
|---|---|---|
| Papéis da equipe | "Proprietário da equipe", "Gerente da equipe", "Membro da equipe", "Apenas visualização da equipe" | "Proprietário", "Gerente", "Membro", "Somente visualização" |
| 2FA: códigos | "Códigos de backup" | "Códigos de reserva" |
| 2FA: descrição | "…além de sua senha…" e "…precisará de sua senha e de um código…" | "Além do link de acesso, a entrada pede um código do seu aplicativo autenticador." |
| 2FA: ativar | "Habilitar 2FA", "Desativar 2FA" | "Ativar", "Desativar" |
| 2FA sem a chave | a frase longa do servidor | "A 2FA não está disponível", "Falta a chave TWO_FACTOR_ENCRYPTION_KEY no servidor." |
| Preferências | nada | "Valem só neste navegador. Em outro aparelho, você escolhe de novo." |
| Perfil | nada | "Para mudar estes dados, fale com um administrador." |
| Sem e-mail (lista) | "Sem e-mail: não consegue entrar" | "Sem e-mail: não entra" |
| Chaves de API vazio | "Você ainda não criou nenhuma chave de API." | "Crie sua primeira chave" e a frase que explica |
| Excluir chave | "Tem certeza de que deseja excluir…?" | "Excluir a chave?", "Tudo que usa “…” para de funcionar na hora. Isso não pode ser desfeito." |
| Equipes vazio | "Você ainda não criou nenhuma equipe." | "Crie sua primeira equipe" e a frase que explica |
| Código de acesso | nada | "Quem tem este código entra na equipe como membro." |
| Código novo | nada | "Quando você salvar, o código antigo para de funcionar. Quem já está na equipe continua nela." |
| Código errado | "Equipe não encontrada." | "Equipe não encontrada. Confira o código." |
| Sair da equipe | "Tem certeza de que deseja sair de…?" | "Sair da equipe?" e a consequência |
| Excluir usuário | "Tem certeza de que deseja excluir…?" | "Excluir o usuário?", "Também serão apagados" e a lista |
| E-mail repetido | "Este e-mail já está em uso por outro usuário." | "Outra pessoa já usa este e-mail." |
| Confirmação digitada | "Digite {palavra} na caixa abaixo para confirmar." | "Digite {palavra} para confirmar" |
| 2FA geral | "As configurações 2FA por usuário e por equipe são substituídas…" | "Vale para todo mundo", "Enquanto estiver ligada, a exigência por pessoa e por equipe não faz diferença." |
| Link compartilhado inválido | página em branco | "Este link não existe mais", "Quem compartilhou pode ter apagado ou trocado o link. Peça um novo para essa pessoa." |

## No código (E1.3, UMR-10)

- **E1.3.1 · Ativar o 2FA:** o `TwoFactorSetupModal` segue `l11-1-ativar-2fa` no uso opcional. O exigido segue a
  L5.3 (nota no README da L5).
- **E1.3.2 · Códigos de reserva:** o `TwoFactorSuccessModal` segue `l11-1-codigos-de-reserva`.
  - **Conteúdo:** título "Guarde os códigos…", a frase em body-s e os códigos em mono (caption 12/16) sobre
    `--zen-interactive-bg`. Ficam numa coluna no celular e em duas a partir de 768, com 16 de recuo.
  - **Ações:** "Baixar códigos", na largura toda no celular. Depois, a `Checkbox` do design system e "Fechar",
    liberado só depois de marcar. Ficam 16 entre os blocos.
  - **Saiu:** a frase "ativada" do começo, porque o título já diz isso.
  - **Celular:** em 375, `fillPhone`.
  - **Cabeçalho:** o `ds/Modal` obrigatório (sem ×) ganhou um cabeçalho justo ao título (`data-required`, 16 em cima e
    embaixo).
  - **Textos:** os da L11 ficam para a E7.3. A suíte `dois-fatores` troca só essas chaves no pt-BR.

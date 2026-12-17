import { Button, Icon } from '@umami/react-zen';
import { CopyButton } from '@/components/common/CopyButton';
import copyStyles from '@/components/common/CopyButton.module.css';
import { CodeBlock } from '@/components/ds/CodeBlock';
import { ConnectionStep } from '@/components/ds/ConnectionStep';
import { CopyableValue } from '@/components/ds/CopyableValue';
import valueStyles from '@/components/ds/CopyableValue.module.css';
import { Check } from '@/components/icons';
import styles from './galeria.module.css';

// Só valores falsos, como nos quadros da L12.
const MCP_URL = 'https://analytics.exemplo.com.br/mcp';
const COMMAND = [
  'claude mcp add --transport http umami \\',
  `  ${MCP_URL} \\`,
  '  --header "Authorization: Bearer umami_xxxxxxxxxxxx"',
].join('\n');

// L12 "Valor copiável": Padrão e Copiado. O "copiado" do botão dura 1,5 s depois do clique; aqui ele
// fica parado, com as mesmas classes do `CopyableValue` e do `CopyButton`.
export function ValorCopiavelSection() {
  return (
    <div className={styles.copyableValues}>
      <CopyableValue value={MCP_URL} />
      <div className={valueStyles.root}>
        <div className={valueStyles.box}>
          <span className={valueStyles.value}>{MCP_URL}</span>
          <Button variant="quiet" size="icon-xs" aria-label="Copiado">
            <Icon size="sm" className={copyStyles.success}>
              <Check />
            </Icon>
          </Button>
        </div>
      </div>
    </div>
  );
}

// Sem quadro próprio: o rótulo em cima e um valor que não cabe (no celular, ele quebra).
export function ValorCopiavelComRotuloSection() {
  return (
    <div className={styles.copyableLabeled}>
      <CopyableValue label="URL do servidor" value={MCP_URL} />
      <CopyableValue
        label="Chave"
        value="umami_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
        displayValue="umami_xxxx…"
      />
      <CopyableValue
        label="Endereço longo"
        value={`${MCP_URL}/um/caminho/bem/comprido/que/nao/cabe/na/caixa/do/valor/copiavel`}
      />
    </div>
  );
}

export function BlocoDeCodigoSection() {
  return (
    <div className={styles.codeBlock}>
      <CodeBlock
        caption="Terminal"
        code={COMMAND}
        action={<CopyButton value={COMMAND} label="Copiar" size="icon-xs" />}
      />
    </div>
  );
}

export function PassoDeConexaoSection() {
  return (
    <div className={styles.connectionStep}>
      <ConnectionStep
        number={1}
        title="Abra Configurações → Conectores no Claude"
        description="Toque em Adicionar conector personalizado."
      />
    </div>
  );
}

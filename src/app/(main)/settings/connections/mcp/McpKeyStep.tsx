import { Button, Icon, Row, TextField } from '@umami/react-zen';
import { type FormEvent, useState } from 'react';
import { Panel } from '@/components/common/Panel';
import { Alert } from '@/components/ds/Alert';
import { ConnectionStep } from '@/components/ds/ConnectionStep';
import { useLocale, useMessages, useUpdateQuery } from '@/components/hooks';
import { Plus } from '@/components/icons';
import { getMcpKeyName } from '@/lib/connections/mcp';
import type { McpKey } from './McpPage';
import styles from './McpPage.module.css';

const KEY_PREFIX = 'umami_';

/**
 * Passo 1: gera a chave "MCP · {data}" pela mesma rota da página Chaves de API, ou recebe uma que a
 * pessoa já tem. A chave vai só para o estado da página (nada de log, toast, URL ou armazenamento).
 */
export function McpKeyStep({
  mcpKey,
  onKey,
}: {
  mcpKey: McpKey | null;
  onKey: (key: McpKey) => void;
}) {
  const { t, labels, messages, getErrorMessage } = useMessages();
  const { locale } = useLocale();
  const { mutateAsync, error, isPending, touch } = useUpdateQuery('/me/api-keys');
  const [showExisting, setShowExisting] = useState(false);
  const [existingKey, setExistingKey] = useState('');
  const [isInvalid, setIsInvalid] = useState(false);

  const handleGenerate = async () => {
    const name = getMcpKeyName(new Date(), locale);

    try {
      const result = await mutateAsync({ name });
      onKey({ value: result.key, name });
      touch('api-keys');
    } catch {
      // O erro aparece no alerta abaixo, pelo `error` da mutação (como no ApiKeyAddForm).
    }
  };

  const handleUseExisting = (event: FormEvent) => {
    event.preventDefault();
    const value = existingKey.trim();

    if (!value.startsWith(KEY_PREFIX) || value.length === KEY_PREFIX.length) {
      setIsInvalid(true);
      return;
    }

    setExistingKey('');
    onKey({ value });
  };

  return (
    <Panel>
      <ConnectionStep
        number={1}
        title={t(messages.mcpKeyStepTitle)}
        description={t(messages.mcpKeyStepDescription)}
      />
      {mcpKey ? (
        <Alert
          variant="success"
          title={
            mcpKey.name
              ? t(messages.mcpKeyCreatedTitle, { name: mcpKey.name })
              : t(messages.mcpKeyReadyTitle)
          }
          description={
            mcpKey.name ? t(messages.mcpKeyCreatedDescription) : t(messages.mcpKeyReadyDescription)
          }
        />
      ) : (
        <>
          <Row gap="2" wrap="wrap" alignItems="center">
            <Button variant="primary" onPress={handleGenerate} isDisabled={isPending}>
              <Icon>
                <Plus />
              </Icon>
              {t(labels.generateKey)}
            </Button>
            {!showExisting && (
              <Button variant="quiet" onPress={() => setShowExisting(true)}>
                {t(labels.useExistingKey)}
              </Button>
            )}
          </Row>
          {error && <Alert variant="error" title={getErrorMessage(error)} />}
          {showExisting && (
            <form className={styles.existingKey} onSubmit={handleUseExisting} autoComplete="off">
              {/*
               * Texto mascarado por CSS, não `type="password"`: um campo de senha num formulário enviado faz o
               * navegador oferecer guardar a chave no gerenciador de senhas.
               */}
              <TextField
                label={t(labels.apiKey)}
                className={styles.maskedKey}
                autoComplete="off"
                data-1p-ignore
                data-lpignore="true"
                data-bwignore
                spellCheck={false}
                value={existingKey}
                onChange={value => {
                  setExistingKey(value);
                  setIsInvalid(false);
                }}
                error={isInvalid ? t(messages.mcpKeyInvalid) : undefined}
                autoFocus
              />
              <Button type="submit" variant="outline">
                {t(labels.useKey)}
              </Button>
            </form>
          )}
        </>
      )}
    </Panel>
  );
}

import {
  ComboBox,
  Form,
  FormField,
  ListItem,
  PasswordField,
  SearchField,
  Select,
  TextField,
} from '@umami/react-zen';
import { Fragment, useEffect, useRef, useState } from 'react';
import { MultiSelect, MultiSelectItem } from '@/components/common/MultiSelect';
import styles from './galeria.module.css';

// Na ordem das colunas do quadro. `data-state` diz à comparação visual o que forçar.
const STATES = ['default', 'hover', 'focus', 'disabled', 'invalid'] as const;

type FieldProps = { isDisabled: boolean; 'aria-invalid': true | undefined };

const ROWS: { name: string; render: (props: FieldProps) => React.ReactNode }[] = [
  {
    name: 'texto',
    render: props => (
      <TextField aria-label="Domínio" defaultValue="analytics.exemplo.com.br" {...props} />
    ),
  },
  {
    name: 'senha',
    render: props => <PasswordField aria-label="Senha" defaultValue="exemplo123" {...props} />,
  },
  {
    name: 'busca',
    render: ({ isDisabled, ...props }) => (
      <SearchField aria-label="Busca" placeholder="Buscar sites" disabled={isDisabled} {...props} />
    ),
  },
  {
    name: 'select',
    render: ({ isDisabled, ...props }) => (
      <Select defaultValue="30" isDisabled={isDisabled} buttonProps={props} aria-label="Período">
        <ListItem id="30">Últimos 30 dias</ListItem>
        <ListItem id="90">Últimos 90 dias</ListItem>
      </Select>
    ),
  },
  {
    name: 'combobox',
    render: props => (
      <ComboBox defaultValue="Brasil" items={['Brasil', 'Portugal']} aria-label="País" {...props} />
    ),
  },
  {
    name: 'textarea',
    render: props => (
      <TextField
        asTextArea
        aria-label="Nota"
        defaultValue="Campanha de dezembro: links com UTM nas redes sociais e no e-mail."
        {...props}
      />
    ),
  },
];

export function CampoSection() {
  return (
    <div className={styles.fields}>
      {ROWS.map(({ name, render }) => (
        <Fragment key={name}>
          {STATES.map(state => (
            <div key={state} data-state={state} className={styles.field}>
              {render({
                isDisabled: state === 'disabled',
                'aria-invalid': state === 'invalid' || undefined,
              })}
            </div>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

// Envia o formulário ao abrir, para o campo inválido mostrar o erro de verdade do FormField.
export function CampoDeFormularioSection() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.querySelector('form')?.requestSubmit();
  }, []);

  return (
    <div ref={ref}>
      <Form
        className={styles.formFields}
        onSubmit={() => {}}
        defaultValues={{ valid: 'analytics.exemplo.com.br', invalid: 'analytics.exemplo.com.br' }}
      >
        <FormField name="valid" label="Domínio" description="Sem https:// e sem barra no fim.">
          <TextField />
        </FormField>
        <FormField
          name="invalid"
          label="Domínio"
          rules={{ validate: () => 'Informe um domínio válido, como exemplo.com.br.' }}
        >
          <TextField />
        </FormField>
      </Form>
    </div>
  );
}

// Sem quadro próprio na L1: é um botão nosso que precisa parecer o select ao lado.
export function MultiSelectSection() {
  const [value, setValue] = useState(['Brasil']);

  return (
    <div className={styles.fields}>
      <MultiSelect value={value} onChange={setValue} allowSearch>
        <MultiSelectItem value="Brasil">Brasil</MultiSelectItem>
        <MultiSelectItem value="Portugal">Portugal</MultiSelectItem>
      </MultiSelect>
      <Select defaultValue="Brasil" aria-label="País">
        <ListItem id="Brasil">Brasil</ListItem>
      </Select>
    </div>
  );
}

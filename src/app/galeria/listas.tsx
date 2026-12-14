import { Tab, TabList, Tabs } from '@umami/react-zen';
import { Detail, Details } from '@/components/ds/Details';
import { ListTable } from '@/components/metrics/ListTable';
import styles from './galeria.module.css';

const format = (n: number) => n.toLocaleString('pt-BR');

const PATHS = [
  { label: '/precos', count: 4210, percent: 62 },
  { label: '/', count: 1380, percent: 20 },
  { label: '/blog/lancamento', count: 690, percent: 10 },
  { label: '/docs', count: 340, percent: 5 },
  { label: '/contato', count: 180, percent: 3 },
];

export function LinhaDeListaSection() {
  return (
    <div className={styles.listRows}>
      {[undefined, 'hover'].map(state => (
        <div key={state ?? 'padrao'} data-state={state} data-list-row>
          <ListTable data={PATHS.slice(0, 1)} animate={false} formatCount={format} />
        </div>
      ))}
    </div>
  );
}

export function ListaSection() {
  return (
    <div className={styles.list} data-list>
      <ListTable
        title="Caminho"
        metric="Visitantes"
        data={PATHS}
        animate={false}
        formatCount={format}
      />
    </div>
  );
}

const STATES = [
  { id: 'padrao' },
  { id: 'hover', state: 'hover' },
  { id: 'selecionado', selected: true },
  { id: 'foco', state: 'focus' },
];

export function AbasSection() {
  return (
    <div className={styles.tabs}>
      <div className={styles.tabStates}>
        {STATES.map(({ id, state, selected }) => (
          <div key={id} data-state={state}>
            <Tabs value={selected ? 'visao' : null}>
              <TabList>
                <Tab id="visao">Visão geral</Tab>
              </TabList>
            </Tabs>
          </div>
        ))}
      </div>
      <Tabs defaultValue="visao">
        <TabList>
          <Tab id="visao">Visão geral</Tab>
          <Tab id="eventos">Eventos</Tab>
          <Tab id="sessoes">Sessões</Tab>
          <Tab id="tempo-real">Tempo real</Tab>
        </TabList>
      </Tabs>
    </div>
  );
}

export function RotuloEValorSection() {
  return (
    <div className={styles.details}>
      <Details>
        <Detail label="Domínio">loja.exemplo.com.br</Detail>
        <Detail label="Criado em">12 de nov. de 2026</Detail>
        <Detail label="Dono">Time Produto</Detail>
        <Detail label="ID do site">a1b2c3d4-0000-4e5f</Detail>
        <Detail label="Fuso horário">America/Sao_Paulo</Detail>
        <Detail label="Compartilhamento">Desligado</Detail>
      </Details>
      <Details compact>
        <Detail label="Domínio">loja.exemplo.com</Detail>
        <Detail label="Criado em">12 nov. 2026</Detail>
        <Detail label="Dono">Time Produto</Detail>
        <Detail label="Compartilhamento">Desligado</Detail>
      </Details>
    </div>
  );
}

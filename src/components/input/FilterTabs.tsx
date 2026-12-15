import { ListItem, Select, Tab, TabList, TabPanel, Tabs } from '@umami/react-zen';
import { type ReactNode, useState } from 'react';
import { useMessages, useMobile } from '@/components/hooks';
import styles from './FilterTabs.module.css';

export interface FilterTabsProps {
  tabs: { id: string; label: string; content: ReactNode }[];
  /** Sem ele, vale a largura da tela. */
  isPhone?: boolean;
}

/** Abas do modal de filtros. No celular, um select de largura toda. */
export function FilterTabs({ tabs, isPhone: isPhoneProp }: FilterTabsProps) {
  const { t, labels } = useMessages();
  const mobile = useMobile();
  const isPhone = isPhoneProp ?? mobile.isPhone;
  const [selected, setSelected] = useState(tabs[0].id);
  const current = tabs.find(({ id }) => id === selected) ?? tabs[0];

  if (isPhone) {
    return (
      <div className={styles.stack}>
        {tabs.length > 1 && (
          <Select
            value={current.id}
            onChange={id => setSelected(id as string)}
            buttonProps={{ 'aria-label': t(labels.filters) }}
          >
            {tabs.map(({ id, label }) => (
              <ListItem key={id} id={id}>
                {label}
              </ListItem>
            ))}
          </Select>
        )}
        {current.content}
      </div>
    );
  }

  return (
    <Tabs selectedKey={current.id} onSelectionChange={setSelected} className={styles.tabs}>
      <TabList>
        {tabs.map(({ id, label }) => (
          <Tab key={id} id={id}>
            {label}
          </Tab>
        ))}
      </TabList>
      {tabs.map(({ id, content }) => (
        <TabPanel key={id} id={id} className={styles.panel}>
          {content}
        </TabPanel>
      ))}
    </Tabs>
  );
}

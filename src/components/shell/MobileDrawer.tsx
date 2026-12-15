import { Button, DialogTrigger, Icon, Sheet, SheetTitle } from '@umami/react-zen';
import { useEffect, useState } from 'react';
import { useMessages, useNavigation } from '@/components/hooks';
import { Menu } from '@/components/icons';
import { Sidebar } from './Sidebar';
import sidebarStyles from './Sidebar.module.css';
import styles from './TopBar.module.css';

/**
 * Abaixo de 1024: o ☰ da barra abre a gaveta de 288 pela esquerda, com a mesma sidebar e o time e
 * a entidade no topo. Fecha com Esc, no fundo escurecido, no ✕ e ao navegar.
 */
export function MobileDrawer() {
  const { t, labels } = useMessages();
  const { pathname } = useNavigation();
  const [isOpen, setIsOpen] = useState(false);

  // Escolher um item, o time ou a entidade troca a rota: a gaveta fecha.
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button variant="quiet" size="icon" aria-label={t(labels.menu)} className={styles.menuButton}>
        <Icon size="sm">
          <Menu />
        </Icon>
      </Button>
      <Sheet
        side="left"
        size="var(--ds-layout-drawer)"
        showCloseButton={false}
        className={sidebarStyles.drawer}
      >
        <SheetTitle render={<h2 />} className={sidebarStyles.srOnly}>
          {t(labels.menu)}
        </SheetTitle>
        <Sidebar variant="drawer" onClose={() => setIsOpen(false)} />
      </Sheet>
    </DialogTrigger>
  );
}

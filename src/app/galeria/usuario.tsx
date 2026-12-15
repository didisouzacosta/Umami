import { Menu, MenuItem, MenuSection, MenuSeparator } from '@umami/react-zen';
import {
  ExternalLink,
  Globe,
  LockKeyhole,
  LogOut,
  Moon,
  Settings2,
  User,
  Users,
} from '@/components/icons';
import team from '@/components/shell/TeamMenu.module.css';
import { UserCardContent } from '@/components/shell/UserCard';
import card from '@/components/shell/UserCard.module.css';
import styles from './usuario.module.css';

// Cartão do usuário (E1.2.2): padrão, hover e aberto. `data-state` diz à comparação qual estado forçar.
export function CartaoDoUsuarioSection() {
  return (
    <div className={styles.cards}>
      <button type="button" className={card.card}>
        <UserCardContent name="Adriano" role="Administrador" />
      </button>
      <button type="button" className={card.card} data-state="hover">
        <UserCardContent name="Adriano" role="Administrador" />
      </button>
      <button type="button" className={card.card} aria-expanded="true">
        <UserCardContent name="Adriano" role="Administrador" />
      </button>
    </div>
  );
}

// Menu do usuário aberto para cima, com o submenu de tema (L5.2). O que abre de verdade está no shell.
export function MenuDoUsuarioSection() {
  return (
    <div className={styles.userMenu}>
      <Menu className={styles.panel}>
        <MenuItem icon={<Settings2 />} label="Configurações" />
        <MenuItem icon={<Globe />} label="Idioma" showSubMenuIcon />
        <MenuItem icon={<Moon />} label="Tema" showSubMenuIcon data-highlighted="" />
        <MenuItem icon={<LockKeyhole />} label="Administrador" />
        <MenuItem icon={<ExternalLink />} label="Documentação" />
        <MenuItem icon={<ExternalLink />} label="Suporte" />
        <MenuSeparator />
        <MenuItem icon={<LogOut />} label="Sair" />
      </Menu>
      <Menu selectionMode="single" selectedKeys={['claro']} className={styles.submenu}>
        <MenuItem id="claro" label="Claro" />
        <MenuItem id="escuro" label="Escuro" />
      </Menu>
      <button type="button" className={`${card.card} ${styles.card}`} aria-expanded="true">
        <UserCardContent name="Adriano" role="Administrador" />
      </button>
    </div>
  );
}

// Menu de troca de time (E1.2.3): Minha conta marcada, os times (o de pagamento em atraso apagado) e
// Gerenciar equipes. Os textos são os do i18n em pt-BR.
export function MenuDoTimeSection() {
  return (
    <div>
      <Menu selectionMode="single" selectedKeys={['user']} className={team.menu}>
        <MenuItem id="user" icon={<User />} label="Minha conta" />
        <MenuSeparator />
        <MenuSection title="Equipes">
          <MenuItem id="marketing" icon={<Users />} label="Marketing" />
          <MenuItem id="produto" icon={<Users />} label="Produto" className={team.dimmed} />
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="gerenciar" icon={<Settings2 />} label="Gerenciar equipes" />
      </Menu>
    </div>
  );
}

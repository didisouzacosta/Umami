import {
  Button,
  Column,
  Dialog,
  DialogTrigger,
  Icon,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  Popover,
  Row,
  SubmenuTrigger,
  Text,
  Tooltip,
  TooltipTrigger,
} from '@umami/react-zen';
import { Modal, ModalCloseButton } from '@/components/ds/Modal';
import {
  Check,
  ChevronRight,
  Globe,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Trash,
  User,
  Users,
} from '@/components/icons';
import { LanguageMenu } from '@/components/input/LanguageMenu';
import { MenuButton } from '@/components/input/MenuButton';
import { MobileMenuButton } from '@/components/input/MobileMenuButton';
import styles from './galeria.module.css';

export function ItensDeMenuSection() {
  return (
    <Menu selectionMode="single" selectedKeys={['claro']} className={styles.menuItems}>
      <MenuItem icon={<User />} label="Perfil" />
      <MenuItem icon={<User />} label="Perfil" data-highlighted="" />
      <MenuSection title="Conta" />
      <MenuItem icon={<Pencil />} label="Indisponível" isDisabled />
      <MenuItem id="claro" icon={<Moon />} label="Claro" />
      <MenuSeparator />
      <MenuItem icon={<Globe />} label="Idioma" showSubMenuIcon />
      <MenuItem icon={<Moon />} label="Tema" showSubMenuIcon data-highlighted="" />
      <span />
      <MenuItem icon={<Trash />} label="Excluir" data-variant="danger" />
      <MenuItem icon={<Trash />} label="Excluir" data-variant="danger" data-highlighted="" />
    </Menu>
  );
}

// Parados, para ficar lado a lado como no quadro; os que abrem de verdade estão em `MenusNaTela`.
export function MenusSection() {
  return (
    <div className={styles.menus}>
      <Menu>
        <MenuItem icon={<User />} label="Perfil" />
        <MenuItem icon={<Globe />} label="Idioma" showSubMenuIcon />
        <MenuItem icon={<Moon />} label="Tema" showSubMenuIcon data-highlighted="" />
        <MenuSeparator />
        <MenuItem icon={<LogOut />} label="Sair" data-variant="danger" />
      </Menu>
      <Menu selectionMode="single" selectedKeys={['claro']} className={styles.submenu}>
        <MenuItem id="claro" label="Claro" />
        <MenuItem id="escuro" label="Escuro" />
        <MenuItem id="sistema" label="Sistema" />
      </Menu>
      <Menu selectionMode="single" selectedKeys={['pessoal']}>
        <MenuSection title="Times">
          <MenuItem id="pessoal" icon={<User />} label="Pessoal" />
          <MenuItem id="marketing" icon={<Users />} label="Marketing" />
          <MenuItem id="agencia" icon={<Users />} label="Agência" />
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="novo" icon={<Plus />} label="Novo time" />
      </Menu>
      <Menu>
        <MenuItem icon={<Pencil />} label="Editar" />
        <MenuSeparator />
        <MenuItem icon={<Trash />} label="Excluir" data-variant="danger" data-highlighted="" />
      </Menu>
    </div>
  );
}

export function DicasEPopoverSection() {
  return (
    <div className={styles.hints}>
      <div className={styles.rail}>
        <Icon>
          <User strokeWidth={2.25} />
        </Icon>
        <Icon>
          <Users strokeWidth={2.25} />
        </Icon>
        <Icon>
          <Globe strokeWidth={2.25} />
        </Icon>
      </div>
      <div data-slot="tooltip" className={styles.hintRight}>
        Times
      </div>
      <div data-slot="tooltip" className={styles.hintTop}>
        Editar
      </div>
      <Button variant="quiet" size="icon" data-state="hover" className={styles.hintButton}>
        <Icon>
          <Pencil strokeWidth={2.25} />
        </Icon>
      </Button>
      <Button variant="outline" data-state="active" className={styles.popoverButton}>
        Compartilhar
      </Button>
      <div data-slot="popover" className={styles.popover}>
        <div data-slot="dialog">
          <div>
            <h2>Compartilhar painel</h2>
            <p>Quem tiver o link vê os números do site, sem entrar.</p>
            <Row justifyContent="flex-end" gap="2">
              <Button variant="outline" size="sm">
                Cancelar
              </Button>
              <Button variant="primary" size="sm">
                Copiar link
              </Button>
            </Row>
          </div>
        </div>
      </div>
    </div>
  );
}

export function GavetaSection() {
  return (
    <div className={styles.drawer}>
      <div data-slot="sheet" data-side="left">
        <div data-slot="sheet-header">
          <h2 data-slot="sheet-title">Menu</h2>
          <ModalCloseButton />
        </div>
        <div data-slot="sheet-body">
          <div className={styles.drawerContent}>Navegação (L5)</div>
        </div>
      </div>
    </div>
  );
}

export function IconesDeMenuSection() {
  return (
    <div className={styles.menuIcons}>
      {[Check, ChevronRight, User, Globe, Moon, LogOut, Pencil, Trash, Users, Plus].map(
        (Item, index) => (
          <Item key={index} size={16} strokeWidth={2.25} />
        ),
      )}
    </div>
  );
}

const LONGO = 'Um nome de time bem comprido, que não cabe numa linha só do menu';

function MenuDaConta() {
  return (
    <MenuTrigger>
      <Button>Menu</Button>
      <Menu>
        <MenuItem id="perfil" icon={<User />} label="Perfil" />
        <SubmenuTrigger>
          <MenuItem id="idioma" icon={<Globe />} label="Idioma" showSubMenuIcon />
          <LanguageMenu />
        </SubmenuTrigger>
        <SubmenuTrigger>
          <MenuItem id="tema" icon={<Moon />} label="Tema" showSubMenuIcon />
          <Menu selectionMode="single" selectedKeys={['claro']}>
            <MenuItem id="claro" label="Claro" />
            <MenuItem id="escuro" label="Escuro" />
          </Menu>
        </SubmenuTrigger>
        <MenuItem id="indisponivel" icon={<Pencil />} label="Indisponível" isDisabled />
        <MenuItem id="longo" icon={<Users />} label={LONGO} />
        <MenuSeparator />
        <MenuItem id="sair" icon={<LogOut />} label="Sair" data-variant="danger" />
      </Menu>
    </MenuTrigger>
  );
}

export function MenusNaTelaSection() {
  return (
    <Row gap="3" wrap="wrap">
      <MenuDaConta />
      <MenuButton>
        <MenuItem id="editar" icon={<Pencil />} label="Editar" />
        <MenuItem id="excluir" icon={<Trash />} label="Excluir" data-variant="danger" />
      </MenuButton>
      {(['top', 'right', 'bottom', 'left'] as const).map(side => (
        <TooltipTrigger key={side} delay={0}>
          <Button>{`Dica ${side}`}</Button>
          <Tooltip placement={side}>Times</Tooltip>
        </TooltipTrigger>
      ))}
      <DialogTrigger>
        <Button>Popover</Button>
        <Popover side="bottom" align="start">
          <Dialog title="Compartilhar painel">
            <Text color="muted">Quem tiver o link vê os números do site, sem entrar.</Text>
          </Dialog>
        </Popover>
      </DialogTrigger>
      <MobileMenuButton>
        <Column gap="3">Navegação</Column>
      </MobileMenuButton>
      <Modal title="Com menu dentro" size="P" trigger={<Button>Menu no modal</Button>}>
        <MenuDaConta />
      </Modal>
    </Row>
  );
}

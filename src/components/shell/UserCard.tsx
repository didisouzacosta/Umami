import { Icon } from '@umami/react-zen';
import { Avatar } from '@/components/ds/Avatar';
import { ChevronsUpDown } from '@/components/icons';
import styles from './UserCard.module.css';

/** Conteúdo do cartão do usuário (L5.2): avatar, nome, função e ⇅; recolhido, só o avatar. */
export function UserCardContent({
  name,
  role,
  isCollapsed,
}: {
  name: string;
  role: string;
  isCollapsed?: boolean;
}) {
  return (
    <>
      <Avatar name={name} />
      {!isCollapsed && (
        <>
          <span className={styles.text}>
            <span className={styles.name}>{name}</span>
            <span className={styles.role}>{role}</span>
          </span>
          <Icon size="sm" className={styles.chevron}>
            <ChevronsUpDown />
          </Icon>
        </>
      )}
    </>
  );
}

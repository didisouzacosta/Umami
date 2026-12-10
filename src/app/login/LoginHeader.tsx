import { Heading, Icon } from '@umami/react-zen';
import { Logo } from '@/components/svg';

/** Largura da coluna das telas de login (o antigo `minWidth: 300`; o zen não tem esse tamanho). */
export const LOGIN_CONTENT_WIDTH = 300;

export function LoginHeader() {
  return (
    <>
      <Icon size="lg">
        <Logo />
      </Icon>
      <Heading>umami</Heading>
    </>
  );
}

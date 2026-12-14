import { Button, type ButtonProps, Icon, LoadingButton } from '@umami/react-zen';
import { Menu, Plus } from '@/components/icons';
import styles from './galeria.module.css';

const LABEL = 'Adicionar site';

type Variant = ButtonProps['variant'];

// O "zero" da L1 é o `link` do zen (src/app/controls.css).
const ROWS: { variant: Variant; size: ButtonProps['size'] }[] = [
  { variant: 'primary', size: 'md' },
  { variant: 'primary', size: 'sm' },
  { variant: 'outline', size: 'md' },
  { variant: undefined, size: 'sm' },
  { variant: 'quiet', size: 'md' },
  { variant: 'quiet', size: 'sm' },
  { variant: 'danger', size: 'md' },
  { variant: 'danger', size: 'sm' },
  { variant: 'link', size: 'md' },
];

// `data-state` diz à comparação visual qual pseudoclasse forçar; na tela, basta usar o mouse.
const STATES = ['default', 'hover', 'active', 'focus-visible'];

export function BotaoSection() {
  return (
    <div className={styles.buttons}>
      {ROWS.flatMap(({ variant, size }) => {
        const key = `${variant}-${size}`;
        const icon = variant !== 'link' && (
          <Icon>
            <Plus />
          </Icon>
        );

        return [
          ...STATES.map(state => (
            <Button key={`${key}-${state}`} variant={variant} size={size} data-state={state}>
              {icon}
              {LABEL}
            </Button>
          )),
          <Button key={`${key}-disabled`} variant={variant} size={size} isDisabled>
            {icon}
            {LABEL}
          </Button>,
          <LoadingButton key={`${key}-loading`} variant={variant} size={size} isLoading>
            {LABEL}
          </LoadingButton>,
        ];
      })}
    </div>
  );
}

const ICON_VARIANTS: Variant[] = ['primary', 'outline', 'quiet'];
const ICON_STATES = ['default', 'hover', 'focus-visible'];

export function BotaoDeIconeSection() {
  return (
    <div className={styles.iconButtons}>
      {ICON_VARIANTS.flatMap(variant =>
        (['icon', 'icon-sm'] as const).flatMap(size => [
          ...ICON_STATES.map(state => (
            <Button
              key={`${variant}-${size}-${state}`}
              variant={variant}
              size={size}
              data-state={state}
              aria-label="Menu"
            >
              <Icon>
                <Menu />
              </Icon>
            </Button>
          )),
          <Button
            key={`${variant}-${size}-disabled`}
            variant={variant}
            size={size}
            isDisabled
            aria-label="Menu"
          >
            <Icon>
              <Menu />
            </Icon>
          </Button>,
        ]),
      )}
    </div>
  );
}

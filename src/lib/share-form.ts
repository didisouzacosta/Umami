// Regras do formulário do link do site (E3.4.2). A tela só desenha; o que vai para a API sai daqui.
import { SHARE_NAV_ITEMS } from '@/app/(main)/websites/[websiteId]/settings/constants';

export type ThemeMode = 'light' | 'dark' | 'system';

/** Os 14 ids das seções que o link pode liberar, na ordem de `SHARE_NAV_ITEMS`. */
export const SHARE_SECTION_IDS: string[] = SHARE_NAV_ITEMS.flatMap(section =>
  section.items.map(item => item.id),
);

/** Seções que um link novo já libera. */
const DEFAULT_SECTIONS = ['overview', 'events'];

export type ShareFormValues = {
  name?: string;
  allowFilter?: boolean;
  theme?: string;
  [sectionId: string]: unknown;
};

type Share = { name?: string; parameters?: Record<string, any> } | null | undefined;

/** Valores do formulário: os do link, ou os padrões de um link novo. */
export function getShareFormDefaults(share?: Share): Record<string, any> {
  const parameters = share?.parameters ?? {};
  const values: Record<string, any> = {
    name: share?.name || '',
    allowFilter: parameters.allowFilter ?? true,
    theme: parameters.theme || 'system',
  };

  for (const id of SHARE_SECTION_IDS) {
    values[id] = parameters[id] ?? DEFAULT_SECTIONS.includes(id);
  }

  return values;
}

/** Os parâmetros gravados: toda seção como boolean, filtros ligados por padrão e "system" vazio. */
export function getShareParameters(values: ShareFormValues) {
  const parameters: Record<string, boolean | string | undefined> = {};

  for (const id of SHARE_SECTION_IDS) {
    parameters[id] = values[id] === true;
  }
  parameters.allowFilter = values.allowFilter ?? true;
  parameters.theme = values.theme === 'light' || values.theme === 'dark' ? values.theme : undefined;

  return parameters;
}

/** "Salvar" fica desabilitado sem nome ou sem nenhuma seção marcada. */
export function isShareFormIncomplete(values: ShareFormValues) {
  return !values.name || !SHARE_SECTION_IDS.some(id => values[id] === true);
}

/** As opções do seletor de tema, na ordem do segmentado. */
export function getThemeModes(includeSystem = false): ThemeMode[] {
  return includeSystem ? ['system', 'light', 'dark'] : ['light', 'dark'];
}

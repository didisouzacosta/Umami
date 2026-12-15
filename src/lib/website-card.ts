import { messages } from '@/components/messages';

/** O `t` do `useMessages` (next-intl). */
type Translate = (key: string, values?: Record<string, string | number>) => string;

/**
 * "2.418 visitantes em 7 dias" / "Nenhum visitante em 7 dias" do cartão de site (L7.1). O plural e o
 * milhar vêm do idioma. Sem dados do gráfico conta zero, como o total da tabela.
 */
export function getWebsiteVisitorsText(t: Translate, total?: number | null) {
  return t(messages.websiteVisitors7Days, { count: total ?? 0 });
}

/** "Criado há 3 meses": a distância é a do `DateDistance` (date-fns, com o sufixo do idioma). */
export function getWebsiteCreatedText(t: Translate, distance: string) {
  return t(messages.websiteCreated, { distance });
}

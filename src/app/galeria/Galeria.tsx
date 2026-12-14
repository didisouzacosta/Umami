'use client';
// Galeria de desenvolvimento: os componentes da E0 nos estados da L1, na mesma grade dos quadros
// de design/l1-componentes/. `scripts/visual-compare.mjs --suite componentes` a compara com eles.
// Fora do app: sem i18n, e só o `next dev` a serve (page.dev.tsx).
import { ThemeButton } from '@umami/react-zen';
import type { ReactNode } from 'react';
import {
  AlertaSection,
  AvisoDeAtualizacaoSection,
  ToastNaTelaSection,
  ToastSection,
} from './avisos';
import { BotaoDeIconeSection, BotaoSection } from './botoes';
import { CampoDeFormularioSection, CampoSection, MultiSelectSection } from './campos';
import { BarraDeMetricasSection, CartaoSection, MetricaSection, VariacaoSection } from './cartoes';
import { ErroSection, EstadosVaziosSection, SkeletonSection } from './estados';
import styles from './galeria.module.css';
import { PaletaSection, SeriesSection, TooltipSection } from './graficos';
import {
  AvatarDeSessaoSection,
  AvatarSection,
  LuzDeStatusSection,
  SeloSection,
  TagSection,
} from './indicadores';
import { AbasSection, LinhaDeListaSection, ListaSection, RotuloEValorSection } from './listas';
import { CheckboxSection, SegmentadoSection, SegmentoSection, SwitchSection } from './selecao';
import {
  CartaoDeLinhaSection,
  OrdenacaoSection,
  TabelaSection,
  TrocaDeVisaoSection,
} from './tabelas';

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{title}</h2>
      <div data-gallery={id}>{children}</div>
    </section>
  );
}

export function Galeria() {
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.heading}>Galeria de componentes</h1>
        <ThemeButton aria-label="Trocar tema" />
      </header>
      <Section id="botao" title="Botão">
        <BotaoSection />
      </Section>
      <Section id="botao-de-icone" title="Botão de ícone">
        <BotaoDeIconeSection />
      </Section>
      <Section id="campo" title="Campo">
        <CampoSection />
      </Section>
      <Section id="campo-de-formulario" title="Campo de formulário">
        <CampoDeFormularioSection />
      </Section>
      <Section id="selecao-multipla" title="Seleção múltipla, ao lado do select">
        <MultiSelectSection />
      </Section>
      <Section id="checkbox" title="Checkbox">
        <CheckboxSection />
      </Section>
      <Section id="switch" title="Switch">
        <SwitchSection />
      </Section>
      <Section id="segmento" title="Segmento">
        <SegmentoSection />
      </Section>
      <Section id="segmentado" title="Segmentado">
        <SegmentadoSection />
      </Section>
      <Section id="selo" title="Selo">
        <SeloSection />
      </Section>
      <Section id="tag" title="Tag">
        <TagSection />
      </Section>
      <Section id="luz-de-status" title="Luz de status">
        <LuzDeStatusSection />
      </Section>
      <Section id="avatar" title="Avatar">
        <AvatarSection />
      </Section>
      <Section id="avatar-de-sessao" title="Avatar de sessão">
        <AvatarDeSessaoSection />
      </Section>
      <Section id="variacao" title="Variação">
        <VariacaoSection />
      </Section>
      <Section id="cartao" title="Cartão">
        <CartaoSection />
      </Section>
      <Section id="cartao-de-metrica" title="Cartão de métrica">
        <MetricaSection />
      </Section>
      <Section id="barra-de-metricas" title="Barra de métricas">
        <BarraDeMetricasSection />
      </Section>
      <Section id="ordenacao" title="Ordenação">
        <OrdenacaoSection />
      </Section>
      <Section id="troca-de-visao" title="Troca de visão">
        <TrocaDeVisaoSection />
      </Section>
      <Section id="tabela" title="Tabela e paginação">
        <TabelaSection />
      </Section>
      <Section id="cartao-de-linha" title="Cartão de linha">
        <CartaoDeLinhaSection />
      </Section>
      <Section id="linha-de-lista" title="Linha de lista">
        <LinhaDeListaSection />
      </Section>
      <Section id="lista" title="Lista do painel">
        <ListaSection />
      </Section>
      <Section id="abas" title="Abas">
        <AbasSection />
      </Section>
      <Section id="rotulo-e-valor" title="Rótulo e valor">
        <RotuloEValorSection />
      </Section>
      <Section id="estados-vazios" title="Estados vazios">
        <EstadosVaziosSection />
      </Section>
      <Section id="skeleton" title="Skeleton">
        <SkeletonSection />
      </Section>
      <Section id="erro" title="Erro ao carregar e skeleton em cartões">
        <ErroSection />
      </Section>
      <Section id="alerta" title="Alerta">
        <AlertaSection />
      </Section>
      <Section id="aviso-de-atualizacao" title="Aviso de atualização">
        <AvisoDeAtualizacaoSection />
      </Section>
      <Section id="toast" title="Toast">
        <ToastSection />
      </Section>
      <Section id="toast-na-tela" title="Toast na tela">
        <ToastNaTelaSection />
      </Section>
      <Section id="paleta-dos-graficos" title="Paleta dos gráficos">
        <PaletaSection />
      </Section>
      <Section id="tooltip-dos-graficos" title="Tooltip dos gráficos">
        <TooltipSection />
      </Section>
      <Section id="series" title="Treze séries, texto longo e tema ao vivo">
        <SeriesSection />
      </Section>
    </main>
  );
}

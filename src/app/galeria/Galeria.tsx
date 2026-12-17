'use client';
// Galeria de desenvolvimento: os componentes da E0 nos estados da L1, na mesma grade dos quadros
// de design/l1-componentes/. `scripts/visual-compare.mjs --suite componentes` a compara com eles.
// Fora do app: sem i18n, e só o `next dev` a serve (page.dev.tsx).
import { ThemeButton } from '@umami/react-zen';
import type { ReactNode } from 'react';
import {
  PainelDeAutenticacaoEstreitoSection,
  PainelDeAutenticacaoNaTelaSection,
  PainelDeAutenticacaoSection,
} from './autenticacao';
import {
  AlertaSection,
  AvisoDeAtualizacaoSection,
  AvisoDeVersaoSection,
  ToastNaTelaSection,
  ToastSection,
} from './avisos';
import { BotaoDeIconeSection, BotaoSection } from './botoes';
import { CampoDeFormularioSection, CampoSection, MultiSelectSection } from './campos';
import {
  AtualizandoSection,
  BarraAtualizandoSection,
  BarraCarregandoSection,
  BarraComSelecaoSection,
  BarraDeMetricasSection,
  BarraNoCelularSection,
  BarraSemComparacaoSection,
  CartaoSection,
  MetricaSection,
  VariacaoSection,
} from './cartoes';
import {
  BlocoDeCodigoSection,
  PassoDeConexaoSection,
  ValorCopiavelComRotuloSection,
  ValorCopiavelSection,
} from './conexoes';
import {
  ConfirmacaoAbertaSection,
  ConfirmacaoEnviandoSection,
  ConfirmacaoNaTelaSection,
  ConfirmacaoNoCelularSection,
  ConfirmacaoSection,
} from './confirmacoes';
import {
  BarrasHorizontaisSection,
  MinigraficoCarregandoSection,
  MinigraficoSection,
  RoscaLimitesSection,
  RoscaSection,
  TrafegoSemanalCarregandoSection,
  TrafegoSemanalNoCelularSection,
  TrafegoSemanalSection,
} from './distribuicao';
import {
  ErroNaPaginaSection,
  ErroSection,
  ErroSemCodigoSection,
  EstadosVaziosSection,
  SkeletonSection,
} from './estados';
import {
  ChipsLongosSection,
  ChipsNoCelularSection,
  ChipsSection,
  ModalDeFiltrosCheioSection,
  ModalDeFiltrosNoCelularSection,
  ModalDeFiltrosSection,
} from './filtros';
import styles from './galeria.module.css';
import {
  ComparacaoSection,
  EstadosDoGraficoSection,
  GraficoPrincipalSection,
  PaletaSection,
  SeriesSection,
  TooltipSection,
} from './graficos';
import {
  AvatarDeSessaoSection,
  AvatarSection,
  IndicadorOnlineNoCelularSection,
  IndicadorOnlineSection,
  LuzDeStatusSection,
  SeloSection,
  TagSection,
} from './indicadores';
import { AbasSection, LinhaDeListaSection, ListaSection, RotuloEValorSection } from './listas';
import { MapaAoVivoSection, MapaCarregandoSection, MapaCompactoSection, MapaSection } from './mapa';
import {
  DicasEPopoverSection,
  GavetaSection,
  IconesDeMenuSection,
  ItensDeMenuSection,
  MenusNaTelaSection,
  MenusSection,
} from './menus';
import {
  BarraDeProgressoSection,
  ModalAbertoSection,
  ModalCabecalhoSection,
  ModalComProgressoSection,
  ModalCompactoCabecalhoSection,
  ModalCompactoRodapeInteiroSection,
  ModalCompactoRodapeSection,
  ModalEnviandoSection,
  ModalErroSection,
  ModalNoFundoSection,
  ModalRodapeSection,
  ModalSection,
  ModalTelaCheiaSection,
  PainelInferiorNaTelaSection,
  PainelInferiorSection,
} from './modais';
import {
  EventosDaLinhaDoTempoSection,
  LinhaDeVisitanteSection,
  MapaOnlineNoCelularSection,
  MapaOnlineSection,
  MarcadorOnlineSection,
  OnlineAoVivoSection,
  PainelOnlineNoCelularSection,
  PainelOnlineSection,
} from './online';
import {
  CalendarioSection,
  PeriodoCompactoSection,
  PeriodoNaTelaSection,
  PeriodoPersonalizadoNoCelularSection,
  PeriodoPersonalizadoSection,
  PeriodoSection,
} from './periodo';
import { CheckboxSection, SegmentadoSection, SegmentoSection, SwitchSection } from './selecao';
import {
  CartaoDeLinhaSection,
  OrdenacaoSection,
  TabelaSection,
  TrocaDeVisaoSection,
} from './tabelas';
import { CartaoDoUsuarioSection, MenuDoTimeSection, MenuDoUsuarioSection } from './usuario';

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
      <Section id="barra-sem-comparacao" title="Barra de métricas sem comparação">
        <BarraSemComparacaoSection />
      </Section>
      <Section id="barra-com-selecao" title="Barra de métricas com seleção">
        <BarraComSelecaoSection />
      </Section>
      <Section id="barra-carregando" title="Barra de métricas carregando">
        <BarraCarregandoSection />
      </Section>
      <Section id="barra-atualizando" title="Barra de métricas atualizando">
        <BarraAtualizandoSection />
      </Section>
      <Section id="barra-no-celular" title="Barra de métricas no celular">
        <BarraNoCelularSection />
      </Section>
      <Section id="atualizando" title="Lista atualizando, primeira carga e erro">
        <AtualizandoSection />
      </Section>
      <Section id="indicador-online" title="Indicador online">
        <IndicadorOnlineSection />
      </Section>
      <Section id="indicador-online-hover" title="Indicador online em hover">
        <IndicadorOnlineSection state="hover" />
      </Section>
      <Section id="indicador-online-no-celular" title="Indicador online no celular">
        <IndicadorOnlineNoCelularSection />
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
      <Section id="erro-na-pagina" title="Erro numa página">
        <ErroNaPaginaSection />
      </Section>
      <Section id="erro-sem-codigo" title="Erro inesperado e erro no conteúdo">
        <ErroSemCodigoSection />
      </Section>
      <Section id="modal" title="Modal">
        <ModalSection />
      </Section>
      <Section id="modal-no-fundo" title="Modal sobre o fundo">
        <ModalNoFundoSection />
      </Section>
      <Section id="barra-de-progresso" title="Barra de progresso">
        <BarraDeProgressoSection />
      </Section>
      <Section id="modal-enviando" title="Modal enviando">
        <ModalEnviandoSection />
      </Section>
      <Section id="modal-com-erro" title="Modal com erro">
        <ModalErroSection />
      </Section>
      <Section id="modal-com-progresso" title="Modal com progresso">
        <ModalComProgressoSection />
      </Section>
      <Section id="painel-inferior" title="Painel inferior">
        <PainelInferiorSection />
      </Section>
      <Section id="painel-inferior-na-tela" title="Painel inferior na tela">
        <PainelInferiorNaTelaSection />
      </Section>
      <Section id="modal-tela-cheia" title="Modal em tela cheia no celular">
        <ModalTelaCheiaSection />
      </Section>
      <Section id="modal-cabecalho" title="Modal com controle no cabeçalho">
        <ModalCabecalhoSection />
      </Section>
      <Section id="modal-rodape" title="Modal com botão à esquerda">
        <ModalRodapeSection />
      </Section>
      <Section id="modal-compacto-cabecalho" title="Tela cheia por opção: cabeçalho">
        <ModalCompactoCabecalhoSection />
      </Section>
      <Section id="modal-compacto-rodape" title="Tela cheia por opção: rodapé">
        <ModalCompactoRodapeSection />
      </Section>
      <Section
        id="modal-compacto-rodape-inteiro"
        title="Tela cheia por opção: rodapé na largura toda"
      >
        <ModalCompactoRodapeInteiroSection />
      </Section>
      <Section id="modal-aberto" title="Modal aberto">
        <ModalAbertoSection />
      </Section>
      <Section id="confirmacao" title="Confirmação">
        <ConfirmacaoSection />
      </Section>
      <Section id="confirmacao-enviando" title="Confirmação enviando">
        <ConfirmacaoEnviandoSection />
      </Section>
      <Section id="confirmacao-no-celular" title="Confirmação no celular">
        <ConfirmacaoNoCelularSection />
      </Section>
      <Section id="confirmacao-na-tela" title="Confirmação na tela do celular">
        <ConfirmacaoNaTelaSection />
      </Section>
      <Section id="confirmacao-aberta" title="Confirmação aberta">
        <ConfirmacaoAbertaSection />
      </Section>
      <Section id="alerta" title="Alerta">
        <AlertaSection />
      </Section>
      <Section id="aviso-de-atualizacao" title="Aviso de atualização">
        <AvisoDeAtualizacaoSection />
      </Section>
      <Section id="aviso-de-versao" title="Aviso de nova versão">
        <AvisoDeVersaoSection />
      </Section>
      <Section id="toast" title="Toast">
        <ToastSection />
      </Section>
      <Section id="toast-na-tela" title="Toast na tela">
        <ToastNaTelaSection />
      </Section>
      <Section id="valor-copiavel" title="Valor copiável">
        <ValorCopiavelSection />
      </Section>
      <Section id="valor-copiavel-com-rotulo" title="Valor copiável com rótulo">
        <ValorCopiavelComRotuloSection />
      </Section>
      <Section id="bloco-de-codigo" title="Bloco de código">
        <BlocoDeCodigoSection />
      </Section>
      <Section id="passo-de-conexao" title="Passo de conexão">
        <PassoDeConexaoSection />
      </Section>
      <Section id="itens-de-menu" title="Itens de menu">
        <ItensDeMenuSection />
      </Section>
      <Section id="menus" title="Menus">
        <MenusSection />
      </Section>
      <Section id="tooltip-e-popover" title="Tooltip e popover">
        <DicasEPopoverSection />
      </Section>
      <Section id="gaveta" title="Gaveta">
        <GavetaSection />
      </Section>
      <Section id="icones-de-menu" title="Ícones de menu">
        <IconesDeMenuSection />
      </Section>
      <Section id="menus-na-tela" title="Menus, tooltip, popover e gaveta na tela">
        <MenusNaTelaSection />
      </Section>
      <Section id="cartao-do-usuario" title="Cartão do usuário">
        <CartaoDoUsuarioSection />
      </Section>
      <Section id="menu-do-usuario" title="Menu do usuário">
        <MenuDoUsuarioSection />
      </Section>
      <Section id="menu-do-time" title="Menu do time">
        <MenuDoTimeSection />
      </Section>
      <Section id="paleta-dos-graficos" title="Paleta dos gráficos">
        <PaletaSection />
      </Section>
      <Section id="tooltip-dos-graficos" title="Tooltip dos gráficos">
        <TooltipSection />
      </Section>
      <Section id="grafico-principal" title="Gráfico principal">
        <GraficoPrincipalSection />
      </Section>
      <Section id="comparacao" title="Comparação">
        <ComparacaoSection />
      </Section>
      <Section id="estados-do-grafico" title="Gráfico carregando e vazio">
        <EstadosDoGraficoSection />
      </Section>
      <Section id="chips-de-filtro" title="Chips de filtro">
        <ChipsSection />
      </Section>
      <Section id="chips-de-filtro-no-celular" title="Chips de filtro no celular">
        <ChipsNoCelularSection />
      </Section>
      <Section id="chips-de-filtro-longos" title="Chips com texto longo e Excluir rejeição">
        <ChipsLongosSection />
      </Section>
      <Section id="modal-de-filtros" title="Modal de filtros">
        <ModalDeFiltrosSection />
      </Section>
      <Section id="modal-de-filtros-no-celular" title="Modal de filtros no celular">
        <ModalDeFiltrosNoCelularSection />
      </Section>
      <Section id="modal-de-filtros-cheio" title="Modal com muitos filtros">
        <ModalDeFiltrosCheioSection />
      </Section>
      <Section id="series" title="Treze séries, texto longo e tema ao vivo">
        <SeriesSection />
      </Section>
      <Section id="rosca" title="Rosca">
        <RoscaSection />
      </Section>
      <Section id="rosca-limites" title="Rosca com muitos itens, uma fatia e a lista ao lado">
        <RoscaLimitesSection />
      </Section>
      <Section id="barras-horizontais" title="Barras horizontais">
        <BarrasHorizontaisSection />
      </Section>
      <Section id="minigrafico" title="Minigráfico">
        <MinigraficoSection />
      </Section>
      <Section id="minigrafico-em-queda" title="Minigráfico em queda">
        <MinigraficoSection falling />
      </Section>
      <Section id="minigrafico-carregando" title="Minigráfico carregando">
        <MinigraficoCarregandoSection />
      </Section>
      <Section id="trafego-semanal" title="Tráfego semanal">
        <TrafegoSemanalSection />
      </Section>
      <Section id="trafego-semanal-no-celular" title="Tráfego semanal no celular">
        <TrafegoSemanalNoCelularSection />
      </Section>
      <Section id="trafego-semanal-carregando" title="Tráfego semanal carregando">
        <TrafegoSemanalCarregandoSection />
      </Section>
      <Section id="mapa" title="Mapa de pontos">
        <MapaSection />
      </Section>
      <Section id="mapa-compacto" title="Mapa de pontos no celular">
        <MapaCompactoSection />
      </Section>
      <Section id="mapa-carregando" title="Mapa carregando">
        <MapaCarregandoSection />
      </Section>
      <Section id="mapa-ao-vivo" title="Mapa com ponteiro, toque e sem dados">
        <MapaAoVivoSection />
      </Section>
      <Section id="mapa-online" title="Mapa no modo Online agora">
        <MapaOnlineSection />
      </Section>
      <Section id="painel-online" title="Painel Online agora">
        <PainelOnlineSection />
      </Section>
      <Section id="marcador-online" title="Marcador online: P, M, G e hover">
        <MarcadorOnlineSection />
      </Section>
      <Section
        id="linha-de-visitante-online"
        title="Linha de visitante online: padrão, hover e aberta"
      >
        <LinhaDeVisitanteSection />
      </Section>
      <Section id="evento-na-linha-do-tempo" title="Evento na linha do tempo">
        <EventosDaLinhaDoTempoSection />
      </Section>
      <Section id="mapa-online-no-celular" title="Mapa no modo Online agora no celular">
        <MapaOnlineNoCelularSection />
      </Section>
      <Section id="painel-online-no-celular" title="Painel Online agora no celular">
        <PainelOnlineNoCelularSection />
      </Section>
      <Section
        id="online-ao-vivo"
        title="Online agora: marcador filtra, visitante abre, ninguém online"
      >
        <OnlineAoVivoSection />
      </Section>
      <Section id="periodo" title="Seletor de período">
        <PeriodoSection />
      </Section>
      <Section id="periodo-compacto" title="Seletor de período no celular">
        <PeriodoCompactoSection />
      </Section>
      <Section id="periodo-na-tela" title="Seletor de período na tela">
        <PeriodoNaTelaSection />
      </Section>
      <Section id="calendario" title="Calendário">
        <CalendarioSection />
      </Section>
      <Section id="periodo-personalizado" title="Período personalizado">
        <PeriodoPersonalizadoSection />
      </Section>
      <Section id="periodo-personalizado-no-celular" title="Período personalizado no celular">
        <PeriodoPersonalizadoNoCelularSection />
      </Section>
      <Section id="painel-de-autenticacao" title="Painel de autenticação">
        <PainelDeAutenticacaoSection />
      </Section>
      <Section id="painel-de-autenticacao-na-tela" title="Painel de autenticação na tela de 1440">
        <PainelDeAutenticacaoNaTelaSection />
      </Section>
      <Section id="painel-de-autenticacao-estreito" title="Painel de autenticação na tela de 1024">
        <PainelDeAutenticacaoEstreitoSection />
      </Section>
    </main>
  );
}

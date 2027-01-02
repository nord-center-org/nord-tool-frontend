import { lazy, Suspense, type ReactNode } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router";
import Layout from "@/react-app/components/Layout";
import HomePage from "@/react-app/pages/Home";
import { ObraProvider } from "@/react-app/hooks/useObra";
import ConcretagemInProgress from "@/react-app/components/Placeholder";
import LoginPage from "@/react-app/pages/Login";
import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import RotaProtegida from "@/react-app/components/RotaProtegida";
import VoltarSobreposicao from "@/react-app/components/VoltarSobreposicao";
import NavegacaoEntradaGlobal from "@/react-app/components/NavegacaoEntradaGlobal";
import { VigiaClipboardExe } from "@/react-app/components/CapturaClipboardExe";
import AuthProvider from "@/react-app/components/AuthProvider";
import ArquivoSoltoNoEditor from "@/react-app/components/ArquivoSoltoNoEditor";
import TemaProvider from "@/react-app/components/tema/TemaProvider";
import ErrorBoundary from "@/react-app/components/ErrorBoundary";

/** Telas carregadas só quando abertas: o arquivo principal fica com o login, o início e o layout (etapa 307 do NordGames). */
const EntregaPage = lazy(() => import("@/react-app/pages/Entrega"));
const SettingsPage = lazy(() => import("@/react-app/pages/Settings"));
const CreditosPage = lazy(() => import("@/react-app/pages/Creditos"));
const CronogramaPage = lazy(() => import("@/react-app/pages/Cronograma_semanal"));
const ControleChavesPage = lazy(() => import("@/react-app/pages/Controle_de_chaves"));
const DaviJobPage = lazy(() => import("@/react-app/pages/DaviJob"));
const CasamentoPage = lazy(() => import("@/react-app/pages/Casamento"));
const CaixinhaPage = lazy(() => import("@/react-app/pages/Caixinha"));
const MedicoesPage = lazy(() => import("@/react-app/pages/Medicoes"));
const CadastroPage = lazy(() => import("@/react-app/pages/Cadastro"));
const EsqueciSenhaPage = lazy(() => import("@/react-app/pages/EsqueciSenha"));
const RedefinirSenhaPage = lazy(() => import("@/react-app/pages/RedefinirSenha"));
const ConfirmarEmailPage = lazy(() => import("@/react-app/pages/ConfirmarEmail"));
const FinanceiroPage = lazy(() => import("@/react-app/pages/Financeiro"));
const RelatorioFotograficoPage = lazy(() => import("@/react-app/pages/RelatorioFotografico"));
const MapeamentosPage = lazy(() => import("@/react-app/pages/Mapeamentos"));
const TreinosPage = lazy(() => import("@/react-app/pages/Treinos"));
const LugiaPage = lazy(() => import("@/react-app/pages/Lugia"));
const AlterarSenhaPage = lazy(() => import("@/react-app/pages/AlterarSenha"));
const AlterarEmailPage = lazy(() => import("@/react-app/pages/AlterarEmail"));
const MeusDadosPage = lazy(() => import("@/react-app/pages/MeusDados"));
const MeuComputadorPage = lazy(() => import("@/react-app/pages/MeuComputador"));
const MeuAvatarPage = lazy(() => import("@/react-app/pages/MeuAvatar"));

/** Escadinha 3D carrega three.js: fica num pedaço separado, baixado só quando a tela abre. */
const MeuAvatarEstudio = lazy(() => import("@/react-app/pages/MeuAvatarEstudio"));

function EditorAvatarPadrao() {
  const modo = useExibicaoAvatar();
  return <Navigate to={modo === "2d" ? "/conta/avatar/classico" : "/conta/avatar/estudio-3d"} replace />;
}
const Escadinha = lazy(() => import("@/react-app/pages/Escadinha"));
const CentralEquipe = lazy(() => import("@/react-app/pages/CentralEquipe"));
const Sac = lazy(() => import("@/react-app/pages/Sac"));
const Placas = lazy(() => import("@/react-app/pages/Placas"));
const DiarioObra = lazy(() => import("@/react-app/pages/DiarioObra"));
const BlocoNotas = lazy(() => import("@/react-app/pages/BlocoNotas"));
const Cubicagem = lazy(() => import("@/react-app/pages/Cubicagem"));
// App 11.0: página da câmera ao vivo que o serviço do app abre fora da tela (sem menu nem layout).
const CameraServico = lazy(() => import("@/react-app/pages/CameraServico"));
const LoteCeramica = lazy(() => import("@/react-app/pages/LoteCeramica"));
const Treinamentos = lazy(() => import("@/react-app/pages/Treinamentos"));
const Academico = lazy(() => import("@/react-app/pages/Academico"));
const Projetos = lazy(() => import("@/react-app/pages/Projetos"));
const Fvs = lazy(() => import("@/react-app/pages/Fvs"));
const Pendencias = lazy(() => import("@/react-app/pages/Pendencias"));
const Games = lazy(() => import("@/react-app/pages/Games"));
const GamesControle = lazy(() => import("@/react-app/pages/GamesControle"));
const Repertorio = lazy(() => import("@/react-app/pages/Repertorio"));
const Marketing = lazy(() => import("@/react-app/pages/Marketing"));
const MarketingConectar = lazy(() => import("@/react-app/pages/MarketingConectar"));
const MapasMentais = lazy(() => import("@/react-app/pages/MapasMentais"));
const FerramentaEditorPdf = lazy(() => import("@/react-app/pages/FerramentaEditorPdf"));
const FerramentaCaixaPdf = lazy(() => import("@/react-app/pages/FerramentaCaixaPdf"));
const FerramentaColarLimpo = lazy(() => import("@/react-app/pages/FerramentaColarLimpo"));
const FerramentaEditorCodigo = lazy(() => import("@/react-app/pages/FerramentaEditorCodigo"));
const FerramentaCsvSql = lazy(() => import("@/react-app/pages/FerramentaCsvSql"));
const FerramentaPerifericos = lazy(() => import("@/react-app/pages/FerramentaPerifericos"));
const FerramentaProcessos = lazy(() => import("@/react-app/pages/FerramentaProcessos"));
const FerramentaMonitores = lazy(() => import("@/react-app/pages/FerramentaMonitores"));
const FerramentaIntegracoes = lazy(() => import("@/react-app/pages/FerramentaIntegracoes"));
const FerramentaPerfis = lazy(() => import("@/react-app/pages/FerramentaPerfis"));
const FerramentaProjetos = lazy(() => import("@/react-app/pages/FerramentaProjetos"));
const FerramentaSoNordtool = lazy(() => import("@/react-app/pages/FerramentaSoNordtool"));
const FerramentaVelocidadeDisco = lazy(() => import("@/react-app/pages/FerramentaVelocidadeDisco"));
const FerramentaLimpeza = lazy(() => import("@/react-app/pages/FerramentaLimpeza"));
const FerramentaDesinstalador = lazy(() => import("@/react-app/pages/FerramentaDesinstalador"));
const FerramentaInicializacao = lazy(() => import("@/react-app/pages/FerramentaInicializacao"));
const FerramentaAjustesWindows = lazy(() => import("@/react-app/pages/FerramentaAjustesWindows"));
const FerramentaZonasJanela = lazy(() => import("@/react-app/pages/FerramentaZonasJanela"));
const FerramentaEnergia = lazy(() => import("@/react-app/pages/FerramentaEnergia"));
const FerramentaAtalhosAcoes = lazy(() => import("@/react-app/pages/FerramentaAtalhosAcoes"));
const FerramentaMacros = lazy(() => import("@/react-app/pages/FerramentaMacros"));
const FerramentaRemapearTeclado = lazy(() => import("@/react-app/pages/FerramentaRemapearTeclado"));
const FerramentaBotoesMouse = lazy(() => import("@/react-app/pages/FerramentaBotoesMouse"));
const FerramentaDock = lazy(() => import("@/react-app/pages/FerramentaDock"));
const DockMesa = lazy(() => import("@/react-app/pages/DockMesa"));
const FerramentaAutoClick = lazy(() => import("@/react-app/pages/FerramentaAutoClick"));
const FerramentaClipboard = lazy(() => import("@/react-app/pages/FerramentaClipboard"));
const FerramentaWidgets = lazy(() => import("@/react-app/pages/FerramentaWidgets"));
const WidgetsMesa = lazy(() => import("@/react-app/pages/WidgetsMesa"));
const FerramentaEditorImagem = lazy(() => import("@/react-app/pages/FerramentaEditorImagem"));
const FerramentaEditorVideo = lazy(() => import("@/react-app/pages/FerramentaEditorVideo"));
const FerramentaEditorAudio = lazy(() => import("@/react-app/pages/FerramentaEditorAudio"));
const FerramentaDesign = lazy(() => import("@/react-app/pages/FerramentaDesign"));
const FerramentaExplorador = lazy(() => import("@/react-app/pages/FerramentaExplorador"));
const FerramentaAnalisador = lazy(() => import("@/react-app/pages/FerramentaAnalisador"));
const FerramentaHardware = lazy(() => import("@/react-app/pages/FerramentaHardware"));
const FerramentaSaudePc = lazy(() => import("@/react-app/pages/FerramentaSaudePc"));
const FerramentaWifi = lazy(() => import("@/react-app/pages/FerramentaWifi"));
const FerramentaTopo = lazy(() => import("@/react-app/pages/FerramentaTopo"));
const FerramentaRede = lazy(() => import("@/react-app/pages/FerramentaRede"));
const FerramentaVisualizadorOffice = lazy(() => import("@/react-app/pages/FerramentaVisualizadorOffice"));
const FerramentaVisualizadorDxf = lazy(() => import("@/react-app/pages/FerramentaVisualizadorDxf"));
const FerramentaVisualizadorIfc = lazy(() => import("@/react-app/pages/FerramentaVisualizadorIfc"));
const FerramentaPlayerEstudo = lazy(() => import("@/react-app/pages/FerramentaPlayerEstudo"));
const FerramentaPlayerMidia = lazy(() => import("@/react-app/pages/FerramentaPlayerMidia"));
const FerramentaCapturaAnotada = lazy(() => import("@/react-app/pages/FerramentaCapturaAnotada"));
const FerramentaGravacaoTela = lazy(() => import("@/react-app/pages/FerramentaGravacaoTela"));
const FerramentaCatalogoIso = lazy(() => import("@/react-app/pages/FerramentaCatalogoIso"));

/** Telas públicas (cadastro, senha, e-mail): aviso simples enquanto o pedaço chega, em vez de tela em branco. */
function CarregandoPublica() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p role="status" className="text-sm font-medium text-slate-600">Carregando…</p>
    </div>
  );
}

/** Limite de erro fora do layout: cobre as telas públicas; limpa o erro quando a rota muda. */
function LimiteDasRotas({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

function CarregandoTela() {
  const { pathname } = useLocation();
  // Games e Repertório mantêm o fundo escuro mesmo com o tema geral claro.
  const fundoEscuro = pathname.startsWith("/gestao/games") || pathname.startsWith("/gestao/repertorio");
  const bloco = fundoEscuro ? "rounded-md bg-slate-700" : "rounded-md bg-slate-200";
  const painel = fundoEscuro ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white";

  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-4">
      <p role="status" className={`mb-4 text-sm font-medium ${fundoEscuro ? "text-slate-300" : "text-slate-600"}`}>
        Carregando módulo…
      </p>
      <div aria-hidden="true" className="space-y-4 animate-[pulse_2s_ease-in-out_2]">
        <div className={`space-y-3 rounded-2xl border p-5 sm:p-6 ${painel}`}>
          <div className={`h-6 w-2/3 max-w-64 ${bloco}`} />
          <div className={`h-3 w-4/5 max-w-96 ${bloco}`} />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[0, 1].map((cartao) => (
            <div key={cartao} className={`space-y-3 rounded-2xl border p-5 sm:p-6 ${painel}`}>
              <div className={`mb-5 h-4 w-1/2 ${bloco}`} />
              <div className={`h-3 w-full ${bloco}`} />
              <div className={`h-3 w-4/5 ${bloco}`} />
              <div className={`h-3 w-3/5 ${bloco}`} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <VoltarSobreposicao />
        <NavegacaoEntradaGlobal />
        <TemaProvider>
        <ArquivoSoltoNoEditor />
        <VigiaClipboardExe />
        <LimiteDasRotas>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<Suspense fallback={<CarregandoPublica />}><CadastroPage /></Suspense>} />
          <Route path="/esqueci-senha" element={<Suspense fallback={<CarregandoPublica />}><EsqueciSenhaPage /></Suspense>} />
          <Route path="/redefinir-senha" element={<Suspense fallback={<CarregandoPublica />}><RedefinirSenhaPage /></Suspense>} />
          <Route path="/confirmar-email" element={<Suspense fallback={<CarregandoPublica />}><ConfirmarEmailPage /></Suspense>} />
          <Route path="/camera-servico" element={<Suspense fallback={null}><CameraServico /></Suspense>} />
          <Route path="/widgets-mesa" element={<Suspense fallback={null}><WidgetsMesa /></Suspense>} />
          <Route path="/dock-mesa" element={<Suspense fallback={null}><DockMesa /></Suspense>} />
          <Route path="/" element={<RotaProtegida><ObraProvider><Layout /></ObraProvider></RotaProtegida>}>
            <Route index element={<HomePage />} />
            <Route path="central-equipe" element={<Suspense fallback={<CarregandoTela />}><CentralEquipe /></Suspense>} />
            {/* Entrega numa tela só; os endereços antigos continuam funcionando. */}
            <Route path="entrega" element={<Suspense fallback={<CarregandoTela />}><EntregaPage /></Suspense>} />
            <Route path="entregas" element={<Navigate to="/entrega?vista=agenda" replace />} />
            <Route path="apartamentos" element={<Navigate to="/entrega?vista=tabela" replace />} />
            <Route path="database" element={<Navigate to="/entrega?vista=tabela" replace />} />
            <Route path="dashboard" element={<Navigate to="/entrega" replace />} />
            <Route path="configuracoes" element={<Suspense fallback={<CarregandoTela />}><SettingsPage /></Suspense>} />
            <Route path="creditos" element={<Suspense fallback={<CarregandoTela />}><CreditosPage /></Suspense>} />
            <Route path="conta/senha" element={<Suspense fallback={<CarregandoTela />}><AlterarSenhaPage /></Suspense>} />
            <Route path="conta/email" element={<Suspense fallback={<CarregandoTela />}><AlterarEmailPage /></Suspense>} />
            <Route path="conta/dados" element={<Suspense fallback={<CarregandoTela />}><MeusDadosPage /></Suspense>} />
            <Route path="conta/computadores" element={<Suspense fallback={<CarregandoTela />}><MeuComputadorPage /></Suspense>} />
            <Route path="conta/avatar" element={<EditorAvatarPadrao />} />
            <Route path="conta/avatar/estudio-3d" element={<Suspense fallback={<CarregandoTela />}><MeuAvatarEstudio /></Suspense>} />
            <Route path="conta/avatar/classico" element={<Suspense fallback={<CarregandoTela />}><MeuAvatarPage /></Suspense>} />
            <Route path="lugia" element={<Suspense fallback={<CarregandoTela />}><LugiaPage /></Suspense>} />
            <Route path="sac" element={<Suspense fallback={<CarregandoTela />}><Sac /></Suspense>} />
  
            {/* Mapeamentos */}
            <Route path="mapeamentos/conferencias" element={<Suspense fallback={<CarregandoTela />}><MapeamentosPage /></Suspense>} />
            <Route path="mapeamentos/pendencias" element={<Pendencias />} />
            <Route path="mapeamentos/relatorio-fotografico" element={<Suspense fallback={<CarregandoTela />}><RelatorioFotograficoPage /></Suspense>} />
            <Route path="mapeamentos/placas" element={<Suspense fallback={<CarregandoTela />}><Placas /></Suspense>} />
            <Route path="mapeamentos/lote-ceramica" element={<Suspense fallback={<CarregandoTela />}><LoteCeramica /></Suspense>} />
            <Route path="mapeamentos/cubicagem" element={<Suspense fallback={<CarregandoTela />}><Cubicagem /></Suspense>} />
            <Route path="mapeamentos/bloco-notas" element={<Suspense fallback={<CarregandoTela />}><BlocoNotas /></Suspense>} />
  
            {/* Organizacional */}
            <Route path="organizacional/rte" element={<ConcretagemInProgress />} />
            <Route path="organizacional/diario-obras" element={<Suspense fallback={<CarregandoTela />}><DiarioObra /></Suspense>} />
            <Route path="organizacional/escadinha" element={<Suspense fallback={<CarregandoTela />}><Escadinha /></Suspense>} />
            <Route path="organizacional/fluxograma" element={<Suspense fallback={<CarregandoTela />}><MapasMentais fluxo /></Suspense>} />
            <Route path="ferramentas/mapas-mentais" element={<Suspense fallback={<CarregandoTela />}><MapasMentais /></Suspense>} />
            <Route path="ferramentas/editor-pdf" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorPdf /></Suspense>} />
            <Route path="ferramentas/caixa-pdf" element={<Suspense fallback={<CarregandoTela />}><FerramentaCaixaPdf /></Suspense>} />
            <Route path="ferramentas/colar-limpo" element={<Suspense fallback={<CarregandoTela />}><FerramentaColarLimpo /></Suspense>} />
            <Route path="ferramentas/editor-codigo" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorCodigo /></Suspense>} />
            <Route path="ferramentas/csv-sql" element={<Suspense fallback={<CarregandoTela />}><FerramentaCsvSql /></Suspense>} />
            <Route path="ferramentas/perifericos" element={<Suspense fallback={<CarregandoTela />}><FerramentaPerifericos /></Suspense>} />
            <Route path="ferramentas/processos" element={<Suspense fallback={<CarregandoTela />}><FerramentaProcessos /></Suspense>} />
            <Route path="ferramentas/monitores" element={<Suspense fallback={<CarregandoTela />}><FerramentaMonitores /></Suspense>} />
            <Route path="ferramentas/integracoes" element={<Suspense fallback={<CarregandoTela />}><FerramentaIntegracoes /></Suspense>} />
            <Route path="ferramentas/perfis" element={<Suspense fallback={<CarregandoTela />}><FerramentaPerfis /></Suspense>} />
            <Route path="ferramentas/projetos" element={<Suspense fallback={<CarregandoTela />}><FerramentaProjetos /></Suspense>} />
            <Route path="ferramentas/so-nordtool" element={<Suspense fallback={<CarregandoTela />}><FerramentaSoNordtool /></Suspense>} />
            <Route path="ferramentas/velocidade-disco" element={<Suspense fallback={<CarregandoTela />}><FerramentaVelocidadeDisco /></Suspense>} />
            <Route path="ferramentas/limpeza" element={<Suspense fallback={<CarregandoTela />}><FerramentaLimpeza /></Suspense>} />
            <Route path="ferramentas/desinstalador" element={<Suspense fallback={<CarregandoTela />}><FerramentaDesinstalador /></Suspense>} />
            <Route path="ferramentas/inicializacao" element={<Suspense fallback={<CarregandoTela />}><FerramentaInicializacao /></Suspense>} />
            <Route path="ferramentas/ajustes-windows" element={<Suspense fallback={<CarregandoTela />}><FerramentaAjustesWindows /></Suspense>} />
            <Route path="ferramentas/zonas-janela" element={<Suspense fallback={<CarregandoTela />}><FerramentaZonasJanela /></Suspense>} />
            <Route path="ferramentas/energia" element={<Suspense fallback={<CarregandoTela />}><FerramentaEnergia /></Suspense>} />
            <Route path="ferramentas/atalhos-acoes" element={<Suspense fallback={<CarregandoTela />}><FerramentaAtalhosAcoes /></Suspense>} />
            <Route path="ferramentas/macros" element={<Suspense fallback={<CarregandoTela />}><FerramentaMacros /></Suspense>} />
            <Route path="ferramentas/remapear-teclado" element={<Suspense fallback={<CarregandoTela />}><FerramentaRemapearTeclado /></Suspense>} />
            <Route path="ferramentas/botoes-mouse" element={<Suspense fallback={<CarregandoTela />}><FerramentaBotoesMouse /></Suspense>} />
            <Route path="ferramentas/dock" element={<Suspense fallback={<CarregandoTela />}><FerramentaDock /></Suspense>} />
            <Route path="ferramentas/auto-click" element={<Suspense fallback={<CarregandoTela />}><FerramentaAutoClick /></Suspense>} />
            <Route path="ferramentas/clipboard" element={<Suspense fallback={<CarregandoTela />}><FerramentaClipboard /></Suspense>} />
            <Route path="ferramentas/widgets" element={<Suspense fallback={<CarregandoTela />}><FerramentaWidgets /></Suspense>} />
            <Route path="ferramentas/editor-imagem" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorImagem /></Suspense>} />
            <Route path="ferramentas/editor-video" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorVideo /></Suspense>} />
            <Route path="ferramentas/editor-audio" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorAudio /></Suspense>} />
            <Route path="ferramentas/design" element={<Suspense fallback={<CarregandoTela />}><FerramentaDesign /></Suspense>} />
            <Route path="ferramentas/explorador" element={<Suspense fallback={<CarregandoTela />}><FerramentaExplorador /></Suspense>} />
            <Route path="ferramentas/analisador-disco" element={<Suspense fallback={<CarregandoTela />}><FerramentaAnalisador /></Suspense>} />
            <Route path="ferramentas/hardware" element={<Suspense fallback={<CarregandoTela />}><FerramentaHardware /></Suspense>} />
            <Route path="ferramentas/saude-pc" element={<Suspense fallback={<CarregandoTela />}><FerramentaSaudePc /></Suspense>} />
            <Route path="ferramentas/wifi" element={<Suspense fallback={<CarregandoTela />}><FerramentaWifi /></Suspense>} />
            <Route path="ferramentas/fixar-topo" element={<Suspense fallback={<CarregandoTela />}><FerramentaTopo /></Suspense>} />
            <Route path="ferramentas/teste-rede" element={<Suspense fallback={<CarregandoTela />}><FerramentaRede /></Suspense>} />
            <Route path="ferramentas/visualizador-office" element={<Suspense fallback={<CarregandoTela />}><FerramentaVisualizadorOffice /></Suspense>} />
            <Route path="ferramentas/visualizador-dxf" element={<Suspense fallback={<CarregandoTela />}><FerramentaVisualizadorDxf /></Suspense>} />
            <Route path="ferramentas/visualizador-ifc" element={<Suspense fallback={<CarregandoTela />}><FerramentaVisualizadorIfc /></Suspense>} />
            <Route path="ferramentas/player-estudo" element={<Suspense fallback={<CarregandoTela />}><FerramentaPlayerEstudo /></Suspense>} />
            <Route path="ferramentas/player-midia" element={<Suspense fallback={<CarregandoTela />}><FerramentaPlayerMidia /></Suspense>} />
            <Route path="ferramentas/captura-anotada" element={<Suspense fallback={<CarregandoTela />}><FerramentaCapturaAnotada /></Suspense>} />
            <Route path="ferramentas/gravacao-tela" element={<Suspense fallback={<CarregandoTela />}><FerramentaGravacaoTela /></Suspense>} />
            <Route path="ferramentas/catalogo-iso" element={<Suspense fallback={<CarregandoTela />}><FerramentaCatalogoIso /></Suspense>} />
            <Route path="organizacional/controle-chaves" element={<Suspense fallback={<CarregandoTela />}><ControleChavesPage /></Suspense>} />
            <Route path="treinamentos" element={<Suspense fallback={<CarregandoTela />}><Treinamentos /></Suspense>} />
            <Route path="organizacional/fvs" element={<Suspense fallback={<CarregandoTela />}><Fvs /></Suspense>} />
            <Route path="organizacional/projetos" element={<Suspense fallback={<CarregandoTela />}><Projetos /></Suspense>} />
            <Route path="organizacional/cronograma" element={<Suspense fallback={<CarregandoTela />}><CronogramaPage /></Suspense>} />
  
            {/* Gestão Individual */}
            <Route path="gestao/financeiro" element={<Suspense fallback={<CarregandoTela />}><FinanceiroPage /></Suspense>} />
            <Route path="gestao/treinos" element={<Suspense fallback={<CarregandoTela />}><TreinosPage /></Suspense>} />
            <Route path="gestao/repertorio" element={<Suspense fallback={<CarregandoTela />}><Repertorio /></Suspense>} />
            <Route path="gestao/marketing" element={<Suspense fallback={<CarregandoTela />}><Marketing /></Suspense>} />
            <Route path="gestao/marketing/conectar" element={<Suspense fallback={<CarregandoTela />}><MarketingConectar /></Suspense>} />
            <Route path="gestao/academico" element={<Suspense fallback={<CarregandoTela />}><Academico /></Suspense>} />
            <Route path="gestao/casamento" element={<Suspense fallback={<CarregandoTela />}><CasamentoPage /></Suspense>} />
            <Route path="gestao/games" element={<Suspense fallback={<CarregandoTela />}><Games /></Suspense>} />
            <Route path="gestao/games/controle" element={<Suspense fallback={<CarregandoTela />}><GamesControle /></Suspense>} />
            <Route path="gestao/caixinha" element={<Suspense fallback={<CarregandoTela />}><CaixinhaPage /></Suspense>} />
            <Route path="organizacional/medicoes" element={<Suspense fallback={<CarregandoTela />}><MedicoesPage /></Suspense>} />
            <Route path="gestao/davi-job" element={<Suspense fallback={<CarregandoTela />}><DaviJobPage /></Suspense>} />
          </Route>
          {/* URL inexistente: volta ao início (que leva ao login quando não há sessão) em vez de tela em branco */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </LimiteDasRotas>
        </TemaProvider>
      </Router>
    </AuthProvider>
  );
}

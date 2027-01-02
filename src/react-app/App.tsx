import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router";
import Layout from "@/react-app/components/Layout";
import HomePage from "@/react-app/pages/Home";
import EntregaPage from "@/react-app/pages/Entrega";
import SettingsPage from "@/react-app/pages/Settings";
import CronogramaPage from "@/react-app/pages/Cronograma_semanal";
import ControleChavesPage from "@/react-app/pages/Controle_de_chaves";
import DaviJobPage from "@/react-app/pages/DaviJob";
import CasamentoPage from "@/react-app/pages/Casamento";
import CaixinhaPage from "@/react-app/pages/Caixinha";
import MedicoesPage from "@/react-app/pages/Medicoes";
import { ObraProvider } from "@/react-app/hooks/useObra";
import CadastroPage from "@/react-app/pages/Cadastro";
import EsqueciSenhaPage from "@/react-app/pages/EsqueciSenha";
import RedefinirSenhaPage from "@/react-app/pages/RedefinirSenha";
import ConfirmarEmailPage from "@/react-app/pages/ConfirmarEmail";
import FinanceiroPage from "@/react-app/pages/Financeiro";
import ConcretagemInProgress from "@/react-app/components/Placeholder";
import RelatorioFotograficoPage from "@/react-app/pages/RelatorioFotografico";
import MapeamentosPage from "@/react-app/pages/Mapeamentos";
import TreinosPage from "@/react-app/pages/Treinos";
import LugiaPage from "@/react-app/pages/Lugia";
import LoginPage from "@/react-app/pages/Login";
import AlterarSenhaPage from "@/react-app/pages/AlterarSenha";
import AlterarEmailPage from "@/react-app/pages/AlterarEmail";
import MeusDadosPage from "@/react-app/pages/MeusDados";
import MeuAvatarPage from "@/react-app/pages/MeuAvatar";
import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import RotaProtegida from "@/react-app/components/RotaProtegida";
import VoltarSobreposicao from "@/react-app/components/VoltarSobreposicao";
import AuthProvider from "@/react-app/components/AuthProvider";
import NavegacaoGamepad from "@/react-app/components/games/entrada/NavegacaoGamepad";
import ArquivoSoltoNoEditor from "@/react-app/components/ArquivoSoltoNoEditor";
import AberturaAppAndroid from "@/react-app/components/auth/AberturaAppAndroid";
import TemaProvider from "@/react-app/components/tema/TemaProvider";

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
const FerramentaEditorImagem = lazy(() => import("@/react-app/pages/FerramentaEditorImagem"));
const FerramentaEditorVideo = lazy(() => import("@/react-app/pages/FerramentaEditorVideo"));
const FerramentaEditorAudio = lazy(() => import("@/react-app/pages/FerramentaEditorAudio"));
const FerramentaDesign = lazy(() => import("@/react-app/pages/FerramentaDesign"));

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
        <NavegacaoGamepad />
        <TemaProvider>
        <ArquivoSoltoNoEditor />
        <AberturaAppAndroid />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<CadastroPage />} />
          <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
          <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
          <Route path="/confirmar-email" element={<ConfirmarEmailPage />} />
          <Route path="/camera-servico" element={<Suspense fallback={null}><CameraServico /></Suspense>} />
          <Route path="/" element={<RotaProtegida><ObraProvider><Layout /></ObraProvider></RotaProtegida>}>
            <Route index element={<HomePage />} />
            <Route path="central-equipe" element={<Suspense fallback={<CarregandoTela />}><CentralEquipe /></Suspense>} />
            {/* Entrega numa tela só; os endereços antigos continuam funcionando. */}
            <Route path="entrega" element={<EntregaPage />} />
            <Route path="entregas" element={<Navigate to="/entrega?vista=agenda" replace />} />
            <Route path="apartamentos" element={<Navigate to="/entrega?vista=tabela" replace />} />
            <Route path="database" element={<Navigate to="/entrega?vista=tabela" replace />} />
            <Route path="dashboard" element={<Navigate to="/entrega" replace />} />
            <Route path="configuracoes" element={<SettingsPage />} />
            <Route path="conta/senha" element={<AlterarSenhaPage />} />
            <Route path="conta/email" element={<AlterarEmailPage />} />
            <Route path="conta/dados" element={<MeusDadosPage />} />
            <Route path="conta/avatar" element={<EditorAvatarPadrao />} />
            <Route path="conta/avatar/estudio-3d" element={<Suspense fallback={<CarregandoTela />}><MeuAvatarEstudio /></Suspense>} />
            <Route path="conta/avatar/classico" element={<MeuAvatarPage />} />
            <Route path="lugia" element={<LugiaPage />} />
            <Route path="sac" element={<Suspense fallback={<CarregandoTela />}><Sac /></Suspense>} />
  
            {/* Mapeamentos */}
            <Route path="mapeamentos/conferencias" element={<MapeamentosPage />} />
            <Route path="mapeamentos/pendencias" element={<Pendencias />} />
            <Route path="mapeamentos/relatorio-fotografico" element={<RelatorioFotograficoPage />} />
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
            <Route path="ferramentas/editor-imagem" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorImagem /></Suspense>} />
            <Route path="ferramentas/editor-video" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorVideo /></Suspense>} />
            <Route path="ferramentas/editor-audio" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorAudio /></Suspense>} />
            <Route path="ferramentas/design" element={<Suspense fallback={<CarregandoTela />}><FerramentaDesign /></Suspense>} />
            <Route path="organizacional/controle-chaves" element={<ControleChavesPage />} />
            <Route path="treinamentos" element={<Suspense fallback={<CarregandoTela />}><Treinamentos /></Suspense>} />
            <Route path="organizacional/fvs" element={<Suspense fallback={<CarregandoTela />}><Fvs /></Suspense>} />
            <Route path="organizacional/projetos" element={<Suspense fallback={<CarregandoTela />}><Projetos /></Suspense>} />
            <Route path="organizacional/cronograma" element={<CronogramaPage />} />
  
            {/* Gestão Individual */}
            <Route path="gestao/financeiro" element={<FinanceiroPage />} />
            <Route path="gestao/treinos" element={<TreinosPage />} />
            <Route path="gestao/repertorio" element={<Suspense fallback={<CarregandoTela />}><Repertorio /></Suspense>} />
            <Route path="gestao/marketing" element={<Suspense fallback={<CarregandoTela />}><Marketing /></Suspense>} />
            <Route path="gestao/marketing/conectar" element={<Suspense fallback={<CarregandoTela />}><MarketingConectar /></Suspense>} />
            <Route path="gestao/academico" element={<Suspense fallback={<CarregandoTela />}><Academico /></Suspense>} />
            <Route path="gestao/casamento" element={<CasamentoPage />} />
            <Route path="gestao/games" element={<Suspense fallback={<CarregandoTela />}><Games /></Suspense>} />
            <Route path="gestao/games/controle" element={<Suspense fallback={<CarregandoTela />}><GamesControle /></Suspense>} />
            <Route path="gestao/caixinha" element={<CaixinhaPage />} />
            <Route path="organizacional/medicoes" element={<MedicoesPage />} />
            <Route path="gestao/davi-job" element={<DaviJobPage />} />
          </Route>
          {/* URL inexistente: volta ao início (que leva ao login quando não há sessão) em vez de tela em branco */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </TemaProvider>
      </Router>
    </AuthProvider>
  );
}

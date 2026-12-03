import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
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
import RotaProtegida from "@/react-app/components/RotaProtegida";
import AuthProvider from "@/react-app/components/AuthProvider";
import TemaProvider from "@/react-app/components/tema/TemaProvider";

/** Escadinha 3D carrega three.js: fica num pedaço separado, baixado só quando a tela abre. */
const Escadinha = lazy(() => import("@/react-app/pages/Escadinha"));
const Sac = lazy(() => import("@/react-app/pages/Sac"));
const Placas = lazy(() => import("@/react-app/pages/Placas"));
const BlocoNotas = lazy(() => import("@/react-app/pages/BlocoNotas"));
const Cubicagem = lazy(() => import("@/react-app/pages/Cubicagem"));
// App 11.0: página da câmera ao vivo que o serviço do app abre fora da tela (sem menu nem layout).
const CameraServico = lazy(() => import("@/react-app/pages/CameraServico"));
const LoteCeramica = lazy(() => import("@/react-app/pages/LoteCeramica"));
const Treinamentos = lazy(() => import("@/react-app/pages/Treinamentos"));
const Projetos = lazy(() => import("@/react-app/pages/Projetos"));
const Fvs = lazy(() => import("@/react-app/pages/Fvs"));
const Pendencias = lazy(() => import("@/react-app/pages/Pendencias"));
const Games = lazy(() => import("@/react-app/pages/Games"));
const GamesControle = lazy(() => import("@/react-app/pages/GamesControle"));
const Repertorio = lazy(() => import("@/react-app/pages/Repertorio"));
const Marketing = lazy(() => import("@/react-app/pages/Marketing"));
const MarketingConectar = lazy(() => import("@/react-app/pages/MarketingConectar"));
const MapasMentais = lazy(() => import("@/react-app/pages/MapasMentais"));
const FerramentaEditorImagem = lazy(() => import("@/react-app/pages/FerramentaEditorImagem"));

function CarregandoTela() {
  return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-blue-600" aria-label="Carregando" /></div>;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <TemaProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/cadastro" element={<CadastroPage />} />
          <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
          <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
          <Route path="/camera-servico" element={<Suspense fallback={null}><CameraServico /></Suspense>} />
          <Route path="/" element={<RotaProtegida><ObraProvider><Layout /></ObraProvider></RotaProtegida>}>
            <Route index element={<HomePage />} />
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
            <Route path="conta/avatar" element={<MeuAvatarPage />} />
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
            <Route path="organizacional/diario-obras" element={<ConcretagemInProgress />} />
            <Route path="organizacional/escadinha" element={<Suspense fallback={<CarregandoTela />}><Escadinha /></Suspense>} />
            <Route path="organizacional/fluxograma" element={<Suspense fallback={<CarregandoTela />}><MapasMentais fluxo /></Suspense>} />
            <Route path="ferramentas/mapas-mentais" element={<Suspense fallback={<CarregandoTela />}><MapasMentais /></Suspense>} />
            <Route path="ferramentas/editor-imagem" element={<Suspense fallback={<CarregandoTela />}><FerramentaEditorImagem /></Suspense>} />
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
            <Route path="gestao/academico" element={<ConcretagemInProgress />} />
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
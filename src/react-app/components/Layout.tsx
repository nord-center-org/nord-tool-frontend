import { useCallback, useEffect, useRef, useState } from "react";
import { GravacaoEstudioProvider } from "@/react-app/components/drumcam/GravacaoEstudioProvider";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router";
import ErrorBoundary from "@/react-app/components/ErrorBoundary";
import GatinhoSecreto from "@/react-app/components/davi/GatinhoSecreto";
import MeuAvatarMini from "@/react-app/components/avatar/MeuAvatarMini";
import Tutorial from "@/react-app/components/tutorial/Tutorial";
import BotaoTema from "@/react-app/components/tema/BotaoTema";
import { ExigeModuloDaRota } from "@/react-app/components/RotaProtegida";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import SeletorObra from "@/react-app/components/SeletorObra";
import { podeAbrirRota } from "@/react-app/utils/sessao";
import NovidadesSacProvider from "@/react-app/components/sac/NovidadesSacProvider";
import SeloSac from "@/react-app/components/sac/SeloSac";
import BotaoSac from "@/react-app/components/sac/BotaoSac";
import CapturaLugiaProvider from "@/react-app/components/lugia/CapturaLugiaProvider";
import BotaoPrintLugia from "@/react-app/components/lugia/BotaoPrintLugia";
import { EVENTO_DAVI, criarContadorToques } from "@/react-app/utils/segredo";
import { alternarGrupo, grupoDaRota, lerGruposAbertos, rotaFavorita, salvarGruposAbertos } from "@/react-app/utils/menuLateral";
import { alternarFavorito, itensFavoritos, lerFavoritosLocais, limparFavoritos, salvarFavoritosLocais } from "@/react-app/utils/menuFavoritos";
import { GRUPOS_NAVEGACAO, buscarNoMenu, gruposPermitidos, type ItemNavegacao } from "@/react-app/utils/navegacao";
import { ENDERECO_APK, abertoComoApp, mostrarBotaoAppAndroid, mostrarGuiaIphone } from "@/react-app/utils/appAndroid";
import AvisoReinstalarApp from "@/react-app/components/appAndroid/AvisoReinstalarApp";
import InstalarIphone from "@/react-app/components/appAndroid/InstalarIphone";
import { menuFavoritoService } from "@/react-app/services/MenuFavoritoService";
import { idGrupoMenu, jaViuTutorial, marcarTutorialVisto, tutorialDaTela, tutorialGeral, type PassoTutorial, type Tutorial as DadosTutorial } from "@/react-app/utils/tutorial";
import { Settings, Menu, ChevronLeft, ChevronDown, HelpCircle, Sparkles, BrickWall, Smartphone, Search } from "lucide-react";

const ID_MENU_LATERAL = "menu-lateral-nordtool";

const armazenamento = () => (typeof window === "undefined" ? undefined : window.localStorage);

export default function Layout() {
  const location = useLocation();
  const navegar = useNavigate();
  const [toqueNoLogo] = useState(() => criarContadorToques(5, 3000));
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { usuario } = useAuth();
  const { obras, idObra, obra, carregando, falhaAoCarregar } = useObra();

  const gruposVisiveis = gruposPermitidos(GRUPOS_NAVEGACAO, path => podeAbrirRota(usuario?.permissoes, path));
  // Busca do menu: digitar parte do nome mostra só as telas que batem, com os grupos abertos.
  const [busca, setBusca] = useState("");
  const gatilhoMenu = useRef<HTMLButtonElement>(null);
  const botaoFecharMenu = useRef<HTMLButtonElement>(null);
  const focoMenu = useRef<"abrir" | "fechar" | null>(null);
  useEffect(() => {
    if (sidebarOpen && focoMenu.current === "abrir") {
      focoMenu.current = null;
      botaoFecharMenu.current?.focus();
    } else if (!sidebarOpen && focoMenu.current === "fechar") {
      focoMenu.current = null;
      gatilhoMenu.current?.focus();
    }
  }, [sidebarOpen]);
  const abrirMenu = () => {
    focoMenu.current = "abrir";
    setSidebarOpen(true);
  };
  const fecharMenu = () => {
    focoMenu.current = "fechar";
    setBusca("");
    setSidebarOpen(false);
  };
  const gruposDoMenu = buscarNoMenu(gruposVisiveis, busca);
  const buscando = busca.trim().length > 0;
  const grupoAtual = grupoDaRota(gruposVisiveis, location.pathname);

  // Grupos começam recolhidos; o menu lembra o que cada pessoa deixou aberto.
  const [abertos, setAbertos] = useState<string[]>([]);
  useEffect(() => {
    if (usuario) setAbertos(lerGruposAbertos(armazenamento(), usuario.id));
  }, [usuario]);
  // Ao entrar numa tela, o grupo dela abre (e pode ser fechado depois) — menos nas telas favoritas, que já aparecem
  // nos Favoritos. Lê a cópia do aparelho na hora, para não abrir antes de os favoritos chegarem.
  useEffect(() => {
    if (!grupoAtual || !usuario) return;
    if (rotaFavorita(lerFavoritosLocais(armazenamento(), usuario.id), location.pathname)) return;
    setAbertos(atual => {
      if (atual.includes(grupoAtual)) return atual;
      const novo = [...atual, grupoAtual];
      salvarGruposAbertos(armazenamento(), usuario.id, novo);
      return novo;
    });
  }, [grupoAtual, usuario, location.pathname]);
  // Favoritos (o tijolo): cópia do aparelho na hora, a lista do servidor logo depois.
  const [favoritos, setFavoritos] = useState<string[]>([]);
  useEffect(() => {
    if (!usuario) return;
    setFavoritos(lerFavoritosLocais(armazenamento(), usuario.id));
    let vivo = true;
    menuFavoritoService.listar().then(lista => {
      if (!vivo) return;
      const limpa = limparFavoritos(lista);
      setFavoritos(limpa);
      salvarFavoritosLocais(armazenamento(), usuario.id, limpa);
    }).catch(() => undefined);
    return () => { vivo = false; };
  }, [usuario]);
  const alternarFavoritoDoMenu = (caminho: string) => {
    if (!usuario) return;
    const antes = favoritos;
    const nova = alternarFavorito(antes, caminho);
    setFavoritos(nova);
    salvarFavoritosLocais(armazenamento(), usuario.id, nova);
    menuFavoritoService.salvar(nova).catch(() => {
      setFavoritos(antes);
      salvarFavoritosLocais(armazenamento(), usuario.id, antes);
    });
  };
  const listaFavoritos = itensFavoritos(favoritos, gruposVisiveis);

  const itemDoMenu = (item: ItemNavegacao, noGrupoFavoritos = false) => {
    const favorito = favoritos.includes(item.path);
    return (
      <div key={item.path} className="group/item relative">
        <NavLink
          to={item.path}
          end={item.path === "/"}
          onClick={() => { setSidebarOpen(false); setBusca(""); }}
          className={({ isActive }) =>
            `flex items-center gap-3 py-2.5 pl-3 pr-10 rounded-xl transition-all duration-200 text-sm active:scale-[0.98] ${
              isActive
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 font-bold"
                : "text-slate-600 hover:bg-slate-50 hover:text-blue-600 font-medium"
            }`
          }
        >
          <item.icon className="w-4 h-4" />
          <span>{item.label}</span>
          {item.path === "/sac" && <SeloSac />}
        </NavLink>
        <button type="button" onClick={() => alternarFavoritoDoMenu(item.path)} aria-pressed={favorito}
          aria-label={favorito ? `Tirar ${item.label} dos favoritos` : `Marcar ${item.label} como favorito`}
          title={favorito ? "Tirar dos favoritos" : "Marcar como favorito"}
          data-favorito={noGrupoFavoritos ? "grupo" : "item"}
          className={`absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg transition-opacity hover:bg-black/5 focus-visible:opacity-100 ${
            favorito ? "opacity-100" : "opacity-0 group-hover/item:opacity-60 [@media(hover:none)]:opacity-30"
          } ${location.pathname === item.path || (item.path !== "/" && location.pathname.startsWith(`${item.path}/`)) ? "text-white" : favorito ? "text-orange-500" : "text-slate-400"}`}>
          <BrickWall className="h-4 w-4" fill={favorito ? "currentColor" : "none"} fillOpacity={favorito ? 0.25 : 0} aria-hidden="true" />
        </button>
      </div>
    );
  };

  // Tutorial: no início é o tour da ferramenta toda; nas outras telas, o passo a passo da tela.
  const [tutorial, setTutorial] = useState<DadosTutorial | null>(null);
  const antesDoTutorial = useRef<{ menu: boolean; grupos: string[] } | null>(null);
  const refTela = useRef<HTMLDivElement>(null);
  const montarTutorial = useRef<() => DadosTutorial>(() => ({ titulo: "", passos: [] }));
  montarTutorial.current = () => {
    if (location.pathname === "/") return tutorialGeral({ nome: usuario?.nome, grupos: gruposVisiveis, variasObras: obras.length > 1 });
    return tutorialDaTela(location.pathname) ?? {
      titulo: "Ajuda",
      passos: [{ titulo: "Ainda sem passo a passo", texto: "Esta tela ainda não tem um tutorial. No início, o ? mostra o tour da ferramenta toda." }],
    };
  };
  const abrirTutorial = useCallback(() => {
    antesDoTutorial.current = { menu: sidebarOpen, grupos: abertos };
    setTutorial(montarTutorial.current());
  }, [sidebarOpen, abertos]);
  const fecharTutorial = useCallback(() => {
    setTutorial(null);
    if (usuario) marcarTutorialVisto(armazenamento(), usuario.id);
    const antes = antesDoTutorial.current;
    if (antes) { setSidebarOpen(antes.menu); setAbertos(antes.grupos); }
  }, [usuario]);
  const prepararPasso = useCallback((passo: PassoTutorial) => {
    if (passo.menu) setSidebarOpen(passo.menu === "abrir");
    const grupo = passo.grupo;
    if (grupo) setAbertos(atual => (atual.includes(grupo) ? atual : [...atual, grupo]));
  }, []);
  const raizDoTutorial = useCallback(() => refTela.current, []);
  // Primeira vez no início: o tour abre sozinho (depois que a cena termina de entrar).
  useEffect(() => {
    if (!usuario || location.pathname !== "/" || jaViuTutorial(armazenamento(), usuario.id)) return;
    const t = window.setTimeout(() => {
      antesDoTutorial.current = { menu: false, grupos: lerGruposAbertos(armazenamento(), usuario.id) };
      setTutorial(montarTutorial.current());
    }, 1400);
    return () => window.clearTimeout(t);
  }, [usuario, location.pathname]);

  const alternar = (titulo: string) => setAbertos(atual => {
    const novo = alternarGrupo(atual, titulo);
    if (usuario) salvarGruposAbertos(armazenamento(), usuario.id, novo);
    return novo;
  });

  return (
    <CapturaLugiaProvider>
    <NovidadesSacProvider>
    <div data-print-raiz className="flex h-screen w-full bg-slate-50 overflow-hidden relative font-sans">
      
      {/* No celular o menu fica por cima da tela, com fundo escuro que fecha ao tocar. */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/40 animate-aparecer md:hidden" onClick={fecharMenu} aria-hidden="true" />
      )}
      <aside
        id={ID_MENU_LATERAL}
        data-voltar-painel={sidebarOpen && !tutorial ? "mobile" : undefined}
        inert={!sidebarOpen}
        aria-hidden={!sidebarOpen}
        onKeyDown={e => {
          if (e.key !== "Escape" || e.defaultPrevented || tutorial) return;
          e.preventDefault();
          e.stopPropagation();
          fecharMenu();
        }}
        className={`bg-white border-r border-slate-200 shadow-2xl transition-all duration-300 ease-in-out flex flex-col overflow-hidden z-50 fixed inset-y-0 left-0 md:static ${
          sidebarOpen ? "w-[85vw] max-w-80 md:w-80 opacity-100" : "w-0 opacity-0 border-none"
        }`}
      >
        <div className="w-[85vw] max-w-80 md:w-80 flex flex-col h-full">
          <div className="p-6 flex items-center justify-between border-b border-slate-100 bg-white sticky top-0 z-10">
            <div className="flex items-center gap-2.5">
              <img src="/icones/icone.svg?v=8" alt="" aria-hidden="true" width={36} height={36} className="h-9 w-9 shrink-0 rounded-[10px] shadow-sm select-none" draggable={false} />
              <h1 className="text-2xl font-black tracking-tight select-none" onClick={() => { if (toqueNoLogo(Date.now())) window.dispatchEvent(new Event(EVENTO_DAVI)); }}>
                <span className="text-slate-800">Nord</span>
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Tool</span>
              </h1>
            </div>
            <button
              ref={botaoFecharMenu}
              type="button"
              onClick={fecharMenu}
              aria-label="Fechar menu"
              className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-red-500 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {usuario && (
            <div className="border-b border-slate-100 px-6 py-4" aria-label="Usuário e obra">
              <div className="flex items-center gap-3">
                <NavLink to="/conta/avatar" onClick={() => setSidebarOpen(false)} title="Editar meu avatar" className="shrink-0 rounded-full transition-transform hover:scale-105">
                  <MeuAvatarMini idUsuario={usuario.id} tamanho={40} />
                </NavLink>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-800">{usuario.nome}</p>
                  <SeletorObra fecharMenu={fecharMenu} />
                </div>
              </div>
              {!carregando && !falhaAoCarregar && obra && obra.fases.length > 0 && (
                <p className="mt-2 truncate text-[11px] text-slate-400" title={obra.fases.map(f => f.nmFase).join(", ")}>
                  Fases: {obra.fases.map(f => f.cdFase ?? f.nmFase).join(" · ")}
                </p>
              )}
            </div>
          )}

          <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-4 no-scrollbar" aria-label="Módulos">
            <div className="relative px-1 pb-2">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-[calc(50%+4px)] text-slate-400" aria-hidden="true" />
              <input type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Ex.: chaves"
                aria-label="Buscar tela no menu" data-busca-menu
                onKeyDown={e => {
                  if (e.key === "Enter") {
                    const primeiro = gruposDoMenu[0]?.items[0];
                    if (primeiro) { navegar(primeiro.path); setBusca(""); setSidebarOpen(false); }
                  }
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            {buscando && gruposDoMenu.length === 0 && (
              <p role="status" className="px-3 py-4 text-center text-sm text-slate-500">Nenhuma tela com “{busca.trim()}”.</p>
            )}
            {!buscando && listaFavoritos.length > 0 && (
              <div>
                <p className="flex items-center gap-1.5 px-3 py-2 text-[11px] font-extrabold uppercase tracking-widest text-orange-500">
                  <BrickWall className="h-3.5 w-3.5" aria-hidden="true" />Favoritos
                </p>
                <div className="space-y-1 pb-2 pt-1" aria-label="Favoritos" role="group">
                  {listaFavoritos.map(item => itemDoMenu(item, true))}
                </div>
              </div>
            )}
            {gruposDoMenu.map((group, index) => {
              // A Visão Geral (só Início) fica sempre à mostra; na busca, todo grupo que achou algo abre.
              const fixo = group.items.length === 1 && group.items[0].path === "/";
              const aberto = fixo || buscando || abertos.includes(group.title);
              const idLista = idGrupoMenu(group.title);
              return (
                <div key={group.title}>
                  {group.nicho?.id === "obras" && gruposDoMenu[index - 1]?.nicho?.id !== group.nicho.id && (
                    <p className="mt-2 border-t border-slate-100 px-3 pt-3 text-xs font-bold text-slate-700">{group.nicho.nome}</p>
                  )}
                  {!fixo && (
                    <button type="button" onClick={() => alternar(group.title)} aria-expanded={aberto} aria-controls={idLista}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[11px] font-extrabold uppercase tracking-widest text-slate-400 transition-colors hover:bg-slate-50 hover:text-slate-600">
                      <span className={group.nicho?.id === "obras" ? "pl-2" : undefined}>{group.title}</span>
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                  )}
                  {aberto && (
                    <div id={idLista} className="space-y-1 pb-2 pt-1 animate-entrada">
                      {group.items.map(item => itemDoMenu(item))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Baixar o app Android (escondido dentro do próprio app e no iPhone/iPad). */}
          {mostrarBotaoAppAndroid(typeof navigator === "undefined" ? undefined : navigator.userAgent) && (
            <div className="px-4 pt-3 border-t border-slate-100 bg-white">
              <a
                href={ENDERECO_APK}
                download="nordtool.apk"
                title="Instalar o NordTool no celular Android"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-900"
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>Baixar app Android</span>
              </a>
            </div>
          )}

          {/* No iPhone/iPad, o guia para pôr o NordTool na Tela de Início (some quando já está aberto pelo ícone). */}
          {typeof navigator !== "undefined" && mostrarGuiaIphone(navigator.userAgent, navigator.maxTouchPoints ?? 0, abertoComoApp()) && (
            <div className="px-4 pt-3 border-t border-slate-100 bg-white">
              <InstalarIphone />
            </div>
          )}

          {/* No rodapé Configurações (conta, senha e sair ficam lá dentro) e o atalho para o chat da Lugia. */}
          <div className="p-4 border-t border-slate-100 bg-white flex items-center gap-2">
            <NavLink
              to="/configuracoes"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex flex-1 items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 text-sm ${
                  isActive
                    ? "bg-slate-800 text-white shadow-md font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium"
                }`
              }
            >
              <Settings className="w-4 h-4" />
              <span>Configurações</span>
            </NavLink>
            <NavLink
              to="/lugia"
              onClick={() => setSidebarOpen(false)}
              aria-label="Chat com a Lugia (IA)"
              title="Chat com a Lugia (Claude, ChatGPT e Gemini)"
              className={({ isActive }) =>
                `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-200 ${
                  isActive ? "bg-blue-600 text-white shadow-md" : "text-blue-600 hover:bg-blue-50"
                }`
              }
            >
              <Sparkles className="w-5 h-5" />
            </NavLink>
          </div>

        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {!sidebarOpen && (
          <div className="absolute left-3 top-3 z-30 flex items-center gap-4 md:left-6 md:top-6">
            <button
              ref={gatilhoMenu}
              type="button"
              onClick={abrirMenu}
              aria-label="Abrir menu"
              aria-controls={ID_MENU_LATERAL}
              aria-expanded={sidebarOpen}
              className="p-3 bg-white/50 backdrop-blur-md border border-white/60 rounded-2xl shadow-sm hover:bg-white transition-all group"
            >
              <Menu className="w-5 h-5 text-slate-700 group-hover:text-blue-600 transition-colors" />
            </button>
          </div>
        )}

        <BotaoPrintLugia className="absolute right-16 top-3 z-30 md:right-6 md:top-[8.25rem]" />
        <BotaoTema className="absolute right-[7.25rem] top-3 z-40 md:right-6 md:top-[4.5rem]" />
        <button type="button" onClick={abrirTutorial} data-tutorial="ajuda"
          aria-label={location.pathname === "/" ? "Tour do NordTool" : "Tutorial desta tela"} title={location.pathname === "/" ? "Tour do NordTool" : "Como usar esta tela"}
          className="group absolute right-3 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/60 bg-white/60 text-slate-600 shadow-sm backdrop-blur-md transition-all hover:bg-white hover:text-blue-600 active:scale-95 md:right-6 md:top-6">
          <HelpCircle className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" />
        </button>

        {/* Games e Estúdio: a área toda fica escura, cada um com o seu ambiente (sem moldura clara em volta). */}
        <div className={`flex-1 overflow-auto h-full ${location.pathname.startsWith("/gestao/games") ? "bg-[#05060f]" : location.pathname.startsWith("/gestao/repertorio") ? "nt-estudio nt-estudio-fundo" : ""}`}>
          <div className={`transition-all duration-300 h-full px-3 pb-6 pt-16 sm:px-4 ${!sidebarOpen ? "md:pl-20 md:pr-20 md:pt-6" : "md:p-8 md:pr-20"}`}>
            <AvisoReinstalarApp />
            <GravacaoEstudioProvider>
            <ErrorBoundary resetKey={location.pathname}>
              <ExigeModuloDaRota>
                {/* Trocar de obra recarrega a tela com os dados da nova obra. */}
                {/* Cada tela entra com o mesmo movimento curto. */}
                <div key={`${idObra ?? "sem-obra"}:${location.pathname}`} ref={refTela} data-tutorial-tela className="h-full animate-entrada">
                  <Outlet context={{ sidebarOpen }} />
                  {/* Interface base v2: no celular, espaço livre no fim para o SAC e o Pix do canto não cobrirem o último botão. */}
                  <div aria-hidden="true" className="h-24 md:hidden" />
                </div>
              </ExigeModuloDaRota>
            </ErrorBoundary>
            </GravacaoEstudioProvider>
          </div>
        </div>
      </main>
      <GatinhoSecreto />
      <BotaoSac />
      {tutorial && <Tutorial key={location.pathname} tutorial={tutorial} raiz={raizDoTutorial} onPasso={prepararPasso} onFechar={fecharTutorial} />}
    </div>
    </NovidadesSacProvider>
    </CapturaLugiaProvider>
  );
}
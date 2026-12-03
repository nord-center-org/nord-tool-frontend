import { useEffect, useState } from "react";
import { Settings, ChevronDown } from "lucide-react";
import { CARDS_DO_INICIO, GRUPOS_NAVEGACAO, descricaoDoGrupo, gruposPermitidos, type ItemNavegacao } from "@/react-app/utils/navegacao";
import { useNavigate, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/react-app/hooks/useAuth";
import { podeAbrirRota } from "@/react-app/utils/sessao";
import CenaObra from "@/react-app/components/home/CenaObra";
import LugiaNexus from "@/react-app/components/mascote/LugiaNexus";
import EquipeNaObra from "@/react-app/components/home/EquipeNaObra";
import AvisoSacInicio from "@/react-app/components/sac/AvisoSacInicio";
import { useMeuAvatar } from "@/react-app/hooks/useMeuAvatar";
import { useObra } from "@/react-app/hooks/useObra";
import { avatarService, type AvatarUsuario } from "@/react-app/services/AvatarService";
import { DATAS, dataComemorativa, type DataComemorativa } from "@/react-app/utils/avatar";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import { horaSaoPaulo, mensagemDaData, periodoDoDia, saudacao, type Periodo } from "@/react-app/utils/cena";

export default function HomePage() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const { obra } = useObra();
  const meuAvatar = useMeuAvatar(usuario?.id);
  const [equipe, setEquipe] = useState<AvatarUsuario[] | null>(null);
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    let vivo = true;
    avatarService.equipe().then(l => { if (vivo) setEquipe(l); }).catch(() => { if (vivo) setEquipe([]); });
    const relogio = window.setInterval(() => setAgora(new Date()), 30_000);
    return () => { vivo = false; window.clearInterval(relogio); };
  }, []);

  // Só em desenvolvimento: ?cena=natal&periodo=noite mostra a cena de outra época/horário.
  const [params] = useSearchParams();
  const cenaForcada = import.meta.env.DEV && Object.keys(DATAS).includes(params.get("cena") ?? "") ? (params.get("cena") as DataComemorativa) : null;
  const periodoForcado = import.meta.env.DEV && ["manha", "tarde", "noite"].includes(params.get("periodo") ?? "") ? (params.get("periodo") as Periodo) : null;

  const hojeIso = hojeSaoPaulo(agora);
  const periodo = periodoForcado ?? periodoDoDia(horaSaoPaulo(agora));
  const tema = cenaForcada ?? dataComemorativa(hojeIso);
  const recado = mensagemDaData(tema);
  // Sem a lista da equipe (ou antes dela chegar), pelo menos o próprio usuário aparece na cena.
  const naCena: AvatarUsuario[] = equipe && equipe.length > 0 ? equipe : usuario ? [{
    idUsuario: usuario.id, nmNome: usuario.nome, nmCargo: meuAvatar?.nmCargo ?? null, dsConfig: meuAvatar?.dsConfig ?? null, dhAlteracao: null, flProprio: true,
  }] : [];
  const extenso = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(agora);
  const dataPorExtenso = extenso.charAt(0).toUpperCase() + extenso.slice(1);

  // Cards e menu lateral saem da mesma lista (utils/navegacao): cada card mostra as telas do grupo que a pessoa pode abrir.
  const grupos = gruposPermitidos(GRUPOS_NAVEGACAO, path => podeAbrirRota(usuario?.permissoes, path));
  const modulos = Object.entries(CARDS_DO_INICIO).map(([nome, visual]) => {
    const grupo = grupos.find(g => g.title === nome) ?? { title: nome, items: [] };
    const itens = nome === "Gestão Individual" ? [...grupo.items, { label: "Configurações", path: "/configuracoes", icon: Settings }] : grupo.items;
    return { nome, ...visual, desc: descricaoDoGrupo(grupo), itens };
  });
  const subMenu: Record<string, ItemNavegacao[]> = Object.fromEntries(modulos.map(m => [m.nome, m.itens]));

  const semAcesso = !!usuario && Object.values(subMenu).every(l => l.every(o => o.path === "/configuracoes"));

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] w-full animate-aparecer">
      {semAcesso && (
        <div role="status" className="mb-8 max-w-md rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-center text-sm text-amber-800">
          <strong className="block text-base">Bem-vindo, {usuario?.nome?.split(" ")[0]}!</strong>
          Seu acesso aos módulos ainda não foi liberado. Peça ao administrador da obra para liberar as telas que você vai usar.
        </div>
      )}
      <section className="relative mb-10 h-72 w-full overflow-hidden rounded-3xl border border-slate-200/60 shadow-lg sm:h-80 md:h-[27rem]" aria-label="Canteiro de obras com a equipe">
        <CenaObra periodo={periodo} tema={tema} />
        <div className="nt-saudacao absolute left-3 top-3 max-w-[78%] rounded-2xl bg-white/80 px-4 py-3 shadow-md backdrop-blur-sm sm:left-5 sm:top-5 sm:px-5">
          <p className="text-[11px] font-black uppercase tracking-widest text-blue-600">
            Nord<span className="text-slate-800">Tool</span>
          </p>
          <h1 className="text-xl font-black leading-tight text-slate-900 sm:text-3xl">{saudacao(periodo, usuario?.nome)}</h1>
          <p className="mt-0.5 text-xs font-semibold text-slate-500 sm:text-sm">
            {dataPorExtenso}{obra ? ` · ${obra.nmObra}` : ""}
          </p>
          {recado && <p className="mt-1 text-xs font-bold text-pink-600 sm:text-sm">{recado}</p>}
        </div>
        <EquipeNaObra equipe={naCena} tema={tema} />
        <AvisoSacInicio />
      </section>

      <div data-tutorial="modulos" className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {modulos.map((mod, i) => (
          <div key={i} className="relative">
            <button 
              onClick={() => setActiveModule(activeModule === mod.nome ? null : mod.nome)}
              className="group relative bg-white p-6 rounded-3xl shadow-sm border border-slate-200/60 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 overflow-hidden text-left w-full h-full"
            >
              <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${mod.cor}`} />
              <div className={`w-12 h-12 rounded-2xl mb-4 flex items-center justify-center bg-gradient-to-br ${mod.cor} text-white shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                <mod.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{mod.nome}</h3>
              <p className="text-sm text-slate-500 mb-6">{mod.desc}</p>
              <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
                {subMenu[mod.nome]?.length > 0 ? "Acessar" : "Em breve"} <ChevronDown className="w-4 h-4" />
              </div>
            </button>

            {/* Menu em Cascata */}
            <AnimatePresence>
              {activeModule === mod.nome && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="absolute top-full left-0 w-full mt-2 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 overflow-hidden"
                >
                  {subMenu[mod.nome]?.map((opt, idx) => (
                    <motion.button
                      key={opt.path}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      onClick={() => navigate(opt.path)}
                      className="flex items-center gap-3 w-full p-3 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-600 transition-colors"
                    >
                      <opt.icon className="w-4 h-4 text-blue-500" />
                      {opt.label}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <LugiaNexus />
    </div>
  );
}

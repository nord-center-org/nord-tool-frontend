import { useEffect, useState } from "react";
import { Settings, ChevronDown, ArrowUpRight } from "lucide-react";
import { CARDS_DO_INICIO, GRUPOS_NAVEGACAO, descricaoDoGrupo, gruposPermitidos } from "@/react-app/utils/navegacao";
import { useNavigate, useSearchParams } from "react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useTema } from "@/react-app/hooks/useTema";
import { menosMovimentoEfetivo } from "@/react-app/utils/tema";
import { podeAbrirRota } from "@/react-app/utils/sessao";
import CenaObra from "@/react-app/components/home/CenaObra";
import CanteiroAbertura from "@/react-app/components/home/CanteiroAbertura";
import { cenarioDoDia } from "@/react-app/components/home/cenariosCanteiro";
import LugiaNexus from "@/react-app/components/mascote/LugiaNexus";
import EquipeNaObra from "@/react-app/components/home/EquipeNaObra";
import AvisoSacInicio from "@/react-app/components/sac/AvisoSacInicio";
import SugestoesLugia from "@/react-app/components/lugia/SugestoesLugia";
import { useMeuAvatar } from "@/react-app/hooks/useMeuAvatar";
import { useObra } from "@/react-app/hooks/useObra";
import { avatarService, type AvatarUsuario } from "@/react-app/services/AvatarService";
import { DATAS, dataComemorativa, type DataComemorativa } from "@/react-app/utils/avatar";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import { horaSaoPaulo, mensagemDaData, periodoDoDia, saudacao, type Periodo } from "@/react-app/utils/cena";

export default function HomePage() {
  const navigate = useNavigate();
  const { preferencia, aparelhoPedeMenos } = useTema();
  const movimentoReduzido = menosMovimentoEfetivo(preferencia.animacoes, aparelhoPedeMenos);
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
  const todosOsCards = Object.entries(CARDS_DO_INICIO).map(([nome, visual]) => {
    const grupo = grupos.find(g => g.title === nome) ?? { title: nome, items: [] };
    const itens = nome === "Pessoal" ? [...grupo.items, { label: "Configurações", path: "/configuracoes", icon: Settings }] : grupo.items;
    return { nome, ...visual, desc: descricaoDoGrupo(grupo), itens, liberado: grupo.items.length > 0 };
  });
  // Menu v2: card sem nenhuma tela liberada não aparece (quem não é da obra não vê os cards da obra).
  const liberados = todosOsCards.filter(mod => mod.liberado);
  const modulos = liberados.length ? liberados : todosOsCards.filter(mod => mod.nome === "Pessoal");

  const semAcesso = !!usuario && liberados.length === 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] w-full">
      {semAcesso && (
        <div role="status" className="mb-8 max-w-md rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-center text-sm text-amber-800">
          <strong className="block text-base">Bem-vindo, {usuario?.nome?.split(" ")[0]}!</strong>
          Seu acesso aos módulos ainda não foi liberado. Peça ao administrador da obra para liberar as telas que você vai usar.
        </div>
      )}
      <section className="relative mb-10 h-72 w-full overflow-hidden rounded-3xl border border-slate-200/60 shadow-lg sm:h-80 md:h-[27rem]" aria-label="Canteiro de obras com a equipe">
        <CanteiroAbertura cenario={cenarioDoDia(agora)} periodo={periodo} tema={tema} reduzirMovimento={movimentoReduzido} fallback={<CenaObra periodo={periodo} tema={tema} />} />
        {!movimentoReduzido && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            initial={{ x: "-105%", opacity: 0 }}
            animate={{ x: "105%", opacity: [0, 0.8, 0] }}
            transition={{ duration: 1.6, delay: 0.2, ease: "easeInOut" }}
          />
        )}
        <motion.div
          initial={movimentoReduzido ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: movimentoReduzido ? 0 : 0.42, ease: "easeOut" }}
          className="nt-saudacao absolute left-3 top-3 max-w-[78%] rounded-2xl bg-white/80 px-4 py-3 shadow-md backdrop-blur-sm sm:left-5 sm:top-5 sm:px-5">
          <p className="text-[11px] font-black uppercase tracking-widest text-blue-600">
            Nord<span className="text-slate-800">Tool</span>
          </p>
          <h1 className="text-xl font-black leading-tight text-slate-900 sm:text-3xl">{saudacao(periodo, usuario?.nome)}</h1>
          <p className="mt-0.5 text-xs font-semibold text-slate-500 sm:text-sm">
            {dataPorExtenso}{obra ? ` · ${obra.nmObra}` : ""}
          </p>
          {recado && <p className="mt-1 text-xs font-bold text-pink-600 sm:text-sm">{recado}</p>}
        </motion.div>
        <EquipeNaObra equipe={naCena} tema={tema} />
        <AvisoSacInicio />
      </section>

      {usuario && podeAbrirRota(usuario.permissoes, "/organizacional/cronograma") && (
        <SugestoesLugia idUsuario={usuario.id} hoje={hojeIso} />
      )}

      <div data-tutorial="modulos" className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {modulos.map((mod, i) => {
          const aberto = activeModule === mod.nome;
          const itens = mod.itens;
          const painelId = `inicio-modulo-${i}`;
          return (
            <motion.div
              key={mod.nome}
              initial={movimentoReduzido ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: movimentoReduzido ? 0 : 0.4, delay: movimentoReduzido ? 0 : Math.min(i, 5) * 0.07 + 0.12, ease: "easeOut" }}
              className={`relative ${aberto ? "z-20" : "z-0"}`}
            >
              <button
                type="button"
                aria-expanded={itens.length ? aberto : undefined}
                aria-controls={aberto && itens.length ? painelId : undefined}
                disabled={itens.length === 0}
                onClick={() => setActiveModule(aberto ? null : mod.nome)}
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border bg-white p-5 text-left shadow-sm enabled:hover:border-blue-200 enabled:hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-default sm:p-6 ${movimentoReduzido ? "" : "transition duration-200 enabled:hover:-translate-y-0.5 enabled:active:translate-y-0"} ${aberto ? "border-blue-300 ring-2 ring-blue-100" : "border-slate-200/80"}`}
              >
                <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${mod.cor}`} />
                <span aria-hidden="true" className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${mod.cor}`}>
                  <mod.icon className="h-5 w-5" />
                </span>
                <h3 className="mb-2 text-lg font-bold text-slate-900">{mod.nome}</h3>
                <p className="mb-5 text-sm text-slate-600">{mod.desc}</p>
                <span className={`mt-auto inline-flex min-h-9 items-center gap-2 self-start rounded-lg px-3 text-sm font-semibold ${movimentoReduzido ? "" : "transition-colors"} ${itens.length ? "bg-blue-50 text-blue-800 group-hover:bg-blue-100" : "bg-slate-100 text-slate-600"}`}>
                  {itens.length ? "Acessar" : "Em breve"}
                  {itens.length > 0 && <ChevronDown aria-hidden="true" className={`h-4 w-4 ${movimentoReduzido ? "" : "transition-transform"} ${aberto ? "rotate-180" : ""}`} />}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {aberto && itens.length > 0 && (
                  <motion.div
                    id={painelId}
                    initial={movimentoReduzido ? false : { opacity: 0, y: -7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={movimentoReduzido ? { opacity: 1 } : { opacity: 0, y: -5 }}
                    transition={{ duration: movimentoReduzido ? 0 : 0.18, ease: "easeOut" }}
                    onKeyDown={event => {
                      if (event.key === "Escape") {
                        event.preventDefault();
                        event.currentTarget.parentElement?.querySelector("button")?.focus();
                        setActiveModule(null);
                      }
                    }}
                    className="absolute inset-x-0 top-full mt-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg"
                  >
                    {itens.map(opt => (
                      <button
                        key={opt.path}
                        type="button"
                        onClick={() => navigate(opt.path)}
                        className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 ${movimentoReduzido ? "" : "transition-colors"}`}
                      >
                        <opt.icon aria-hidden="true" className="h-4 w-4 shrink-0 text-blue-600" />
                        <span className="flex-1">{opt.label}</span>
                        <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
      <LugiaNexus />
    </div>
  );
}

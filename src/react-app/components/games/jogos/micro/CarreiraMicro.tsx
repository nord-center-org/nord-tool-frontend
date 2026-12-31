import { nomeJogo } from "@/react-app/utils/games/catalogo";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Flag, Gauge, Grip, Trophy, Zap } from "lucide-react";
import { apiFetch } from "@/react-app/services/apiClient";
import { PISTAS_MICRO, type MelhoriasMicro, type PistaMicro } from "@/react-app/utils/games/microCorrida";
import { som } from "../../audio/sintetizador";
import { avatarDaVaga } from "../../central/sprites";
import MolduraPartida, { type GanchosMotor, type VagaJogo } from "../../comum/MolduraPartida";
import { criarMotorMicro } from "./MotorMicro";

type Tipo = keyof MelhoriasMicro;
interface Carreira {
  campeonato: number; etapa: number; saldo: number; classificacao: number[];
  melhorias: MelhoriasMicro; revisao: number;
}
interface Corrida {
  pista: PistaMicro; revisao: number; melhorias: MelhoriasMicro; nivel: "facil" | "medio" | "dificil";
}
const BASE = "/games/carreiras/f1";
const TIMES = ["Você", "Lia Curva", "Raul Vento", "Maya Pista", "Ciro Box", "Noa Reta"];
const CAMPEONATOS = [
  { nome: "Da Oficina ao Grid", historia: "Um carro emprestado, cinco rivais e três corridas para mostrar serviço.", nivel: "facil", pistas: ["oficina", "farol", "laranjal"] },
  { nome: "A Liga das Curvas", historia: "As equipes já repararam em você. Agora cada ultrapassagem custa espaço.", nivel: "medio", pistas: ["cafe", "viaduto", "dunas"] },
  { nome: "Grande Prêmio Nord", historia: "O grid mais rápido da temporada. Ganhe na pista e cuide do equipamento.", nivel: "dificil", pistas: ["cidade", "vulcao", "lunar"] },
] as const;
const pecas = [
  { id: "motor", nome: "Motor", efeito: "Mais aceleração e velocidade no asfalto.", Icone: Gauge },
  { id: "aderencia", nome: "Pneus", efeito: "Menos derrapagem ao contornar a curva.", Icone: Grip },
  { id: "turbo", nome: "Turbo", efeito: "A carga dura mais quando você acelera.", Icone: Zap },
] as const;
const botao = "inline-flex items-center gap-2 border-l-4 border-rose-400 bg-rose-950 px-4 py-2.5 font-mono text-sm font-black uppercase text-rose-50 hover:bg-rose-800 focus-visible:ring-2 focus-visible:ring-rose-200 disabled:opacity-45";

function corridaDo(campeonato: number) {
  return CAMPEONATOS[campeonato] ?? CAMPEONATOS[0];
}
async function pedir(sufixo = "", dados?: unknown) {
  const c = await apiFetch<Carreira>(BASE + sufixo, dados === undefined ?
    { cache: "no-store" } : { method: "POST", body: JSON.stringify(dados) });
  if (!c || ![c.revisao, c.campeonato, c.etapa, c.saldo].every(x => Number.isInteger(x) && x >= 0)
    || c.campeonato >= CAMPEONATOS.length || c.etapa > 3 || !Array.isArray(c.classificacao) || c.classificacao.length !== 6
    || !c.classificacao.every(x => Number.isInteger(x) && x >= 0) || !c.melhorias
    || !pecas.every(({id}) => Number.isInteger(c.melhorias[id]) && c.melhorias[id] >= 0 && c.melhorias[id] <= 3)) {
    throw new Error("O servidor não confirmou os dados da carreira.");
  }
  return c;
}

function CorridaCarreira({ corrida, confirmar, sair, aviso }: {
  corrida: Corrida; confirmar: (ordem: number[]) => void; sair: () => void; aviso: React.ReactNode;
}) {
  const [vagas] = useState<VagaJogo[]>(() => TIMES.map((nome, id) => ({
    nome, bot: id === 0 ? null : corrida.nivel, avatar: avatarDaVaga(id, null),
  })));
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("nord:f1-previa", { detail: true }));
    return () => { window.dispatchEvent(new CustomEvent("nord:f1-previa", { detail: false })); };
  }, []);
  const receber = useRef(confirmar);
  receber.current = confirmar;
  const criar = useCallback((caixa: HTMLDivElement, ganchos: GanchosMotor) =>
    criarMotorMicro(caixa, vagas, "voltas", corrida.pista, ganchos, true,
      corrida.melhorias, ordem => receber.current(ordem)), [corrida, vagas]);
  return <div>
    <MolduraPartida perfilEntrada="corrida" telaLimpa titulo={nomeJogo("micro")} modoRotulo="Modo história" detalhe={PISTAS_MICRO[corrida.pista].nome}
      vagas={vagas} vitoriasParaVencer={1} bpm={0} botoes={{ a: "Turbo", b: "Freio" }} criarMotor={criar}
      ajudaTeclado="↑ acelera · ↓/X freia · ←/→ dirige · Espaço/Z: turbo · LT/RT: freio/acelera · Esc/P: pausa"
      onSair={sair} avisoFim={aviso} acaoFim={{ rotulo: "Voltar ao campeonato", aoClicar: sair }} />
  </div>;
}

export default function CarreiraMicro() {
  const [dados, setDados] = useState<Carreira>();
  const [corrida, setCorrida] = useState<Corrida>();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [retorno, setRetorno] = useState("");
  const resultado = useRef<number[] | null>(null);
  const travado = useRef(false);

  const carregar = useCallback(async () => {
    setErro("");
    try { setDados(await pedir()); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível abrir a carreira."); }
  }, []);

  useEffect(() => { void carregar(); }, [carregar]);

  async function mutar(acao: string, entrada: object, texto: string) {
    if (travado.current) return;
    travado.current = true;
    setEnviando(true); setErro("");
    try {
      setDados(await pedir(acao, entrada));
      setRetorno(texto);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar o progresso.");
    } finally { travado.current = false; setEnviando(false); }
  }

  const salvo = Boolean(dados && corrida && dados.revisao > corrida.revisao);
  const concluir = (ordem: number[]) => {
    if (corrida && !resultado.current) {
      resultado.current = ordem;
      void mutar("/resultado", { revisao: corrida.revisao, ordem }, "Resultado registrado no campeonato.");
    }
  };
  const sair = () => {
    if (travado.current) return;
    if (resultado.current && !salvo && !window.confirm("O resultado ainda não foi salvo. Sair da prova mesmo assim?")) return;
    resultado.current = null; setCorrida(undefined);
  };

  if (!dados) return <div className="space-y-2">
    {erro ? <><p role="alert" className="text-rose-200">{erro}</p>
      <button type="button" className={botao} onClick={() => void carregar()}>Tentar novamente</button></> :
      <p role="status" className="text-slate-200">Carregando o seu campeonato…</p>}
  </div>;

  const atual = corridaDo(dados.campeonato);
  const final = dados.etapa >= atual.pistas.length;
  const tabela = dados.classificacao.map((pontos, id) => ({ pontos, id })).sort((a, b) => b.pontos - a.pontos || a.id - b.id);
  return <div className="space-y-5">
    <section className="space-y-3 border-l-4 border-rose-400 bg-slate-900/85 p-4">
      <p className="font-mono text-xs uppercase text-rose-300">Campeonato {dados.campeonato + 1}/{CAMPEONATOS.length}</p>
      <h3 className="text-xl font-black italic uppercase text-white">{atual.nome}</h3>
      <p className="text-sm text-slate-300">{atual.historia}</p>
      <ol className="space-y-1.5 text-sm">
        {atual.pistas.map((id, i) => <li key={id} className={i === dados.etapa ? "font-bold text-rose-200" : "text-slate-300"}>
          {i < dados.etapa ? "✓" : i + 1 + "."} {PISTAS_MICRO[id].nome}
        </li>)}
      </ol>
      {!final ? <button type="button" className={botao} disabled={enviando} onClick={() => {
        resultado.current = null; setErro(""); setRetorno(""); som.destravar();
        setCorrida({ pista: atual.pistas[dados.etapa], revisao: dados.revisao, melhorias: dados.melhorias, nivel: atual.nivel });
      }}><Flag size={17} aria-hidden /> Correr próxima etapa</button> :
        dados.campeonato < CAMPEONATOS.length - 1 ?
          <button type="button" className={botao} disabled={enviando} onClick={() => void mutar("/avancar", { revisao: dados.revisao }, "Próximo campeonato liberado.")}>
            <Trophy size={17} aria-hidden /> Próximo campeonato
          </button> : <p className="font-bold text-amber-200">Temporada concluída.</p>}
    </section>

    <section className="space-y-2 text-sm" aria-label="Ranking do campeonato">
      <h3 className="font-mono font-black uppercase text-rose-200">Ranking do campeonato</h3>
      <ol className="divide-y divide-slate-800 border border-slate-700">
        {tabela.map((p, i) => <li key={p.id} className={`flex justify-between gap-3 px-3 py-2 ${p.id === 0 ? "bg-rose-950/75 text-rose-100" : "text-white"}`}>
          <span>{i + 1}. {TIMES[p.id]}</span><strong>{p.pontos} pts</strong>
        </li>)}
      </ol>
    </section>

    <section aria-label="Garagem" className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <h3 className="font-mono font-black uppercase text-rose-200">Garagem</h3>
        <p className="text-sm font-bold text-emerald-300">{dados.saldo.toLocaleString("pt-BR")} créditos virtuais</p>
      </div>
      {pecas.map(({ id, nome, efeito, Icone }) => {
        const nivel = dados.melhorias[id], preco = 300 * (nivel + 1);
        return <div key={id} className="flex flex-wrap items-center justify-between gap-2 border border-white/15 bg-slate-900 px-3 py-2">
          <div><p className="inline-flex items-center gap-2 text-sm font-bold text-white"><Icone size={16} aria-hidden /> {nome} {nivel}/3</p>
            <p className="text-xs text-slate-300">{efeito}</p></div>
          <button type="button" className={botao} disabled={enviando || nivel >= 3 || dados.saldo < preco}
            onClick={() => void mutar("/melhorias", { revisao: dados.revisao, tipo: id satisfies Tipo }, nome + " melhorado.")}>
            {nivel >= 3 ? "Máximo" : `${preco} cr`}
          </button>
        </div>;
      })}
    </section>
    {erro && <p role="alert" className="text-sm text-rose-200">{erro}</p>}
    {retorno && <p role="status" className="text-sm text-emerald-200">{retorno}</p>}
    {corrida && createPortal(<CorridaCarreira corrida={corrida} confirmar={concluir} sair={sair} aviso={<div className="mt-3">
      {enviando && <p role="status">Salvando o resultado…</p>}
      {salvo && <p className="font-bold text-emerald-700">{retorno}</p>}
      {erro && <><p role="alert" className="text-rose-800">{erro}</p>
        {!salvo && resultado.current && <button type="button" className={botao} onClick={() => {
          if (resultado.current) void mutar("/resultado", { revisao: corrida.revisao, ordem: resultado.current }, "Resultado registrado no campeonato.");
        }}>Tentar salvar</button>}</>}
    </div>} />, document.body)}
  </div>;
}

/**
 * Laboratório da Copa: abre qualquer jogo da Copa no modo rápido com 3 jogadores, sem conta, API ou gravação.
 * ?jogo=<id>&bots=<0..3>&dif=facil|medio|dificil. Com bots=3, a partida corre sozinha (bom para ver se termina).
 * O estado fica em window.__copaQA (fase, resultado, tempo) para testes automatizados.
 */
import { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import MolduraPartida, { type FasePartida, type ResultadoPartida, type VagaJogo } from "../src/react-app/components/games/comum/MolduraPartida";
import { fabricaDoMotor, type FabricaMotor } from "../src/react-app/components/games/jogos/fabricas";
import { avatarDaVaga } from "../src/react-app/components/games/central/sprites";
import { configPadrao, JOGAVEIS, MODOS_COPA_RAPIDA, rotuloDoModo } from "../src/react-app/utils/games/registroJogos";
import { JOGOS_DA_VITRINE } from "../src/react-app/utils/games/catalogo";
import type { Dificuldade } from "../src/react-app/utils/games/bombas";
import "../src/react-app/index.css";

declare global { interface Window { __copaQA?: { jogo: string; fase: FasePartida | "carregando"; resultado: ResultadoPartida | null; inicio: number; fim?: number } } }

const q = new URLSearchParams(location.search);
const jogo = q.get("jogo") ?? "";
const bots = Math.max(0, Math.min(3, Number(q.get("bots") ?? 2)));
const dif = (["facil", "medio", "dificil"].includes(q.get("dif") ?? "") ? q.get("dif") : "medio") as Dificuldade;

function Partida() {
  const [fabrica, setFabrica] = useState<FabricaMotor | null>(null);
  const [erro, setErro] = useState("");
  const modo = new URLSearchParams(location.search).get("modo") ?? MODOS_COPA_RAPIDA[jogo] ?? "";
  const cenario = q.get("pista") ?? (jogo === "kart" ? "aleatoria:copa" : configPadrao(jogo).cenario);
  const [vagas] = useState<VagaJogo[]>(() => Array.from({ length: 3 }, (_, i) => ({ nome: i < 3 - bots ? `Jogador ${i + 1}` : `Bot ${i + 1}`, bot: i < 3 - bots ? null : dif, avatar: avatarDaVaga(i, null), ...(i > 0 && i < 3 - bots ? { gamepad: i } : {}) })));
  useEffect(() => {
    window.__copaQA = { jogo, fase: "carregando", resultado: null, inicio: performance.now() };
    fabricaDoMotor(jogo).then(f => f ? setFabrica(() => f) : setErro("Sem fábrica de motor")).catch(e => setErro(String(e)));
  }, []);
  const criarMotor = useCallback<Parameters<typeof MolduraPartida>[0]["criarMotor"]>((caixa, ganchos) => fabrica!(caixa, vagas, modo, cenario, ganchos), [fabrica, vagas, modo, cenario]);
  if (erro) return <p className="p-8 text-red-300" data-testid="erro">{erro}</p>;
  if (!fabrica) return <p className="p-8 text-white">Carregando {jogo}…</p>;
  const nome = JOGOS_DA_VITRINE.find(j => j.id === jogo)?.nome ?? jogo;
  const d = JOGAVEIS[jogo];
  return <MolduraPartida titulo={nome} modoRotulo={rotuloDoModo(jogo, modo, 3)} detalhe="Laboratório da Copa" vagas={vagas} criarMotor={criarMotor}
    vitoriasParaVencer={1} umaRodada botoes={d?.botoes ?? { a: "A", b: "B" }} ajudaTeclado="Teste local"
    onFase={f => { if (window.__copaQA) window.__copaQA.fase = f; }}
    onFim={r => { if (window.__copaQA) { window.__copaQA.resultado = r; window.__copaQA.fim = performance.now(); } }}
    onSair={() => { location.search = ""; }} />;
}

function Lista() {
  const ids = Object.keys(MODOS_COPA_RAPIDA);
  return <main className="min-h-screen bg-slate-950 p-8 text-white"><h1 className="text-3xl font-black">Laboratório · Copa</h1>
    <p className="my-3 text-slate-300">3 jogadores, modo da Copa, sem login. bots=2 (você + 2 bots), bots=3 (corre sozinho).</p>
    <ul className="grid gap-2 sm:grid-cols-3">{ids.map(id => <li key={id} className="flex gap-3"><a className="underline" href={`?jogo=${id}&bots=2`}>{JOGOS_DA_VITRINE.find(j => j.id === id)?.nome ?? id}</a><a className="text-slate-400 underline" href={`?jogo=${id}&bots=3`}>só bots</a></li>)}</ul></main>;
}

/** ?pad=1: gamepad virtual no índice 0 que muda de direção e aperta A/B como uma pessoa (teste da entrada humana sem controle físico). */
if (q.get("pad") === "1") {
  const botoes = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
  const pad = { id: "Gamepad virtual (QA)", index: 0, connected: true, mapping: "standard", timestamp: 0, axes: [0, 0, 0, 0], buttons: botoes, vibrationActuator: null, hapticActuators: [] };
  Object.defineProperty(navigator, "getGamepads", { configurable: true, value: () => [pad, null, null, null] });
  let t = 0;
  setInterval(() => {
    t++;
    const dir = Math.floor(Math.random() * 5);
    pad.axes[0] = dir === 1 ? 1 : dir === 2 ? -1 : (Math.random() < .3 ? Math.random() * 2 - 1 : 0);
    pad.axes[1] = dir === 3 ? 1 : dir === 4 ? -1 : 0;
    botoes.forEach(b => { b.pressed = false; b.value = 0; });
    const aperta = (i: number) => { botoes[i].pressed = true; botoes[i].value = 1; };
    if (Math.random() < .55) aperta(0);
    if (Math.random() < .25) aperta(1);
    if (dir) aperta([0, 15, 14, 13, 12][dir]);
    pad.timestamp = t;
  }, 260);
  window.dispatchEvent(Object.assign(new Event("gamepadconnected"), { gamepad: pad }));
}

createRoot(document.getElementById("root")!).render(jogo ? <Partida /> : <Lista />);

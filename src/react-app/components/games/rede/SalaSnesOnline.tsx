import { useEffect, useRef, useState } from "react";
import { API_BASE } from "@/react-app/config/api";
import { bibliotecaConta, type JogoConta } from "@/react-app/games-player/bibliotecaConta";
import { salasService, type GameSala, type SalaSnesPublica } from "@/react-app/services/GamesService";
import { urlDoSocket } from "@/react-app/utils/games/sala";

export const SNES_ONLINE_HABILITADO = import.meta.env.VITE_GAMES_SNES_ONLINE === "true";
const HASH = /^[0-9a-f]{64}$/;
const ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const MASCARA = 4095;
const QUADRO_MAX = 1_300_000;
const MAX_REPLAY = 18000;
const LOTES_PENDENTES = 256;
type Quadro = [number, number, number];
const inteiroEntre = (x: unknown, min: number, max: number): x is number =>
  typeof x === "number" && Number.isInteger(x) && x >= min && x <= max;
const quadroValido = (x: unknown): x is Quadro => Array.isArray(x) && x.length === 3
  && inteiroEntre(x[0], 0, QUADRO_MAX) && inteiroEntre(x[1], 0, MASCARA) && inteiroEntre(x[2], 0, MASCARA);

function nonceNovo() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), v => v.toString(16).padStart(2, "0")).join("");
}

/** Somente esta janela autenticada vê o bilhete. O popup isolado nunca abre Socket nem recebe a ROM pela ponte. */
function ligarPartida(
  popup: Window, localId: string, jogo: JogoConta, sala: GameSala,
  aoEstado: (texto: string) => void, aoFechar: (motivo: string) => void,
): () => void {
  if (!ID.test(localId) || !HASH.test(jogo.sha256) || sala.jogo !== `sn-${jogo.id}`) throw new Error("Cartucho da sala inválido.");
  const origem = window.location.origin, nonce = nonceNovo();
  const canal = new MessageChannel();
  const socket = new WebSocket(urlDoSocket(API_BASE, origem, sala.bilhete));
  let aberto = true, passouPorta = false, prontoSocket = false, iniciou = false;
  let preparo: { sha256: string; motor: string; pal: boolean } | null = null;
  let quadro = 0, mask1 = 0, mask2 = 0, ultimoLocal = -1, ultimoRemoto = -1;
  let ultimoPulso = performance.now(), ultimoPong = performance.now();
  const espectador = sala.espectador === true;
  let verInicio: { motor: string; pal: boolean; sha256: string; geracao: number } | null = null;
  let geracaoReplay = 0, replayAtivo = false, reconhecido = 0;
  const recibos = new Map<number, Quadro>();
  const abortarReplay = new AbortController();
  let pagina: Quadro[] = [];
  let buscando = false, cursorServidor = 0;
  const limiteSocket = 64 * 1024;
  const enviar = (m: unknown) => {
    if (!aberto || socket.readyState !== WebSocket.OPEN || socket.bufferedAmount > limiteSocket) return false;
    socket.send(JSON.stringify(m));
    return true;
  };

  const fechar = (motivo: string, informarServidor = true) => {
    if (!aberto) return;
    if (informarServidor) enviar({ t: "sair" });
    aberto = false;
    abortarReplay.abort();
    recibos.clear();
    window.clearInterval(intervalo);
    window.clearTimeout(prazo);
    window.removeEventListener("message", saudar);
    try { canal.port1.postMessage({ t: "parar" }); } catch { /* porta já encerrada */ }
    canal.port1.close();
    if (!passouPorta) canal.port2.close();
    socket.close();
    aoFechar(motivo);
  };

  function encaminhar(d: Quadro) {
    quadro++;
    canal.port1.postMessage({ t: "quadro", d });
  }

  function iniciarEspectador() {
    if (!aberto || iniciou || !prontoSocket || !preparo || !verInicio) return;
    if (preparo.motor !== verInicio.motor || preparo.pal !== verInicio.pal || preparo.sha256 !== verInicio.sha256) {
      fechar("Este cartucho ou emulador não corresponde à partida.", false);
      return;
    }
    iniciou = true;
    geracaoReplay = verInicio.geracao;
    replayAtivo = true;
    ultimoPulso = performance.now();
    canal.port1.postMessage({ t: "iniciar" });
    aoEstado("Entrando como espectador. Sincronizando a partida…");
    void sincronizar();
  }

  async function sincronizar() {
    if (!aberto || !iniciou || !espectador || buscando) return;
    buscando = true;
    try {
      while (aberto && replayAtivo && quadro - reconhecido < LOTES_PENDENTES) {
        if (!pagina.length) {
          if (quadro >= cursorServidor && (cursorServidor > 0 || recibos.has(0))) {
            // O WebSocket só entrega lotes completos. Se não há lacuna, dele
            // vieram os quadros futuros, do mesmo socket e na mesma ordem.
            const primeiro = recibos.keys().next().value;
            if (primeiro === undefined || primeiro <= quadro) {
              replayAtivo = false;
              canal.port1.postMessage({ t: "ao-vivo" });
              aoEstado("Assistindo à partida. Seu controle não interfere no jogo.");
              break;
            }
          }
          const dados = await salasService.quadrosSnes(sala.codigo, quadro, abortarReplay.signal);
          if (!aberto) return;
          if (!dados?.disponivel || dados.geracao !== geracaoReplay ||
            !inteiroEntre(dados.ate, quadro, MAX_REPLAY) || !Array.isArray(dados.quadros)
            || dados.quadros.length > 512 || dados.quadros.length !== Math.min(512, dados.ate - quadro)
            || !dados.quadros.every((d, i) => quadroValido(d) && d[0] === quadro + i)) {
            throw new Error("Não há histórico suficiente para entrar como espectador nesta partida.");
          }
          cursorServidor = dados.ate;
          pagina = dados.quadros as Quadro[];
          ultimoPulso = performance.now();
          if (!pagina.length) {
            const primeiro = recibos.keys().next().value;
            if (primeiro === undefined || primeiro <= quadro) {
              replayAtivo = false;
              canal.port1.postMessage({ t: "ao-vivo" });
              aoEstado("Assistindo à partida. Seu controle não interfere no jogo.");
            }
            break;
          }
        }
        const quantidade = Math.min(LOTES_PENDENTES - (quadro - reconhecido), pagina.length);
        for (const d of pagina.splice(0, quantidade)) {
          recibos.delete(d[0]);
          encaminhar(d);
        }
      }
      if (!replayAtivo) {
        for (const [n, d] of recibos) {
          if (n < quadro) { recibos.delete(n); continue; }
          if (n !== quadro) throw new Error("A transmissão perdeu um quadro.");
          recibos.delete(n);
          encaminhar(d);
        }
      }
    } catch (e) {
      if (aberto) fechar(e instanceof Error ? e.message : "A transmissão não pôde ser sincronizada.", false);
    } finally { buscando = false; }
  }

  const mandarPronto = () => {
    if (espectador) { iniciarEspectador(); return; }
    if (preparo && prontoSocket && !enviar({ t: "snes-pronto", ...preparo })) fechar("A conexão ficou lenta. Abra outra partida.");
  };

  function saudar(e: MessageEvent) {
    if (!aberto || passouPorta || e.origin !== origem || e.source !== popup) return;
    if (e.data?.t !== "nord-snes:hello" || e.data.v !== 1 || e.data.nonce !== nonce) return;
    passouPorta = true;
    window.removeEventListener("message", saudar);
    popup.postMessage({ t: "nord-snes:init", v: 1, nonce, sha256: jogo.sha256, anfitriao: sala.anfitriao, ...(espectador ? { espectador: true } : {}) }, origem, [canal.port2]);
  }

  canal.port1.onmessage = (e: MessageEvent) => {
    if (!aberto || !e.data || typeof e.data !== "object") return;
    const m = e.data;
    if (m.t === "pronto") {
      if (preparo || m.v !== 1 || m.sha256 !== jogo.sha256 || typeof m.build !== "string" || !HASH.test(m.build) || typeof m.pal !== "boolean") {
        fechar("O cartucho ou o emulador não corresponde à sala."); return;
      }
      preparo = { sha256: jogo.sha256, motor: m.build, pal: m.pal };
      aoEstado("Seu jogo está pronto. Aguardando o outro jogador…");
      mandarPronto();
    } else if (m.t === "replay-ack" && espectador && inteiroEntre(m.n, reconhecido, quadro - 1)) {
      reconhecido = m.n + 1;
      ultimoPulso = performance.now();
      void sincronizar();
    } else if (m.t === "entrada" && iniciou && !espectador && inteiroEntre(m.n, 0, QUADRO_MAX) && m.n > ultimoLocal && inteiroEntre(m.mask, 0, MASCARA)) {
      ultimoLocal = m.n;
      if (sala.anfitriao) mask1 = m.mask;
      else if (!enviar({ t: "snes-entrada", n: m.n, mask: m.mask })) fechar("Controle desconectado.");
    } else if (m.t === "pulso" && iniciou && sala.anfitriao && inteiroEntre(m.q, 1, 4)) {
      ultimoPulso = performance.now();
      const quadros: Quadro[] = [];
      for (let i = 0; i < m.q; i++) quadros.push([quadro++, mask1, mask2]);
      if (!enviar({ t: "snes-quadros", d: quadros })) { fechar("A conexão ficou lenta. Abra outra partida."); return; }
      for (const d of quadros) canal.port1.postMessage({ t: "quadro", d });
    } else if (m.t === "pong") ultimoPong = performance.now();
    else if (m.t === "encerrado") {
      const motivo = m.motivo === "sincronia" ? "O jogo perdeu a sincronia." :
        m.motivo === "janela" ? "Uma janela de jogo foi fechada ou saiu de primeiro plano." :
        "O emulador encerrou a conexão.";
      fechar(`${motivo} Abra outra partida.`);
    }
  };

  socket.onmessage = e => {
    if (!aberto || typeof e.data !== "string" || e.data.length > 16384) return;
    let m;
    try { m = JSON.parse(e.data); } catch { fechar("Mensagem de sala inválida."); return; }
    if (!m || typeof m.t !== "string") return;
    if (m.t === "sala") {
      if (prontoSocket || m.jogo !== sala.jogo || m.codigo !== sala.codigo || m.vaga !== sala.vaga) {
        fechar("O bilhete não corresponde à sala."); return;
      }
      prontoSocket = true;
      mandarPronto();
    } else if (m.t === "snes-iniciar") {
      if (espectador) {
        if (verInicio || !HASH.test(m.motor) || m.sha256 !== jogo.sha256 || typeof m.pal !== "boolean" ||
          !inteiroEntre(m.geracao, 0, QUADRO_MAX) || m.replayDisponivel !== true) {
          fechar("Não há histórico suficiente para assistir a esta partida.", false);
          return;
        }
        verInicio = { motor: m.motor, pal: m.pal, sha256: m.sha256, geracao: m.geracao };
        iniciarEspectador();
        return;
      }
      if (iniciou || !preparo || !prontoSocket) { fechar("A sala iniciou fora de ordem."); return; }
      iniciou = true;
      ultimoPulso = performance.now();
      canal.port1.postMessage({ t: "iniciar" });
      aoEstado("Partida iniciada. O controle está na tela do jogo.");
    } else if (m.t === "snes-entrada" && iniciou && sala.anfitriao && inteiroEntre(m.n, 0, QUADRO_MAX) && m.n > ultimoRemoto && inteiroEntre(m.mask, 0, MASCARA)) {
      ultimoRemoto = m.n;
      mask2 = m.mask;
    } else if (m.t === "snes-quadros" && espectador && verInicio) {
      const lote = m.d;
      if (!Array.isArray(lote) || lote.length < 1 || lote.length > 8 ||
        !lote.every((d, i) => quadroValido(d) && d[0] === lote[0][0] + i)) {
        fechar("A transmissão perdeu a sincronia.", false); return;
      }
      for (const d of lote as Quadro[]) if (d[0] >= quadro) recibos.set(d[0], d);
      if (recibos.size > MAX_REPLAY) { fechar("A transmissão ficou lenta.", false); return; }
      ultimoPulso = performance.now();
      void sincronizar();
    } else if (m.t === "snes-quadros" && iniciou && !sala.anfitriao) {
      const lote = m.d;
      if (!Array.isArray(lote) || lote.length < 1 || lote.length > 8 || !lote.every((d, i) => quadroValido(d) && d[0] === quadro + i)) {
        fechar("A partida perdeu a sincronia. Abra outra sala."); return;
      }
      quadro += lote.length;
      ultimoPulso = performance.now();
      for (const d of lote) canal.port1.postMessage({ t: "quadro", d });
    } else if (m.t === "snes-pausa") {
      fechar("Um jogador desconectou. Você pode voltar pela ficha do jogo.", false);
    } else if (m.t === "fechada" || m.t === "erro") {
      const texto = m.t === "fechada" ? m.motivo : m.m;
      fechar(typeof texto === "string" ? texto : "A sala encerrou.", false);
    }
  };
  socket.onclose = () => fechar("A conexão terminou. Abra outra partida.", false);
  socket.onerror = () => fechar("O NordTool não conseguiu abrir a conexão da sala.", false);
  window.addEventListener("message", saudar);
  const intervalo = window.setInterval(() => {
    const agora = performance.now();
    if (popup.closed || agora - ultimoPong > 14000 || (iniciou && agora - ultimoPulso > 6500)) {
      fechar("O emulador parou de responder. Abra outra partida."); return;
    }
    if (passouPorta) canal.port1.postMessage({ t: "ping" });
    if (prontoSocket) enviar({ t: "ping" });
  }, 2500);
  const prazo = window.setTimeout(() => { if (!preparo || !prontoSocket) fechar("A preparação da partida demorou demais."); }, 14000);
  popup.location.replace(`${origem}/games-player/snes/index.html?jogo=${encodeURIComponent(localId)}#online=${nonce}`);
  return () => fechar("Você saiu da partida.");
}

/** Descobre as partidas do cartucho sem pedir código ao jogador. */
export default function SalaSnesOnline({ dono, jogo, aoJogarLocal, ocupado }: {
  dono: string; jogo: JogoConta; aoJogarLocal: () => void; ocupado: boolean;
}) {
  const [salas, setSalas] = useState<SalaSnesPublica[] | null>(null);
  const [falhaLista, setFalhaLista] = useState(false);
  const [sessao, setSessao] = useState<GameSala | null>(null);
  const [estado, setEstado] = useState("");
  const [trabalhando, setTrabalhando] = useState(false);
  const sair = useRef<(() => void) | null>(null);
  const geracao = useRef(0);
  const iniciando = useRef(false);

  useEffect(() => {
    let ativo = true;
    const abortar = new AbortController();
    let carregando = false;
    async function atualizar() {
      if (carregando) return;
      carregando = true;
      try {
        const lista = await salasService.listarSnes(abortar.signal);
        if (!Array.isArray(lista)) throw new Error("Resposta inválida");
        if (ativo) {
          setSalas(lista.filter(s => s.jogo === `sn-${jogo.id}`));
          setFalhaLista(false);
        }
      } catch { if (ativo) setFalhaLista(true); }
      finally { carregando = false; }
    }
    void atualizar();
    const intervalo = window.setInterval(() => void atualizar(), 5000);
    return () => { ativo = false; abortar.abort(); window.clearInterval(intervalo); };
  }, [jogo.id]);
  useEffect(() => () => { geracao.current++; sair.current?.(); }, []);

  async function iniciar(sala?: SalaSnesPublica) {
    if (iniciando.current || sair.current || !dono || !ID.test(jogo.id)) return;
    const popup = window.open("about:blank", "_blank");
    if (!popup || popup === window) { setEstado("Permita abrir o jogo em uma nova aba no navegador."); return; }
    iniciando.current = true;
    const vez = ++geracao.current;
    setTrabalhando(true);
    setEstado("Preparando o jogo neste aparelho.");
    try {
      const local = await bibliotecaConta.preparar(dono, jogo, pct => { if (vez === geracao.current) setEstado(`Preparando o jogo. ${pct}%`); });
      if (vez !== geracao.current || popup.closed) throw new Error("A janela do jogo foi fechada.");
      const dados = sala ? await salasService.entrarSnes(sala.codigo) : await salasService.criar(`sn-${jogo.id}`);
      if (!dados || dados.jogo !== `sn-${jogo.id}` || vez !== geracao.current || popup.closed) throw new Error("Não foi possível entrar na partida.");
      setSessao(dados);
      sair.current = ligarPartida(popup, local.id, jogo, dados, setEstado, motivo => {
        sair.current = null;
        if (vez === geracao.current) { setSessao(null); setEstado(motivo); }
      });
    } catch (e) {
      if (vez === geracao.current) { setSessao(null); setEstado(e instanceof Error ? e.message : "Não foi possível abrir a partida."); }
      if (!popup.closed) popup.close();
    } finally {
      iniciando.current = false;
      if (vez === geracao.current) setTrabalhando(false);
    }
  }

  async function encerrar() {
    if (!sessao?.anfitriao || iniciando.current) return;
    iniciando.current = true;
    setTrabalhando(true);
    try {
      await salasService.encerrarSnes(sessao.codigo);
      sair.current?.();
      setSessao(null);
      setEstado("Partida encerrada.");
    } catch { setEstado("Não foi possível encerrar a sala. Tente novamente."); }
    finally { iniciando.current = false; setTrabalhando(false); }
  }

  const classeBotao = "inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-cyan-300 px-4 py-2 font-black text-slate-950 hover:bg-cyan-200 disabled:opacity-45";
  return <div className="space-y-3">
    {sessao ? <button type="button" disabled={trabalhando} className="rounded-lg border border-white/20 px-3 py-2 text-sm font-bold"
      onClick={() => { if (sessao.anfitriao) void encerrar(); else sair.current?.(); }}>{sessao.anfitriao ? "Encerrar a partida" : "Sair da partida"}</button>
      : salas && !falhaLista && salas.length ? <ul className="space-y-2" aria-label="Partidas online">
        {salas.map(sala => <li key={sala.codigo} className="space-y-2 rounded-xl border border-white/15 p-3">
          <p className="text-sm font-bold">Partida de {sala.anfitriaoNome || "Jogador"}</p>
          <p className="text-xs text-slate-300">{sala.jogadores}/2 jogadores · {sala.emPartida ? "Em andamento" : sala.anfitriaoConectado ? "Aguardando jogadores" : "Aguardando reconexão"}</p>
          <button type="button" className={classeBotao} disabled={trabalhando || ocupado} onClick={() => void iniciar(sala)}>
            {sala.emPartida || sala.jogadores >= 2 ? "Assistir" : "Ingressar"}
          </button>
        </li>)}
      </ul> : <>
        <button type="button" className={classeBotao} disabled={trabalhando || ocupado || salas === null && !falhaLista} onClick={() => { if (falhaLista) aoJogarLocal(); else void iniciar(); }}>Jogar</button>
        {falhaLista && <p className="text-xs text-slate-300">Partidas online indisponíveis. Você ainda pode jogar neste aparelho.</p>}
        {!falhaLista && salas !== null && <button type="button" className="min-h-9 text-sm font-bold text-cyan-200 underline" disabled={trabalhando || ocupado} onClick={aoJogarLocal}>Jogar sozinho neste aparelho</button>}
      </>}
    {estado && <p role="status" className="text-sm text-cyan-100">{estado}</p>}
  </div>;
}

import {contratoCompativel,contratoConfere,ERRO_CONTRATO} from "@/react-app/utils/games/contratoSala";
import { useEffect, useRef, useState } from "react";
import { API_BASE } from "@/react-app/config/api";
import { bibliotecaConta, type JogoConta } from "@/react-app/games-player/bibliotecaConta";
import { salasService, type GameSala, type SalaSnesPublica } from "@/react-app/services/GamesService";
import { urlDoSocket } from "@/react-app/utils/games/sala";
import { AVISO_PREPARO_SNES, falhaAoPrepararSnes } from "./preparoSnes";
import { decodificarEstadoInicialSnes, ehHashSnes, lerSaveSnes, type SaveSnes } from "./estadoInicialSnes";

import { VAGAS_SALA_SNES } from "@/react-app/utils/games/inventarioEmulacao";
import { cortarRepetidosSnes } from './quadrosSnes';

export const SNES_ONLINE_HABILITADO = import.meta.env.VITE_GAMES_SNES_ONLINE !== "false";
const HASH = /^[0-9a-f]{64}$/;
const ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const MASCARA = 4095;
const QUADRO_MAX = 1_300_000;
const MAX_REPLAY = 18000;
const LOTES_PENDENTES = 256;
export const TOTAL_SNES = VAGAS_SALA_SNES;
type Quadro = [number, number, number, number, number, number];
const inteiroEntre = (x: unknown, min: number, max: number): x is number =>
  typeof x === "number" && Number.isInteger(x) && x >= min && x <= max;
const quadroValido = (x: unknown): x is Quadro => Array.isArray(x) && x.length === TOTAL_SNES + 1
  && inteiroEntre(x[0], 0, QUADRO_MAX) && x.slice(1).every(v => inteiroEntre(v, 0, MASCARA));

function nonceNovo() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), v => v.toString(16).padStart(2, "0")).join("");
}

/** Somente esta janela autenticada vê o bilhete. O popup isolado nunca abre Socket nem recebe a ROM pela ponte. */
function ligarPartida(
  iframe: HTMLIFrameElement, localId: string, jogo: JogoConta, sala: GameSala,
  aoEstado: (texto: string) => void, aoFechar: (motivo: string) => void, aoLider: (lider: boolean) => void, aoInicio: () => void, aoJogar: () => void,
  aoRestaurar: (save: SaveSnes, responder: (motivo: string) => void) => void,
) {
  const janela = iframe.contentWindow;
  if (!janela) throw new Error("O player não abriu.");
  if (!ID.test(localId) || !HASH.test(jogo.sha256) || sala.jogo !== `sn-${jogo.id}`) throw new Error("Cartucho da sala inválido.");
  if(!contratoCompativel(sala.contrato,sala.jogo))throw new Error(ERRO_CONTRATO);
  const origem = window.location.origin, nonce = nonceNovo();
  const canal = new MessageChannel();
  const socket = new WebSocket(urlDoSocket(API_BASE, origem, sala.bilhete));
  let aberto = true, passouPorta = false, prontoSocket = false, iniciou = false;
  let podeSinalizarQuadro = false, mostrouQuadro = false, esperandoQuadroDesde: number | null = null;
  function pedirPrimeiroQuadro() {
    if (!podeSinalizarQuadro) { aoInicio(); return; }
    esperandoQuadroDesde = performance.now();
    aoEstado('Sincronizado. Preparando a primeira imagem do jogo.');
  }
  let preparo: { sha256: string; motor: string; pal: boolean } | null = null;
  let shaInicial: string | undefined, recebeuEstado = false, preparandoEstado = false, prontoEnviado = false;
  const estadoPronto = () => !shaInicial || recebeuEstado;
  const condizEstado = (v: unknown) => v === shaInicial;
  let quadro = 0, quadroPedido = 0, ultimoLocal = -1;
  let servidorTemRelogio = false, playerTemRelogio = false, relogioServidor = false;
  let ecoServidor = false, ecoPlayer = false, inicioDireto = false, inicioPedido = false, registrouJogo = false;
  const registrarJogo = () => {
    if (!registrouJogo && !espectador) { registrouJogo = true; aoJogar(); }
  };
  const eco = () => ecoServidor && ecoPlayer;
  const sinalEco = () => ({ ...(eco() ? { eco: true } : {}), ...(relogioServidor && playerTemRelogio ? { relogio: true } : {}) });
  const mascaras = Array<number>(TOTAL_SNES).fill(0), sequencias = Array<number>(TOTAL_SNES).fill(-1);
  const inicioConexao = performance.now();
  let emuladorConectouEm: number | null = null;
  let avisouPreparo = false;
  let ultimoPulso = inicioConexao, ultimoPong = inicioConexao;
  const espectador = sala.espectador === true;
  let anfitriao = sala.anfitriao, mascaraLocal = 0;
  let verInicio: { motor: string; pal: boolean; sha256: string; geracao: number } | null = null;
  let geracaoReplay = 0, replayAtivo = false, reconhecido = 0;
  const recibos = new Map<number, Quadro>();
  const abortarReplay = new AbortController();
  let pagina: Quadro[] = [];
  let buscando = false, cursorServidor = 0;
  // No máximo uma página à frente: enquanto o player aplica a atual, a rede traz a próxima.
  const pedirPagina = (desde: number) => salasService.quadrosSnes(sala.codigo, desde, abortarReplay.signal)
    .then(dados => ({ dados }), (erro: unknown) => ({ erro }));
  let proximaPagina: { desde: number; pedido: ReturnType<typeof pedirPagina> } | null = null;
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

  function encaminharReprise(lote: Quadro[]) {
    if (!ecoPlayer) {
      for (const d of lote) encaminhar(d);
      return;
    }
    // Menos trocas de contexto; lotes pequenos mantêm o emulador responsivo.
    for (let i = 0; i < lote.length; i += 32) {
      const d = lote.slice(i, i + 32);
      quadro += d.length;
      canal.port1.postMessage({ t: "reprise-lote", d });
    }
  }

  function iniciarComReplay() {
    if (!aberto || iniciou || !prontoSocket || !preparo || !verInicio || !estadoPronto()) return;
    if (preparo.motor !== verInicio.motor || preparo.pal !== verInicio.pal || preparo.sha256 !== verInicio.sha256) {
      fechar("Este cartucho ou emulador não corresponde à partida.", false);
      return;
    }
    iniciou = true;
    if (!podeSinalizarQuadro) aoInicio();
    geracaoReplay = verInicio.geracao;
    replayAtivo = true;
    ultimoPulso = performance.now();
    canal.port1.postMessage({ t: "iniciar", replay: true, ...sinalEco() });
    aoEstado("Sincronizando a partida…");
    void sincronizar();
  }

  async function sincronizar() {
    if (!aberto || !iniciou || !replayAtivo || buscando) return;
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
              break;
            }
          }
          const pedido = proximaPagina?.desde === quadro ? proximaPagina.pedido : pedirPagina(quadro);
          proximaPagina = null;
          const resposta = await pedido;
          if (!aberto) return;
          if ("erro" in resposta) throw resposta.erro;
          const { dados } = resposta;
          if (!dados?.disponivel || dados.geracao !== geracaoReplay ||
            !inteiroEntre(dados.ate, quadro, MAX_REPLAY) || !Array.isArray(dados.quadros)
            || dados.quadros.length > 512 || dados.quadros.length !== Math.min(512, dados.ate - quadro)
            || !dados.quadros.every((d, i) => quadroValido(d) && d[0] === quadro + i)) {
            throw new Error("Não há histórico suficiente para entrar como espectador nesta partida.");
          }
          cursorServidor = dados.ate;
          pagina = dados.quadros as Quadro[];
          const desde = quadro + pagina.length;
          if (desde < cursorServidor) proximaPagina = { desde, pedido: pedirPagina(desde) };
          ultimoPulso = performance.now();
          if (!pagina.length) {
            const primeiro = recibos.keys().next().value;
            if (primeiro === undefined || primeiro <= quadro) {
              replayAtivo = false;
            }
            break;
          }
        }
        const quantidade = Math.min(LOTES_PENDENTES - (quadro - reconhecido), pagina.length);
        const lote = pagina.splice(0, quantidade);
        for (const d of lote) recibos.delete(d[0]);
        encaminharReprise(lote);
      }
      if (!replayAtivo) {
        for (const [n, d] of recibos) {
          if (n < quadro) { recibos.delete(n); continue; }
          if (n !== quadro) throw new Error("A transmissão perdeu um quadro.");
          recibos.delete(n);
          encaminhar(d);
        }
        canal.port1.postMessage({ t: "ao-vivo" });
        if (podeSinalizarQuadro) pedirPrimeiroQuadro();
        else aoEstado(espectador ? "Assistindo ao vivo." : "Seu controle está ativo na partida.");
      }
    } catch (e) {
      if (aberto) fechar(e instanceof Error ? e.message : "A transmissão não pôde ser sincronizada.", false);
    } finally { buscando = false; }
  }

  function iniciarComoHost(direto: boolean) {
    if (inicioPedido || iniciou || !anfitriao || !preparo || !prontoSocket || !estadoPronto() || !prontoEnviado) return;
    inicioPedido = enviar({ t: "snes-comecar", ...(direto ? { direto: true } : {}) });
    if (!inicioPedido) fechar("Não foi possível iniciar a partida.");
  }
  const mandarPronto = () => {
    if (!preparo || !prontoSocket) return;
    if (shaInicial && !recebeuEstado) {
      if (preparandoEstado) return;
      preparandoEstado = true;
      const esperado = { ...preparo, shaEstado: shaInicial };
      aoEstado("Verificando o save da sala.");
      void salasService.estadoInicialSnes(sala.codigo, abortarReplay.signal)
        .then(r => decodificarEstadoInicialSnes(r, esperado))
        .then(bytes => {
          if (!aberto) return;
          canal.port1.postMessage({ t: "estado-inicial", shaEstado: esperado.shaEstado, bytes }, [bytes.buffer]);
        }).catch(erro => {
          if (aberto) fechar(erro instanceof Error ? erro.message : "Não foi possível receber o save da sala.");
        });
      return;
    }
    if (!espectador && !prontoEnviado) {
      prontoEnviado = enviar({ t: "snes-pronto", ...preparo, ...(shaInicial ? { shaEstado: shaInicial } : {}),
        ...(servidorTemRelogio && playerTemRelogio ? { relogioServidor: true } : {}) });
      if (!prontoEnviado) { fechar("Conexão lenta."); return; }
    }
    iniciarComReplay();
    if (inicioDireto) iniciarComoHost(true);
  };

  function saudar(e: MessageEvent) {
    if (!aberto || passouPorta || e.origin !== origem || e.source !== janela) return;
    if (e.data?.t !== "nord-snes:hello" || e.data.v !== 1 || e.data.nonce !== nonce) return;
    passouPorta = true;
    emuladorConectouEm = performance.now();
    ultimoPong = emuladorConectouEm;
    window.removeEventListener("message", saudar);
    janela!.postMessage({ t: "nord-snes:init", v: 1, nonce, sha256: jogo.sha256, anfitriao, vaga: espectador ? -1 : sala.vaga, ...(espectador ? { espectador: true } : {}) }, origem, [canal.port2]);
  }

  canal.port1.onmessage = (e: MessageEvent) => {
    if (!aberto || !e.data || typeof e.data !== "object") return;
    const m = e.data;
    if (m.t === "pronto") {
      if (preparo || m.v !== 1 || m.sha256 !== jogo.sha256 || typeof m.build !== "string" || !HASH.test(m.build) || typeof m.pal !== "boolean") {
        fechar("O cartucho ou o emulador não corresponde à sala."); return;
      }
      ecoPlayer = m.eco === true;
      playerTemRelogio = m.relogio === true;
      podeSinalizarQuadro = m.quadroVisivel === true;
      preparo = { sha256: jogo.sha256, motor: m.build, pal: m.pal };
      ultimoPong = performance.now();
      aoEstado("Abrindo a partida.");
      mandarPronto();
    } else if (m.t === 'quadro-visivel' && iniciou && !replayAtivo && podeSinalizarQuadro && !mostrouQuadro) {
      mostrouQuadro = true;
      esperandoQuadroDesde = null;
      aoInicio();
      aoEstado(espectador ? 'Assistindo ao vivo.' : verInicio ? 'Seu controle está ativo na partida.' : 'Partida iniciada.');
    } else if (m.t === "estado-inicial-ok") {
      if (!preparo || !shaInicial || !preparandoEstado || recebeuEstado || iniciou || m.shaEstado !== shaInicial) {
        fechar("O emulador não confirmou o save inicial."); return;
      }
      recebeuEstado = true;
      ultimoPong = performance.now();
      aoEstado("Save pronto. Abrindo a partida.");
      mandarPronto();
    } else if (m.t === "restaurar-slot") {
      const resposta = (motivo: string) => { if (aberto) canal.port1.postMessage({ t: "restaurar-erro", motivo }); };
      const save = lerSaveSnes(m.dados);
      if (!iniciou || espectador || replayAtivo || typeof m.host !== "boolean" || anfitriao !== m.host ||
        !preparo || !save || save.rom !== jogo.sha256 || save.motor !== preparo.motor) {
        resposta("Este save é incompatível ou a sala mudou. Verifique a sessão e tente novamente."); return;
      }
      aoRestaurar(save, resposta);
    } else if (m.t === "replay-ack" && replayAtivo && inteiroEntre(m.n, reconhecido, quadro - 1)) {
      reconhecido = m.n + 1;
      ultimoPulso = performance.now();
      void sincronizar();
    } else if (m.t === "ao-vivo" && iniciou && !espectador && !replayAtivo) {
      if (enviar({ t: "snes-presente" })) registrarJogo();
    } else if (m.t === "entrada" && iniciou && !replayAtivo && !espectador && inteiroEntre(m.n, 0, QUADRO_MAX) && m.n > ultimoLocal && inteiroEntre(m.mask, 0, MASCARA)) {
      ultimoLocal = m.n;
      mascaraLocal = m.mask;
      if (anfitriao && !relogioServidor) mascaras[sala.vaga] = m.mask;
      else if (!enviar({ t: "snes-entrada", n: m.n, mask: m.mask })) fechar("Controle desconectado.");
    } else if (m.t === "pulso" && iniciou && anfitriao && !relogioServidor && inteiroEntre(m.q, 1, 4)) {
      ultimoPulso = performance.now();
      if (eco()) {
        if (!enviar({ t: "snes-pulso", n: quadroPedido, q: m.q, mask: mascaraLocal })) {
          fechar("A conexão ficou lenta. Abra outra partida."); return;
        }
        quadroPedido += m.q;
        return;
      }
      const quadros: Quadro[] = [];
      for (let i = 0; i < m.q; i++) quadros.push([quadro++, mascaras[0], mascaras[1], mascaras[2], mascaras[3], mascaras[4]]);
      if (!enviar({ t: "snes-quadros", d: quadros })) { fechar("A conexão ficou lenta. Abra outra partida."); return; }
      for (const d of quadros) canal.port1.postMessage({ t: "quadro", d });
    } else if (m.t === "pong") ultimoPong = performance.now();
    else if (m.t === "fechar-sala" && iniciou && anfitriao) {
      if (!enviar({ t: "fechar" })) fechar("Não foi possível encerrar a sala.");
    } else if (m.t === "encerrado") {
      if (m.motivo === "jogador") { fechar("Você saiu da partida."); return; }
      const motivo = m.motivo === "sincronia" ? "O jogo perdeu a sincronia." :
        m.motivo === "janela" ? "O player foi fechado." :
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
      if(!contratoConfere(sala.contrato,m.contrato,sala.jogo)){fechar(ERRO_CONTRATO);return;}
      if (prontoSocket || m.jogo !== sala.jogo || m.codigo !== sala.codigo || m.vaga !== sala.vaga) {
        fechar("O bilhete não corresponde à sala."); return;
      }
      if (m.shaEstado !== undefined && !ehHashSnes(m.shaEstado)) { fechar("O save inicial da sala é inválido."); return; }
      shaInicial = m.shaEstado;
      ecoServidor = m.snesEco === true;
      servidorTemRelogio = m.snesRelogio === true;
      inicioDireto = m.snesInicioDireto === true;
      prontoSocket = true;
      mandarPronto();
    } else if (m.t === "snes-lobby" && !iniciou) {
      if (!condizEstado(m.shaEstado)) { fechar("O save inicial da sala mudou."); return; }
      if (anfitriao && typeof m.podeComecar === "boolean") {
        if (m.podeComecar && !inicioDireto) iniciarComoHost(false);
        else if (!m.podeComecar && !inicioDireto) inicioPedido = false;
      }
    } else if (m.t === "snes-host" && inteiroEntre(m.vaga, 0, TOTAL_SNES - 1) && inteiroEntre(m.proximo, 0, QUADRO_MAX)) {
      anfitriao = !espectador && m.vaga === sala.vaga;
      relogioServidor = m.relogioServidor === true;
      inicioPedido = false;
      aoLider(anfitriao);
      ultimoPulso = performance.now();
      if (anfitriao) {
        if (iniciou && m.proximo !== quadro) { fechar("Não foi possível assumir a partida sem perder a sincronia.", false); return; }
        quadroPedido = quadro;
        mascaras.fill(0);
        sequencias.fill(-1);
        mascaras[sala.vaga] = mascaraLocal;
      }
      if (passouPorta && !espectador) canal.port1.postMessage({ t: "lider", anfitriao, ...(playerTemRelogio ? { relogio: relogioServidor } : {}) });
      if (anfitriao) {
        aoEstado(iniciou ? "Você assumiu a sala. A partida continua." : "Abrindo a partida.");
        if (inicioDireto) iniciarComoHost(true);
      }
    } else if (m.t === "snes-iniciar") {
      relogioServidor = m.relogioServidor === true;
      if (!condizEstado(m.shaEstado)) { fechar("O save de início não corresponde ao da sala."); return; }
      if (espectador || m.replay === true) {
        if (verInicio || !HASH.test(m.motor) || m.sha256 !== jogo.sha256 || typeof m.pal !== "boolean" ||
          !inteiroEntre(m.geracao, 0, QUADRO_MAX) || m.replayDisponivel !== true) {
          fechar("Não há histórico suficiente para assistir a esta partida.", false);
          return;
        }
        verInicio = { motor: m.motor, pal: m.pal, sha256: m.sha256, geracao: m.geracao };
        iniciarComReplay();
        return;
      }
      if (iniciou || !preparo || !prontoSocket || !estadoPronto()) { fechar("A sala iniciou fora de ordem."); return; }
      iniciou = true;
      ultimoPulso = performance.now();
      canal.port1.postMessage({ t: "iniciar", ...sinalEco() });
      pedirPrimeiroQuadro();
      if (!podeSinalizarQuadro) aoEstado("Partida iniciada.");
      registrarJogo();
    } else if (m.t === "snes-entrada" && iniciou && anfitriao && inteiroEntre(m.vaga, 0, TOTAL_SNES - 1) && m.vaga !== sala.vaga && inteiroEntre(m.n, 0, QUADRO_MAX) && m.n > sequencias[m.vaga] && inteiroEntre(m.mask, 0, MASCARA)) {
      sequencias[m.vaga] = m.n;
      mascaras[m.vaga] = m.mask;
    } else if (m.t === "snes-soltar" && iniciou && anfitriao && inteiroEntre(m.vaga, 0, TOTAL_SNES - 1) && m.vaga !== sala.vaga) {
      sequencias[m.vaga] = -1;
      mascaras[m.vaga] = 0;
    } else if (m.t === "snes-quadros" && verInicio && (!iniciou || replayAtivo)) {
      const lote = m.d;
      if (!Array.isArray(lote) || lote.length < 1 || lote.length > 8 ||
        !lote.every((d, i) => quadroValido(d) && d[0] === lote[0][0] + i)) {
        fechar("A transmissão perdeu a sincronia.", false); return;
      }
      for (const d of lote as Quadro[]) if (d[0] >= quadro) recibos.set(d[0], d);
      if (recibos.size > MAX_REPLAY) { fechar("A transmissão ficou lenta.", false); return; }
      ultimoPulso = performance.now();
      void sincronizar();
    } else if (m.t === "snes-quadros" && iniciou && (!anfitriao || eco() || relogioServidor)) {
      const lote = m.d;
      if (!Array.isArray(lote) || lote.length < 1 || lote.length > 8 ||
        !lote.every((d, i) => quadroValido(d) && d[0] === lote[0][0] + i)) {
        fechar("A partida perdeu a sincronia. Abra outra sala."); return;
      }
      const atual = !anfitriao && verInicio && m.geracao === geracaoReplay
        ? cortarRepetidosSnes(lote as Quadro[], quadro)
        : lote[0][0] === quadro ? lote as Quadro[] : null;
      if (!atual || (anfitriao && !relogioServidor && quadro + atual.length > quadroPedido)) {
        fechar("A partida perdeu a sincronia. Abra outra sala."); return;
      }
      if (!atual.length) return;
      quadro += atual.length;
      ultimoPulso = performance.now();
      for (const d of atual) canal.port1.postMessage({ t: "quadro", d });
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
    if (esperandoQuadroDesde !== null && document.hidden) esperandoQuadroDesde = agora;
    if (esperandoQuadroDesde !== null && agora - esperandoQuadroDesde > 20_000) {
      fechar('A partida conectou, mas não recebeu a imagem inicial. Tente ingressar de novo.'); return;
    }
    const erroPreparo = falhaAoPrepararSnes(agora, inicioConexao, prontoSocket, emuladorConectouEm, preparo !== null && estadoPronto());
    if (erroPreparo) { fechar(erroPreparo); return; }
    if ((!preparo || !prontoSocket) && !avisouPreparo && agora - inicioConexao >= AVISO_PREPARO_SNES) {
      avisouPreparo = true;
      aoEstado("Preparando o emulador neste aparelho. A primeira abertura pode demorar um pouco.");
    }
    if (!iframe.isConnected || (preparo !== null && agora - ultimoPong > 30000) ||
      (iniciou && agora - ultimoPulso > (anfitriao ? 6500 : 135000))) {
      fechar("O emulador parou de responder. Abra outra partida."); return;
    }
    if (passouPorta) canal.port1.postMessage({ t: "ping" });
    if (prontoSocket) enviar({ t: "ping" });
  }, 2500);
  // O mesmo cartucho em outra sala precisa de um novo documento, nao apenas trocar o hash.
  iframe.src = `${origem}/games-player/snes/index.html?jogo=${encodeURIComponent(localId)}&sessao=${nonce}#online=${nonce}`;
  return { fechar, get ativa() { return aberto; } };
}


export function useSessaoSnes(dono: string, aoJogar?: (jogo: JogoConta) => void) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const geracao = useRef(0);
  const abrindo = useRef(false);
  const ponte = useRef<ReturnType<typeof ligarPartida> | null>(null);
  const trocando = useRef<number | null>(null);
  const ingresso = useRef<GameSala | null>(null);
  const [estado, setEstado] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const lider = useRef(false);
  const [anfitriao, setAnfitriao] = useState(false);
  const [exibirPlayer, setExibirPlayer] = useState(false);
  const [partidaIniciada, setPartidaIniciada] = useState(false);
  const [jogoAtivo, setJogoAtivo] = useState("");

  function desligar(motivo: string) {
    geracao.current++;
    abrindo.current = false;
    ingresso.current = null;
    lider.current = false;
    const atual = ponte.current;
    ponte.current = null;
    atual?.fechar(motivo);
    if (iframe.current) iframe.current.src = "about:blank";
    if (dialogo.current?.open) dialogo.current.close();
    setExibirPlayer(false);
    setPartidaIniciada(false);
    setAnfitriao(false);
    setJogoAtivo("");
    setOcupado(false);
    setEstado(motivo);
  }

  useEffect(() => () => {
    geracao.current++;
    abrindo.current = false;
    ingresso.current = null;
    lider.current = false;
    const atual = ponte.current;
    ponte.current = null;
    atual?.fechar("Você saiu da partida.");
  }, [dono]);

  function ativar(vez: number, localId: string, jogo: JogoConta, dados: GameSala, status: (texto: string) => void) {
    if (vez !== geracao.current || !iframe.current) return;
    ingresso.current = dados;
    lider.current = dados.anfitriao;
    setAnfitriao(dados.anfitriao);
    setPartidaIniciada(false);
    ponte.current = ligarPartida(iframe.current, localId, jogo, dados, status, motivo => {
      if (vez === geracao.current && trocando.current !== vez) desligar(motivo);
    }, novo => {
      if (vez !== geracao.current) return;
      lider.current = novo;
      setAnfitriao(novo);
    }, () => { if (vez === geracao.current) setPartidaIniciada(true); },
    () => { if (vez === geracao.current) aoJogar?.(jogo); },
    (save, responder) => {
      if (vez !== geracao.current || ingresso.current !== dados || trocando.current === vez) {
        responder("A sessão mudou. Nenhuma nova sala foi aberta."); return;
      }
      void restaurarEmNovaSala(vez, localId, jogo, dados, save, responder);
    });
    setExibirPlayer(true);
  }

  async function restaurarEmNovaSala(
    vez: number, localId: string, jogo: JogoConta, salaAnterior: GameSala, save: SaveSnes,
    responder: (motivo: string) => void,
  ) {
    const anterior = ponte.current;
    if (!anterior?.ativa || save.rom !== jogo.sha256 || !dono || !SNES_ONLINE_HABILITADO) {
      responder("O cartucho ou a sessão mudou."); return;
    }
    trocando.current = vez;
    setOcupado(true);
    const abortar = new AbortController();
    const timer = window.setTimeout(() => abortar.abort(), 40000);
    let encerrouAnterior = false;
    try {
      if (lider.current) {
        await salasService.encerrarSnes(salaAnterior.codigo, abortar.signal);
        encerrouAnterior = true;
      }
      if (vez !== geracao.current) return;
      const nova = await salasService.restaurarSnes("sn-" + jogo.id, save, abortar.signal);
      if (vez !== geracao.current || !iframe.current) {
        if (nova?.anfitriao) void salasService.encerrarSnes(nova.codigo).catch(() => {});
        return;
      }
      if (!nova?.anfitriao || nova.jogo !== salaAnterior.jogo || nova.codigo === salaAnterior.codigo) {
        throw new Error("A API não criou uma nova sala para o save.");
      }
      anterior.fechar("Você saiu para abrir o save em outra sala.");
      // Nova geração impede que a resposta da sala anterior encerre o player novo.
      const novaVez = ++geracao.current;
      setEstado("Abrindo uma nova sala a partir do save.");
      ativar(novaVez, localId, jogo, nova, texto => {
        if (novaVez === geracao.current) setEstado(texto);
      });
    } catch (e) {
      if (vez !== geracao.current) return;
      const mensagem = e instanceof Error ? e.message : "Não foi possível abrir o save.";
      if (encerrouAnterior || !anterior.ativa) {
        desligar(mensagem + " O slot continua salvo no seu navegador.");
      } else responder(mensagem);
    } finally {
      window.clearTimeout(timer);
      if (trocando.current === vez) { trocando.current = null; setOcupado(false); }
    }
  }

  async function iniciar(jogo: JogoConta, sala?: SalaSnesPublica) {
    if (!SNES_ONLINE_HABILITADO || abrindo.current || ponte.current || !dono || !ID.test(jogo.id) || !dialogo.current || !iframe.current) return;
    if(sala&&(sala.jogo!==`sn-${jogo.id}`||!contratoCompativel(sala.contrato,sala.jogo))){setEstado(ERRO_CONTRATO);return;}
    abrindo.current = true;
    const vez = ++geracao.current;
    setOcupado(true);
    setJogoAtivo(jogo.nome.replace(/\.(sfc|smc)$/i, ""));
    setEstado("Preparando o jogo neste aparelho.");
    const status = (texto: string) => { if (vez === geracao.current) setEstado(texto); };
    try {
      dialogo.current.showModal();
      const local = await bibliotecaConta.preparar(dono, jogo, pct => status("Preparando o jogo. " + pct + "%"));
      if (vez !== geracao.current || !iframe.current) return;
      status(sala ? "Entrando na sala." : "Abrindo sala disponível.");
      const dados = sala ? await salasService.entrarSnes(sala.codigo) : await salasService.criar("sn-" + jogo.id);
      if (vez !== geracao.current) return;
      if (!dados || dados.jogo !== "sn-" + jogo.id || !iframe.current) throw new Error("Não foi possível abrir a partida.");
      ativar(vez, local.id, jogo, dados, status);
    } catch (e) {
      if (vez === geracao.current) desligar(e instanceof Error ? e.message : "Não foi possível abrir a partida.");
    } finally {
      if (vez === geracao.current) { abrindo.current = false; setOcupado(false); }
    }
  }

  return {
    iniciar, ocupado, estado, jogoAtivo, exibirPlayer, partidaIniciada, dialogo, iframe, anfitriao,
    encerrar: async () => {
      const sala = ingresso.current;
      if (!sala || !lider.current || !window.confirm("Encerrar a sala para todos?")) return;
      const vez = geracao.current;
      try {
        await salasService.encerrarSnes(sala.codigo);
        if (vez === geracao.current) desligar("Sala encerrada pelo anfitrião.");
      } catch { if (vez === geracao.current) setEstado("Não foi possível encerrar a sala."); }
    },
    sair: () => desligar("Você saiu da partida."),
    aoFecharDialogo: () => {
      // O evento close também chega depois de desligar por erro da rede.
      // Nesse caso a sessão já foi limpa, e o erro precisa ficar visível.
      if (!dialogo.current?.open && (abrindo.current || ponte.current || ingresso.current)) {
        desligar("Você saiu da partida.");
      }
    },
  };
}
export type SessaoSnes = ReturnType<typeof useSessaoSnes>;

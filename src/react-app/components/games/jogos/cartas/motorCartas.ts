import { pintarLuzMesa } from "./luzMesaCartas";
import { chaveAparelho, ControleQualidade } from "../../render/qualidadeNordRender";
import {sorteioPrivado} from "@/react-app/utils/games/sorteioPrivado";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import "./toqueUno.css";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import {
  AVISO_PASSOS, CORES, NOME_COR, corDe, loteDeNumero, podeJogarLote, novaPartidaCartas, passoCartas, podeJogar, pontosCartas, topo, valorDe,
  type AcaoDiretaUno, type Carta, type Cor, type EstadoCartas, type ModoCartas,
} from "@/react-app/utils/games/cartas";
import { cartasDistribuidas, interpolarCarta, unidade, UNO_ABERTURA, UNO_EMBARALHA, UNO_VOO_COMPRA, UNO_VOO_JOGADA, UNO_ATRASO_COMPRA, UNO_ULTIMO_VOO_TICKS, type PontoCarta } from "@/react-app/utils/games/animacaoCartas";
import { avatarPadrao } from "@/react-app/utils/avatar";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, desenharCorpo, folhaDoCorpo } from "../../central/sprites";

export const MESAS_CARTAS = {
  feltro: { nome: "Feltro verde", centro: "#166534", borda: "#052e16", aro: "#78350f" },
  neon: { nome: "Neon", centro: "#3b0764", borda: "#0f0a1f", aro: "#db2777" },
  madeira: { nome: "Madeira", centro: "#92400e", borda: "#431407", aro: "#1c1917" },
} as const;
export type MesaCartas = keyof typeof MESAS_CARTAS;

export const COR_HEX: Record<Cor | "w", string> = { r: "#e11d48", g: "#16a34a", b: "#2563eb", y: "#eab308", w: "#18181b" };
const ROTULO: Record<string, string> = { P: "⊘", I: "⇄", "+2": "+2", C: "✦", "+4": "+4" };

/** Desenha uma carta (frente ou verso) com o canto superior esquerdo em x, y. */
export function desenharCarta(ctx: CanvasRenderingContext2D, c: Carta | null, x: number, y: number, w: number, apagada = false) {
  const h = w * 1.5, r = w * 0.12;
  ctx.save();
  ctx.globalAlpha *= apagada ? 0.45 : 1;
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.roundRect(x + w * 0.04, y + w * 0.06, w, h, r); ctx.fill();
  ctx.fillStyle = "#fafafa";
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  const m = w * 0.07;
  if (!c) {
    // Verso próprio: azul-noite com os quatro quadrantes de cor e a sigla 4C.
    ctx.fillStyle = "#18181b";
    ctx.beginPath(); ctx.roundRect(x + m, y + m, w - 2 * m, h - 2 * m, r * 0.7); ctx.fill();
    ctx.save(); ctx.translate(x + w / 2, y + h / 2);
    const raio = w * 0.3;
    ["#e11d48", "#facc15", "#22c55e", "#2563eb"].forEach((corQuadrante, i) => {
      ctx.fillStyle = corQuadrante; ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, raio, i * Math.PI / 2, (i + 1) * Math.PI / 2); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
    ctx.fillStyle = "#fafafa";
    ctx.font = `950 ${w * .26}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = w * .05; ctx.strokeStyle = "#18181b";
    ctx.strokeText("4C", x + w / 2, y + h / 2);
    ctx.fillText("4C", x + w / 2, y + h / 2);
    ctx.restore();
    return;
  }
  const cor = corDe(c), v = valorDe(c);
  ctx.fillStyle = COR_HEX[cor];
  ctx.beginPath(); ctx.roundRect(x + m, y + m, w - 2 * m, h - 2 * m, r * 0.7); ctx.fill();
  // Face própria do Four Colors (SPEC-37): círculo reto no centro, sem o oval inclinado do jogo de origem.
  ctx.save(); ctx.translate(x + w / 2, y + h / 2);
  const raioFace = w * 0.33;
  if (cor === "w") {
    // Círculo em quatro cores.
    CORES.forEach((k, i) => {
      ctx.fillStyle = COR_HEX[k];
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, raioFace, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2); ctx.closePath(); ctx.fill();
    });
  } else {
    ctx.fillStyle = "#fafafa"; ctx.beginPath(); ctx.arc(0, 0, raioFace, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  const texto = /^\d$/.test(v) ? v : ROTULO[v];
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  if (texto) {
    ctx.font = `900 ${w * (texto.length > 1 ? 0.4 : 0.52)}px system-ui, sans-serif`;
    ctx.lineWidth = w * 0.05;
    ctx.strokeStyle = "#0f172a";
    ctx.strokeText(texto, x + w / 2, y + h / 2);
    ctx.fillStyle = cor === "w" ? "#fafafa" : COR_HEX[cor];
    ctx.fillText(texto, x + w / 2, y + h / 2);
    ctx.font = `900 ${w * 0.2}px system-ui, sans-serif`;
    ctx.fillStyle = "#fafafa";
    ctx.fillText(texto, x + w * 0.2, y + w * 0.22);
  }
  ctx.restore();
}

interface Voo {
  carta: Carta | null; vaga: number; tipo: "jogar" | "comprar";
  t: number; posicao: number | null; tamanhoMao: number; indice: number; leque?: number; lote?: number;
}
const temposCarta = { jogar: UNO_VOO_JOGADA, comprar: UNO_VOO_COMPRA };

/**
 * Motor do Four Colors (canvas 2D): mesa em tela cheia com os jogadores em volta (corpo, nome e o leque de cartas
 * viradas), o monte e o descarte no centro com a cor da vez e o sentido girando. A mão de quem joga no teclado/tela
 * aparece embaixo; quem joga pelo celular vê a própria mão só no celular.
 */
export function criarMotorCartas(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoCartas, mesa: MesaCartas, ganchos: GanchosMotor, toqueDireto = false, demonstracao = false): MotorJogo {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Mesa de Four Colors");
  canvas.className = "block";
  caixa.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const fundoMesa = document.createElement("canvas");
  fundoMesa.width = 0;
  const tema = Object.hasOwn(MESAS_CARTAS, mesa) ? MESAS_CARTAS[mesa] : MESAS_CARTAS.feltro;
  const armazenamento=(()=>{try{return window.localStorage;}catch{return null;}})();
  // A vitrine pode usar a preferência do aparelho, mas não determina o perfil dos jogos reais.
  const armazenamentoQualidade=demonstracao&&armazenamento?{getItem:(chave:string)=>armazenamento.getItem(chave),setItem:()=>{}}:armazenamento;
  const qualidade=new ControleQualidade(armazenamentoQualidade,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),()=>{fundoMesa.width=0;});
  let ultimoQuadroLuz=0;
  const aoVisibilidade=()=>{ultimoQuadroLuz=0;};
  document.addEventListener("visibilitychange",aoVisibilidade);
  const privada = vagas.findIndex(v => v.privada);
  const local = privada >= 0 ? privada : vagas.findIndex(v => !v.bot && v.controle === undefined && v.gamepad === undefined);
  let folhas: HTMLCanvasElement[] = [];
  let estado: EstadoCartas | null = null;
  let pendentes: unknown[] = [];
  let w = 0, h = 0, tempo = 0, giro = 0;
  const voos: Voo[] = [];
  const baloes: { quem: number; texto: string; cor: string; t: number }[] = [];
  const enviados = new Map<number, string>();

  function redimensionar() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = Math.max(1, caixa.clientWidth);
    h = Math.max(1, caixa.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  redimensionar();

  const temMao = local >= 0;
  /** Lugar de cada jogador em volta da mesa (o jogador local fica embaixo). */
  function lugares(e: EstadoCartas) {
    const n = e.jogadores.length;
    const cx = w / 2, cy = temMao ? h * 0.4 : h * 0.5;
    const rx = w * 0.4, ry = (temMao ? h * 0.3 : h * 0.38);
    const base = temMao ? local : 0;
    return e.jogadores.map((_j, i) => {
      const k = (i - base + n) % n;
      const ang = Math.PI / 2 + (k / n) * Math.PI * 2;
      return { x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * ry };
    });
  }
  const centro = () => ({ x: w / 2, y: temMao ? h * 0.4 : h * 0.5 });
  const larguraCarta = () => Math.max(34, Math.min(w, h) * 0.075);

  const menosMovimento = false;
  let abertura = 0, finalTicks = 0;
  const mao = (n: number) => {
    const mw = Math.min(larguraCarta() * 1.35, Math.max(18, (w - 40) / Math.max(1, n * .62 + .4)));
    return { mw, x0: (w - (mw + Math.max(0, n - 1) * mw * .62)) / 2, y0: h - mw * 1.5 - 12 };
  };
  function destinoMao(p: { x: number; y: number }, vaga: number, n: number, indice: number, sobe = false): PontoCarta {
    if (vaga === local) {
      const { mw, x0, y0 } = mao(n);
      return { x: x0 + mw * (.5 + .62 * Math.max(0, indice)), y: y0 + mw * (sobe ? .4 : .75), w: mw, ang: 0 };
    }
    const lc = larguraCarta() * .7, k = Math.min(11, Math.max(0, indice)) - (Math.min(12, n) - 1) / 2;
    return { x: p.x + k * lc * .28, y: p.y + lc * .2, w: lc, ang: k * .07 };
  }
  function cartaNoPonto(carta: Carta | null, p: PontoCarta, escalaX = 1) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang); ctx.scale(escalaX, 1);
    desenharCarta(ctx, carta, -p.w / 2, -p.w * .75, p.w);
    ctx.restore();
  }
  function legenda(texto: string, x: number, y: number, tamanho: number) {
    ctx.save();
    ctx.font = `900 ${tamanho}px system-ui,sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const width = ctx.measureText(texto).width + 26;
    ctx.fillStyle = "#060e19e6"; ctx.beginPath(); ctx.roundRect(x - width / 2, y - tamanho * .83, width, tamanho * 1.66, 10); ctx.fill();
    ctx.fillStyle = "#fff3ba"; ctx.fillText(texto, x, y); ctx.restore();
  }

  const painelToque = toqueDireto && local >= 0 ? document.createElement("div") : null;
  if (painelToque) {
    painelToque.className = "uno-toque";
    painelToque.setAttribute("role", "group");
    painelToque.setAttribute("aria-label", "Comandos do Four Colors");
    caixa.append(painelToque);
  }
  let alvosChave = "", acaoDireta: AcaoDiretaUno | undefined;
  let marcadas: number[] = [];
  let chaveSelecao = "";
  let cliqueAnterior: { indice: number; tempo: number } | undefined;
  function chaveDaMao(estado: EstadoCartas, mao: Carta[]) {
    return `${estado.inicioVez}/${estado.etapa}/${mao.join(",")}`;
  }
  function selecionar(e: EstadoCartas, i: number) {
    const j = e.jogadores[local];
    if (chaveSelecao !== chaveDaMao(e, j.mao)) return;
    if (marcadas.includes(i)) {
      marcadas = marcadas.filter(n => n !== i);
      const primeira = j.mao[marcadas[0]];
      if (primeira && !podeJogar(e, j, primeira)) marcadas = [];
    } else if (!marcadas.length) {
      if (podeJogar(e, j, j.mao[i]) && (e.etapa !== "comprada" || j.mao[i] === e.comprada)) marcadas = [i];
    } else {
      const cartas = [...marcadas, i].map(n => j.mao[n]);
      if (podeJogarLote(e, local, cartas)) marcadas.push(i);
    }
  }
  type Alvo = { x: number; y: number; w: number; h: number; nome: string; texto?: string; cor?: string; acao?: AcaoDiretaUno; marca?: number; marcada?: boolean };
  function pintarAlvos(e: EstadoCartas, fase: FasePartida, c: { x: number; y: number }, monte: PontoCarta) {
    if (!painelToque) return;
    const j = e.jogadores[local];
    const ativa = fase === "jogando" && !e.terminado && !e.ordemChegada.includes(local) && (ganchos.entradaAtiva?.() ?? true);
    if (!ativa) acaoDireta = undefined;
    const chave = ativa && e.vez === local ? chaveDaMao(e, j.mao) : "";
    if (chave !== chaveSelecao) { chaveSelecao = chave; marcadas = []; cliqueAnterior = undefined; }
    const alvos: Alvo[] = [];
    const minhaVez = ativa && e.vez === local && e.passo >= e.esperaAte;
    if (minhaVez) {
      const comum = { jogador: local, turno: e.inicioVez, etapa: e.etapa };
      if (e.etapa === "cor") {
        CORES.forEach((cor, i) => {
          const p = alvoCor(c, i);
          const lado = Math.min(p.r * 2.4, p.r * 2.6 - 1);
          alvos.push({ x: p.x - lado / 2, y: p.y - lado / 2, w: lado, h: lado, nome: "Escolher " + NOME_COR[cor], cor: COR_HEX[cor], acao: { ...comum, tipo: "cor", cor } });
        });
      } else {
        const { mw, x0, y0 } = mao(j.mao.length);
        const selecionadas = marcadas.map(n => j.mao[n]);
        j.mao.forEach((carta, indice) => {
          const marcada = marcadas.includes(indice);
          const permitida = selecionadas.length
            ? marcada || podeJogarLote(e, local, [...selecionadas, carta])
            : podeJogar(e, j, carta) && (e.etapa !== "comprada" || carta === e.comprada);
          if (!permitida) return;
          const valor = valorDe(carta);
          const cor = corDe(carta);
          const nome = cor === "w" ? ("Coringa " + (valor === "+4" ? "+4" : "")) : ([NOME_COR[cor], valor].join(" "));
          const sobe = indice === j.sel;
          const faixa = indice < j.mao.length - 1 ? .62 : 1;
          alvos.push({ x: x0 + indice * mw * .62, y: y0 - (sobe ? mw * .35 : 0), w: mw * faixa, h: mw * 1.5,
            nome: "Selecionar " + nome.trim(), marca: indice, marcada });
        });
        if (selecionadas.length) {
          const texto = selecionadas.length === 1 ? "Jogar carta" : `Jogar ${selecionadas.length} juntas`;
          const largura = Math.min(176, w * .61);
          alvos.push({ x: c.x - largura / 2, y: Math.max(0, y0 - mw * .46 - 83), w: largura, h: 42,
            nome: texto, texto, cor: "#85450d", acao: selecionadas.length === 1
              ? { ...comum, tipo: "carta", indice: marcadas[0], carta: selecionadas[0] }
              : { ...comum, tipo: "lote", cartas: selecionadas } });
        }
        const espelho = selecionadas.length ? loteDeNumero(e, local, marcadas[0]) : [];
        if (espelho.length > 1 && espelho.length !== selecionadas.length) {
          const largura = Math.min(192, w * .73);
          alvos.push({ x: c.x - largura / 2, y: Math.max(0, y0 - mw * .46 - 128), w: largura, h: 42,
            nome: `Espelhinho: jogar ${espelho.length} cartas iguais`, texto: `Espelhinho ×${espelho.length}`,
            cor: "#4d710f", acao: { ...comum, tipo: "lote", cartas: espelho } });
        }
        const comprar = e.etapa === "comprada" ? "Passar" : e.acumulado ? "Comprar +" + e.acumulado : "Comprar";
        const largura = Math.max(55, monte.w);
        alvos.push({ x: monte.x - largura / 2, y: monte.y - monte.w * .75, w: largura, h: monte.w * 1.5 + 23,
          nome: comprar, texto: comprar, acao: { ...comum, tipo: "comprar" } });
      }
    }
    if (ativa && j.mao.length > 0 && j.mao.length <= 2 && !j.avisou) {
      const { y0, mw } = mao(j.mao.length);
      alvos.push({ x: c.x - 34, y: Math.max(1, y0 - mw * .65 - 46), w: 68, h: 42,
        nome: "Avisar a última carta", texto: "ÚLTIMA!", cor: "#d31f41", acao: { tipo: "uno", jogador: local } });
    }
    const novaChave = JSON.stringify([w, h, alvos]);
    if (novaChave === alvosChave) return;
    alvosChave = novaChave;
    painelToque.replaceChildren(...alvos.map(a => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "uno-alvo";
      b.setAttribute("aria-label", a.nome);
      Object.assign(b.style, { left: a.x + "px", top: a.y + "px", width: a.w + "px", height: a.h + "px" });
      if (a.cor) b.style.setProperty("--uno-foco", a.cor);
      if (a.texto) {
        const texto = document.createElement("span");
        texto.textContent = a.texto;
        b.append(texto);
      }
      b.dataset.acaoUno = a.acao?.tipo ?? "marcar";
      if (a.marca != null) b.setAttribute("aria-pressed", String(!!a.marcada));
      b.addEventListener("click", ev => {
        if (acaoDireta || !(ganchos.entradaAtiva?.() ?? true)) return;
        if (a.marca != null && estado) {
          const e = estado;
          const j = e.jogadores[local];
          const i = a.marca;
          const carta = j.mao[i];
          const agora = performance.now();
          const duplo = ev.detail > 0 && cliqueAnterior?.indice === i && agora - cliqueAnterior.tempo <= 430;
          cliqueAnterior = ev.detail > 0 && !duplo ? { indice: i, tempo: agora } : undefined;
          if (duplo && chaveSelecao === chaveDaMao(e, j.mao) && e.vez === local
            && podeJogar(e, j, carta) && (e.etapa !== "comprada" || carta === e.comprada)) {
            acaoDireta = { tipo: "carta", jogador: local, turno: e.inicioVez, etapa: e.etapa, indice: i, carta };
          } else selecionar(e, i);
        } else {
          cliqueAnterior = undefined;
          acaoDireta = a.acao;
        }
      });
      // Espaço em um botão focado deve enviar só o clique nativo, não o atalho global.
      b.addEventListener("keydown", ev => { if (ev.key === " " || ev.key === "Enter") ev.stopPropagation(); });
      return b;
    }));
  }
  function alvoCor(c: {x: number; y: number}, i: number) {
    const r = larguraCarta() * .55;
    return { x: c.x + (i - 1.5) * r * 2.6, y: c.y + larguraCarta() * 1.9, r };
  }

  function avisarCelulares(e: EstadoCartas) {
    e.jogadores.forEach(j => {
      if (j.bot || j.interno) return;
      const escolhendo = e.vez === j.id && e.etapa === "cor" ? e.selCor : null;
      const lugar = e.ordemChegada.indexOf(j.id);
      const info = lugar >= 0 ? `Você ficou em ${lugar + 1}º lugar${e.terminado ? "." : ". A mesa continua."}` : e.vez !== j.id ? `Vez de ${e.jogadores[e.vez].nome}`
        : e.etapa === "cor" ? "Escolha a cor: ←/→ e Jogar"
        : e.etapa === "comprada" ? "Jogue a carta comprada ou Comprar para passar"
        : e.acumulado > 0 ? `+${e.acumulado} acumulado: jogue +2/+4 ou Comprar paga`
        : "Sua vez! ←/→ escolhe, Jogar descarta, ↑ avisa a última carta";
      const d = { c: j.mao, sel: j.sel, vez: e.vez === j.id, topo: topo(e), cor: e.corAtual, info: j.selecaoLote?.length ? `${j.selecaoLote.length} marcadas · A joga · B cancela` : info, escolhendoCor: escolhendo, marcadas: j.selecaoLote };
      const chave = JSON.stringify(d);
      if (enviados.get(j.id) !== chave) { enviados.set(j.id, chave); ganchos.privado(j.id, d); }
    });
  }

  function tratarEventos(e: EstadoCartas, antes?: {n: number; sel: number}[]) {
    const tamanho = (id: number) => antes?.[id]?.n ?? e.jogadores[id].mao.length;
    const atrasoCompra = voos.some(v => v.tipo === "jogar" && v.t === 0) ? UNO_VOO_JOGADA * .74 : 0;
    const jogadas = e.eventos.filter(ev => ev.tipo === "jogou");
    let ordemJogada = 0;
    for (const ev of e.eventos) {
      if (ev.tipo === "jogou") {
        const ordem = ordemJogada++;
        if (!menosMovimento) voos.push({ carta: ev.carta, tipo: "jogar", vaga: ev.jogador, t: 0, leque: ordem - (jogadas.length - 1) / 2, lote: jogadas.length,
          posicao: ordem === jogadas.length - 1 && topo(e) === ev.carta && !e.pendente ? e.descarte.length : null,
          tamanhoMao: antes?.[ev.jogador]?.n ?? tamanho(ev.jogador) + jogadas.length,
          indice: (antes?.[ev.jogador]?.sel ?? Math.max(0, tamanho(ev.jogador) - 1)) + ordem });
        else som.colocar();
      } else if (ev.tipo === "comprou") {
        const espera = voos.some(v => v.tipo === "jogar" && v.t === 0) ? UNO_VOO_JOGADA * .74 : atrasoCompra;
        const n = e.jogadores[ev.jogador].mao.length;
        if (!menosMovimento) for (let k = 0; k < Math.min(ev.n, 6); k++) voos.push({ carta: null, tipo: "comprar", vaga: ev.jogador, t: -espera - k * UNO_ATRASO_COMPRA, posicao: null, tamanhoMao: n, indice: n - 1 - Math.min(ev.n - 1 - k, n - 1) });
        if (ev.n >= 2) baloes.push({ quem: ev.jogador, texto: `+${ev.n}`, cor: "#f87171", t: 0 });
        som.clique();
      } else if (ev.tipo === "pulou") { baloes.push({ quem: ev.jogador, texto: "Pulou!", cor: "#fbbf24", t: 0 }); som.alerta(); }
      else if (ev.tipo === "inverteu") som.arremesso();
      else if (ev.tipo === "virada") { baloes.push({ quem: ev.jogador, texto: "ÚLTIMA!", cor: "#facc15", t: 0 }); som.powerup(); }
      else if (ev.tipo === "esqueceu") {
        baloes.push({ quem: ev.jogador, texto: "Esqueceu! +2", cor: "#f87171", t: 0 });
        som.maldicao();
        if (!e.jogadores[ev.jogador].interno) ganchos.vibrarLocal(ev.jogador, [80, 40, 80]);
      } else if (ev.tipo === "cor") baloes.push({ quem: ev.jogador, texto: NOME_COR[ev.cor], cor: COR_HEX[ev.cor], t: 0 });
      else if (ev.tipo === "trocou") { baloes.push({ quem: ev.jogador, texto: "Troca de mãos!", cor: "#a78bfa", t: 0 }); som.escudo(); }
      else if (ev.tipo === "girou") som.escudo();
      else if (ev.tipo === "invalida") som.alerta();
      else if (ev.tipo === "vez" && !e.jogadores[ev.jogador].bot) ganchos.vibrarLocal(ev.jogador, 40);
      else if (ev.tipo === "fim") som.vitoria();
    }
  }

  const passoParaVencedor = (e: EstadoCartas) => {
    const v = e.vencedor;
    return v === null || e.jogadores[v].interno ? null : v;
  };

  return {
    slot: vagas.some(v=>v.controle!==undefined&&v.controle>=0&&v.controle<8)?undefined:criarSlotNativo("cartas", [modo, mesa], vagas, () => ({ estado, abertura, finalTicks, tempo, giro, marcadas, chaveSelecao }), novo => { estado = novo.estado; abertura = novo.abertura; finalTicks = novo.finalTicks; tempo = novo.tempo; giro = novo.giro; marcadas = novo.marcadas; chaveSelecao = novo.chaveSelecao; acaoDireta = undefined; cliqueAnterior = undefined; alvosChave = ""; voos.length = 0; baloes.length = 0; enviados.clear(); pendentes = []; }),
    iniciarRodada() {
      estado = novaPartidaCartas({
        modo, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot, nome: v.nome })),
        botsSozinho: "medio", sorteioPrivado:vagas.some(v=>v.controle!==undefined&&v.controle>=0&&v.controle<8)?sorteioPrivado():undefined,
      });
      folhas = estado.jogadores.map((_j, i) => {
        const av = vagas[i]?.avatar ?? avatarPadrao(9000 + i);
        return folhaDoCorpo(av, `corpo-${JSON.stringify(av)}`);
      });
      abertura = 0; finalTicks = 0; acaoDireta = undefined; marcadas = []; chaveSelecao = "";
      voos.length = 0;
      baloes.length = 0;
      enviados.clear();
      pendentes = [];
      avisarCelulares(estado);
    },
    prontoParaJogar() { return menosMovimento || abertura >= UNO_ABERTURA; },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      if (e.terminado) {
        if (!menosMovimento && finalTicks++ < UNO_ULTIMO_VOO_TICKS) return null;
        return { vencedor: passoParaVencedor(e), pontos: pontosCartas(e), classificacao: e.ordemChegada.map(id => e.jogadores[id].nome) };
      }
      const antes = e.jogadores.map(j => ({ n: j.mao.length, sel: j.sel }));
      const acao = acaoDireta;
      acaoDireta = undefined;
      if (acao?.tipo === "carta") antes[local].sel = acao.indice;
      passoCartas(e, entradas, acao);
      tratarEventos(e, antes);
      if (pendentes.length < 400) pendentes.push(...e.eventos);
      avisarCelulares(e);
      if (e.terminado) {
        if (!menosMovimento && finalTicks++ < UNO_ULTIMO_VOO_TICKS) return null;
        return { vencedor: passoParaVencedor(e), pontos: pontosCartas(e), classificacao: e.ordemChegada.map(id => e.jogadores[id].nome) };
      }
      return null;
    },
    desenhar(_alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      giro += dt * e.sentido * 0.8;
      const c = centro();
      // O dt visual pode estar limitado; medir tempo real entre quadros visíveis, sem contabilizar pausa/resize.
      if(document.hidden||dt<=0||!Number.isFinite(dt))ultimoQuadroLuz=0;
      else {
        const agora=performance.now();
        if(ultimoQuadroLuz>0)qualidade.registrar(agora-ultimoQuadroLuz);
        ultimoQuadroLuz=agora;
      }

      if (!fundoMesa.width || fundoMesa.width !== canvas.width || fundoMesa.height !== canvas.height) {
        fundoMesa.width = canvas.width; fundoMesa.height = canvas.height;
        const f = fundoMesa.getContext("2d")!;
        f.setTransform(fundoMesa.width / w, 0, 0, fundoMesa.height / h, 0, 0);
        pintarLuzMesa(f, w, h, mesa, tema, qualidade.nivel);
        f.save();
        // Fine, deterministic felt texture baked once, not on every frame.
        for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
          const p = (Math.imul(x + 113, y + 71) ^ Math.imul(y + 31, 95713)) & 15;
          if (p < 5) { f.fillStyle = p > 2 ? "#ffffff19" : "#00000022"; f.fillRect(x, y, 1, 1); }
        }
        f.restore();
      }
      ctx.drawImage(fundoMesa, 0, 0, w, h);
      // Anel da cor da vez, com setas girando no sentido do jogo.
      const cw = larguraCarta() * 1.5;
      ctx.strokeStyle = COR_HEX[e.corAtual];
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(c.x, c.y, cw * 1.55, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = COR_HEX[e.corAtual];
      for (let k = 0; k < 3; k++) {
        const a = giro + (k * Math.PI * 2) / 3;
        ctx.save(); ctx.translate(c.x + Math.cos(a) * cw * 1.55, c.y + Math.sin(a) * cw * 1.55); ctx.rotate(a + (e.sentido === 1 ? Math.PI / 2 : -Math.PI / 2));
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-7, -8); ctx.lineTo(-7, 8); ctx.fill(); ctx.restore();
      }
      const distribuindo = fase === "contagem" && abertura < UNO_ABERTURA && !menosMovimento;
      if (fase === "contagem" && !document.hidden) abertura = Math.min(UNO_ABERTURA, abertura + Math.min(dt, .05));
      const nInicial = modo === "rapido" ? 5 : 7;
      const agenda = cartasDistribuidas(abertura, e.jogadores.length, nInicial);
      const monte: PontoCarta = { x: c.x - cw * .75, y: c.y, w: cw, ang: -.045 };
      const descarte: PontoCarta = { x: c.x + cw * .6, y: c.y, w: cw, ang: .06 };
      pintarAlvos(e, fase, c, monte);
      const embaralhando = distribuindo && abertura < UNO_EMBARALHA;
      const estadoMesa = embaralhando ? "Mesa de Four Colors: embaralhando" : distribuindo ? "Mesa de Four Colors: distribuindo as cartas" : "Mesa de Four Colors";
      if (canvas.getAttribute("aria-label") !== estadoMesa) canvas.setAttribute("aria-label", estadoMesa);
      if (embaralhando) {
        const faseMao = abertura / UNO_EMBARALHA;
        const separar = Math.sin(faseMao * Math.PI);
        for (let k = 0; k < 12; k++) {
          const lado = k < 6 ? -1 : 1, fila = k % 6;
          const encaixe = unidade((faseMao - .49 - fila * .047) / .17);
          const pulso = Math.sin(encaixe * Math.PI) * cw * .31;
          cartaNoPonto(null, { ...monte, x: c.x + lado * separar * cw * .64 + (monte.x - c.x) * faseMao,
            y: c.y - pulso - fila * 1.2, ang: lado * separar * .42 });
        }
      } else {
        for (let k = 2; k >= 0; k--) cartaNoPonto(null, { ...monte, x: monte.x - k * 2, y: monte.y - k * 2 });
      }
      const vooTopo = !menosMovimento && voos.find(v => v.tipo === "jogar" && v.posicao === e.descarte.length);
      const cartaMesa = vooTopo ? e.descarte[e.descarte.length - 1 - (vooTopo.lote ?? 1)] : topo(e);
      if (!distribuindo || abertura > UNO_ABERTURA - .39) {
        if (distribuindo) {
          const f = unidade((abertura - (UNO_ABERTURA - .39)) / .39);
          const p = interpolarCarta(monte, descarte, f, cw * .38, 0);
          cartaNoPonto(f < .56 ? null : topo(e), p, Math.max(.07, Math.abs(Math.cos(f * Math.PI))));
        } else if (cartaMesa) {
          if (e.descarte.length > 1) cartaNoPonto(e.descarte[e.descarte.length - 2] ?? null, { ...descarte, x: descarte.x + 2, ang: -.08 });
          cartaNoPonto(e.pendente && !voos.some(v => v.carta === e.pendente && v.tipo === "jogar") ? e.pendente : cartaMesa, descarte);
        }
      }
      if (e.acumulado > 0) {
        ctx.fillStyle = "#f87171"; ctx.font = `900 ${cw * 0.4}px system-ui, sans-serif`; ctx.textAlign = "center";
        ctx.fillText(`+${e.acumulado} acumulado`, c.x, c.y + cw * 1.05);
      }
      // Jogadores.
      const pos = lugares(e);
      const lc = larguraCarta() * 0.7;
      e.jogadores.forEach((j, i) => {
        const p = pos[i];
        const cor = CORES_JOGADORES[i % 8];
        const naVez = e.vez === i && !e.terminado;
        if (naVez) {
          ctx.fillStyle = `${cor}44`;
          ctx.beginPath(); ctx.arc(p.x, p.y - lc * 0.6, lc * 1.6 + Math.sin(tempo * 6) * 3, 0, Math.PI * 2); ctx.fill();
          // Tempo da vez para pessoas.
          if (!j.bot) {
            const resto = 1 - (e.passo - e.inicioVez) / e.tempoVez;
            ctx.strokeStyle = resto < 0.3 ? "#f87171" : "#fbbf24";
            ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(p.x, p.y - lc * 0.6, lc * 1.7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, resto)); ctx.stroke();
          }
        }
        const pensamento = e.pensamentoBot;
        if (fase === "jogando" && naVez && j.bot && pensamento && e.passo < pensamento.fim) {
          const q = unidade((e.passo - pensamento.inicio) / Math.max(1, pensamento.fim - pensamento.inicio));
          const pontos = menosMovimento ? "…" : ".".repeat(1 + Math.floor(tempo * 4) % 3);
          legenda(`Pensando${pontos}`, p.x, p.y - lc * 2.1, Math.max(10, lc * .36));
          ctx.fillStyle = "#facc15"; ctx.fillRect(p.x - lc * .68, p.y - lc * 1.72, lc * 1.36 * q, 2);
        }
        const comemora = (fase === "fimRodada" || fase === "fimPartida") && (vencedor === i || e.vencedor === i);
        // Leque de cartas viradas (não mostra a mão de quem joga aqui embaixo).
        if (i !== local) {
          const chegando = voos.filter(v => v.tipo === "comprar" && v.vaga === i).length;
          const n = Math.min(distribuindo ? agenda.pousadas(i) : Math.max(0, j.mao.length - chegando), 12);
          for (let k = 0; k < n; k++) {
            ctx.save();
            ctx.translate(p.x + (k - (n - 1) / 2) * lc * 0.28, p.y + lc * 0.2);
            ctx.rotate((k - (n - 1) / 2) * 0.07);
            desenharCarta(ctx, null, -lc / 2, -lc * 0.75, lc);
            ctx.restore();
          }
        }
        desenharCorpo(ctx, folhas[i], "baixo", comemora ? "vitoria" : "parado", tempo + i * 0.3, p.x, p.y - lc * 0.1, lc * 1.9);
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = `800 ${Math.max(11, lc * 0.34)}px system-ui, sans-serif`;
        ctx.fillStyle = cor;
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(2,6,23,.9)";
        const lugar = e.ordemChegada?.indexOf(i) ?? -1;
        const rot = lugar >= 0 ? `${lugar + 1}º · ${j.nome}` : `${j.nome}${j.bot ? " 🤖" : ""} · ${j.mao.length}`;
        ctx.strokeText(rot, p.x, p.y + lc * 1.15);
        ctx.fillText(rot, p.x, p.y + lc * 1.15);
        if (j.mao.length === 1 && j.avisou) {
          ctx.fillStyle = "#facc15";
          ctx.font = `900 ${Math.max(10, lc * 0.3)}px system-ui, sans-serif`;
          ctx.fillText("ÚLTIMA!", p.x, p.y + lc * 1.55);
        } else if (j.avisoAte !== null) {
          ctx.fillStyle = "#f87171";
          ctx.fillRect(p.x - lc, p.y + lc * 1.5, lc * 2 * ((j.avisoAte - e.passo) / AVISO_PASSOS), 4);
        }
      });
      // A mão de quem joga aqui (teclado/toque), embaixo.
      if (temMao) {
        const j = e.jogadores[local];
        const { mw, x0, y0 } = mao(j.mao.length);
        const minhaVez = fase === "jogando" && e.vez === local && !e.terminado;
        j.mao.forEach((carta, k) => {
          if (distribuindo) {
            if (k >= agenda.pousadas(local)) return;
            const p = destinoMao(pos[local], local, j.mao.length, k);
            cartaNoPonto(agenda.revelar >= .5 ? carta : null, p, agenda.revelar > 0 ? Math.max(.08, Math.abs(Math.cos(agenda.revelar * Math.PI))) : 1);
            return;
          }
          const sel = k === j.sel && minhaVez && e.etapa !== "cor";
          const marcada = minhaVez && (marcadas.includes(k) || !!j.selecaoLote?.includes(k));
          const combinacao = (marcadas.length ? marcadas : j.selecaoLote ?? []).map(i => j.mao[i]);
          const serve = marcada || (combinacao.length ? podeJogarLote(e, local, [...combinacao, carta]) : podeJogar(e, j, carta) && (e.etapa !== "comprada" || carta === e.comprada));
          desenharCarta(ctx, carta, x0 + k * mw * 0.62, y0 - (sel ? mw * 0.35 : 0), mw, minhaVez && !serve);
          if (sel) {
            ctx.strokeStyle = "#facc15"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.roundRect(x0 + k * mw * 0.62 - 2, y0 - mw * 0.35 - 2, mw + 4, mw * 1.5 + 4, mw * 0.12); ctx.stroke();
          }
        });
        if (minhaVez && fase === "jogando") {
          ctx.fillStyle = "#fef3c7"; ctx.font = "800 15px system-ui, sans-serif"; ctx.textAlign = "center";
          const dica = e.etapa === "cor" ? "Escolha a cor: ←/→ e Espaço"
            : e.etapa === "comprada" ? "Espaço joga a carta comprada · X passa"
            : e.acumulado > 0 ? `+${e.acumulado}: jogue +2/+4 ou X para comprar tudo`
            : "←/→ escolhe · Espaço joga · X compra · ↑ avisa a última carta";
          ctx.fillText(dica, w / 2, y0 - mw * 0.55);
        }
      }
      // Escolha da cor do coringa (para todos verem).
      if (e.etapa === "cor" && !e.terminado) {
        CORES.forEach((k, i) => {
          const { x, y, r } = alvoCor(c, i);
          ctx.fillStyle = COR_HEX[k];
          ctx.beginPath(); ctx.arc(x, y, r * (i === e.selCor ? 1.25 : 1), 0, Math.PI * 2); ctx.fill();
          if (i === e.selCor) { ctx.strokeStyle = "#fafafa"; ctx.lineWidth = 3; ctx.stroke(); }
        });
      }
      // A mesma trajetória serve para os convidados e se adapta à janela se ela mudar.
      if (distribuindo && !embaralhando) {
        for (let id = 0; id < pos.length; id++) for (let k = 0; k < nInicial; k++) {
          const f = (abertura - agenda.inicio(id, k)) / agenda.voo;
          if (f < 0 || f >= 1) continue;
          const p = interpolarCarta(monte, destinoMao(pos[id], id, nInicial, k), f, cw * .33, id % 2 ? cw * .35 : -cw * .35);
          cartaNoPonto(null, p);
        }
      }
      if (fase === "contagem") {
        const frase = embaralhando ? "Embaralhando…" : distribuindo ? "Distribuindo as cartas…" : "Tudo pronto";
        legenda(frase, c.x, c.y - cw * 1.94, Math.max(12, Math.min(19, cw * .27)));
      }
      for (let i = 0; i < voos.length;) {
        const v = voos[i];
        v.t += dt;
        const f = v.t / temposCarta[v.tipo];
        if (f >= 1 || menosMovimento) {
          if (v.tipo === "jogar") som.colocar();
          voos.splice(i, 1); continue;
        }
        i++;
        if (f < 0) continue;
        const p = destinoMao(pos[v.vaga], v.vaga, v.tamanhoMao, v.indice, v.tipo === "jogar");
        const jogando = v.tipo === "jogar", lado = pos[v.vaga].x < c.x ? -1 : 1;
        const vira = jogando && v.vaga !== local;
        const giro = vira ? Math.max(.08, Math.abs(Math.cos(Math.PI * f))) : 1;
        const carta = vira && f < .5 ? null : v.carta;
        const leque = v.leque ?? 0;
        const alvo = jogando ? { ...descarte, x: descarte.x + leque * cw * .08, ang: descarte.ang + leque * .09 } : p;
        const de = jogando ? p : monte;
        cartaNoPonto(carta, interpolarCarta(de, alvo, f, cw * .48, lado * cw * .32), giro);
      }
      // Balões.
      const pilha = new Map<number, number>();
      for (let i = baloes.length - 1; i >= 0; i--) {
        const b = baloes[i];
        b.t += dt;
        if (b.t > 1.6) { baloes.splice(i, 1); continue; }
        // Balões do mesmo jogador empilham em vez de se sobrepor.
        const nivel = pilha.get(b.quem) ?? 0;
        pilha.set(b.quem, nivel + 1);
        const p = { x: pos[b.quem].x, y: pos[b.quem].y - nivel * Math.max(18, lc * 0.65) };
        ctx.globalAlpha = Math.min(1, (1.6 - b.t) * 3);
        ctx.font = `900 ${Math.max(16, lc * 0.6)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 5; ctx.strokeStyle = "rgba(2,6,23,.9)";
        ctx.strokeText(b.texto, p.x, p.y - lc * 2.2 - b.t * 20);
        ctx.fillStyle = b.cor;
        ctx.fillText(b.texto, p.x, p.y - lc * 2.2 - b.t * 20);
        ctx.globalAlpha = 1;
      }

    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      return {
        tempo: Math.max(0, Math.ceil((e.tempoVez - (e.passo - e.inicioVez)) / 60)),
        alerta: !e.jogadores[e.vez].bot && e.passo - e.inicioVez > e.tempoVez - 180,
        jogadores: e.jogadores.filter(j => !j.interno).map(j => ({
          vivo: !(e.ordemChegada?.includes(j.id)),
          texto: e.ordemChegada?.includes(j.id) ? `${e.ordemChegada.indexOf(j.id) + 1}º lugar` : `${j.mao.length} carta${j.mao.length === 1 ? "" : "s"}${e.vez === j.id ? " · na vez" : ""}`,
        })),
      };
    },
    redimensionar,
    quadro(para: number) {
      const e = estado;
      if (!e) return null;
      // Cada um recebe só a própria mão; das outras, só quantas cartas têm. O monte vai só com o tamanho.
      const esconder = (n: number) => Array.from({ length: n }, () => "x");
      return serializar({
        ...e,
        pontosPrimeiro: e.terminado ? e.pontosPrimeiro : 0,
        jogadores: e.jogadores.map(j => (j.id === para ? j : { ...j, mao: esconder(j.mao.length), selecaoLote: undefined })),
        monte: esconder(e.monte.length),
        comprada: e.vez === para ? e.comprada : null,
        eventos: [],
      });
    },
    tirarEventos() {
      const l = pendentes.map(x => serializar(x));
      pendentes = [];
      return l;
    },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as EstadoCartas | null;
      if (!e || !Array.isArray(e.jogadores)) return;
      const antes = estado?.jogadores.map(j => ({ n: j.mao.length, sel: j.sel }));
      if (estado && e.passo < estado.passo) { abertura = 0; voos.length = 0; baloes.length = 0; }
      estado = e;
      e.eventos = eventos.map(x => desserializar(x)) as EstadoCartas["eventos"];
      tratarEventos(e, antes);
    },
    destruir() { document.removeEventListener("visibilitychange",aoVisibilidade); fundoMesa.width = fundoMesa.height = 0; canvas.remove(); painelToque?.remove(); },
  };
}

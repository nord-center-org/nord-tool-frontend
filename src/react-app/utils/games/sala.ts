/**
 * Multiplayer dos Games: a tela grande hospeda o jogo e os celulares viram controles. Aqui ficam as partes puras:
 * código da sala, endereços, o formato das entradas e o "trinco" que não deixa um toque rápido se perder.
 */

export type Direcao = "cima" | "baixo" | "esquerda" | "direita";
const DIRECOES: Direcao[] = ["cima", "baixo", "esquerda", "direita"];

/** Letras e números sem os ambíguos (sem O/0 e I/1), como o servidor gera. */
export const ALFABETO_SALA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const MAX_JOGADORES_SALA = 8;

/** O que a pessoa digitou → código da sala (maiúsculas, só letras e números do alfabeto, até 4). */
export function normalizarCodigo(texto: string): string {
  return Array.from(texto.toUpperCase()).filter(c => ALFABETO_SALA.includes(c)).join("").slice(0, 4);
}

/** Endereço do WebSocket a partir da base da API (absoluta ou relativa à página). */
export function urlDoSocket(apiBase: string, origemDaPagina: string, bilhete: string): string {
  const base = /^https?:\/\//.test(apiBase) ? apiBase : `${origemDaPagina}${apiBase.startsWith("/") ? "" : "/"}${apiBase}`;
  return `${base.replace(/^http/, "ws").replace(/\/+$/, "")}/games/ws?bilhete=${encodeURIComponent(bilhete)}`;
}

/** Link que o QR Code abre no celular. */
export const conviteSalaValido = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{22}$/.test(v);
export const lerConviteSala = (fragmento: string): string | undefined => {
  const m = /^#convite=([A-Za-z0-9_-]{22})$/.exec(fragmento);
  return m?.[1];
};
/** O segredo fica no fragmento; não sai no GET da página nem no Referer. */
export const linkDoControle = (origem: string, codigo: string, convite?: string, assistir=false) => {
  if (convite !== undefined && !conviteSalaValido(convite)) throw new TypeError("Convite inválido");
  return origem + "/gestao/games/controle?sala=" + encodeURIComponent(codigo) + (assistir?"&assistir=true":"") + (convite ? "#convite=" + convite : "");
};

/** Entrada que o celular manda (só quando muda). */
export type ComandoDomino = { peca: string; ponta: "esquerda" | "direita" } | "comprar" | "passar";
export interface EntradaControle { domino?: ComandoDomino; x: Direcao | null; a: boolean; b: boolean; p: boolean; eixoX?: number; eixoY?: number }
export const CONTROLE_SOLTO: EntradaControle = { x: null, a: false, b: false, p: false };

export const mesmaEntrada = (u: EntradaControle, v: EntradaControle) => u.x === v.x && u.a === v.a && u.b === v.b && u.p === v.p && u.eixoX === v.eixoX && u.eixoY === v.eixoY;

/** Lê com cuidado o que veio da rede (pode vir qualquer coisa). */
export function lerEntrada(d: unknown): EntradaControle {
  const o = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
  const dDomino = o.domino as Partial<{ peca: string; ponta: string }> | "comprar" | "passar" | null | undefined;
  const domino: ComandoDomino | undefined = dDomino === "comprar" || dDomino === "passar" ? dDomino :
    dDomino && typeof dDomino.peca === "string" && /^[0-6]-[0-6]$/.test(dDomino.peca) && (dDomino.ponta === "esquerda" || dDomino.ponta === "direita")
      ? { peca: dDomino.peca, ponta: dDomino.ponta } : undefined;
  return {
    ...(domino ? { domino } : {}),
    x: DIRECOES.includes(o.x as Direcao) ? (o.x as Direcao) : null,
    a: o.a === true, b: o.b === true, p: o.p === true,
    ...(typeof o.eixoX === "number" && Number.isFinite(o.eixoX) && typeof o.eixoY === "number" && Number.isFinite(o.eixoY) ? { eixoX: Math.max(-1, Math.min(1, o.eixoX)), eixoY: Math.max(-1, Math.min(1, o.eixoY)) } : {}),
  };
}

/**
 * Entradas dos celulares, por vaga da sala. Um botão que foi apertado e solto entre dois passos do jogo ainda conta
 * uma vez no passo seguinte (o "trinco"), do mesmo jeito do teclado e do controle na tela.
 */
export class EntradasRemotas {
  // Metadado local do host, nunca aceito do payload da rede.
  private desconectados = new Set<number>();
  private vigenciaWilddraw=new Map<number,number>();
  private ultimaEntrada = new Map<number,number>();
  private comandosDomino = new Map<number, ComandoDomino>();
  private atual = new Map<number, EntradaControle>();
  private apertados = new Map<number, Set<"a" | "b" | "p">>();
  /** Direção tocada desde a última leitura: um toque rápido na seta do celular também conta. */
  private vetorTocado = new Map<number, { eixoX: number; eixoY: number }>();
  private direcaoTocada = new Map<number, Direcao>();

  receber(vaga: number, d: unknown, wilddrawValidado=false, agora=performance.now(), nordInputValidado=false) {
    this.expirarGenerico(vaga,agora);
    const nova = lerEntrada(d);
    if(this.desconectados.has(vaga)){
      if(!d || typeof d !== "object" || typeof (d as EntradaControle).a !== "boolean" || typeof (d as EntradaControle).b !== "boolean" || typeof (d as EntradaControle).p !== "boolean") return;
      this.desconectados.delete(vaga);
    }
    if(wilddrawValidado)this.vigenciaWilddraw.set(vaga,agora);
    const antes = this.atual.get(vaga) ?? CONTROLE_SOLTO;
    const trinco = this.apertados.get(vaga) ?? new Set<"a" | "b" | "p">();
    (["a", "b", "p"] as const).forEach(k => { if (nova[k] && !antes[k]) trinco.add(k); });
    if (nova.x && nova.x !== antes.x) this.direcaoTocada.set(vaga, nova.x);
    if (nova.x && nova.eixoX !== undefined && nova.eixoY !== undefined) this.vetorTocado.set(vaga, { eixoX: nova.eixoX, eixoY: nova.eixoY });
    this.apertados.set(vaga, trinco);
    if (nova.domino) { this.comandosDomino.set(vaga, nova.domino); return; }
    if(nordInputValidado&&!wilddrawValidado)this.ultimaEntrada.set(vaga,agora);
    this.atual.set(vaga, nova);
  }

  /** Só os demais jogos têm validade de 1200ms; Wilddraw mantém os 1600ms validados pelo host. */
  private expirarGenerico(vaga:number,agora:number){
    if(!this.vigenciaWilddraw.has(vaga)&&agora-(this.ultimaEntrada.get(vaga)??agora)>1200){this.soltar(vaga);this.desconectados.delete(vaga);}
  }
  /** Bordas repetidas nos contadores do canal sem reenvio: uma perda de pacote não perde o toque. */
  registrarApertos(vaga:number,pulsos:readonly ("a"|"b"|"p")[]){if(!pulsos.length)return;const t=this.apertados.get(vaga)??new Set<"a"|"b"|"p">();pulsos.forEach(p=>t.add(p));this.apertados.set(vaga,t);}
  registrarDirecao(vaga:number,direcao:Direcao,eixoX?:number,eixoY?:number){this.direcaoTocada.set(vaga,direcao);if(eixoX!==undefined&&eixoY!==undefined)this.vetorTocado.set(vaga,{eixoX,eixoY});}
  /** O estado da vaga neste passo; limpa o trinco. */
  ler(vaga: number, agora=performance.now()): EntradaControle {
    const ult=this.vigenciaWilddraw.get(vaga);if(ult!==undefined&&agora-ult>1600)this.soltar(vaga);
    this.expirarGenerico(vaga,agora);
    const e = this.atual.get(vaga) ?? CONTROLE_SOLTO;
    const t = this.apertados.get(vaga);
    const vetor = e.x && e.eixoX !== undefined ? { eixoX: e.eixoX, eixoY: e.eixoY } : this.vetorTocado.get(vaga);
    const domino = this.comandosDomino.get(vaga);
    this.comandosDomino.delete(vaga);
    const lida = { ...vetor, ...(domino ? { domino } : {}), x: e.x ?? this.direcaoTocada.get(vaga) ?? null, a: e.a || !!t?.has("a"), b: e.b || !!t?.has("b"), p: e.p || !!t?.has("p") };
    t?.clear();
    this.direcaoTocada.delete(vaga);
    this.vetorTocado.delete(vaga);
    return lida;
  }

  /** Estado local de ligação, separado do contrato de entrada de todos os jogos. */
  vagaDesconectada(vaga: number): boolean { return this.desconectados.has(vaga); }

  /** Nova sala ou conta: não herda entradas, trincos nem vigências da anterior. */
  limpar() {
    this.ultimaEntrada.clear();this.comandosDomino.clear();this.atual.clear();this.apertados.clear();this.direcaoTocada.clear();this.vetorTocado.clear();this.desconectados.clear();this.vigenciaWilddraw.clear();
  }

  /** Quem caiu solta tudo (não fica andando sozinho). */
  soltar(vaga: number) {
    this.desconectados.add(vaga);this.vigenciaWilddraw.delete(vaga);
    this.ultimaEntrada.delete(vaga);
    this.comandosDomino.delete(vaga);
    this.atual.delete(vaga);
    this.apertados.delete(vaga);
    this.direcaoTocada.delete(vaga);
    this.vetorTocado.delete(vaga);
  }
}

/** Um jogador na lista da sala (como o servidor manda). */
export interface JogadorSala { vaga: number; idUsuario: number; nome: string; avatar: string | null; conectado: boolean }

/** O que a tela grande manda para os celulares (campo "d" das mensagens "host"). */
export type AvisoDaTela =
  | { k: "lugar"; indice: number; cor: string; jogo: string; modo?: string }
  | { k: "fase"; fase: "lobby" | "contagem" | "jogando" | "fimRodada" | "fimPartida" }
  | { k: "vibrar"; ms: number; texto?: string }
  | ({ k: "mao" } & MaoPrivada)
  | { k: "fim"; jogo: string; modo: string; pontos: number; venceu: boolean; colocacao: number; jogadores: number; bots: number; dificuldade: string | null; duracao: number };

/**
 * O que só o dono da vaga pode ver (a mão nos jogos de cartas), mandado só para o celular dele.
 * {@code c}: cartas em texto (cor + valor); {@code sel}: a carta na mira; {@code vez}: é a vez dele;
 * {@code topo}/{@code cor}: a mesa; {@code info}: uma linha de dica ("escolha a cor", "+4 acumulado"…).
 */
export interface MaoPrivada { tipo?: "descarte" | "truco" | "domino" | "tycoon"; c: string[]; sel: number; vez: boolean; topo: string; cor: string; info?: string; escolhendoCor?: number | null; marcadas?: number[] }

const CARTA_UNO = /^[rgbyw](?:[0-9PIC]|\+2|\+4)$/;
const CARTA_TRUCO = /^T:(?:4|5|6|7|Q|J|K|A|2|3):(?:paus|copas|espadas|ouros)$/;
const CARTA_DOMINO = /^D:[0-6]-[0-6]$/;
const validaCartaPrivada = (valor: unknown, tipo: MaoPrivada["tipo"]) =>
  typeof valor === "string" && (tipo === "truco" ? CARTA_TRUCO.test(valor) : tipo === "domino" ? CARTA_DOMINO.test(valor) : CARTA_UNO.test(valor));

export function lerAviso(d: unknown): AvisoDaTela | null {
  if (!d || typeof d !== "object") return null;
  const o = d as Record<string, unknown>;
  const num = (v: unknown, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : min);
  switch (o.k) {
    case "lugar": {
      const l = { k: "lugar" as const, indice: num(o.indice, 0, 7), cor: /^#[0-9a-f]{6}$/i.test(String(o.cor)) ? String(o.cor) : "#64748b", jogo: String(o.jogo ?? "").slice(0, 40) };
      return typeof o.modo === "string" ? { ...l, modo: o.modo.slice(0, 40) } : l;
    }
    case "fase": return ["lobby", "contagem", "jogando", "fimRodada", "fimPartida"].includes(o.fase as string) ? { k: "fase", fase: o.fase as "lobby" } : null;
    case "vibrar": return { k: "vibrar", ms: num(o.ms, 0, 1000), texto: typeof o.texto === "string" ? o.texto.slice(0, 80) : undefined };
    case "mao": {
      const tipo: MaoPrivada["tipo"] = o.tipo === "truco" || o.tipo === "domino" || o.tipo === "tycoon" ? o.tipo : "descarte";
      const c = Array.isArray(o.c) ? o.c.filter(x => tipo === "tycoon" ? typeof x === "string" && x.length <= 100 : validaCartaPrivada(x, tipo)).slice(0, 60) as string[] : [];
      return {
        k: "mao", tipo, c, sel: num(o.sel, 0, Math.max(0, c.length - 1)), vez: o.vez === true,
        topo: tipo === "tycoon" && typeof o.topo === "string" ? o.topo.slice(0, 80) : validaCartaPrivada(o.topo, tipo) ? String(o.topo) : "",
        cor: ["r", "g", "b", "y"].includes(o.cor as string) ? (o.cor as string) : "r",
        info: typeof o.info === "string" ? o.info.slice(0, 80) : undefined,
        ...(tipo === "descarte" && Array.isArray(o.marcadas) ? { marcadas: [...new Set(o.marcadas.filter((v): v is number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v < c.length))] } : {}),
        escolhendoCor: typeof o.escolhendoCor === "number" ? num(o.escolhendoCor, 0, 3) : null,
      };
    }
    case "fim": return {
      k: "fim", jogo: String(o.jogo ?? "").slice(0, 40), modo: String(o.modo ?? "").slice(0, 40), pontos: num(o.pontos, 0, 10_000_000),
      venceu: o.venceu === true, colocacao: num(o.colocacao, 1, 8), jogadores: num(o.jogadores, 1, 8), bots: num(o.bots, 0, 7),
      dificuldade: ["facil", "medio", "dificil"].includes(o.dificuldade as string) ? (o.dificuldade as string) : null, duracao: num(o.duracao, 0, 86_400),
    };
    default: return null;
  }
}

/** Espera entre as tentativas de reconectar: 1 s, 2 s, 4 s… até 10 s. */
export const esperaDaTentativa = (n: number) => Math.min(10_000, 1000 * 2 ** Math.max(0, n));

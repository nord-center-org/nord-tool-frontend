/**
 * Editor livre de design (FUNC-07): o documento é uma folha com elementos soltos (texto, imagem e formas) em camadas.
 * Tudo aqui é puro (sem DOM) para ser testado; o desenho em SVG fica em `svgDoDesign`, usado tanto na tela quanto na
 * exportação (PNG/PDF), então o que se vê é o que sai.
 */

export type TipoForma = "retangulo" | "circulo" | "triangulo" | "seta" | "linha" | "estrela" | "atencao" | "proibido" | "obrigatorio" | "saida";
export type Fonte = "sans" | "serif" | "mono" | "impacto";
export type Alinhamento = "esquerda" | "centro" | "direita";

interface Base {
  id: string;
  x: number; y: number; w: number; h: number;
  /** graus, no sentido horário */
  rot: number;
  /** 0 a 1 */
  opacidade: number;
  travado?: boolean;
  /** elementos com o mesmo grupo andam juntos */
  grupo?: string;
  sombra?: boolean;
}
export interface ElementoTexto extends Base {
  tipo: "texto";
  texto: string; fonte: Fonte; tamanho: number; cor: string;
  negrito: boolean; italico: boolean; alinhamento: Alinhamento;
  /** fundo da caixa de texto; "" sem fundo */
  fundo: string;
}
export interface ElementoImagem extends Base { tipo: "imagem"; img: number; cantos: number }
export interface ElementoForma extends Base {
  tipo: "forma";
  forma: TipoForma; preenchimento: string; borda: string; espessura: number; cantos: number;
}
export type Elemento = ElementoTexto | ElementoImagem | ElementoForma;

export interface Folha { largura: number; altura: number; nome: string }
export interface Design { versao: 1; folha: Folha; fundo: string; elementos: Elemento[] }

/** Tamanhos em px a 96 dpi (A4 = 297 × 210 mm). */
export const FOLHAS: Folha[] = [
  { nome: "A4 deitada", largura: 1123, altura: 794 },
  { nome: "A4 em pé", largura: 794, altura: 1123 },
  { nome: "A3 deitada", largura: 1587, altura: 1123 },
  { nome: "A3 em pé", largura: 1123, altura: 1587 },
  { nome: "Quadrado", largura: 1080, altura: 1080 },
  { nome: "Celular (story)", largura: 1080, altura: 1920 },
  { nome: "Faixa", largura: 1600, altura: 500 },
];

export const FONTES: Record<Fonte, { rotulo: string; css: string }> = {
  sans: { rotulo: "Arial", css: "Arial, Helvetica, sans-serif" },
  serif: { rotulo: "Georgia", css: "Georgia, 'Times New Roman', serif" },
  mono: { rotulo: "Courier", css: "'Courier New', Courier, monospace" },
  impacto: { rotulo: "Impacto", css: "Impact, 'Arial Black', 'Arial Narrow Bold', sans-serif" },
};

export const FORMAS: Array<{ forma: TipoForma; rotulo: string; grupo: "basica" | "seguranca" }> = [
  { forma: "retangulo", rotulo: "Retângulo", grupo: "basica" },
  { forma: "circulo", rotulo: "Círculo", grupo: "basica" },
  { forma: "triangulo", rotulo: "Triângulo", grupo: "basica" },
  { forma: "seta", rotulo: "Seta", grupo: "basica" },
  { forma: "linha", rotulo: "Linha", grupo: "basica" },
  { forma: "estrela", rotulo: "Estrela", grupo: "basica" },
  { forma: "atencao", rotulo: "Atenção", grupo: "seguranca" },
  { forma: "proibido", rotulo: "Proibido", grupo: "seguranca" },
  { forma: "obrigatorio", rotulo: "Uso obrigatório", grupo: "seguranca" },
  { forma: "saida", rotulo: "Saída / rota", grupo: "seguranca" },
];

/** Campos variáveis: o texto guarda o marcador e a tela/exportação troca pelo valor. */
export const CAMPOS = [
  { marcador: "{obra}", rotulo: "Nome da obra" },
  { marcador: "{data}", rotulo: "Data de hoje" },
] as const;
export interface ValoresCampos { obra?: string | null; data?: string | null }

export const MAX_ELEMENTOS = 150;
export const MIN_LADO = 8;

let sequencia = 0;
export const novoId = () => `e${Date.now().toString(36)}${(sequencia = (sequencia + 1) % 1e6).toString(36)}`;

const num = (v: unknown, padrao: number, min = -1e5, max = 1e5) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : padrao);
const cor = (v: unknown, padrao: string) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toLowerCase() : v === "" ? "" : padrao);
const texto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const um = <T extends string>(v: unknown, opcoes: readonly T[], padrao: T): T => (opcoes.includes(v as T) ? (v as T) : padrao);

export function designVazio(folha: Folha = FOLHAS[0]): Design {
  return { versao: 1, folha: { ...folha }, fundo: "#ffffff", elementos: [] };
}

/** Lê um design salvo (ou qualquer coisa) e devolve um válido: valores fora do lugar viram o padrão. */
export function lerDesign(bruto: unknown): Design {
  const o = (bruto && typeof bruto === "object" ? bruto : {}) as Record<string, unknown>;
  const f = (o.folha && typeof o.folha === "object" ? o.folha : {}) as Record<string, unknown>;
  const folha: Folha = { largura: num(f.largura, 1123, 100, 5000), altura: num(f.altura, 794, 100, 5000), nome: texto(f.nome, 40) || "Personalizada" };
  const lista = Array.isArray(o.elementos) ? o.elementos : [];
  const elementos: Elemento[] = [];
  for (const e of lista.slice(0, MAX_ELEMENTOS)) {
    const el = lerElemento(e);
    if (el) elementos.push(el);
  }
  return { versao: 1, folha, fundo: cor(o.fundo, "#ffffff") || "#ffffff", elementos };
}

function lerElemento(bruto: unknown): Elemento | null {
  if (!bruto || typeof bruto !== "object") return null;
  const e = bruto as Record<string, unknown>;
  const base: Base = {
    id: typeof e.id === "string" && e.id ? e.id.slice(0, 40) : novoId(),
    x: num(e.x, 0), y: num(e.y, 0), w: num(e.w, 100, MIN_LADO), h: num(e.h, 100, MIN_LADO),
    rot: num(e.rot, 0, -360, 360), opacidade: num(e.opacidade, 1, 0, 1),
    ...(e.travado === true ? { travado: true } : {}),
    ...(typeof e.grupo === "string" && e.grupo ? { grupo: e.grupo.slice(0, 40) } : {}),
    ...(e.sombra === true ? { sombra: true } : {}),
  };
  if (e.tipo === "texto") {
    return {
      ...base, tipo: "texto", texto: texto(e.texto, 2000), fonte: um(e.fonte, ["sans", "serif", "mono", "impacto"] as const, "sans"),
      tamanho: num(e.tamanho, 32, 6, 600), cor: cor(e.cor, "#111827") || "#111827", negrito: e.negrito === true, italico: e.italico === true,
      alinhamento: um(e.alinhamento, ["esquerda", "centro", "direita"] as const, "esquerda"), fundo: cor(e.fundo, ""),
    };
  }
  if (e.tipo === "imagem") {
    const img = num(e.img, 0, 0, Number.MAX_SAFE_INTEGER);
    return img > 0 ? { ...base, tipo: "imagem", img, cantos: num(e.cantos, 0, 0, 500) } : null;
  }
  if (e.tipo === "forma") {
    return {
      ...base, tipo: "forma", forma: um(e.forma, FORMAS.map(f => f.forma), "retangulo"),
      preenchimento: cor(e.preenchimento, "#2563eb"), borda: cor(e.borda, ""), espessura: num(e.espessura, 0, 0, 100), cantos: num(e.cantos, 0, 0, 500),
    };
  }
  return null;
}

/** Elemento novo no centro da folha. */
export function novoElemento(tipo: "texto", folha: Folha): ElementoTexto;
export function novoElemento(tipo: "forma", folha: Folha, forma: TipoForma): ElementoForma;
export function novoElemento(tipo: "texto" | "forma", folha: Folha, forma: TipoForma = "retangulo"): Elemento {
  if (tipo === "texto") {
    const w = Math.round(folha.largura * 0.5), h = 80;
    return {
      id: novoId(), tipo: "texto", x: Math.round((folha.largura - w) / 2), y: Math.round((folha.altura - h) / 2), w, h, rot: 0, opacidade: 1,
      texto: "Digite o texto", fonte: "sans", tamanho: 48, cor: "#111827", negrito: true, italico: false, alinhamento: "centro", fundo: "",
    };
  }
  const lado = Math.round(Math.min(folha.largura, folha.altura) * 0.3);
  const seguranca = FORMAS.find(f => f.forma === forma)?.grupo === "seguranca";
  const w = forma === "linha" || forma === "seta" ? lado * 1.6 : lado, h = forma === "linha" ? 12 : forma === "seta" ? lado * 0.6 : lado;
  const padrao: Partial<Record<TipoForma, string>> = { atencao: "#facc15", proibido: "#dc2626", obrigatorio: "#2563eb", saida: "#16a34a", linha: "#111827" };
  return {
    id: novoId(), tipo: "forma", forma, x: Math.round((folha.largura - w) / 2), y: Math.round((folha.altura - h) / 2), w: Math.round(w), h: Math.round(h),
    rot: 0, opacidade: 1, preenchimento: padrao[forma] ?? "#2563eb", borda: seguranca && forma === "atencao" ? "#111827" : "", espessura: seguranca && forma === "atencao" ? 8 : 0, cantos: 0,
  };
}

export function novaImagem(img: number, larguraFoto: number, alturaFoto: number, folha: Folha): ElementoImagem {
  const prop = larguraFoto > 0 && alturaFoto > 0 ? alturaFoto / larguraFoto : 1;
  let w = Math.min(folha.largura * 0.4, larguraFoto || 300), h = w * prop;
  if (h > folha.altura * 0.6) { h = folha.altura * 0.6; w = h / prop; }
  return { id: novoId(), tipo: "imagem", img, x: Math.round((folha.largura - w) / 2), y: Math.round((folha.altura - h) / 2), w: Math.round(w), h: Math.round(h), rot: 0, opacidade: 1, cantos: 0 };
}

/** Troca os marcadores ({obra}, {data}) pelos valores; sem valor, deixa um rótulo legível. */
export function preencherCampos(t: string, v: ValoresCampos): string {
  return t.replace(/\{obra\}/gi, v.obra?.trim() || "NOME DA OBRA").replace(/\{data\}/gi, v.data?.trim() || new Date().toLocaleDateString("pt-BR"));
}

// ---------------------------------------------------------------- seleção e grupos

/** Clicar num elemento de um grupo seleciona o grupo todo. */
export function expandirGrupos(d: Design, ids: string[]): string[] {
  const grupos = new Set(d.elementos.filter(e => ids.includes(e.id) && e.grupo).map(e => e.grupo));
  return d.elementos.filter(e => ids.includes(e.id) || (e.grupo && grupos.has(e.grupo))).map(e => e.id);
}

export interface Caixa { x: number; y: number; w: number; h: number }
/** Caixa que envolve os elementos (considera o giro). */
export function caixaDe(els: Elemento[]): Caixa | null {
  if (!els.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const e of els) {
    const r = (e.rot * Math.PI) / 180, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
    const bw = e.w * c + e.h * s, bh = e.w * s + e.h * c, cx = e.x + e.w / 2, cy = e.y + e.h / 2;
    x0 = Math.min(x0, cx - bw / 2); y0 = Math.min(y0, cy - bh / 2); x1 = Math.max(x1, cx + bw / 2); y1 = Math.max(y1, cy + bh / 2);
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function agrupar(d: Design, ids: string[]): Design {
  if (ids.length < 2) return d;
  const g = `g${novoId()}`;
  return { ...d, elementos: d.elementos.map(e => (ids.includes(e.id) ? { ...e, grupo: g } : e)) };
}
function semGrupo(e: Elemento): Elemento {
  const c = { ...e };
  delete c.grupo;
  return c;
}
export function desagrupar(d: Design, ids: string[]): Design {
  return { ...d, elementos: d.elementos.map(e => (ids.includes(e.id) && e.grupo ? semGrupo(e) : e)) };
}

/** Frente = fim da lista. Mantém a ordem relativa dos selecionados. */
export function mudarOrdem(d: Design, ids: string[], para: "frente" | "tras" | "subir" | "descer"): Design {
  const sel = d.elementos.filter(e => ids.includes(e.id));
  if (!sel.length) return d;
  const resto = d.elementos.filter(e => !ids.includes(e.id));
  let pos: number;
  if (para === "frente") pos = resto.length;
  else if (para === "tras") pos = 0;
  else {
    const primeiro = d.elementos.findIndex(e => ids.includes(e.id));
    const antes = d.elementos.slice(0, primeiro).filter(e => !ids.includes(e.id)).length;
    pos = para === "subir" ? Math.min(resto.length, antes + 1) : Math.max(0, antes - 1);
  }
  return { ...d, elementos: [...resto.slice(0, pos), ...sel, ...resto.slice(pos)] };
}

export function duplicar(d: Design, ids: string[]): { design: Design; novos: string[] } {
  const grupos = new Map<string, string>();
  const copias = d.elementos.filter(e => ids.includes(e.id)).map(e => {
    const c = { ...e, id: novoId(), x: e.x + 20, y: e.y + 20 } as Elemento;
    if (e.grupo) { if (!grupos.has(e.grupo)) grupos.set(e.grupo, `g${novoId()}`); c.grupo = grupos.get(e.grupo); }
    delete c.travado;
    return c;
  });
  const cabem = copias.slice(0, Math.max(0, MAX_ELEMENTOS - d.elementos.length));
  return { design: { ...d, elementos: [...d.elementos, ...cabem] }, novos: cabem.map(c => c.id) };
}

export function mover(d: Design, ids: string[], dx: number, dy: number): Design {
  const r = (v: number) => Math.round(v * 10) / 10;
  return { ...d, elementos: d.elementos.map(e => (ids.includes(e.id) && !e.travado ? { ...e, x: r(e.x + dx), y: r(e.y + dy) } : e)) };
}

export function alterar(d: Design, ids: string[], mudanca: Partial<Elemento> | ((e: Elemento) => Partial<Elemento>)): Design {
  return { ...d, elementos: d.elementos.map(e => (ids.includes(e.id) ? ({ ...e, ...(typeof mudanca === "function" ? mudanca(e) : mudanca) } as Elemento) : e)) };
}

// ---------------------------------------------------------------- geometria

export interface Guia { tipo: "v" | "h"; pos: number }

/**
 * Encaixa a caixa arrastada nas bordas e no centro da folha e dos outros elementos (até `ima` px). Devolve o
 * deslocamento corrigido e as guias para desenhar.
 */
export function encaixar(caixa: Caixa, dx: number, dy: number, folha: Folha, outros: Caixa[], ima = 6): { dx: number; dy: number; guias: Guia[] } {
  const alvosX = [0, folha.largura / 2, folha.largura], alvosY = [0, folha.altura / 2, folha.altura];
  for (const o of outros) { alvosX.push(o.x, o.x + o.w / 2, o.x + o.w); alvosY.push(o.y, o.y + o.h / 2, o.y + o.h); }
  const guias: Guia[] = [];
  const melhor = (pontos: number[], alvos: number[]) => {
    let m: { d: number; alvo: number } | null = null;
    for (const p of pontos) for (const a of alvos) { const dist = a - p; if (Math.abs(dist) <= ima && (!m || Math.abs(dist) < Math.abs(m.d))) m = { d: dist, alvo: a }; }
    return m;
  };
  const x = caixa.x + dx, y = caixa.y + dy;
  const mx = melhor([x, x + caixa.w / 2, x + caixa.w], alvosX), my = melhor([y, y + caixa.h / 2, y + caixa.h], alvosY);
  if (mx) { dx += mx.d; guias.push({ tipo: "v", pos: mx.alvo }); }
  if (my) { dy += my.d; guias.push({ tipo: "h", pos: my.alvo }); }
  return { dx, dy, guias };
}

export type Alca = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

/** Redimensiona por uma alça; cantos mantêm a proporção (a não ser com `livre`). O lado oposto fica parado. */
export function redimensionar<T extends Caixa & { rot: number }>(i: T, alca: Alca, dx: number, dy: number, livre = false): T {
  const rad = (-i.rot * Math.PI) / 180;
  const ldx = dx * Math.cos(rad) - dy * Math.sin(rad), ldy = dx * Math.sin(rad) + dy * Math.cos(rad);
  const { w, h } = i;
  const esq = alca.includes("w"), dir = alca.includes("e"), cima = alca.includes("n"), baixo = alca.includes("s");
  let nw = w + (dir ? ldx : esq ? -ldx : 0), nh = h + (baixo ? ldy : cima ? -ldy : 0);
  if ((esq || dir) && (cima || baixo) && !livre) { const f = Math.max(nw / w, nh / h); nw = w * f; nh = h * f; }
  nw = Math.max(MIN_LADO, nw); nh = Math.max(MIN_LADO, nh);
  const cx = (dir ? 1 : esq ? -1 : 0) * (nw - w) / 2, cy = (baixo ? 1 : cima ? -1 : 0) * (nh - h) / 2;
  const r = (i.rot * Math.PI) / 180;
  const mx = cx * Math.cos(r) - cy * Math.sin(r), my = cx * Math.sin(r) + cy * Math.cos(r);
  const centroX = i.x + w / 2 + mx, centroY = i.y + h / 2 + my;
  const a = (v: number) => Math.round(v * 10) / 10;
  return { ...i, x: a(centroX - nw / 2), y: a(centroY - nh / 2), w: a(nw), h: a(nh) };
}

/** Ângulo entre o centro e o ponteiro; perto de 0/45/90… (±4°) encaixa. */
export function anguloAte(i: Caixa, px: number, py: number): number {
  const cx = i.x + i.w / 2, cy = i.y + i.h / 2;
  let ang = (Math.atan2(py - cy, px - cx) * 180) / Math.PI + 90;
  ang = ((ang % 360) + 360) % 360;
  for (let alvo = 0; alvo <= 360; alvo += 45) if (Math.abs(ang - alvo) <= 4) ang = alvo % 360;
  return Math.round(ang > 180 ? ang - 360 : ang);
}

// ---------------------------------------------------------------- cores

export function hexParaRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbParaHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

// ---------------------------------------------------------------- texto

/** Quebra o texto em linhas que cabem na largura, respeitando as quebras do usuário. */
export function quebrarLinhas(t: string, largura: number, medir: (s: string) => number): string[] {
  const linhas: string[] = [];
  for (const paragrafo of t.split("\n")) {
    const palavras = paragrafo.split(/\s+/).filter(Boolean);
    if (!palavras.length) { linhas.push(""); continue; }
    let atual = "";
    for (const p of palavras) {
      const tentativa = atual ? `${atual} ${p}` : p;
      if (!atual || medir(tentativa) <= largura) atual = tentativa;
      else { linhas.push(atual); atual = p; }
    }
    linhas.push(atual);
  }
  return linhas;
}

// ---------------------------------------------------------------- SVG

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Caminho da forma dentro da caixa w × h (origem no canto). */
export function caminhoForma(f: TipoForma, w: number, h: number, cantos = 0): string {
  const r = Math.min(cantos, w / 2, h / 2);
  switch (f) {
    case "retangulo":
      return r > 0
        ? `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h} H${r} A${r},${r} 0 0 1 0,${h - r} V${r} A${r},${r} 0 0 1 ${r},0 Z`
        : `M0,0 H${w} V${h} H0 Z`;
    case "circulo": return `M${w / 2},0 A${w / 2},${h / 2} 0 1 1 ${w / 2},${h} A${w / 2},${h / 2} 0 1 1 ${w / 2},0 Z`;
    case "triangulo": case "atencao": return `M${w / 2},0 L${w},${h} L0,${h} Z`;
    case "seta": return `M0,${h * 0.3} H${w * 0.65} V0 L${w},${h / 2} L${w * 0.65},${h} V${h * 0.7} H0 Z`;
    case "linha": return `M0,0 H${w} V${h} H0 Z`;
    case "estrela": {
      const pts: string[] = [];
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5, raio = k % 2 ? 0.4 : 1;
        pts.push(`${(w / 2 + (w / 2) * raio * Math.cos(a)).toFixed(1)},${(h / 2 + (h / 2) * raio * Math.sin(a)).toFixed(1)}`);
      }
      return `M${pts.join(" L")} Z`;
    }
    case "proibido": case "obrigatorio": return caminhoForma("circulo", w, h);
    case "saida": return caminhoForma("retangulo", w, h, Math.min(w, h) * 0.08);
  }
}

/** Desenho por cima da forma de segurança (o símbolo). */
function simboloSeguranca(f: TipoForma, w: number, h: number): string {
  const s = Math.min(w, h);
  if (f === "atencao") {
    const cx = w / 2, sw = s * 0.09;
    return `<rect x="${cx - sw / 2}" y="${h * 0.32}" width="${sw}" height="${h * 0.38}" rx="${sw / 2}" fill="#111827"/><circle cx="${cx}" cy="${h * 0.82}" r="${sw * 0.65}" fill="#111827"/>`;
  }
  if (f === "proibido") {
    const e = s * 0.11;
    return `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - e}" ry="${h / 2 - e}" fill="#ffffff"/><line x1="${w * 0.2}" y1="${h * 0.2}" x2="${w * 0.8}" y2="${h * 0.8}" stroke="#dc2626" stroke-width="${e}"/>`;
  }
  if (f === "obrigatorio") {
    // pessoa com capacete, estilizada
    const cx = w / 2;
    return `<path d="M${cx - s * 0.2},${h * 0.42} A${s * 0.2},${s * 0.2} 0 0 1 ${cx + s * 0.2},${h * 0.42} Z" fill="#fff"/><rect x="${cx - s * 0.25}" y="${h * 0.42}" width="${s * 0.5}" height="${s * 0.05}" rx="${s * 0.02}" fill="#fff"/><circle cx="${cx}" cy="${h * 0.56}" r="${s * 0.1}" fill="#fff"/><path d="M${cx - s * 0.2},${h * 0.85} Q${cx - s * 0.2},${h * 0.67} ${cx},${h * 0.67} Q${cx + s * 0.2},${h * 0.67} ${cx + s * 0.2},${h * 0.85} Z" fill="#fff"/>`;
  }
  if (f === "saida") {
    // seta para a direita
    return `<path d="M${w * 0.18},${h * 0.42} H${w * 0.58} V${h * 0.25} L${w * 0.84},${h * 0.5} L${w * 0.58},${h * 0.75} V${h * 0.58} H${w * 0.18} Z" fill="#fff"/>`;
  }
  return "";
}

export interface OpcoesSvg {
  campos: ValoresCampos;
  /** URL (blob: ou data:) da imagem pelo id; sem URL, desenha um quadro cinza */
  urlImagem: (img: number) => string | null | undefined;
  /** mede o texto numa fonte; sem medida, usa uma estimativa */
  medir?: (texto: string, fonteCss: string) => number;
  /** marca os elementos com data-id (para a tela achar o que foi clicado) */
  marcarIds?: boolean;
}

const estimar = (t: string, fonteCss: string) => {
  const m = /(\d+(?:\.\d+)?)px/.exec(fonteCss);
  return t.length * (m ? Number(m[1]) : 16) * 0.55;
};

/** O design inteiro como SVG (mesma saída para a tela, o PNG e o PDF). */
export function svgDoDesign(d: Design, o: OpcoesSvg): string {
  const { largura: W, altura: H } = d.folha;
  const partes: string[] = [];
  const temSombra = d.elementos.some(e => e.sombra);
  partes.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  if (temSombra) partes.push(`<defs><filter id="sombra" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000" flood-opacity="0.35"/></filter></defs>`);
  partes.push(`<rect width="${W}" height="${H}" fill="${d.fundo}"/>`);
  d.elementos.forEach((e, k) => {
    const attrs = [`transform="translate(${e.x} ${e.y}) rotate(${e.rot} ${e.w / 2} ${e.h / 2})"`];
    if (e.opacidade < 1) attrs.push(`opacity="${e.opacidade}"`);
    if (e.sombra) attrs.push(`filter="url(#sombra)"`);
    if (o.marcarIds) attrs.push(`data-id="${esc(e.id)}"`);
    partes.push(`<g ${attrs.join(" ")}>`);
    if (e.tipo === "forma") {
      const contorno = e.borda && e.espessura > 0 ? ` stroke="${e.borda}" stroke-width="${e.espessura}" stroke-linejoin="round"` : "";
      partes.push(`<path d="${caminhoForma(e.forma, e.w, e.h, e.cantos)}" fill="${e.preenchimento || "none"}"${contorno}/>`);
      partes.push(simboloSeguranca(e.forma, e.w, e.h));
    } else if (e.tipo === "imagem") {
      const url = o.urlImagem(e.img);
      const clip = `c${k}`;
      if (e.cantos > 0) partes.push(`<clipPath id="${clip}"><path d="${caminhoForma("retangulo", e.w, e.h, e.cantos)}"/></clipPath>`);
      partes.push(url
        ? `<image href="${esc(url)}" xlink:href="${esc(url)}" width="${e.w}" height="${e.h}" preserveAspectRatio="xMidYMid slice"${e.cantos > 0 ? ` clip-path="url(#${clip})"` : ""}/>`
        : `<rect width="${e.w}" height="${e.h}" fill="#e2e8f0"/>`);
    } else {
      const fonteCss = `${e.italico ? "italic " : ""}${e.negrito ? "700 " : "400 "}${e.tamanho}px ${FONTES[e.fonte].css}`;
      const medir = (s: string) => (o.medir ?? estimar)(s, fonteCss);
      const pad = e.fundo ? Math.round(e.tamanho * 0.3) : 0;
      const linhas = quebrarLinhas(preencherCampos(e.texto, o.campos), Math.max(10, e.w - pad * 2), medir);
      const alt = e.tamanho * 1.2;
      if (e.fundo) partes.push(`<rect width="${e.w}" height="${e.h}" rx="${Math.round(e.tamanho * 0.2)}" fill="${e.fundo}"/>`);
      const ancora = e.alinhamento === "centro" ? "middle" : e.alinhamento === "direita" ? "end" : "start";
      const tx = e.alinhamento === "centro" ? e.w / 2 : e.alinhamento === "direita" ? e.w - pad : pad;
      const topo = Math.max(pad, (e.h - linhas.length * alt) / 2);
      partes.push(`<text font-family="${esc(FONTES[e.fonte].css)}" font-size="${e.tamanho}" font-weight="${e.negrito ? 700 : 400}" font-style="${e.italico ? "italic" : "normal"}" fill="${e.cor}" text-anchor="${ancora}">`);
      linhas.forEach((l, i) => partes.push(`<tspan x="${tx}" y="${(topo + alt * i + e.tamanho * 0.95).toFixed(1)}">${esc(l) || " "}</tspan>`));
      partes.push(`</text>`);
    }
    partes.push(`</g>`);
  });
  partes.push(`</svg>`);
  return partes.join("");
}

/** Ids das imagens usadas (para carregar antes de desenhar). */
export const imagensDoDesign = (d: Design) => [...new Set(d.elementos.flatMap(e => (e.tipo === "imagem" ? [e.img] : [])))];

/** Nome do arquivo sem acento nem símbolos. */
export function nomeArquivoDesign(titulo: string, ext: "png" | "pdf"): string {
  const s = titulo.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 _-]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60);
  return `${s || "design"}.${ext}`;
}

/** Design inicial de uma placa: faixa no topo com "OBRA: {obra}", quadro de aviso e rodapé. */
export function designInicialPlaca(): Design {
  const d = designVazio(FOLHAS[0]);
  const W = d.folha.largura, H = d.folha.altura;
  d.elementos = [
    { id: novoId(), tipo: "forma", forma: "retangulo", x: 0, y: 0, w: W, h: 150, rot: 0, opacidade: 1, preenchimento: "#1e3a8a", borda: "", espessura: 0, cantos: 0 },
    { id: novoId(), tipo: "texto", x: 60, y: 35, w: W - 120, h: 80, rot: 0, opacidade: 1, texto: "OBRA: {obra}", fonte: "sans", tamanho: 52, cor: "#ffffff", negrito: true, italico: false, alinhamento: "centro", fundo: "" },
    { id: novoId(), tipo: "forma", forma: "atencao", x: 70, y: 260, w: 260, h: 230, rot: 0, opacidade: 1, preenchimento: "#facc15", borda: "#111827", espessura: 8, cantos: 0 },
    { id: novoId(), tipo: "texto", x: 380, y: 230, w: W - 440, h: 300, rot: 0, opacidade: 1, texto: "ATENÇÃO\nÁrea em obra: uso obrigatório de EPI", fonte: "sans", tamanho: 56, cor: "#111827", negrito: true, italico: false, alinhamento: "esquerda", fundo: "" },
    { id: novoId(), tipo: "forma", forma: "retangulo", x: 0, y: H - 70, w: W, h: 70, rot: 0, opacidade: 1, preenchimento: "#facc15", borda: "", espessura: 0, cantos: 0 },
    { id: novoId(), tipo: "texto", x: 40, y: H - 62, w: W - 80, h: 54, rot: 0, opacidade: 1, texto: "Segurança em primeiro lugar · {data}", fonte: "sans", tamanho: 28, cor: "#111827", negrito: true, italico: false, alinhamento: "centro", fundo: "" },
  ];
  return d;
}

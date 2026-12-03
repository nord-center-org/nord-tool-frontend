/** Mapas mentais (FUNC-11): o modelo do mapa, as operações de edição e os layouts. Puro (sem React), testável em node. */

export type Layout = "mapa" | "arvore" | "organograma" | "linha";
export type StatusNo = "a-fazer" | "fazendo" | "feito" | "bloqueado";

export interface No {
  id: string;
  texto: string;
  filhos: No[];
  recolhido?: boolean;
  cor?: string;
  icone?: string;
  nota?: string;
  link?: string;
  /** Fluxo de atividades: quem faz, até quando e em que pé está. */
  responsavel?: string;
  prazo?: string;
  status?: StatusNo;
}

export interface Mapa { layout: Layout; raiz: No }

export const LAYOUTS: { valor: Layout; rotulo: string }[] = [
  { valor: "mapa", rotulo: "Mapa (dois lados)" },
  { valor: "arvore", rotulo: "Árvore" },
  { valor: "organograma", rotulo: "Organograma" },
  { valor: "linha", rotulo: "Linha do tempo" },
];

export const STATUS: { valor: StatusNo; rotulo: string; cor: string }[] = [
  { valor: "a-fazer", rotulo: "A fazer", cor: "#64748b" },
  { valor: "fazendo", rotulo: "Fazendo", cor: "#2563eb" },
  { valor: "feito", rotulo: "Feito", cor: "#16a34a" },
  { valor: "bloqueado", rotulo: "Bloqueado", cor: "#dc2626" },
];

export const CORES_NO = ["#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#0d9488", "#475569"];
export const ICONES_NO = ["⭐", "✅", "❗", "❓", "💡", "📌", "📅", "⚠️", "🔥", "🎯", "📎", "👤"];

/** Cor dos ramos que saem da raiz, na ordem; os netos herdam a do ramo. */
const CORES_RAMO = ["#2563eb", "#16a34a", "#ea580c", "#7c3aed", "#db2777", "#0d9488", "#ca8a04", "#dc2626"];

let contador = 0;
export const novoId = () => `n${Date.now().toString(36)}${(contador++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function mapaNovo(titulo: string, layout: Layout = "mapa"): Mapa {
  return { layout, raiz: { id: "raiz", texto: titulo, filhos: [] } };
}

/** Lê o JSON salvo; aceita "radial" (nome antigo do layout de dois lados) e corrige nós sem filhos ou id. */
export function lerMapa(json: string | null | undefined, titulo = "Mapa"): Mapa {
  try {
    const m = JSON.parse(json ?? "") as Partial<Mapa> & { layout?: string };
    if (!m || typeof m !== "object" || !m.raiz) return mapaNovo(titulo);
    const layout: Layout = LAYOUTS.some(l => l.valor === m.layout) ? (m.layout as Layout) : "mapa";
    const corrigir = (n: Partial<No>, raiz = false): No => ({
      ...n,
      id: raiz ? "raiz" : typeof n.id === "string" && n.id ? n.id : novoId(),
      texto: typeof n.texto === "string" ? n.texto : "",
      filhos: Array.isArray(n.filhos) ? n.filhos.map(f => corrigir(f)) : [],
    });
    return { layout, raiz: corrigir(m.raiz, true) };
  } catch {
    return mapaNovo(titulo);
  }
}

// ---------- busca ----------

export function acharNo(raiz: No, id: string): No | null {
  if (raiz.id === id) return raiz;
  for (const f of raiz.filhos) {
    const a = acharNo(f, id);
    if (a) return a;
  }
  return null;
}

export function paiDe(raiz: No, id: string): No | null {
  for (const f of raiz.filhos) {
    if (f.id === id) return raiz;
    const p = paiDe(f, id);
    if (p) return p;
  }
  return null;
}

export function contarNos(raiz: No): number {
  return 1 + raiz.filhos.reduce((s, f) => s + contarNos(f), 0);
}

const dentroDe = (no: No, id: string): boolean => no.id === id || no.filhos.some(f => dentroDe(f, id));

// ---------- edição (sempre devolve um mapa novo) ----------

function trocar(raiz: No, id: string, f: (n: No) => No): No {
  if (raiz.id === id) return f(raiz);
  let mudou = false;
  const filhos = raiz.filhos.map(c => {
    const novo = trocar(c, id, f);
    if (novo !== c) mudou = true;
    return novo;
  });
  return mudou ? { ...raiz, filhos } : raiz;
}

export function editarNo(m: Mapa, id: string, campos: Partial<Omit<No, "id" | "filhos">>): Mapa {
  return { ...m, raiz: trocar(m.raiz, id, n => ({ ...n, ...campos })) };
}

export function adicionarFilho(m: Mapa, idPai: string, texto = "Novo tópico"): { mapa: Mapa; id: string } {
  const id = novoId();
  return { id, mapa: { ...m, raiz: trocar(m.raiz, idPai, n => ({ ...n, recolhido: false, filhos: [...n.filhos, { id, texto, filhos: [] }] })) } };
}

/** Irmão logo depois do nó; na raiz vira filho. */
export function adicionarIrmao(m: Mapa, id: string, texto = "Novo tópico"): { mapa: Mapa; id: string } {
  const pai = paiDe(m.raiz, id);
  if (!pai) return adicionarFilho(m, id, texto);
  const novo = novoId();
  const i = pai.filhos.findIndex(f => f.id === id);
  return {
    id: novo,
    mapa: { ...m, raiz: trocar(m.raiz, pai.id, n => ({ ...n, filhos: [...n.filhos.slice(0, i + 1), { id: novo, texto, filhos: [] }, ...n.filhos.slice(i + 1)] })) },
  };
}

/** Tira o nó (e os filhos dele). A raiz não sai. Devolve quem fica selecionado: o irmão de cima, o de baixo ou o pai. */
export function removerNo(m: Mapa, id: string): { mapa: Mapa; selecionar: string } {
  const pai = paiDe(m.raiz, id);
  if (!pai) return { mapa: m, selecionar: id };
  const i = pai.filhos.findIndex(f => f.id === id);
  const selecionar = pai.filhos[i - 1]?.id ?? pai.filhos[i + 1]?.id ?? pai.id;
  return { selecionar, mapa: { ...m, raiz: trocar(m.raiz, pai.id, n => ({ ...n, filhos: n.filhos.filter(f => f.id !== id) })) } };
}

/** Move o nó para dentro de outro (no fim ou na posição dada). Não move a raiz nem para dentro dele mesmo. */
export function moverNo(m: Mapa, id: string, idNovoPai: string, posicao?: number): Mapa {
  if (id === "raiz" || id === idNovoPai) return m;
  const no = acharNo(m.raiz, id);
  if (!no || dentroDe(no, idNovoPai) || !acharNo(m.raiz, idNovoPai)) return m;
  const paiAtual = paiDe(m.raiz, id)!;
  let raiz = trocar(m.raiz, paiAtual.id, n => ({ ...n, filhos: n.filhos.filter(f => f.id !== id) }));
  raiz = trocar(raiz, idNovoPai, n => {
    const filhos = [...n.filhos];
    const p = posicao == null ? filhos.length : Math.max(0, Math.min(posicao, filhos.length));
    filhos.splice(p, 0, no);
    return { ...n, recolhido: false, filhos };
  });
  return { ...m, raiz };
}

/** Sobe (-1) ou desce (+1) o nó entre os irmãos. */
export function reordenar(m: Mapa, id: string, passo: -1 | 1): Mapa {
  const pai = paiDe(m.raiz, id);
  if (!pai) return m;
  const i = pai.filhos.findIndex(f => f.id === id);
  const j = i + passo;
  if (j < 0 || j >= pai.filhos.length) return m;
  return { ...m, raiz: trocar(m.raiz, pai.id, n => {
    const filhos = [...n.filhos];
    [filhos[i], filhos[j]] = [filhos[j], filhos[i]];
    return { ...n, filhos };
  }) };
}

export function alternarRecolhido(m: Mapa, id: string): Mapa {
  const no = acharNo(m.raiz, id);
  if (!no || no.filhos.length === 0) return m;
  return editarNo(m, id, { recolhido: !no.recolhido });
}

/** Recolhe (ou expande) tudo abaixo do primeiro nível. */
export function recolherTudo(m: Mapa, recolher: boolean): Mapa {
  const passar = (n: No, nivel: number): No => ({
    ...n,
    recolhido: nivel >= 1 && n.filhos.length > 0 ? recolher : false,
    filhos: n.filhos.map(f => passar(f, nivel + 1)),
  });
  return { ...m, raiz: passar(m.raiz, 0) };
}

// ---------- tópicos (texto com recuo) ----------

/** Texto com recuo (2 espaços ou tab por nível, "-" opcional) vira ramos debaixo do nó. */
export function deTopicos(texto: string): No[] {
  const raiz: No = { id: "x", texto: "", filhos: [] };
  const pilha: { nivel: number; no: No }[] = [{ nivel: -1, no: raiz }];
  for (const linha of texto.split(/\r?\n/)) {
    if (!linha.trim()) continue;
    const recuo = (linha.match(/^[\t ]*/)?.[0] ?? "").replace(/\t/g, "  ").length;
    const nivel = Math.floor(recuo / 2);
    const conteudo = linha.trim().replace(/^[-*•]\s+/, "");
    const no: No = { id: novoId(), texto: conteudo, filhos: [] };
    while (pilha.length > 1 && pilha[pilha.length - 1].nivel >= nivel) pilha.pop();
    pilha[pilha.length - 1].no.filhos.push(no);
    pilha.push({ nivel, no });
  }
  return raiz.filhos;
}

export function paraTopicos(raiz: No): string {
  const linhas: string[] = [];
  const andar = (n: No, nivel: number) => { linhas.push(`${"  ".repeat(nivel)}${n.texto}`); n.filhos.forEach(f => andar(f, nivel + 1)); };
  andar(raiz, 0);
  return linhas.join("\n");
}

// ---------- fluxo ----------

export function contarStatus(raiz: No): Record<StatusNo, number> {
  const r: Record<StatusNo, number> = { "a-fazer": 0, fazendo: 0, feito: 0, bloqueado: 0 };
  const andar = (n: No) => { if (n.status) r[n.status]++; n.filhos.forEach(andar); };
  andar(raiz);
  return r;
}

/** Atrasado: tem prazo antes de hoje e não está feito. Datas AAAA-MM-DD. */
export const atrasado = (n: No, hoje: string) => !!n.prazo && n.prazo < hoje && n.status !== "feito";

// ---------- layout ----------

export interface Caixa { id: string; x: number; y: number; w: number; h: number; linhas: string[]; nivel: number; cor: string; lado: 1 | -1 }
export interface Ligacao { de: string; para: string; cor: string }
export interface Desenho { caixas: Caixa[]; ligacoes: Ligacao[]; largura: number; altura: number; minX: number; minY: number }

const LARGURA_MAX = 220;
const CHAR = 7.2;
const ALTURA_LINHA = 18;
const FOLGA_X = 56;
const FOLGA_Y = 14;

/** Quebra o texto em linhas que cabem na largura máxima da caixa (aproximada pelo número de letras). */
export function quebrarTexto(texto: string, max = LARGURA_MAX - 24): string[] {
  const porLinha = Math.max(6, Math.floor(max / CHAR));
  const linhas: string[] = [];
  for (const parte of (texto || " ").split("\n")) {
    let atual = "";
    for (const palavra of parte.split(/\s+/)) {
      const candidato = atual ? `${atual} ${palavra}` : palavra;
      if (candidato.length <= porLinha) { atual = candidato; continue; }
      if (atual) linhas.push(atual);
      let resto = palavra;
      while (resto.length > porLinha) { linhas.push(resto.slice(0, porLinha)); resto = resto.slice(porLinha); }
      atual = resto;
    }
    linhas.push(atual);
  }
  return linhas.slice(0, 8);
}

function medir(n: No, nivel: number): { w: number; h: number; linhas: string[] } {
  const linhas = quebrarTexto(n.texto);
  const extra = (n.icone ? 18 : 0) + (n.nota || n.link ? 16 : 0);
  const w = Math.min(LARGURA_MAX, Math.max(nivel === 0 ? 120 : 64, Math.max(...linhas.map(l => l.length)) * CHAR + 28 + extra));
  // A linha do fluxo (status · responsável · prazo) também precisa caber na caixa.
  const meta = [n.status ? 9 : 0, n.prazo ? 11 : 0, n.responsavel?.length ?? 0, n.prazo ? 10 : 0].filter(Boolean);
  const wMeta = meta.length ? meta.reduce((a, b) => a + b, 0) * 6 + (meta.length - 1) * 9 + 24 : 0;
  const h = linhas.length * ALTURA_LINHA + (nivel === 0 ? 22 : 14) + (n.responsavel || n.prazo || n.status ? 16 : 0);
  return { w: Math.round(Math.max(w, Math.min(LARGURA_MAX + 60, wMeta))), h: Math.round(h), linhas };
}

interface Medido { no: No; w: number; h: number; linhas: string[]; nivel: number; cor: string; filhos: Medido[] }

function medirArvore(n: No, nivel: number, cor: string): Medido {
  const m = medir(n, nivel);
  const filhos = n.recolhido ? [] : n.filhos.map((f, i) => medirArvore(f, nivel + 1, f.cor ?? (nivel === 0 ? CORES_RAMO[i % CORES_RAMO.length] : cor)));
  return { no: n, ...m, nivel, cor: n.cor ?? cor, filhos };
}

/** Altura (eixo cruzado) que o ramo ocupa, com folga entre irmãos. */
function extensao(m: Medido, eixo: "h" | "w"): number {
  const proprio = m[eixo] + (eixo === "h" ? FOLGA_Y : 24);
  if (m.filhos.length === 0) return proprio;
  return Math.max(proprio, m.filhos.reduce((s, f) => s + extensao(f, eixo), 0));
}

/**
 * Árvore deitada (para a direita, ou para a esquerda com lado -1): cada nível numa coluna, e cada ramo
 * centralizado na altura dos filhos. x é a borda de dentro da caixa (a perto do pai).
 */
function deitada(m: Medido, x: number, topo: number, lado: 1 | -1, saida: Caixa[], ligacoes: Ligacao[]) {
  const ext = extensao(m, "h");
  const y = topo + ext / 2 - m.h / 2;
  saida.push({ id: m.no.id, x: lado === 1 ? x : x - m.w, y, w: m.w, h: m.h, linhas: m.linhas, nivel: m.nivel, cor: m.cor, lado });
  const somaFilhos = m.filhos.reduce((s, f) => s + extensao(f, "h"), 0);
  let t = topo + (ext - somaFilhos) / 2;
  for (const f of m.filhos) {
    ligacoes.push({ de: m.no.id, para: f.no.id, cor: f.cor });
    deitada(f, x + lado * (m.w + FOLGA_X), t, lado, saida, ligacoes);
    t += extensao(f, "h");
  }
}

/** Organograma: cada nível numa linha, de cima para baixo. */
function empe(m: Medido, esquerda: number, y: number, saida: Caixa[], ligacoes: Ligacao[]) {
  const ext = extensao(m, "w");
  const x = esquerda + ext / 2 - m.w / 2;
  saida.push({ id: m.no.id, x, y, w: m.w, h: m.h, linhas: m.linhas, nivel: m.nivel, cor: m.cor, lado: 1 });
  const somaFilhos = m.filhos.reduce((s, f) => s + extensao(f, "w"), 0);
  let e = esquerda + (ext - somaFilhos) / 2;
  const alturaNivel = m.h + 48;
  for (const f of m.filhos) {
    ligacoes.push({ de: m.no.id, para: f.no.id, cor: f.cor });
    empe(f, e, y + alturaNivel, saida, ligacoes);
    e += extensao(f, "w");
  }
}

/** Posições de todas as caixas visíveis (os filhos de um nó recolhido não aparecem) e as ligações. */
export function desenhar(mapa: Mapa): Desenho {
  const raiz = medirArvore(mapa.raiz, 0, "#0f172a");
  const caixas: Caixa[] = [];
  const ligacoes: Ligacao[] = [];
  if (mapa.layout === "arvore") {
    deitada(raiz, 0, 0, 1, caixas, ligacoes);
  } else if (mapa.layout === "organograma") {
    empe(raiz, 0, 0, caixas, ligacoes);
  } else if (mapa.layout === "linha") {
    // Os ramos da raiz em fila numa linha horizontal, alternando em cima e embaixo; os netos descem (ou sobem) em lista.
    caixas.push({ id: raiz.no.id, x: 0, y: -raiz.h / 2, w: raiz.w, h: raiz.h, linhas: raiz.linhas, nivel: 0, cor: raiz.cor, lado: 1 });
    let x = raiz.w + FOLGA_X;
    raiz.filhos.forEach((f, i) => {
      const cima = i % 2 === 0;
      ligacoes.push({ de: raiz.no.id, para: f.no.id, cor: f.cor });
      const y0 = cima ? -f.h - 40 : 40;
      caixas.push({ id: f.no.id, x, y: y0, w: f.w, h: f.h, linhas: f.linhas, nivel: 1, cor: f.cor, lado: 1 });
      // descendentes em lista, recuados
      let y = cima ? y0 : y0 + f.h + FOLGA_Y;
      let largura = f.w;
      const descer = (m: Medido, prof: number) => {
        for (const n of m.filhos) {
          if (cima) y -= n.h + FOLGA_Y;
          caixas.push({ id: n.no.id, x: x + prof * 18, y, w: n.w, h: n.h, linhas: n.linhas, nivel: n.nivel, cor: n.cor, lado: 1 });
          ligacoes.push({ de: m.no.id, para: n.no.id, cor: n.cor });
          largura = Math.max(largura, n.w + prof * 18);
          if (!cima) y += n.h + FOLGA_Y;
          descer(n, prof + 1);
        }
      };
      descer(f, 1);
      x += largura + 32;
    });
  } else {
    // Mapa: os ramos da raiz divididos em dois lados, equilibrando a altura (o primeiro vai para a direita).
    const direita: Medido[] = [];
    const esquerda: Medido[] = [];
    let altD = 0;
    let altE = 0;
    for (const f of raiz.filhos) {
      const e = extensao(f, "h");
      if (altD <= altE) { direita.push(f); altD += e; } else { esquerda.push(f); altE += e; }
    }
    caixas.push({ id: raiz.no.id, x: -raiz.w / 2, y: -raiz.h / 2, w: raiz.w, h: raiz.h, linhas: raiz.linhas, nivel: 0, cor: raiz.cor, lado: 1 });
    const lado = (lista: Medido[], s: 1 | -1, total: number) => {
      let t = -total / 2;
      for (const f of lista) {
        ligacoes.push({ de: raiz.no.id, para: f.no.id, cor: f.cor });
        deitada(f, s * (raiz.w / 2 + FOLGA_X), t, s, caixas, ligacoes);
        t += extensao(f, "h");
      }
    };
    lado(direita, 1, altD);
    lado(esquerda, -1, altE);
  }
  const minX = Math.min(...caixas.map(c => c.x));
  const minY = Math.min(...caixas.map(c => c.y));
  const maxX = Math.max(...caixas.map(c => c.x + c.w));
  const maxY = Math.max(...caixas.map(c => c.y + c.h));
  return { caixas, ligacoes, minX, minY, largura: maxX - minX, altura: maxY - minY };
}

/** Caminho da ligação (curva suave) entre a caixa do pai e a do filho, conforme o layout. */
export function caminhoLigacao(pai: Caixa, filho: Caixa, layout: Layout): string {
  if (layout === "organograma") {
    const x1 = pai.x + pai.w / 2, y1 = pai.y + pai.h, x2 = filho.x + filho.w / 2, y2 = filho.y;
    const my = (y1 + y2) / 2;
    return `M${x1},${y1} C${x1},${my} ${x2},${my} ${x2},${y2}`;
  }
  if (layout === "linha" && filho.nivel >= 2) {
    const x1 = pai.x + 10, y1 = filho.y > pai.y ? pai.y + pai.h : pai.y, x2 = filho.x, y2 = filho.y + filho.h / 2;
    return `M${x1},${y1} L${x1},${y2} L${x2},${y2}`;
  }
  if (layout === "linha" && filho.nivel === 1) {
    const x1 = pai.x + pai.w, y1 = pai.y + pai.h / 2, x2 = filho.x + 14, y2 = filho.y > 0 ? filho.y : filho.y + filho.h;
    return `M${x1},${y1} L${x2},${y1} L${x2},${y2}`;
  }
  const s = filho.lado;
  const x1 = s === 1 ? pai.x + pai.w : pai.x;
  const y1 = pai.y + pai.h / 2;
  const x2 = s === 1 ? filho.x : filho.x + filho.w;
  const y2 = filho.y + filho.h / 2;
  const mx = (x1 + x2) / 2;
  return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
}

/** Navegação pelas setas: o vizinho visual mais perto na direção, entre as caixas desenhadas. */
export function vizinho(d: Desenho, id: string, direcao: "esquerda" | "direita" | "cima" | "baixo"): string | null {
  const a = d.caixas.find(c => c.id === id);
  if (!a) return null;
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2;
  let melhor: { id: string; custo: number } | null = null;
  for (const c of d.caixas) {
    if (c.id === id) continue;
    const dx = c.x + c.w / 2 - ax, dy = c.y + c.h / 2 - ay;
    const principal = direcao === "direita" ? dx : direcao === "esquerda" ? -dx : direcao === "baixo" ? dy : -dy;
    const cruzado = direcao === "direita" || direcao === "esquerda" ? Math.abs(dy) : Math.abs(dx);
    if (principal <= 4) continue;
    const custo = principal + cruzado * 2;
    if (!melhor || custo < melhor.custo) melhor = { id: c.id, custo };
  }
  return melhor?.id ?? null;
}

/**
 * Leitor de DXF (SPEC-40 E077): o DXF em texto tem pares "código de grupo / valor". Aqui saem as camadas (tabela
 * LAYER), a unidade ($INSUNITS) e as entidades que a tela desenha: linha, polilinha, círculo, arco e texto. Blocos
 * (INSERT), cotas e DWG ficam de fora nesta parte. Só lê. A tela fica em pages/FerramentaVisualizadorDxf.tsx.
 */
export interface Ponto { x: number; y: number }
export type Entidade =
  | { tipo: "linha"; camada: string; pontos: Ponto[]; fechada: boolean }
  | { tipo: "circulo"; camada: string; centro: Ponto; raio: number }
  | { tipo: "arco"; camada: string; centro: Ponto; raio: number; inicio: number; fim: number }
  | { tipo: "texto"; camada: string; ponto: Ponto; altura: number; texto: string };
export interface Camada { nome: string; cor: number }
export interface Desenho { camadas: Camada[]; entidades: Entidade[]; unidade: string; ignoradas: number }

/** $INSUNITS → nome curto da unidade. */
const UNIDADES: Record<number, string> = { 1: "pol", 2: "pés", 4: "mm", 5: "cm", 6: "m", 7: "km" };
/** Cores básicas do índice ACI (1 a 7); as outras viram cinza. */
const ACI: Record<number, string> = { 1: "#ef4444", 2: "#eab308", 3: "#22c55e", 4: "#06b6d4", 5: "#3b82f6", 6: "#d946ef", 7: "#1e293b" };
export const corAci = (n: number) => ACI[Math.abs(n)] ?? "#64748b";

type Par = [number, string];

function pares(texto: string): Par[] {
  const l = texto.split(/\r?\n/);
  const v: Par[] = [];
  for (let i = 0; i + 1 < l.length; i += 2) {
    const c = Number(l[i].trim());
    if (!Number.isInteger(c)) throw new Error("O arquivo não parece um DXF em texto. DXF binário e DWG ainda não abrem aqui.");
    v.push([c, l[i + 1].trim()]);
  }
  return v;
}

/** Texto do DXF sem os códigos de formatação do MTEXT (\P é quebra de linha). */
export function limparTexto(t: string): string {
  return t.replace(/\\P/g, "\n").replace(/\\[A-Za-z][^;\\]*;/g, "").replace(/[{}]/g, "").replace(/%%[cC]/g, "⌀").replace(/%%[dD]/g, "°").replace(/%%[pP]/g, "±");
}

/** Agrupa os pares de uma seção em itens que começam no código 0. */
function itens(p: Par[], de: number, ate: number): Par[][] {
  const v: Par[][] = [];
  for (let i = de; i < ate; i++) {
    if (p[i][0] === 0) v.push([]);
    v[v.length - 1]?.push(p[i]);
  }
  return v;
}

const num = (it: Par[], c: number, padrao = 0) => { const a = it.find(x => x[0] === c); const n = a ? Number(a[1]) : NaN; return Number.isFinite(n) ? n : padrao; };
const txt = (it: Par[], c: number) => it.find(x => x[0] === c)?.[1] ?? "";

export function lerDxf(texto: string): Desenho {
  const p = pares(texto);
  const secoes = new Map<string, [number, number]>();
  for (let i = 0; i < p.length; i++) {
    if (p[i][0] === 0 && p[i][1] === "SECTION" && p[i + 1]?.[0] === 2) {
      const fim = p.findIndex((x, j) => j > i && x[0] === 0 && x[1] === "ENDSEC");
      secoes.set(p[i + 1][1], [i + 2, fim < 0 ? p.length : fim]);
    }
  }
  if (!secoes.has("ENTITIES")) throw new Error("O DXF não tem a parte de desenho (ENTITIES).");

  let unidade = "";
  const cab = secoes.get("HEADER");
  if (cab) for (let i = cab[0]; i < cab[1]; i++) if (p[i][0] === 9 && p[i][1] === "$INSUNITS") unidade = UNIDADES[Number(p[i + 1]?.[1])] ?? "";

  const camadas: Camada[] = [];
  const tab = secoes.get("TABLES");
  if (tab) for (const it of itens(p, tab[0], tab[1])) if (it[0][1] === "LAYER" && txt(it, 2)) camadas.push({ nome: txt(it, 2), cor: num(it, 62, 7) });

  const entidades: Entidade[] = [];
  let ignoradas = 0;
  const lista = itens(p, ...secoes.get("ENTITIES")!);
  for (let k = 0; k < lista.length; k++) {
    const it = lista[k];
    const camada = txt(it, 8) || "0";
    const tipo = it[0][1];
    if (tipo === "LINE") entidades.push({ tipo: "linha", camada, fechada: false, pontos: [{ x: num(it, 10), y: num(it, 20) }, { x: num(it, 11), y: num(it, 21) }] });
    else if (tipo === "LWPOLYLINE") {
      const xs = it.filter(x => x[0] === 10).map(x => Number(x[1])), ys = it.filter(x => x[0] === 20).map(x => Number(x[1]));
      entidades.push({ tipo: "linha", camada, fechada: (num(it, 70) & 1) === 1, pontos: xs.map((x, i) => ({ x, y: ys[i] ?? 0 })) });
    } else if (tipo === "POLYLINE") {
      const pontos: Ponto[] = [];
      while (lista[k + 1]?.[0][1] === "VERTEX") { k++; pontos.push({ x: num(lista[k], 10), y: num(lista[k], 20) }); }
      if (lista[k + 1]?.[0][1] === "SEQEND") k++;
      entidades.push({ tipo: "linha", camada, fechada: (num(it, 70) & 1) === 1, pontos });
    } else if (tipo === "CIRCLE") entidades.push({ tipo: "circulo", camada, centro: { x: num(it, 10), y: num(it, 20) }, raio: num(it, 40) });
    else if (tipo === "ARC") entidades.push({ tipo: "arco", camada, centro: { x: num(it, 10), y: num(it, 20) }, raio: num(it, 40), inicio: num(it, 50), fim: num(it, 51) });
    else if (tipo === "TEXT" || tipo === "MTEXT") {
      const partes = it.filter(x => x[0] === 3).map(x => x[1]).join("") + txt(it, 1);
      entidades.push({ tipo: "texto", camada, ponto: { x: num(it, 10), y: num(it, 20) }, altura: num(it, 40, 1), texto: limparTexto(partes) });
    } else ignoradas++;
  }
  for (const e of entidades) if (!camadas.some(c => c.nome === e.camada)) camadas.push({ nome: e.camada, cor: 7 });
  return { camadas, entidades: entidades.filter(e => e.tipo !== "linha" || e.pontos.length > 1), unidade, ignoradas };
}

/** Pontos do arco no sentido anti-horário do DXF, para desenhar e para os limites. */
export function pontosDoArco(c: Ponto, r: number, inicio: number, fim: number, passos = 24): Ponto[] {
  const a = (inicio * Math.PI) / 180;
  let b = (fim * Math.PI) / 180;
  if (b <= a) b += 2 * Math.PI;
  return Array.from({ length: passos + 1 }, (_, i) => { const t = a + ((b - a) * i) / passos; return { x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) }; });
}

/** Pontas em que a medição pode encostar: vértices, centros e as pontas dos arcos. */
export function pontas(e: Entidade): Ponto[] {
  if (e.tipo === "linha") return e.pontos;
  if (e.tipo === "circulo") return [e.centro];
  if (e.tipo === "arco") { const a = pontosDoArco(e.centro, e.raio, e.inicio, e.fim, 1); return [e.centro, a[0], a[1]]; }
  return [e.ponto];
}

export function limites(ents: Entidade[]): { min: Ponto; max: Ponto } | null {
  const pts = ents.flatMap(e => e.tipo === "circulo" ? [{ x: e.centro.x - e.raio, y: e.centro.y - e.raio }, { x: e.centro.x + e.raio, y: e.centro.y + e.raio }]
    : e.tipo === "arco" ? pontosDoArco(e.centro, e.raio, e.inicio, e.fim, 8) : pontas(e));
  if (!pts.length) return null;
  return { min: { x: Math.min(...pts.map(p => p.x)), y: Math.min(...pts.map(p => p.y)) }, max: { x: Math.max(...pts.map(p => p.x)), y: Math.max(...pts.map(p => p.y)) } };
}

export function distancia(pts: Ponto[]): number {
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return d;
}

/** Área do polígono fechado pelos pontos (fórmula do laço), sempre positiva. */
export function area(pts: Ponto[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a.x * b.y - b.x * a.y; }
  return pts.length < 3 ? 0 : Math.abs(s) / 2;
}

/** A ponta mais perto de `p`, se estiver a até `raio`; senão o próprio `p`. */
export function encostar(p: Ponto, candidatos: Ponto[], raio: number): Ponto {
  let melhor = p, menor = raio;
  for (const c of candidatos) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d <= menor) { menor = d; melhor = c; } }
  return melhor;
}

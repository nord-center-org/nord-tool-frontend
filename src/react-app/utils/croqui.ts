/**
 * Croqui 2D sobre a planta (SPEC-40 E082): traços de linha e retângulo com a medida de cada um, e o DXF novo que
 * leva só o croqui (camada NORDTOOL_CROQUI), para abrir no CAD por cima da planta. A planta original não é tocada.
 * A tela fica no Visualizador DXF (E077).
 */
import type { Ponto } from "./dxf.ts";

export type Traco = { tipo: "linha" | "retangulo"; a: Ponto; b: Ponto };
export const CAMADA_CROQUI = "NORDTOOL_CROQUI";

/** $INSUNITS de volta, pelo nome curto que o leitor da E077 dá. */
const INSUNITS: Record<string, number> = { pol: 1, "pés": 2, mm: 4, cm: 5, m: 6, km: 7 };

export const comprimento = (t: Traco) => Math.hypot(t.b.x - t.a.x, t.b.y - t.a.y);
export const lados = (t: Traco) => [Math.abs(t.b.x - t.a.x), Math.abs(t.b.y - t.a.y)] as const;
export const areaDoTraco = (t: Traco) => (t.tipo === "retangulo" ? lados(t)[0] * lados(t)[1] : 0);

/** Os cantos do retângulo (alinhado aos eixos do desenho) ou as duas pontas da linha. */
export function pontosDoTraco(t: Traco): Ponto[] {
  return t.tipo === "linha" ? [t.a, t.b] : [t.a, { x: t.b.x, y: t.a.y }, t.b, { x: t.a.x, y: t.b.y }];
}

const fmt = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 3 });

/** A medida escrita no croqui: comprimento da linha, ou os lados e a área do retângulo. */
export function rotulo(t: Traco, unidade: string): string {
  const u = unidade ? ` ${unidade}` : "";
  if (t.tipo === "linha") return `${fmt(comprimento(t))}${u}`;
  const [l, a] = lados(t);
  return `${fmt(l)} × ${fmt(a)}${u} = ${fmt(l * a)}${u}²`;
}

export function totais(tracos: Traco[]) {
  return {
    comprimento: tracos.filter(t => t.tipo === "linha").reduce((s, t) => s + comprimento(t), 0),
    area: tracos.reduce((s, t) => s + areaDoTraco(t), 0),
  };
}

const num = (n: number) => (Number.isFinite(n) ? Number(n.toFixed(6)).toString() : "0");
/** Tira do texto o que quebraria o DXF (quebra de linha) e o que o CAD leria como formatação. */
const textoSeguro = (s: string) => s.replace(/[\r\n]+/g, " ").replace(/\\/g, "/").replace(/[{}]/g, "");

/** DXF R12 mínimo (HEADER, a camada do croqui e as entidades), que o AutoCAD e o ZWCad abrem. */
export function croquiEmDxf(tracos: Traco[], unidade: string, alturaTexto: number): string {
  const l: (string | number)[] = [0, "SECTION", 2, "HEADER", 9, "$ACADVER", 1, "AC1009"];
  if (INSUNITS[unidade]) l.push(9, "$INSUNITS", 70, INSUNITS[unidade]);
  l.push(0, "ENDSEC", 0, "SECTION", 2, "TABLES", 0, "TABLE", 2, "LAYER", 70, 1, 0, "LAYER", 2, CAMADA_CROQUI, 70, 0, 62, 30, 6, "CONTINUOUS", 0, "ENDTAB", 0, "ENDSEC");
  l.push(0, "SECTION", 2, "ENTITIES");
  for (const t of tracos) {
    const p = pontosDoTraco(t);
    const segmentos = t.tipo === "linha" ? [[p[0], p[1]]] : p.map((q, i) => [q, p[(i + 1) % p.length]]);
    for (const [a, b] of segmentos) l.push(0, "LINE", 8, CAMADA_CROQUI, 10, num(a.x), 20, num(a.y), 30, 0, 11, num(b.x), 21, num(b.y), 31, 0);
    const meio = { x: (t.a.x + t.b.x) / 2, y: (t.a.y + t.b.y) / 2 };
    l.push(0, "TEXT", 8, CAMADA_CROQUI, 10, num(meio.x), 20, num(meio.y), 30, 0, 40, num(alturaTexto), 1, textoSeguro(rotulo(t, unidade)));
  }
  l.push(0, "ENDSEC", 0, "EOF");
  return l.join("\n") + "\n";
}

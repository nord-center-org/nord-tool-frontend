/**
 * Comparar revisões de planta (SPEC-40 E081): cada item vira uma assinatura da forma e da posição, arredondada a
 * 1 milésimo da unidade, e as duas revisões são contadas como conjuntos com repetição. A camada não entra na
 * assinatura: trocar um item de camada sem mexer nele não é mudança. A tela fica no Visualizador DXF (E077).
 */
import type { Entidade, Ponto } from "./dxf.ts";

export const TOLERANCIA = 1e-3;

const r = (n: number) => { const v = Math.round(n / TOLERANCIA) * TOLERANCIA; return (Object.is(v, -0) ? 0 : v).toFixed(3); };
const p = (q: Ponto) => `${r(q.x)},${r(q.y)}`;
/** Ângulo normalizado em [0, 360). */
const ang = (a: number) => r(((a % 360) + 360) % 360);

/** Polilinha fechada: começa no menor vértice; aberta: escolhe o sentido que dá o texto menor. */
function caminho(pontos: Ponto[], fechada: boolean): string {
  const v = pontos.map(p);
  if (fechada && v.length > 1 && v[0] === v[v.length - 1]) v.pop();
  if (!fechada) { const a = v.join(";"), b = [...v].reverse().join(";"); return a < b ? a : b; }
  let melhor = "";
  for (const seq of [v, [...v].reverse()]) for (let i = 0; i < seq.length; i++) {
    const t = [...seq.slice(i), ...seq.slice(0, i)].join(";");
    if (!melhor || t < melhor) melhor = t;
  }
  return melhor;
}

export function assinatura(e: Entidade): string {
  if (e.tipo === "linha") return `${e.fechada ? "poligono" : "linha"}:${caminho(e.pontos, e.fechada)}`;
  if (e.tipo === "circulo") return `circulo:${p(e.centro)}:${r(e.raio)}`;
  if (e.tipo === "arco") return `arco:${p(e.centro)}:${r(e.raio)}:${ang(e.inicio)}:${ang(e.fim)}`;
  return `texto:${p(e.ponto)}:${r(e.altura)}:${e.texto}`;
}

export interface Comparacao { iguais: Entidade[]; sairam: Entidade[]; entraram: Entidade[] }

/** O que ficou igual (da revisão nova), o que só existe na antiga e o que só existe na nova. */
export function comparar(antiga: Entidade[], nova: Entidade[]): Comparacao {
  const sobra = new Map<string, number>();
  for (const e of antiga) { const k = assinatura(e); sobra.set(k, (sobra.get(k) ?? 0) + 1); }
  const iguais: Entidade[] = [], entraram: Entidade[] = [];
  for (const e of nova) {
    const k = assinatura(e), n = sobra.get(k) ?? 0;
    if (n > 0) { sobra.set(k, n - 1); iguais.push(e); } else entraram.push(e);
  }
  const sairam: Entidade[] = [];
  for (const e of antiga) { const k = assinatura(e), n = sobra.get(k) ?? 0; if (n > 0) { sobra.set(k, n - 1); sairam.push(e); } }
  return { iguais, sairam, entraram };
}

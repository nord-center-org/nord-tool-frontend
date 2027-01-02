/** Zonas de janela, parte 1 (SPEC-40 E043): os desenhos de zonas, o que o Exe lista e o pedido para arrumar. */

export interface Zona { x: number; y: number; l: number; a: number }
export interface Desenho { id: string; nome: string; zonas: Zona[] }
export interface JanelaAberta { id: number; titulo: string; programa: string; processo: number; caminho?: string }
export interface AreaMonitor { indice: number; principal: boolean; x: number; y: number; largura: number; altura: number }

const t = 1 / 3;
export const DESENHOS: Desenho[] = [
  { id: "metades", nome: "Duas metades", zonas: [{ x: 0, y: 0, l: 0.5, a: 1 }, { x: 0.5, y: 0, l: 0.5, a: 1 }] },
  { id: "tercos", nome: "Três colunas", zonas: [{ x: 0, y: 0, l: t, a: 1 }, { x: t, y: 0, l: t, a: 1 }, { x: 2 * t, y: 0, l: t, a: 1 }] },
  { id: "principal", nome: "Principal e lateral", zonas: [{ x: 0, y: 0, l: 2 * t, a: 1 }, { x: 2 * t, y: 0, l: t, a: 1 }] },
  { id: "lateral-dupla", nome: "Principal e duas laterais", zonas: [{ x: 0, y: 0, l: 2 * t, a: 1 }, { x: 2 * t, y: 0, l: t, a: 0.5 }, { x: 2 * t, y: 0.5, l: t, a: 0.5 }] },
  { id: "quatro", nome: "Quatro quartos", zonas: [{ x: 0, y: 0, l: 0.5, a: 0.5 }, { x: 0.5, y: 0, l: 0.5, a: 0.5 }, { x: 0, y: 0.5, l: 0.5, a: 0.5 }, { x: 0.5, y: 0.5, l: 0.5, a: 0.5 }] },
];

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);
const txt = (v: unknown) => (typeof v === "string" ? v : "");

export function lerJanelas(v: unknown): JanelaAberta[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(j => {
    const x = (j && typeof j === "object" ? j : {}) as Record<string, unknown>;
    const id = num(x.id), processo = num(x.processo);
    return Number.isInteger(id) && id !== 0 && Number.isInteger(processo) && processo > 0 && txt(x.titulo)
      ? [{ id, titulo: txt(x.titulo), programa: txt(x.programa), processo, ...(txt(x.caminho) ? { caminho: txt(x.caminho) } : {}) }] : [];
  });
}

export function lerAreas(v: unknown): AreaMonitor[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(a => {
    const x = (a && typeof a === "object" ? a : {}) as Record<string, unknown>;
    const [indice, largura, altura] = [num(x.indice), num(x.largura), num(x.altura)];
    return Number.isInteger(indice) && largura > 0 && altura > 0
      ? [{ indice, principal: x.principal === true, x: num(x.x) || 0, y: num(x.y) || 0, largura, altura }] : [];
  });
}

export const nomeDoMonitor = (a: AreaMonitor) => `Monitor ${a.indice + 1}${a.principal ? " (principal)" : ""} · ${a.largura}×${a.altura}`;

/** O pedido para o Exe: só as zonas que ganharam uma janela, e cada janela uma vez. */
export function montarPedidos(desenho: Desenho, monitor: number, escolhas: (number | null)[], janelas: JanelaAberta[]) {
  const usadas = new Set<number>();
  return desenho.zonas.flatMap((zona, i) => {
    const j = janelas.find(x => x.id === escolhas[i]);
    if (!j || usadas.has(j.id)) return [];
    usadas.add(j.id);
    return [{ janela: j.id, processo: j.processo, monitor, zona }];
  });
}

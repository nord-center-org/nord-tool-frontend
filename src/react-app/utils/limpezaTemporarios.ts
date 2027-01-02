/** Limpeza de cache e temporários, parte 1 (SPEC-40 E029): confere o que o Exe lista e o que a pessoa marcou. */

export interface ItemLimpeza { caminho: string; nome: string; pasta: boolean; bytes: number; arquivos: number; horas: number; recente: boolean }
export interface GrupoLimpeza { id: string; nome: string; explicacao: string; pasta: string; itens: ItemLimpeza[]; bytes: number; cortado: boolean }
export interface ResultadoLimpeza { enviados: number; bytes: number; falhas: string[] }

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
const txt = (v: unknown) => (typeof v === "string" ? v : "");

export function lerGrupos(v: unknown): GrupoLimpeza[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(g => {
    const x = (g && typeof g === "object" ? g : {}) as Record<string, unknown>;
    if (!txt(x.id) || !Array.isArray(x.itens)) return [];
    const itens = (x.itens as Record<string, unknown>[]).flatMap(i => (txt(i?.caminho)
      ? [{ caminho: txt(i.caminho), nome: txt(i.nome) || txt(i.caminho), pasta: i.pasta === true, bytes: num(i.bytes), arquivos: num(i.arquivos), horas: num(i.horas), recente: i.recente !== false }]
      : []));
    return [{ id: txt(x.id), nome: txt(x.nome) || txt(x.id), explicacao: txt(x.explicacao), pasta: txt(x.pasta), itens, bytes: num(x.bytes), cortado: x.cortado === true }];
  });
}

export function lerResultadoLimpeza(v: unknown): ResultadoLimpeza {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { enviados: num(x.enviados), bytes: num(x.bytes), falhas: Array.isArray(x.falhas) ? x.falhas.filter((f): f is string => typeof f === "string") : [] };
}

/** O que pode ser marcado: itens recentes (mexidos nas últimas 24 horas) ficam de fora. */
export const podeLimpar = (i: ItemLimpeza) => !i.recente;

/** Marca de uma vez tudo o que pode sair de um grupo. */
export const marcaveisDoGrupo = (g: GrupoLimpeza) => g.itens.filter(podeLimpar).map(i => i.caminho);

/** Soma do que está marcado, só entre os itens que podem sair. */
export function totalMarcado(grupos: GrupoLimpeza[], marcados: ReadonlySet<string>): { itens: number; bytes: number } {
  let itens = 0, bytes = 0;
  for (const g of grupos) for (const i of g.itens) if (podeLimpar(i) && marcados.has(i.caminho)) { itens++; bytes += i.bytes; }
  return { itens, bytes };
}

export function idade(horas: number): string {
  if (horas < 48) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias < 60 ? `há ${dias} dias` : `há ${Math.floor(dias / 30)} meses`;
}

/** Ajustes do Windows (SPEC-40 E033): confere a lista do Exe (a da conta e a do modo Avançado) e agrupa para a tela. */

export interface AjusteWindows { id: string; grupo: string; nome: string; explicacao: string; ativo: boolean; podeDesfazer: boolean }

const txt = (v: unknown) => (typeof v === "string" ? v : "");

export function lerAjustes(v: unknown): AjusteWindows[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(a => {
    const x = (a && typeof a === "object" ? a : {}) as Record<string, unknown>;
    if (!/^[a-z0-9-]{2,40}$/.test(txt(x.id)) || !txt(x.nome)) return [];
    return [{ id: txt(x.id), grupo: txt(x.grupo) || "Outros", nome: txt(x.nome), explicacao: txt(x.explicacao), ativo: x.ativo === true, podeDesfazer: x.pode_desfazer === true }];
  });
}

/** Os grupos na ordem em que aparecem na lista. */
export function agruparAjustes(lista: AjusteWindows[]): [string, AjusteWindows[]][] {
  const grupos = new Map<string, AjusteWindows[]>();
  for (const a of lista) grupos.set(a.grupo, [...(grupos.get(a.grupo) ?? []), a]);
  return [...grupos.entries()];
}

/** O modo Seguro: todos os que ainda não estão aplicados (a parte 1 só tem ajustes seguros). */
export const pendentesDoModoSeguro = (lista: AjusteWindows[]) => lista.filter(a => !a.ativo).map(a => a.id);

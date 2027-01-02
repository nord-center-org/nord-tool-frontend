/** Atalhos e ações, parte 1 (SPEC-40 E063): monta e lê os atalhos no formato do Exe e confere a lista. */

export type Modificador = "Control" | "Alt" | "Shift" | "Super";
export type Acao = { tipo: "abrir"; alvo: string } | { tipo: "digitar"; texto: string };
export interface ItemAcao { atalho: string; nome: string; acao: Acao }
export interface LinhaAcao extends ItemAcao { valendo: boolean }

export const MODIFICADORES: { id: Modificador; nome: string }[] = [
  { id: "Control", nome: "Ctrl" }, { id: "Alt", nome: "Alt" }, { id: "Shift", nome: "Shift" }, { id: "Super", nome: "Win" },
];
export const TECLAS: string[] = [
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => `Key${l}`), ..."0123456789".split("").map(d => `Digit${d}`),
  ...Array.from({ length: 12 }, (_, i) => `F${i + 1}`),
];
export const MAX_ACOES = 30;
export const MAX_TEXTO = 2000;

export function nomeTecla(codigo: string): string {
  return codigo.replace(/^Key/, "").replace(/^Digit/, "");
}

export function montarAtalho(mods: Modificador[], tecla: string): string {
  return [...MODIFICADORES.map(m => m.id).filter(m => mods.includes(m)), tecla].join("+");
}

export function partesAtalho(atalho: string): { mods: Modificador[]; tecla: string } {
  const p = atalho.split("+");
  const tecla = TECLAS.includes(p[p.length - 1] ?? "") ? (p[p.length - 1] as string) : "KeyA";
  return { mods: MODIFICADORES.map(m => m.id).filter(m => p.slice(0, -1).includes(m)), tecla };
}

/** "Ctrl+Alt+B", como a pessoa aperta. */
export function descreverAtalho(atalho: string): string {
  const { mods, tecla } = partesAtalho(atalho);
  return [...mods.map(m => MODIFICADORES.find(x => x.id === m)?.nome ?? m), nomeTecla(tecla)].join("+");
}

export function lerLista(v: unknown): LinhaAcao[] {
  if (!Array.isArray(v)) return [];
  return (v as Record<string, unknown>[]).flatMap(x => {
    const a = (x?.acao ?? {}) as Record<string, unknown>;
    const acao: Acao | null = a.tipo === "abrir" && typeof a.alvo === "string" ? { tipo: "abrir", alvo: a.alvo }
      : a.tipo === "digitar" && typeof a.texto === "string" ? { tipo: "digitar", texto: a.texto } : null;
    if (!acao || typeof x.atalho !== "string" || typeof x.nome !== "string") return [];
    return [{ atalho: x.atalho, nome: x.nome, acao, valendo: x.valendo === true }];
  });
}

/** O primeiro problema da lista, para mostrar antes de mandar ao Exe (que confere de novo). */
export function problemaDaLista(lista: ItemAcao[]): string | null {
  if (lista.length > MAX_ACOES) return `São até ${MAX_ACOES} atalhos.`;
  const vistos = new Set<string>();
  for (const i of lista) {
    const { mods } = partesAtalho(i.atalho);
    if (mods.length === 0) return `${descreverAtalho(i.atalho)} precisa de Ctrl, Alt, Shift ou Win.`;
    if (vistos.has(i.atalho)) return `${descreverAtalho(i.atalho)} aparece duas vezes.`;
    vistos.add(i.atalho);
    if (!i.nome.trim()) return "Dê um nome a cada atalho.";
    if (i.acao.tipo === "abrir" && !i.acao.alvo.trim()) return `Diga o que o ${descreverAtalho(i.atalho)} abre.`;
    if (i.acao.tipo === "digitar" && (!i.acao.texto || i.acao.texto.length > MAX_TEXTO)) return `O texto do ${descreverAtalho(i.atalho)} vai de 1 a ${MAX_TEXTO} letras.`;
  }
  return null;
}

export function proximoLivre(lista: ItemAcao[]): string {
  const usados = new Set(lista.map(i => i.atalho));
  return TECLAS.map(t => montarAtalho(["Control", "Alt", "Shift"], t)).find(a => !usados.has(a)) ?? montarAtalho(["Control", "Alt", "Shift"], "KeyA");
}

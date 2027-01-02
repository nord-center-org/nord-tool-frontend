/** Atalhos e ações, parte 1 (SPEC-40 E063): monta e lê os atalhos no formato do Exe e confere a lista. */

export type Modificador = "Control" | "Alt" | "Shift" | "Super";
export type Acao = { tipo: "abrir"; alvo: string } | { tipo: "digitar"; texto: string };
/** Parte 2: horário e dias (0 = domingo) em que uma ação de abrir roda sozinha. */
export interface Agenda { hora: number; minuto: number; dias: number[] }
export interface ItemAcao { atalho: string; nome: string; acao: Acao; agenda?: Agenda }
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
    const agenda = lerAgenda(x.agenda);
    return [{ atalho: x.atalho, nome: x.nome, acao, valendo: x.valendo === true, ...(agenda ? { agenda } : {}) }];
  });
}

/** O primeiro problema da lista, para mostrar antes de mandar ao Exe (que confere de novo). */
export function problemaDaLista(lista: ItemAcao[]): string | null {
  if (lista.length > MAX_ACOES) return `São até ${MAX_ACOES} atalhos.`;
  const vistos = new Set<string>();
  for (const i of lista) {
    if (i.agenda && i.acao.tipo === "digitar") return "A agenda só abre; digitar fica no atalho.";
    if (i.agenda && i.agenda.dias.length === 0) return `Escolha os dias da agenda de ${i.nome}.`;
    if (!i.atalho) {
      if (!i.agenda) return `${i.nome} precisa de um atalho ou de um horário.`;
      if (!i.nome.trim()) return "Dê um nome a cada atalho.";
      if (i.acao.tipo === "abrir" && !i.acao.alvo.trim()) return `Diga o que ${i.nome} abre.`;
      continue;
    }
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

export const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function lerAgenda(v: unknown): Agenda | null {
  const x = (v && typeof v === "object" ? v : null) as Record<string, unknown> | null;
  if (!x || typeof x.hora !== "number" || typeof x.minuto !== "number" || !Array.isArray(x.dias)) return null;
  const dias = [...new Set(x.dias.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  return x.hora >= 0 && x.hora <= 23 && x.minuto >= 0 && x.minuto <= 59 ? { hora: x.hora, minuto: x.minuto, dias } : null;
}

/** "07:30, Seg a Sex" ou "07:30, Dom, Qua". */
export function descreverAgenda(a: Agenda): string {
  const hora = `${String(a.hora).padStart(2, "0")}:${String(a.minuto).padStart(2, "0")}`;
  const d = [...a.dias].sort();
  const dias = d.join() === "1,2,3,4,5" ? "Seg a Sex" : d.length === 7 ? "todo dia" : d.map(x => DIAS[x]).join(", ");
  return `${hora}, ${dias}`;
}

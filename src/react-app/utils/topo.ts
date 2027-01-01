/**
 * Fixar janela no topo (SPEC-40 E042): ler o que o Exe devolve (src-tauri/src/topo.rs) e dizer em uma frase se o
 * atalho está valendo. A tela fica em pages/FerramentaTopo.tsx.
 */

export interface Fixada { id: number; titulo: string }
export interface EstadoTopo { atalho: boolean; janelas: Fixada[] }

/** O atalho, escrito como aparece no teclado. */
export const ATALHO = "Win + Ctrl + T";

/** Confere o que o Exe mandou; item estranho sai da lista, e formato estranho devolve null. */
export function lerTopo(v: unknown): EstadoTopo | null {
  const o = v && typeof v === "object" ? (v as Record<string, unknown>) : null;
  if (!o || typeof o.atalho !== "boolean" || !Array.isArray(o.janelas)) return null;
  const janelas = o.janelas
    .filter((j): j is Record<string, unknown> => !!j && typeof j === "object" && typeof j.id === "number")
    .map(j => ({ id: j.id as number, titulo: typeof j.titulo === "string" && j.titulo ? j.titulo : "janela sem título" }));
  return { atalho: o.atalho, janelas };
}

/** A frase do topo da tela: como usar o atalho, ou por que ele não está valendo. */
export function fraseAtalho(e: EstadoTopo): string {
  return e.atalho
    ? `Clique na janela que quer deixar por cima e aperte ${ATALHO}. O mesmo atalho solta.`
    : `O atalho ${ATALHO} não está valendo: a permissão de atalho do fixar no topo está desligada nas Configurações, ou outro programa (o PowerToys, por exemplo) já usa esse atalho.`;
}

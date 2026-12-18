import { useSyncExternalStore } from "react";

export type ExibicaoAvatar = "2d" | "3d";
export const CHAVE_EXIBICAO_AVATAR = "nordtool:exibicao-avatar";
const PADRAO: ExibicaoAvatar = "3d";
let modoEmMemoria: ExibicaoAvatar = PADRAO;
let somenteMemoria = false;
const ouvintes = new Set<() => void>();

export const normalizarExibicaoAvatar = (valor: unknown): ExibicaoAvatar => valor === "2d" ? "2d" : PADRAO;

export function lerExibicaoAvatar(): ExibicaoAvatar {
  if (typeof window === "undefined" || somenteMemoria) return modoEmMemoria;
  try { return normalizarExibicaoAvatar(window.localStorage.getItem(CHAVE_EXIBICAO_AVATAR)); }
  catch { return modoEmMemoria; }
}

const avisar = () => ouvintes.forEach(f => f());
function atualizarDeOutraAba(evento: StorageEvent) {
  if (evento.key === CHAVE_EXIBICAO_AVATAR || evento.key === null) {
    modoEmMemoria = normalizarExibicaoAvatar(evento.newValue);
    somenteMemoria = false;
    avisar();
  }
}

export function definirExibicaoAvatar(modo: ExibicaoAvatar) {
  if (lerExibicaoAvatar() === modo) return;
  modoEmMemoria = modo;
  somenteMemoria = false;
  try { window.localStorage.setItem(CHAVE_EXIBICAO_AVATAR, modo); }
  catch { somenteMemoria = true; }
  avisar();
}

function assinarExibicaoAvatar(fn: () => void) {
  if (!ouvintes.size && typeof window !== "undefined") window.addEventListener("storage", atualizarDeOutraAba);
  ouvintes.add(fn);
  return () => {
    ouvintes.delete(fn);
    if (!ouvintes.size && typeof window !== "undefined") window.removeEventListener("storage", atualizarDeOutraAba);
  };
}

export function useExibicaoAvatar() {
  return useSyncExternalStore(assinarExibicaoAvatar, lerExibicaoAvatar, () => PADRAO);
}

/** Zonas de janela, parte 2 (SPEC-40 E043): as áreas de trabalho que guardam o programa de cada zona. */
import type { Desenho, JanelaAberta, Zona } from "./zonasJanela.ts";

export interface Lugar { zona: Zona; programa: string }
export interface AreaTrabalho { nome: string; monitor: number; lugares: Lugar[] }

export const MAX_AREAS = 10;
export const MAX_ZONAS = 6;

const zonaOk = (z: unknown): z is Zona => {
  const x = (z && typeof z === "object" ? z : {}) as Record<string, unknown>;
  return ["x", "y", "l", "a"].every(k => typeof x[k] === "number" && Number.isFinite(x[k]));
};

export function lerAreasTrabalho(v: unknown): AreaTrabalho[] {
  if (!Array.isArray(v)) return [];
  return (v as Record<string, unknown>[]).flatMap(a => {
    const lugares = Array.isArray(a?.lugares) ? (a.lugares as Record<string, unknown>[]).flatMap(l => (zonaOk(l?.zona) && typeof l.programa === "string" ? [{ zona: l.zona, programa: l.programa }] : [])) : [];
    return typeof a?.nome === "string" && typeof a.monitor === "number" && lugares.length ? [{ nome: a.nome, monitor: a.monitor, lugares }] : [];
  });
}

/** A área a partir do desenho na tela: só as zonas que têm uma janela de programa conhecido. */
export function montarArea(nome: string, desenho: Desenho, monitor: number, escolhas: (number | null)[], janelas: JanelaAberta[]): AreaTrabalho | null {
  const lugares = desenho.zonas.flatMap((zona, i) => {
    const j = janelas.find(x => x.id === escolhas[i]);
    return j?.caminho && /\.exe$/i.test(j.caminho) ? [{ zona, programa: j.caminho }] : [];
  }).slice(0, MAX_ZONAS);
  return nome.trim() && lugares.length ? { nome: nome.trim(), monitor, lugares } : null;
}

/** Salvar com um nome que já existe troca a área antiga. */
export function juntarArea(lista: AreaTrabalho[], nova: AreaTrabalho): AreaTrabalho[] {
  return [...lista.filter(a => a.nome !== nova.nome), nova].slice(-MAX_AREAS);
}

export const nomePrograma = (caminho: string) => caminho.split("\\").pop() ?? caminho;

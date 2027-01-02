/** Captura automática do clipboard no Exe (SPEC-40 E036, parte 2): o que o exe entrega entra no histórico cifrado. */
import { guardar, limitar, motivoSegredo, PRAZOS_DIAS, PRAZO_PADRAO, type ItemClipboard, type PrazoDias } from "./historicoClipboard.ts";

export const CHAVE_PRAZO = "nordtool:clipboard:prazo";
export interface Copiado { texto: string; programa: string; quando: number }
export interface EstadoVigia { ligado: boolean; ignorados: string[]; rodando: boolean; pausa: number }

export function lerEstadoVigia(v: unknown): EstadoVigia | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const ignorados = Array.isArray(o.ignorados) ? o.ignorados.filter((i): i is string => typeof i === "string") : [];
  return { ligado: o.ligado === true, ignorados, rodando: o.rodando === true, pausa: typeof o.pausa === "number" && o.pausa > 0 ? o.pausa : 0 };
}

export function lerPendentes(v: unknown): Copiado[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(i => (i && typeof i === "object" && typeof i.texto === "string"
    ? [{ texto: i.texto, programa: typeof i.programa === "string" ? i.programa : "", quando: typeof i.quando === "number" ? i.quando : 0 }] : []));
}

/** Junta o que chegou, na ordem em que foi copiado; o que parece senha, código, chave ou cartão fica de fora. */
export function juntarCapturados(lista: ItemClipboard[], chegaram: Copiado[], agora: number, prazo: PrazoDias, novoId: () => string) {
  let nova = limitar(lista, agora), guardados = 0, recusados = 0;
  for (const c of chegaram) {
    if (motivoSegredo(c.texto)) { if (motivoSegredo(c.texto) !== "vazio") recusados++; continue; }
    nova = guardar(nova, c.texto, agora, prazo, novoId);
    guardados++;
  }
  return { lista: nova, guardados, recusados };
}

/** Os programas ignorados escritos separados por vírgula, sem repetir. */
export function lerIgnorados(texto: string): string[] {
  const vistos = new Set<string>();
  return texto.split(/[,;\n]/).map(s => s.trim()).filter(s => s && !vistos.has(s.toLowerCase()) && vistos.add(s.toLowerCase()));
}

export function prazoGuardado(): PrazoDias {
  const v = Number(typeof localStorage !== "undefined" ? localStorage.getItem(CHAVE_PRAZO) : NaN);
  return (PRAZOS_DIAS as readonly number[]).includes(v) ? (v as PrazoDias) : PRAZO_PADRAO;
}

export function textoPausa(segundos: number): string {
  const min = Math.ceil(segundos / 60);
  return min >= 60 ? `pausada por mais ${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}` : `pausada por mais ${min} min`;
}

// Só um lugar grava de cada vez: com a tela aberta, ela mesma pega o que chegou; fechada, quem pega é o vigia do app.
let telas = 0;
let gravando: Promise<unknown> = Promise.resolve();
export const telaAbriu = () => { telas++; return () => { telas--; }; };
export const telaAberta = () => telas > 0;
export const esperarGravacao = () => gravando.catch(() => undefined);
export const emGravacao = (p: Promise<unknown>) => { gravando = p; return p; };

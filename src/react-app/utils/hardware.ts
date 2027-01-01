/**
 * Regras puras do painel de hardware do Exe (SPEC-40 E051): ler o que o Exe devolve (src-tauri/src/hardware.rs) e
 * montar o resumo para copiar. A tela fica em pages/FerramentaHardware.tsx. O painel só lê: não grava nada.
 */
import { tamanhoLegivel } from "./explorador.ts";

export interface Processador { nome: string; fabricante: string; nucleos: number; linhas: number; mhz: number }
export interface Memoria { total: number; livre: number }
export interface Placa { fabricante: string; modelo: string; computador: string; bios: string; biosData: string }
export interface Video { nome: string; memoria: number | null; driver: string }
export interface Hardware { processador: Processador; memoria: Memoria; placa: Placa; videos: Video[] }

const texto = (v: unknown): string => (typeof v === "string" ? v : "");
const numero = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Confere o que o Exe mandou; campo estranho vira vazio, e formato estranho devolve null. */
export function lerHardware(v: unknown): Hardware | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (!o.processador || !o.memoria || !o.placa || !Array.isArray(o.videos)) return null;
  const p = objeto(o.processador), m = objeto(o.memoria), b = objeto(o.placa);
  return {
    processador: { nome: texto(p.nome), fabricante: texto(p.fabricante), nucleos: numero(p.nucleos), linhas: numero(p.linhas), mhz: numero(p.mhz) },
    memoria: { total: numero(m.total), livre: Math.min(numero(m.livre), numero(m.total)) },
    placa: { fabricante: texto(b.fabricante), modelo: texto(b.modelo), computador: texto(b.computador), bios: texto(b.bios), biosData: texto(b.bios_data) },
    videos: o.videos.map(objeto).filter(x => texto(x.nome)).map(x => ({
      nome: texto(x.nome),
      memoria: typeof x.memoria === "number" && x.memoria > 0 ? x.memoria : null,
      driver: texto(x.driver),
    })),
  };
}

/** Quanto da memória está em uso, em porcentagem inteira (0 sem dados). */
export function usoDaMemoria(m: Memoria): number {
  return m.total > 0 ? Math.round(((m.total - m.livre) / m.total) * 100) : 0;
}

const ou = (t: string) => t || "não informado";

/** O resumo em texto, para colar num chamado ou numa conversa. */
export function resumo(h: Hardware): string {
  const p = h.processador;
  const linhas = [
    `Processador: ${ou(p.nome)}${p.nucleos ? ` (${p.nucleos} núcleos, ${p.linhas} linhas)` : ""}`,
    `Memória: ${tamanhoLegivel(h.memoria.total)} (${usoDaMemoria(h.memoria)}% em uso)`,
    `Placa-mãe: ${ou([h.placa.fabricante, h.placa.modelo].filter(Boolean).join(" "))}`,
    `BIOS: ${ou([h.placa.bios, h.placa.biosData].filter(Boolean).join(", "))}`,
    ...(h.videos.length ? h.videos.map(v => `Vídeo: ${v.nome}${v.memoria ? ` (${tamanhoLegivel(v.memoria)})` : ""}`) : ["Vídeo: não informado"]),
  ];
  if (h.placa.computador) linhas.splice(2, 0, `Computador: ${h.placa.computador}`);
  return linhas.join("\n");
}

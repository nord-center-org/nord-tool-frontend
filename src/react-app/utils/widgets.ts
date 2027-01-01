/** Widgets, parte 1 (SPEC-40 E047): o relógio de vários lugares e as contas dos monitores do Exe. */
import { usoCpu, type Leitura } from "./processos.ts";
import type { Disco } from "./inventario.ts";

export interface Lugar { fuso: string; nome: string }
export const MAX_LUGARES = 4;
export const LUGARES: Lugar[] = [
  { fuso: "America/Sao_Paulo", nome: "São Paulo" }, { fuso: "America/Manaus", nome: "Manaus" }, { fuso: "America/Noronha", nome: "Fernando de Noronha" },
  { fuso: "America/New_York", nome: "Nova York" }, { fuso: "America/Los_Angeles", nome: "Los Angeles" }, { fuso: "America/Mexico_City", nome: "Cidade do México" },
  { fuso: "America/Argentina/Buenos_Aires", nome: "Buenos Aires" }, { fuso: "America/Santiago", nome: "Santiago" }, { fuso: "Europe/Lisbon", nome: "Lisboa" },
  { fuso: "Europe/London", nome: "Londres" }, { fuso: "Europe/Madrid", nome: "Madri" }, { fuso: "Europe/Berlin", nome: "Berlim" },
  { fuso: "Africa/Luanda", nome: "Luanda" }, { fuso: "Asia/Dubai", nome: "Dubai" }, { fuso: "Asia/Shanghai", nome: "Xangai" },
  { fuso: "Asia/Tokyo", nome: "Tóquio" }, { fuso: "Australia/Sydney", nome: "Sydney" }, { fuso: "UTC", nome: "UTC" },
];
const FUSOS = new Set(LUGARES.map(l => l.fuso));

const chave = (conta: number) => `nordtool:widgets:lugares:${conta}`;

export function lerLugares(armazenamento: Pick<Storage, "getItem">, conta: number): string[] {
  try {
    const v = JSON.parse(armazenamento.getItem(chave(conta)) ?? "null");
    if (Array.isArray(v)) return [...new Set(v.filter((f): f is string => typeof f === "string" && FUSOS.has(f)))].slice(0, MAX_LUGARES);
  } catch { /* volta ao padrão */ }
  return ["Europe/Lisbon", "America/New_York"];
}

export function guardarLugares(armazenamento: Pick<Storage, "setItem">, conta: number, fusos: string[]): boolean {
  try { armazenamento.setItem(chave(conta), JSON.stringify(fusos.filter(f => FUSOS.has(f)).slice(0, MAX_LUGARES))); return true; } catch { return false; }
}

/** Minutos que o fuso está à frente (+) ou atrás (-) do horário daqui, naquele instante. */
export function diferencaMinutos(fuso: string, agora: Date, fusoLocal?: string): number {
  const parte = (tz: string | undefined) => {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(agora).reduce<Record<string, number>>((a, x) => (x.type === "literal" ? a : { ...a, [x.type]: Number(x.value) }), {});
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 60000;
  };
  return Math.round(parte(fuso) - parte(fusoLocal));
}

export function fraseDiferenca(min: number): string {
  if (min === 0) return "Mesmo horário daqui";
  const h = Math.floor(Math.abs(min) / 60), m = Math.abs(min) % 60;
  const quanto = m ? `${h}h${String(m).padStart(2, "0")}` : `${h}h`;
  return min > 0 ? `${quanto} à frente` : `${quanto} atrás`;
}

export function horaEm(fuso: string | undefined, agora: Date): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: fuso, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(agora);
}

export function dataEm(fuso: string | undefined, agora: Date): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: fuso, weekday: "long", day: "numeric", month: "long" }).format(agora);
}

/** Uso do processador do computador inteiro entre duas leituras, sem contar o tempo ocioso. */
export function cpuTotal(antes: Leitura, agora: Leitura, intervaloMs: number): number {
  const uso = usoCpu(antes.processos.filter(p => p.pid !== 0), agora.processos.filter(p => p.pid !== 0), intervaloMs, agora.processadores);
  let soma = 0;
  for (const v of uso.values()) soma += v;
  return Math.max(0, Math.min(100, Math.round(soma)));
}

/** O disco do Windows (C:) ou o primeiro disco fixo. */
export function discoPrincipal(discos: Disco[]): Disco | null {
  const fixos = discos.filter(d => !d.removivel && d.total > 0);
  return fixos.find(d => d.letra.toUpperCase().startsWith("C")) ?? fixos[0] ?? null;
}

export type Nivel = "ok" | "alto" | "critico";
export function nivel(porcento: number, alto = 80, critico = 95): Nivel {
  return porcento >= critico ? "critico" : porcento >= alto ? "alto" : "ok";
}

import { MedidorLatencia, type Leitura } from "./latencia.ts";

const objeto = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
const seqValida = (s: unknown): s is number => typeof s === "number" && Number.isSafeInteger(s) && s > 0;
export const INTERVALO_SONDA_MS = 1000;
/** Eco sem comandos de jogo; a vaga é atribuída pelo canal autenticado, nunca pelo payload. */
export function ecoLatenciaDoCelular(d: unknown) {
  const o = objeto(d);
  return o.k === "latencia" && seqValida(o.seq) ? { t: "entrada", d: { latEco: o.seq } } : null;
}
export function ehEcoLatencia(d: unknown) { return Object.hasOwn(objeto(d), "latEco"); }
export class DiagnosticoSala {
  private readonly medidor = new MedidorLatencia();
  private vagas = new Map<number, number>();
  private ultimoEnvio: number | null = null;
  atualizarVagas(vagas: readonly { vaga: number; idUsuario: number }[]) {
    const novas = new Map<number, number>();
    const ambiguas = new Set<number>();
    for (const v of vagas) {
      if (!Number.isSafeInteger(v.vaga) || v.vaga < 1 || v.vaga > 7 || !Number.isSafeInteger(v.idUsuario) || v.idUsuario < 1) continue;
      if (novas.has(v.vaga) && novas.get(v.vaga) !== v.idUsuario) ambiguas.add(v.vaga);
      novas.set(v.vaga, v.idUsuario);
    }
    for (const v of ambiguas) novas.delete(v);
    for (const [v, id] of this.vagas) if (novas.get(v) !== id) this.medidor.esquecer(v);
    this.vagas = novas;
  }
  tick(vagas: readonly { vaga: number; idUsuario: number }[], agora: number, enviar: (vaga: number, d: { k: "latencia"; seq: number }) => void): Leitura[] {
    this.atualizarVagas(vagas);
    if (!Number.isFinite(agora) || !this.vagas.size) return this.leituras(agora);
    if (this.ultimoEnvio !== null && agora - this.ultimoEnvio < INTERVALO_SONDA_MS) return this.leituras(agora);
    this.ultimoEnvio = agora;
    for (const v of this.vagas.keys()) {
      const p = this.medidor.criar(v, agora);
      enviar(v, { k: "latencia", seq: p.seq });
    }
    return this.leituras(agora);
  }
  receber(vaga: number, d: unknown, agora: number) {
    const o = objeto(d);
    if (!this.vagas.has(vaga) || !seqValida(o.latEco)) return null;
    return this.medidor.receber(o.latEco, agora, vaga);
  }
  leituras(agora: number) {
    return [...this.vagas.keys()].sort((a, b) => a - b).map(v => this.medidor.leitura(v, agora)).filter((l): l is Leitura => l !== null);
  }
}

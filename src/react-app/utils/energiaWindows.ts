/** Energia, parte 1 (SPEC-40 E057): confere o que o Exe devolve e mostra o "não dormir" em palavras. */

export interface PlanoEnergia { id: string; nome: string; ativo: boolean }
export interface EstadoEnergia { planos: PlanoEnergia[]; naoDormir: boolean; ate: number }

/** Quanto tempo o "não dormir" fica ligado, em minutos (0 = até desligar). */
export const DURACOES: { minutos: number; nome: string }[] = [
  { minutos: 0, nome: "Até eu desligar" }, { minutos: 30, nome: "30 minutos" }, { minutos: 60, nome: "1 hora" },
  { minutos: 120, nome: "2 horas" }, { minutos: 240, nome: "4 horas" },
];

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function lerEnergia(v: unknown): EstadoEnergia {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const planos = Array.isArray(x.planos) ? (x.planos as Record<string, unknown>[]).flatMap(p => (typeof p?.id === "string" && GUID.test(p.id)
    ? [{ id: p.id, nome: typeof p.nome === "string" && p.nome ? p.nome : "Plano sem nome", ativo: p.ativo === true }] : [])) : [];
  const ate = typeof x.ate === "number" && Number.isFinite(x.ate) && x.ate > 0 ? x.ate : 0;
  return { planos, naoDormir: x.nao_dormir === true, ate };
}

/** "Ligado até 14:30" ou "Ligado até você desligar", no fuso de quem vê. */
export function fraseNaoDormir(e: EstadoEnergia, fuso?: string): string {
  if (!e.naoDormir) return "Desligado: o Windows dorme e apaga a tela como de costume.";
  if (!e.ate) return "Ligado até você desligar.";
  const hora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: fuso }).format(new Date(e.ate * 1000));
  return `Ligado até ${hora}.`;
}

/** Parte 2: o brilho de cada monitor, em porcentagem; `atual` nulo quando o monitor não aceita DDC/CI. */
export interface BrilhoMonitor { monitor: number; fisico: number; nome: string; atual: number | null }

export function lerBrilhos(v: unknown): BrilhoMonitor[] {
  if (!Array.isArray(v)) return [];
  return (v as Record<string, unknown>[]).flatMap(b => {
    const ok = (n: unknown) => typeof n === "number" && Number.isInteger(n) && n >= 0;
    if (!ok(b?.monitor) || !ok(b.fisico) || typeof b.nome !== "string") return [];
    const atual = typeof b.atual === "number" && b.atual >= 0 && b.atual <= 100 ? Math.round(b.atual) : null;
    return [{ monitor: b.monitor as number, fisico: b.fisico as number, nome: b.nome, atual }];
  });
}

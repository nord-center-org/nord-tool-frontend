/**
 * Saúde dos discos (SPEC-40 E053): ler o que o Exe devolve (src-tauri/src/smart.rs) e dizer, por disco, se está tudo
 * certo, se pede atenção, se é hora de fazer backup ou se o Windows não contou. Aparece na tela Saúde do PC. Só lê.
 */
import type { Estado } from "./saudePc.ts";

export interface DiscoSmart {
  numero: number; modelo: string; ligacao: string; falhaPrevista: boolean | null;
  temperatura: number | null; horas: number | null; remanejados: number | null; pendentes: number | null;
  semCorrecao: number | null; desgaste: number | null; reserva: number | null; reservaMinima: number | null;
  alertaNvme: number | null; errosMidia: number | null;
}
export type EstadoDisco = Estado | "backup";
export interface Avaliacao { estado: EstadoDisco; frase: string; detalhes: string }

/** Desgaste do NVMe a partir do qual o disco pede atenção. */
export const DESGASTE_ATENCAO = 90;
/** Temperatura, em °C, a partir da qual o disco pede atenção. */
export const QUENTE = 60;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Confere o que o Exe mandou; item estranho sai da lista, e resposta que não é lista devolve null. */
export function lerSmart(v: unknown): DiscoSmart[] | null {
  if (!Array.isArray(v)) return null;
  return v.map(objeto).filter(d => num(d.numero) !== null).map(d => ({
    numero: num(d.numero) ?? 0,
    modelo: typeof d.modelo === "string" ? d.modelo : "",
    ligacao: typeof d.ligacao === "string" ? d.ligacao : "",
    falhaPrevista: typeof d.falha_prevista === "boolean" ? d.falha_prevista : null,
    temperatura: typeof d.temperatura === "number" && Number.isFinite(d.temperatura) ? d.temperatura : null,
    horas: num(d.horas), remanejados: num(d.remanejados), pendentes: num(d.pendentes), semCorrecao: num(d.sem_correcao),
    desgaste: num(d.desgaste), reserva: num(d.reserva), reservaMinima: num(d.reserva_minima),
    alertaNvme: num(d.alerta_nvme), errosMidia: num(d.erros_midia),
  }));
}

export const nomeDisco = (d: DiscoSmart) => `Disco ${d.numero + 1}${d.modelo ? `: ${d.modelo}` : ""}${d.ligacao && d.ligacao !== "outra" ? ` (${d.ligacao})` : ""}`;

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** O que o disco contou, em palavras, para quem quer conferir. */
function detalhes(d: DiscoSmart) {
  const p: string[] = [];
  if (d.temperatura !== null) p.push(`${d.temperatura} °C`);
  if (d.horas !== null) p.push(`${plural(d.horas, "hora ligado", "horas ligado")}`);
  if (d.desgaste !== null) p.push(`${d.desgaste}% de desgaste`);
  if (d.reserva !== null) p.push(`reserva em ${d.reserva}%`);
  return p.join(" · ");
}

/** Regra da tela: aviso de falha, setores ruins ou reserva abaixo do limite pedem backup; sem dados nunca vira alarme. */
export function avaliarDisco(d: DiscoSmart): Avaliacao {
  const det = detalhes(d);
  const ruins = (d.remanejados ?? 0) + (d.pendentes ?? 0) + (d.semCorrecao ?? 0);
  const reservaBaixa = d.reserva !== null && d.reservaMinima !== null && d.reservaMinima > 0 && d.reserva < d.reservaMinima;
  if (d.falhaPrevista === true || (d.alertaNvme ?? 0) > 0 || reservaBaixa || (d.semCorrecao ?? 0) > 0 || (d.pendentes ?? 0) > 0)
    return { estado: "backup", frase: "O disco está avisando que pode falhar. Faça backup dos arquivos importantes agora e planeje a troca.", detalhes: det };
  if ((d.remanejados ?? 0) > 0)
    return { estado: "atencao", frase: `O disco já trocou ${plural(ruins, "setor ruim", "setores ruins")}. Mantenha o backup em dia e confira de novo em alguns dias.`, detalhes: det };
  if ((d.errosMidia ?? 0) > 0)
    return { estado: "atencao", frase: `O disco registrou ${plural(d.errosMidia ?? 0, "erro", "erros")} de leitura. Mantenha o backup em dia.`, detalhes: det };
  if ((d.desgaste ?? 0) >= DESGASTE_ATENCAO)
    return { estado: "atencao", frase: `O SSD já usou ${d.desgaste}% da vida prevista. Mantenha o backup em dia e planeje a troca.`, detalhes: det };
  if (d.temperatura !== null && d.temperatura >= QUENTE)
    return { estado: "atencao", frase: `O disco está em ${d.temperatura} °C, mais quente que o normal. Confira a ventilação do gabinete ou do notebook.`, detalhes: det };
  const contou = d.falhaPrevista !== null || det !== "" || d.remanejados !== null || d.alertaNvme !== null;
  return contou
    ? { estado: "ok", frase: "O disco não mostra sinal de falha.", detalhes: det }
    : { estado: "sem", frase: "O Windows não contou a saúde deste disco sem administrador. Discos USB e alguns controladores não contam.", detalhes: det };
}

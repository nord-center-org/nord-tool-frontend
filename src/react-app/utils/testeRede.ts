/**
 * Teste de rede, parte 1 (SPEC-40 E092): ler o que o Exe mediu (src-tauri/src/rede.rs), dizer em palavras simples onde
 * a conexão para e guardar as últimas medições só no aparelho. A tela fica em pages/FerramentaRede.tsx. Só mede.
 */

export interface Medidas { roteador: string | null; roteadorMs: number | null; dns: string | null; dnsMs: number | null; publicoMs: number | null; nomeMs: number | null }
export type Estado = "ok" | "atencao" | "falha";
export interface Diagnostico { estado: Estado; frase: string }
export interface Medicao { quando: number; publicoMs: number | null; estado: Estado }

const ms = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);
const texto = (v: unknown) => (typeof v === "string" && v ? v : null);

/** Confere o que o Exe mandou; formato estranho devolve null. */
export function lerMedidas(v: unknown): Medidas | null {
  if (!v || typeof v !== "object" || Array.isArray(v)) return null;
  const o = v as Record<string, unknown>;
  return { roteador: texto(o.roteador), roteadorMs: ms(o.roteador_ms), dns: texto(o.dns), dnsMs: ms(o.dns_ms), publicoMs: ms(o.publico_ms), nomeMs: ms(o.nome_ms) };
}

/** Acima disto o ping até a internet pede atenção (jogos e chamadas de vídeo sentem). */
export const PING_ALTO = 100;
/** Acima disto o DNS demora para achar os sites. */
export const NOME_LENTO = 300;

/** Onde a conexão para, do aparelho para fora. Roteador que não responde ping não é culpado se a internet responde. */
export function diagnosticar(m: Medidas): Diagnostico {
  if (!m.roteador) return { estado: "falha", frase: "O computador não está ligado a nenhuma rede. Confira o Wi-Fi ou o cabo." };
  if (m.publicoMs === null && m.roteadorMs === null)
    return { estado: "falha", frase: "O roteador não respondeu e a internet também não. Confira o Wi-Fi ou o cabo e, se continuar, reinicie o roteador." };
  if (m.publicoMs === null)
    return { estado: "falha", frase: "O roteador responde, mas a internet não. O problema deve estar no provedor; reiniciar o roteador às vezes resolve." };
  if (m.nomeMs === null)
    return { estado: "falha", frase: "A internet responde, mas os nomes dos sites não são encontrados. O servidor de DNS pode estar com problema." };
  if (m.publicoMs > PING_ALTO)
    return { estado: "atencao", frase: `A internet funciona, mas o ping está alto (${m.publicoMs} ms). Chamadas de vídeo e jogos podem travar.` };
  if (m.nomeMs > NOME_LENTO)
    return { estado: "atencao", frase: `A internet funciona, mas o DNS demorou ${m.nomeMs} ms para achar um site. As páginas podem demorar para começar a abrir.` };
  return { estado: "ok", frase: `Tudo certo: a internet respondeu em ${m.publicoMs} ms.` };
}

/** Quantas medições ficam no histórico. */
export const HISTORICO_MAX = 20;

/** A lista nova do histórico, da mais nova para a mais antiga. */
export function juntarHistorico(lista: Medicao[], nova: Medicao): Medicao[] {
  return [nova, ...lista].slice(0, HISTORICO_MAX);
}

/** Lê o histórico salvo; item estranho sai da lista. */
export function lerHistorico(v: unknown): Medicao[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object" && typeof x.quando === "number")
    .map(x => ({ quando: x.quando as number, publicoMs: ms(x.publicoMs), estado: x.estado === "ok" || x.estado === "atencao" ? x.estado : "falha" } as Medicao))
    .slice(0, HISTORICO_MAX);
}

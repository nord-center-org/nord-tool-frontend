/** Drumcam v8 — regras puras da Sala de Voz (sem WebRTC nem rede), para testar à parte. */

export interface ParticipanteSala { id: string; nome: string; conectado: boolean }

/** Na malha, só um dos dois manda a oferta: o de id "menor". Assim os dois nunca oferecem ao mesmo tempo. */
export function quemOferece(eu: string, outro: string): boolean {
  return eu.localeCompare(outro) < 0;
}

/** Esperas (ms) entre as tentativas de voltar à sala depois de uma queda; acabou a lista, desiste. */
export const ESPERAS_RECONEXAO = [500, 1000, 2000, 4000, 8000, 8000, 8000, 8000];

export function esperaDaTentativa(tentativa: number): number | null {
  return tentativa >= 0 && tentativa < ESPERAS_RECONEXAO.length ? ESPERAS_RECONEXAO[tentativa] : null;
}

/** Nível (RMS) acima do qual a bolinha de "falando" acende. */
export const LIMIAR_FALA = 0.03;

export function nivelRms(amostras: ArrayLike<number>): number {
  if (!amostras.length) return 0;
  let soma = 0;
  for (let i = 0; i < amostras.length; i++) soma += amostras[i] * amostras[i];
  return Math.sqrt(soma / amostras.length);
}

/**
 * O que muda na malha com uma lista nova: com quem ligar (conectado, não sou eu, ainda sem par) e com quem desligar
 * (tenho par, mas a pessoa saiu ou caiu).
 */
export function mudancasDaMalha(eu: string, lista: ParticipanteSala[], pares: Iterable<string>): { ligar: string[]; desligar: string[] } {
  const ativos = new Set(lista.filter(p => p.conectado && p.id !== eu).map(p => p.id));
  const atuais = new Set(pares);
  return {
    ligar: [...ativos].filter(id => !atuais.has(id)),
    desligar: [...atuais].filter(id => !ativos.has(id)),
  };
}

/** Código da sala como o servidor entende: maiúsculas, só letras e números, até 8. */
export function codigoDaSala(texto: string): string {
  return texto.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

/** Lê uma mensagem do servidor; descarta o que não for do contrato. */
export type MensagemSala =
  | { t: "roster"; eu: string; participantes: ParticipanteSala[] }
  | { t: "sinal"; de: string; dados: SinalVoz }
  | { t: "erro"; mensagem: string };
export type SinalVoz = { tipo: "oferta" | "resposta"; sdp: string } | { tipo: "ice"; candidato: RTCIceCandidateInit };

export function lerMensagemSala(texto: string): MensagemSala | null {
  let m: unknown;
  try { m = JSON.parse(texto); } catch { return null; }
  if (!m || typeof m !== "object") return null;
  const o = m as Record<string, unknown>;
  if (o.t === "roster" && typeof o.eu === "string" && Array.isArray(o.participantes)) {
    const participantes = o.participantes.filter((p): p is ParticipanteSala => !!p && typeof p === "object"
      && typeof (p as ParticipanteSala).id === "string" && typeof (p as ParticipanteSala).nome === "string" && typeof (p as ParticipanteSala).conectado === "boolean");
    return { t: "roster", eu: o.eu, participantes };
  }
  if (o.t === "sinal" && typeof o.de === "string" && o.dados && typeof o.dados === "object") {
    const d = o.dados as Record<string, unknown>;
    if ((d.tipo === "oferta" || d.tipo === "resposta") && typeof d.sdp === "string") return { t: "sinal", de: o.de, dados: { tipo: d.tipo, sdp: d.sdp } };
    if (d.tipo === "ice" && d.candidato && typeof d.candidato === "object") return { t: "sinal", de: o.de, dados: { tipo: "ice", candidato: d.candidato as RTCIceCandidateInit } };
    return null;
  }
  if (o.t === "erro") return { t: "erro", mensagem: typeof o.mensagem === "string" ? o.mensagem : "A sala recusou a operação." };
  return null;
}

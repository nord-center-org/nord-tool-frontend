/**
 * Painel de periféricos (SPEC-40 E066): confere o que o Exe devolve (src-tauri/src/perifericos.rs), junta os
 * repetidos e diz em palavras simples se cada um está funcionando. Só lê.
 */
export type TipoPeriferico = "mouse" | "teclado" | "audio";
export interface Periferico { tipo: TipoPeriferico; nome: string; fabricante: string; ligacao: string; problema: number | null }
export interface Grupo extends Periferico { quantos: number }

export const TIPOS: { tipo: TipoPeriferico; rotulo: string }[] = [
  { tipo: "mouse", rotulo: "Mouses" }, { tipo: "teclado", rotulo: "Teclados" }, { tipo: "audio", rotulo: "Som: fones, headsets, caixas e microfones" },
];

const texto = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 200) : "");

/** Confere a resposta do Exe; item estranho sai da lista, e resposta que não é lista devolve null. */
export function lerPerifericos(v: unknown): Periferico[] | null {
  if (!Array.isArray(v)) return null;
  const tipos = new Set(TIPOS.map(t => t.tipo));
  return v.flatMap(item => {
    const x = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    if (!tipos.has(x.tipo as TipoPeriferico)) return [];
    const p = typeof x.problema === "number" && Number.isInteger(x.problema) && x.problema >= 0 ? x.problema : null;
    return [{ tipo: x.tipo as TipoPeriferico, nome: texto(x.nome) || "Sem nome", fabricante: texto(x.fabricante), ligacao: texto(x.ligacao) || "outra", problema: p }];
  });
}

/** O Windows costuma contar o mesmo teclado ou mouse várias vezes: junta os iguais, com problema primeiro. */
export function agrupar(lista: Periferico[]): Grupo[] {
  const mapa = new Map<string, Grupo>();
  for (const p of lista) {
    const chave = `${p.tipo}|${p.nome}|${p.fabricante}|${p.ligacao}|${p.problema ?? "?"}`;
    const g = mapa.get(chave);
    if (g) g.quantos++; else mapa.set(chave, { ...p, quantos: 1 });
  }
  return [...mapa.values()].sort((a, b) => Number(!!b.problema) - Number(!!a.problema) || a.nome.localeCompare(b.nome, "pt-BR"));
}

/** O código do Gerenciador de Dispositivos em palavras. */
export function estado(problema: number | null): { ok: boolean | null; frase: string } {
  if (problema === null) return { ok: null, frase: "O Windows não contou o estado." };
  const frases: Record<number, string> = {
    0: "Funcionando.", 1: "Configurado errado.", 10: "Não consegue iniciar.", 14: "Pede reiniciar o computador.",
    22: "Desativado no Windows.", 24: "Sem resposta ou desligado.", 28: "Sem driver instalado.", 31: "O driver não carregou.",
    43: "O Windows parou o aparelho depois de um erro.", 45: "Desconectado agora.",
  };
  return { ok: problema === 0, frase: frases[problema] ?? `O Windows marcou o problema ${problema}.` };
}

/** Rótulo curto da ligação. */
export const rotuloLigacao = (l: string) => ({ USB: "USB", Bluetooth: "Bluetooth", interno: "interno" } as Record<string, string>)[l] ?? "outra ligação";

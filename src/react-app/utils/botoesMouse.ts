/** Botões do mouse por programa (SPEC-40 E065): as regras, iguais às do Exe, e a conferência da lista. */

export type Botao = "lateral1" | "lateral2" | "meio";
export type Acao = { tipo: "atalho"; vk: number; ctrl: boolean; alt: boolean; shift: boolean; win: boolean } | { tipo: "nada" };
export interface Regra { programa: string; botao: Botao; acao: Acao }
export interface EstadoBotoes { ligado: boolean; regras: Regra[]; rodando: boolean; programas: string[] }

export const MAX_REGRAS = 40;
export const BOTOES: [Botao, string][] = [["lateral1", "Lateral de trás"], ["lateral2", "Lateral da frente"], ["meio", "Do meio (roda)"]];
const letras = Array.from({ length: 26 }, (_, i): [number, string] => [0x41 + i, String.fromCharCode(65 + i)]);
const numeros = Array.from({ length: 10 }, (_, i): [number, string] => [0x30 + i, String(i)]);
const efes = Array.from({ length: 24 }, (_, i): [number, string] => [0x70 + i, `F${i + 1}`]);
export const TECLAS: [number, string][] = [
  ...letras, ...numeros, ...efes, [0x0d, "Enter"], [0x09, "Tab"], [0x1b, "Esc"], [0x20, "Espaço"], [0x08, "Backspace"], [0x2e, "Delete"],
  [0x2d, "Insert"], [0x24, "Home"], [0x23, "End"], [0x21, "Page Up"], [0x22, "Page Down"], [0x25, "Seta esquerda"], [0x26, "Seta para cima"],
  [0x27, "Seta direita"], [0x28, "Seta para baixo"], [0xa6, "Voltar (navegador)"], [0xa7, "Avançar (navegador)"], [0xad, "Sem som"],
  [0xae, "Volume -"], [0xaf, "Volume +"], [0xb0, "Próxima faixa"], [0xb1, "Faixa anterior"], [0xb3, "Tocar ou pausar"],
];

export const nomeBotao = (b: Botao) => BOTOES.find(([x]) => x === b)?.[1] ?? b;
export function nomeAcao(a: Acao): string {
  if (a.tipo === "nada") return "nada";
  const mods = [a.ctrl && "Ctrl", a.alt && "Alt", a.shift && "Shift", a.win && "Win"].filter(Boolean);
  return [...mods, TECLAS.find(([v]) => v === a.vk)?.[1] ?? `tecla ${a.vk}`].join("+");
}

const acao = (v: unknown): Acao | null => {
  const a = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  if (a.tipo === "nada") return { tipo: "nada" };
  if (a.tipo !== "atalho" || typeof a.vk !== "number") return null;
  return { tipo: "atalho", vk: a.vk, ctrl: a.ctrl === true, alt: a.alt === true, shift: a.shift === true, win: a.win === true };
};

export function lerEstadoBotoes(v: unknown): EstadoBotoes {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const regras = (Array.isArray(x.regras) ? x.regras : []).flatMap((r): Regra[] => {
    const o = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
    const a = acao(o.acao);
    return a && typeof o.programa === "string" && BOTOES.some(([b]) => b === o.botao) ? [{ programa: o.programa, botao: o.botao as Botao, acao: a }] : [];
  });
  const programas = Array.isArray(x.programas) ? x.programas.filter((p): p is string => typeof p === "string") : [];
  return { ligado: x.ligado === true, regras, rodando: x.rodando === true, programas };
}

/** O primeiro problema das regras, como o Exe confere. */
export function problemaDasRegras(regras: Regra[]): string | null {
  if (regras.length > MAX_REGRAS) return `São até ${MAX_REGRAS} regras.`;
  for (const [i, r] of regras.entries()) {
    if (r.programa && !/^[^\\/:]{1,76}\.exe$/i.test(r.programa)) return "O programa é o nome do arquivo, como EXCEL.EXE.";
    if (regras.slice(0, i).some(o => o.botao === r.botao && o.programa.toLowerCase() === r.programa.toLowerCase()))
      return `${nomeBotao(r.botao)} aparece duas vezes para ${r.programa || "todos os programas"}.`;
    if (r.acao.tipo === "atalho" && !TECLAS.some(([v]) => v === (r.acao as { vk: number }).vk)) return "Escolha a tecla do atalho.";
  }
  return null;
}

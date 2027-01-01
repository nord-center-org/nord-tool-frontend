/** Modo "só NordTool", parte 2 (SPEC-40 E113): o painel da revisão que cruza os programas do PC com o NordTool. */
import type { ProgramaDoWindows } from "./paleta.ts";

export type Situacao = "substituido" | "andamento" | "externo" | "fora";
export type Motivo = "substituido" | "parcial" | "contencao" | "atalho" | "planejada" | "sem-etapa" | "fora";
export interface ProgramaRevisado { nome: string; situacao: Situacao; motivo: Motivo; etapas: string[]; rota?: string; busca?: string; aposentado?: boolean }

export const SITUACOES: { id: Situacao; titulo: string }[] = [
  { id: "substituido", titulo: "Já tem no NordTool" }, { id: "andamento", titulo: "Em andamento" },
  { id: "externo", titulo: "Continua externo" }, { id: "fora", titulo: "Fora do NordTool" },
];

const FRASE: Record<Motivo, string> = {
  substituido: "O NordTool já faz o que ele faz.",
  parcial: "Parte já está no NordTool; falta outra parte ou a conferência no seu PC.",
  contencao: "Está no NordTool, mas desligado por segurança até as correções serem revisadas. Não aposente antes disso.",
  atalho: "Continua instalado: o NordTool só abre o programa, sem refazer a função.",
  planejada: "A etapa que vai substituir ainda está planejada.",
  "sem-etapa": "Nenhuma etapa do plano faz o que ele faz.",
  fora: "Não entra no NordTool.",
};

export function fraseDe(p: ProgramaRevisado): string {
  return p.aposentado ? "Aposentado no plano: o NordTool substitui. Tirar do PC fica com você, quando quiser." : FRASE[p.motivo];
}

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function agrupar(lista: ProgramaRevisado[], busca = ""): { id: Situacao; titulo: string; programas: ProgramaRevisado[] }[] {
  const termos = semAcento(busca).split(/\s+/).filter(Boolean);
  const ok = (p: ProgramaRevisado) => termos.every(t => semAcento(p.nome).includes(t));
  return SITUACOES.map(s => ({ ...s, programas: lista.filter(p => p.situacao === s.id && ok(p)).sort((a, b) => Number(!!b.aposentado) - Number(!!a.aposentado) || a.nome.localeCompare(b.nome, "pt-BR")) }));
}

/** O atalho do menu Iniciar que abre o programa, pelo nome; o mais curto ganha, para "Word" não virar "WordPad". */
export function acharPrograma(instalados: ProgramaDoWindows[], busca: string | undefined): ProgramaDoWindows | null {
  if (!busca) return null;
  const alvo = semAcento(busca);
  const achados = instalados.filter(p => semAcento(p.nome).includes(alvo) && !/desinstal|uninstall|remover/i.test(p.nome));
  return achados.sort((a, b) => a.nome.length - b.nome.length)[0] ?? null;
}

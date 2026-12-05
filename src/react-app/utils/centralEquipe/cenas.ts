export type Estado = "TRABALHANDO" | "ANALISANDO" | "INTERAGINDO";
export type PoseAvatar = "TRABALHANDO" | "ANALISANDO" | "CONCLUIDO";

const arquivosAvatar = new Map([
  ["rodolfo", "rodolfo"], ["livia-guedes", "livia"], ["helena-cifra", "helena"],
  ["bento-vilar", "bento"], ["tomas-nogueira", "tomas"], ["clara-sampaio", "clara"],
]);

export function poseDoAvatar(estado: Estado, concluiu = false): PoseAvatar {
  return concluiu ? "CONCLUIDO" : estado === "TRABALHANDO" ? estado : "ANALISANDO";
}

export function nomeArquivoDoAvatar(slug: string, pose?: PoseAvatar): string | null {
  const base = arquivosAvatar.get(slug);
  return base ? `${base}${pose ? "_" + pose.toLowerCase() : ""}.webp` : null;
}

export interface Cena { estado: Estado; texto: string; fala?: string; concluiu?: boolean }
export interface PosicaoCena { top: number; left: number; escala: number; espelhar: boolean }

const papeis: Record<string, [string, string]> = {
  rodolfo: ["organizando os pedidos da equipe", "Já dá para distribuir as próximas tarefas."],
  "livia-guedes": ["revisando uma planta", "Vou deixar a leitura da planta mais clara."],
  "helena-cifra": ["conferindo as regras da especificação", "Vou revisar os critérios antes da próxima etapa."],
  "bento-vilar": ["validando o caminho de ponta a ponta", "Hora de testar o mesmo caminho no celular."],
  "tomas-nogueira": ["conferindo os dados de demonstração", "Vou conferir de onde veio cada número."],
  "clara-sampaio": ["comparando a tela no celular e no tablet", "O botão ficou no alcance do polegar."],
};

function semente(texto: string): number {
  let n = 2166136261;
  for (const c of texto) n = Math.imul(n ^ (c.codePointAt(0) ?? 0), 16777619);
  return n >>> 0;
}

export function limitarFala(texto: string): string {
  const letras = Array.from(texto);
  return letras.length > 140 ? letras.slice(0, 139).join("") + "…" : texto;
}

export function duracaoFalaMs(texto: string): number {
  return Math.max(2000, Math.min(8000, Array.from(texto).length * 60));
}

/** Simulador determinístico; relógio e dia são dados. Não recebe atividade real. */
export function cenaDoIntegrante(slug: string, dia: string, segundos: number): Cena {
  const [trabalho, texto] = papeis[slug] ?? ["revisando uma tarefa de exemplo", "Vou conferir os próximos passos."];
  const fala = limitarFala(texto);
  const fase = ((Math.floor(segundos) + semente(dia + slug) % 360) % 360 + 360) % 360;
  if (fase >= 33 && fase * 1000 < 33000 + duracaoFalaMs(fala)) {
    return { estado: "INTERAGINDO", texto: "compartilhando uma observação", fala };
  }
  if (fase >= 64 && fase < 66) return { estado: "INTERAGINDO", texto: "concluindo uma etapa ilustrativa", concluiu: true };
  if (fase > 210) return { estado: "ANALISANDO", texto: "analisando o próximo passo" };
  return { estado: "TRABALHANDO", texto: trabalho };
}

export function ordenarEquipe<T extends { slug: string; ordem: number }>(equipe: readonly T[]): T[] {
  return [...equipe].sort((a, b) =>
    Number(b.slug === "rodolfo") - Number(a.slug === "rodolfo") || a.ordem - b.ordem || a.slug.localeCompare(b.slug, "pt-BR"));
}

export function posicaoValida(p: PosicaoCena | null | undefined): p is PosicaoCena {
  return !!p && [p.top, p.left, p.escala].every(Number.isFinite) &&
    p.top >= 5 && p.top <= 95 && p.left >= 5 && p.left <= 95 &&
    p.escala >= 0.5 && p.escala <= 1.5 && typeof p.espelhar === "boolean";
}

export function nomeCompleto(n: { nome: string; sobrenome?: string | null }): string {
  return [n.nome, n.sobrenome].filter(Boolean).join(" ");
}

export function iniciais(n: { nome: string; sobrenome?: string | null }): string {
  return [n.nome, n.sobrenome].filter(Boolean).map(s => Array.from(s ?? "")[0] ?? "").join("").toLocaleUpperCase("pt-BR");
}

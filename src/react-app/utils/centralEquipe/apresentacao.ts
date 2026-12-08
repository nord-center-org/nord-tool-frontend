const oficiais = new Set(["rodolfo", "livia-guedes", "helena-cifra", "bento-vilar", "tomas-nogueira", "clara-sampaio"]);
export const slugDeApresentacao = (slug: string) => oficiais.has(slug);
export const siglaDoNome = (nome: string) => nome.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join("").toLocaleUpperCase("pt-BR");

export const APRESENTACAO = {
  quadros: 32, colunas: 8, largura: 168, altura: 192, duracao: 780,
} as const;

export function quadroDeApresentacao(decorrido: number) {
  return Math.min(APRESENTACAO.quadros - 1,
    Math.max(0, Math.round(decorrido / APRESENTACAO.duracao * (APRESENTACAO.quadros - 1))));
}

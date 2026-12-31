export type DirecaoMenu = "cima" | "baixo" | "esquerda" | "direita";
export type RetanguloMenu = { left: number; top: number; width: number; height: number };
export function notaFoco(origem: RetanguloMenu, alvo: RetanguloMenu, direcao: DirecaoMenu): number {
  const dx = alvo.left + alvo.width / 2 - origem.left - origem.width / 2;
  const dy = alvo.top + alvo.height / 2 - origem.top - origem.height / 2;
  const [frente, lado] = direcao === "direita" ? [dx, dy] : direcao === "esquerda" ? [-dx, dy] : direcao === "baixo" ? [dy, dx] : [-dy, dx];
  return frente <= 4 ? Infinity : frente + Math.abs(lado) * 2.5;
}
export type SegurandoMenu = { desde: number; ultimo: number };
/** Borda única para A/B; movimento repetido somente após a espera. */
export function disparoMenu(antes: SegurandoMenu | undefined, agora: number, repetivel: boolean): { estado: SegurandoMenu; disparar: boolean } {
  if (!antes) return { estado: { desde: agora, ultimo: agora }, disparar: true };
  if (repetivel && agora - antes.desde >= 380 && agora - antes.ultimo >= 110) return { estado: { ...antes, ultimo: agora }, disparar: true };
  return { estado: antes, disparar: false };
}

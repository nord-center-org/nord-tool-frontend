import { H, W } from "../../../../utils/games/espacial.ts";

type Posicao = { x: number; y: number };
const envolver = (v: number, limite: number) => ((v % limite) + limite) % limite;
const menorDelta = (a: number, b: number, limite: number) => envolver(b - a + limite / 2, limite) - limite / 2;

/** Interpolação visual no mesmo toro da simulação. Correção de rede/respawn não arrasta a nave pela arena. */
export function amostrarMovimentoEspacial(a: Posicao, b: Posicao, alfa: number) {
  const dx = menorDelta(a.x, b.x, W), dy = menorDelta(a.y, b.y, H);
  const salto = Math.abs(dx) > 3 || Math.abs(dy) > 3;
  const t = Math.max(0, Math.min(1, Number.isFinite(alfa) ? alfa : 1));
  const borda = Math.abs(b.x - a.x) > W / 2 || Math.abs(b.y - a.y) > H / 2;
  return salto ? { ...b, salto, borda } : { x: envolver(a.x + dx * t, W), y: envolver(a.y + dy * t, H), salto, borda };
}

/** Rotação contínua pela menor distância angular, inclusive na passagem de ±π. */
export function deltaAngularEspacial(a: number, b: number) {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

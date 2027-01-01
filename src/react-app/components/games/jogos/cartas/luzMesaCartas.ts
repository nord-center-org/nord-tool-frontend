import { PERFIS, type NivelQualidade } from "../../render/qualidadeNordRender.ts";

export type MesaLuz = "feltro" | "neon" | "madeira";
type RGB = readonly [number, number, number];
interface LuzMesa { foco: RGB; rebote: RGB; penumbra: RGB; }
const LUZES: Readonly<Record<MesaLuz, LuzMesa>> = {
  feltro: { foco: [255, 223, 151], rebote: [122, 196, 148], penumbra: [2, 22, 16] },
  neon: { foco: [214, 157, 255], rebote: [80, 220, 238], penumbra: [13, 4, 35] },
  madeira: { foco: [255, 211, 148], rebote: [234, 130, 74], penumbra: [29, 9, 5] },
};
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
/** Luz indireta e reflexo são opcionais; a mesa, cartas e jogadores não mudam. */
export function configLuzMesa(mesa: string, nivel: NivelQualidade) {
  const cores = Object.hasOwn(LUZES, mesa) ? LUZES[mesa as MesaLuz] : LUZES.feltro;
  const perfil = Object.hasOwn(PERFIS,nivel)?PERFIS[nivel]:PERFIS.media;
  return { cores, sombra: perfil.sombras, rebote: perfil.pos, brilhoExtra: nivel === "ultra" };
}
function pintarGradiente(ctx: CanvasRenderingContext2D, grad: CanvasGradient) {
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1, 1);
}
/** Iluminação 2D assada no fundo já cacheado: foco central elíptico, borda em penumbra e rebote suave.
 * As cartas permanecem em sRGB normal, depois da luz; não tingir conteúdo nem reduzir contraste de texto.
 */
export function pintarLuzMesa(ctx: CanvasRenderingContext2D, w: number, h: number, mesa: string, tema: { centro: string; borda: string; aro: string }, nivel: NivelQualidade) {
  const { cores, sombra, rebote, brilhoExtra } = configLuzMesa(mesa, nivel);
  ctx.save();
  ctx.scale(w, h);
  const base = ctx.createRadialGradient(.5, .38, 0, .5, .45, .75);
  base.addColorStop(0, tema.centro);
  base.addColorStop(.45, tema.centro);
  base.addColorStop(1, tema.borda);
  pintarGradiente(ctx, base);
  // A luz do pendente se dissolve na mesa, sem sobrepor cartas nem indicadores.
  const foco = ctx.createRadialGradient(.49, .34, 0, .5, .39, .46);
  foco.addColorStop(0, rgba(cores.foco, .32));
  foco.addColorStop(.35, rgba(cores.foco, .17));
  foco.addColorStop(.82, rgba(cores.foco, .035));
  foco.addColorStop(1, rgba(cores.foco, 0));
  pintarGradiente(ctx, foco);
  if (rebote) {
    const refletida = ctx.createRadialGradient(.85, .18, 0, .78, .23, .63);
    refletida.addColorStop(0, rgba(cores.rebote, brilhoExtra ? .18 : .12));
    refletida.addColorStop(1, rgba(cores.rebote, 0));
    pintarGradiente(ctx, refletida);
  }
  if (sombra) {
    const ambiente = ctx.createRadialGradient(.5, .41, .18, .5, .47, .72);
    ambiente.addColorStop(0, rgba(cores.penumbra, 0));
    ambiente.addColorStop(.66, rgba(cores.penumbra, .1));
    ambiente.addColorStop(1, rgba(cores.penumbra, .6));
    pintarGradiente(ctx, ambiente);
  }
  // Oclusão suave nos limites da mesa, sem moldura geométrica ou linha sobre os controles.
  if (sombra) {
    const limite = ctx.createLinearGradient(0, 0, 0, 1);
    limite.addColorStop(0, rgba(cores.penumbra, .25));
    limite.addColorStop(.075, rgba(cores.penumbra, 0));
    limite.addColorStop(.91, rgba(cores.penumbra, 0));
    limite.addColorStop(1, rgba(cores.penumbra, .22));
    pintarGradiente(ctx, limite);
  }
  ctx.restore();
}

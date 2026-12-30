import type { PoseAvatar } from "../../../avatar/animacaoAvatar.ts";

type Perna = { coxa: [number, number]; canela: [number, number]; ponta: [number, number] };
export type MedidasCorrida = [Perna, Perna];
export const CICLO_CORRIDA = .66;
const APOIO = .39;
const tau = 2 * Math.PI;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const fase = (v: number) => v - Math.floor(v);
const suave = (v: number) => v * v * (3 - 2 * v);
const arco = (v: number) => 16 * v * v * (1 - v) * (1 - v);

export function medirCorrida(juntas: Float32Array, ossos: string[]): MedidasCorrida {
  const vetor = (a: number, b: number): [number, number] => [juntas[3*b+1] - juntas[3*a+1], juntas[3*b+2] - juntas[3*a+2]];
  const perna = (lado: "L" | "R", k: number): Perna => {
    const quadril = ossos.indexOf("upperleg01." + lado), joelho = ossos.indexOf("lowerleg01." + lado), pe = ossos.indexOf("foot." + lado);
    return { coxa: vetor(quadril, joelho), canela: vetor(joelho, pe), ponta: vetor(pe, ossos.length + k) };
  };
  return [perna("L", 0), perna("R", 1)];
}

/** Corre em esteira: pés recuam a velocidade constante durante o apoio; IK resolve coxa e canela pelo alvo do tornozelo. */
export function corridaWilddraw(t: number, medidas: MedidasCorrida): PoseAvatar & { apoio: [boolean, boolean] } {
  const u = fase(t / CICLO_CORRIDA), passo = fase(u * 2) / 2;
  const compr = (p: Perna) => Math.hypot(...p.coxa) + Math.hypot(...p.canela);
  const unidade = (compr(medidas[0]) + compr(medidas[1])) / 2;
  const contato = passo < APOIO;
  const impulso = contato ? 0 : arco((passo - APOIO) / (.5 - APOIO));
  const altura = unidade * (-.064 - .032 * (contato ? arco(passo / APOIO) : 0) + .048 * impulso);
  const onda = Math.sin(tau*u - .62), contrapeso = Math.cos(tau*u);
  const ossos: PoseAvatar["ossos"] = {
    spine04:[.16, -.12*onda, .022*contrapeso],
    spine01:[.065, -.065*onda, -.022*contrapeso],
    neck01:[-.12, .12*onda, 0], head:[-.07, .035*onda, 0],
  };
  const apoio: [boolean, boolean] = [false, false];
  for (const [k, lado] of (["L", "R"] as const).entries()) {
    const p = medidas[k], f = fase(u + k * .5), l1 = Math.hypot(...p.coxa), l2 = Math.hypot(...p.canela);
    const rest1 = Math.atan2(-p.coxa[1], -p.coxa[0]), rest2 = Math.atan2(-p.canela[1], -p.canela[0]);
    const swing = f >= APOIO ? (f - APOIO)/(1 - APOIO) : 0;
    apoio[k] = f < APOIO;
    const frente = unidade * .235, tras = -unidade * .285, dist = frente - tras;
    const z = apoio[k] ? frente - dist * f / APOIO :
      // Hermite: mesma velocidade nas duas fronteiras do apoio, sem troca brusca de direção.
      tras + dist * suave(swing) - (dist * (1-APOIO)/APOIO) * swing*(1-swing)*(1-2*swing);
    // A ponta chega levantada, nivela ao receber o peso e empurra o chão no fim.
    // Fora do chão, a ponta ainda fica para trás antes de voltar a apontar para cima.
    const contatoPe = -.20;
    const extensaoPe = .94;
    const carga = f / APOIO;
    const impulsoPe = apoio[k]
      ? contatoPe*(1-suave(clamp(carga/.24,0,1))) + extensaoPe*suave(clamp((carga-.46)/.54,0,1))
      : extensaoPe + (contatoPe-extensaoPe)*suave(clamp((swing-.17)/.65,0,1));
    const sola = p.ponta[0]*Math.cos(impulsoPe)-p.ponta[1]*Math.sin(impulsoPe);
    const compensarPonta = Math.max(0,p.ponta[0]-sola);
    const lift = apoio[k] ? 0 : unidade * .34 * arco(swing ** .72);
    const y = p.coxa[0] + p.canela[0] + compensarPonta + lift - altura;
    const dz = p.coxa[1] + p.canela[1] + z;
    const d = clamp(Math.hypot(y, dz), Math.abs(l1-l2)+.001, l1+l2-.001);
    const dobrar = Math.acos(clamp((d*d-l1*l1-l2*l2)/(2*l1*l2), -1, 1));
    const a = Math.atan2(-dz,-y) - Math.atan2(l2*Math.sin(dobrar),l1+l2*Math.cos(dobrar));
    const coxa = a-rest1, joelho = a+dobrar-rest2-coxa;
    ossos["upperleg01."+lado] = [coxa,0,0];
    ossos["lowerleg01."+lado] = [joelho,0,0];
    ossos["foot."+lado] = [impulsoPe-a-dobrar+rest2,0,0];
    const braco = Math.cos(tau*f-.48), sinal = k === 0 ? 1 : -1;
    ossos["clavicle."+lado] = [.04*braco,.08*sinal*braco,0];
    ossos["upperarm01."+lado] = [.11+.49*braco,.10*sinal,.045*sinal];
    ossos["lowerarm01."+lado] = [-1.28+.23*braco,0,0];
    ossos["wrist."+lado] = [.035*braco,0,-.045*sinal];
  }
  return { ossos, altura, apoio, aterramento: false };
}

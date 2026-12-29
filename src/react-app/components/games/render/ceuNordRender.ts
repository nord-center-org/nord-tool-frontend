import * as T from "three";
import { Sky } from "three/addons/objects/Sky.js";
import type { NordRender } from "./nordRender.ts";
import type { PresetCor } from "./posNordRender.ts";

/**
 * Luz e céu do NordRender, etapa 15 do plano NordGames: 5 presets procedurais, com o céu pelo shader
 * {@code Sky} do Three.js (espalhamento de Rayleigh e Mie, nuvens procedurais), sol direcional com sombra, luz ambiente de
 * hemisfério e neblina. Nenhuma imagem: tudo sai dos números abaixo. A direção de arte por família
 * (etapa 11) pode ajustar os números sem mudar a função.
 */
export type PresetLuz = "amanhecer" | "meioDia" | "entardecer" | "noite" | "nublado";
export const PRESETS_LUZ_LISTA: readonly PresetLuz[] = ["amanhecer", "meioDia", "entardecer", "noite", "nublado"];

export interface Luz {
  /** Altura do sol em graus sobre o horizonte (negativa à noite) e direção em graus. */
  elevacao: number; azimute: number;
  turbidez: number; rayleigh: number; mie: number; mieG: number;
  /** Cobertura de nuvens do shader (0 a 1). */
  nuvens: number;
  sol: { cor: string; intensidade: number };
  ceuLuz: string; chaoLuz: string; ambiente: number;
  neblina: { cor: string; densidade: number };
  exposicao: number;
  cor: PresetCor;
}

export const PRESETS_LUZ: Readonly<Record<PresetLuz, Luz>> = {
  amanhecer: { nuvens: 0.3, elevacao: 6, azimute: 100, turbidez: 6, rayleigh: 2.6, mie: 0.006, mieG: 0.86, sol: { cor: "#ffd2a1", intensidade: 1.7 }, ceuLuz: "#ffd9c4", chaoLuz: "#3d3a4a", ambiente: 0.55, neblina: { cor: "#e7c3b4", densidade: 0.012 }, exposicao: 0.95, cor: "quente" },
  meioDia: { nuvens: 0.25, elevacao: 62, azimute: 160, turbidez: 2.5, rayleigh: 1.2, mie: 0.004, mieG: 0.8, sol: { cor: "#fff6e6", intensidade: 2.6 }, ceuLuz: "#cfe6ff", chaoLuz: "#5a5240", ambiente: 0.7, neblina: { cor: "#c9def0", densidade: 0.006 }, exposicao: 1, cor: "neutro" },
  entardecer: { nuvens: 0.35, elevacao: 3, azimute: 250, turbidez: 9, rayleigh: 3, mie: 0.009, mieG: 0.9, sol: { cor: "#ff9a5c", intensidade: 1.5 }, ceuLuz: "#ffb48a", chaoLuz: "#2f2638", ambiente: 0.5, neblina: { cor: "#d69a83", densidade: 0.014 }, exposicao: 0.9, cor: "quente" },
  noite: { nuvens: 0.15, elevacao: -6, azimute: 200, turbidez: 1.5, rayleigh: 0.4, mie: 0.002, mieG: 0.7, sol: { cor: "#9fb7ff", intensidade: 0.55 }, ceuLuz: "#3a4a7a", chaoLuz: "#0d1018", ambiente: 0.35, neblina: { cor: "#141a2c", densidade: 0.02 }, exposicao: 0.8, cor: "noturno" },
  nublado: { nuvens: 0.85, elevacao: 35, azimute: 140, turbidez: 18, rayleigh: 0.6, mie: 0.006, mieG: 0.6, sol: { cor: "#e8eaee", intensidade: 1.2 }, ceuLuz: "#d5dbe2", chaoLuz: "#4a4b4c", ambiente: 0.9, neblina: { cor: "#b7bec6", densidade: 0.016 }, exposicao: 0.95, cor: "frio" },
};

/** Direção do sol a partir de elevação e azimute (graus), com Y para cima. Pura, para testar. */
export function direcaoSol(elevacao: number, azimute: number, alvo = new T.Vector3()): T.Vector3 {
  return alvo.setFromSphericalCoords(1, T.MathUtils.degToRad(90 - elevacao), T.MathUtils.degToRad(azimute));
}

export interface LuzECeu { preset: PresetLuz; ceu: Sky; sol: T.DirectionalLight; hemisferio: T.HemisphereLight; destruir(): void }

/**
 * Põe céu, sol, luz de hemisfério e neblina na cena. Com o NordRender, prepara a sombra do sol para uma
 * área de {@code area} e ajusta a exposição. Chamar de novo troca o preset sem duplicar nada.
 */
export function aplicarLuzECeu(cena: T.Scene, preset: PresetLuz, nord?: NordRender, area = 20, distancia = 30): LuzECeu {
  const l = PRESETS_LUZ[preset];
  cena.children.filter(o => o.userData.nordLuzECeu).forEach(o => { cena.remove(o); if (o instanceof Sky) o.dispose(); });
  const ceu = new Sky();
  ceu.scale.setScalar(4500);
  const u = ceu.material.uniforms;
  // No r188 o turbidity saiu: o Three.js pede multiplicar o mieCoefficient por turbidez / 2.
  u.rayleigh.value = l.rayleigh; u.mieCoefficient.value = l.mie * l.turbidez / 2; u.mieDirectionalG.value = l.mieG; u.cloudCoverage.value = l.nuvens;
  const dir = direcaoSol(l.elevacao, l.azimute);
  u.sunPosition.value.copy(dir);
  const sol = new T.DirectionalLight(l.sol.cor, l.sol.intensidade);
  sol.position.copy(dir).multiplyScalar(distancia);
  if (sol.position.y < 4) sol.position.y = 4;
  nord?.sombrear(sol, area);
  const hemisferio = new T.HemisphereLight(l.ceuLuz, l.chaoLuz, l.ambiente);
  for (const o of [ceu, sol, sol.target, hemisferio]) { o.userData.nordLuzECeu = true; cena.add(o); }
  cena.fog = new T.FogExp2(l.neblina.cor, l.neblina.densidade);
  if (nord) nord.renderer.toneMappingExposure = l.exposicao;
  return {
    preset, ceu, sol, hemisferio,
    destruir() {
      for (const o of [ceu, sol, sol.target, hemisferio]) cena.remove(o);
      ceu.dispose(); sol.shadow.map?.dispose(); cena.fog = null;
    },
  };
}

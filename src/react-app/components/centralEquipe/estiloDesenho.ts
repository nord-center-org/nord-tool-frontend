import * as T from "three";
import { OutlineEffect } from "three/addons/effects/OutlineEffect.js";

/** Rampa de luz em quatro faixas: sombra, meia-luz, luz e brilho, como em desenho pintado. */
const rampas = new Map<string, T.DataTexture>();
function rampaDesenho(niveis: number[]) {
  const chave = niveis.join(",");
  let rampa = rampas.get(chave);
  if (rampa) return rampa;
  rampa = new T.DataTexture(new Uint8Array(niveis.flatMap(n => [n, n, n, 255])), niveis.length, 1, T.RGBAFormat);
  // Personagens: transição suave (renderização de animação); cenário: faixas marcadas.
  rampa.minFilter = rampa.magFilter = niveis.length > 4 ? T.LinearFilter : T.NearestFilter;
  rampa.needsUpdate = true;
  rampas.set(chave, rampa);
  return rampa;
}
const CENARIO = [92, 160, 222, 255];
/** Personagens: faixas mais suaves, para não marcar as emendas do rosto e do corpo. */
const PERSONAGEM = [128, 160, 192, 218, 238, 252, 255];

const tinta: [number, number, number] = [.17, .12, .1];
const semContorno = { visible: false };

/**
 * Troca os materiais da cena por sombreamento de desenho (faixas de luz) mantendo cor, textura e transparência.
 * Céu, chão sem fim e peças transparentes ficam sem contorno.
 */
export function aplicarDesenho(raiz: T.Object3D, { contorno = true, suave = false } = {}) {
  const trocas = new Map<T.Material, T.Material>();
  const converter = (m: T.Material, malha: T.Mesh) => {
    if (m instanceof T.MeshToonMaterial) return m;
    if (!(m instanceof T.MeshStandardMaterial)) {
      m.userData.outlineParameters = semContorno;
      return m;
    }
    let novo = trocas.get(m);
    if (!novo) {
      const toon = new T.MeshToonMaterial({
        color: m.color.clone(), map: m.map, gradientMap: rampaDesenho(suave ? PERSONAGEM : CENARIO), transparent: m.transparent, opacity: m.opacity,
        side: m.side, depthWrite: m.depthWrite, emissive: m.emissive.clone(), emissiveIntensity: m.emissiveIntensity,
        bumpMap: m.bumpMap, bumpScale: m.bumpScale * .6, vertexColors: m.vertexColors,
      });
      toon.userData.outlineParameters = m.transparent || !contorno ? semContorno : { thickness: .0042, color: tinta, alpha: 1 };
      if (m instanceof T.MeshPhysicalMaterial) m.dispose();
      trocas.set(m, toon);
      novo = toon;
    }
    const g = malha.geometry;
    if (g instanceof T.PlaneGeometry || g instanceof T.CircleGeometry) {
      const solo = novo.clone();
      solo.userData.outlineParameters = semContorno;
      trocas.set(m, novo);
      return solo;
    }
    return novo;
  };
  raiz.traverse(obj => {
    if (!(obj instanceof T.Mesh)) return;
    obj.material = Array.isArray(obj.material) ? obj.material.map(m => converter(m, obj)) : converter(obj.material, obj);
  });
}

/** Contorno de tinta em volta das formas (casco invertido), usado no lugar de renderer.render. */
export function criarContorno(renderer: T.WebGLRenderer) {
  return new OutlineEffect(renderer, { defaultThickness: .0042, defaultColor: tinta, defaultAlpha: 1 });
}

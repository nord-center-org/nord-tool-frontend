/**
 * Objetos segurados na mão esquerda (a direita fica livre para acenar).
 * Feitos com formas simples do three, posicionados pelo esqueleto da mão já posada:
 * a "pegada" fica entre a palma e os dedos, e o objeto segue o osso do pulso na animação.
 */
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Objeto } from "../../utils/avatarEstudio.ts";

const NOMES_OSSOS = ["wrist.L", "finger2-1.L", "finger3-1.L", "finger5-1.L"] as const;

type Mao = { pegada: T.Vector3; frente: T.Vector3; baixo: T.Vector3; palma: T.Vector3 };

/** Referencial da mão esquerda: baixo = ao longo dos dedos, frente = do mindinho para o indicador, palma = para dentro. */
export function referencialMaoEsquerda(juntas: ArrayLike<number>, ossos: readonly string[]): Mao | undefined {
  const p = NOMES_OSSOS.map(n => ossos.indexOf(n));
  if (p.some(i => i < 0 || 3 * i + 2 >= juntas.length)) return;
  const v = (i: number) => new T.Vector3(juntas[3 * i], juntas[3 * i + 1], juntas[3 * i + 2]);
  const [pulso, indicador, medio, mindinho] = p.map(v);
  const nos = indicador.clone().add(medio).add(mindinho).multiplyScalar(1 / 3);
  const baixo = nos.clone().sub(pulso).normalize();
  const frente = indicador.clone().sub(mindinho);
  frente.addScaledVector(baixo, -frente.dot(baixo)).normalize();
  const palma = new T.Vector3().crossVectors(baixo, frente).normalize();
  // A palma da mão esquerda olha para o corpo (−x).
  if (palma.x > 0) palma.negate();
  const pegada = nos.clone().addScaledVector(baixo, .03).addScaledVector(palma, .006);
  return { pegada, frente, baixo, palma };
}

const mat = (cor: string, roughness = .6, extra: Partial<T.MeshStandardMaterialParameters> = {}) =>
  new T.MeshStandardMaterial({ color: cor, roughness, ...extra });

function peca(grupo: T.Group, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const mesh = new T.Mesh(g, m);
  // z dos parâmetros: negativo = para dentro da mão (contra a palma).
  mesh.position.set(x, y, -z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  grupo.add(mesh);
  return mesh;
}

/**
 * Monta o objeto no espaço local da mão: x = frente, y = para cima (contra os dedos), z = para dentro da palma.
 * A origem é a pegada.
 */
function montarObjeto(tipo: Objeto) {
  const g = new T.Group();
  switch (tipo) {
    case "celular": {
      peca(g, new RoundedBoxGeometry(.074, .152, .009, 3, .006), mat("#1c1e23", .35, { metalness: .2 }), .004, -.035, -.012);
      peca(g, new RoundedBoxGeometry(.066, .142, .001, 2, .0005), mat("#0b0d12", .12), .004, -.035, -.0168);
      peca(g, new RoundedBoxGeometry(.022, .022, .004, 2, .002), mat("#2c2f36", .3), .022, .02, -.006);
      break;
    }
    case "prancheta": {
      peca(g, new RoundedBoxGeometry(.235, .32, .006, 2, .003), mat("#8a6a45", .7), .03, -.14, -.012);
      peca(g, new T.BoxGeometry(.21, .28, .002), mat("#f2f0ea", .9), .03, -.155, -.0165);
      for (let i = 0; i < 6; i++) peca(g, new T.BoxGeometry(.16, .002, .0005), mat("#8d94a3", .9), .025, -.06 - .035 * i, -.018);
      peca(g, new RoundedBoxGeometry(.09, .03, .014, 2, .004), mat("#9ea3ab", .35, { metalness: .7 }), .03, .012, -.016);
      break;
    }
    case "livro": {
      peca(g, new RoundedBoxGeometry(.165, .235, .032, 2, .003), mat("#3c5a7a", .7), .02, -.09, -.02);
      peca(g, new T.BoxGeometry(.155, .229, .028), mat("#efe9da", .95), .026, -.09, -.02);
      peca(g, new T.BoxGeometry(.11, .012, .0005), mat("#d7b36a", .5, { metalness: .4 }), .02, -.04, -.0364);
      break;
    }
    case "caneca": {
      // Segura pela alça: o corpo da caneca fica à frente da mão, em pé.
      const corpo = new T.CylinderGeometry(.041, .039, .096, 28, 1, true);
      peca(g, corpo, mat("#d9d4c7", .38, { side: T.DoubleSide }), .07, -.01, -.006);
      peca(g, new T.CircleGeometry(.039, 24), mat("#d9d4c7", .38), .07, -.058, -.006, Math.PI / 2);
      peca(g, new T.CircleGeometry(.038, 24), mat("#3b2416", .2), .07, .03, -.006, -Math.PI / 2);
      peca(g, new T.TorusGeometry(.024, .0065, 10, 24, Math.PI * 1.1), mat("#d9d4c7", .38), .026, -.01, -.006, 0, 0, Math.PI / 2 - .2);
      break;
    }
    case "garrafa": {
      // Segura pelo gargalo, pendendo ao lado da perna.
      peca(g, new T.CylinderGeometry(.012, .012, .05, 20), mat("#cfe3ea", .12, { transparent: true, opacity: .75 }), 0, .005, -.004);
      peca(g, new T.CylinderGeometry(.0135, .0135, .016, 20), mat("#2b6cb0", .4), 0, .035, -.004);
      peca(g, new T.CylinderGeometry(.012, .034, .045, 24), mat("#cfe3ea", .12, { transparent: true, opacity: .75 }), 0, -.042, -.004);
      peca(g, new T.CylinderGeometry(.034, .033, .17, 24), mat("#cfe3ea", .12, { transparent: true, opacity: .75 }), 0, -.15, -.004);
      peca(g, new T.CylinderGeometry(.0345, .0345, .06, 24, 1, true), mat("#2b6cb0", .55, { side: T.DoubleSide }), 0, -.14, -.004);
      break;
    }
    case "trena": {
      peca(g, new RoundedBoxGeometry(.072, .07, .036, 3, .01), mat("#e3b81e", .45), .01, -.012, -.016);
      peca(g, new T.CylinderGeometry(.018, .018, .037, 20), mat("#2a2b30", .5), .01, -.012, -.016, Math.PI / 2);
      peca(g, new T.BoxGeometry(.012, .008, .022), mat("#2a2b30", .5), .05, -.042, -.016);
      peca(g, new T.BoxGeometry(.004, .016, .03), mat("#9ea3ab", .3, { metalness: .8 }), .058, -.044, -.016);
      break;
    }
    case "capaceteMao": {
      // Capacete de obra seguro pela aba, pendurado, com a copa para fora.
      const copa = new T.SphereGeometry(.105, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      copa.scale(1, .95, 1.18).rotateX(-Math.PI / 2);
      const amarelo = mat("#f2c014", .42);
      peca(g, copa, amarelo, 0, -.12, .028);
      peca(g, new T.TorusGeometry(.108, .007, 8, 40), amarelo, 0, -.12, .028).scale.set(1, 1.18, 1);
      peca(g, new T.TorusGeometry(.098, .004, 6, 40), mat("#3a3a3a", .8), 0, -.12, .02).scale.set(1, 1.18, 1);
      break;
    }
  }
  return g;
}

/** Põe o objeto na mão esquerda do corpo montado. Devolve o grupo, preso ao osso do pulso para a animação. */
export function objetoNaMao(corpo: T.Mesh, tipo: Objeto | undefined, ossos: readonly string[] | undefined) {
  if (!tipo || !ossos) return;
  const juntas = corpo.geometry.userData.esqueleto as ArrayLike<number> | undefined;
  const mao = juntas && referencialMaoEsquerda(juntas, ossos);
  if (!mao) return;
  const grupo = montarObjeto(tipo);
  grupo.name = "objeto:" + tipo;
  // Eixos locais: x = frente, y = contra os dedos, z = para dentro da palma (frente × cima aponta para o corpo).
  // O peso puxa o objeto para baixo: o eixo "cima" fica entre a direção dos dedos e a vertical.
  const cima = mao.baixo.clone().negate().lerp(new T.Vector3(0, 1, 0), .65).normalize();
  const frente = mao.frente.clone().addScaledVector(cima, -mao.frente.dot(cima)).normalize();
  const dentro = new T.Vector3().crossVectors(frente, cima).normalize();
  const base = new T.Matrix4().makeBasis(frente, cima, dentro);
  grupo.matrix.copy(base).setPosition(mao.pegada);
  grupo.matrix.decompose(grupo.position, grupo.quaternion, grupo.scale);
  grupo.userData.osso = "wrist.L";
  return grupo;
}

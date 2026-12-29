import * as T from "three";
import { criarNordRender, type NordRender, type OpcoesNordRender } from "./nordRender.ts";

/**
 * Cena de teste do NordRender: chão, três peças e uma luz com sombra, montados só com {@code criarNordRender}.
 * Serve de prova da etapa 12 e de base para as etapas seguintes do kit (qualidade, pós, luz e céu).
 */
export interface CenaTeste { nord: NordRender; cena: T.Scene; camera: T.PerspectiveCamera; luz: T.DirectionalLight; quadro(largura: number, altura: number, dtMs?: number): boolean; destruir(): void }

export function criarCenaTesteNordRender(opcoes: OpcoesNordRender = {}): CenaTeste | null {
  const nord = criarNordRender(opcoes);
  if (!nord) return null;
  const cena = new T.Scene();
  cena.background = new T.Color("#16202c");
  const camera = new T.PerspectiveCamera(50, 16 / 9, 0.1, 100);
  camera.position.set(6, 5, 8); camera.lookAt(0, 0.6, 0);
  cena.add(new T.HemisphereLight("#cfe3ff", "#3a3226", 0.7));
  const luz = new T.DirectionalLight("#fff1dc", 2.2);
  luz.position.set(5, 9, 4);
  nord.sombrear(luz, 14);
  cena.add(luz);
  const geometrias = [new T.PlaneGeometry(14, 14), new T.BoxGeometry(1.2, 1.2, 1.2), new T.SphereGeometry(0.7, 32, 16), new T.CylinderGeometry(0.5, 0.5, 1.6, 24)];
  const materiais = ["#5d6b5a", "#c46b3c", "#d9c38a", "#4f7fae"].map(cor => new T.MeshStandardMaterial({ color: cor, roughness: 0.75 }));
  const chao = new T.Mesh(geometrias[0], materiais[0]);
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  [[-1.8, 0.6, 0], [0, 0.7, 0.6], [1.8, 0.8, -0.4]].forEach(([x, y, z], i) => {
    const peca = new T.Mesh(geometrias[i + 1], materiais[i + 1]);
    peca.position.set(x, y, z); peca.castShadow = true; peca.receiveShadow = true; cena.add(peca);
  });
  return {
    nord, cena, camera, luz,
    quadro(largura, altura, dtMs) {
      if (nord.ajustar(largura, altura, dtMs)) { camera.aspect = largura / altura; camera.updateProjectionMatrix(); }
      return nord.desenhar(cena, camera);
    },
    destruir() { geometrias.forEach(g => g.dispose()); materiais.forEach(m => m.dispose()); nord.destruir(); },
  };
}

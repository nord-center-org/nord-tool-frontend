import * as THREE from "three";

/**
 * Modelos procedurais do Apex Run (sem arquivos de modelo ou imagem): carros por perfil lateral extrudado,
 * rodas com aro, faróis/lanternas e a decoração da cidade (janelas, calçadas, faixas, postes e árvores).
 * Medidas em metros do jogo: o carro ocupa ~2,4 × 1,3 (frente para +x), como a colisão do motor.
 */

export const MODELOS_CARRO = [
  { id: "esportivo", nome: "Esportivo" },
  { id: "muscle", nome: "Muscle" },
  { id: "picape", nome: "Picape" },
  { id: "buggy", nome: "Buggy" },
  { id: "hatch", nome: "Hatch" },
] as const;
export type ModeloCarro = (typeof MODELOS_CARRO)[number]["id"];

type Guardar = <T extends { dispose(): void }>(x: T) => T;

/** Perfil lateral (x para a frente, y para cima) extrudado na largura e centrado. */
function carroceria(pontos: [number, number][], largura: number, guardar: Guardar) {
  const forma = new THREE.Shape(pontos.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(forma, { depth: largura, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -largura / 2);
  g.computeVertexNormals();
  return guardar(g);
}

export function criarFabricaCarros(guardar: Guardar) {
  const matPneu = guardar(new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.9 }));
  const matAro = guardar(new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.3, metalness: 0.8 }));
  const matVidro = guardar(new THREE.MeshStandardMaterial({ color: "#0b1220", roughness: 0.1, metalness: 0.6 }));
  const matFarol = guardar(new THREE.MeshStandardMaterial({ color: "#fef9c3", emissive: "#fde68a", emissiveIntensity: 1.2 }));
  const matLanterna = guardar(new THREE.MeshStandardMaterial({ color: "#7f1d1d", emissive: "#ef4444", emissiveIntensity: 1 }));
  const matEscuro = guardar(new THREE.MeshStandardMaterial({ color: "#1f2937", roughness: 0.6, metalness: 0.3 }));
  const geoPneu = guardar(new THREE.CylinderGeometry(0.34, 0.34, 0.26, 16)).rotateX(Math.PI / 2);
  const geoPneuGrande = guardar(new THREE.CylinderGeometry(0.46, 0.46, 0.34, 16)).rotateX(Math.PI / 2);
  const geoAro = guardar(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 10)).rotateX(Math.PI / 2);
  const geoAroGrande = guardar(new THREE.CylinderGeometry(0.24, 0.24, 0.36, 10)).rotateX(Math.PI / 2);
  const geoFarol = guardar(new THREE.BoxGeometry(0.06, 0.12, 0.26));
  const geoCaixa = guardar(new THREE.BoxGeometry(1, 1, 1));

  // Perfis laterais de cada modelo (frente em +x).
  const perfis: Record<ModeloCarro, { corpo: [number, number][]; vidro: [number, number][] | null; largura: number; eixo: number; rodaGrande?: boolean }> = {
    esportivo: {
      corpo: [[-1.25, 0.25], [1.3, 0.25], [1.32, 0.42], [0.6, 0.62], [-1.0, 0.7], [-1.25, 0.66]],
      vidro: [[0.55, 0.62], [-0.05, 0.98], [-0.75, 0.96], [-0.95, 0.7]], largura: 1.2, eixo: 0.82,
    },
    muscle: {
      corpo: [[-1.3, 0.28], [1.32, 0.28], [1.34, 0.72], [0.4, 0.76], [-1.3, 0.78]],
      vidro: [[0.38, 0.76], [0.05, 1.14], [-0.7, 1.14], [-0.95, 0.78]], largura: 1.3, eixo: 0.86,
    },
    picape: {
      corpo: [[-1.35, 0.32], [1.3, 0.32], [1.32, 0.86], [0.6, 0.9], [0.55, 0.9], [-1.35, 0.9]],
      vidro: [[0.55, 0.9], [0.35, 1.38], [-0.3, 1.38], [-0.35, 0.9]], largura: 1.32, eixo: 0.88, rodaGrande: true,
    },
    buggy: {
      corpo: [[-1.0, 0.36], [1.15, 0.36], [1.2, 0.56], [0.5, 0.66], [-1.0, 0.62]],
      vidro: null, largura: 1.1, eixo: 0.78, rodaGrande: true,
    },
    hatch: {
      corpo: [[-1.0, 0.27], [1.12, 0.27], [1.15, 0.6], [0.55, 0.7], [-1.0, 0.74]],
      vidro: [[0.55, 0.7], [0.15, 1.2], [-0.9, 1.2], [-1.0, 0.74]], largura: 1.26, eixo: 0.72,
    },
  };
  const geos = new Map<ModeloCarro, { corpo: THREE.BufferGeometry; vidro: THREE.BufferGeometry | null }>();
  const geometrias = (m: ModeloCarro) => {
    let g = geos.get(m);
    if (!g) {
      const p = perfis[m];
      g = { corpo: carroceria(p.corpo, p.largura, guardar), vidro: p.vidro ? carroceria(p.vidro, p.largura - 0.14, guardar) : null };
      geos.set(m, g);
    }
    return g;
  };

  /** Monta o carro; `pintura` é o material da lataria (cor do jogador, viatura ou sucata). */
  function montar(modelo: ModeloCarro, pintura: THREE.Material): THREE.Group {
    const p = perfis[modelo], g = geometrias(modelo), grupo = new THREE.Group();
    grupo.add(new THREE.Mesh(g.corpo, pintura));
    if (g.vidro) grupo.add(new THREE.Mesh(g.vidro, matVidro));
    const grande = !!p.rodaGrande;
    const meia = p.largura / 2 + 0.04, y = grande ? 0.46 : 0.34;
    for (const sx of [p.eixo, -p.eixo]) for (const sz of [meia, -meia]) {
      const pneu = new THREE.Mesh(grande ? geoPneuGrande : geoPneu, matPneu); pneu.position.set(sx, y, sz);
      const aro = new THREE.Mesh(grande ? geoAroGrande : geoAro, matAro); aro.position.set(sx, y, sz + Math.sign(sz) * 0.02);
      grupo.add(pneu, aro);
    }
    const frente = Math.max(...p.corpo.map(([x]) => x)) + 0.03, tras = Math.min(...p.corpo.map(([x]) => x)) - 0.03;
    for (const sz of [p.largura * 0.32, -p.largura * 0.32]) {
      const f = new THREE.Mesh(geoFarol, matFarol); f.position.set(frente, grande ? 0.62 : 0.42, sz);
      const l = new THREE.Mesh(geoFarol, matLanterna); l.position.set(tras, grande ? 0.66 : 0.5, sz);
      grupo.add(f, l);
    }
    if (modelo === "esportivo") {
      // Aerofólio traseiro.
      const asa = new THREE.Mesh(geoCaixa, matEscuro); asa.scale.set(0.3, 0.05, 1.2); asa.position.set(-1.12, 0.98, 0);
      for (const sz of [0.4, -0.4]) { const s = new THREE.Mesh(geoCaixa, matEscuro); s.scale.set(0.08, 0.28, 0.06); s.position.set(-1.1, 0.82, sz); grupo.add(s); }
      grupo.add(asa);
    } else if (modelo === "muscle") {
      // Entrada de ar no capô e faixas.
      const tomada = new THREE.Mesh(geoCaixa, matEscuro); tomada.scale.set(0.5, 0.12, 0.42); tomada.position.set(0.85, 0.82, 0);
      grupo.add(tomada);
    } else if (modelo === "picape") {
      // Caçamba aberta.
      const fundo = new THREE.Mesh(geoCaixa, matEscuro); fundo.scale.set(1.75, 0.04, 1.2); fundo.position.set(-0.45, 0.92, 0);
      grupo.add(fundo);
    } else if (modelo === "buggy") {
      // Santo antônio e banco.
      for (const sz of [0.42, -0.42]) {
        const a = new THREE.Mesh(geoCaixa, matEscuro); a.scale.set(0.07, 0.75, 0.07); a.position.set(-0.35, 0.98, sz);
        const b = new THREE.Mesh(geoCaixa, matEscuro); b.scale.set(0.9, 0.07, 0.07); b.position.set(0.05, 1.33, sz); b.rotation.z = -0.35;
        grupo.add(a, b);
      }
      const topo = new THREE.Mesh(geoCaixa, matEscuro); topo.scale.set(0.07, 0.07, 0.9); topo.position.set(-0.35, 1.35, 0);
      const banco = new THREE.Mesh(geoCaixa, matEscuro); banco.scale.set(0.45, 0.35, 0.8); banco.position.set(-0.3, 0.82, 0);
      grupo.add(topo, banco);
    }
    grupo.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    return grupo;
  }
  return { montar };
}

/** Textura de fachada gerada em código: janelas acesas ou apagadas sobre a cor do prédio. */
export function texturaFachada(cor: string, noite: boolean, semente: number, guardar: Guardar) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = cor; g.fillRect(0, 0, 64, 128);
  let s = semente >>> 0 || 1;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let y = 6; y < 124; y += 14) for (let x = 5; x < 60; x += 14) {
    const acesa = rnd() < (noite ? 0.55 : 0.15);
    g.fillStyle = acesa ? (noite ? "#fde68a" : "#e0f2fe") : "rgba(15,23,42,.55)";
    g.fillRect(x, y, 9, 9);
  }
  g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 0, 64, 3);
  const t = guardar(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}

/** Caixa com UV proporcional ao tamanho (as janelas não esticam em prédios largos ou altos). */
export function geometriaPredio(lx: number, alt: number, lz: number) {
  const g = new THREE.BoxGeometry(lx, alt, lz);
  const uv = g.attributes.uv as THREE.BufferAttribute, n = g.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (ny > 0.5) continue;
    const largura = nx > 0.5 ? lz : lx;
    uv.setXY(i, uv.getX(i) * largura / 5, uv.getY(i) * alt / 10);
  }
  uv.needsUpdate = true;
  return g;
}

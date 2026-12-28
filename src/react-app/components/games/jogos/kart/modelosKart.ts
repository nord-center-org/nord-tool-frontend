import * as THREE from "three";

/**
 * Karts procedurais do Nord Kart no estilo da capa (sem arquivos de modelo): chassi tubular baixo, pneus slick largos
 * (traseiros maiores), carenagem frontal com faixa, pontões laterais, motor exposto com escapamento e piloto de
 * macacão e capacete com viseira escura. O desempenho de cada modelo fica em DESEMPENHO_KART (regras). Frente para +x; ~2,3 × 1,5.
 */
export const MODELOS_KART = [
  { id: "classico", nome: "Clássico" },
  { id: "foguete", nome: "Foguete" },
  { id: "fera", nome: "Fera" },
  { id: "raio", nome: "Raio" },
  { id: "bolha", nome: "Bolha" },
] as const;
export type ModeloKart = (typeof MODELOS_KART)[number]["id"];

type Guardar = <T extends { dispose(): void }>(x: T) => T;

/** Perfil lateral extrudado na largura (frente em +x), centrado em z. */
function perfil(pontos: [number, number][], largura: number, chanfro: number) {
  const forma = new THREE.Shape(pontos.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(forma, { depth: largura, bevelEnabled: true, bevelThickness: chanfro, bevelSize: chanfro, bevelSegments: 3, steps: 1, curveSegments: 8 });
  g.translate(0, 0, -largura / 2);
  g.computeVertexNormals();
  return g;
}

export function criarFabricaKarts(guardar: Guardar) {
  const caixa = guardar(new THREE.BoxGeometry(1, 1, 1));
  const tubo = guardar(new THREE.CylinderGeometry(1, 1, 1, 8));
  const roda = guardar(new THREE.CylinderGeometry(1, 1, 1, 24));
  const cone = guardar(new THREE.ConeGeometry(1, 1, 12));
  const esfera = guardar(new THREE.SphereGeometry(1, 20, 14));
  const viseiraGeo = guardar(new THREE.SphereGeometry(1.02, 20, 10, Math.PI * 0.58, Math.PI * 0.84, Math.PI * 0.3, Math.PI * 0.32));
  const matPneu = guardar(new THREE.MeshStandardMaterial({ color: "#16181d", roughness: 0.75 }));
  const matFlanco = guardar(new THREE.MeshStandardMaterial({ color: "#2a2d35", roughness: 0.6 }));
  const matAro = guardar(new THREE.MeshStandardMaterial({ color: "#9ca3af", roughness: 0.3, metalness: 0.9 }));
  const matChassi = guardar(new THREE.MeshStandardMaterial({ color: "#3f444e", roughness: 0.35, metalness: 0.8 }));
  const matPreto = guardar(new THREE.MeshStandardMaterial({ color: "#16181d", roughness: 0.55 }));
  const matMotor = guardar(new THREE.MeshStandardMaterial({ color: "#6b7280", roughness: 0.4, metalness: 0.7 }));
  const matCromo = guardar(new THREE.MeshStandardMaterial({ color: "#d1d5db", roughness: 0.15, metalness: 1 }));
  const matFaixa = guardar(new THREE.MeshStandardMaterial({ color: "#f97316", roughness: 0.35, metalness: 0.2 }));
  const matBranco = guardar(new THREE.MeshStandardMaterial({ color: "#e5e7eb", roughness: 0.4 }));
  const matMacacao = guardar(new THREE.MeshStandardMaterial({ color: "#1f2937", roughness: 0.7 }));
  const matLuva = guardar(new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.8 }));
  const matViseira = guardar(new THREE.MeshStandardMaterial({ color: "#0b0f19", roughness: 0.05, metalness: 0.9 }));
  const matFogo = guardar(new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.9 }));

  // Carenagens (perfis laterais).
  const nariz = {
    classico: guardar(perfil([[0.35, 0.16], [1.18, 0.14], [1.22, 0.3], [0.95, 0.42], [0.35, 0.5]], 0.95, 0.06)),
    foguete: guardar(perfil([[0.35, 0.16], [1.3, 0.16], [1.32, 0.24], [0.85, 0.44], [0.35, 0.52]], 0.85, 0.06)),
    fera: guardar(perfil([[0.3, 0.2], [1.12, 0.18], [1.18, 0.42], [0.85, 0.56], [0.3, 0.58]], 1.05, 0.07)),
    raio: guardar(perfil([[0.35, 0.14], [1.36, 0.12], [1.38, 0.2], [0.8, 0.36], [0.35, 0.44]], 0.75, 0.05)),
    bolha: guardar(perfil([[0.35, 0.16], [1.08, 0.16], [1.16, 0.34], [1.0, 0.5], [0.35, 0.54]], 1.0, 0.14)),
  } satisfies Record<ModeloKart, THREE.BufferGeometry>;
  const pontao = guardar(perfil([[-0.45, 0.14], [0.55, 0.14], [0.6, 0.26], [0.35, 0.36], [-0.45, 0.34]], 0.3, 0.05));
  const pontaoRedondo = guardar(perfil([[-0.45, 0.14], [0.55, 0.14], [0.62, 0.28], [0.35, 0.4], [-0.45, 0.38]], 0.32, 0.12));

  const peca = (g: THREE.BufferGeometry, m: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number) => {
    const p = new THREE.Mesh(g, m); p.scale.set(sx, sy, sz); p.position.set(x, y, z); return p;
  };
  /** Barra entre dois pontos (tubos do chassi). */
  const barra = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
    const d = b.clone().sub(a), p = new THREE.Mesh(tubo, m);
    p.scale.set(r, d.length(), r);
    p.position.copy(a).addScaledVector(d, 0.5);
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return p;
  };
  /** Pneu slick com flanco e aro (eixo em z). */
  const pneu = (x: number, z: number, r: number, larg: number) => {
    const g = new THREE.Group();
    const p = new THREE.Mesh(roda, matPneu); p.rotation.x = Math.PI / 2; p.scale.set(r, larg, r); g.add(p);
    const lado = Math.sign(z);
    const f = new THREE.Mesh(roda, matFlanco); f.rotation.x = Math.PI / 2; f.scale.set(r * 0.82, 0.02, r * 0.82); f.position.z = lado * larg / 2; g.add(f);
    const a = new THREE.Mesh(roda, matAro); a.rotation.x = Math.PI / 2; a.scale.set(r * 0.5, 0.03, r * 0.5); a.position.z = lado * (larg / 2 + 0.005); g.add(a);
    const cubo = new THREE.Mesh(roda, matCromo); cubo.rotation.x = Math.PI / 2; cubo.scale.set(r * 0.16, 0.05, r * 0.16); cubo.position.z = lado * (larg / 2 + 0.02); g.add(cubo);
    g.position.set(x, r, z);
    return g;
  };

  /** Piloto sentado: macacão, braços ao volante e capacete na cor da vaga com viseira e faixa. */
  function piloto(pintura: THREE.Material) {
    const g = new THREE.Group();
    g.add(peca(esfera, matMacacao, 0.26, 0.34, 0.3, -0.42, 0.68, 0));
    g.add(peca(esfera, matMacacao, 0.2, 0.12, 0.26, -0.18, 0.42, 0.13));
    g.add(peca(esfera, matMacacao, 0.2, 0.12, 0.26, -0.18, 0.42, -0.13));
    for (const s of [1, -1]) {
      g.add(barra(new THREE.Vector3(-0.38, 0.86, 0.24 * s), new THREE.Vector3(-0.05, 0.7, 0.2 * s), 0.07, matMacacao));
      g.add(barra(new THREE.Vector3(-0.05, 0.7, 0.2 * s), new THREE.Vector3(0.12, 0.74, 0.14 * s), 0.06, matMacacao));
      g.add(peca(esfera, matLuva, 0.07, 0.07, 0.07, 0.14, 0.74, 0.13 * s));
    }
    const capacete = new THREE.Group();
    capacete.position.set(-0.4, 1.14, 0);
    capacete.add(peca(esfera, pintura, 0.22, 0.22, 0.21, 0, 0, 0));
    const vis = new THREE.Mesh(viseiraGeo, matViseira); vis.scale.setScalar(0.22); capacete.add(vis);
    capacete.add(peca(esfera, matFaixa, 0.225, 0.04, 0.05, 0, 0.12, 0));
    capacete.add(peca(esfera, matMacacao, 0.12, 0.08, 0.12, -0.02, -0.2, 0));
    g.add(capacete);
    return { g, capacete };
  }

  /** Monta o kart com a pintura da vaga; devolve o grupo, as chamas do escapamento (turbo) e o capacete. */
  function montar(modelo: ModeloKart, pintura: THREE.Material, detalhe: THREE.Material) {
    const g = new THREE.Group();
    const chamas: THREE.Mesh[] = [];
    const grande = modelo === "fera";
    const rT = grande ? 0.4 : 0.34, rF = grande ? 0.33 : 0.27, lT = grande ? 0.46 : 0.4, lF = grande ? 0.34 : 0.28;
    const eixoT = -0.78, eixoF = modelo === "raio" ? 0.92 : 0.8, bitola = 0.72;

    // Chassi tubular: quadro, travessas e para-choque traseiro.
    const y0 = 0.17, v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    for (const s of [1, -1]) {
      g.add(barra(v(-0.95, y0, 0.42 * s), v(0.95, y0, 0.32 * s), 0.035, matChassi));
      g.add(barra(v(0.95, y0, 0.32 * s), v(1.12, y0 + 0.05, 0.22 * s), 0.03, matChassi));
    }
    for (const x of [-0.95, -0.2, 0.6]) g.add(barra(v(x, y0, 0.42), v(x, y0, -0.42), 0.03, matChassi));
    g.add(barra(v(-1.15, 0.3, 0.6), v(-1.15, 0.3, -0.6), 0.04, matChassi));
    for (const s of [1, -1]) g.add(barra(v(-0.95, y0, 0.4 * s), v(-1.15, 0.3, 0.58 * s), 0.035, matChassi));
    g.add(barra(v(eixoT, rT, bitola + 0.05), v(eixoT, rT, -bitola - 0.05), 0.04, matCromo));
    g.add(peca(caixa, matPreto, 1.5, 0.03, 0.72, -0.05, y0 + 0.02, 0));

    // Pneus.
    for (const s of [1, -1]) {
      g.add(pneu(eixoT, bitola * s + 0.02 * s, rT, lT));
      g.add(pneu(eixoF, (bitola - 0.06) * s, rF, lF));
    }

    // Carenagem frontal, faixa, pontões e spoiler dianteiro.
    const n = new THREE.Mesh(nariz[modelo], pintura); g.add(n);
    const faixa = new THREE.Mesh(nariz[modelo], matFaixa); faixa.scale.set(1, 1.02, 0.22); faixa.position.set(0.02, 0.005, 0.18); g.add(faixa);
    const faixa2 = faixa.clone(); faixa2.position.z = -0.18; faixa2.scale.z = 0.08; faixa2.material = matBranco; g.add(faixa2);
    g.add(peca(caixa, detalhe, 0.16, 0.12, 1.3, 1.2, 0.16, 0));
    for (const s of [1, -1]) {
      const p = new THREE.Mesh(modelo === "bolha" ? pontaoRedondo : pontao, pintura); p.position.set(-0.05, 0, 0.62 * s); g.add(p);
      const f = new THREE.Mesh(caixa, matFaixa); f.scale.set(0.7, 0.05, 0.31); f.position.set(0.05, 0.33, 0.62 * s); g.add(f);
    }
    // Banco, coluna e volante.
    const banco = peca(caixa, matPreto, 0.36, 0.5, 0.5, -0.5, 0.48, 0); banco.rotation.z = 0.3; g.add(banco);
    g.add(barra(v(0.55, 0.32, 0), v(0.2, 0.76, 0), 0.025, matChassi));
    const volante = new THREE.Mesh(guardarVolante(), matPreto); volante.position.set(0.18, 0.78, 0); volante.rotation.set(0, Math.PI / 2, 0); volante.rotateX(-0.9); g.add(volante);

    // Motor exposto à direita do banco, escapamento e (no Foguete) asa traseira.
    g.add(peca(caixa, matMotor, 0.36, 0.34, 0.3, -0.82, 0.48, -0.42));
    for (let k = 0; k < 4; k++) g.add(peca(caixa, matChassi, 0.37, 0.025, 0.31, -0.82, 0.38 + k * 0.07, -0.42));
    g.add(peca(roda, matPreto, 0.1, 0.12, 0.1, -0.82, 0.7, -0.42));
    const saida = barra(v(-0.9, 0.42, -0.25), v(-1.22, 0.42, -0.18), 0.05, matCromo); g.add(saida);
    const chama = peca(cone, matFogo, 0.09, 0.45, 0.09, -1.45, 0.42, -0.18); chama.rotation.z = Math.PI / 2; chama.visible = false; g.add(chama); chamas.push(chama);
    if (modelo === "foguete" || modelo === "raio") {
      g.add(peca(caixa, detalhe, 0.3, 0.04, 1.35, -1.12, 0.95, 0));
      for (const s of [1, -1]) g.add(barra(v(-1.0, 0.35, 0.45 * s), v(-1.1, 0.93, 0.5 * s), 0.025, matChassi));
    }
    if (modelo === "fera") for (const s of [1, -1]) g.add(barra(v(-0.62, 0.45, 0.32 * s), v(-0.62, 1.3, 0.3 * s), 0.035, matCromo));
    if (modelo === "fera") g.add(barra(v(-0.62, 1.3, 0.3), v(-0.62, 1.3, -0.3), 0.035, matCromo));

    const p = piloto(pintura);
    g.add(p.g);
    return { g, chamas, capacete: p.capacete };
  }

  let volanteGeo: THREE.TorusGeometry | null = null;
  function guardarVolante() { return volanteGeo ??= guardar(new THREE.TorusGeometry(0.15, 0.025, 6, 16)); }

  return { montar };
}

/** Textura de faixa de turbo: setas que andam (offset animado pelo motor). */
export function texturaFaixa(guardar: Guardar) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0e7490"; g.fillRect(0, 0, 64, 64);
  g.fillStyle = "#67e8f9";
  for (const y of [0, 32]) { g.beginPath(); g.moveTo(8, y + 26); g.lineTo(32, y + 6); g.lineTo(56, y + 26); g.lineTo(56, y + 32); g.lineTo(32, y + 14); g.lineTo(8, y + 32); g.closePath(); g.fill(); }
  const t = guardar(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Bandeira quadriculada da largada. */
export function texturaXadrez(guardar: Guardar) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 16;
  const g = c.getContext("2d")!;
  for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? "#0f172a" : "#f8fafc"; g.fillRect(x * 8, y * 8, 8, 8); }
  const t = guardar(new THREE.CanvasTexture(c));
  t.magFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Céu em degradê (cúpula com cor por vértice): topo, meio e horizonte. */
export function ceuDegrade(cores: [string, string, string], raio: number, guardar: Guardar) {
  const g = guardar(new THREE.SphereGeometry(raio, 32, 16));
  const pos = g.attributes.position as THREE.BufferAttribute, c = new Float32Array(pos.count * 3);
  const [topo, meio, horiz] = cores.map(x => new THREE.Color(x)), cor = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i) / raio;
    if (h > 0.25) cor.copy(meio).lerp(topo, Math.min(1, (h - 0.25) / 0.6)); else cor.copy(horiz).lerp(meio, Math.max(0, (h + 0.05) / 0.3));
    c.set([cor.r, cor.g, cor.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return new THREE.Mesh(g, guardar(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
}

import * as THREE from "three";
import { pistaDe, PISTAS_KART_IDS, LARGURA_PISTA, LARGURA_RAMPA, pontoDoLooping, projetar, type Pista, type PistaKart, type Armadilha } from "../../../../utils/games/kartNatalPistas.ts";
import { RAIO_ARENA, type ModoKart } from "../../../../utils/games/kartNatalEstado.ts";
import { criarRuido } from "../../../../utils/games/ruido.ts";
import { PISTAS_KART, texturaAsfalto, suave } from "./kartNatalTema.ts";
import { ceuDegrade, texturaFaixa, texturaXadrez } from "./modelosKart.ts";

/** Recursos de pista isolados por corrida; a geometria de Natal é preservada. */
export function criarCenarioKartNatal(cena: THREE.Scene, modo: ModoKart, pistaInicial: PistaKart, guardar: <T extends { dispose(): void }>(x: T) => T) {
  // ------------------------------------------------------------ cenário (refeito ao trocar de pista)
  const grupoPista = new THREE.Group();
  cena.add(grupoPista);
  let descartaveisPista: { dispose(): void }[] = [];
  const daPista = <T extends { dispose(): void }>(x: T) => { descartaveisPista.push(x); return x; };
  let pistaAtual: PistaKart = pistaInicial, pistaMontada: PistaKart | null = null;
  let P: Pista = pistaDe(pistaAtual), N = P.pontos.length;
  let centro = new THREE.Vector3(), extensao = RAIO_ARENA * 2;
  const faixas: THREE.Texture[] = [];
  const bandeiras: THREE.Object3D[] = [];
  let liquido: THREE.Mesh | null = null;
  /** Armadilhas animadas: obstáculos que andam, gêiseres e o brilho da lava. */
  const moveis: { obj: THREE.Object3D; a: Extract<Armadilha, { tipo: "movel" }>; gira: number }[] = [];
  const geiseres: { coluna: THREE.Mesh; bolhas: THREE.Mesh; a: Extract<Armadilha, { tipo: "geiser" }>; x: number; z: number; y: number }[] = [];
  const brilhos: THREE.MeshStandardMaterial[] = [];
  const geoUm = guardar(new THREE.BoxGeometry(1, 1, 1));

  const maisPerto = (x: number, z: number) => {
    let melhor = 0, md = Infinity;
    for (let i = 0; i < N; i++) { const p = P.pontos[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < md) { md = d; melhor = i; } }
    return { i: melhor, d: Math.sqrt(md) };
  };
  const noFosso = (i: number) => !!P.rampa && i >= P.rampa.buraco0 && i < P.rampa.buraco1;

  function montarCenario(id: PistaKart) {
    grupoPista.clear();
    descartaveisPista.forEach(d => d.dispose());
    descartaveisPista = [];
    faixas.length = 0; bandeiras.length = 0; liquido = null; moveis.length = 0; geiseres.length = 0; brilhos.length = 0;
    pistaAtual = id; pistaMontada = id;
    P = pistaDe(id); N = P.pontos.length;
    const tema = PISTAS_KART[id];
    let semente = 7 + PISTAS_KART_IDS.indexOf(id) * 131;
    const aleat = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
    const add = (...o: THREE.Object3D[]) => grupoPista.add(...o);

    // Céu, névoa, luzes e estrelas.
    cena.background = new THREE.Color(tema.ceu[2]);
    cena.fog = new THREE.Fog(tema.ceu[2], 140, 520);
    add(ceuDegrade(tema.ceu, 700, daPista));
    add(new THREE.HemisphereLight(tema.ambiente[0], tema.ambiente[1], tema.noite ? 1.8 : 1.2));
    const sol = new THREE.DirectionalLight(tema.sol, tema.luz);
    sol.position.set(-60, 45, -80);
    // Luz de preenchimento do lado oposto ao sol: o kart visto pela câmera de perseguição não fica em silhueta.
    const preenche = new THREE.DirectionalLight(tema.noite ? "#c7d2fe" : "#fff4e6", tema.noite ? 1.3 : 0.9);
    preenche.position.set(50, 60, 70);
    add(sol, preenche);
    if (tema.estrelas) {
      const pos: number[] = [];
      for (let k = 0; k < 900; k++) { const a = aleat() * Math.PI * 2, b = aleat() * 0.45 + 0.08, r = 600; pos.push(Math.cos(a) * Math.cos(b * Math.PI) * r, Math.sin(b * Math.PI) * r, Math.sin(a) * Math.cos(b * Math.PI) * r); }
      const g = daPista(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      add(new THREE.Points(g, daPista(new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false }))));
    }

    if (modo !== "gp") {
      centro = new THREE.Vector3(); extensao = RAIO_ARENA * 2.4;
      const chao = new THREE.Mesh(daPista(new THREE.CircleGeometry(160, 48)), daPista(new THREE.MeshStandardMaterial({ color: tema.chao[0], roughness: 1 })));
      chao.rotation.x = -Math.PI / 2;
      const tex = daPista(texturaAsfalto(tema.asfalto, 11)); tex.repeat.set(6, 6);
      const piso = new THREE.Mesh(daPista(new THREE.CircleGeometry(RAIO_ARENA, 64)), daPista(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })));
      piso.rotation.x = -Math.PI / 2; piso.position.y = 0.03;
      add(chao, piso);
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2, m = new THREE.Mesh(geoUm, daPista(new THREE.MeshStandardMaterial({ color: tema.barreira[k % 3], roughness: 0.5, emissive: tema.noite ? tema.barreira[k % 3] : "#000000", emissiveIntensity: tema.noite ? 0.4 : 0 })));
        m.scale.set(0.5, 1, (Math.PI * 2 * RAIO_ARENA) / 48); m.position.set(Math.cos(a) * (RAIO_ARENA + 0.4), 0.5, Math.sin(a) * (RAIO_ARENA + 0.4)); m.rotation.y = -a;
        add(m);
      }
      return;
    }

    const xs = P.pontos.map(p => p.x), zs = P.pontos.map(p => p.z);
    const [minX, maxX, minZ, maxZ] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
    centro = new THREE.Vector3((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    extensao = Math.max(maxX - minX, maxZ - minZ) + 20;
    const meia = LARGURA_PISTA / 2;

    // Terreno: acompanha a pista perto dela; longe, morros e baixadas de ruído (com água ou lava); cânion no fosso.
    const morro = criarRuido(semente, 0.012, 4), detalhe = criarRuido(semente + 3, 0.09, 2);
    const alturaTerreno = (x: number, z: number) => {
      const { i, d } = maisPerto(x, z);
      if (noFosso(i) && d < 26) return -14 * (1 - suave(20, 26, d));
      const perto = P.alturas[i] * (1 - suave(5.5, 28, d)) - (d < 5.6 ? 0.25 : 0);
      const longe = morro(x, z) * 9 + 1.5;
      return perto * (1 - suave(14, 45, d)) + longe * suave(14, 45, d) * suave(10, 30, d);
    };
    const lado = extensao + 200, seg = 170;
    const geoTerreno = daPista(new THREE.PlaneGeometry(lado, lado, seg, seg));
    geoTerreno.rotateX(-Math.PI / 2);
    geoTerreno.translate(centro.x, 0, centro.z);
    const pos = geoTerreno.attributes.position as THREE.BufferAttribute;
    const cores = new Float32Array(pos.count * 3);
    const c1 = new THREE.Color(tema.chao[0]), c2 = new THREE.Color(tema.chao[1]), pedra = new THREE.Color(tema.montanha), branca = new THREE.Color("#f8fafc"), cor = new THREE.Color();
    for (let k = 0; k < pos.count; k++) {
      const x = pos.getX(k), z = pos.getZ(k), y = alturaTerreno(x, z);
      pos.setY(k, y);
      cor.copy(c1).lerp(c2, detalhe(x, z) * 0.5 + 0.5);
      if (y < -1) cor.lerp(pedra, Math.min(1, -y / 6));
      if (y > 6) cor.lerp(tema.neveNoTopo ? branca : pedra, Math.min(1, (y - 6) / 4));
      cores.set([cor.r, cor.g, cor.b], k * 3);
    }
    geoTerreno.setAttribute("color", new THREE.BufferAttribute(cores, 3));
    geoTerreno.computeVertexNormals();
    add(new THREE.Mesh(geoTerreno, daPista(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }))));
    if (tema.liquido) {
      liquido = new THREE.Mesh(daPista(new THREE.PlaneGeometry(lado, lado)), daPista(new THREE.MeshStandardMaterial({ color: tema.liquido.cor, roughness: 0.15, metalness: 0.3, transparent: true, opacity: 0.88, emissive: tema.liquido.cor, emissiveIntensity: tema.liquido.brilho })));
      liquido.rotation.x = -Math.PI / 2; liquido.position.set(centro.x, -1.6, centro.z);
      add(liquido);
    }

    // Montanhas no horizonte (cones irregulares; neve no topo quando o tema pede).
    const matMontanha = daPista(new THREE.MeshStandardMaterial({ color: tema.montanha, roughness: 1, flatShading: true }));
    const matNeve = daPista(new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.9, flatShading: true }));
    const rugas = criarRuido(semente + 9, 0.08, 2);
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2 + aleat() * 0.2, dist = extensao * 0.6 + 140 + aleat() * 80;
      const alt = 50 + aleat() * 70, raio = 35 + aleat() * 35;
      const g = daPista(new THREE.ConeGeometry(raio, alt, 9, 4));
      const pp = g.attributes.position as THREE.BufferAttribute;
      for (let v = 0; v < pp.count; v++) { const f = 1 + rugas(pp.getX(v) + k * 50, pp.getZ(v) + pp.getY(v)) * 0.25; if (pp.getY(v) < alt / 2 - 0.1) { pp.setX(v, pp.getX(v) * f); pp.setZ(v, pp.getZ(v) * f); } }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, matMontanha); m.position.set(centro.x + Math.cos(a) * dist, alt / 2 - 6, centro.z + Math.sin(a) * dist);
      add(m);
      if (tema.neveNoTopo) { const t = new THREE.Mesh(daPista(new THREE.ConeGeometry(raio * 0.32, alt * 0.32, 9)), matNeve); t.position.set(m.position.x, m.position.y + alt * 0.34, m.position.z); add(t); }
    }

    // Pista: fita com asfalto texturizado, relevo e parede inclinada (pela projeção das regras).
    const ponto = (i: number, l: number, y: number) => {
      const p = P.pontos[i], t = P.tangentes[i];
      return projetar(P, i, p.x - Math.sin(t) * l, p.z + Math.cos(t) * l, P.alturas[i] + y);
    };
    const fita = (de: number, ate: number, y: number, material: THREE.Material, cor?: (i: number) => THREE.Color, comUV = false) => {
      const v: number[] = [], c: number[] = [], uv: number[] = [], idx: number[] = [];
      let dist = 0;
      for (let i = 0; i < N; i++) {
        const a = ponto(i, de, y), b = ponto(i, ate, y);
        v.push(a.x, a.y, a.z, b.x, b.y, b.z);
        const k = cor ? cor(i) : new THREE.Color(1, 1, 1);
        c.push(k.r, k.g, k.b, k.r, k.g, k.b);
        if (i > 0) dist += Math.hypot(P.pontos[i].x - P.pontos[i - 1].x, P.pontos[i].z - P.pontos[i - 1].z);
        uv.push(0, dist / 7, 1, dist / 7);
        const j = i + 1;
        if (j >= N || noFosso(i) || noFosso(j) || (P.rampa && j === P.rampa.buraco0)) continue;
        idx.push(i * 2, i * 2 + 1, j * 2, i * 2 + 1, j * 2 + 1, j * 2);
      }
      // Fecha o circuito na largada.
      idx.push((N - 1) * 2, (N - 1) * 2 + 1, 0, (N - 1) * 2 + 1, 1, 0);
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
      if (comUV) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      g.computeVertexNormals();
      return new THREE.Mesh(g, material);
    };
    const texAsfalto = daPista(texturaAsfalto(tema.asfalto, semente));
    const matAsfalto = daPista(new THREE.MeshStandardMaterial({ map: texAsfalto, vertexColors: true, roughness: tema.noite ? 0.35 : 0.5, metalness: 0.15, side: THREE.DoubleSide }));
    const amarelo = new THREE.Color("#facc15"), preto = new THREE.Color("#1f2937"), branco = new THREE.Color("#f8fafc"), vermelho = new THREE.Color("#dc2626"), neutro = new THREE.Color(1, 1, 1);
    const emSalto = (i: number) => (!!P.rampa && i >= P.rampa.ini - 5 && i <= P.rampa.ini) || P.trampolins.some(t => i >= t.ini - 4 && i <= t.ini);
    add(fita(meia, -meia, 0.05, matAsfalto, i => (emSalto(i) ? (i % 2 ? amarelo : preto) : neutro), true));
    const matCor = daPista(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }));
    const zebra = (i: number) => (Math.floor(i / 2) % 2 ? vermelho : branco);
    add(fita(meia + 1.1, meia, 0.08, matCor, zebra), fita(-meia, -meia - 1.1, 0.08, matCor, zebra));
    const corAsfalto = new THREE.Color(tema.asfalto);
    add(fita(0.12, -0.12, 0.07, matCor, i => (Math.floor(i / 3) % 2 ? branco : corAsfalto)));
    // Rampa do fosso, mais larga que a pista, e os paredões do cânion.
    if (P.rampa) {
      const v: number[] = [], c: number[] = [], idx: number[] = [], m = LARGURA_RAMPA / 2;
      for (let k = 0; k <= 6; k++) {
        const i = P.rampa.ini - 6 + k, a = ponto(i, m, 0.03), b = ponto(i, -m, 0.03), cc = k % 2 ? amarelo : preto;
        v.push(a.x, a.y, a.z, b.x, b.y, b.z); c.push(cc.r, cc.g, cc.b, cc.r, cc.g, cc.b);
        if (k < 6) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); g.setIndex(idx); g.computeVertexNormals();
      add(new THREE.Mesh(g, matCor));
      const matParedao = daPista(new THREE.MeshStandardMaterial({ color: tema.montanha, roughness: 1 }));
      for (const i of [P.rampa.buraco0, P.rampa.buraco1]) {
        const p = P.pontos[i], h = P.alturas[i], m2 = new THREE.Mesh(geoUm, matParedao);
        m2.scale.set(0.8, h + 14, LARGURA_RAMPA + 2); m2.position.set(p.x, (h - 14) / 2, p.z); m2.rotation.y = -P.tangentes[i];
        add(m2);
      }
    }
    // Saia de concreto embaixo da parede inclinada (o lado de fora fica no alto).
    for (const parede of P.paredes) {
      const v: number[] = [], idx: number[] = [];
      let k = 0;
      for (let i = parede.ini; i <= parede.fim; i++) {
        const j = i % N, th = P.inclinacao[j], l = th < 0 ? -meia - 1.1 : meia + 1.1, a = ponto(j, l, 0.05);
        v.push(a.x, a.y, a.z, a.x, P.alturas[j] - 0.3, a.z);
        if (i < parede.fim) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
        k++;
      }
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
      add(new THREE.Mesh(g, daPista(new THREE.MeshStandardMaterial({ color: "#9ca3af", roughness: 0.9, side: THREE.DoubleSide }))));
    }

    // Looping: fita vertical, trilhos de neon e pilares.
    if (P.looping) {
      const L = P.looping, t0 = P.tangentes[L.ini], nx = -Math.sin(t0), nz = Math.cos(t0);
      const v: number[] = [], uv: number[] = [], idx: number[] = [], passos = 120, borda: THREE.Vector3[][] = [[], []];
      for (let k = 0; k <= passos; k++) {
        const q = pontoDoLooping(P, k / passos), larg = 3.9;
        v.push(q.x + nx * larg, q.y + 0.05, q.z + nz * larg, q.x - nx * larg, q.y + 0.05, q.z - nz * larg);
        uv.push(0, k / 6, 1, k / 6);
        borda[0].push(new THREE.Vector3(q.x + nx * (larg + 0.2), q.y + 0.5, q.z + nz * (larg + 0.2)));
        borda[1].push(new THREE.Vector3(q.x - nx * (larg + 0.2), q.y + 0.5, q.z - nz * (larg + 0.2)));
        if (k < passos) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
      }
      const g = daPista(new THREE.BufferGeometry());
      g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx); g.computeVertexNormals();
      add(new THREE.Mesh(g, daPista(new THREE.MeshStandardMaterial({ map: texAsfalto, roughness: 0.5, side: THREE.DoubleSide }))));
      const matTrilho = daPista(new THREE.MeshStandardMaterial({ color: tema.barreira[0], emissive: tema.barreira[0], emissiveIntensity: 0.7, metalness: 0.5 }));
      for (const b of borda) add(new THREE.Mesh(daPista(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(b), 120, 0.2, 6)), matTrilho));
      const matPilar = daPista(new THREE.MeshStandardMaterial({ color: "#94a3b8", metalness: 0.7, roughness: 0.35 }));
      for (const u of [0.25, 0.75]) {
        const q = pontoDoLooping(P, u);
        for (const s of [1, -1]) { const pilar = new THREE.Mesh(geoUm, matPilar); pilar.scale.set(0.55, q.y - L.base + 1, 0.55); pilar.position.set(q.x + nx * 4.7 * s, L.base + (q.y - L.base) / 2, q.z + nz * 4.7 * s); add(pilar); }
      }
    }

    // Faixas de turbo.
    for (const f of P.turbos) {
      const tex = texturaFaixa(daPista);
      tex.repeat.set(Math.max(1, Math.round(f.meia)), 1.5);
      faixas.push(tex);
      const v: number[] = [], uv: number[] = [], idx: number[] = [];
      for (let k = 0; k <= 4; k++) {
        const i = (f.idx - 2 + k + N) % N, a = ponto(i, f.lado + f.meia, 0.11), b = ponto(i, f.lado - f.meia, 0.11);
        v.push(a.x, a.y, a.z, b.x, b.y, b.z); uv.push(1, k / 4, 0, k / 4);
        if (k < 4 && !noFosso(i) && !noFosso((i + 1) % N)) idx.push(k*2, k*2+1, k*2+2, k*2+1, k*2+3, k*2+2);
      }
      const g = daPista(new THREE.BufferGeometry()); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
      add(new THREE.Mesh(g, daPista(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.95, side: THREE.DoubleSide }))));
    }

    // Armadilhas: poças (lama, gelo, lava), obstáculos que atravessam a pista e gêiseres, com a cara de cada pista.
    {
      const corPoca = (ef: string) => ef === "gelo" ? { color: "#c7f0ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.8 }
        : ef === "lava" ? { color: "#ff5a1f", emissive: "#ff3d00", emissiveIntensity: 1.2, roughness: 0.6 }
          : id === "doces" ? { color: "#4a2412", roughness: 0.25 } : id === "deserto" ? { color: "#c9954a", roughness: 1 } : { color: "#5b3a1e", roughness: 0.9 };
      for (const a of P.armadilhas) {
        if (a.tipo === "poca") {
          const mat = daPista(new THREE.MeshStandardMaterial(corPoca(a.efeito)));
          if (a.efeito === "lava") brilhos.push(mat);
          const v: number[] = [], idx: number[] = [];
          const comp = a.fim - a.ini;
          for (let k = 0; k <= comp; k++) {
            const j = (a.ini + k) % N, borda = Math.sin((Math.PI * k) / comp) ** 0.35, mm = a.meia * (0.55 + 0.45 * borda);
            const p1 = ponto(j, a.lado - mm, 0.08), p2 = ponto(j, a.lado + mm, 0.08);
            v.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
            if (k < comp) idx.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2);
          }
          const g = daPista(new THREE.BufferGeometry());
          g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
          add(new THREE.Mesh(g, mat));
        } else if (a.tipo === "movel") {
          const obj = new THREE.Group();
          const m = (cor: string, extra: THREE.MeshStandardMaterialParameters = {}) => daPista(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.6, ...extra }));
          const peca = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(daPista(geo), mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); obj.add(o); return o; };
          let gira = 0;
          if (id === "verde") { // ovelha
            peca(new THREE.IcosahedronGeometry(0.8, 1), m("#f8fafc", { flatShading: true }), 0, 0.9, 0, 1.25, 0.9, 0.9);
            peca(new THREE.BoxGeometry(0.45, 0.45, 0.5), m("#1f2937"), 0.95, 1.1, 0);
            for (const [x, z] of [[0.5, 0.35], [0.5, -0.35], [-0.5, 0.35], [-0.5, -0.35]]) peca(new THREE.BoxGeometry(0.16, 0.5, 0.16), m("#1f2937"), x, 0.25, z);
          } else if (id === "deserto" || id === "vulcao") { // pedra rolando
            peca(new THREE.DodecahedronGeometry(a.raio, 0), m(id === "vulcao" ? "#3f2a22" : "#a16207", { flatShading: true }), 0, a.raio, 0); gira = 1;
          } else if (id === "neon") { // poste de laser
            peca(new THREE.CylinderGeometry(0.35, 0.5, 0.4, 12), m("#1e1b4b", { metalness: 0.6 }), 0, 0.2, 0);
            const raio = peca(new THREE.CylinderGeometry(0.16, 0.16, 4.2, 10), m("#f0abfc", { emissive: "#e879f9", emissiveIntensity: 2.2 }), 0, 2.3, 0);
            brilhos.push(raio.material as THREE.MeshStandardMaterial);
            peca(new THREE.SphereGeometry(0.4, 14, 10), m("#f5d0fe", { emissive: "#e879f9", emissiveIntensity: 2 }), 0, 4.5, 0);
          } else if (id === "praia") { // caranguejo
            peca(new THREE.SphereGeometry(0.7, 16, 10), m("#ef4444"), 0, 0.45, 0, 1.2, 0.5, 1);
            for (const sz of [1, -1]) { peca(new THREE.SphereGeometry(0.28, 10, 8), m("#dc2626"), 0.75, 0.5, 0.75 * sz, 1.3, 0.8, 0.8); peca(new THREE.SphereGeometry(0.1, 8, 6), m("#111827"), 0.45, 0.85, 0.2 * sz); }
          } else if (id === "neve") { // bola de neve
            peca(new THREE.IcosahedronGeometry(a.raio, 2), m("#f8fafc", { roughness: 0.9 }), 0, a.raio, 0); gira = 1;
          } else if (id === "doces") { // pirulito gigante
            peca(new THREE.CylinderGeometry(0.12, 0.12, 2.6, 8), m("#f5f5f4"), 0, 1.3, 0);
            const d = peca(new THREE.CylinderGeometry(1.05, 1.05, 0.25, 24), m("#ec4899", { emissive: "#be185d", emissiveIntensity: 0.3 }), 0, 2.9, 0); d.rotation.x = Math.PI / 2;
            const e2 = peca(new THREE.TorusGeometry(0.6, 0.12, 8, 20), m("#fde047"), 0, 2.9, 0.14); e2.rotation.y = 0;
          } else { // asteroide
            peca(new THREE.DodecahedronGeometry(a.raio, 1), m("#78716c", { flatShading: true }), 0, a.raio + 0.6, 0); gira = 2;
          }
          add(obj);
          moveis.push({ obj, a, gira });
        } else {
          const cor = id === "praia" ? "#7dd3fc" : id === "vulcao" ? "#fb923c" : id === "neon" ? "#22d3ee" : "#a78bfa";
          const q = ponto(a.idx, a.lado, 0);
          const base = new THREE.Mesh(daPista(new THREE.CylinderGeometry(1.3, 1.6, 0.25, 18)), daPista(new THREE.MeshStandardMaterial({ color: "#1f2937", roughness: 0.8 })));
          base.position.set(q.x, q.y + 0.1, q.z); add(base);
          const matCol = daPista(new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1.4, transparent: true, opacity: 0.85 }));
          const coluna = new THREE.Mesh(daPista(new THREE.CylinderGeometry(0.7, 1.1, 1, 16, 1, true)), matCol);
          coluna.position.set(q.x, q.y, q.z); add(coluna);
          const bolhas = new THREE.Mesh(daPista(new THREE.SphereGeometry(1, 16, 10)), matCol);
          bolhas.position.set(q.x, q.y + 0.2, q.z); add(bolhas);
          geiseres.push({ coluna, bolhas, a, x: q.x, z: q.z, y: q.y });
        }
      }
    }

    // Largada: pórtico com bandeira quadriculada, faixa no chão e balões.
    {
      const p = P.pontos[0], t = P.tangentes[0], nx = -Math.sin(t), nz = Math.cos(t);
      const matPortico = daPista(new THREE.MeshStandardMaterial({ color: "#e2e8f0", metalness: 0.5, roughness: 0.35 }));
      for (const s of [1, -1]) { const c = new THREE.Mesh(geoUm, matPortico); c.scale.set(0.6, 7, 0.6); c.position.set(p.x + nx * (meia + 1.6) * s, 3.5, p.z + nz * (meia + 1.6) * s); add(c); }
      const xadrez = texturaXadrez(daPista);
      const faixa = new THREE.Mesh(geoUm, daPista(new THREE.MeshStandardMaterial({ map: xadrez })));
      faixa.scale.set(0.4, 1.4, LARGURA_PISTA + 3.8); faixa.position.set(p.x, 6.6, p.z); faixa.rotation.y = -t;
      const linha = new THREE.Mesh(daPista(new THREE.PlaneGeometry(1, 1)), daPista(new THREE.MeshStandardMaterial({ map: xadrez })));
      linha.scale.set(1.2, LARGURA_PISTA, 1); linha.rotation.order = "YXZ"; linha.rotation.set(-Math.PI / 2, -t, 0); linha.position.set(p.x, P.alturas[0] + 0.09, p.z);
      add(faixa, linha);
      const geoBalao = daPista(new THREE.SphereGeometry(0.9, 16, 12));
      tema.barreira.forEach((c, k) => {
        const b = new THREE.Mesh(geoBalao, daPista(new THREE.MeshStandardMaterial({ color: c, roughness: 0.3, emissive: c, emissiveIntensity: 0.15 })));
        b.position.set(p.x + nx * (meia + 1.6) + (k - 1) * 0.9, 9 + k * 0.7, p.z + nz * (meia + 1.6));
        b.scale.y = 1.2; add(b); bandeiras.push(b);
      });
    }

    // Túnel na reta mais longa perto da largada.
    {
      let melhor = Math.floor(N * 0.04), menor = Infinity;
      for (let i = Math.floor(N * 0.03); i < Math.floor(N * 0.11); i++) { let c = 0; for (let k = 0; k < 16; k++) c += Math.abs(P.tangentes[(i + k + 1) % N] - P.tangentes[(i + k) % N]); if (c < menor) { menor = c; melhor = i; } }
      const mid = melhor + 8, p = P.pontos[mid], t = P.tangentes[mid];
      const geoArco = daPista(new THREE.CylinderGeometry(meia + 3, meia + 3, 16, 24, 1, true, 0, Math.PI));
      const arco = new THREE.Mesh(geoArco, daPista(new THREE.MeshStandardMaterial({ color: tema.noite ? "#334155" : "#a8a29e", roughness: 0.85, side: THREE.DoubleSide })));
      arco.rotation.order = "YXZ"; arco.rotation.set(0, -t, Math.PI / 2);
      arco.position.set(p.x, P.alturas[mid], p.z);
      add(arco);
      const matLuz = daPista(new THREE.MeshBasicMaterial({ color: "#fde68a" }));
      for (let k = -2; k <= 2; k++) {
        const l = new THREE.Mesh(geoUm, matLuz); l.scale.set(0.8, 0.12, 0.3);
        l.position.set(p.x + Math.cos(t) * k * 3.5, P.alturas[mid] + meia + 2.7, p.z + Math.sin(t) * k * 3.5); l.rotation.y = -t;
        add(l);
      }
    }

    // Barreiras coloridas (instanciadas) e bandeirolas nas laterais, longe das outras partes da pista.
    {
      const lugares: { x: number; z: number; y: number; a: number; c: number }[] = [];
      for (let i = 0; i < N; i += 2) {
        if (noFosso(i) || P.inclinacao[i] !== 0 || (P.looping && i >= P.looping.ini - 3 && i <= P.looping.fim + 3) || (P.rampa && i >= P.rampa.ini - 8 && i <= P.rampa.buraco1 + 2)) continue;
        const p = P.pontos[i], t = P.tangentes[i];
        for (const s of [1, -1]) {
          const x = p.x - Math.sin(t) * (meia + 5.4) * s, z = p.z + Math.cos(t) * (meia + 5.4) * s;
          if (maisPerto(x, z).d < meia + 4.8) continue;
          lugares.push({ x, z, y: P.alturas[i], a: t, c: Math.floor(i / 2) % 3 });
        }
      }
      const inst = daPista(new THREE.InstancedMesh(daPista(new THREE.BoxGeometry(2.1, 0.9, 0.35)), daPista(new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.1 })), Math.max(1, lugares.length)));
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1), cc = new THREE.Color(), eixoY = new THREE.Vector3(0, 1, 0);
      inst.count = lugares.length;
      lugares.forEach((l, k) => {
        q.setFromAxisAngle(eixoY, -l.a);
        m4.compose(new THREE.Vector3(l.x, l.y + 0.45, l.z), q, um);
        inst.setMatrixAt(k, m4);
        inst.setColorAt(k, cc.set(tema.barreira[l.c]));
      });
      add(inst);
      if (tema.noite && lugares.length) {
        const luzes = daPista(new THREE.InstancedMesh(geoUm, daPista(new THREE.MeshBasicMaterial({ color: tema.barreira[0] })), lugares.length));
        lugares.forEach((l, k) => { q.setFromAxisAngle(eixoY, -l.a); m4.compose(new THREE.Vector3(l.x, l.y + 0.95, l.z), q, new THREE.Vector3(2, 0.06, 0.1)); luzes.setMatrixAt(k, m4); });
        add(luzes);
      }
      const matMastro = daPista(new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.7, roughness: 0.3 }));
      const geoFlamula = daPista(new THREE.PlaneGeometry(1.2, 2.2));
      for (let i = 10; i < N; i += 34) {
        if (noFosso(i)) continue;
        const p = P.pontos[i], t = P.tangentes[i], s = Math.floor(i / 34) % 2 ? 1 : -1;
        const x = p.x - Math.sin(t) * (meia + 7) * s, z = p.z + Math.cos(t) * (meia + 7) * s;
        if (maisPerto(x, z).d < meia + 6) continue;
        const mastro = new THREE.Mesh(geoUm, matMastro); mastro.scale.set(0.15, 6, 0.15); mastro.position.set(x, P.alturas[i] + 3, z);
        const fl = new THREE.Mesh(geoFlamula, daPista(new THREE.MeshStandardMaterial({ color: tema.barreira[Math.floor(i / 34) % 3], side: THREE.DoubleSide, roughness: 0.7 })));
        fl.position.set(x, P.alturas[i] + 4.8, z); fl.rotation.y = -t;
        add(mastro, fl); bandeiras.push(fl);
      }
    }

    // Decoração do tema, fora da pista.
    const tronco = daPista(new THREE.CylinderGeometry(0.22, 0.32, 1.6, 6));
    const matTronco = daPista(new THREE.MeshStandardMaterial({ color: "#6b4226", roughness: 1 }));
    const cone = daPista(new THREE.ConeGeometry(1.4, 2.6, 7));
    const dode = daPista(new THREE.DodecahedronGeometry(1.3, 0));
    const octa = daPista(new THREE.OctahedronGeometry(1.1, 0));
    const cil = daPista(new THREE.CylinderGeometry(0.35, 0.4, 3, 8));
    const disco = daPista(new THREE.CylinderGeometry(1.2, 1.2, 0.3, 20));
    const mat = (c: string, e = 0, extra: THREE.MeshStandardMaterialParameters = {}) => daPista(new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true, emissive: e ? c : "#000000", emissiveIntensity: e, ...extra }));
    const md = {
      folha: mat("#166534"), folhaClara: mat("#15803d"), neve: mat("#f8fafc"), cacto: mat("#4d7c0f"), rocha: mat(tema.montanha),
      lava: mat("#f97316", 1.4), coco: mat("#65a30d"), neonA: mat(tema.barreira[0], 0.9), neonB: mat(tema.barreira[1], 0.9), predio: mat("#111827"),
      doces: [mat("#f472b6", 0.1), mat("#a3e635", 0.1), mat("#fde047", 0.1)], palito: mat("#fef3c7"), cristal: mat("#a78bfa", 0.8, { transparent: true, opacity: 0.85 }),
    };
    for (let k = 0; k < 220; k++) {
      const x = centro.x + (aleat() - 0.5) * (extensao + 90), z = centro.z + (aleat() - 0.5) * (extensao + 90);
      if (maisPerto(x, z).d < meia + 8) continue;
      const y = alturaTerreno(x, z);
      if (y < -1.2) continue;
      const e = 0.7 + aleat() * 0.9, r = aleat(), g = new THREE.Group();
      g.position.set(x, y, z); g.rotation.y = r * 6; g.scale.setScalar(e);
      const peca = (geo: THREE.BufferGeometry, m: THREE.Material, px: number, py: number, pz: number, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.scale.set(sx, sy, sz); g.add(o); return o; };
      switch (tema.decoracao) {
        case "pinheiros": case "pinheirosNeve":
          if (r < 0.8) { peca(tronco, matTronco, 0, 0.8, 0); peca(cone, md.folha, 0, 2.4, 0, 1, 1.1, 1); peca(cone, md.folhaClara, 0, 3.6, 0, 0.75, 0.9, 0.75); if (tema.decoracao === "pinheirosNeve") peca(cone, md.neve, 0, 4.3, 0, 0.45, 0.5, 0.45); }
          else peca(dode, md.rocha, 0, 0.6, 0, 1.3, 0.8, 1);
          break;
        case "cactos":
          if (r < 0.6) { peca(cil, md.cacto, 0, 1.5, 0); const b = peca(cil, md.cacto, 0.6, 1.8, 0, 0.6, 0.4, 0.6); b.rotation.z = -0.9; }
          else peca(dode, md.rocha, 0, 1.2, 0, 1.4, 1.8 + r, 1.2);
          break;
        case "coqueiros":
          if (r < 0.7) {
            const t1 = peca(tronco, matTronco, 0.2, 1.5, 0, 1, 2, 1); t1.rotation.z = -0.15;
            for (let f = 0; f < 6; f++) { const fo = peca(cone, md.coco, Math.cos(f) * 0.9 + 0.4, 3.2, Math.sin(f) * 0.9, 0.35, 1.2, 0.35); fo.rotation.set(Math.sin(f) * 1.1, 0, -Math.cos(f) * 1.1); }
          } else peca(dode, md.rocha, 0, 0.4, 0, 1.2, 0.6, 1);
          break;
        case "torres": {
          const alt = 4 + aleat() * 16;
          peca(geoUm, md.predio, 0, alt / 2, 0, 2 + aleat() * 2, alt, 2 + aleat() * 2);
          peca(geoUm, r < 0.5 ? md.neonA : md.neonB, 0, alt + 0.1, 0, 2.6, 0.15, 2.6);
          break;
        }
        case "rochasLava":
          peca(dode, md.rocha, 0, 0.8, 0, 1.3, 1 + r, 1.1);
          if (r < 0.4) peca(octa, md.lava, 0.6, 0.3, 0.4, 0.6, 0.3, 0.6);
          break;
        case "pirulitos": {
          peca(cil, md.palito, 0, 1.5, 0, 0.25, 1, 0.25);
          const dd = peca(disco, md.doces[k % 3], 0, 3.3, 0); dd.rotation.x = Math.PI / 2;
          break;
        }
        case "cristais":
          peca(octa, md.cristal, 0, 1.4, 0, 0.8, 1.8 + r, 0.8);
          if (r < 0.5) peca(octa, md.cristal, 0.9, 0.8, 0.3, 0.5, 1, 0.5);
          break;
      }
      add(g);
    }
    // Planeta no céu do espaço; nuvens nos dias claros.
    if (id === "espaco") {
      const pl = new THREE.Mesh(daPista(new THREE.SphereGeometry(70, 32, 24)), daPista(new THREE.MeshStandardMaterial({ color: "#6366f1", roughness: 0.8, emissive: "#312e81", emissiveIntensity: 0.4 })));
      pl.position.set(centro.x + 260, 160, centro.z - 380);
      const anel = new THREE.Mesh(daPista(new THREE.TorusGeometry(110, 6, 2, 64)), daPista(new THREE.MeshBasicMaterial({ color: "#c4b5fd", transparent: true, opacity: 0.6 })));
      anel.position.copy(pl.position); anel.rotation.set(1.2, 0.3, 0);
      add(pl, anel);
    } else if (!tema.noite) {
      const matNuvem = daPista(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true, transparent: true, opacity: 0.92 }));
      const geoNuvem = daPista(new THREE.IcosahedronGeometry(5, 1));
      for (let k = 0; k < 14; k++) {
        const g = new THREE.Group();
        for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(geoNuvem, matNuvem); b.position.set(j * 5 - 10, aleat() * 3, aleat() * 4); b.scale.set(1, 0.55, 0.8); g.add(b); }
        g.position.set(centro.x + (aleat() - 0.5) * extensao * 2.2, 70 + aleat() * 30, centro.z + (aleat() - 0.5) * extensao * 2.2);
        add(g);
      }
    }
  }
  return {
    montarCenario, maisPerto,
    get pistaAtual() { return pistaAtual; }, get pistaMontada() { return pistaMontada; },
    get P() { return P; }, get N() { return N; },
    get centro() { return centro; }, get extensao() { return extensao; },
    faixas, bandeiras, get liquido() { return liquido; }, moveis, geiseres, brilhos,
    destruir() { grupoPista.clear(); descartaveisPista.forEach(d => d.dispose()); descartaveisPista = []; cena.remove(grupoPista); },
  };
}

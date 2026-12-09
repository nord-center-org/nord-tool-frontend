import * as THREE from "three";
import type { Jogador, TipoMontaria } from "@/react-app/utils/games/bombas";
import { PassadaBombas } from "@/react-app/utils/games/passadaBombas";

const GIRO = { baixo: 0, cima: Math.PI, esquerda: -Math.PI / 2, direita: Math.PI / 2 };
const VOLTA = Math.PI * 2;

/** Tres especies com a mesma altura de sela e o mesmo ponto de contato com o tabuleiro. */
export function criarMontariaBombas3d() {
  const grupo = new THREE.Group();
  grupo.visible = false;
  const geometrias = new Set<THREE.BufferGeometry>();
  const materiais = new Set<THREE.Material>();
  const modelos = new Map<TipoMontaria, ReturnType<typeof montar>>();
  const passada = new PassadaBombas();
  let vista: TipoMontaria | undefined, tempo = 0;

  // Poucas geometrias, alocadas sob demanda e reaproveitadas por cada especie da vaga.
  let esfera: THREE.BufferGeometry | undefined, piramide: THREE.BufferGeometry | undefined;
  let pedra: THREE.BufferGeometry | undefined, cubo: THREE.BufferGeometry | undefined;
  let placa: THREE.BufferGeometry | undefined;
  const geometria = (forma: "esfera" | "piramide" | "pedra" | "cubo" | "placa") => {
    const g = forma === "esfera" ? (esfera ??= new THREE.SphereGeometry(1, 12, 8))
      : forma === "piramide" ? (piramide ??= new THREE.ConeGeometry(1, 2, 5))
      : forma === "pedra" ? (pedra ??= new THREE.IcosahedronGeometry(1, 0))
      : forma === "cubo" ? (cubo ??= new THREE.BoxGeometry(2, 2, 2))
      : (placa ??= new THREE.CylinderGeometry(0.8, 1, 2, 6));
    geometrias.add(g);
    return g;
  };
  function tinta(color: string, emissive?: string) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.67, emissive: emissive ?? "#000000", emissiveIntensity: 0.34 });
    materiais.add(m);
    return m;
  }

  function montar(tipo: TipoMontaria) {
    const molde = new THREE.Group(), casco = new THREE.Group();
    molde.name = tipo;
    molde.add(casco);
    grupo.add(molde);
    const dragon = tipo === "brasa", vento = tipo === "vento";
    const base = tinta(dragon ? "#f46b31" : vento ? "#4ecfb8" : "#a792c7");
    const sombra = tinta(dragon ? "#963e38" : vento ? "#287c88" : "#655382");
    const claro = tinta(dragon ? "#ffdea3" : vento ? "#d7fff4" : "#ceb3d9");
    const detalhe = tinta(dragon ? "#ffe45c" : vento ? "#a1ffdf" : "#d8bcf3", dragon ? "#fc681e" : vento ? "#31938a" : "#7a63b6");
    const escuro = tinta("#242438"), olho = tinta("#fff8e9");
    function peca(pai: THREE.Group, forma: Parameters<typeof geometria>[0], m: THREE.Material, pos: number[], escala: number[]) {
      const p = new THREE.Mesh(geometria(forma), m);
      p.position.set(pos[0], pos[1], pos[2]);
      p.scale.set(escala[0], escala[1], escala[2]);
      pai.add(p);
      return p;
    }
    function junta(pai: THREE.Group, x: number, y: number, z: number) {
      const p = new THREE.Group();
      p.position.set(x, y, z);
      pai.add(p);
      return p;
    }
    peca(casco, "esfera", base, [0, 0.39, 0], [vento ? 0.245 : 0.31, 0.22, 0.43]);
    peca(casco, "esfera", claro, [0, 0.31, 0.15], [0.20, 0.15, 0.29]);
    // A sela sempre cobre a parte traseira do dorso, sem invadir a cabeca.
    peca(casco, "esfera", escuro, [0, 0.60, -0.12], [0.22, 0.055, 0.21]);
    peca(casco, "cubo", sombra, [0, 0.5, -0.10], [0.27, 0.065, 0.065]);

    const cabeca = junta(casco, 0, 0.51, 0.29);
    cabeca.name = "cabeca";
    peca(cabeca, "esfera", base, [0, 0.09, 0.08], [vento ? 0.21 : 0.245, 0.19, 0.24]);
    peca(cabeca, vento ? "pedra" : "esfera", claro, [0, 0.01, 0.29], [0.16, 0.105, vento ? 0.22 : 0.15]);
    peca(cabeca, "esfera", escuro, [0, 0.04, vento ? 0.47 : 0.42], [0.050, 0.036, 0.040]);
    const orelhas = [-1, 1].map(lado => {
      const x = lado * 0.149;
      const piv = junta(cabeca, x, 0.22, 0.055);
      piv.rotation.z = -lado * 0.22;
      peca(piv, vento ? "piramide" : "esfera", base, [0, vento ? 0.10 : 0.026, 0], [0.086, vento ? 0.16 : 0.075, 0.065]);
      peca(piv, vento ? "piramide" : "esfera", sombra, [0, vento ? 0.086 : 0.022, 0.035], [0.053, vento ? 0.10 : 0.039, 0.032]);
      if (dragon) {
        const chifre = peca(piv, "piramide", claro, [0, 0.063, -0.014], [0.053, 0.10, 0.042]);
        chifre.rotation.x = -0.38;
      }
      const branco = peca(cabeca, "esfera", olho, [x, 0.125, 0.232], [0.069, 0.065, 0.035]);
      branco.rotation.y = lado * 0.39;
      const pupila = peca(cabeca, "esfera", escuro, [x + lado * 0.008, 0.126, 0.263], [0.035, 0.045, 0.020]);
      peca(cabeca, "esfera", olho, [pupila.position.x - 0.008, 0.144, 0.277], [0.012, 0.013, 0.011]);
      return piv;
    });

    const cauda = junta(casco, 0, 0.4, -0.33);
    cauda.name = "cauda";
    if (vento) {
      // Cauda de raposa, duas mechas curvas; a ponta clara continua legivel de cima.
      for (const lado of [-1, 1]) {
        const ramo = junta(cauda, 0, 0, 0);
        ramo.rotation.y = lado * 0.3;
        ramo.rotation.x = 0.42;
        peca(ramo, "esfera", sombra, [0, 0, -0.18], [0.10, 0.095, 0.24]);
        peca(ramo, "esfera", claro, [0, 0.015, -0.36], [0.08, 0.068, 0.14]);
      }
    } else if (dragon) {
      peca(cauda, "esfera", base, [0, 0, -0.15], [0.11, 0.10, 0.22]);
      peca(cauda, "pedra", detalhe, [0, 0.06, -0.38], [0.07, 0.14, 0.10]).rotation.x = -0.4;
      for (let i = 0; i < 3; i++) peca(casco, "piramide", detalhe, [0, 0.58, -0.34 + i * 0.15], [0.055, 0.07, 0.045]);
    } else {
      peca(cauda, "esfera", base, [0, -0.10, -0.11], [0.10, 0.08, 0.13]);
      // Tatu: carapaca segmentada plana e grossa, com placas hexagonais sem fendas.
      peca(casco, "esfera", sombra, [0, 0.45, -0.075], [0.355, 0.23, 0.39]);
      for (const lado of [-1, 1]) for (let i = 0; i < 3; i++) {
        const escama = peca(casco, "placa", i === 1 ? detalhe : base, [lado * 0.155, 0.55, -0.29 + i * 0.17], [0.16, 0.059, 0.14]);
        escama.rotation.z = -lado * 0.47;
      }
    }

    const asas = dragon ? [-1, 1].map(lado => {
      const piv = junta(casco, lado * 0.23, 0.43, -0.035);
      const asa = peca(piv, "pedra", sombra, [lado * 0.12, 0.025, -0.085], [0.22, 0.04, 0.18]);
      asa.rotation.y = -lado * 0.3;
      peca(piv, "pedra", detalhe, [lado * 0.23, 0.038, -0.055], [0.13, 0.035, 0.105]);
      return piv;
    }) : [];

    const patas = [-1, 1].flatMap(lado => [-1, 1].map(frente => {
      const piv = junta(molde, lado * (vento ? 0.16 : 0.228), 0, frente * 0.24);
      piv.name = "pata";
      peca(piv, "esfera", base, [0, 0.175, 0], [vento ? 0.067 : 0.090, vento ? 0.15 : 0.132, 0.081]);
      peca(piv, "esfera", sombra, [0, 0.063, 0.026], [0.093, 0.063, 0.128]);
      return { piv, frente, lado, z: piv.position.z };
    }));
    return { molde, casco, cabeca, orelhas, cauda, asas, patas };
  }

  return {
    grupo,
    atualizar(j: Jogador, x: number, y: number, dt: number, reduzir = false) {
      const tipo = j.montaria?.tipo;
      grupo.visible = j.vivo && tipo !== undefined;
      passada.atualizar(x, y, dt, grupo.visible);
      if (!tipo || !grupo.visible) return;
      const atual = modelos.get(tipo) ?? montar(tipo);
      modelos.set(tipo, atual);
      if (vista !== tipo) {
        modelos.forEach(m => { m.molde.visible = m === atual; });
        vista = tipo;
        grupo.rotation.y = GIRO[j.direcao];
      }
      grupo.position.set(x + 0.5, 0.1, y + 0.5);
      const alvo = GIRO[j.direcao];
      const angulo = Math.atan2(Math.sin(alvo - grupo.rotation.y), Math.cos(alvo - grupo.rotation.y));
      grupo.rotation.y = reduzir ? alvo : grupo.rotation.y + angulo * (dt <= 0 ? 1 : 1 - Math.exp(-24 * dt));
      tempo += Math.max(0, Math.min(0.05, dt));
      const dragon = tipo === "brasa", vento = tipo === "vento";
      const pisada = reduzir ? 0 : passada.intensidade;
      const fase = passada.fase;
      const repouso = reduzir ? 0 : Math.sin(tempo * 2 + j.id * 1.31);
      const tracao = vento ? 0.19 : dragon ? 0.135 : 0.105;
      for (const { piv, frente, lado, z } of atual.patas) {
        // Vento galopa, Brasa trota em diagonal, Pedra apoia uma pata de cada vez.
        const atraso = vento ? (frente < 0 ? 0.54 : 0) + (lado < 0 ? 0.12 : 0)
          : dragon ? (lado * frente < 0 ? 0.5 : 0)
          : (lado < 0 ? 0.5 : 0) + (frente < 0 ? 0.25 : 0);
        const ciclo = (fase / VOLTA + atraso) % 1;
        const apoio = vento ? 0.48 : dragon ? 0.58 : 0.70;
        const livre = Math.max(0, (ciclo - apoio) / (1 - apoio));
        const arco = livre * livre * (3 - 2 * livre);
        const avanco = ciclo < apoio ? 1 - 2 * ciclo / apoio : -1 + 2 * arco;
        piv.position.z = z + avanco * tracao * pisada;
        piv.position.y = Math.sin(livre * Math.PI) * pisada * (vento ? 0.105 : dragon ? 0.065 : 0.038);
      }
      const onda = Math.sin(fase * 2) * pisada;
      atual.casco.position.y = Math.abs(onda) * (vento ? 0.056 : dragon ? 0.035 : 0.014);
      atual.casco.rotation.x = Math.sin(fase) * pisada * (vento ? 0.105 : dragon ? 0.046 : 0.028);
      atual.casco.rotation.z = onda * (vento ? 0.025 : dragon ? 0.04 : 0.07);
      atual.cabeca.rotation.x = -atual.casco.rotation.x / 2 + repouso * 0.065;
      atual.cauda.rotation.y = Math.sin(fase - 1.0) * pisada * (vento ? 0.44 : 0.24) + repouso * 0.16;
      atual.orelhas.forEach((p, i) => { p.rotation.x = -onda * (vento ? 0.16 : 0.055) + repouso * (i ? 0.08 : -0.045); });
      atual.asas.forEach((p, i) => { p.rotation.z = (i ? 1 : -1) * (0.36 + onda * 0.35 + repouso * 0.16); });
    },
    destruir() {
      geometrias.forEach(g => g.dispose());
      materiais.forEach(m => m.dispose());
      grupo.clear();
    },
  };
}

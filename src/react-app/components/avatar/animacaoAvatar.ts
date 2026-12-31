/**
 * Animações de exemplo do avatar (parado, caminhada, salto e aceno), feitas no próprio aparelho.
 *
 * O corpo tem um esqueleto de 40 ossos tirado do MakeHuman (bacia, coluna, pescoço, cabeça, ombros,
 * braços, mãos, dedos, pernas e pés) com os pesos de pele dele. A pose de repouso do avatar é a pose de
 * ligação: cada quadro gira os ossos em torno das juntas dessa pose e a pele segue por quatérnios duplos.
 * As roupas herdam os pesos da pele mais próxima (como numa roupa de jogo); cabelo, olhos e o resto do
 * rosto vão presos à cabeça. Os pés ficam no chão: depois de posar, o corpo desce ou sobe até o pé mais
 * baixo tocar o piso (no salto, a altura do pulo vem somada).
 */
import * as T from "three";
import { aplicarRosto, camposRosto, pesosRostoNoTempo, type PesosRosto } from "./expressoesAvatar.ts";
import { comporTransformacoes, esqueletoCorpoHumano, posarComOssos, quaternioDuplo, rotacaoEixo, rotacaoEmTorno, type Matriz3, type Transformacao } from "./corpoHumano.ts";

export type AnimacaoAvatar = "parado" | "caminhada" | "salto" | "aceno";
export const ANIMACOES_AVATAR: { chave: AnimacaoAvatar; rotulo: string }[] = [
  { chave: "parado", rotulo: "Parado" },
  { chave: "caminhada", rotulo: "Caminhada" },
  { chave: "salto", rotulo: "Salto" },
  { chave: "aceno", rotulo: "Aceno" },
];

type V3 = [number, number, number];
/** Rotação de cada osso em radianos, em torno de x, y e z do mundo (aplicadas nessa ordem). */
export type PoseAvatar = { ossos: Record<string, V3>; altura?: number; aterramento?: boolean };

const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const misturar = (a: number, b: number, t: number) => a + (b - a) * t;

/** Interpola quadros-chave [tempo 0..1, valores] com transição suave entre eles. */
function chaves(u: number, quadros: [number, Record<string, V3>, number?][]): PoseAvatar {
  let i = 0;
  while (i < quadros.length - 2 && u >= quadros[i + 1][0]) i++;
  const [ta, a, ha = 0] = quadros[i], [tb, b, hb = 0] = quadros[i + 1];
  const t = suave(ta, tb, u), ossos: Record<string, V3> = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const va = a[k] ?? [0, 0, 0], vb = b[k] ?? [0, 0, 0];
    ossos[k] = [misturar(va[0], vb[0], t), misturar(va[1], vb[1], t), misturar(va[2], vb[2], t)];
  }
  return { ossos, altura: misturar(ha, hb, t) };
}

/** Ajustes do aceno (frações do giro do braço e quanto a clavícula sobe). */
export const AJUSTE_ACENO = { ombro: .58, clavicula: -.04 };
/** Divide um giro (ângulos z·y·x) em dois giros no mesmo eixo: a fração k e o restante. */
function repartir([x, y, z]: V3, k: number): [V3, V3] {
  const q = new T.Quaternion().setFromEuler(new T.Euler(x, y, z, "ZYX")), id = new T.Quaternion();
  const parte = (f: number): V3 => { const e = new T.Euler().setFromQuaternion(id.clone().slerp(q, f), "ZYX"); return [e.x, e.y, e.z]; };
  return [parte(k), parte(1 - k)];
}

/** Pose de cada animação no tempo t (segundos desde que ela começou). */
export function poseAnimacaoAvatar(tipo: AnimacaoAvatar, t: number): PoseAvatar {
  if (tipo === "caminhada") {
    const f = t / 1.08 * Math.PI * 2, s = Math.sin(f), c = Math.cos(f);
    const perna = (fase: number) => {
      const sf = Math.sin(f + fase), cf = Math.cos(f + fase);
      return {
        quadril: -.36 * sf - .04,
        // o joelho dobra no balanço (perna indo à frente) e um pouco ao receber o peso
        joelho: .06 + .62 * Math.max(0, Math.cos(f + fase - .35)) ** 2 + .1 * Math.max(0, Math.sin(2 * (f + fase) - 2.2)),
        pe: sf > 0 ? -.1 * sf : -.3 * sf * Math.max(0, cf + .2),
      };
    };
    const e = perna(0), d = perna(Math.PI);
    const entrada = suave(0, .5, t);
    const ossos: Record<string, V3> = {
      root: [.03, .07 * s, .03 * c],
      spine04: [.03, -.04 * s, -.015 * c],
      spine01: [.02, -.07 * s, 0],
      neck01: [0, .04 * s, 0],
      "upperleg01.L": [e.quadril, 0, 0], "lowerleg01.L": [e.joelho, 0, 0], "foot.L": [e.pe, 0, 0],
      "upperleg01.R": [d.quadril, 0, 0], "lowerleg01.R": [d.joelho, 0, 0], "foot.R": [d.pe, 0, 0],
      "upperarm01.L": [.3 * s, 0, 0], "lowerarm01.L": [-.18 - .25 * Math.max(0, -s), 0, 0],
      "upperarm01.R": [-.3 * s, 0, 0], "lowerarm01.R": [-.18 - .25 * Math.max(0, s), 0, 0],
    };
    for (const k in ossos) ossos[k] = ossos[k].map(v => v * entrada) as V3;
    return { ossos };
  }
  if (tipo === "salto") {
    const u = (t % 2.1) / 2.1;
    const agachar: Record<string, V3> = {
      spine04: [.32, 0, 0], spine01: [.08, 0, 0], neck01: [-.2, 0, 0],
      "upperleg01.L": [-.75, 0, .03], "lowerleg01.L": [1.25, 0, 0], "foot.L": [-.5, 0, 0],
      "upperleg01.R": [-.75, 0, -.03], "lowerleg01.R": [1.25, 0, 0], "foot.R": [-.5, 0, 0],
      "upperarm01.L": [.65, 0, 0], "lowerarm01.L": [-.35, 0, 0], "upperarm01.R": [.65, 0, 0], "lowerarm01.R": [-.35, 0, 0],
    };
    const impulso: Record<string, V3> = {
      spine04: [-.04, 0, 0], neck01: [-.05, 0, 0],
      "foot.L": [.55, 0, 0], "foot.R": [.55, 0, 0],
      "upperarm01.L": [-2.3, 0, -.15], "lowerarm01.L": [-.2, 0, 0], "upperarm01.R": [-2.3, 0, .15], "lowerarm01.R": [-.2, 0, 0],
    };
    const ar: Record<string, V3> = {
      spine04: [.06, 0, 0],
      "upperleg01.L": [-.55, 0, .04], "lowerleg01.L": [.95, 0, 0], "foot.L": [.25, 0, 0],
      "upperleg01.R": [-.55, 0, -.04], "lowerleg01.R": [.95, 0, 0], "foot.R": [.25, 0, 0],
      "upperarm01.L": [-1.7, 0, -.35], "lowerarm01.L": [-.3, 0, 0], "upperarm01.R": [-1.7, 0, .35], "lowerarm01.R": [-.3, 0, 0],
    };
    const pouso: Record<string, V3> = {
      spine04: [.28, 0, 0], spine01: [.06, 0, 0], neck01: [-.16, 0, 0],
      "upperleg01.L": [-.62, 0, .03], "lowerleg01.L": [1.05, 0, 0], "foot.L": [-.43, 0, 0],
      "upperleg01.R": [-.62, 0, -.03], "lowerleg01.R": [1.05, 0, 0], "foot.R": [-.43, 0, 0],
      "upperarm01.L": [-.6, 0, -.2], "lowerarm01.L": [-.45, 0, 0], "upperarm01.R": [-.6, 0, .2], "lowerarm01.R": [-.45, 0, 0],
    };
    return chaves(u, [[0, {}], [.2, agachar], [.3, impulso], [.36, impulso, .1], [.47, ar, .34], [.58, ar, .1], [.64, pouso], [.82, {}], [1, {}]]);
  }
  if (tipo === "aceno") {
    const subir = suave(0, .55, t), aceno = Math.sin(Math.max(0, t - .45) * 7.2) * suave(.45, .8, t);
    // O giro do braço é repartido entre o deltoide (shoulder01) e o úmero: girando só o úmero, a pele do ombro
    // ficava para trás e rasgava na axila e no alto do ombro.
    const [ombro, umero] = repartir([-.15 * subir, -1.45 * subir, -1.55 * subir], AJUSTE_ACENO.ombro);
    return {
      ossos: {
        spine04: [0, 0, -.025 * subir], spine01: [0, -.05 * subir, .02 * subir],
        head: [-.03 * subir, -.06 * subir, -.05 * subir + .015 * aceno],
        "clavicle.R": [0, 0, AJUSTE_ACENO.clavicula * subir],
        // braço direito aberto pouco acima do ombro, girado para o antebraço subir e balançar de lado
        "shoulder01.R": ombro,
        "upperarm01.R": umero,
        "lowerarm01.R": [-(1.45 + .32 * aceno) * subir, 0, 0],
        "wrist.R": [0, 0, .1 * aceno * subir],
        "upperleg01.L": [-.04 * subir, 0, .02 * subir], "lowerleg01.L": [.1 * subir, 0, 0],
        root: [0, .06 * subir, .015 * subir],
      },
    };
  }
  // Parado: só o peso do corpo indo de leve de um pé para o outro.
  const r = Math.sin(t * .9);
  return { ossos: { root: [0, .012 * r, .01 * r], spine01: [0, -.01 * r, -.008 * r], head: [0, .015 * Math.sin(t * .6), 0] } };
}

const rotacao = ([x, y, z]: V3): Matriz3 => {
  const rz = rotacaoEixo([0, 0, 1], z), ry = rotacaoEixo([0, 1, 0], y), rx = rotacaoEixo([1, 0, 0], x);
  const mm = (A: Matriz3, B: Matriz3) => { const o = new Array(9).fill(0); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[r * 3 + c] += A[r * 3 + k] * B[k * 3 + c]; return o; };
  return mm(rz, mm(ry, rx));
};
const aplicar = (Tr: Transformacao, v: V3): V3 => {
  const R = Tr.R;
  return [R[0] * v[0] + R[1] * v[1] + R[2] * v[2] + Tr.t[0], R[3] * v[0] + R[4] * v[1] + R[5] * v[2] + Tr.t[1], R[6] * v[0] + R[7] * v[1] + R[8] * v[2] + Tr.t[2]];
};

type Pele = { indices: Uint8Array; pesos: Float32Array };

/** Cada ponto herda os pesos dos vértices da pele mais próximos (média pelo inverso da distância). */
export function transferirPesos(pontos: ArrayLike<number>, pele: ArrayLike<number>, peso: Pele, vizinhos = 6): Pele {
  const C = .04, grade = new Map<string, number[]>();
  const chave = (x: number, y: number, z: number) => `${Math.floor(x / C)},${Math.floor(y / C)},${Math.floor(z / C)}`;
  for (let i = 0; i < pele.length / 3; i++) {
    const k = chave(pele[3 * i], pele[3 * i + 1], pele[3 * i + 2]);
    (grade.get(k) ?? grade.set(k, []).get(k)!).push(i);
  }
  const n = pontos.length / 3, indices = new Uint8Array(n * 4), pesos = new Float32Array(n * 4);
  const acumulado = new Map<number, number>();
  for (let j = 0; j < n; j++) {
    const x = pontos[3 * j], y = pontos[3 * j + 1], z = pontos[3 * j + 2];
    const cx = Math.floor(x / C), cy = Math.floor(y / C), cz = Math.floor(z / C);
    const perto: [number, number][] = [];
    for (let raio = 1; raio <= 4 && perto.length < vizinhos; raio++) {
      perto.length = 0;
      for (let a = -raio; a <= raio; a++) for (let b = -raio; b <= raio; b++) for (let c = -raio; c <= raio; c++) {
        const lista = grade.get(`${cx + a},${cy + b},${cz + c}`);
        if (lista) for (const i of lista) perto.push([(x - pele[3 * i]) ** 2 + (y - pele[3 * i + 1]) ** 2 + (z - pele[3 * i + 2]) ** 2, i]);
      }
    }
    perto.sort((p, q) => p[0] - q[0]);
    acumulado.clear();
    for (const [d2, i] of perto.slice(0, vizinhos)) {
      const f = 1 / (Math.sqrt(d2) + .004);
      for (let k = 0; k < 4; k++) {
        const w = peso.pesos[4 * i + k];
        if (w) acumulado.set(peso.indices[4 * i + k], (acumulado.get(peso.indices[4 * i + k]) ?? 0) + f * w);
      }
    }
    const top = [...acumulado].sort((p, q) => q[1] - p[1]).slice(0, 4), soma = top.reduce((s, p) => s + p[1], 0) || 1;
    top.forEach(([o, w], k) => { indices[4 * j + k] = o; pesos[4 * j + k] = w / soma; });
    if (!top.length) pesos[4 * j] = 1;
  }
  return { indices, pesos };
}

/**
 * Liga as animações ao avatar montado por montarBaseAvatarBlender. Devolve `atualizar(tipo, t)`, que posa
 * o avatar no tempo t, e `repousar()`, que volta tudo à pose de repouso.
 */
export function ligarAnimacaoAvatar(raiz: T.Object3D, acelerado = false) {
  const corpo = raiz.children[0] as T.Mesh, juntas = corpo?.geometry.userData.esqueleto as Float32Array | undefined;
  const esq = esqueletoCorpoHumano();
  if (!juntas || !esq) return undefined;
  const { ossos, pais } = esq, nOssos = ossos.length;
  const junta = (b: number): V3 => [juntas[3 * b], juntas[3 * b + 1], juntas[3 * b + 2]];
  const pontaPe = [junta(nOssos), junta(nOssos + 1)];
  const pes = [ossos.indexOf("foot.L"), ossos.indexOf("foot.R")];
  const cabeca = ossos.indexOf("head");
  const posCorpo = corpo.geometry.getAttribute("position") as T.BufferAttribute;
  const repousoCorpo = (posCorpo.array as Float32Array).slice();
  type Peca = { mesh: T.Mesh; atributo: T.BufferAttribute; geometria: T.BufferGeometry; repouso: Float32Array; pele: Pele; normais?: T.BufferAttribute; normaisRepouso?: Float32Array };
  // As normais de repouso giram com a pele: recalcular a malha toda a cada quadro custava quase metade do tempo.
  const normais = (g: T.BufferGeometry) => {
    const n = g.getAttribute("normal") as T.BufferAttribute | undefined;
    return n && n.count === g.getAttribute("position").count && n.itemSize === 3 ? { normais: n, normaisRepouso: (n.array as Float32Array).slice() } : {};
  };
  // Rosto: as expressões mexem numa cópia da pose de repouso, antes de vestir a pele nos ossos.
  const rosto = acelerado ? undefined : camposRosto(repousoCorpo), repousoComRosto = acelerado ? repousoCorpo : repousoCorpo.slice();
  const sobrancelhas = raiz.getObjectByName("Sobrancelhas | fios"), ySobrancelhas = sobrancelhas?.position.y ?? 0;
  const pecas: Peca[] = [{ mesh: corpo, atributo: posCorpo, geometria: corpo.geometry, repouso: repousoComRosto, pele: esq, ...normais(corpo.geometry) }];
  const rigidas: { obj: T.Object3D; base: T.Matrix4; pele?: Pele; centro?: V3; osso?: number }[] = [];
  const ligar = (o: T.Object3D) => {
    if (o === corpo) return;
    if (o.userData.acompanhaCabeca) { rigidas.push({ obj: o, base: o.matrix.clone() }); return; }
    // Objeto na mão: vai inteiro com o osso indicado (a pele mais próxima do centro poderia ser a da coxa).
    if (typeof o.userData.osso === "string" && ossos.indexOf(o.userData.osso) >= 0) {
      rigidas.push({ obj: o, base: o.matrix.clone(), osso: ossos.indexOf(o.userData.osso) }); return;
    }
    const m = o as T.Mesh;
    if (m.isMesh) {
      const a = m.geometry.getAttribute("position") as T.BufferAttribute;
      const solta = !m.matrix.equals(new T.Matrix4()) || m.parent !== raiz && !m.parent?.matrix.equals(new T.Matrix4()) || a.count < 300;
      if (solta) {
        // Peça pequena (botão, zíper): vai inteira com a pele embaixo do seu centro.
        m.geometry.computeBoundingSphere();
        const c = m.geometry.boundingSphere!.center.clone().applyMatrix4(m.matrixWorld);
        rigidas.push({ obj: m, base: m.matrix.clone(), pele: transferirPesos([c.x, c.y, c.z], repousoCorpo, esq), centro: [c.x, c.y, c.z] });
      } else {
        const repouso = (a.array as Float32Array).slice();
        // Roupa que já traz os ossos da pele a que está presa usa esses; o resto herda da pele mais próxima.
        const propria = m.geometry.userData.pele as Pele | undefined;
        pecas.push({ mesh: m, atributo: a, geometria: m.geometry, repouso, pele: propria && propria.pesos.length === a.count * 4 ? propria : transferirPesos(repouso, repousoCorpo, esq), ...normais(m.geometry) });
      }
    }
    for (const f of o.children) ligar(f);
  };
  raiz.updateMatrixWorld(true);
  for (const f of raiz.children) ligar(f);
  for (const r of rigidas) r.obj.matrixAutoUpdate = false;
  const bones = acelerado ? ossos.map(() => new T.Bone()) : [];
  // Na maquete as matrizes do rig movem corpo e roupa diretamente na GPU.
  // O editor continua com a deformação por quatérnios duplos e expressões no CPU.
  const skeleton = acelerado ? new T.Skeleton(bones, bones.map(() => new T.Matrix4())) : undefined;
  if (skeleton) for (const p of pecas) {
    const original = p.mesh;
    const skin = new T.SkinnedMesh(p.geometria, original.material);
    const pai = original.parent!;
    skin.name = original.name;
    skin.matrix.copy(original.matrix);
    skin.matrix.decompose(skin.position, skin.quaternion, skin.scale);
    skin.bindMode = T.DetachedBindMode;
    skin.bind(skeleton, new T.Matrix4());
    skin.geometry.setAttribute("skinIndex", new T.Uint8BufferAttribute(p.pele.indices, 4));
    skin.geometry.setAttribute("skinWeight", new T.Float32BufferAttribute(p.pele.pesos, 4));
    pai.add(skin);
    original.removeFromParent();
    for(const filho of original.children.slice())skin.add(filho);
  }
  raiz.traverse(o => { o.frustumCulled = false; });

  const identidade: Transformacao = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
  const globais = (pose: PoseAvatar) => {
    const g: Transformacao[] = [];
    for (let b = 0; b < nOssos; b++) {
      const r = pose.ossos[ossos[b]], local = r ? rotacaoEmTorno(rotacao(r), junta(b)) : identidade;
      g[b] = pais[b] < 0 ? local : comporTransformacoes(g[pais[b]], local);
    }
    // Pés no chão: o ponto mais baixo entre tornozelos e pontas dos pés volta à altura de repouso.
    let desce = 0;
    if (pose.aterramento !== false) {
      desce = Infinity;
      for (let k = 0; k < 2; k++) {
        const pai = g[pais[pes[k]]], tornozelo = aplicar(pai, junta(pes[k])), ponta = aplicar(g[pes[k]], pontaPe[k]);
        desce = Math.min(desce, tornozelo[1] - junta(pes[k])[1], ponta[1] - pontaPe[k][1]);
      }
    }
    const dy = -desce + (pose.altura ?? 0);
    // Objetos novos: a identidade é compartilhada entre ossos e não pode acumular o ajuste de um quadro para o outro.
    return g.map(x => ({ R: x.R, t: [x.t[0], x.t[1] + dy, x.t[2]] as V3 }));
  };
  const matriz = (x: Transformacao) => new T.Matrix4().set(x.R[0], x.R[1], x.R[2], x.t[0], x.R[3], x.R[4], x.R[5], x.t[1], x.R[6], x.R[7], x.R[8], x.t[2], 0, 0, 0, 1);
  const posar = (pose: PoseAvatar, expressao?: PesosRosto) => {
    if (rosto) {
      const e = expressao ?? { sorriso: 0, abre: 0, sobe: 0, franze: 0, piscar: 0 };
      aplicarRosto(rosto, repousoCorpo, repousoComRosto, e);
      // Os fios da sobrancelha são uma malha à parte: sobem e descem com a pele da testa.
      if (sobrancelhas) sobrancelhas.position.y = ySobrancelhas + rosto.sobrancelha * (.85 * e.sobe - .4 * e.franze);
    }
    const g = globais(pose), duplos = g.map(quaternioDuplo);
    if (skeleton) g.forEach((tr,i) => bones[i].matrixWorld.copy(matriz(tr)));
    else for (const p of pecas) {
      posarComOssos(p.repouso, p.atributo.array as Float32Array, duplos, p.pele, p.normaisRepouso, p.normais?.array as Float32Array | undefined);
      p.atributo.needsUpdate = true;
      if (p.normais) p.normais.needsUpdate = true; else p.geometria.computeVertexNormals();
    }
    const mCabeca = matriz(g[cabeca]), saida = new Float32Array(3);
    for (const r of rigidas) {
      if (r.osso !== undefined) { r.obj.matrix.multiplyMatrices(matriz(g[r.osso]), r.base); continue; }
      if (!r.pele) { r.obj.matrix.multiplyMatrices(mCabeca, r.base); continue; }
      posarComOssos(r.centro!, saida, duplos, r.pele);
      // translação da pele sob o centro, com a rotação do osso principal dela
      const principal = g[r.pele.indices[0]], m = matriz(principal);
      const movido = new T.Vector3(...r.centro!).applyMatrix4(m);
      m.setPosition(m.elements[12] + saida[0] - movido.x, m.elements[13] + saida[1] - movido.y, m.elements[14] + saida[2] - movido.z);
      r.obj.matrix.multiplyMatrices(m, r.base);
    }
    raiz.updateMatrixWorld(true);
  };
  return {
    /** Posa no tempo t; o rosto troca de expressão sozinho e pisca (`semente` muda a sequência, `rosto` fixa uma). */
    atualizar(tipo: AnimacaoAvatar, t: number, semente = 0, rosto?: PesosRosto) {
      posar(poseAnimacaoAvatar(tipo, t), rosto ?? pesosRostoNoTempo(t, semente, tipo === "aceno" ? "alegre" : undefined));
    },
    aplicarPose(pose:PoseAvatar) { posar(pose); },
    repousar() { posar({ ossos: {} }); },
    /**
     * Parado na pose de repouso, só o rosto vivo: as expressões e as piscadas mexem os vértices do rosto direto,
     * sem vestir a pele nos ossos (barato, cabe em todo quadro). Só vale fora de uma animação.
     */
    rostoVivo(t: number, semente = 0) {
      if (!rosto) return false;
      const e = pesosRostoNoTempo(t, semente);
      aplicarRosto(rosto, repousoCorpo, posCorpo.array as Float32Array, e);
      posCorpo.needsUpdate = true;
      if (sobrancelhas) { sobrancelhas.position.y = ySobrancelhas + rosto.sobrancelha * (.85 * e.sobe - .4 * e.franze); sobrancelhas.updateMatrixWorld(); }
      return true;
    },
    dispose() { skeleton?.dispose(); },
    /** Só para testes: as transformações dos ossos numa pose. */
    globais,
  };
}

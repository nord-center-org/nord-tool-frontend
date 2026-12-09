import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { SlugNpc } from "@/react-app/utils/centralEquipe/rotinaNpc";
import type { criarPersonagem3d } from "./personagemEscritorio3d";

type Ator = ReturnType<typeof criarPersonagem3d>;

/** A cena usa os personagens procedurais enquanto não há modelos liberados para publicação. */
export const MODELOS_GLB: ReadonlySet<SlugNpc> = new Set<SlugNpc>();

const ALTURA = 1.85;
const ASSENTO = .5;
/** Altura (m) da base do quadril, que pousa no assento. */
const BASE_QUADRIL = .285 * 1.85;
/** Alturas das juntas como fração da altura, conferidas nos modelos gerados (cabeça grande, pernas curtas, como no desenho). */
const MARCOS = { quadril: .285, joelho: .157, ombro: .585, cotovelo: .47, pulso: .36, pescoco: .686 };
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

type Osso = "tronco" | "cabeca" | "ombroE" | "antebracoE" | "ombroD" | "antebracoD" | "coxaE" | "canelaE" | "coxaD" | "canelaD";
const ORDEM: Osso[] = ["tronco", "cabeca", "ombroE", "antebracoE", "ombroD", "antebracoD", "coxaE", "canelaE", "coxaD", "canelaD"];
type Lado = "E" | "D";
type Medidas = {
  perna: Record<Lado, T.Vector2>; // centro (x,z) de cada perna
  braco: Record<Lado, T.Vector2>; // centro (x,z) de cada mão, braço pendurado
  divisa: Record<Lado, number>;   // |x| a partir do qual o vértice é do braço
  pescocoZ: number;
};

/** Faixa de vértices numa altura (fração da altura) separada em blocos pelos vãos em x. */
function blocos(pos: T.BufferAttribute | T.InterleavedBufferAttribute, de: number, ate: number) {
  const pts: [number, number][] = [];
  for (let k = 0; k < pos.count; k++) { const f = pos.getY(k) / ALTURA; if (f >= de && f < ate) pts.push([pos.getX(k), pos.getZ(k)]); }
  pts.sort((a, b) => a[0] - b[0]);
  const grupos: [number, number][][] = [];
  for (const pt of pts) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && pt[0] - ultimo[ultimo.length - 1][0] < .012 * ALTURA) ultimo.push(pt); else grupos.push([pt]);
  }
  return grupos.filter(g => g.length > 20).map(g => ({
    min: g[0][0], max: g[g.length - 1][0],
    centro: new T.Vector2(g.reduce((s, p) => s + p[0], 0) / g.length, g.reduce((s, p) => s + p[1], 0) / g.length),
  }));
}

/** Mede pernas, mãos e pescoço direto na malha: cada modelo gerado tem o corpo um pouco deslocado. */
function medir(pos: T.BufferAttribute | T.InterleavedBufferAttribute): Medidas {
  const pernas = blocos(pos, .08, .2);
  const e = pernas[0]?.centro ?? new T.Vector2(-.064 * ALTURA, 0), dd = pernas[pernas.length - 1]?.centro ?? new T.Vector2(.064 * ALTURA, 0);
  const faixa = blocos(pos, .31, .4);
  const tronco = faixa.length >= 3 ? faixa.slice(1, -1) : [];
  const meio = (e.x + dd.x) / 2;
  const maoE = faixa.length >= 3 ? faixa[0] : undefined, maoD = faixa.length >= 3 ? faixa[faixa.length - 1] : undefined;
  const pescoco = blocos(pos, MARCOS.pescoco - .01, MARCOS.pescoco + .01)[0]?.centro.y ?? 0;
  return {
    perna: { E: e.clone().setX(e.x - meio), D: dd.clone().setX(dd.x - meio) },
    braco: {
      E: maoE ? maoE.centro.clone().setX(maoE.centro.x - meio) : new T.Vector2(-.13 * ALTURA, 0),
      D: maoD ? maoD.centro.clone().setX(maoD.centro.x - meio) : new T.Vector2(.13 * ALTURA, 0),
    },
    divisa: {
      E: maoE && tronco.length ? meio - (maoE.max + tronco[0].min) / 2 : .112 * ALTURA,
      D: maoD && tronco.length ? (maoD.min + tronco[tronco.length - 1].max) / 2 - meio : .112 * ALTURA,
    },
    pescocoZ: pescoco,
  };
}

/** Pesos de pele por região: cabeça, braços (acima/abaixo do cotovelo), pernas (acima/abaixo do joelho) e o resto no tronco. */
function pesar(geo: T.BufferGeometry, med: Medidas) {
  const pos = geo.attributes.position, n = pos.count;
  const indices = new Uint16Array(n * 4), pesos = new Float32Array(n * 4);
  const idx = (o: Osso) => ORDEM.indexOf(o);
  const folga = .012 * ALTURA;
  for (let k = 0; k < n; k++) {
    const f = pos.getY(k) / ALTURA, x = pos.getX(k), lado: Lado = x < 0 ? "E" : "D", ax = Math.abs(x);
    const cabeca = suave(MARCOS.pescoco - .02, MARCOS.pescoco + .02, f);
    const braco = suave(med.divisa[lado] - folga, med.divisa[lado] + folga, ax) * suave(MARCOS.quadril - .01, MARCOS.quadril + .02, f) * (1 - suave(MARCOS.ombro - .02, MARCOS.ombro + .03, f));
    const ante = 1 - suave(MARCOS.cotovelo - .025, MARCOS.cotovelo + .025, f);
    const perna = (1 - suave(MARCOS.quadril - .05, MARCOS.quadril, f)) * (1 - braco);
    const canela = 1 - suave(MARCOS.joelho - .03, MARCOS.joelho + .03, f);
    const lista: [Osso, number][] = [
      ["cabeca", cabeca],
      [`ombro${lado}`, braco * (1 - ante) * (1 - cabeca)],
      [`antebraco${lado}`, braco * ante * (1 - cabeca)],
      [`coxa${lado}`, perna * (1 - canela)],
      [`canela${lado}`, perna * canela],
    ];
    const usado = lista.reduce((s, [, p]) => s + p, 0);
    lista.push(["tronco", Math.max(0, 1 - usado)]);
    lista.sort((a, b) => b[1] - a[1]);
    const total = lista.slice(0, 4).reduce((s, [, p]) => s + p, 0) || 1;
    for (let j = 0; j < 4; j++) { indices[k * 4 + j] = idx(lista[j][0]); pesos[k * 4 + j] = lista[j][1] / total; }
  }
  geo.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
  geo.setAttribute("skinWeight", new T.Float32BufferAttribute(pesos, 4));
}

const BAIXO = new T.Vector3(0, -1, 0), d = new T.Vector3(), q = new T.Quaternion();
const carregador = new GLTFLoader();

/**
 * Troca o boneco montado em código pelo modelo esculpido, com um esqueleto simples
 * que segue as juntas da animação existente (andar, sentar, digitar, conversar).
 * Se o arquivo não carregar, o boneco atual continua em cena.
 */
export async function vestirModeloGlb(ator: Ator, slug: SlugNpc, cancelado: () => boolean) {
  const gltf = await carregador.loadAsync(`/assets/team/3d/${slug}.glb`);
  if (cancelado()) { liberar(gltf.scene); return undefined; }
  const pronta = gltf.scene.getObjectByProperty("isSkinnedMesh", true) as T.SkinnedMesh | undefined;
  if (pronta) return usarEsqueletoPronto(ator, gltf.scene, pronta);
  let malha: T.Mesh | undefined;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o => { if (!malha && (o as T.Mesh).isMesh) malha = o as T.Mesh; });
  if (!malha) return undefined;
  const geo = malha.geometry.clone().applyMatrix4(malha.matrixWorld);
  geo.computeBoundingBox();
  const caixa = geo.boundingBox!, escala = ALTURA / (caixa.max.y - caixa.min.y);
  const centro = caixa.getCenter(new T.Vector3());
  geo.translate(-centro.x, -caixa.min.y, -centro.z).scale(escala, escala, escala);
  // Centraliza pelo meio das pernas (os braços deixam a caixa torta) e mede as juntas na malha.
  const pre = blocos(geo.attributes.position, .08, .2);
  if (pre.length >= 2) {
    const c = pre[0].centro.clone().add(pre[pre.length - 1].centro).multiplyScalar(.5);
    geo.translate(-c.x, 0, -c.y);
  }
  const med = medir(geo.attributes.position);
  pesar(geo, med);
  const material = (malha.material as T.MeshStandardMaterial).clone();
  material.metalness = 0; material.roughness = .75;
  material.side = T.DoubleSide; // a malha gerada tem pequenos furos: o lado de dentro aparece no lugar do fundo

  const H = ALTURA, M = MARCOS;
  const ossos = Object.fromEntries(ORDEM.map(o => [o, new T.Bone()])) as Record<Osso, T.Bone>;
  const raiz = new T.Bone();
  raiz.add(ossos.tronco); ossos.tronco.position.set(0, M.quadril * H, 0);
  ossos.tronco.add(ossos.cabeca); ossos.cabeca.position.set(0, (M.pescoco - M.quadril) * H, med.pescocoZ);
  const repouso: Partial<Record<Osso, T.Vector3>> = {};
  const pernaX: Record<Lado, number> = { E: med.perna.E.x, D: med.perna.D.x }, pernaZ: Record<Lado, number> = { E: med.perna.E.y, D: med.perna.D.y };
  for (const lado of ["E", "D"] as const) {
    const ombro = ossos[`ombro${lado}`], ante = ossos[`antebraco${lado}`], coxa = ossos[`coxa${lado}`], canela = ossos[`canela${lado}`];
    const mao = med.braco[lado], s = lado === "E" ? -1 : 1;
    // Ombro um pouco para dentro da mão (o braço desce levemente aberto); cotovelo na linha entre os dois.
    const ombroPos = new T.Vector3(mao.x - s * .012 * H, M.ombro * H, mao.y * .5);
    const pulsoPos = new T.Vector3(mao.x, M.pulso * H, mao.y);
    const cotPos = ombroPos.clone().lerp(pulsoPos, (M.ombro - M.cotovelo) / (M.ombro - M.pulso));
    ossos.tronco.add(ombro); ombro.position.copy(ombroPos).sub(new T.Vector3(0, M.quadril * H, 0));
    ombro.add(ante); ante.position.subVectors(cotPos, ombroPos);
    repouso[`ombro${lado}`] = ante.position.clone().normalize();
    repouso[`antebraco${lado}`] = pulsoPos.clone().sub(cotPos).normalize();
    raiz.add(coxa); coxa.position.set(pernaX[lado], M.quadril * H, pernaZ[lado]);
    coxa.add(canela); canela.position.set(0, (M.joelho - M.quadril) * H, 0);
  }
  const pele = new T.SkinnedMesh(geo, material);
  pele.castShadow = true; pele.receiveShadow = true; pele.userData.geometriaPropria = true; pele.userData.texturaPropria = true;
  const suporte = new T.Group(); suporte.add(raiz, pele);
  suporte.updateMatrixWorld(true);
  pele.bind(new T.Skeleton(ORDEM.map(o => ossos[o])));
  pele.frustumCulled = false;

  ator.grupo.traverse(o => { if ((o as T.Mesh).isMesh) o.visible = false; });
  ator.grupo.add(suporte);

  const apontar = (osso: T.Bone, de: T.Vector3, para: T.Vector3, pai: T.Quaternion | null, base = BAIXO) => {
    d.subVectors(para, de).normalize();
    if (pai) d.applyQuaternion(q.copy(pai).invert());
    osso.quaternion.setFromUnitVectors(base, d);
  };
  return function sincronizar() {
    const { tronco, cabeca, juntas } = ator;
    // O quadril do modelo é mais baixo que o do boneco: em pé fica na altura própria, sentado encosta no assento.
    const sentado = Math.min(1, Math.max(0, (.78 - tronco.position.y) / .274));
    const y = M.quadril * H - (M.quadril * H - ASSENTO) * sentado + (tronco.position.y - (.78 - .274 * sentado)) * .6;
    ossos.tronco.position.set(tronco.position.x, y, tronco.position.z);
    ossos.tronco.quaternion.copy(tronco.quaternion);
    ossos.cabeca.quaternion.copy(cabeca.quaternion);
    for (const p of juntas.pernas) {
      const lado = p.lado < 0 ? "E" : "D", coxa = ossos[`coxa${lado}`], canela = ossos[`canela${lado}`];
      coxa.position.set(pernaX[lado] + tronco.position.x, y, pernaZ[lado] + tronco.position.z);
      apontar(coxa, p.quadril, p.joelho, null);
      apontar(canela, p.joelho, p.tornozelo, coxa.quaternion);
    }
    for (const b of juntas.bracos) {
      const lado = b.lado < 0 ? "E" : "D", ombro = ossos[`ombro${lado}`], ante = ossos[`antebraco${lado}`];
      apontar(ombro, b.ombro, b.cotovelo, null, repouso[`ombro${lado}`]);
      apontar(ante, b.cotovelo, b.mao, ombro.quaternion, repouso[`antebraco${lado}`]);
    }
  };
}

const LADO_X = new T.Vector3(1, 0, 0), dq = new T.Quaternion();
const EIXO = new T.Vector3(0, 1, 0), qa = new T.Quaternion(), qp = new T.Quaternion(), dw = new T.Vector3(), frenteMundo = new T.Vector3();
// Altura do tornozelo do modelo (fração .045 da altura).
const TORNOZELO = .045 * ALTURA;
/** Passo do modelo = o do boneco animado: o corpo anda nessa velocidade; passo menor faz o pé escorregar no chão. */
const PASSO = 1;
/** Quanto do levantar do pé do boneco o modelo usa, e a inclinação da ponta (rad por metro levantado) no balanço. */
const LEVANTAR = .75, PONTA = 1.6;
/** Giro do antebraço ao digitar (rad): palma da coxa para o teclado. */
const PRONACAO = Math.PI / 2;

/** Joelho de uma perna de dois segmentos que liga o quadril ao tornozelo, dobrando para o lado do "polo". */
function dobrarPerna(quadril: T.Vector3, tornozelo: T.Vector3, l1: number, l2: number, polo: T.Vector3) {
  const eixo = tornozelo.clone().sub(quadril);
  const dist = Math.min(Math.max(eixo.length(), Math.abs(l1 - l2) + 1e-4), (l1 + l2) * .9995);
  eixo.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const lado = polo.clone().addScaledVector(eixo, -polo.dot(eixo)).normalize();
  // Se o tornozelo estiver fora de alcance, ele é puxado para a ponta da perna esticada.
  tornozelo.copy(quadril).addScaledVector(eixo, dist);
  return quadril.clone().addScaledVector(eixo, a).addScaledVector(lado, h);
}

/**
 * Modelo que já vem com esqueleto (montado no Blender, pesos automáticos): os ossos apontam ao longo do +Y local,
 * então cada osso gira do seu repouso até a direção da junta correspondente do boneco animado.
 */
function usarEsqueletoPronto(ator: Ator, cena: T.Object3D, pele: T.SkinnedMesh) {
  const ossos = Object.fromEntries(pele.skeleton.bones.map(b => [b.name, b])) as Partial<Record<Osso, T.Bone>>;
  if (!ORDEM.every(o => ossos[o])) return undefined;
  cena.traverse(o => {
    const m = o as T.Mesh; if (!m.isMesh) return;
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    m.userData.geometriaPropria = true; m.userData.texturaPropria = true;
    for (const mat of ([] as T.Material[]).concat(m.material)) {
      const pm = mat as T.MeshStandardMaterial; pm.metalness = 0; pm.roughness = .75; pm.side = T.DoubleSide;
      // Personagem pequeno na tela: sem filtro anisotrópico o mipmap borra rosto e colete.
      if (pm.map) { pm.map.anisotropy = 8; pm.map.needsUpdate = true; }
      // Sem contorno de tinta: no modelo 3D o traço escuro marca as emendas e deixa a silhueta suja.
      pm.userData.outlineParameters = { visible: false };
      // Nitidez: o personagem ocupa poucos pixels e o mipmap escolhido borra olhos e listras do colete. Um viés de
      // LOD negativo busca um nível mais detalhado da textura (a anisotropia segura o serrilhado).
      pm.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <map_fragment>",
          ["#include <map_fragment>", "#ifdef USE_MAP",
            "  diffuseColor.rgb = (texture2D(map, vMapUv, -1.0) * vec4(diffuse, 1.0)).rgb;", "#endif"].join("\n"));
      };
      pm.customProgramCacheKey = () => "personagem-nitido";
    }
  });
  const repouso = Object.fromEntries(ORDEM.map(o => [o, { q: ossos[o]!.quaternion.clone(), p: ossos[o]!.position.clone() }])) as Record<Osso, { q: T.Quaternion; p: T.Vector3 }>;
  const quadril = repouso.tronco.p.y;
  // Joelho e tornozelo de repouso de cada perna (no espaço do modelo): comprimentos reais dos ossos e onde o pé pisa parado.
  const perna = Object.fromEntries((["E", "D"] as const).map(l => {
    const c = repouso[`coxa${l}`], k = repouso[`canela${l}`];
    const joelho = k.p.clone().applyQuaternion(c.q).add(c.p);
    const dir = EIXO.clone().applyQuaternion(k.q).applyQuaternion(c.q);
    const canelaL = (joelho.y - TORNOZELO) / Math.max(.2, -dir.y);
    return [l, { coxa: k.p.length(), canela: canelaL, pe: joelho.clone().addScaledVector(dir, canelaL) }];
  })) as Record<"E" | "D", { coxa: number; canela: number; pe: T.Vector3 }>;
  ator.grupo.traverse(o => { if ((o as T.Mesh).isMesh) o.visible = false; });
  ator.grupo.add(cena);
  // Gira o osso para que seu eixo (+Y no repouso) aponte de "de" para "para", dados em mundo.
  const apontar = (osso: T.Bone, nome: Osso, de: T.Vector3, para: T.Vector3) => {
    dw.subVectors(para, de).normalize();
    osso.parent!.getWorldQuaternion(qa).invert(); dw.applyQuaternion(qa);
    const base = EIXO.clone().applyQuaternion(repouso[nome].q);
    osso.quaternion.setFromUnitVectors(base, dw).multiply(repouso[nome].q);
  };
  const mundo = (o: T.Object3D, v: T.Vector3) => o.localToWorld(v.clone());
  // Orientação de repouso de cada pé no espaço do modelo (coxa · canela · pé).
  const pePlano = Object.fromEntries((["E", "D"] as const).map(l => {
    const pe = pele.skeleton.getBoneByName(`pe${l}`);
    return [l, repouso[`coxa${l}`].q.clone().multiply(repouso[`canela${l}`].q).multiply(pe ? pe.quaternion.clone() : new T.Quaternion())];
  })) as Record<"E" | "D", T.Quaternion>;
  return function sincronizar() {
    const { tronco, cabeca, juntas } = ator;
    const sentado = Math.min(1, Math.max(0, (.78 - tronco.position.y) / .274));
    tronco.updateWorldMatrix(true, false);
    // Desce até o assento pela base do quadril (.285 da altura), não pelo pivô da coxa, que fica mais alto (na cintura).
    const dy = -(Math.min(quadril, BASE_QUADRIL) - ASSENTO) * sentado + (tronco.position.y - (.78 - .274 * sentado)) * .6;
    const desloca = new T.Vector3(tronco.position.x, dy, tronco.position.z);
    ossos.tronco!.position.copy(repouso.tronco.p).add(desloca);
    ossos.tronco!.quaternion.copy(tronco.quaternion).multiply(repouso.tronco.q);
    ossos.cabeca!.quaternion.copy(cabeca.quaternion).multiply(repouso.cabeca.q);
    // Pernas por cinemática inversa na escala do modelo: o pé pisa onde o passo manda e o joelho dobra para a frente.
    ator.grupo.getWorldQuaternion(qa); frenteMundo.set(0, 0, 1).applyQuaternion(qa);
    for (const p of juntas.pernas) {
      const lado = p.lado < 0 ? "E" : "D", coxa = ossos[`coxa${lado}`]!, canela = ossos[`canela${lado}`]!;
      coxa.position.copy(repouso[`coxa${lado}`].p).add(desloca);
      coxa.updateWorldMatrix(true, false);
      const quadrilM = coxa.getWorldPosition(new T.Vector3());
      const { coxa: l1, canela: l2, pe } = perna[lado];
      const alvo = ator.grupo.localToWorld(new T.Vector3(
        pe.x + tronco.position.x * .5,
        TORNOZELO + Math.max(0, p.tornozelo.y - .09) * LEVANTAR,
        pe.z + p.tornozelo.z * PASSO));
      // Sentado: coxa no assento e canela pendurada (o assento é alto para as pernas curtas do desenho).
      if (sentado > 0) alvo.lerp(quadrilM.clone().addScaledVector(frenteMundo, l1 * .97).add(new T.Vector3(0, -l2, 0)), sentado);
      const joelhoM = dobrarPerna(quadrilM, alvo, l1, l2, frenteMundo);
      apontar(coxa, `coxa${lado}`, quadrilM, joelhoM);
      apontar(canela, `canela${lado}`, joelhoM, alvo);
      // Pé (se o modelo tiver): fica nivelado com o chão, girando com o corpo e não com a canela.
      const peOsso = pele.skeleton.getBoneByName(`pe${lado}`);
      if (peOsso) {
        canela.updateWorldMatrix(false, false);
        // No balanço a ponta sobe um pouco (o pé não arrasta e pisa de calcanhar); parado e sentado fica plano.
        const ponta = -PONTA * Math.max(0, p.tornozelo.y - .09) * LEVANTAR * (1 - sentado);
        peOsso.quaternion.copy(canela.getWorldQuaternion(qa).invert()).multiply(coxa.parent!.getWorldQuaternion(qp))
          .multiply(dq.setFromAxisAngle(LADO_X, ponta)).multiply(pePlano[lado]);
      }
    }
    for (const b of juntas.bracos) {
      const lado = b.lado < 0 ? "E" : "D";
      apontar(ossos[`ombro${lado}`]!, `ombro${lado}`, mundo(tronco, b.ombro), mundo(tronco, b.cotovelo));
      const ante = ossos[`antebraco${lado}`]!;
      apontar(ante, `antebraco${lado}`, mundo(tronco, b.cotovelo), mundo(tronco, b.mao));
      // Sentado digitando: o antebraço gira no próprio eixo (pronação) e a palma, que em pé olha para a coxa, vira para baixo.
      if (sentado > 0) ante.quaternion.multiply(qp.setFromAxisAngle(EIXO, b.lado * PRONACAO * sentado));
    }
  };
}

function liberar(raiz: T.Object3D) {
  raiz.traverse(o => {
    const m = o as T.Mesh; if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of ([] as T.Material[]).concat(m.material)) { (mat as T.MeshStandardMaterial).map?.dispose(); mat.dispose(); }
  });
}

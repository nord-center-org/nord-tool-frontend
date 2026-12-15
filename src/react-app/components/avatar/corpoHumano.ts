/**
 * Corpo humano paramétrico do NordTool.
 *
 * As formas vêm de corpos humanos reais do MakeHuman (CC0): a malha base, os alvos de
 * gênero, peso, musculatura, altura, proporções e busto, o esqueleto e os pesos padrão.
 * Qualquer combinação dos controles é uma mistura de corpos reais, por isso o corpo
 * não sai deformado. Os braços são baixados (ou erguidos) por um esqueleto com
 * skinning de quatérnios duplos, que preserva o volume em ombros e cotovelos.
 */

type Alvo = { i: Uint16Array; d: Int16Array; j: number[] };
type Dados = { base: Float32Array; juntas: number[]; nomes: string[]; pesos: DataView; alvos: Map<string, Alvo> };

let dados: Dados | undefined;
let carregando: Promise<void> | undefined;

function bytes(b64: string) {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}

/** Os dados pesam ~2 MB; ficam num pedaço separado, carregado só quando o avatar aparece. */
export function carregarCorpoHumano() {
  carregando ??= import("./dadosCorpoHumano.ts").then(m => {
    const b = bytes(m.BASE_CORPO_HUMANO), v = new DataView(b.buffer);
    const base = Float32Array.from({ length: b.length / 2 }, (_, i) => v.getInt16(i * 2, true) / 1e4);
    const alvos = new Map<string, Alvo>();
    for (const [nome, a] of Object.entries(m.ALVOS_CORPO_HUMANO)) {
      const ib = bytes(a.i), db = bytes(a.d);
      alvos.set(nome, { i: new Uint16Array(ib.buffer), d: new Int16Array(db.buffer), j: a.j });
    }
    dados = { base, juntas: m.JUNTAS_CORPO_HUMANO, nomes: m.NOMES_JUNTAS_CORPO_HUMANO, pesos: new DataView(bytes(m.PESOS_BRACOS_CORPO_HUMANO).buffer), alvos };
  });
  return carregando;
}
export const corpoHumanoPronto = () => !!dados;

let bracos: Float32Array | undefined;
/** Quanto cada vértice pertence ao braço (braço + antebraço + mão), de 0 a 1. Ombro conta como tronco. */
export function pesoBracoCorpoHumano() {
  if (bracos || !dados) return bracos;
  const pw = dados.pesos, r = new Float32Array(dados.base.length / 3);
  for (let o = 0; o < pw.byteLength; o += 6) r[pw.getUint16(o, true)] = (pw.getUint8(o + 4) + pw.getUint8(o + 5)) / 255;
  return (bracos = r);
}

export type ParametrosCorpo = { genero: number; peso: number; musculatura: number; altura: number; proporcoes: number; busto: number };
export type MedidasCorpo = Partial<Record<"genero" | "peso" | "musculatura" | "alturaCorpo" | "proporcoes" | "busto", number>>;

/** Valor que o controle mostra quando a conta ainda não mexeu nele. */
export function valorMedidaCorpo(m: MedidasCorpo, k: keyof MedidasCorpo, tracos?: string) {
  return m[k] ?? (k === "genero" ? (tracos === "feminino" ? 12 : tracos === "masculino" ? 88 : 50) : k === "proporcoes" ? 60 :
    k === "busto" && tracos === "feminino" ? 62 : 50);
}

const limitar = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/**
 * Controles da tela (0 a 100) para os parâmetros do MakeHuman. As faixas foram
 * conferidas nos extremos: dentro delas todo corpo continua plausível.
 */
export function parametrosCorpo(m: MedidasCorpo = {}, tracos?: string): ParametrosCorpo {
  const v = (k: keyof MedidasCorpo) => limitar(valorMedidaCorpo(m, k, tracos) / 100);
  return {
    genero: v("genero"),
    peso: .2 + .65 * v("peso"),
    musculatura: .1 + .8 * v("musculatura"),
    // Em metros: cerca de 18 cm abaixo e acima da média do gênero (o alvo de altura máxima rende o dobro do mínimo).
    altura: v("alturaCorpo") < .5 ? (v("alturaCorpo") - .5) * .98 : (v("alturaCorpo") - .5) * .5,
    proporcoes: .45 + .55 * v("proporcoes"),
    busto: (v("busto") - .5) * 1.6,
  };
}

function tri(v: number) {
  return v < .5 ? { min: 1 - v / .5, average: v / .5, max: 0 } : { min: 0, average: 1 - (v - .5) / .5, max: (v - .5) / .5 };
}

/** Pesos dos alvos, como no MakeHuman (adulto jovem, etnia equilibrada). */
export function pesosAlvos(p: ParametrosCorpo) {
  const w = new Map<string, number>();
  const add = (k: string, x: number) => { if (x) w.set(k, (w.get(k) ?? 0) + x); };
  const M = tri(p.musculatura), P = tri(p.peso);
  for (const [g, gw] of [["f", 1 - p.genero], ["m", p.genero]] as const) {
    if (!gw) continue;
    for (const [mn, mw] of Object.entries(M)) for (const [pn, pw] of Object.entries(P)) add(`u:${g}:${mn}:${pn}`, gw * mw * pw);
    add(`alt:${g}:${p.altura > 0 ? "max" : "min"}`, gw * Math.abs(p.altura));
    add(`prop:${g}:${p.proporcoes > .5 ? "ideal" : "uncommon"}`, gw * Math.abs(p.proporcoes - .5) * 2);
    add(`etn:${g}`, gw);
  }
  add(`busto:${p.busto > 0 ? "maxcup" : "mincup"}`, (1 - p.genero) * Math.abs(p.busto));
  return w;
}

// ---------- álgebra mínima para o esqueleto ----------
type V3 = [number, number, number];
type M3 = number[]; // linha a linha
type Tr = { R: M3; t: V3 };
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mv = (R: M3, v: V3): V3 => [R[0] * v[0] + R[1] * v[1] + R[2] * v[2], R[3] * v[0] + R[4] * v[1] + R[5] * v[2], R[6] * v[0] + R[7] * v[1] + R[8] * v[2]];
const mm = (A: M3, B: M3): M3 => {
  const o: M3 = new Array(9).fill(0);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) for (let k = 0; k < 3; k++) o[r * 3 + c] += A[r * 3 + k] * B[k * 3 + c];
  return o;
};
const tr = (R: M3): M3 => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
function eixoAngulo(eixo: V3, ang: number): M3 {
  const [x, y, z] = norm(eixo), c = Math.cos(ang), s = Math.sin(ang), C = 1 - c;
  return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, y * x * C + z * s, c + y * y * C, y * z * C - x * s, z * x * C - y * s, z * y * C + x * s, c + z * z * C];
}
function entre(a: V3, b: V3) {
  const an = norm(a), bn = norm(b), eixo = cross(an, bn);
  const ang = Math.atan2(Math.hypot(...eixo), dot(an, bn));
  return { eixo: Math.hypot(...eixo) > 1e-9 ? eixo : [0, 0, 1] as V3, ang };
}
const emTorno = (R: M3, h: V3): Tr => { const r = mv(R, h); return { R, t: [h[0] - r[0], h[1] - r[1], h[2] - r[2]] }; };
const compor = (A: Tr, B: Tr): Tr => { const t = mv(A.R, B.t); return { R: mm(A.R, B.R), t: [t[0] + A.t[0], t[1] + A.t[1], t[2] + A.t[2]] }; };
function quat(R: M3): number[] {
  const [m00, m01, m02, m10, m11, m12, m20, m21, m22] = R, tr0 = m00 + m11 + m22;
  if (tr0 > 0) { const s = Math.sqrt(tr0 + 1) * 2; return [.25 * s, (m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s]; }
  if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; return [(m21 - m12) / s, .25 * s, (m01 + m10) / s, (m02 + m20) / s]; }
  if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m02 - m20) / s, (m01 + m10) / s, .25 * s, (m12 + m21) / s]; }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m10 - m01) / s, (m02 + m20) / s, (m12 + m21) / s, .25 * s];
}
/** Quatérnio duplo [w,x,y,z | we,xe,ye,ze] de uma rotação + translação. */
function dq({ R, t }: Tr) {
  const [w, x, y, z] = quat(R);
  return [w, x, y, z,
    .5 * (-t[0] * x - t[1] * y - t[2] * z), .5 * (t[0] * w + t[1] * z - t[2] * y),
    .5 * (-t[0] * z + t[1] * w + t[2] * x), .5 * (t[0] * y - t[1] * x + t[2] * w)];
}

export type PoseCorpo = "repouso" | "bracosLevantados";

/** Gênero usado no peito: curva em S, 30% vira ~6% e 70% vira ~94%. */
export const generoPeito = (g: number) => { const t = limitar((g - .25) / .5); return t * t * (3 - 2 * t); };
let peitoCache: Float32Array | undefined;
/**
 * O MakeHuman deixa as pernas abertas em "A" (pés a ~24% da altura um do outro). Em pé e à vontade, os pés ficam
 * mais ou menos na largura do quadril (~13 a 14% da altura, de centro a centro). As pernas são inclinadas para dentro
 * a partir da virilha, retas, sem mexer no quadril nem nas mãos.
 */
function aproximarPes(pos: Float32Array, genero: number) {
  const br = pesoBracoCorpoHumano()!;
  // Altura medida fora dos braços: com os braços erguidos as mãos passam da cabeça.
  let topo = 0;
  for (let i = 1; i < pos.length; i += 3) if (br[(i - 1) / 3] < .5) topo = Math.max(topo, pos[i]);
  let virilha = Infinity;
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1] / topo;
    if (Math.abs(pos[i]) < .006 && y > .35 && y < .6 && br[i / 3] < .1) virilha = Math.min(virilha, pos[i + 1]);
  }
  if (!Number.isFinite(virilha)) return;
  let soma = 0, n = 0;
  for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] < .04 * topo) { soma += Math.abs(pos[i]); n++; }
  const atual = soma / n, alvo = topo * (.066 + .005 * genero), d = atual - alvo;
  if (!n || d <= 0) return;
  const tornozelo = .06 * topo;
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1];
    if (y >= virilha) continue;
    let s = limitar((virilha - y) / (virilha - tornozelo));
    s = s < .12 ? s * s / .24 : s - .06; // entra suave na virilha e segue reto
    pos[i] -= Math.sign(pos[i]) * d * limitar(s / .94) * (1 - limitar(br[i / 3]));
  }
}
/** Região do peito (0 a 1), tirada da área que o alvo de busto do MakeHuman mexe, com borda suave. */
function mascaraPeito() {
  if (peitoCache) return peitoCache;
  const r = new Float32Array(dados!.base.length / 3), a = dados!.alvos.get("busto:maxcup");
  if (a) {
    let max = 0;
    const m = Array.from(a.i, (_, k) => { const d = Math.hypot(a.d[3 * k], a.d[3 * k + 1], a.d[3 * k + 2]); max = Math.max(max, d); return d; });
    m.forEach((d, k) => { const t = limitar(d / (max * .2)); r[a.i[k]] = t * t * (3 - 2 * t); });
  }
  return (peitoCache = r);
}

/** Gera as posições (13.380 vértices, metros, pés em y=0) de um corpo humano real. */
export function gerarCorpoHumano(p: ParametrosCorpo, pose: PoseCorpo = "repouso") {
  if (!dados) throw new Error("Corpo humano ainda não carregado: chame carregarCorpoHumano().");
  const pos = dados.base.slice(), J = dados.juntas.slice();
  // No peito o gênero decide mais rápido: corpo masculino fica de peito masculino mesmo com um pouco de traço
  // feminino na mistura (e vice-versa); fora do peito a mistura segue linear.
  const pesos = pesosAlvos(p), pesosPeito = pesosAlvos({ ...p, genero: generoPeito(p.genero) }), peito = mascaraPeito();
  for (const nome of new Set([...pesos.keys(), ...pesosPeito.keys()])) {
    const a = dados.alvos.get(nome);
    if (!a) continue;
    const w = pesos.get(nome) ?? 0, wp = pesosPeito.get(nome) ?? 0;
    for (let k = 0; k < a.i.length; k++) {
      const c = peito[a.i[k]], f = (w + (wp - w) * c) / 1e4, o = a.i[k] * 3;
      pos[o] += f * a.d[3 * k]; pos[o + 1] += f * a.d[3 * k + 1]; pos[o + 2] += f * a.d[3 * k + 2];
    }
    for (let k = 0; k < J.length; k++) J[k] += w * a.j[k];
  }
  const junta = (n: string): V3 => { const i = dados!.nomes.indexOf(n) * 3; return [J[i], J[i + 1], J[i + 2]]; };
  // Três transformações por lado: ombro, ombro∘úmero, ombro∘úmero∘antebraço (e mão).
  const lados = [".L", ".R"].map((l, k) => {
    const sx = k === 0 ? 1 : -1;
    const hs = junta("shoulder01" + l), hu = junta("upperarm01" + l), e = junta("lowerarm01" + l), pu = junta("wrist" + l);
    const erguer = pose === "bracosLevantados";
    const a = erguer ? .5 : .14;
    const alvo: V3 = erguer ? [sx * Math.sin(a), Math.cos(a), .12] : [sx * Math.sin(a), -Math.cos(a), .02];
    const { eixo, ang } = entre(sub(e, hu), alvo);
    const parteOmbro = erguer ? .32 : .2;
    const S = emTorno(eixoAngulo(eixo, parteOmbro * ang), hs);
    const SU = compor(S, emTorno(eixoAngulo(eixo, (1 - parteOmbro) * ang), hu));
    const Rf = eixoAngulo(eixo, ang), na = norm(alvo);
    const alvoAnte: V3 = erguer ? [na[0], na[1], na[2] + .25] : [na[0], na[1], na[2] + .16];
    const { eixo: ex, ang: an } = entre(sub(pu, e), mv(tr(Rf), alvoAnte));
    const SUL = compor(SU, emTorno(eixoAngulo(ex, an), e));
    return [dq(S), dq(SU), dq(SUL)];
  });
  const pw = dados.pesos, b = new Float64Array(8);
  for (let o = 0; o < pw.byteLength; o += 6) {
    const i = pw.getUint16(o, true), lado = lados[pw.getUint8(o + 2)];
    const ws = [pw.getUint8(o + 3) / 255, pw.getUint8(o + 4) / 255, pw.getUint8(o + 5) / 255];
    const w0 = Math.max(0, 1 - ws[0] - ws[1] - ws[2]);
    b.fill(0); b[0] = w0;
    for (let k = 0; k < 3; k++) {
      const q = lado[k], s = q[0] < 0 ? -ws[k] : ws[k]; // mesmo hemisfério da identidade
      for (let c = 0; c < 8; c++) b[c] += s * q[c];
    }
    const n = Math.hypot(b[0], b[1], b[2], b[3]);
    const [w, x, y, z, we, xe, ye, ze] = Array.from(b, v => v / n);
    const o3 = i * 3, v: V3 = [pos[o3], pos[o3 + 1], pos[o3 + 2]];
    const u: V3 = [x, y, z], uv = cross(u, v), uuv = cross(u, uv);
    pos[o3] = v[0] + 2 * (w * uv[0] + uuv[0]) + 2 * (-we * x + xe * w - ye * z + ze * y);
    pos[o3 + 1] = v[1] + 2 * (w * uv[1] + uuv[1]) + 2 * (-we * y + xe * z + ye * w - ze * x);
    pos[o3 + 2] = v[2] + 2 * (w * uv[2] + uuv[2]) + 2 * (-we * z - xe * y + ye * x + ze * w);
  }
  let chao = Infinity;
  for (let i = 1; i < pos.length; i += 3) chao = Math.min(chao, pos[i]);
  for (let i = 1; i < pos.length; i += 3) pos[i] -= chao;
  aproximarPes(pos, p.genero);
  return pos;
}

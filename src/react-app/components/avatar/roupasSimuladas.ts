/**
 * Peças de roupa com caimento de tecido de verdade.
 *
 * Cada peça foi simulada como pano sobre o corpo neutro no Blender (ferramenta livre, feita
 * fora do app) e cada vértice ficou preso a um triângulo do corpo: ponto na pele + deslocamento
 * no quadro local da pele. No app a peça é remontada sobre o corpo atual, então segue qualquer
 * proporção e a pose dos braços sem serviço de fora. As dobras e a sombra delas vêm junto.
 */

export type RoupaSimulada = {
  n: number;
  tri: Uint16Array;
  u: Float32Array;
  v: Float32Array;
  /** tangente, binormal e normal (m), três por vértice */
  desloca: Float32Array;
  /** sombra assada nas dobras e no contato com o corpo, 0 a 1 */
  ao: Float32Array;
  /** vértices de transição (axila, cava): segundo vínculo, no braço, e quanto dele entra */
  mistura: Float32Array;
  segunda: Map<number, { tri: number; u: number; v: number; d: [number, number, number] }>;
  faces: number[];
  bordas: Array<[number, number]>;
  borda: Uint8Array;
};

let pecas: Map<string, RoupaSimulada> | undefined;
let carregando: Promise<void> | undefined;

function bytes(b64: string) {
  return Uint8Array.from(atob(b64), c => c.charCodeAt(0));
}

function decodificar(n: number, v: string, x: string, f: string): RoupaSimulada {
  const vb = bytes(v), d = new DataView(vb.buffer);
  const tri = new Uint16Array(n), u = new Float32Array(n), w = new Float32Array(n), desloca = new Float32Array(n * 3), ao = new Float32Array(n), mistura = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const o = 14 * i;
    tri[i] = d.getUint16(o, true);
    u[i] = d.getUint16(o + 2, true) / 65535;
    w[i] = d.getUint16(o + 4, true) / 65535;
    for (let e = 0; e < 3; e++) desloca[3 * i + e] = d.getInt16(o + 6 + 2 * e, true) / 1e4;
    ao[i] = d.getUint8(o + 12) / 255;
    mistura[i] = d.getUint8(o + 13) / 255;
  }
  const xb = bytes(x), dx = new DataView(xb.buffer), segunda: RoupaSimulada["segunda"] = new Map();
  for (let o = 0; o < xb.length; o += 14) segunda.set(dx.getUint16(o, true), {
    tri: dx.getUint16(o + 2, true), u: dx.getUint16(o + 4, true) / 65535, v: dx.getUint16(o + 6, true) / 65535,
    d: [dx.getInt16(o + 8, true) / 1e4, dx.getInt16(o + 10, true) / 1e4, dx.getInt16(o + 12, true) / 1e4],
  });
  const fb = bytes(f), faces = Array.from(new Uint16Array(fb.buffer, 0, fb.length / 2));
  // Bordas abertas (barra, gola, punhos): aresta usada por uma face só.
  const contagem = new Map<number, number>(), sentido = new Map<number, [number, number]>();
  for (let t = 0; t < faces.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = faces[t + k], b = faces[t + (k + 1) % 3], chave = Math.min(a, b) * 65536 + Math.max(a, b);
    contagem.set(chave, (contagem.get(chave) ?? 0) + 1);
    sentido.set(chave, [a, b]);
  }
  const bordas: Array<[number, number]> = [], borda = new Uint8Array(n);
  for (const [chave, c] of contagem) if (c === 1) {
    const [a, b] = sentido.get(chave)!;
    bordas.push([a, b]); borda[a] = borda[b] = 1;
  }
  return { n, tri, u, v: w, desloca, ao, mistura, segunda, faces, bordas, borda };
}

/** Os dados ficam num pedaço separado, carregado junto com o corpo. */
export function carregarRoupasSimuladas() {
  carregando ??= import("./dadosRoupasSimuladas.ts").then(m => {
    pecas = new Map(Object.entries(m.ROUPAS_SIMULADAS).map(([k, p]) => [k, decodificar(p.n, p.v, p.x, p.f)]));
  });
  return carregando;
}

export const roupasSimuladasProntas = () => !!pecas;

/** Liga ou desliga as peças simuladas (as procedurais ficam como reserva). */
export const AJUSTES_ROUPA_SIMULADA = { ativo: true };

export function roupaSimulada(chave: string) {
  return AJUSTES_ROUPA_SIMULADA.ativo ? pecas?.get(chave) : undefined;
}

const normaisCache = new WeakMap<object, Float32Array>();
/** Normais de vértice (média ponderada pela área), iguais às do three. */
export function normaisCorpo(pos: ArrayLike<number>, faces: ArrayLike<number>) {
  const existente = normaisCache.get(pos as object);
  if (existente) return existente;
  const N = new Float32Array(pos.length);
  for (let t = 0; t < faces.length; t += 3) {
    const a = faces[t] * 3, b = faces[t + 1] * 3, c = faces[t + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    for (const k of [a, b, c]) { N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; }
  }
  for (let i = 0; i < N.length; i += 3) {
    const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
    N[i] /= l; N[i + 1] /= l; N[i + 2] /= l;
  }
  normaisCache.set(pos as object, N);
  return N;
}

/**
 * Remonta a peça sobre um corpo (posições e normais por vértice, mesma topologia do corpo neutro).
 * Grava as posições em `saida` e, se pedido, a normal da pele sob cada vértice em `normalPele`.
 */
function ponto(t: number, u: number, v: number, dt: number, db: number, dn: number, pos: ArrayLike<number>, nor: ArrayLike<number>, faces: ArrayLike<number>, o: number[]) {
  const a = faces[3 * t] * 3, b = faces[3 * t + 1] * 3, c = faces[3 * t + 2] * 3, w = 1 - u - v;
  let nx = w * nor[a] + u * nor[b] + v * nor[c], ny = w * nor[a + 1] + u * nor[b + 1] + v * nor[c + 1], nz = w * nor[a + 2] + u * nor[b + 2] + v * nor[c + 2];
  let l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  let tx = pos[b] - pos[a], ty = pos[b + 1] - pos[a + 1], tz = pos[b + 2] - pos[a + 2];
  const k = tx * nx + ty * ny + tz * nz; tx -= k * nx; ty -= k * ny; tz -= k * nz;
  l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
  const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
  o[0] = w * pos[a] + u * pos[b] + v * pos[c] + dt * tx + db * bx + dn * nx;
  o[1] = w * pos[a + 1] + u * pos[b + 1] + v * pos[c + 1] + dt * ty + db * by + dn * ny;
  o[2] = w * pos[a + 2] + u * pos[b + 2] + v * pos[c + 2] + dt * tz + db * bz + dn * nz;
  o[3] = nx; o[4] = ny; o[5] = nz;
}

/**
 * Remonta a peça sobre um corpo (posições e normais por vértice, mesma topologia do corpo neutro).
 * Grava as posições em `saida` e, se pedido, a normal da pele sob cada vértice em `normalPele`.
 * Na axila e na cava o vértice segue em parte o tronco e em parte o braço, sem rasgar ao erguer o braço.
 */
export function vestirRoupaSimulada(r: RoupaSimulada, pos: ArrayLike<number>, nor: ArrayLike<number>, faces: ArrayLike<number>, saida: Float32Array, normalPele?: Float32Array, afinar = 0, encolher = 1) {
  const o = [0, 0, 0, 0, 0, 0], q = [0, 0, 0, 0, 0, 0];
  // `afinar` aproxima o pano da pele (a simulação usa uma colisão grossa) e `encolher` diminui o que sobra,
  // mantendo as dobras com a mesma forma, só mais rasas. Nunca abaixo de 2 mm da pele.
  const fino = (dn: number) => (afinar > 0 || encolher < 1) && dn > .002 ? .002 + Math.max(0, dn - .002 - afinar) * encolher : dn;
  for (let i = 0; i < r.n; i++) {
    ponto(r.tri[i], r.u[i], r.v[i], r.desloca[3 * i], r.desloca[3 * i + 1], fino(r.desloca[3 * i + 2]), pos, nor, faces, o);
    const s = r.segunda.get(i), m = r.mistura[i];
    if (s && m > 0) {
      ponto(s.tri, s.u, s.v, s.d[0], s.d[1], fino(s.d[2]), pos, nor, faces, q);
      for (let e = 0; e < 6; e++) o[e] += (q[e] - o[e]) * m;
    }
    saida[3 * i] = o[0]; saida[3 * i + 1] = o[1]; saida[3 * i + 2] = o[2];
    if (normalPele) {
      const l = Math.hypot(o[3], o[4], o[5]) || 1;
      normalPele[3 * i] = o[3] / l; normalPele[3 * i + 1] = o[4] / l; normalPele[3 * i + 2] = o[5] / l;
    }
  }
}

/**
 * Onde a pele, ao mexer o braço ou mudar o corpo, passa por fora do pano (axila, cava, quadril),
 * o pano é empurrado para fora ao longo da normal da pele, até ficar a `folga` dela.
 */
export function afastarDaPele(pano: Float32Array, n: number, pos: ArrayLike<number>, nor: ArrayLike<number>, folga = .004, raio = .025, abaixoDe = Infinity, ignorar?: ArrayLike<number>) {
  const C = raio, grade = new Map<number, number[]>();
  const chave = (x: number, y: number, z: number) => ((Math.floor(x / C) + 512) * 1024 + (Math.floor(y / C) + 512)) * 1024 + (Math.floor(z / C) + 512);
  for (let i = 0; i < pos.length / 3; i++) {
    // `ignorar` (0 a 1 por vértice da pele): pele que não empurra este pano, como a mão encostada na calça.
    if (ignorar && ignorar[i] > .5) continue;
    const k = chave(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]);
    (grade.get(k) ?? grade.set(k, []).get(k)!).push(i);
  }
  for (let passo = 0; passo < 2; passo++) for (let j = 0; j < n; j++) {
    const x = pano[3 * j], y = pano[3 * j + 1], z = pano[3 * j + 2];
    if (y > abaixoDe) continue;
    const cx = Math.floor(x / C), cy = Math.floor(y / C), cz = Math.floor(z / C);
    let ex = 0, ey = 0, ez = 0, maior = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      const lista = grade.get(((cx + a + 512) * 1024 + (cy + b + 512)) * 1024 + (cz + c + 512));
      if (!lista) continue;
      for (const i of lista) {
        const dx = x - pos[3 * i], dy = y - pos[3 * i + 1], dz = z - pos[3 * i + 2];
        if (dx * dx + dy * dy + dz * dz > raio * raio) continue;
        const d = dx * nor[3 * i] + dy * nor[3 * i + 1] + dz * nor[3 * i + 2];
        // Só conta pele logo abaixo do pano (lado de dentro, mas não do outro lado do membro).
        if (d >= folga || d < -raio * .6) continue;
        const falta = folga - d;
        if (falta > maior) { maior = falta; ex = nor[3 * i]; ey = nor[3 * i + 1]; ez = nor[3 * i + 2]; }
      }
    }
    if (maior > 0) { pano[3 * j] += ex * maior; pano[3 * j + 1] += ey * maior; pano[3 * j + 2] += ez * maior; }
  }
}

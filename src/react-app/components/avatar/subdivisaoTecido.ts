/**
 * Subdivisão do tecido: cada triângulo vira quatro e a superfície fica mais lisa e definida (as dobras simuladas
 * continuam, sem facetas). Os vértices originais não se mexem; os novos seguem a curva das normais.
 * Os atributos (cor, sombra, pesos dos ossos etc.) são interpolados nos pontos novos.
 */
export type AtributoTecido = { dados: Float32Array; itens: number };

export function subdividirTecido(pos: Float32Array, faces: ArrayLike<number>, atributos: Record<string, AtributoTecido>, bordas: Array<[number, number]>) {
  const n = pos.length / 3;
  const arestas = new Map<number, { indice: number; a: number; b: number; opostos: number[] }>();
  const chave = (a: number, b: number) => Math.min(a, b) * 1048576 + Math.max(a, b);
  for (let t = 0; t < faces.length; t += 3) for (let k = 0; k < 3; k++) {
    const a = faces[t + k], b = faces[t + (k + 1) % 3], c = faces[t + (k + 2) % 3], id = chave(a, b);
    let e = arestas.get(id);
    if (!e) arestas.set(id, e = { indice: n + arestas.size, a, b, opostos: [] });
    e.opostos.push(c);
  }
  const total = n + arestas.size, novo = new Float32Array(total * 3);
  // Os vértices originais ficam onde estão (o pano não encolhe para dentro da pele); cada ponto novo, no meio de uma
  // aresta, segue a curvatura dada pelas normais das pontas (o arco que liga as duas), e não a reta entre elas.
  const nor = new Float32Array(n * 3);
  for (let t = 0; t < faces.length; t += 3) {
    const a = 3 * faces[t], b = 3 * faces[t + 1], c = 3 * faces[t + 2];
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const o of [a, b, c]) { nor[o] += nx; nor[o + 1] += ny; nor[o + 2] += nz; }
  }
  for (let v = 0; v < n; v++) { const l = Math.hypot(nor[3 * v], nor[3 * v + 1], nor[3 * v + 2]) || 1; nor[3 * v] /= l; nor[3 * v + 1] /= l; nor[3 * v + 2] /= l; }
  novo.set(pos.subarray(0, n * 3));
  for (const e of arestas.values()) {
    const a = 3 * e.a, b = 3 * e.b;
    let mx = nor[a] + nor[b], my = nor[a + 1] + nor[b + 1], mz = nor[a + 2] + nor[b + 2];
    const l = Math.hypot(mx, my, mz) || 1; mx /= l; my /= l; mz /= l;
    let flecha = ((pos[b] - pos[a]) * (nor[b] - nor[a]) + (pos[b + 1] - pos[a + 1]) * (nor[b + 1] - nor[a + 1]) + (pos[b + 2] - pos[a + 2]) * (nor[b + 2] - nor[a + 2])) / 8;
    // limite: no máximo um quarto do comprimento da aresta (vinco muito fechado não vira bolha)
    const lim = .25 * Math.hypot(pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]);
    flecha = Math.max(-lim, Math.min(lim, flecha));
    novo[3 * e.indice] = .5 * (pos[a] + pos[b]) + flecha * mx;
    novo[3 * e.indice + 1] = .5 * (pos[a + 1] + pos[b + 1]) + flecha * my;
    novo[3 * e.indice + 2] = .5 * (pos[a + 2] + pos[b + 2]) + flecha * mz;
  }
  const saida: Record<string, Float32Array<ArrayBuffer>> = {};
  for (const [nome, { dados, itens }] of Object.entries(atributos)) {
    const d = new Float32Array(total * itens);
    d.set(dados.subarray(0, n * itens));
    for (const e of arestas.values()) for (let c = 0; c < itens; c++) d[e.indice * itens + c] = .5 * (dados[e.a * itens + c] + dados[e.b * itens + c]);
    saida[nome] = d;
  }
  const novasFaces: number[] = [];
  const meio = (a: number, b: number) => arestas.get(chave(a, b))!.indice;
  for (let t = 0; t < faces.length; t += 3) {
    const a = faces[t], b = faces[t + 1], c = faces[t + 2], ab = meio(a, b), bc = meio(b, c), ca = meio(c, a);
    novasFaces.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
  }
  const novasBordas: Array<[number, number]> = [];
  for (const [a, b] of bordas) { const m = meio(a, b); novasBordas.push([a, m], [m, b]); }
  return { pos: novo, faces: novasFaces, bordas: novasBordas, atributos: saida, vertices: total };
}

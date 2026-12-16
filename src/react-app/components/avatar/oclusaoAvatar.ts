/**
 * Sombra de contato (oclusão ambiente) por vértice, calculada pela curvatura da malha.
 * Axilas, vão entre os dedos, dobras do pescoço, orelhas e vincos do tecido escurecem
 * um pouco, como a luz real faz — é isso que tira a cara de "boneco de plástico" sem textura pintada.
 */
export function oclusaoCavidades(pos: ArrayLike<number>, faces: ArrayLike<number>, n: number, forca = .38, espalhar = 5) {
  const viz: number[][] = Array.from({ length: n }, () => []);
  const nx = new Float32Array(n), ny = new Float32Array(n), nz = new Float32Array(n);
  for (let i = 0; i < faces.length; i += 3) {
    const a = faces[i], b = faces[i + 1], c = faces[i + 2];
    if (a >= n || b >= n || c >= n) continue;
    viz[a].push(b, c); viz[b].push(a, c); viz[c].push(a, b);
    const ux = pos[3 * b] - pos[3 * a], uy = pos[3 * b + 1] - pos[3 * a + 1], uz = pos[3 * b + 2] - pos[3 * a + 2];
    const vx = pos[3 * c] - pos[3 * a], vy = pos[3 * c + 1] - pos[3 * a + 1], vz = pos[3 * c + 2] - pos[3 * a + 2];
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    for (const k of [a, b, c]) { nx[k] += fx; ny[k] += fy; nz[k] += fz; }
  }
  let cav = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const v = viz[i];
    if (!v.length) continue;
    const l = Math.hypot(nx[i], ny[i], nz[i]) || 1;
    let mx = 0, my = 0, mz = 0, d = 0;
    for (const j of v) {
      mx += pos[3 * j]; my += pos[3 * j + 1]; mz += pos[3 * j + 2];
      d += Math.hypot(pos[3 * j] - pos[3 * i], pos[3 * j + 1] - pos[3 * i + 1], pos[3 * j + 2] - pos[3 * i + 2]);
    }
    const m = 1 / v.length;
    // Positivo quando os vizinhos estão "à frente" da normal: o ponto está no fundo de uma cavidade.
    cav[i] = ((mx * m - pos[3 * i]) * nx[i] + (my * m - pos[3 * i + 1]) * ny[i] + (mz * m - pos[3 * i + 2]) * nz[i]) / l / (d * m || 1);
  }
  // Espalha para a sombra ocupar a dobra inteira, e não só a aresta mais funda.
  for (let p = 0; p < espalhar; p++) {
    const novo = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const v = viz[i];
      let s = cav[i] * 2;
      for (const j of v) s += cav[j];
      novo[i] = s / (2 + v.length);
    }
    cav = novo;
  }
  const ao = new Float32Array(n);
  for (let i = 0; i < n; i++) ao[i] = 1 - forca * Math.min(1, Math.max(0, cav[i] * 4.5));
  return ao;
}

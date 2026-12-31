/** Distribuição deterministicamente legível de nomes em uma câmera compartilhada. */
export interface AncoraRotuloMicro { id: number; x: number; y: number; deslocamento: number; largura: number }
export interface RotuloMicro extends AncoraRotuloMicro { px: number; py: number }
const limitar = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const deslocamentos = [0, ...Array.from({ length: 9 }, (_, i) => [-(i + 1) * 16, (i + 1) * 16]).flat()];
const alternativas = deslocamentos.flatMap(dy => deslocamentos.map(dx => ({ dx, dy })))
  .sort((a, b) => a.dx ** 2 + a.dy ** 2 - b.dx ** 2 - b.dy ** 2);

export function distribuirRotulosMicro(ancoras: readonly AncoraRotuloMicro[], w: number, h: number, eu: number, topo = 0): RotuloMicro[] {
  if (!Number.isFinite(w) || !Number.isFinite(h) || w < 32 || h < topo + 22) return [];
  const colocados: RotuloMicro[] = [];
  for (const a of [...ancoras].sort((a, b) => Number(b.id === eu) - Number(a.id === eu) || a.id - b.id)) {
    if (![a.x, a.y, a.largura, a.deslocamento].every(Number.isFinite)) continue;
    const largura = limitar(a.largura, 8, Math.min(128, w - 8)), metade = largura / 2 + 3;
    const centroX = limitar(a.x, metade, w - metade);
    const centroY = limitar(a.y - a.deslocamento, topo + 13, h - 4);
    for (const { dx, dy } of alternativas) {
      const px = limitar(centroX + dx, metade, w - metade);
      const py = limitar(centroY + dy, topo + 13, h - 4);
      // 3 px de contorno e uma linha de texto de 11 px: jamais sobrepor os nomes.
      if (colocados.some(b => Math.abs(px - b.px) < (largura + b.largura) / 2 + 6 && Math.abs(py - b.py) < 16)) continue;
      colocados.push({ ...a, largura, px, py });
      break;
    }
  }
  return colocados;
}

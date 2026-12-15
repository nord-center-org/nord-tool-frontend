const sementes = new WeakMap<() => number, () => number>();

export function rng(semente: number): () => number {
  let a = semente >>> 0;
  const proximo = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  sementes.set(proximo, () => a);
  return proximo;
}

export function sementeDoRng(funcao: () => number): number | undefined {
  return sementes.get(funcao)?.();
}

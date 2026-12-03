let faixaEstudio: MediaStream | null = null;
const ouvintes = new Set<(stream: MediaStream | null) => void>();

/** Liga/desliga a mixagem do Estúdio como fonte enviada à Sala de Voz. */
export function publicarFaixaDoEstudio(stream: MediaStream | null) {
  faixaEstudio = stream;
  ouvintes.forEach(f => f(stream));
}

export function observarFaixaDoEstudio(ouvir: (stream: MediaStream | null) => void) {
  ouvintes.add(ouvir);
  ouvir(faixaEstudio);
  return () => { ouvintes.delete(ouvir); };
}

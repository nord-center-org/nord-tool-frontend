// REST pode adiantar o histórico em relação ao socket. O chamador já
// validou que o lote é contíguo e pertence à mesma geração da partida.
export function cortarRepetidosSnes<T extends [number, ...number[]]>(lote: T[], cursor: number): T[] | null {
  if (lote[0][0] > cursor) return null;
  return lote.slice(cursor - lote[0][0]);
}

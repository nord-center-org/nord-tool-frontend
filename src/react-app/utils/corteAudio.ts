export interface CorteAudio {
  inicio: number;
  fim: number;
  ganhoDb: number;
  fadeEntrada: number;
  fadeSaida: number;
}

export const DURACAO_MAX_AUDIO = 300;
const MAX_ARQUIVO_WAV = 64 * 1024 * 1024;

/** Gera WAV PCM de 16 bits sem alterar a origem. A edição é idêntica na prévia e na exportação. */
export function editarWav(canais: Float32Array[], taxa: number, corte: CorteAudio): ArrayBuffer {
  const comprimento = canais[0]?.length ?? 0;
  if (canais.length < 1 || canais.length > 2 || !comprimento || canais.some(c => c.length !== comprimento)
      || !Number.isSafeInteger(taxa) || taxa < 8000 || taxa > 96_000) {
    throw new Error("Formato de áudio incompatível: use mono ou estéreo com taxa de 8 a 96 kHz.");
  }
  if (Object.values(corte).some(n => !Number.isFinite(n)) || corte.inicio < 0 || corte.fim <= corte.inicio
      || corte.fim > comprimento / taxa + 0.00001 || corte.ganhoDb < -24 || corte.ganhoDb > 12
      || corte.fadeEntrada < 0 || corte.fadeSaida < 0) {
    throw new Error("Confira o intervalo e o volume do áudio.");
  }
  const inicio = Math.round(corte.inicio * taxa), fim = Math.min(comprimento, Math.round(corte.fim * taxa));
  const n = fim - inicio, largura = canais.length * 2;
  if (n < 1 || n > taxa * DURACAO_MAX_AUDIO || n * largura > MAX_ARQUIVO_WAV) {
    throw new Error("Escolha um trecho de até cinco minutos e 64 MB de áudio exportado.");
  }
  const entrada = Math.round(corte.fadeEntrada * taxa), saida = Math.round(corte.fadeSaida * taxa);
  if (entrada + saida > n) throw new Error("As transições de volume não podem ultrapassar o tempo do corte.");
  const ganho = 10 ** (corte.ganhoDb / 20);
  const bytes = n * largura;
  const buffer = new ArrayBuffer(44 + bytes);
  const dados = new DataView(buffer);
  const escrever = (offset: number, id: string) => {
    for (let i = 0; i < id.length; i++) dados.setUint8(offset + i, id.charCodeAt(i));
  };
  escrever(0, "RIFF"); dados.setUint32(4, 36 + bytes, true); escrever(8, "WAVE");
  escrever(12, "fmt "); dados.setUint32(16, 16, true); dados.setUint16(20, 1, true);
  dados.setUint16(22, canais.length, true); dados.setUint32(24, taxa, true);
  dados.setUint32(28, taxa * largura, true); dados.setUint16(32, largura, true);
  dados.setUint16(34, 16, true); escrever(36, "data"); dados.setUint32(40, bytes, true);
  let offset = 44;
  for (let i = 0; i < n; i++) {
    const fade = (entrada > 0 ? Math.min(1, i / entrada) : 1) * (saida > 0 ? Math.min(1, (n - 1 - i) / saida) : 1);
    for (const canal of canais) {
      const amostra = Math.max(-1, Math.min(1, canal[i + inicio] * ganho * fade));
      dados.setInt16(offset, Math.round(amostra * (amostra < 0 ? 32768 : 32767)), true);
      offset += 2;
    }
  }
  return buffer;
}

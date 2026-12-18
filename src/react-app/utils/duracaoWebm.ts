/** O MediaRecorder do Chromium, em partes, escreve WebM de transmissão sem duração.
 * Só completa o cabeçalho que conhecemos: Segmento aberto, Info primeiro e sem índice.
 * Usa Blob.slice para manter o conteúdo do vídeo intacto, sem carregar o arquivo todo.
 */
const LIMITE_CABECALHO = 65536;
const NS_POR_SEGUNDO = 1_000_000_000;
const WEBM = 0x1a45dfa3, SEGMENTO = 0x18538067, INFO = 0x1549a966;
const ESCALA = 0x2ad7b1, DURACAO = 0x4489, CRC = 0xbf;

function vint(b: Uint8Array, p: number, ehId: boolean) {
  const primeiro = b[p];
  if (!primeiro) return null;
  let n = 1, marca = 128;
  while (!(primeiro & marca)) { marca >>= 1; n++; }
  if (p + n > b.length || (ehId && n > 4)) return null;
  let valor = ehId ? primeiro : primeiro & (marca - 1);
  let desconhecido = !ehId && valor === marca - 1;
  for (let i = 1; i < n; i++) {
    valor = valor * 256 + b[p + i];
    desconhecido = desconhecido && b[p + i] === 255;
  }
  return { valor, n, desconhecido };
}

function elemento(b: Uint8Array, inicio: number) {
  const id = vint(b, inicio, true);
  const tam = id && vint(b, inicio + id.n, false);
  if (!id || !tam || (!tam.desconhecido && !Number.isSafeInteger(tam.valor))) return null;
  const dados = inicio + id.n + tam.n;
  return { id: id.valor, dados, fim: dados + tam.valor, aberto: tam.desconhecido, larguraId: id.n };
}

function tamanho(n: number): Uint8Array<ArrayBuffer> {
  if (n < 127) return Uint8Array.of(0x80 | n);
  if (n < 16383) return Uint8Array.of(0x40 | (n >>> 8), n & 255);
  return Uint8Array.of(0x20 | (n >>> 16), (n >>> 8) & 255, n & 255);
}

/** Indicador conservador de que o gravador continuou emitindo vídeo até perto do fim.
 * Timecode indica o começo da última parte, não equivale à duração do último quadro.
 */
export function tempoContinuoParaWebm(segundos: number, ultimoTimecodeMs: number): boolean {
  return Number.isFinite(segundos) && segundos >= 0.25 && Number.isFinite(ultimoTimecodeMs)
    && ultimoTimecodeMs >= 0 && ultimoTimecodeMs <= 1000 * (segundos + 0.25)
    && 1000 * segundos - ultimoTimecodeMs <= 2500;
}

/** Completa somente a duração ausente. Nunca reescreve uma duração existente ou aproveita
 * um cabeçalho com índice, offsets ou CRC que poderiam ficar inválidos após a inserção.
 */
export async function completarDuracaoWebm(blob: Blob, segundos: number): Promise<Blob> {
  if (!/^video\/webm(?:;|$)/i.test(blob.type) || !Number.isFinite(segundos) || segundos <= 0) return blob;
  const b = new Uint8Array(await blob.slice(0, LIMITE_CABECALHO).arrayBuffer());
  const cab = elemento(b, 0);
  if (!cab || cab.id !== WEBM || cab.aberto || cab.fim >= b.length) return blob;
  const seg = elemento(b, cab.fim);
  if (!seg || seg.id !== SEGMENTO || !seg.aberto) return blob;
  const info = elemento(b, seg.dados);
  if (!info || info.id !== INFO || info.aberto || info.fim > b.length) return blob;
  // No fluxo do Chromium, Tracks segue Info. Outros arranjos ficam byte a byte intactos.
  if (elemento(b, info.fim)?.id !== 0x1654ae6b) return blob;
  let escala = 1_000_000, chromium = false;
  for (let i = info.dados; i < info.fim;) {
    const e = elemento(b, i);
    if (!e || e.aberto || e.fim > info.fim || e.id === DURACAO || e.id === CRC) return blob;
    if (e.id === 0x5741) chromium = new TextDecoder().decode(b.subarray(e.dados, e.fim)) === "Chrome";
    if (e.id === ESCALA) {
      if (e.dados === e.fim || e.fim - e.dados > 6) return blob;
      escala = 0;
      for (let j = e.dados; j < e.fim; j++) escala = escala * 256 + b[j];
      if (!escala) return blob;
    }
    i = e.fim;
  }
  if (!chromium || !Number.isFinite(segundos * NS_POR_SEGUNDO / escala)) return blob;
  const duracao = new Uint8Array(11);
  duracao.set([0x44, 0x89, 0x88]);
  new DataView(duracao.buffer).setFloat64(3, segundos * NS_POR_SEGUNDO / escala);
  const fimIdInfo = seg.dados + info.larguraId;
  return new Blob([
    blob.slice(0, fimIdInfo), tamanho(info.fim - info.dados + duracao.length),
    blob.slice(info.dados, info.fim), duracao, blob.slice(info.fim),
  ], { type: blob.type });
}

/** Não deixa o rótulo da Galeria mascarar um arquivo comprovadamente curto. */
export function videoSignificativamenteMaisCurto(esperado: number | undefined, real: number): boolean {
  return esperado != null && Number.isFinite(esperado) && Number.isFinite(real) && real > 0
    && esperado - real > Math.max(2.5, esperado * 0.03);
}

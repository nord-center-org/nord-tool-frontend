export const MAX_BYTES_ESTADO_SNES = 1024 * 1024;
const MIN_BYTES_ESTADO_SNES = 0x20000;
const SHA256_SNES = /^[0-9a-f]{64}$/;

export type SaveSnes = { motor: string; rom: string; estado: Uint8Array<ArrayBuffer> };

export type EstadoInicialSalaSnes = { estado?: string; shaEstado?: string; motor?: string; sha256?: string };

export const ehHashSnes = (v: unknown): v is string => typeof v === "string" && SHA256_SNES.test(v);

function ehEstadoLakeSnes(bytes: Uint8Array): boolean {
  if (bytes.byteLength < MIN_BYTES_ESTADO_SNES || bytes.byteLength > MAX_BYTES_ESTADO_SNES) return false;
  const cabecalho = new DataView(bytes.buffer, bytes.byteOffset, 12);
  return cabecalho.getUint32(0) === 0x4c535346 && cabecalho.getUint32(4, true) === 2 &&
    cabecalho.getUint32(8, true) === bytes.byteLength;
}

export function lerSaveSnes(valor: unknown): SaveSnes | null {
  if (!valor || typeof valor !== "object") return null;
  const { motor, rom, estado } = valor as Record<string, unknown>;
  if (!ehHashSnes(motor) || !ehHashSnes(rom) || !(estado instanceof Uint8Array) ||
      !(estado.buffer instanceof ArrayBuffer) || !ehEstadoLakeSnes(estado)) return null;
  return { motor, rom, estado: new Uint8Array(estado.buffer, estado.byteOffset, estado.byteLength) };
}

/** Verificação antes de qualquer escrita no núcleo/antes de declarar a vaga pronta. */
export async function decodificarEstadoInicialSnes(
  payload: EstadoInicialSalaSnes, esperado: { motor: string; sha256: string; shaEstado: string },
): Promise<Uint8Array<ArrayBuffer>> {
  const erro = () => new Error("O save da sala não corresponde ao cartucho ou emulador.");
  if (!payload || payload.motor !== esperado.motor || payload.sha256 !== esperado.sha256 ||
      !ehHashSnes(esperado.shaEstado) || payload.shaEstado !== esperado.shaEstado || typeof payload.estado !== "string" ||
      payload.estado.length > Math.ceil(MAX_BYTES_ESTADO_SNES / 3) * 4) throw erro();
  let binario: string;
  try { binario = atob(payload.estado); } catch { throw erro(); }
  if (binario.length < MIN_BYTES_ESTADO_SNES || binario.length > MAX_BYTES_ESTADO_SNES || btoa(binario) !== payload.estado) throw erro();
  const bytes = Uint8Array.from(binario, c => c.charCodeAt(0));
  if (!ehEstadoLakeSnes(bytes)) throw erro();
  const sha = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    b => b.toString(16).padStart(2, "0")).join("");
  if (sha !== esperado.shaEstado) throw erro();
  return bytes;
}

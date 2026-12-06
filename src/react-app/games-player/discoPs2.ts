const SETOR = 2048;
const TAMANHO_MAX_LEITURA = 16 * 1024 * 1024;
const MARCA_ISO = [67, 68, 48, 48, 49]; // CD001

/**
 * Triagem ISO9660, não um veredito de compatibilidade nem parser de disco.
 * Não converte o disco inteiro em ArrayBuffer.
 */
export async function validarDiscoPs2(arquivo: Blob & { name: string }): Promise<void> {
  if (!/\.iso$/i.test(arquivo.name) || arquivo.size < SETOR * 18) {
    throw new Error("Selecione uma ISO válida (.iso).");
  }
  const inicio = new Uint8Array(await arquivo.slice(16 * SETOR, 32 * SETOR).arrayBuffer());
  for (let i = 0; i + 6 < inicio.length; i += SETOR) {
    if (!MARCA_ISO.every((byte, n) => inicio[i + 1 + n] === byte) || inicio[i + 6] !== 1) continue;
    if (inicio[i] === 1) return;
    if (inicio[i] === 255) break;
  }
  throw new Error("Não encontrei o formato ISO9660. Selecione uma imagem .iso de mídia PS2 compatível.");
}

export type HeapPs2 = { HEAPU8: Uint8Array };

/** Contrato JS do Play!. O núcleo calcula posição em 64 bits, o browser lê só a fatia. */
export class DiscoPs2 {
  private pronto = false;
  private ocupado = false;
  private falhou = false;
  private readonly vm: HeapPs2;
  private readonly arquivo: Blob;
  private readonly erro: (m: string) => void;
  constructor(vm: HeapPs2, arquivo: Blob, erro: (m: string) => void) {
    this.vm = vm;
    this.arquivo = arquivo;
    this.erro = erro;
  }

  getFileSize(): number { return this.arquivo.size; }
  isDone(): boolean { return this.pronto; }

  read(destino: number, inicio: number, tamanho: number): void {
    if (this.falhou) return;
    this.pronto = false;
    if (this.ocupado || ![destino, inicio, tamanho].every(Number.isSafeInteger) || destino < 0 ||
      inicio < 0 || tamanho <= 0 || tamanho > TAMANHO_MAX_LEITURA ||
      inicio + tamanho > this.arquivo.size || destino + tamanho > this.vm.HEAPU8.byteLength) {
      this.interromper();
      return;
    }
    this.ocupado = true;
    void this.arquivo.slice(inicio, inicio + tamanho).arrayBuffer().then(buffer => {
      if (this.falhou) return;
      // O heap pode crescer entre a requisição e a leitura; consulte a view atual.
      const heap = this.vm.HEAPU8;
      if (buffer.byteLength !== tamanho || destino + tamanho > heap.byteLength) {
        this.interromper();
        return;
      }
      heap.set(new Uint8Array(buffer), destino);
      this.ocupado = false;
      this.pronto = true;
    }).catch(() => this.interromper());
  }

  private interromper(): void {
    if (this.falhou) return;
    this.falhou = true;
    this.ocupado = false;
    // Play! não expõe estado de erro da leitura: não confirme uma leitura corrompida.
    this.erro("O emulador não conseguiu ler o disco. Escolha outro arquivo ou tente novamente.");
  }
}

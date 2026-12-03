/**
 * FUNC-22: Pix "copia e cola" (BR Code estático, padrão EMV do Banco Central) para a contribuição com o projeto.
 * A chave, o nome e a cidade vêm do cadastro do administrador; nada fica no código.
 */
export interface DadosPix {
  chave: string;
  nome: string;
  cidade: string;
}

const campo = (id: string, valor: string) => `${id}${String(valor.length).padStart(2, "0")}${valor}`;

/** Nome e cidade vão sem acento e em maiúsculas (alguns bancos recusam outros caracteres). */
export function textoPix(valor: string, max: number): string {
  return valor.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 ]/g, " ").replace(/\s+/g, " ")
    .trim().toUpperCase().slice(0, max).trim();
}

/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF), em 4 dígitos hexadecimais maiúsculos. */
export function crc16(texto: string): string {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function codigoPix({ chave, nome, cidade }: DadosPix, txid = "***"): string {
  const corpo = campo("00", "01")
    + campo("26", campo("00", "br.gov.bcb.pix") + campo("01", chave.trim()))
    + campo("52", "0000")
    + campo("53", "986")
    + campo("58", "BR")
    + campo("59", textoPix(nome, 25))
    + campo("60", textoPix(cidade, 15))
    + campo("62", campo("05", txid))
    + "6304";
  return corpo + crc16(corpo);
}

/** Aviso "Contribua com o projeto": no máximo uma vez por sessão do navegador. */
export const CHAVE_AVISO_PIX = "@NordTool:aviso_pix";

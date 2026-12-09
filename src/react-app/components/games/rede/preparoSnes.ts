// O socket, a página do player e a inicialização do núcleo têm latências diferentes.
export const AVISO_PREPARO_SNES = 10_000;
const PRAZO_CONEXAO = 20_000;
const PRAZO_JANELA = 40_000;
const PRAZO_NUCLEO = 75_000;

export function falhaAoPrepararSnes(
  agora: number, inicio: number, conectado: boolean, emuladorConectouEm: number | null, preparado: boolean,
): string | null {
  if (!conectado && agora - inicio >= PRAZO_CONEXAO) {
    return "A sala não respondeu. Confirme sua conexão e tente entrar novamente.";
  }
  if (emuladorConectouEm === null && agora - inicio >= PRAZO_JANELA) {
    return "O player de Super Nintendo não carregou. Atualize o Nord Games e tente novamente.";
  }
  if (!preparado && emuladorConectouEm !== null && agora - emuladorConectouEm >= PRAZO_NUCLEO) {
    return "O emulador não conseguiu preparar o cartucho neste aparelho. Tente abrir o jogo novamente.";
  }
  return null;
}

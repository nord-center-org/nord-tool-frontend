// Núcleo puro de sincronização do piloto: sem rede, relógio ou acesso a saves.
// Cada quadro contém uma entrada por controle, na ordem física do SNES.
export const TODOS_BOTOES_SNES = 0xfff;
export const LIMITE_FILA_SNES = 120;

const mascaraValida = n => Number.isInteger(n) && n >= 0 && n <= TODOS_BOTOES_SNES;
const sequenciaValida = n => Number.isSafeInteger(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER;
function pacoteValido(q, jogadores) {
  if (!Array.isArray(q) || q.length !== jogadores + 1 || !sequenciaValida(q[0])) return false;
  for (let pad = 1; pad <= jogadores; pad++) if (!mascaraValida(q[pad])) return false;
  return true;
}

/** Entradas do convidado são estados inteiros; atrasadas não reativam botões. */
export function criarSequenciadorDoAnfitriao() {
  let proximo = 0, ultimoRemoto = -1, remoto = 0, ativo = true;
  return {
    receberControle(n, mascara) {
      if (!ativo || !sequenciaValida(n) || n <= ultimoRemoto || !mascaraValida(mascara)) return false;
      ultimoRemoto = n;
      remoto = mascara;
      return true;
    },
    quadro(controleLocal) {
      if (!ativo || !sequenciaValida(proximo) || !mascaraValida(controleLocal)) return null;
      return Object.freeze([proximo++, controleLocal, remoto]);
    },
    desconectar() { remoto = 0; ativo = false; },
  };
}

/** Cada lado toca todos os quadros em ordem; lacuna ou atraso além da fila encerra o piloto,
 * que deve reiniciar com as mesmas condições iniciais. Não se inventa nem se pula quadro.
 */
export function criarReprodutorLockstep(motor, capacidade = LIMITE_FILA_SNES, jogadores = 2) {
  if (!Number.isInteger(jogadores) || jogadores < 2 || jogadores > 5) {
    throw new RangeError('Quantidade de controles SNES inválida.');
  }
  if (!Number.isInteger(capacidade) || capacidade < 1 || capacidade > LIMITE_FILA_SNES) {
    throw new RangeError('Capacidade de fila SNES inválida.');
  }
  const fila = new Array(capacidade);
  let posicao = 0, pendentes = 0, esperado = 0, aplicados = 0, motivo = null;
  const entradas = Array(jogadores).fill(0);
  function aplicarControle(pad, mascara) {
    const antes = entradas[pad - 1];
    const mudou = antes ^ mascara;
    for (let botao = 0; botao < 12; botao++) {
      const bit = 1 << botao;
      if (!(mudou & bit)) continue;
      if (mascara & bit) motor.setPadButtonPressed(pad, botao);
      else motor.setPadButtonReleased(pad, botao);
    }
    entradas[pad - 1] = mascara;
  }
  function encerrar(causa) {
    if (motivo !== null) return;
    motivo = causa;
    fila.fill(undefined);
    pendentes = 0;
    for (let pad = 1; pad <= jogadores; pad++) aplicarControle(pad, 0);
  }
  return {
    get pendentes() { return pendentes; },
    get aplicados() { return aplicados; },
    get motivo() { return motivo; },
    receber(pacote) {
      if (motivo !== null) return 'encerrado';
      if (!pacoteValido(pacote, jogadores)) return 'invalido';
      const n = pacote[0];
      if (n < esperado) return 'repetido';
      if (n > esperado) { encerrar('lacuna'); return 'encerrado'; }
      if (pendentes === capacidade) { encerrar('atraso'); return 'encerrado'; }
      fila[(posicao + pendentes) % capacidade] = pacote.slice(1);
      esperado++;
      pendentes++;
      return 'aceito';
    },
    avancar() {
      if (motivo !== null || pendentes === 0) return false;
      const mascaras = fila[posicao];
      fila[posicao] = undefined;
      posicao = (posicao + 1) % capacidade;
      pendentes--;
      for (let pad = 1; pad <= jogadores; pad++) aplicarControle(pad, mascaras[pad - 1]);
      motor.runFrame();
      aplicados++;
      return true;
    },
    desconectar() { encerrar('desconectado'); },
  };
}

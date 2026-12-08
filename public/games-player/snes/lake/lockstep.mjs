// Núcleo puro de sincronização do piloto: sem rede, relógio ou acesso a saves.
// Cada quadro contém as duas entradas já decididas pelo anfitrião.
export const TODOS_BOTOES_SNES = 0xfff;
export const LIMITE_FILA_SNES = 120;

const mascaraValida = n => Number.isInteger(n) && n >= 0 && n <= TODOS_BOTOES_SNES;
const sequenciaValida = n => Number.isSafeInteger(n) && n >= 0 && n < Number.MAX_SAFE_INTEGER;
const pacoteValido = q => Array.isArray(q) && q.length === 3
  && sequenciaValida(q[0]) && mascaraValida(q[1]) && mascaraValida(q[2]);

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
export function criarReprodutorLockstep(motor, capacidade = LIMITE_FILA_SNES) {
  if (!Number.isInteger(capacidade) || capacidade < 1 || capacidade > LIMITE_FILA_SNES) {
    throw new RangeError('Capacidade de fila SNES inválida.');
  }
  const fila = new Array(capacidade);
  let posicao = 0, pendentes = 0, esperado = 0, aplicados = 0, motivo = null;
  const entradas = [0, 0];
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
    aplicarControle(1, 0);
    aplicarControle(2, 0);
  }
  return {
    get pendentes() { return pendentes; },
    get aplicados() { return aplicados; },
    get motivo() { return motivo; },
    receber(pacote) {
      if (motivo !== null) return 'encerrado';
      if (!pacoteValido(pacote)) return 'invalido';
      const [n, local, remoto] = pacote;
      if (n < esperado) return 'repetido';
      if (n > esperado) { encerrar('lacuna'); return 'encerrado'; }
      if (pendentes === capacidade) { encerrar('atraso'); return 'encerrado'; }
      fila[(posicao + pendentes) % capacidade] = [local, remoto];
      esperado++;
      pendentes++;
      return 'aceito';
    },
    avancar() {
      if (motivo !== null || pendentes === 0) return false;
      const [local, remoto] = fila[posicao];
      fila[posicao] = undefined;
      posicao = (posicao + 1) % capacidade;
      pendentes--;
      aplicarControle(1, local);
      aplicarControle(2, remoto);
      motor.runFrame();
      aplicados++;
      return true;
    },
    desconectar() { encerrar('desconectado'); },
  };
}

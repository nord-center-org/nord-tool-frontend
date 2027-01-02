/**
 * Laço de jogo com passo fixo (60 por segundo) e desenho a cada quadro com interpolação: a simulação é a mesma em
 * qualquer tela (60, 90, 120 Hz) e o desenho continua liso. Pausa sozinho quando a aba fica escondida.
 */
export interface Laco {
  parar(): void;
  pausado: boolean;
}

/** Folga, em ms, para tratar o tempo do quadro como um múltiplo exato do passo. */
const FOLGA_QUADRO_MS = 0.75;

/**
 * Tempo do quadro "encaixado" no passo. Numa tela de 60 Hz o intervalo real oscila em volta de 16,67 ms
 * (16,4; 16,9; 16,6…). Sem o encaixe, o acumulador fica alternando entre 0 e 2 passos por quadro: a entrada
 * espera um quadro inteiro para valer e o movimento dá trancos. Com o encaixe, cada quadro roda exatamente
 * 1 passo (ou 1 a cada 2 quadros em 120 Hz). Fora da folga, o tempo real segue valendo.
 */
export function encaixarQuadro(dt: number, passo: number): number {
  for (const multiplo of [0.5, 1, 2, 3, 4]) {
    const alvo = passo * multiplo;
    if (Math.abs(dt - alvo) < FOLGA_QUADRO_MS) return alvo;
  }
  return dt;
}

export function iniciarLaco(atualizar: () => void, desenhar: (alfa: number, dt: number) => void, passosPorSegundo = 60): Laco {
  const passo = 1000 / passosPorSegundo;
  let acumulado = 0;
  let anterior = performance.now();
  let id = 0;
  const estado: Laco = { pausado: false, parar: () => cancelAnimationFrame(id) };
  const quadro = (agora: number) => {
    const dt = Math.min(250, agora - anterior);
    anterior = agora;
    if (!estado.pausado && !document.hidden) {
      acumulado += encaixarQuadro(dt, passo);
      let n = 0;
      // Pequena tolerância contra erro de ponto flutuante (16,666… somado várias vezes).
      while (acumulado >= passo - 1e-6 && n++ < 8) {
        atualizar();
        acumulado -= passo;
      }
      if (n >= 8) acumulado = 0;
      if (acumulado < 0) acumulado = 0;
    }
    desenhar(acumulado / passo, dt / 1000);
    id = requestAnimationFrame(quadro);
  };
  id = requestAnimationFrame(quadro);
  return estado;
}

// Coordenadas medidas na arte oficial da Lívia. Não arredonde a proporção
// para 16:9: a exportação é 2048 × 1143 e todos os pontos usam esse quadro.
export const ESCRITORIO = {
  largura: 2048,
  altura: 1143,
  arquivo: "assets/team/escritorio-livia.jpeg",
} as const;

export const REGUA = { emPe: 1, tampo: .55, assento: .32, encosto: .62, corredor: 1.20 } as const;

// Partes que ficam na frente dos personagens, copiadas da própria imagem.
// Apenas a segunda camada é mascarada: o fundo continua inteiro e intacto.
export const OCLUSOES = [
  // Monitores, borda e parte do tampo na bancada da janela.
  [[438, 634], [469, 610], [469, 596], [561, 546], [563, 575], [597, 560], [598, 674], [487, 717], [421, 697], [419, 665]],
] as const;

export function mascaraOficial(pontos: readonly (readonly [number, number])[]) {
  return `polygon(${pontos.map(([x, y]) => `${100 * x / ESCRITORIO.largura}% ${100 * y / ESCRITORIO.altura}%`).join(", ")})`;
}

type Mesa = {
  x: number; assentoY: number; pisoY: number; artePx: number; quadril: readonly [number, number]; espelhar?: boolean;
};

// O assento da foto e o quadril desenhado são dois pontos diferentes.
// A ideia é alinhar esses pontos, não centralizar o quadrado de cada WebP:
// por exemplo, a Clara tem botas inteiras e o Bento termina perto do tampo.
const mesas = new Map<string, Mesa>([
  ["rodolfo",        { x: 1038, assentoY: 906, pisoY: 971, artePx: 175, quadril: [109, 202], espelhar: true }],
  ["livia-guedes",   { x: 476, assentoY: 616, pisoY: 654, artePx: 159, quadril: [113, 208] }],
  ["helena-cifra",   { x: 818, assentoY: 718, pisoY: 768, artePx: 166, quadril: [151, 200] }],
  ["bento-vilar",    { x: 1497, assentoY: 553, pisoY: 617, artePx: 147, quadril: [136, 242] }],
  ["tomas-nogueira", { x: 1217, assentoY: 665, pisoY: 723, artePx: 169, quadril: [113, 204] }],
  ["clara-sampaio",  { x: 1406, assentoY: 745, pisoY: 800, artePx: 175, quadril: [130, 161] }],
]);

export const profundidadeNpc = (pisoY: number) => 100 + Math.round(pisoY);

/** Usar a mesma perspectiva durante a ida, a conversa e a volta. */
export function larguraNpcNoPiso(pisoY: number) {
  const frente = Math.min(1, Math.max(0, (pisoY - 520) / 480));
  return 100 * (156 + 37 * frente) / ESCRITORIO.largura;
}

// Os tampos são recortes do mesmo fundo, não sprites por cima de todo o app.
// Entre a parede e a bancada desenhamos o corpo antes do tampo; pelo lado
// dianteiro ele passa a cobrir a bancada. Cada recorte tem seu próprio plano.
export const MOVEIS_OCULSAO = [
  { pontos: OCLUSOES[0], zIndex: profundidadeNpc(690) },
  { pontos: [[595, 565], [710, 521], [815, 546], [891, 593], [891, 627], [735, 711], [605, 760], [600, 694]],
    zIndex: profundidadeNpc(693) },
  { pontos: [[1174, 571], [1344, 491], [1464, 518], [1703, 630], [1700, 660], [1555, 728], [1358, 649], [1173, 593]],
    zIndex: profundidadeNpc(695) },
  { pontos: [[777, 843], [840, 802], [911, 779], [921, 696], [1021, 673], [1146, 681], [1152, 747], [1239, 791], [1284, 850], [1221, 896], [1057, 841], [939, 879], [865, 916]],
    zIndex: profundidadeNpc(890) },
] as const;

export function postoOficial(slug: string) {
  const mesa = mesas.get(slug);
  if (!mesa) return null;
  const [x, y] = mesa.quadril;
  const proporcao = mesa.artePx / 256;
  const centro = mesa.x + (128 - (mesa.espelhar ? 256 - x : x)) * proporcao;
  const topo = mesa.assentoY - y * proporcao;
  return {
    left: 100 * centro / ESCRITORIO.largura,
    top: 100 * topo / ESCRITORIO.altura,
    width: 100 * mesa.artePx / ESCRITORIO.largura,
    espelhar: mesa.espelhar ?? false,
    pisoY: mesa.pisoY,
    etiquetaY: 100 * (mesa.pisoY - 8) / ESCRITORIO.altura,
    zIndex: profundidadeNpc(mesa.pisoY),
  };
}

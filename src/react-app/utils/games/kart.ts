// API pública das regras do Nord Kart; a implementação usa módulos independentes.
export { PISTAS_KART_IDS, LARGURA_PISTA, GRAVIDADE, RAIO_LOOPING, LARGURA_RAMPA, lateralEm, lateralMovel, posicaoMovel, estadoGeiser, montarPista, pistaDe, chaoEm, pontoDoLooping, projetar } from "./kartNatalPistas.ts";
export type { PistaKart, EfeitoPoca, Ponto, Looping, Armadilha, Rampa, FaixaTurbo, Trampolim, Parede, Pista } from "./kartNatalPistas.ts";
export { ITENS_KART, DESEMPENHO_KART, VOLTAS, RAIO_ARENA, VEL_MAX, BALOES, TEMPO_ARENA, TEMPO_SOLO_ARENA, ALVOS_SOLO, escolherModeloKart, novaPartidaKart, progresso, classificacao } from "./kartNatalEstado.ts";
export type { ModoKart, ItemKart, ModeloKartId, Kart, IaKart, Caixa, Missil, Oleo, Bomba, CaixaFalsa, EventoKart, EstadoKart } from "./kartNatalEstado.ts";
export { RAIO_EXPLOSAO, alturaMissil } from "./kartNatalItens.ts";
export { decisaoDoBot } from "./kartNatalBots.ts";
export { passoKart, pontosKart } from "./kartNatalSimulacao.ts";

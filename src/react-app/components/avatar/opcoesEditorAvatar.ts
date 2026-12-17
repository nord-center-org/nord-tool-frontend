/**
 * Organização do editor do Estúdio 3D: em que parte e seção cada escolha fica, como as opções se agrupam
 * (cortes por comprimento, peças por tipo, cores naturais e fantasia) e o nome que a pessoa vê em cada uma.
 * Fica fora da página para que um teste confira que nenhuma opção ficou sem grupo ou sem nome.
 */
import { CORTES_BASE } from "./configBaseAvatar.ts";
import type { CampoProporcao, PecaBaixo, PecaCima } from "../../utils/avatarEstudio.ts";
import { ROTULOS_CORTE } from "../../utils/avatarEstudio.ts";

export const PARTES_EDITOR = [
  { id: "sexo", rotulo: "Sexo", dica: "Feminino, masculino ou misto", secoes: [{ id: "sexo", rotulo: "Sexo" }] },
  { id: "corpo", rotulo: "Corpo", dica: "Forma, físico e pele", secoes: [
    { id: "prontos", rotulo: "Corpos prontos" }, { id: "forma", rotulo: "Forma" }, { id: "fisico", rotulo: "Físico" }, { id: "pele", rotulo: "Pele" }] },
  { id: "rosto", rotulo: "Rosto", dica: "Formato, olhos e boca", secoes: [
    { id: "formato", rotulo: "Formato" }, { id: "olhos", rotulo: "Olhos" }, { id: "sobrancelhas", rotulo: "Sobrancelhas" },
    { id: "boca", rotulo: "Nariz e boca" }, { id: "expressoes", rotulo: "Expressões" }] },
  { id: "tatuagens", rotulo: "Tatuagens", dica: "Desenhos e cor da tinta", secoes: [{ id: "desenhos", rotulo: "Desenhos" }, { id: "tinta", rotulo: "Tinta" }] },
  { id: "cabelo", rotulo: "Cabelo", dica: "Corte e cor", secoes: [{ id: "corte", rotulo: "Corte" }, { id: "cor", rotulo: "Cor" }] },
  { id: "barba", rotulo: "Barba", dica: "Barba, bigode e cavanhaque", secoes: [{ id: "tipo", rotulo: "Tipo" }] },
  { id: "intimas", rotulo: "Íntimas", dica: "Roupa de baixo e sutiã", secoes: [{ id: "pecas", rotulo: "Peças" }, { id: "cor", rotulo: "Cor" }] },
  { id: "tronco", rotulo: "Tronco", dica: "Camisetas, camisas e vestidos", secoes: [
    { id: "pecas", rotulo: "Peças" }, { id: "looks", rotulo: "Looks prontos" }, { id: "acabamento", rotulo: "Cor e tecido" }] },
  { id: "pernas", rotulo: "Pernas", dica: "Calças, shorts e saias", secoes: [{ id: "pecas", rotulo: "Peças" }, { id: "acabamento", rotulo: "Cor e tecido" }] },
  { id: "sapatos", rotulo: "Sapatos", dica: "Modelo e cor", secoes: [{ id: "modelo", rotulo: "Modelo" }, { id: "cor", rotulo: "Cor" }] },
  { id: "acessorios", rotulo: "Acessórios", dica: "Óculos, enfeites e obra", secoes: [{ id: "rosto", rotulo: "No rosto" }, { id: "enfeites", rotulo: "Enfeites" }, { id: "obra", rotulo: "Obra e função" }] },
  { id: "objetos", rotulo: "Objetos", dica: "O que levar na mão", secoes: [{ id: "mao", rotulo: "Na mão" }] },
  { id: "animacoes", rotulo: "Animações", dica: "Andar, acenar e poses", secoes: [{ id: "animacao", rotulo: "Animação" }, { id: "pose", rotulo: "Pose parada" }] },
  { id: "cena", rotulo: "Cenário", dica: "Fundo e luz", secoes: [{ id: "fundo", rotulo: "Fundo" }, { id: "luz", rotulo: "Luz" }] },
] as const;
export type ParteEditor = (typeof PARTES_EDITOR)[number]["id"];

/** Sliders de cada seção. */
export const SLIDERS_SECAO: Record<string, readonly CampoProporcao[]> = {
  "sexo:sexo": ["genero"],
  "corpo:forma": ["alturaCorpo", "peso"],
  "corpo:fisico": ["musculatura", "proporcoes", "busto"],
  "rosto:formato": ["larguraRosto", "alturaRosto", "mandibula", "queixo", "macas", "orelhas"],
  "rosto:olhos": ["tamanhoOlho", "distanciaOlhos"],
  "rosto:boca": ["nariz", "larguraBoca", "labios"],
};

/** Corpos prontos: um ponto de partida que a pessoa ajusta depois nos sliders. */
export const CORPOS_PRONTOS: { chave: string; rotulo: string; medidas: Partial<Record<CampoProporcao, number>> }[] = [
  { chave: "magro", rotulo: "Magro", medidas: { peso: 22, musculatura: 35, proporcoes: 55 } },
  { chave: "medio", rotulo: "Médio", medidas: { peso: 46, musculatura: 48, proporcoes: 60 } },
  { chave: "atletico", rotulo: "Atlético", medidas: { peso: 52, musculatura: 80, proporcoes: 82 } },
  { chave: "forte", rotulo: "Forte", medidas: { peso: 70, musculatura: 88, proporcoes: 70 } },
  { chave: "robusto", rotulo: "Robusto", medidas: { peso: 84, musculatura: 45, proporcoes: 45 } },
  { chave: "alto", rotulo: "Alto e esguio", medidas: { alturaCorpo: 85, peso: 35, proporcoes: 75 } },
  { chave: "baixo", rotulo: "Baixo", medidas: { alturaCorpo: 15, peso: 50 } },
];

/** Cortes por comprimento: o que não estiver aqui cai em "Outros". */
export const GRUPOS_CORTE: { rotulo: string; itens: readonly (typeof CORTES_BASE)[number][] }[] = [
  { rotulo: "Curtos", itens: ["careca", "raspado", "degrade", "curto", "lateral", "undercut", "topete", "moicano", "pixie", "franja"] },
  { rotulo: "Médios e volumosos", itens: ["ondulado", "cacheado", "afro", "chanel", "dreads"] },
  { rotulo: "Longos", itens: ["longo", "longoLiso", "ondasLongas", "cachosLongos"] },
  { rotulo: "Presos", itens: ["rabo", "coque", "coqueAlto", "trancas", "mariaChiquinha"] },
];
export const GRUPOS_CIMA: { rotulo: string; itens: readonly PecaCima[] }[] = [
  { rotulo: "Camisetas e regatas", itens: ["camiseta", "regata", "mangaLonga"] },
  { rotulo: "Camisas e polos", itens: ["polo", "camisaSocial"] },
  { rotulo: "Agasalhos", itens: ["moletom", "jaqueta"] },
  { rotulo: "Peças inteiras", itens: ["vestido", "vestidoLongo", "macacao"] },
];
export const GRUPOS_BAIXO: { rotulo: string; itens: readonly PecaBaixo[] }[] = [
  { rotulo: "Calças", itens: ["calca", "jeans", "legging"] },
  { rotulo: "Curtas", itens: ["bermuda", "short", "saia"] },
  { rotulo: "Longas", itens: ["saiaLonga"] },
];
export const CORES_CABELO_FANTASIA = ["azul", "rosa", "roxo", "verde", "lilas", "azulPetroleo"] as const;

/** Nome visível de cada opção (cortes, cores, peças de rosto). */
export const NOMES_EDITOR: Record<string, string> = {
  original: "Original", careca: "Sem cabelo", curto: "Curto", raspado: "Raspado", topete: "Topete", franja: "Franja",
  ondulado: "Ondulado", cacheado: "Cacheado", afro: "Black power", moicano: "Moicano", longo: "Longo", rabo: "Rabo de cavalo",
  coque: "Coque", trancas: "Tranças", dreads: "Dreads", chanel: "Chanel", longoLiso: "Longo com franja",
  cachosLongos: "Cachos longos", mariaChiquinha: "Maria-chiquinha", ...ROTULOS_CORTE,
  normal: "Normal", feliz: "Feliz", piscando: "Piscando", sereno: "Sereno", surpreso: "Surpreso", bravo: "Bravo",
  amendoado: "Amendoado", redondo: "Redondo", puxado: "Puxado", caido: "Caído", pequeno: "Pequeno", grande: "Grande", semicerrado: "Semicerrado",
  grossa: "Grossa", fina: "Fina", arqueada: "Arqueada", sorriso: "Sorriso", aberta: "Rindo", risada: "Gargalhada", canto: "De lado", seria: "Séria",
  nenhuma: "Sem barba", rala: "Por fazer", bigode: "Bigode", cavanhaque: "Cavanhaque", costeleta: "Costeleta", cheia: "Cheia",
  nenhum: "Nenhum", oculos: "Óculos", oculosSol: "Óculos de sol", oculosSeguranca: "Óculos de proteção", protetorAuricular: "Abafador",
  radio: "Rádio", lapis: "Lápis na orelha", brinco: "Brinco", mascara: "Máscara PFF2", sardas: "Sardas", pinta: "Pinta", bochechas: "Bochechas rosadas",
  masculino: "Masculinos", feminino: "Femininos", argola: "Argolas", perola: "Pérolas", laco: "Laço", tiara: "Tiara", flor: "Flor",
  padrao: "Da peça",
  // pele
  p1: "Muito clara", p2: "Clara", p3: "Clara dourada", p4: "Média", p5: "Morena", p6: "Morena escura", p7: "Escura", p8: "Muito escura",
  porcelana: "Porcelana", rosado: "Clara rosada", marfim: "Marfim", areiaClara: "Areia", oliva: "Oliva", mel: "Mel", bronze: "Bronze",
  canela: "Canela", cacau: "Cacau", castanhoEscuro: "Castanho escuro", ebano: "Ébano", azeviche: "Azeviche",
  // cabelo
  preto: "Preto", castanho: "Castanho", acaju: "Acaju", loiro: "Loiro", platinado: "Platinado", ruivo: "Ruivo", grisalho: "Grisalho", branco: "Branco",
  azul: "Azul", rosa: "Rosa", roxo: "Roxo", verde: "Verde", chocolate: "Chocolate", cobre: "Cobre", morangoLoiro: "Loiro morango",
  cinzaChumbo: "Cinza chumbo", vinhoCabelo: "Vinho", lilas: "Lilás", azulPetroleo: "Azul petróleo",
  // olhos
  cinza: "Cinza", avela: "Avelã", ambar: "Âmbar", azulClaro: "Azul claro", verdeAgua: "Verde-água", cinzaAzulado: "Cinza azulado",
  azulEscuro: "Azul escuro", verdeEscuro: "Verde escuro",
  // roupa
  funcao: "Da função", petroleo: "Petróleo", terracota: "Terracota", areia: "Areia", violeta: "Violeta", grafite: "Grafite", vinho: "Vinho",
  offWhite: "Off-white", cinzaMescla: "Cinza mescla", marinho: "Marinho", azulCeu: "Azul-céu", turquesa: "Turquesa", verdeOliva: "Verde-oliva",
  verdeMenta: "Verde-menta", mostarda: "Mostarda", amarelo: "Amarelo", laranja: "Laranja", vermelho: "Vermelho", rosaClaro: "Rosa claro",
  caramelo: "Caramelo", marrom: "Marrom", bege: "Bege",
  // batom
  nude: "Nude", coral: "Coral", ameixa: "Ameixa", brilho: "Brilho labial",
  // fundo
  ceu: "Céu", obra: "Obra", noite: "Noite", menta: "Menta", lavanda: "Lavanda", azulNoite: "Azul-noite",
};

export const nomeOpcao = (k: string) => NOMES_EDITOR[k] ?? k;

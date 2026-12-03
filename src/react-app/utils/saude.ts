/**
 * Treinos v2 (FUNC-15): regras puras de Dieta, Medidas corporais e da faixa do mês (testáveis em node).
 * Tudo aqui é estimativa de referência: não substitui nutricionista, médico nem bioimpedância.
 */

export type Sexo = "M" | "F";
export type Atividade = "sedentario" | "leve" | "moderado" | "alto" | "muito-alto";
export type Objetivo = "perder" | "manter" | "ganhar";

export interface PerfilDieta {
  nrPesoKg: number; nrAlturaCm: number; nrIdade: number; cdSexo: Sexo; nrPesoMetaKg: number | null;
  nrDiasTreino: number; cdAtividade: Atividade;
  /** Metas manuais: quando preenchidas, valem no lugar das calculadas. */
  nrMetaKcal: number | null; nrMetaProteinaG: number | null; nrMetaCarboidratoG: number | null; nrMetaGorduraG: number | null;
}

export interface Macros { kcal: number; proteina: number; carboidrato: number; gordura: number }

export const ATIVIDADES: { id: Atividade; nome: string; detalhe: string; fator: number }[] = [
  { id: "sedentario", nome: "Sedentário", detalhe: "pouco ou nenhum exercício", fator: 1.2 },
  { id: "leve", nome: "Leve", detalhe: "1 a 2 treinos por semana", fator: 1.375 },
  { id: "moderado", nome: "Moderado", detalhe: "3 a 4 treinos por semana", fator: 1.55 },
  { id: "alto", nome: "Alto", detalhe: "5 a 6 treinos por semana", fator: 1.725 },
  { id: "muito-alto", nome: "Muito alto", detalhe: "treino diário pesado ou trabalho físico", fator: 1.9 },
];

/** Sugestão de nível pelos dias de treino na semana (a pessoa pode trocar). */
export function atividadePorDias(dias: number): Atividade {
  if (dias <= 0) return "sedentario";
  if (dias <= 2) return "leve";
  if (dias <= 4) return "moderado";
  if (dias <= 6) return "alto";
  return "muito-alto";
}

/** Taxa metabólica basal pela fórmula de Mifflin-St Jeor (kcal/dia). */
export function taxaBasal(p: Pick<PerfilDieta, "nrPesoKg" | "nrAlturaCm" | "nrIdade" | "cdSexo">): number {
  return 10 * p.nrPesoKg + 6.25 * p.nrAlturaCm - 5 * p.nrIdade + (p.cdSexo === "M" ? 5 : -161);
}

export function gastoTotal(p: PerfilDieta): number {
  const fator = ATIVIDADES.find(a => a.id === p.cdAtividade)?.fator ?? 1.2;
  return taxaBasal(p) * fator;
}

/** Perder se o peso desejado está mais de 0,5 kg abaixo; ganhar se mais de 0,5 kg acima. */
export function objetivo(p: Pick<PerfilDieta, "nrPesoKg" | "nrPesoMetaKg">): Objetivo {
  if (p.nrPesoMetaKg == null) return "manter";
  if (p.nrPesoMetaKg < p.nrPesoKg - 0.5) return "perder";
  if (p.nrPesoMetaKg > p.nrPesoKg + 0.5) return "ganhar";
  return "manter";
}

/**
 * Meta calculada: déficit de 20% para perder (nunca abaixo da taxa basal), superávit de 10% para ganhar.
 * Proteína 2 g/kg (1,6 g/kg para manter), gordura 0,9 g/kg e o resto em carboidrato.
 */
export function metasCalculadas(p: PerfilDieta): Macros {
  const obj = objetivo(p);
  const gasto = gastoTotal(p);
  const kcal = obj === "perder" ? Math.max(taxaBasal(p), gasto * 0.8) : obj === "ganhar" ? gasto * 1.1 : gasto;
  const proteina = p.nrPesoKg * (obj === "manter" ? 1.6 : 2);
  const gordura = p.nrPesoKg * 0.9;
  const carboidrato = Math.max(0, (kcal - proteina * 4 - gordura * 9) / 4);
  return { kcal: Math.round(kcal), proteina: Math.round(proteina), carboidrato: Math.round(carboidrato), gordura: Math.round(gordura) };
}

/** Metas que valem: as manuais substituem as calculadas, uma a uma. */
export function metasEfetivas(p: PerfilDieta): Macros {
  const c = metasCalculadas(p);
  return {
    kcal: p.nrMetaKcal ?? c.kcal,
    proteina: p.nrMetaProteinaG ?? c.proteina,
    carboidrato: p.nrMetaCarboidratoG ?? c.carboidrato,
    gordura: p.nrMetaGorduraG ?? c.gordura,
  };
}

export interface ItemDieta {
  nmAlimento: string; nrQuantidadeG: number; nrKcal: number;
  nrProteinaG: number | null; nrCarboidratoG: number | null; nrGorduraG: number | null;
}

const um = (n: number) => Math.round(n * 10) / 10;

export function somarItens(itens: ItemDieta[]): Macros {
  const t = itens.reduce((s, i) => ({
    kcal: s.kcal + (i.nrKcal || 0),
    proteina: s.proteina + (i.nrProteinaG || 0),
    carboidrato: s.carboidrato + (i.nrCarboidratoG || 0),
    gordura: s.gordura + (i.nrGorduraG || 0),
  }), { kcal: 0, proteina: 0, carboidrato: 0, gordura: 0 });
  return { kcal: Math.round(t.kcal), proteina: um(t.proteina), carboidrato: um(t.carboidrato), gordura: um(t.gordura) };
}

/** Quanto falta para a meta (negativo = passou). */
export function falta(meta: Macros, consumido: Macros): Macros {
  return {
    kcal: Math.round(meta.kcal - consumido.kcal),
    proteina: um(meta.proteina - consumido.proteina),
    carboidrato: um(meta.carboidrato - consumido.carboidrato),
    gordura: um(meta.gordura - consumido.gordura),
  };
}

/** Alimento da tabela (valores aproximados por 100 g, referência TACO e rótulos comuns). */
export interface AlimentoBase { nome: string; kcal: number; p: number; c: number; g: number }

export const ALIMENTOS: AlimentoBase[] = [
  { nome: "Arroz branco cozido", kcal: 128, p: 2.5, c: 28.1, g: 0.2 },
  { nome: "Arroz integral cozido", kcal: 124, p: 2.6, c: 25.8, g: 1 },
  { nome: "Feijão carioca cozido", kcal: 76, p: 4.8, c: 13.6, g: 0.5 },
  { nome: "Feijão preto cozido", kcal: 77, p: 4.5, c: 14, g: 0.5 },
  { nome: "Peito de frango grelhado", kcal: 159, p: 32, c: 0, g: 2.5 },
  { nome: "Carne bovina (patinho) grelhada", kcal: 219, p: 35.9, c: 0, g: 7.3 },
  { nome: "Carne moída refogada", kcal: 212, p: 26.7, c: 0, g: 10.9 },
  { nome: "Filé de tilápia grelhado", kcal: 128, p: 26, c: 0, g: 2.7 },
  { nome: "Ovo cozido", kcal: 146, p: 13.3, c: 0.6, g: 9.5 },
  { nome: "Clara de ovo cozida", kcal: 52, p: 11, c: 0.7, g: 0.2 },
  { nome: "Batata-doce cozida", kcal: 77, p: 0.6, c: 18.4, g: 0.1 },
  { nome: "Batata inglesa cozida", kcal: 52, p: 1.2, c: 11.9, g: 0 },
  { nome: "Mandioca cozida", kcal: 125, p: 0.6, c: 30.1, g: 0.3 },
  { nome: "Macarrão cozido", kcal: 157, p: 5.8, c: 30.7, g: 0.9 },
  { nome: "Pão francês", kcal: 300, p: 8, c: 58.6, g: 3.1 },
  { nome: "Pão integral", kcal: 253, p: 9.4, c: 49.9, g: 3.7 },
  { nome: "Tapioca (goma)", kcal: 240, p: 0, c: 60, g: 0 },
  { nome: "Aveia em flocos", kcal: 394, p: 13.9, c: 66.6, g: 8.5 },
  { nome: "Banana", kcal: 98, p: 1.3, c: 26, g: 0.1 },
  { nome: "Maçã", kcal: 56, p: 0.3, c: 15.2, g: 0 },
  { nome: "Mamão", kcal: 40, p: 0.5, c: 10.4, g: 0.1 },
  { nome: "Brócolis cozido", kcal: 25, p: 2.1, c: 4.4, g: 0.5 },
  { nome: "Alface", kcal: 11, p: 1.3, c: 1.7, g: 0.2 },
  { nome: "Tomate", kcal: 15, p: 1.1, c: 3.1, g: 0.2 },
  { nome: "Leite integral", kcal: 61, p: 3.2, c: 4.7, g: 3.3 },
  { nome: "Leite desnatado", kcal: 35, p: 3.4, c: 5, g: 0.1 },
  { nome: "Iogurte natural", kcal: 51, p: 4.1, c: 1.9, g: 3 },
  { nome: "Queijo minas frescal", kcal: 264, p: 17.4, c: 3.2, g: 20.2 },
  { nome: "Requeijão", kcal: 257, p: 9.6, c: 2.4, g: 23.4 },
  { nome: "Whey protein (pó)", kcal: 400, p: 80, c: 8, g: 6 },
  { nome: "Pasta de amendoim", kcal: 588, p: 25, c: 20, g: 50 },
  { nome: "Azeite de oliva", kcal: 884, p: 0, c: 0, g: 100 },
  { nome: "Castanha-do-pará", kcal: 643, p: 14.5, c: 15.1, g: 63.5 },
];

export function acharAlimento(nome: string): AlimentoBase | undefined {
  const n = nome.trim().toLowerCase();
  return n ? ALIMENTOS.find(a => a.nome.toLowerCase() === n) : undefined;
}

/** Item com os macros da quantidade, a partir dos valores por 100 g. */
export function itemDaTabela(a: AlimentoBase, gramas: number): ItemDieta {
  const f = Math.max(0, gramas) / 100;
  return { nmAlimento: a.nome, nrQuantidadeG: gramas, nrKcal: Math.round(a.kcal * f), nrProteinaG: um(a.p * f), nrCarboidratoG: um(a.c * f), nrGorduraG: um(a.g * f) };
}

/** Mudou a quantidade de um item: os macros acompanham na mesma proporção. */
export function reescalar(item: ItemDieta, gramas: number): ItemDieta {
  if (!(item.nrQuantidadeG > 0)) return { ...item, nrQuantidadeG: gramas };
  const f = Math.max(0, gramas) / item.nrQuantidadeG;
  const m = (v: number | null) => (v == null ? null : um(v * f));
  return { ...item, nrQuantidadeG: gramas, nrKcal: Math.round(item.nrKcal * f), nrProteinaG: m(item.nrProteinaG), nrCarboidratoG: m(item.nrCarboidratoG), nrGorduraG: m(item.nrGorduraG) };
}

/**
 * % de gordura pela fórmula da Marinha dos EUA (medidas em cm). Homem: cintura e pescoço; mulher: cintura,
 * quadril e pescoço. null quando falta medida ou as medidas não fecham (ex.: cintura menor que o pescoço).
 */
export function gorduraMarinha(sexo: Sexo, alturaCm: number | null, pescoco: number | null, cintura: number | null, quadril: number | null): number | null {
  if (!alturaCm || !pescoco || !cintura) return null;
  let bf: number;
  if (sexo === "M") {
    if (cintura - pescoco <= 0) return null;
    bf = 495 / (1.0324 - 0.19077 * Math.log10(cintura - pescoco) + 0.15456 * Math.log10(alturaCm)) - 450;
  } else {
    if (!quadril || cintura + quadril - pescoco <= 0) return null;
    bf = 495 / (1.29579 - 0.35004 * Math.log10(cintura + quadril - pescoco) + 0.221 * Math.log10(alturaCm)) - 450;
  }
  if (!Number.isFinite(bf) || bf < 2 || bf > 70) return null;
  return um(bf);
}

export function composicao(pesoKg: number | null, gorduraPct: number | null): { gorda: number; magra: number } | null {
  if (pesoKg == null || gorduraPct == null) return null;
  const gorda = um(pesoKg * gorduraPct / 100);
  return { gorda, magra: um(pesoKg - gorda) };
}

// ---------- Faixa do mês (Treino) ----------

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Todos os dias do mês de uma data yyyy-MM-dd. */
export function diasDoMes(dataIso: string): string[] {
  const [a, m] = dataIso.split("-").map(Number);
  const total = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return Array.from({ length: total }, (_, i) => iso(new Date(Date.UTC(a, m - 1, i + 1))));
}

/** Primeiro dia do mês anterior ou seguinte. */
export function outroMes(dataIso: string, passo: number): string {
  const [a, m] = dataIso.split("-").map(Number);
  return iso(new Date(Date.UTC(a, m - 1 + passo, 1)));
}

export function somarDias(dataIso: string, dias: number): string {
  const [a, m, d] = dataIso.split("-").map(Number);
  return iso(new Date(Date.UTC(a, m - 1, d + dias)));
}

/**
 * Dias seguidos com treino até hoje. Se hoje ainda não teve treino, conta até ontem
 * (a sequência só quebra quando um dia inteiro passa sem treino).
 */
export function sequenciaAtual(datas: Iterable<string>, hojeIso: string): number {
  const feitos = new Set(datas);
  let dia = feitos.has(hojeIso) ? hojeIso : somarDias(hojeIso, -1);
  let n = 0;
  while (feitos.has(dia)) { n++; dia = somarDias(dia, -1); }
  return n;
}

export function diasTreinadosNoMes(datas: Iterable<string>, mesIso: string): number {
  const prefixo = mesIso.slice(0, 7);
  return new Set([...datas].filter(d => d.startsWith(prefixo))).size;
}

export const NOMES_MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export const nomeDoMes = (dataIso: string) => {
  const [a, m] = dataIso.split("-").map(Number);
  return `${NOMES_MESES[m - 1]} de ${a}`;
};

export const numero = (n: number | null | undefined, casas = 1) => (n == null ? "—" : n.toLocaleString("pt-BR", { maximumFractionDigits: casas }));

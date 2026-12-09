import { hojeSaoPaulo } from "../../utils/caixinha.ts";

export type FaseCanteiro = "fundacao" | "estrutura" | "acabamento" | "entrega";
export type VarianteCanteiro = 0 | 1 | 2;

export interface CenarioCanteiro {
  id: string;
  fase: FaseCanteiro;
  variante: VarianteCanteiro;
  nome: string;
  descricao: string;
}

export const CENARIOS_CANTEIRO = [
  { id: "fundacao-patio", fase: "fundacao", variante: 0, nome: "Pátio de fundações", descricao: "Uma implantação com baldrames, armações e perfuratriz de hélice contínua." },
  { id: "fundacao-dupla", fase: "fundacao", variante: 1, nome: "Divisa das duas torres", descricao: "Duas frentes no mesmo terreno, com bases independentes." },
  { id: "fundacao-terra", fase: "fundacao", variante: 2, nome: "Platôs do terreno", descricao: "Terreno em níveis, com escavações e fundações escalonadas." },
  { id: "estrutura-grua", fase: "estrutura", variante: 0, nome: "A torre da grua", descricao: "A obra original: lajes abertas, andaimes e a grua no meio da produção." },
  { id: "estrutura-gemeas", fase: "estrutura", variante: 1, nome: "Torres em ritmos diferentes", descricao: "Duas estruturas lado a lado, uma já mais alta que a outra." },
  { id: "estrutura-degraus", fase: "estrutura", variante: 2, nome: "Terraços em construção", descricao: "Estrutura com recuos, patamares verdes futuros e lajes em degraus." },
  { id: "acabamento-varandas", fase: "acabamento", variante: 0, nome: "Varandas e revestimentos", descricao: "Esquadrias instaladas e balancinho percorrendo os panos de fachada." },
  { id: "acabamento-duplo", fase: "acabamento", variante: 1, nome: "Duas fachadas", descricao: "Duas torres com equipes de acabamento trabalhando em alturas diferentes." },
  { id: "acabamento-brises", fase: "acabamento", variante: 2, nome: "Brises e terraços", descricao: "Uma volumetria escalonada com revestimento, brises e jardineiras." },
  { id: "entrega-chaves", fase: "entrega", variante: 0, nome: "Dia das chaves", descricao: "Moradores e famílias chegando para receber as chaves." },
  { id: "entrega-vizinhos", fase: "entrega", variante: 1, nome: "Primeiros vizinhos", descricao: "Moradores se encontram na entrada entre as duas torres." },
  { id: "entrega-mudanca", fase: "entrega", variante: 2, nome: "Dia de mudança", descricao: "Novos moradores chegam ao prédio com terraços e jardim." },
] as const satisfies readonly CenarioCanteiro[];

// Uma permutação por ciclo de 12 dias no calendário de São Paulo. O resultado não
// muda com refresh, login, dispositivo ou horário; ilustrações não refletem a obra real.
export function cenarioDoDia(agora = new Date()): CenarioCanteiro {
  const dia = Math.floor(Date.parse(hojeSaoPaulo(agora) + "T00:00:00Z") / 86_400_000);
  const total = CENARIOS_CANTEIRO.length;
  const ciclo = Math.floor(dia / total);
  let seed = Math.imul(ciclo, 2654435761) >>> 0;
  const ordem = [...CENARIOS_CANTEIRO];
  for (let i = total - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = (seed >>> 16) % (i + 1);
    [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
  }
  // As pontas de ciclos vêm de grupos disjuntos, sem repetir na virada.
  if (CENARIOS_CANTEIRO.indexOf(ordem[0]) >= 6) {
    const i = ordem.findIndex(c => CENARIOS_CANTEIRO.indexOf(c) < 6);
    [ordem[0], ordem[i]] = [ordem[i], ordem[0]];
  }
  if (CENARIOS_CANTEIRO.indexOf(ordem[total - 1]) < 6) {
    const i = ordem.map(c => CENARIOS_CANTEIRO.indexOf(c) >= 6).lastIndexOf(true);
    [ordem[total - 1], ordem[i]] = [ordem[i], ordem[total - 1]];
  }
  return ordem[((dia % total) + total) % total];
}

import { CENAS, DIR, ESQ, type Cena, type TipoAtor } from "../../utils/desfile.ts";
import type { CenarioCanteiro, FaseCanteiro } from "./cenariosCanteiro.ts";

const nomes: Record<string, string> = {
  betoneira: "Betoneira chegando", retro: "Retroescavadeira no terreno",
  "bobcat-cachorro": "Minicarregadeira e cachorro", engenharia: "Equipe de engenharia",
  carrinho: "Carrinho de materiais", eletricistas: "Equipe de elétrica", encanadores: "Equipe de hidráulica",
  carpinteiro: "Carpinteiro com madeira", pintor: "Pintor com tinta", topografo: "Topógrafo conferindo o terreno",
  empilhadeira: "Empilhadeira com carga", "bt-da-passagem": "Manobra da betoneira",
  "bom-dia": "Bom dia no canteiro", "cuidado-tubo": "Passagem do tubo", "cade-o-capacete": "Cadê o capacete?",
  "terra-e-pa": "Equipe de escavação", "cachorro-curioso": "Cachorro curioso",
};

const porFase: Record<FaseCanteiro, readonly string[]> = {
  fundacao: ["topografo", "retro", "terra-e-pa", "betoneira", "bobcat-cachorro"],
  estrutura: ["engenharia", "bt-da-passagem", "carpinteiro", "carrinho", "empilhadeira", "cade-o-capacete"],
  acabamento: ["pintor", "eletricistas", "encanadores", "cuidado-tubo", "bom-dia", "cachorro-curioso"],
  entrega: [],
};
const indexadas = new Map(CENAS.map(c => [c.id, c]));

function civis(id: string, fala: string, tipo: TipoAtor, dir: 1 | -1, acompanhante: TipoAtor): Cena {
  const x = dir === 1 ? ESQ : DIR, fim = dir === 1 ? DIR : ESQ, encontro = dir === 1 ? 91 : 242;
  return { id: "civil-" + id, atores: [
    { tipo, x, dir, velocidade: 20, passos: [{ ate: encontro }, { parar: 2.1, acao: "acenar", fala }, { ate: fim }] },
    { tipo: acompanhante, x: x - dir * 15, dir, velocidade: 20, faixa: 1, passos: [{ ate: encontro - dir * 15 }, { parar: 2.1, acao: acompanhante === "cachorro" ? "farejar" : "apontar" }, { ate: fim }] },
  ] };
}
const entrega = [
  { nome: "Família para receber as chaves", cena: civis("chaves", "Hoje a gente pega as chaves!", "engenheiro", 1, "eletricista") },
  { nome: "Vizinhos passeando com o cachorro", cena: civis("vizinhanca", "Bom dia, vizinho!", "pintor", -1, "cachorro") },
  { nome: "Moradores chegando com a mudança", cena: civis("mudanca", "É no bloco da frente!", "carpinteiro", 1, "mestre") },
  { nome: "Visita ao condomínio", cena: civis("visita", "Olha como ficou o jardim!", "pintor", -1, "engenheiro") },
];

function entrada(id: string, tipo: TipoAtor, velocidade: number, parada: string): Cena {
  return { id: "entrada-" + id, atores: [{
    tipo, x: ESQ, dir: 1, velocidade,
    passos: [{ ate: 110 }, { parar: 1.8, fala: parada }],
  }] };
}
const peloPortao = {
  fundacao: { nome: "Retroescavadeira entrando na obra", cena: entrada("retro", "retro", 24, "Abrindo a frente de escavação.") },
  estrutura: { nome: "Betoneira entrando na obra", cena: entrada("betoneira", "betoneira", 23, "Concreto na obra!") },
  acabamento: { nome: "Empilhadeira entrando com materiais", cena: entrada("empilhadeira", "empilhadeira", 24, "Material de acabamento.") },
  entrega: { nome: "Moradores entrando no condomínio", cena: entrada("civil-familia", "engenharia", 21, "Vamos conhecer o apartamento!") },
};
const equipeEntrando = { nome: "Equipe entrando pelo portão", cena: entrada("equipe", "engenharia", 22, "Bora começar a vistoria.") };

export function opcoesPassagem(cenario: CenarioCanteiro): { cena: Cena; nome: string }[] {
  const lista = cenario.fase === "entrega" ? entrega : porFase[cenario.fase].flatMap(id => {
    const cena = indexadas.get(id);
    return cena ? [{ cena, nome: nomes[id] ?? id }] : [];
  });
  const inicio = cenario.variante;
  const rodizio = [...lista.slice(inicio), ...lista.slice(0, inicio)];
  return [rodizio[0], peloPortao[cenario.fase], ...rodizio.slice(1),
    ...(cenario.fase === "entrega" ? [] : [equipeEntrando])];
}

/** Arco em planta entre a rua/calçada e a abertura do portão. */
export function posicaoEntrada(x: number, pedestre: boolean) {
  const inicio = -9.7;
  const zRua = pedestre ? 6.36 : 5.08;
  if (x <= inicio) return { x, z: zRua, rotacao: 0 };
  const arco = Math.min(1, (x-inicio)/5.4)*Math.PI/2;
  const raioZ = zRua-2.33;
  return {
    x: inicio+3*Math.sin(arco),
    z: zRua-raioZ*(1-Math.cos(arco)),
    rotacao: Math.atan2(raioZ*Math.sin(arco),3*Math.cos(arco)),
  };
}
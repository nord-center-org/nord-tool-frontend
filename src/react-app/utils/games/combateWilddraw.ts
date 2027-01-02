import type { ClasseBestiario } from "../../components/games/jogos/limiar/bestiarioJardim.ts";

export type ClasseCombateWilddraw = ClasseBestiario;
export type TipoCombateWilddraw = "muda" | "vesper" | "vigia" | "colosso";
export type ModificadorOndaWilddraw = {
  nome: string; tipo: "buff" | "debuff"; ate: number; dano: number; movimento: number;
};

export const TICKS_ONDA = 60 * 60;
export const TICKS_SUBCHEFE = 5 * TICKS_ONDA;
export const TICKS_CHEFE = 10 * TICKS_ONDA;

const CLASSES: Record<ClasseCombateWilddraw, {tipo: TipoCombateWilddraw; vida: number; velocidade: number; dano: number; ouro: number; chance:number; variantes:number}> = {
  simples:  {tipo:"muda", vida:1, velocidade:1, dano:1, ouro:3, chance:.45, variantes:3},
  forte:    {tipo:"vesper", vida:2.7, velocidade:.68, dano:1.35, ouro:7, chance:.70, variantes:3},
  distancia:{tipo:"vigia", vida:1, velocidade:1, dano:.90, ouro:5, chance:.60, variantes:1},
  elite:    {tipo:"vesper", vida:4.7, velocidade:.63, dano:1.7, ouro:13, chance:.88, variantes:1},
  suporte:  {tipo:"vigia", vida:.90, velocidade:.90, dano:.75, ouro:6, chance:.65, variantes:1},
  subchefe: {tipo:"colosso", vida:.82, velocidade:.86, dano:.78, ouro:22, chance:1, variantes:1},
  chefe:    {tipo:"colosso", vida:1.5, velocidade:1, dano:1.10, ouro:42, chance:1, variantes:1},
};
export const perfilClasseWilddraw = (classe: ClasseCombateWilddraw) => CLASSES[classe];

export function sortearInimigoWilddraw(onda:number, rng:()=>number, chefe?: "subchefe"|"chefe") {
  let classe:ClasseCombateWilddraw = chefe??"simples";
  if (!chefe) {
    const sorte=rng(), dificuldade=Math.min(10,Math.max(0,onda-1));
    if (sorte<.04+Math.min(.10,dificuldade*.012)) classe="elite";
    else if(sorte<.10+Math.min(.13,dificuldade*.015)) classe="suporte";
    else if(sorte<.22+Math.min(.16,dificuldade*.018)) classe="distancia";
    else if(sorte<.47+Math.min(.22,dificuldade*.027)) classe="forte";
  }
  const perfil=CLASSES[classe];
  return {classe,tipo:perfil.tipo,variante:Math.floor(rng()*perfil.variantes)};
}

/** Rolagem exclusiva do host; diamantes são reservados a elites, não chefes comuns. */
export function sortearSaqueWilddraw(classe:ClasseCombateWilddraw,onda:number,rng:()=>number) {
  const p=CLASSES[classe], escala=1+Math.min(15,Math.max(0,onda-1))*.10;
  const moedas=rng()<p.chance?Math.max(1,Math.round(p.ouro*escala*(.8+rng()*.4))):0;
  const diamantes=classe==="elite"&&rng()<.30?1+Math.floor(rng()*3):0;
  return {moedas,diamantes};
}
export function dificuldadeOndaWilddraw(onda:number,capitulo:number) {
  const n=Math.max(0,onda-1), cap=Math.max(0,capitulo-1);
  return {
    vida:1+Math.min(60,n)*.105+Math.min(200,cap)*.09,
    dano:1+Math.min(60,n)*.045+Math.min(200,cap)*.035,
    movimento:1+Math.min(.34,n*.022+cap*.012),
  };
}
export function sortearModificadorWilddraw(onda:number,passo:number,ultimaOnda:number,rng:()=>number):ModificadorOndaWilddraw|undefined {
  if(onda<4||onda-ultimaOnda<3||rng()>=.42)return;
  const tipos=[
    {nome:"Vento favorável · +20% movimento",tipo:"buff",dano:1,movimento:1.2},
    {nome:"Fúria ancestral · +25% dano",tipo:"buff",dano:1.25,movimento:1},
    {nome:"Névoa pesada · −18% movimento",tipo:"debuff",dano:1,movimento:.82},
    {nome:"Flechas enfraquecidas · −20% dano",tipo:"debuff",dano:.8,movimento:1},
  ] as const;
  return {...tipos[Math.floor(rng()*tipos.length)],ate:passo+35*60};
}
export function fatoresModificadorWilddraw(m:ModificadorOndaWilddraw|undefined,passo:number) {
  return m&&m.ate>passo?m:{dano:1,movimento:1};
}


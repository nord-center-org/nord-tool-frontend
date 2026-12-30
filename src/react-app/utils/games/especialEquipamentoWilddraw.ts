/** A habilidade vem exclusivamente de um amuleto equipado, nunca da oferta de poderes. */
export const ESPECIAIS_EQUIPAMENTO_WILDDRAW={
  brotar:{nome:"Brotar",descricao:"Cura 20% da vida máxima e ajuda um aliado próximo na cooperação casual",recarga:1800,tipo:"cura"},
  vigilia:{nome:"Vigília",descricao:"Bloqueia o próximo golpe recebido e protege um aliado próximo na cooperação casual",recarga:2100,tipo:"guarda"},
  ruptura:{nome:"Ruptura",descricao:"Pulso de gelo contra criaturas próximas",recarga:1500,tipo:"pulso"},
} as const;
export type EspecialEquipamentoIdWilddraw=keyof typeof ESPECIAIS_EQUIPAMENTO_WILDDRAW;
const amuletos:Readonly<Record<string,EspecialEquipamentoIdWilddraw>>={
  "forjado-jardim":"brotar","forjado-costa-afundada":"brotar","forjado-campo-esporos":"brotar","amuleto-orvalho-cristalino":"brotar",
  "forjado-eclipse":"vigilia","forjado-desfiladeiro-sal":"vigilia","forjado-vale-ossadas":"vigilia","forjado-salao-espelhos":"vigilia",
  "forjado-picos-vidro":"ruptura","forjado-falesias-cobre":"ruptura","forjado-bastilha-trovao":"ruptura",
};
export function especialDoAmuletoWilddraw(id:unknown):EspecialEquipamentoIdWilddraw|undefined{
  return typeof id==="string"&&Object.hasOwn(amuletos,id)?amuletos[id]:undefined;
}
export type EspecialPublicoWilddraw={id:EspecialEquipamentoIdWilddraw;prontoEm:number};
export function validarEspecialPublicoWilddraw(v:unknown,passo:number):v is EspecialPublicoWilddraw{
  if(!v||typeof v!=="object")return false;
  const p=v as EspecialPublicoWilddraw;
  return Object.hasOwn(ESPECIAIS_EQUIPAMENTO_WILDDRAW,p.id)&&Number.isSafeInteger(p.prontoEm)&&p.prontoEm>=0&&p.prontoEm<=passo+ESPECIAIS_EQUIPAMENTO_WILDDRAW[p.id].recarga;
}
export function descricaoEspecialAmuletoWilddraw(id:string){
  const especial=especialDoAmuletoWilddraw(id);if(!especial)return "";
  const p=ESPECIAIS_EQUIPAMENTO_WILDDRAW[especial];return ` Especial: ${p.nome} — ${p.descricao}. Recarga: ${p.recarga/60}s.`;
}

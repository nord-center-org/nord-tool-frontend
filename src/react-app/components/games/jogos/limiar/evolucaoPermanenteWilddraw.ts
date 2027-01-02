import {lerCampanhaWilddraw} from "./campanhaWilddraw.ts";
import type {BonusEquipamentoWilddraw,ContextoEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";

type StorageLocal=Pick<Storage,"getItem"|"setItem">;
export const LIMITE_PONTOS_EVOLUCAO=24;
export const CAMINHOS_EVOLUCAO_WILDDRAW=[
  ["arco","Arqueiro do Vento","Precisão e mobilidade","🎯"],
  ["guardiao","Guardião do Véu","Vida e proteção","🛡"],
  ["andarilho","Andarilho Rúnico","Esquiva e resistências","✦"],
  ["vigia","Vigia dos Laços","Afinidade e apoio dos familiares","🦉"],
] as const;
type Caminho=typeof CAMINHOS_EVOLUCAO_WILDDRAW[number][0];
type Atributo=keyof BonusEquipamentoWilddraw;
type NoEvolucao={id:string;caminho:Caminho;nome:string;descricao:string;atributo:Atributo;porGrau:number;requisito?:string};
export const NOS_EVOLUCAO_WILDDRAW:readonly NoEvolucao[]=[
  {id:"corda",caminho:"arco",nome:"Corda firme",descricao:"Dano do arco",atributo:"arma",porGrau:.012},
  {id:"olho",caminho:"arco",nome:"Olho do falcão",descricao:"Chance de crítico",atributo:"critico",porGrau:.008,requisito:"corda"},
  {id:"sopro",caminho:"arco",nome:"Sopro das colinas",descricao:"Velocidade de caminhada",atributo:"passo",porGrau:.012,requisito:"olho"},
  {id:"vigor",caminho:"guardiao",nome:"Vigor do carvalho",descricao:"Vida máxima",atributo:"vida",porGrau:3},
  {id:"placa",caminho:"guardiao",nome:"Placas entrelaçadas",descricao:"Redução de dano",atributo:"reducao",porGrau:.01,requisito:"vigor"},
  {id:"baluarte",caminho:"guardiao",nome:"Baluarte do véu",descricao:"Vida máxima",atributo:"vida",porGrau:4,requisito:"placa"},
  {id:"bruma",caminho:"andarilho",nome:"Passo na bruma",descricao:"Chance de esquiva",atributo:"esquiva",porGrau:.008},
  {id:"sal",caminho:"andarilho",nome:"Selo de sal",descricao:"Resistência elemental",atributo:"resistencia",porGrau:.012,requisito:"bruma"},
  {id:"travessia",caminho:"andarilho",nome:"Travessia das névoas",descricao:"Velocidade de caminhada",atributo:"passo",porGrau:.01,requisito:"sal"},
  {id:"elo",caminho:"vigia",nome:"Elo do ninho",descricao:"Dano dos familiares ativos",atributo:"familiar",porGrau:.025},
  {id:"vigilia",caminho:"vigia",nome:"Vigília compartilhada",descricao:"Vida máxima",atributo:"vida",porGrau:2,requisito:"elo"},
  {id:"chamado",caminho:"vigia",nome:"Chamado ancestral",descricao:"Dano dos familiares ativos",atributo:"familiar",porGrau:.035,requisito:"vigilia"},
];
const porId=new Map(NOS_EVOLUCAO_WILDDRAW.map(n=>[n.id,n]));
export const chaveEvolucaoWilddraw=(conta:number)=>"nord:wilddraw:evolucao:v1:"+conta;
const valida=(c:unknown):c is number=>typeof c==="number"&&Number.isSafeInteger(c)&&c>0;
const storagePadrao=():StorageLocal|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
type Investimento={id:string;grau:number};
export type EstadoEvolucaoWilddraw={epoch:number;capitulos:number;pontos:number;restantes:number;investimentos:readonly Investimento[];graus:Readonly<Record<string,number>>;bonus:BonusEquipamentoWilddraw;salvo:boolean};
export const EVENTO_EVOLUCAO_WILDDRAW="nord:wilddraw:evolucao:alterada";
export const CUSTO_REDISTRIBUICAO_WILDDRAW=60;
export type ReciboRedistribuicaoWilddraw={id:string;conta:number;epoch:number;pontos:number;custo:60;diamantes?:2};
type Registro={v:1;raiz:number;investimentos:Investimento[]};
export type RegistroEvolucaoV2={v:2;conta:number;raiz:number;investimentos:Investimento[];historico:ReciboRedistribuicaoWilddraw[]};
export function lerRegistroRedistribuicaoWilddraw(conta:number,s:Pick<Storage,"getItem">){
 const negar=()=>({ok:false as const,motivo:"Histórico de evolução inválido."});
 try{
  const raw=s.getItem(chaveEvolucaoWilddraw(conta));if(raw===null)return {ok:true as const,historico:[] as ReciboRedistribuicaoWilddraw[],despesa:0,despesaDiamantes:0,registro:null};
  const r=JSON.parse(raw) as Registro|RegistroEvolucaoV2;
  if(r?.v===1)return {ok:true as const,historico:[] as ReciboRedistribuicaoWilddraw[],despesa:0,despesaDiamantes:0,registro:r};
  if(r?.v!==2||r.conta!==conta||!Number.isSafeInteger(r.raiz)||!Array.isArray(r.investimentos)||r.investimentos.length>24||!Array.isArray(r.historico)||r.historico.length>2400)return negar();
  const ids=new Set<string>();
  for(const [i,v] of r.historico.entries()){
   if(!v||Object.keys(v).length!==(v.diamantes===undefined?5:6)||v.conta!==conta||v.epoch!==i+1||typeof v.id!=="string"||!/^[0-9a-f]{32}$/.test(v.id)||ids.has(v.id)||v.custo!==60||(v.diamantes!==undefined&&v.diamantes!==2)||!Number.isInteger(v.pontos)||v.pontos<1||v.pontos>24)return negar();ids.add(v.id);
  }
  return {ok:true as const,historico:r.historico,despesa:r.historico.filter(x=>x.diamantes===undefined).length*60,despesaDiamantes:r.historico.filter(x=>x.diamantes===2).length*2,registro:r};
 }catch{return negar();}
}
const zero=():BonusEquipamentoWilddraw=>({vida:0,arma:0,passo:0,critico:0,esquiva:0,reducao:0,resistencia:0,familiar:0});
function fonte(conta:number|undefined,s?:StorageLocal){return valida(conta)&&s?lerCampanhaWilddraw(s,String(conta)):null;}
function normalizar(registro:unknown,pontos:number,raiz:number|undefined){
  const graus:Record<string,number>=Object.create(null),investimentos:Investimento[]=[],bonus=zero();
  const r=registro as Partial<Registro|RegistroEvolucaoV2>|null;
  if((r?.v!==1&&r?.v!==2)||r.raiz!==raiz||!Array.isArray(r.investimentos))return {graus,investimentos,bonus};
  // Valida o prefixo real em ordem. Reenvios, nós inexistentes e grau fora de ordem jamais custam pontos.
  for(const i of r.investimentos.slice(0,96)){
    if(investimentos.length>=pontos||!i||typeof i.id!=="string")continue;
    const n=porId.get(i.id),atual=graus[i.id]??0;
    if(!n||i.grau!==atual+1||i.grau>3||(n.requisito&&(graus[n.requisito]??0)<2))continue;
    graus[i.id]=i.grau;investimentos.push({id:i.id,grau:i.grau});bonus[n.atributo]+=n.porGrau;
  }
  return {graus,investimentos,bonus};
}
export function lerEvolucaoWilddraw(conta?:number,s=storagePadrao()):EstadoEvolucaoWilddraw{
  const c=fonte(conta,s),capitulos=Math.max(0,(c?.capitulo??1)-1),pontos=Math.min(capitulos,LIMITE_PONTOS_EVOLUCAO);
  const leitura=valida(conta)&&s?lerRegistroRedistribuicaoWilddraw(conta,s):null;const r=leitura?.ok?leitura.registro:null;
  const dados=normalizar(r,pontos,c?.raiz);
  return {...dados,epoch:leitura?.ok?leitura.historico.length:0,capitulos,pontos,restantes:pontos-dados.investimentos.length,salvo:!!c&&!!s&&valida(conta)&&!!leitura?.ok};
}
export function motivoEvolucaoWilddraw(e:EstadoEvolucaoWilddraw,id:string,grau:number):string|null{
  const n=porId.get(id),atual=e.graus[id]??0;
  if(!n||!Number.isInteger(grau)||grau<1||grau>3)return "Grau inválido";
  if(grau<=atual)return "Já adquirido";
  if(grau!==atual+1)return "Adquira o grau anterior primeiro";
  if(!e.salvo)return "Comece uma campanha nesta conta";
  if(n.requisito&&(e.graus[n.requisito]??0)<2)return "Requer grau II de "+porId.get(n.requisito)!.nome;
  if(!e.restantes)return "Conclua mais capítulos para obter pontos";
  return null;
}
export function adquirirEvolucaoWilddraw(conta:number|undefined,id:string,grau:number,s=storagePadrao()):"adquirido"|"ja-adquirido"|"bloqueado"|"falha"{
  if(!s||!valida(conta))return "bloqueado";
  const c=fonte(conta,s),e=lerEvolucaoWilddraw(conta,s);
  const leitura=lerRegistroRedistribuicaoWilddraw(conta,s);if(!leitura.ok)return "falha";
  if(!c||!porId.has(id)||!Number.isInteger(grau)||grau<1||grau>3)return "bloqueado";
  // A chamada identifica o grau alvo, não "somar um": duplo clique/replay é idempotente.
  if((e.graus[id]??0)>=grau)return "ja-adquirido";
  if(motivoEvolucaoWilddraw(e,id,grau))return "bloqueado";
  try{s.setItem(chaveEvolucaoWilddraw(conta),JSON.stringify(leitura.registro?.v===2?{...leitura.registro,raiz:c.raiz,investimentos:[...e.investimentos,{id,grau}]}:{v:1,raiz:c.raiz,investimentos:[...e.investimentos,{id,grau}]} satisfies Registro));
    return lerEvolucaoWilddraw(conta,s).graus[id]===grau?"adquirido":"falha";
  }catch{return "falha";}
}
/** Proposta apenas: derive da conta local e congele antes da criação da partida. Nunca aceite bônus numéricos enviados por pares. */
export function bonusEvolucaoCampanhaWilddraw(conta:number|undefined,c:ContextoEquipamentoWilddraw,s=storagePadrao()):BonusEquipamentoWilddraw|undefined{
  if(c.modo!=="expedicao"||!c.combateV3||c.evento||c.ranqueado)return undefined;
  return lerEvolucaoWilddraw(conta,s).bonus;
}

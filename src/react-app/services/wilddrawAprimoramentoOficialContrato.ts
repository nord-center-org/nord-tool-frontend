import {uuidLojaOficial} from "./wilddrawLojaOficialContrato.ts";
import {idDescarteValido} from "./wilddrawDescarteOficialContrato.ts";
import {fichaEquipamento} from "../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {GEMAS_WILDDRAW,ENCANTOS_WILDDRAW,encantoWilddraw,gemaWilddraw,custoEncantoWilddraw,encaixesLiberadosWilddraw,type EncantoIdWilddraw,type GemaIdWilddraw} from "../components/games/jogos/limiar/catalogoAprimoramentosWilddraw.ts";
import {CUSTO_ENCANTO_CRISTALINO_WILDDRAW} from "../components/games/jogos/limiar/catalogoCristalinoWilddraw.ts";
export const VERSAO_APRIMORAMENTO_OFICIAL="aprimoramento-v1" as const;
export type AcaoAprimoramentoOficial={item:string;encaixe:number;efeito:EncantoIdWilddraw|GemaIdWilddraw;moeda:"MOEDAS"|"DIAMANTES"|"GEMA"};
export type PedidoAprimoramentoOficial=AcaoAprimoramentoOficial&{idOperacao:string;versao:typeof VERSAO_APRIMORAMENTO_OFICIAL;nivelBase:number;revisaoBase:number};
export type OfertaAprimoramentoOficial={item:string;ficha:string;nivel:number;encanto:EncantoIdWilddraw|null;gemas:(GemaIdWilddraw|null)[];encantos:EncantoIdWilddraw[];moedas:number;diamantes:number;disponivel:boolean};
export type CotacaoAprimoramentoOficial={versao:typeof VERSAO_APRIMORAMENTO_OFICIAL;revisaoCarteira:number;moedas:number;diamantes:number;liberada:boolean;estoque:Record<GemaIdWilddraw,number>;itens:OfertaAprimoramentoOficial[]};
type Base=AcaoAprimoramentoOficial&{operacao:string;versao:typeof VERSAO_APRIMORAMENTO_OFICIAL;nivelBase:number;revisaoBase:number;idempotente:boolean};
export type ReciboAprimoramentoOficial=Base&({abandonada:true;ficha:null;preco:null;revisaoCarteira:null;moedas:null;diamantes:null;gemas:null}|{abandonada:false;ficha:string;preco:number;revisaoCarteira:number;moedas:number;diamantes:number;gemas:number|null});
const obj=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==="object"&&!Array.isArray(v);
const int=(v:unknown,min=0,max=Number.MAX_SAFE_INTEGER):v is number=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validarAcaoAprimoramentoOficial(v:unknown):v is Record<string,unknown>&AcaoAprimoramentoOficial{
 return obj(v)&&idDescarteValido(v.item)&&int(v.encaixe,-1,2)&&(v.encaixe===-1?!!encantoWilddraw(v.efeito)&&(v.moeda==="MOEDAS"||v.moeda==="DIAMANTES"):!!gemaWilddraw(v.efeito)&&v.moeda==="GEMA");
}
export function validarPedidoAprimoramentoOficial(v:unknown):v is PedidoAprimoramentoOficial{
 return obj(v)&&Object.keys(v).length===8&&uuidLojaOficial(v.idOperacao)&&v.versao===VERSAO_APRIMORAMENTO_OFICIAL&&int(v.nivelBase,1,5)&&int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)&&validarAcaoAprimoramentoOficial(v);
}
export function precoAprimoramentoOficial(ficha:string,acao:AcaoAprimoramentoOficial,nivel:number){
 const f=fichaEquipamento(ficha);if(!f||!validarAcaoAprimoramentoOficial(acao)||!int(nivel,1,5))return;
 if(acao.encaixe===-1)return encantoWilddraw(acao.efeito)?.tipos.includes(f.tipo)?acao.moeda==="MOEDAS"?custoEncantoWilddraw(f):CUSTO_ENCANTO_CRISTALINO_WILDDRAW:undefined;
 return acao.encaixe<encaixesLiberadosWilddraw(f,nivel)?0:undefined;
}
export function validarCotacaoAprimoramentoOficial(v:unknown):CotacaoAprimoramentoOficial|undefined{
 if(!obj(v)||Object.keys(v).length!==7||v.versao!==VERSAO_APRIMORAMENTO_OFICIAL||!int(v.revisaoCarteira)||!int(v.moedas)||!int(v.diamantes)||typeof v.liberada!=="boolean"||!obj(v.estoque)||Object.keys(v.estoque).length!==6||!Array.isArray(v.itens)||v.itens.length>1000)return;
 const estoque={} as Record<GemaIdWilddraw,number>;
 for(const {id} of GEMAS_WILDDRAW){const q=v.estoque[id];if(!int(q,0,99))return;estoque[id]=q;}
 const itens:OfertaAprimoramentoOficial[]=[],vistos=new Set<string>();
 for(const o of v.itens){
  if(!obj(o)||Object.keys(o).length!==9||!idDescarteValido(o.item)||vistos.has(o.item)||typeof o.ficha!=="string"||!int(o.nivel,1,5)||typeof o.disponivel!=="boolean"||o.disponivel&&!v.liberada||!Array.isArray(o.gemas)||!Array.isArray(o.encantos))return;
  const f=fichaEquipamento(o.ficha);if(!f||o.moedas!==custoEncantoWilddraw(f)||o.diamantes!==CUSTO_ENCANTO_CRISTALINO_WILDDRAW||o.gemas.length!==encaixesLiberadosWilddraw(f,o.nivel))return;
  const encantos=ENCANTOS_WILDDRAW.filter(e=>e.tipos.includes(f.tipo)).map(e=>e.id);
  const informados=o.encantos;if(informados.length!==encantos.length||new Set(informados).size!==encantos.length||encantos.some(e=>!informados.includes(e)))return;
  const encanto=o.encanto===null?null:encantoWilddraw(o.encanto)?.id;if(encanto===undefined||encanto!==null&&!encantos.includes(encanto))return;
  const gemas:(GemaIdWilddraw|null)[]=[];for(const g of o.gemas){const id=g===null?null:gemaWilddraw(g)?.id;if(id===undefined)return;gemas.push(id);}
  vistos.add(o.item);itens.push({item:o.item,ficha:o.ficha,nivel:o.nivel,encanto,gemas,encantos,moedas:custoEncantoWilddraw(f),diamantes:CUSTO_ENCANTO_CRISTALINO_WILDDRAW,disponivel:o.disponivel});
 }
 return {versao:v.versao,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,liberada:v.liberada,estoque,itens};
}
export function validarReciboAprimoramentoOficial(v:unknown,id:string,p?:PedidoAprimoramentoOficial):ReciboAprimoramentoOficial|undefined{
 if(!validarAcaoAprimoramentoOficial(v)||Object.keys(v).length!==16||!uuidLojaOficial(id)||v.operacao!==id||v.versao!==VERSAO_APRIMORAMENTO_OFICIAL||!int(v.nivelBase,1,5)||!int(v.revisaoBase,0,Number.MAX_SAFE_INTEGER-1)||typeof v.abandonada!=="boolean"||typeof v.idempotente!=="boolean" )return;
 if(p&&(!validarPedidoAprimoramentoOficial(p)||p.idOperacao!==id||p.item!==v.item||p.encaixe!==v.encaixe||p.efeito!==v.efeito||p.moeda!==v.moeda||p.nivelBase!==v.nivelBase||p.revisaoBase!==v.revisaoBase))return;
 const b={operacao:id,versao:VERSAO_APRIMORAMENTO_OFICIAL,item:v.item,encaixe:v.encaixe,efeito:v.efeito,moeda:v.moeda,nivelBase:v.nivelBase,revisaoBase:v.revisaoBase,idempotente:v.idempotente};
 if(v.abandonada){if(["ficha","preco","revisaoCarteira","moedas","diamantes","gemas"].some(k=>v[k]!==null))return;
  return {...b,abandonada:true,ficha:null,preco:null,revisaoCarteira:null,moedas:null,diamantes:null,gemas:null};}
 if(typeof v.ficha!=="string"||!int(v.preco)||v.preco!==precoAprimoramentoOficial(v.ficha,b,b.nivelBase)||v.revisaoCarteira!==b.revisaoBase+1||!int(v.moedas)||!int(v.diamantes)||!(v.encaixe===-1?v.gemas===null:int(v.gemas,0,98)))return;
 return {...b,abandonada:false,ficha:v.ficha,preco:v.preco,revisaoCarteira:v.revisaoCarteira,moedas:v.moedas,diamantes:v.diamantes,gemas:v.gemas as number|null};
}

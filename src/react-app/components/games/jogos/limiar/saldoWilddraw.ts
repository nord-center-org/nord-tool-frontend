import {saldoPremiosModosWilddraw} from "./recompensasModosWilddraw.ts";
import {saldoConclusoesCapituloWilddraw} from "./recompensasCapituloWilddraw.ts";
import {saldoRecorrentesWilddraw} from "./recompensasRecorrentesWilddraw.ts";
export type SaldoWilddraw = { moedas:number; diamantes:number };
const VAZIO:SaldoWilddraw={moedas:0,diamantes:0};
const numero=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0?v:0;
const contaValida=(id:unknown):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const inteiros=(a:number,b:number)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
const inteiro=new Intl.NumberFormat("pt-BR");
export const formatarSaldoWilddraw = (valor:number)=>inteiro.format(valor);
type Consulta=Pick<Storage,"getItem">&Partial<Pick<Storage,"key"|"length">>;
type Escrita=Consulta&Pick<Storage,"setItem">;
type Registro=SaldoWilddraw & {marcoMoedas:number; marcoDiamantes:number};
const prefixo=(id:number)=>"nord:wilddraw:receita:v1:"+id+":";
const valido=(id:unknown):id is string=>typeof id==="string"&&/^(?:[0-9a-f]{32}|legado-[0-9a-f-]{1,80})$/.test(id);
function lerObjeto(raw:string|null|undefined){
  if(!raw)return null;
  try{const o=JSON.parse(raw);return o&&typeof o==="object"?o:null;}catch{return null;}
}
function lerRegistro(raw:string|null|undefined):Registro{
  const o=lerObjeto(raw);
  const moedas=numero(o?.moedas),diamantes=numero(o?.diamantes);
  return {moedas,diamantes,marcoMoedas:Math.max(moedas,numero(o?.marcoMoedas)),marcoDiamantes:Math.max(diamantes,numero(o?.marcoDiamantes))};
}
/** UUID de cada rodada econômica, independente da semente de combate e do mapa.
 * getRandomValues funciona também no navegador via HTTP privado. */
export function novaPartidaSaldoWilddraw():string{
  const a=new Uint32Array(4);globalThis.crypto.getRandomValues(a);
  return Array.from(a,n=>n.toString(16).padStart(8,"0")).join("");
}
/** O saldo v1 anterior continua preservado. Cada rodada possui um registro independente;
 * uma partida em outra aba não sobrescreve a receita de outra rodada. */
export function saldoWilddraw(idUsuario?:number,storage?:Consulta):SaldoWilddraw{
  if(!contaValida(idUsuario))return {...VAZIO};
  try{
    const loja=storage??globalThis.localStorage;if(!loja)return {...VAZIO};
    const anterior=lerObjeto(loja.getItem("nord:wilddraw:saldo:v1:"+idUsuario));
    const saldo={moedas:inteiros(inteiros(numero(anterior?.moedas),saldoRecorrentesWilddraw(idUsuario,loja)),inteiros(saldoConclusoesCapituloWilddraw(idUsuario,loja),saldoPremiosModosWilddraw(idUsuario,loja))),diamantes:numero(anterior?.diamantes)};
    const prefix=prefixo(idUsuario);
    for(let i=0,n=loja.length??0;i<n;i++){
      const k=loja.key?.(i);
      if(!k?.startsWith(prefix)||!valido(k.slice(prefix.length).replace(/:[0-7]$/,""))||!/:[0-7]$/.test(k))continue;
      const ganho=lerRegistro(loja.getItem(k));
      saldo.moedas=inteiros(saldo.moedas,ganho.moedas);saldo.diamantes=inteiros(saldo.diamantes,ganho.diamantes);
    }
    return saldo;
  }catch{return {...VAZIO};}
}

/** Só totais já coletados no motor (nunca lista de drops).
 * Marco máximo não recua em rerender, reconexão, quadro atrasado ou slot restaurado.
 * Marcador e crédito são gravados juntos; falha na gravação não confirma o crédito.
 * Ao carregar slot antigo sem ID, baseline ignora ganhos históricos sem origem idempotente. */
export function creditarSaldoWilddraw(idUsuario:number|undefined,idPartida:unknown,vaga:unknown,ganhos:Partial<SaldoWilddraw>,storage?:Escrita,baseline=false):boolean{
  if(!contaValida(idUsuario)||!valido(idPartida)||typeof vaga!=="number"||!Number.isInteger(vaga)||vaga<0||vaga>7)return false;
  const moedas=numero(ganhos.moedas),diamantes=numero(ganhos.diamantes);
  try{
    const loja=storage??globalThis.localStorage;if(!loja)return false;
    const chave=prefixo(idUsuario)+idPartida+":"+vaga;
    const atual=lerRegistro(loja.getItem(chave));
    if(moedas<=atual.marcoMoedas&&diamantes<=atual.marcoDiamantes)return true;
    const novo:Registro={
      moedas:baseline?atual.moedas:inteiros(atual.moedas,Math.max(0,moedas-atual.marcoMoedas)),
      diamantes:baseline?atual.diamantes:inteiros(atual.diamantes,Math.max(0,diamantes-atual.marcoDiamantes)),
      marcoMoedas:Math.max(moedas,atual.marcoMoedas),marcoDiamantes:Math.max(diamantes,atual.marcoDiamantes),
    };
    loja.setItem(chave,JSON.stringify(novo));return true;
  }catch{return false;}
}

/** Quadro host/espelho: o jogador da vaga local pode creditar só sua própria coleta. */
export function creditarQuadroSaldoWilddraw(idUsuario:number|undefined,vaga:number,quadro:unknown,storage?:Escrita,baseline=false):boolean{
  if(!quadro||typeof quadro!=="object")return false;
  const e=quadro as {combateV3?:unknown;idPartidaSaldo?:unknown;basePartidaSaldo?:unknown;jogadores?:unknown};
  if(e.combateV3!==true||!Array.isArray(e.jogadores)||e.jogadores.length>8)return false;
  const j=e.jogadores[vaga];
  if(!j||typeof j!=="object"||j.id!==vaga||j.bot)return false;
  const base=Array.isArray(e.basePartidaSaldo)?e.basePartidaSaldo[vaga]:undefined;
  if(base&&typeof base==="object"&&!creditarSaldoWilddraw(idUsuario,e.idPartidaSaldo,vaga,base,storage,true))return false;
  return creditarSaldoWilddraw(idUsuario,e.idPartidaSaldo,vaga,j,storage,baseline);
}

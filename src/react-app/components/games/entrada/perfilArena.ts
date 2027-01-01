export interface PerfilArena {versao:1;textoGrande:boolean;altoContraste:boolean;reduzirMovimento:boolean;reduzirFlash:boolean;vibracao:boolean;opacidade:number;volume:number;mudo:boolean;escala:65|85|100}
export const PADRAO_PERFIL: Readonly<PerfilArena>={versao:1,textoGrande:false,altoContraste:false,reduzirMovimento:false,reduzirFlash:false,vibracao:true,opacidade:66,volume:100,mudo:false,escala:100};
export interface ArmazenamentoPerfil {getItem(chave:string):string|null;setItem(chave:string,valor:string):void}
export const chavePerfil=(conta?:number|string|null)=>`nordgames:arena:perfil:v1:${conta==null?'anonimo':`conta:${encodeURIComponent(String(conta))}`}`;
export function validarPerfil(valor:unknown):PerfilArena{
 const p=valor&&typeof valor==='object'?valor as Partial<PerfilArena>:{};
 if(p.versao!==1)return {...PADRAO_PERFIL};
 const b=(v:unknown,padrao:boolean)=>typeof v==='boolean'?v:padrao;
 const n=(v:unknown,min:number,max:number,padrao:number)=>typeof v==='number'&&Number.isFinite(v)?Math.round(Math.max(min,Math.min(max,v))):padrao;
 return {versao:1,textoGrande:b(p.textoGrande,false),altoContraste:b(p.altoContraste,false),reduzirMovimento:b(p.reduzirMovimento,false),reduzirFlash:b(p.reduzirFlash,false),vibracao:b(p.vibracao,true),opacidade:n(p.opacidade,20,100,66),volume:n(p.volume,0,100,100),mudo:b(p.mudo,false),escala:p.escala===65||p.escala===85?p.escala:100};
}
/** Preferencias antigas eram globais no aparelho; servem somente de padrao inicial, sem copiar de outra conta. */
export function lerPerfil(storage:ArmazenamentoPerfil|null,conta?:number|string|null){
 try{
  const gravado=storage?.getItem(chavePerfil(conta));if(gravado!=null)return validarPerfil(JSON.parse(gravado));
  const antigo=(k:string)=>storage?.getItem(`@NordGames:arena:${k}`)??null;
  let vibracao=true;try{vibracao=JSON.parse(storage?.getItem('nord-games-controles')??'null')?.vibrar!==false;}catch{/* config invalida */}
  return validarPerfil({...PADRAO_PERFIL,mudo:antigo('mudo')==='true',volume:antigo('volume')===null?100:Number(antigo('volume')),escala:Number(antigo('tamanho')??100),vibracao});
 }catch{return {...PADRAO_PERFIL};}
}
export function salvarPerfil(storage:ArmazenamentoPerfil|null,conta:number|string|null|undefined,valor:unknown){const p=validarPerfil(valor);try{storage?.setItem(chavePerfil(conta),JSON.stringify(p));}catch{/* apenas sessao */}return p;}
export function reduzirEfeitos(p:PerfilArena,preferenciaSO:boolean){return {movimento:p.reduzirMovimento||preferenciaSO,flash:p.reduzirFlash||preferenciaSO};}


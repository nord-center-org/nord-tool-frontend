/** Preferências exclusivas do Wilddraw. Não sintetiza nem reproduz nenhum som. */
export type PreferenciasSomWilddraw={
 efeitosAtivos:boolean;volumeEfeitos:number;musicaAtiva:boolean;volumeMusica:number;vibracao:number;
};
export const TRILHA_WILDDRAW_DISPONIVEL=true;
export const SOM_WILDDRAW_PADRAO:Readonly<PreferenciasSomWilddraw>=Object.freeze({
 efeitosAtivos:true,volumeEfeitos:50,musicaAtiva:true,volumeMusica:35,vibracao:100,
});
type Consulta=Pick<Storage,"getItem">;
type Gravacao=Consulta&Pick<Storage,"setItem">;
const memoria=new Map<string,PreferenciasSomWilddraw>(),pendentes=new Set<string>();
const EVENTO="nord:wilddraw:audio:alterado";
export const chaveSomWilddraw=(idUsuario?:number)=>"nord:wilddraw:audio:v1:"+(Number.isSafeInteger(idUsuario)&&idUsuario!>0?idUsuario:"dispositivo");
function percentual(v:unknown,padrao:number){return typeof v==="number"&&Number.isFinite(v)?Math.max(0,Math.min(100,Math.round(v))):padrao;}
export function normalizarPreferenciasSomWilddraw(v:unknown):PreferenciasSomWilddraw{
 if(v===undefined)return {...SOM_WILDDRAW_PADRAO};
 const x=v&&typeof v==="object"?v as Partial<PreferenciasSomWilddraw>:{};
 return {efeitosAtivos:x.efeitosAtivos===true,volumeEfeitos:percentual(x.volumeEfeitos,SOM_WILDDRAW_PADRAO.volumeEfeitos),
   musicaAtiva:TRILHA_WILDDRAW_DISPONIVEL&&x.musicaAtiva===true,volumeMusica:percentual(x.volumeMusica,SOM_WILDDRAW_PADRAO.volumeMusica),
   vibracao:percentual(x.vibracao,SOM_WILDDRAW_PADRAO.vibracao)};
}
export function lerPreferenciasSomWilddraw(idUsuario?:number,storage?:Consulta):PreferenciasSomWilddraw{
 const chave=chaveSomWilddraw(idUsuario);
 if(!storage&&pendentes.has(chave))return normalizarPreferenciasSomWilddraw(memoria.get(chave));
 try{
   const loja=storage??globalThis.localStorage;
   if(loja){const texto=loja.getItem(chave);if(texto!==null)return normalizarPreferenciasSomWilddraw(JSON.parse(texto));}
 }catch{return normalizarPreferenciasSomWilddraw(storage?null:memoria.get(chave)??null);}
 return normalizarPreferenciasSomWilddraw(storage?undefined:memoria.get(chave));
}
export function salvarPreferenciasSomWilddraw(parcial:Partial<PreferenciasSomWilddraw>,idUsuario?:number,storage?:Gravacao):PreferenciasSomWilddraw{
 const chave=chaveSomWilddraw(idUsuario),nova=normalizarPreferenciasSomWilddraw({...lerPreferenciasSomWilddraw(idUsuario,storage),...parcial});
 if(!storage)memoria.set(chave,nova);
 try{const loja=storage??globalThis.localStorage;if(loja){loja.setItem(chave,JSON.stringify(nova));if(!storage)pendentes.delete(chave);}else if(!storage)pendentes.add(chave);}catch{if(!storage)pendentes.add(chave);}
 if(!storage&&typeof window!=="undefined")window.dispatchEvent(new CustomEvent(EVENTO,{detail:chave}));
 return nova;
}
/** Recebe a preferência corrente e atualizações na mesma aba ou outra aba da conta/dispositivo. */
export function observarPreferenciasSomWilddraw(callback:(p:PreferenciasSomWilddraw)=>void,idUsuario?:number){
 const chave=chaveSomWilddraw(idUsuario);
 const atualizar=()=>callback(lerPreferenciasSomWilddraw(idUsuario));
 atualizar();
 if(typeof window==="undefined")return ()=>{};
 const local=(ev:Event)=>{if((ev as CustomEvent<string>).detail===chave)atualizar();};
 const outra=(ev:StorageEvent)=>{if(ev.key===chave||ev.key===null){memoria.delete(chave);pendentes.delete(chave);atualizar();}};
 window.addEventListener(EVENTO,local);window.addEventListener("storage",outra);
 return ()=>{window.removeEventListener(EVENTO,local);window.removeEventListener("storage",outra);};
}
export const volumeEfeitosWilddraw=(p:PreferenciasSomWilddraw)=>p.efeitosAtivos?percentual(p.volumeEfeitos,50)/100:0;
export const volumeMusicaWilddraw=(p:PreferenciasSomWilddraw)=>TRILHA_WILDDRAW_DISPONIVEL&&p.musicaAtiva?percentual(p.volumeMusica,35)/100:0;

/** A API háptica web não expõe amplitude física. Escala apenas a duração dos pulsos, preservando pausas. */
export function escalarVibracaoWilddraw(padrao:number|number[],intensidade:number):number|number[]|null{
 const proporcao=percentual(intensidade,100)/100;
 if(!proporcao)return null;
 const limpar=(v:number)=>Number.isFinite(v)?Math.max(0,Math.min(1000,Math.round(v))):0;
 if(typeof padrao==="number"){const d=Math.round(limpar(padrao)*proporcao);return d>0?d:null;}
 const v=padrao.slice(0,16).map((d,i)=>i%2===0?Math.round(limpar(d)*proporcao):limpar(d));
 return v.some((d,i)=>i%2===0&&d>0)?v:null;
}
export type CategoriaSomWilddraw="arma"|"impacto"|"abate"|"critico"|"habilidade"|"coleta"|"alerta"|"menu"|"vibracao";
const INTERVALOS:Record<CategoriaSomWilddraw,number>={arma:105,impacto:135,abate:175,critico:210,habilidade:220,coleta:145,alerta:380,menu:110,vibracao:200};
/** Um limite por família e orçamento global por segundo; vibração tem janela independente. */
export function criarLimitadorSomWilddraw(){
 const ultimos=new Map<CategoriaSomWilddraw,number>(),tocados:number[]=[],hapticos:number[]=[],interfaceSons:number[]=[];let anterior=-Infinity;
 function limpar(){ultimos.clear();tocados.length=0;hapticos.length=0;interfaceSons.length=0;anterior=-Infinity;}
 function permitir(categoria:CategoriaSomWilddraw,agoraMs=typeof performance!=="undefined"?performance.now():Date.now()):boolean{
   if(!Number.isFinite(agoraMs)||!Object.prototype.hasOwnProperty.call(INTERVALOS,categoria))return false;
   if(agoraMs<anterior)limpar();
   anterior=agoraMs;
   const anteriorCategoria=ultimos.get(categoria)??-Infinity;
   if(agoraMs-anteriorCategoria<INTERVALOS[categoria])return false;
   const interfaceAudio=categoria==="alerta"||categoria==="menu";
   const fila=categoria==="vibracao"?hapticos:interfaceAudio?interfaceSons:tocados,limite=categoria==="vibracao"?3:interfaceAudio?4:7;
   while(fila.length&&agoraMs-fila[0]>=1000)fila.shift();
   if(fila.length>=limite)return false;
   ultimos.set(categoria,agoraMs);fila.push(agoraMs);return true;
 }
 return {permitir,limpar};
}

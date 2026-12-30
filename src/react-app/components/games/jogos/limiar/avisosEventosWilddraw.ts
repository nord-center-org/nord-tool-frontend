export type EdicaoAvisoWilddraw={edicao:string;nome:string};
export type AvisosEventosWilddraw={v:1;habilitado:boolean;vistos:string[];pendentes:EdicaoAvisoWilddraw[]};
type Arm=Pick<Storage,"getItem"|"setItem">;
const chave=(id:number)=>"nord:wilddraw:avisos-eventos:v1:"+id;
const vazio=():AvisosEventosWilddraw=>({v:1,habilitado:false,vistos:[],pendentes:[]});
const padrao=():Arm|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const conta=(id?:number):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const valido=(e:unknown):e is EdicaoAvisoWilddraw=>!!e&&typeof e==="object"&&typeof (e as EdicaoAvisoWilddraw).edicao==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test((e as EdicaoAvisoWilddraw).edicao)&&typeof (e as EdicaoAvisoWilddraw).nome==="string"&&(e as EdicaoAvisoWilddraw).nome.length>0&&(e as EdicaoAvisoWilddraw).nome.length<=150;
const ids=(v:unknown)=>Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,100}$/.test(x)))].slice(-48):[];
export function lerAvisosEventosWilddraw(id?:number,s=padrao()):AvisosEventosWilddraw{
 if(!conta(id)||!s)return vazio();
 try{const v=JSON.parse(s.getItem(chave(id))??"null");if(v?.v!==1)return vazio();const habilitado=v.habilitado===true;return {v:1,habilitado,vistos:ids(v.vistos),pendentes:habilitado&&Array.isArray(v.pendentes)?v.pendentes.filter(valido).slice(-16):[]};}catch{return vazio();}
}
function salvar(id:number|undefined,a:AvisosEventosWilddraw,s?:Arm){try{if(!conta(id)||!s)return false;s.setItem(chave(id),JSON.stringify(a));return true;}catch{return false;}}
/** Só recebe edições confirmadas como disponíveis pela API oficial. A ativação não recria avisos antigos. */
export function configurarAvisosEventosWilddraw(id:number|undefined,habilitado:boolean,atuais:readonly EdicaoAvisoWilddraw[],s=padrao()){
 const a=lerAvisosEventosWilddraw(id,s);a.habilitado=habilitado;a.pendentes=[];if(habilitado)a.vistos=ids([...a.vistos,...atuais.filter(valido).map(e=>e.edicao)]);return salvar(id,a,s);
}
export function atualizarAvisosEventosWilddraw(id:number|undefined,atuais:readonly EdicaoAvisoWilddraw[],s=padrao()):AvisosEventosWilddraw{
 const a=lerAvisosEventosWilddraw(id,s);if(!a.habilitado)return a;const antes=JSON.stringify(a),vistos=new Set(a.vistos),ativas=new Set(atuais.filter(valido).map(e=>e.edicao));
 a.pendentes=a.pendentes.filter(e=>ativas.has(e.edicao));
 for(const e of atuais.filter(valido)){if(vistos.has(e.edicao))continue;vistos.add(e.edicao);a.pendentes.push(e);}
 a.vistos=ids([...vistos]);a.pendentes=a.pendentes.slice(-16);
 return antes===JSON.stringify(a)||salvar(id,a,s)?a:lerAvisosEventosWilddraw(id,s);
}
export function dispensarAvisosEventosWilddraw(id:number|undefined,s=padrao()){
 const a=lerAvisosEventosWilddraw(id,s);a.pendentes=[];return salvar(id,a,s);
}

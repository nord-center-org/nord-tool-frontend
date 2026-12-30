import {lerDiarioMissoesWilddraw,type DiarioMissoesWilddraw} from "./missoesWilddraw.ts";
export const CATEGORIAS_AVISO_DIARIO=["progresso","conquistas","contratos"] as const;
export type CategoriaAvisoDiario=typeof CATEGORIAS_AVISO_DIARIO[number];
export const ROTULO_AVISO_DIARIO:Record<CategoriaAvisoDiario,string>={progresso:"Novas descobertas e capítulos",conquistas:"Títulos conquistados",contratos:"Contratos concluídos"};
type Armazenamento=Pick<Storage,"getItem"|"setItem">;
type Contadores={capitulos:number;biomas:number;mobs:number;poderes:number;titulos:string[];contratos:string[]};
export type AvisosDiarioWilddraw={v:1;habilitados:Record<CategoriaAvisoDiario,boolean>;base:Contadores;pendentes:Record<CategoriaAvisoDiario,number>};
const padrao=():Armazenamento|undefined=>{try{return globalThis.localStorage;}catch{return undefined;}};
const idValido=(id?:number):id is number=>typeof id==="number"&&Number.isSafeInteger(id)&&id>0;
const chave=(id:number)=>"nord:wilddraw:avisos-diario:v1:"+id;
const n=(v:unknown)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=0?v:0;
const strings=(v:unknown)=>Array.isArray(v)?Array.from(new Set(v.filter((x):x is string=>typeof x==="string"&&x.length<=100))).slice(0,100):[];
const base=(d:DiarioMissoesWilddraw):Contadores=>({...d.evidencia,titulos:[...d.titulos],contratos:d.contratos.filter(c=>c.contrato?.concluido).map(c=>c.missao.frequencia+":"+c.missao.periodo)});
const vazio=(d:DiarioMissoesWilddraw):AvisosDiarioWilddraw=>({v:1,habilitados:{progresso:false,conquistas:false,contratos:false},base:base(d),pendentes:{progresso:0,conquistas:0,contratos:0}});
export function lerAvisosDiarioWilddraw(id?:number,d=lerDiarioMissoesWilddraw(id),s=padrao()):AvisosDiarioWilddraw{
  const a=vazio(d);if(!idValido(id)||!s)return a;
  try{
    const o=JSON.parse(s.getItem(chave(id))??"null") as Partial<AvisosDiarioWilddraw>|null;if(o?.v!==1)return a;
    for(const k of CATEGORIAS_AVISO_DIARIO){a.habilitados[k]=o.habilitados?.[k]===true;a.pendentes[k]=a.habilitados[k]?n(o.pendentes?.[k]):0;}
    if(o.base){a.base={capitulos:n(o.base.capitulos),biomas:n(o.base.biomas),mobs:n(o.base.mobs),poderes:n(o.base.poderes),titulos:strings(o.base.titulos),contratos:strings(o.base.contratos)};}
    return a;
  }catch{return a;}
}
function salvar(id:number|undefined,a:AvisosDiarioWilddraw,s:Armazenamento|undefined){try{if(!idValido(id)||!s)return false;s.setItem(chave(id),JSON.stringify(a));return true;}catch{return false;}}
/** Aviso interno, agregado e silencioso; sem push, email, convite, favoritos ou lembretes de retorno. */
export function atualizarAvisosDiarioWilddraw(id:number|undefined,d:DiarioMissoesWilddraw,s=padrao()):AvisosDiarioWilddraw{
  const a=lerAvisosDiarioWilddraw(id,d,s),novo=base(d);
  if(!idValido(id)||!s||!CATEGORIAS_AVISO_DIARIO.some(k=>a.habilitados[k]))return a;
  const aumentos={
    progresso:Math.max(0,novo.capitulos-a.base.capitulos)+Math.max(0,novo.biomas-a.base.biomas)+Math.max(0,novo.mobs-a.base.mobs)+Math.max(0,novo.poderes-a.base.poderes),
    conquistas:novo.titulos.filter(t=>!a.base.titulos.includes(t)).length,
    contratos:novo.contratos.filter(t=>!a.base.contratos.includes(t)).length,
  };
  const antes=JSON.stringify(a);
  for(const k of CATEGORIAS_AVISO_DIARIO)a.pendentes[k]=a.habilitados[k]?Math.min(9999,a.pendentes[k]+aumentos[k]):0;
  // Máximo monotônico para não notificar novamente ao restaurar um snapshot mais antigo.
  a.base={capitulos:Math.max(a.base.capitulos,novo.capitulos),biomas:Math.max(a.base.biomas,novo.biomas),mobs:Math.max(a.base.mobs,novo.mobs),poderes:Math.max(a.base.poderes,novo.poderes),titulos:strings([...a.base.titulos,...novo.titulos]),contratos:strings([...a.base.contratos,...novo.contratos].slice(-100))};
  return antes===JSON.stringify(a)||salvar(id,a,s)?a:lerAvisosDiarioWilddraw(id,d,s);
}
export function configurarAvisoDiarioWilddraw(id:number|undefined,k:CategoriaAvisoDiario,ligado:boolean,d:DiarioMissoesWilddraw,s=padrao()):boolean{
  if(!CATEGORIAS_AVISO_DIARIO.includes(k)||!idValido(id)||!s)return false;
  const a=atualizarAvisosDiarioWilddraw(id,d,s);a.habilitados[k]=ligado;a.pendentes[k]=0;
  // Habilitar não ressuscita fatos antigos.
  if(ligado)a.base=base(d);
  return salvar(id,a,s);
}
export function dispensarAvisosDiarioWilddraw(id:number|undefined,d:DiarioMissoesWilddraw,s=padrao()):boolean{
  const a=lerAvisosDiarioWilddraw(id,d,s);a.pendentes={progresso:0,conquistas:0,contratos:0};
  return salvar(id,a,s);
}
export const totalAvisosDiarioWilddraw=(a:AvisosDiarioWilddraw)=>CATEGORIAS_AVISO_DIARIO.reduce((v,k)=>v+a.pendentes[k],0);

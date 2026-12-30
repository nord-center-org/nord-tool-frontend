import atlas from "./kitInicialWilddraw.webp";

/** Atlas original do kit inicial: 7 objetos pintados em 3D, sem reaproveitar sprites de loot. */
const CELULAS={"arco-freixo":[0,0],"botas-vereda":[1,0],"calcas-viagem":[2,0],"capuz-linho":[3,0],"gibao-couro":[0,1],"luvas-costura":[1,1],"manto-viajante":[2,1]} as const;
export type ItemKitInicialWilddraw=keyof typeof CELULAS;
export function temArteKitInicialWilddraw(id:string):id is ItemKitInicialWilddraw{return Object.prototype.hasOwnProperty.call(CELULAS,id);}
/** O viewport do SVG recorta somente a célula solicitada; as regras de tamanho existentes seguem válidas. */
export default function ArteKitInicialWilddraw({id}:{id:ItemKitInicialWilddraw}){
 const [coluna,linha]=CELULAS[id];
 return <svg viewBox="0 0 72 72" overflow="hidden" className="wd-inv-arte wd-inv-arte-kit" data-kit-item={id} aria-hidden="true" focusable="false">
   <image href={atlas} x={-72*coluna} y={-72*linha} width={288} height={144} preserveAspectRatio="none"/>
 </svg>;
}
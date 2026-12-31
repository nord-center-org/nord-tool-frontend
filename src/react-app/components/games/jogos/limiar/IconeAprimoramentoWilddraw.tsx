import {useId} from "react";
import {CORES_ENCANTOS_WILDDRAW,CORES_GEMAS_WILDDRAW} from "./ornamentosAprimoramentosWilddraw";
/** O próprio talhe das pedras e as gravações de runa do equipamento. Sem imagens repetidas. */
export default function IconeAprimoramentoWilddraw({id,size=64}:{id:string;size?:number}){
 const grad=useId().replace(/:/g,""),gem=Object.entries(CORES_GEMAS_WILDDRAW).find(([k])=>k===id)?.[1],encanto=Object.entries(CORES_ENCANTOS_WILDDRAW).find(([k])=>k===id)?.[1];
 if(!gem&&!encanto)return null;
 const simbolos:Record<string,string>={predador:"M16 26 23 46 32 13 41 46 48 26",bastiao:"M16 16H48L45 36 32 49 19 36Z M32 23V39",vitalidade:"M32 49V14 M16 22 32 14 48 22 M18 37 32 26 46 37",passo:"M15 15 30 32 15 49 M33 15 48 32 33 49"};
 const talhes:Record<string,{contorno:string;faces:string;centro:string}>={
  rubi:{contorno:"M32 7 54 24 49 44 32 57 15 44 10 24Z",faces:"M32 7 23 24 32 35 41 24Z M10 24 23 24 32 35 15 44Z M54 24 41 24 32 35 49 44Z M32 35 32 57 15 44Z",centro:"M32 35 49 44 32 57Z"},
  safira:{contorno:"M17 11 47 11 56 25 48 48 32 56 16 48 8 25Z",faces:"M17 11 24 21 40 21 47 11Z M8 25 24 21 20 39 16 48Z M56 25 40 21 44 39 48 48Z M20 39 44 39 32 56Z",centro:"M24 21H40L44 39H20Z"},
  esmeralda:{contorno:"M21 7H43L54 17V47L43 57H21L10 47V17Z",faces:"M21 7 25 16H39L43 7Z M10 17 19 23V41L10 47Z M54 17 45 23V41L54 47Z M21 57 25 48H39L43 57Z",centro:"M25 16H39L45 23V41L39 48H25L19 41V23Z"},
  ambar:{contorno:"M32 6C44 6 54 20 54 33S44 57 32 57 10 46 10 33 20 6 32 6Z",faces:"M14 28C18 15 27 9 35 10 26 14 19 28 18 39Z M48 22Q52 40 38 49 45 36 48 22Z",centro:"M27 23 31 30 37 29 33 37 35 42 28 38 24 41 26 32 21 29Z"},
  ametista:{contorno:"M32 5 46 14 52 44 32 58 12 44 18 14Z",faces:"M32 5 32 18 18 14Z M46 14 32 18 37 42 52 44Z M12 44 27 42 32 58Z",centro:"M18 14 32 18 37 42 32 58 27 42Z"},
  onix:{contorno:"M22 9 42 9 55 23 51 46 32 56 13 46 9 23Z",faces:"M22 9 20 24 32 18 42 9Z M9 23 20 24 22 41 13 46Z M55 23 44 24 42 41 51 46Z M22 41 32 56 42 41Z",centro:"M32 18 44 24 42 41 22 41 20 24Z"},
 };
 const t=talhes[id];
 return <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={id} focusable="false">
  <defs><linearGradient id={grad} x1=".14" y1=".05" x2=".85" y2=".94"><stop stopColor={gem?.[1]??"#bbaa83"}/><stop offset=".38" stopColor={gem?.[0]??"#57564c"}/><stop offset="1" stopColor={gem?.[2]??"#2c2c30"}/></linearGradient></defs>
  {gem&&t?<g strokeLinejoin="round"><path d={t.contorno} fill={"url(#"+grad+")"} stroke="#aa9676" strokeWidth="3"/><path d={t.faces} fill={gem[1]} fillOpacity=".5" stroke={gem[2]} strokeWidth="1.15"/><path d={t.centro} fill={gem[0]} stroke={gem[1]} strokeOpacity=".45"/><path d="M15 23 20 15" fill="none" stroke="#fff2d1" strokeOpacity=".75" strokeWidth="2" strokeLinecap="round"/></g>:
   <g><path d="M32 3 53 13 60 32 53 51 32 61 11 51 4 32 11 13Z" fill={"url(#"+grad+")"} stroke="#b69d71" strokeWidth="2"/><path d="M32 8 50 17 55 32 50 47 32 56 14 47 9 32 14 17Z" fill="#292d2b" stroke="#625a4a"/><path d={simbolos[id]} stroke="#101c17" strokeWidth="6" fill="none" strokeLinejoin="round" strokeLinecap="round"/><path d={simbolos[id]} stroke={encanto} strokeWidth="3.4" fill="none" strokeLinejoin="round" strokeLinecap="round"/>{[0,1,2,3].map(i=><circle key={i} cx={32+Math.cos(i*Math.PI/2)*26} cy={32+Math.sin(i*Math.PI/2)*26} r="1.4" fill="#e1c79a"/>)}</g>}
 </svg>;
}

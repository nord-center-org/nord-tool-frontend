import type {CSSProperties} from "react";
import type {BiomaLimiar} from "./catalogoBiomasWilddraw";
import {particulasHubWilddraw} from "./atmosferaHubWilddraw";
export default function AtmosferaHubWilddraw({bioma,semente,ativo}:{bioma:BiomaLimiar;semente:number;ativo:boolean}){
 const {motivo,particulas}=particulasHubWilddraw(bioma,semente);
 return <div className="wd-hub-atmosfera" data-motivo={motivo.nome} data-ativa={ativo} aria-hidden="true">
  {particulas.map((p,i)=><span key={i} style={{left:p.x+"%",top:p.y+"%",width:p.tamanho,height:p.tamanho,"--wd-hub-dx":motivo.dx+"px","--wd-hub-dy":motivo.dy+"px","--wd-hub-giro":p.rotacao+"deg","--wd-hub-tempo":motivo.segundos+"s","--wd-hub-atraso":p.atraso+"s"} as CSSProperties}><svg viewBox="0 0 20 20"><path d={motivo.traco} fill="none" stroke={motivo.cor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>)}
 </div>;
}

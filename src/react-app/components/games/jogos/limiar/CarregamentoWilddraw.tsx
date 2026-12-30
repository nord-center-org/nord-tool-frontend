import { useId } from "react";
import type { ReactNode } from "react";
import "./CarregamentoWilddraw.css";
import AberturaCinematicaWilddraw from "./AberturaCinematicaWilddraw";

export function PortalWilddraw({ fase = false }: { fase?: boolean }) {
  const id=useId().replace(/:/g,"");
  const ref=(nome:string)=>"url(#"+id+nome+")";
  return <svg className={"wd-carregamento-portal"+(fase?" wd-carregamento-portal-fase":"")} viewBox="0 0 840 520" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={id+"ceu"} x2="0" y2="1"><stop stopColor="#151c25"/><stop offset=".55" stopColor="#2b3d40"/><stop offset="1" stopColor="#152324"/></linearGradient>
      <radialGradient id={id+"halo"}><stop stopColor="#d6ebc2" stopOpacity=".6"/><stop offset=".42" stopColor="#8781a9" stopOpacity=".35"/><stop offset="1" stopColor="#172528" stopOpacity="0"/></radialGradient>
      <linearGradient id={id+"rocha"} x1="0" y1=".3" x2="1" y2=".9"><stop stopColor="#655d53"/><stop offset=".5" stopColor="#3c494a"/><stop offset="1" stopColor="#22282d"/></linearGradient>
      <radialGradient id={id+"portal"}><stop stopColor="#fbf1c7"/><stop offset=".36" stopColor="#d0aedb"/><stop offset=".72" stopColor="#7478ab"/><stop offset="1" stopColor="#314451"/></radialGradient>
      <linearGradient id={id+"piso"} x1=".5" y1="0" x2=".5" y2="1"><stop stopColor="#9e9d71"/><stop offset="1" stopColor="#37463b"/></linearGradient>
    </defs>
    <rect width="840" height="520" fill={ref("ceu")}/>
    <ellipse cx="420" cy="230" rx="350" ry="265" fill={ref("halo")}/>
    <path d="M0 286 75 185 132 237 211 128 267 231 317 205 374 277 451 159 525 233 596 121 680 219 733 189 840 280V520H0Z" fill="#17292e"/>
    <path d="M0 324 121 257 210 310 317 255 408 321 525 272 615 320 716 242 840 288V520H0Z" fill="#213837"/>
    <path d="M0 360Q134 319 278 348Q420 365 558 348Q690 318 840 356V520H0Z" fill="#22352f"/>
    <path d="M386 323H454L603 520H237Z" fill={ref("piso")}/>
    {Array.from({length:8},(_,i)=><path key={i} d={`M${386-i*i*2} ${327+i*i*3}h${68+i*i*4}`} stroke="#d6c89a" strokeWidth="1" opacity={.6-i*.055}/>)}
    <g className="wd-portal-luzes">
      <ellipse cx="420" cy="233" rx="81" ry="128" fill={ref("portal")} opacity=".86"/>
      <ellipse cx="420" cy="233" rx="70" ry="117" fill="none" stroke="#fff1c4" strokeWidth="2" strokeDasharray="2 8"/>
      <g className="wd-portal-runas" stroke="#e9d7a4" fill="none">
        {Array.from({length:18},(_,i)=>{
          const a=i*Math.PI/9;
          return <path key={i} transform={`translate(${420+Math.cos(a)*65} ${233+Math.sin(a)*100}) rotate(${i*20+90})`} strokeWidth="2" d={i%3===0?"M-5 5 0-5 5 5M-3 1H3":i%3===1?"M0-6V6M-4-2 0 2 4-2":"M-5 0 0-5 5 0 0 5Z"}/>;
        })}
      </g>
      <path className="wd-portal-energia" fill="none" stroke="#faf4d9" strokeWidth="2" strokeLinecap="round" d="M392 186Q449 232 408 290M440 142Q388 221 448 305M371 247Q437 261 465 210"/>
    </g>
    <g fill={ref("rocha")} stroke="#9a9a82" strokeWidth="1">
      <path d="M322 352V226C322 142 363 87 420 87S518 142 518 226V352H484V226C484 161 459 125 420 125S356 161 356 226V352Z"/>
      {Array.from({length:11},(_,i)=>{
        const a=Math.PI+i*Math.PI/10,b=a+.12;
        return <path key={i} d={`M${420+98*Math.cos(a)} ${226+139*Math.sin(a)} ${420+64*Math.cos(b)} ${226+101*Math.sin(b)}`} stroke="#232b30" strokeWidth="3"/>;
      })}
      {[0,1,2,3,4,5].map(i=><path key={i} d={`M322 ${234+i*18}H356M484 ${243+i*18}H518`} stroke="#232b30" strokeWidth="3"/>)}
      <path d="M306 344H372V357H306ZM468 344H534V357H468ZM310 359H367V365H310ZM473 359H530V365H473Z" fill="#534c42"/>
    </g>
    <g fill="#0c2020" opacity=".86">
      {[38,92,148,693,748,807].map((x,i)=><path key={x} d={`M${x} 365v-118l-12 35 7-2-27 40 20-6-32 36h30v15z`} transform={i%2?`translate(${x*.1} 8) scale(.9 1)`:undefined}/>)}
    </g>
    <g className="wd-portal-particulas" fill="#f6df9c">
      {Array.from({length:24},(_,i)=><circle key={i} cx={265+(i*71)%314} cy={103+(i*31)%248} r={1.1+i%3*.55} opacity={.24+(i%5)*.13}/>)}
    </g>
  </svg>;
}

export function IndicadorWilddraw(){return <span className="wd-carregamento-indicador" aria-hidden="true"><i/><i/><i/></span>;}

export function CorredorSilhuetaWilddraw(){
  return <svg className="wd-corrida-reserva" viewBox="0 0 140 160" aria-hidden="true">
    <ellipse cx="70" cy="148" rx="32" ry="6" fill="#101916" opacity=".7"/>
    <g className="wd-corrida-corpo" stroke="#bfa77b" strokeLinejoin="round">
      <path d="M63 37Q44 57 47 87L93 94 96 50 82 37Z" fill="#475c42" strokeWidth="2"/>
      <path className="wd-corrida-capa" d="M53 46Q36 59 22 82L47 97 64 77Z" fill="#2c4141" strokeWidth="2"/>
      <ellipse cx="74" cy="26" rx="16" ry="18" fill="#c69b71" strokeWidth="2"/>
      <path d="M56 25Q61 0 85 12L91 29 81 21 70 20 60 33Z" fill="#3b3029" strokeWidth="2"/>
      <g className="wd-corrida-perna-a" stroke="#7d6b51" strokeLinecap="round" strokeWidth="13"><path d="M59 90 47 117 72 136" fill="none"/><path d="M71 136l13 4" stroke="#42372e" strokeWidth="11"/></g>
      <g className="wd-corrida-perna-b" stroke="#7d6b51" strokeLinecap="round" strokeWidth="13"><path d="M80 90 94 117 69 142" fill="none"/><path d="M69 142h13" stroke="#42372e" strokeWidth="11"/></g>
      <path className="wd-corrida-braco" d="M88 52 99 77 121 60" fill="none" stroke="#bd9067" strokeWidth="10" strokeLinecap="round"/>
      <path d="M99 22Q136 55 107 92M99 22 107 92" fill="none" stroke="#dcad66" strokeWidth="3"/>
      <path d="M48 82 91 90" stroke="#c7a065" strokeWidth="7"/>
      <rect x="69" y="83" width="10" height="8" rx="1" fill="#f1cf87" stroke="#66543e"/>
    </g>
  </svg>;
}

type Props={tipo:"abertura"|"fase";texto?:string;voltar?:()=>void;children?:ReactNode;pronto?:boolean;aoMontar?:()=>void;aoFinalizar?:()=>void};
/** Leve e imediato: não depende do bundle lazy nem força tempo artificial. */
export default function CarregamentoWilddraw({tipo,texto,voltar,children,pronto,aoMontar,aoFinalizar}:Props){
  if(tipo==="abertura")return <AberturaCinematicaWilddraw texto={texto} voltar={voltar} pronto={pronto} aoMontar={aoMontar} aoFinalizar={aoFinalizar}/>;
  const fase=tipo==="fase";
  return <section className={"wd-carregamento wd-carregamento-"+tipo} aria-label={fase?"Carregamento da fase":"Abertura do Wilddraw"}>
    <PortalWilddraw fase={fase}/>
    <div className="wd-carregamento-vinheta"/>
    <div className="wd-carregamento-conteudo">
      {fase?<CorredorSilhuetaWilddraw/>:<span className="wd-carregamento-selo" aria-hidden="true">✦</span>}
      <span className="wd-carregamento-eyebrow">{fase?"WILDDRAW · EXPEDIÇÃO":"CRÔNICAS DOS PORTAIS"}</span>
      <h1>{fase?"Caminho da arena":"Wilddraw"}</h1>
      <p role="status">{texto??(fase?"Preparando a fase…":"Despertando o mundo…")}</p>
      <IndicadorWilddraw/>
      {voltar&&<button className="wd-carregamento-voltar" onClick={voltar} type="button">Voltar</button>}
      {children}
    </div>
  </section>;
}
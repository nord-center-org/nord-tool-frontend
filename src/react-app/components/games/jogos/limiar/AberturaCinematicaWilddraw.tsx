import {arteOfflineWilddraw} from "./recursosOfflineWilddraw";
import {criarRelogioAberturaWilddraw,TEMPO_MONTAGEM_WILDDRAW,TEMPO_TRAVESSIA_WILDDRAW} from "./relogioAberturaWilddraw";
import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./AberturaCinematicaWilddraw.css";

const CX=540,CY=350,RO=183,RI=125,PROF=18;
type P=[number,number];
const ponto=(r:number,a:number):P=>[CX+Math.cos(a)*r,CY+Math.sin(a)*r];
const pol=(p:P[])=>p.map(([x,y])=>`${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const extrudar=([x,y]:P):P=>[x+PROF,y-12];
const runas=["M-7 7 0-8 7 7M-4 2H4","M-5-7 4 0-5 7V-7","M0-8V8M-5-2 0 2 5-2","M-6 0 0-7 6 0 0 7Z"];
const letras=["W","I","L","D","D","R","A","W"];
const centros=[237,330,393,474,569,658,749,844];
const relogio=criarRelogioAberturaWilddraw();
const TRILHAS_MONTAGEM=new Set(["wd-va-abrir-do-escuro","wd-va-montar","wd-va-forjar","wd-va-encaixar","wd-va-portal-vivo"]);
const TRILHAS_TRAVESSIA=new Set(["wd-va-atravessar","wd-va-expandir-luz","wd-va-sair-rodape","wd-va-aproximar"]);
function trilhas(el:HTMLElement,nomes:ReadonlySet<string>,tempo:number):Animation[]{
 if(typeof el.getAnimations!=="function")return [];
 const lista=el.getAnimations({subtree:true}).filter(a=>nomes.has((a as CSSAnimation).animationName));
 for(const a of lista){a.pause();a.currentTime=tempo;}
 return lista;
}
function posicionar(lista:readonly Animation[],tempo:number){for(const a of lista)if(a.currentTime!==tempo)a.currentTime=tempo;}
type Props={pronto?:boolean;aoMontar?:()=>void;aoFinalizar?:()=>void;voltar?:()=>void;texto?:string};

/** Intro vetorial em camadas: pedras com faces extrudadas, metal chanfrado,
 * brasões e letras forjadas em perspectiva. Nenhum contexto WebGL extra. */
export default function AberturaCinematicaWilddraw({pronto=false,aoMontar,aoFinalizar,voltar,texto}:Props){
  const prefix=useId().replace(/:/g,""),ref=(id:string)=>`url(#${prefix}${id})`;
  const [revelando,setRevelando]=useState(false);
  const palco=useRef<HTMLElement>(null),prontoRef=useRef(pronto),montouRef=useRef(aoMontar),callback=useRef(aoFinalizar);
  const tokenRef=useRef<symbol|undefined>(undefined),trilhasTravessia=useRef<Animation[]>([]);
  useLayoutEffect(()=>{prontoRef.current=pronto;callback.current=aoFinalizar;montouRef.current=aoMontar;},[pronto,aoFinalizar,aoMontar]);
  useLayoutEffect(()=>{
    if(!revelando||!palco.current)return;
    trilhasTravessia.current=trilhas(palco.current,TRILHAS_TRAVESSIA,relogio.ler().travessia);
  },[revelando]);
  useLayoutEffect(()=>{
    const el=palco.current;if(!el)return;
    const inicio=performance.now(),token=relogio.montar(inicio);tokenRef.current=token;
    const inicial=relogio.ler().montagem;
    // WAAPI: animações construídas uma vez; currentTime fixa o mesmo quadro
    // antes e depois do trabalho pesado. Fallback não reescreve delays durante o ciclo.
    const trilhasMontagem=trilhas(el,TRILHAS_MONTAGEM,inicial);
    if(!trilhasMontagem.length)el.style.setProperty("--wd-avanco",inicial+"ms");
    const imagem=el.querySelector<HTMLImageElement>(".wd-va-paisagem-imagem");
    let fontePronta=!document.fonts||document.fonts.check("800 84px WilddrawLoading"),cancelado=false;
    if(!fontePronta)document.fonts.load("800 84px WilddrawLoading").then(()=>{fontePronta=true;},()=>{fontePronta=true;});
    let frame=0,anterior:number|null=null,revelar=false,avisouMontagem=false,ultimo=NaN;
    const desenhar=(agora:number)=>{
      if(cancelado)return;
      const bruto=anterior===null?0:Math.max(0,agora-anterior);anterior=agora;
      const visivel=document.visibilityState==="visible"&&el.isConnected&&el.getClientRects().length>0;
      // A sombra preta sai após imagem/fonte prontas, ou fallback em até 900ms.
      const recursos=(imagem?.complete??true)&&fontePronta||agora-inicio>=900||inicial>0;
      if(revelar){
        if(el.dataset.revelando==="true"){
          relogio.avancar(token,bruto,visivel,"travessia");
          const t=relogio.ler().travessia;posicionar(trilhasTravessia.current,t);
          if(t>=TEMPO_TRAVESSIA_WILDDRAW&&relogio.finalizar(token)){frame=requestAnimationFrame(()=>{if(!cancelado)callback.current?.();});return;}
        }
      }else{
        relogio.avancar(token,bruto,visivel&&recursos,"montagem");
        const t=relogio.ler().montagem;
        if(t!==ultimo){posicionar(trilhasMontagem,t);ultimo=t;}
        if(t>=TEMPO_MONTAGEM_WILDDRAW&&relogio.possui(token)){
          if(!avisouMontagem){avisouMontagem=true;el.dataset.construida="true";montouRef.current?.();}
          if(prontoRef.current&&!revelar){revelar=true;setRevelando(true);}
        }
      }
      frame=requestAnimationFrame(desenhar);
    };
    frame=requestAnimationFrame(desenhar);
    return()=>{cancelado=true;cancelAnimationFrame(frame);relogio.desmontar(token,performance.now());if(tokenRef.current===token)tokenRef.current=undefined;};
  },[]);
  const anim=(i:number,x:number,y:number):CSSProperties=>({"--wd-atraso":i*52+"ms","--wd-x":x+"px","--wd-y":y+"px","--wd-giro":((i%5)-2)*8+"deg"} as CSSProperties);
  return <section className="wd-carregamento wd-carregamento-abertura wd-va-opening" data-revelando={revelando} ref={palco} aria-label="Abertura do Wilddraw">
    <div className="wd-va-atmosfera" aria-hidden="true"/>
    <div className="wd-va-cortina" aria-hidden="true"/>
    <div className="wd-va-travessia-luz" aria-hidden="true"/>
    <div className="wd-va-cena" aria-hidden="true">
      <img className="wd-va-paisagem-imagem" src={arteOfflineWilddraw.urlImagem("abertura-paisagem.svg")??"/games-player/wilddraw/abertura-paisagem.svg"} alt="" draggable={false}/>
      <svg className="wd-va-frente" viewBox="0 0 1080 740" aria-hidden="true">
      <defs>
        <linearGradient id={prefix+"rocha"} x1=".05" y1=".02" x2=".84" y2=".95"><stop stopColor="#b0a78a"/><stop offset=".27" stopColor="#888b80"/><stop offset=".61" stopColor="#596c67"/><stop offset="1" stopColor="#344b48"/></linearGradient>
        <linearGradient id={prefix+"borda"} x2=".72" y2="1"><stop stopColor="#d6d1ad"/><stop offset=".48" stopColor="#989b7a"/><stop offset="1" stopColor="#3d5750"/></linearGradient>
        <linearGradient id={prefix+"bronze"} x2=".38" y2="1"><stop stopColor="#fff5bf"/><stop offset=".23" stopColor="#e9ba65"/><stop offset=".44" stopColor="#9c6734"/><stop offset=".58" stopColor="#ecb56c"/><stop offset="1" stopColor="#724726"/></linearGradient>
        <linearGradient id={prefix+"luz"} x2="0" y2="1"><stop stopColor="#f3eac9"/><stop offset=".42" stopColor="#a4edd1"/><stop offset="1" stopColor="#527a9c"/></linearGradient>
        <radialGradient id={prefix+"portal"}><stop stopColor="#f5fff1"/><stop offset=".23" stopColor="#c1e8d2"/><stop offset=".52" stopColor="#8aa8d4"/><stop offset=".82" stopColor="#786b9f"/><stop offset="1" stopColor="#263e62"/></radialGradient>
        <radialGradient id={prefix+"sombra"}><stop stopColor="#0a1519" stopOpacity=".8"/><stop offset="1" stopColor="#0a1519" stopOpacity="0"/></radialGradient>
        <radialGradient id={prefix+"halo"}><stop stopColor="#aedbd1" stopOpacity=".65"/><stop offset=".6" stopColor="#548caa" stopOpacity=".16"/><stop offset="1" stopColor="#0d1922" stopOpacity="0"/></radialGradient>
        <linearGradient id={prefix+"placa"} x2=".2" y2="1"><stop stopColor="#324f47"/><stop offset=".45" stopColor="#28433c"/><stop offset="1" stopColor="#142b2a"/></linearGradient>
      </defs>
      <ellipse cx="540" cy="565" rx="308" ry="76" fill={ref("sombra")}/>
      <g className="wd-va-portal-vivo">
        <path d="M415 531V350a125 125 0 0 1 250 0v181Z" fill={ref("portal")} stroke="#b9dfc7" strokeWidth="2"/>
        <path d="M428 516V350a112 112 0 0 1 224 0v166Z" fill="none" stroke="#edf7d1" strokeWidth="2" strokeDasharray="5 12" opacity=".8"/>
        <path d="M451 488Q631 437 460 321 608 237 614 415M627 493Q461 421 607 321 469 264 448 400" className="wd-va-energia" stroke="#f5fff0" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
        <ellipse cx="540" cy="397" rx="76" ry="135" fill={ref("halo")}/>
      </g>
      {[[352,510,196,44],[348,464,196,44],[351,418,196,44],[350,372,196,44],[665,510,196,44],[665,464,196,44],[665,418,196,44],[665,372,196,44]].map(([x,y,,h],i)=>{
        const w=i%4===0?64:60,frente:P[]=[[x,y],[x+w,y-5],[x+w,y-h],[x,y-h+5]];
        return <g className="wd-va-pedra" style={anim(i, i<4?-260:260,90+(3-i%4)*25)} key={"p"+i}>
          <polygon points={pol([frente[1],extrudar(frente[1]),extrudar(frente[2]),frente[2]])} fill="#263b3d"/>
          <polygon points={pol([frente[3],frente[2],extrudar(frente[2]),extrudar(frente[3])])} fill={ref("borda")}/>
          <polygon points={pol(frente)} fill={ref("rocha")} stroke="#789181" strokeWidth="1.2"/>
          <path d={`M${x+8} ${y-h+10}h12l-6 11 10 9M${x+w-9} ${y-13}l-10-3-7 7`} fill="none" stroke="#334b48" opacity=".65" strokeWidth="2"/>
          <path d={runas[i%runas.length]} transform={`translate(${x+w/2} ${y-h/2})`} stroke="#d8dfb6" opacity=".8" fill="none" strokeWidth="1.5"/>
        </g>;
      })}
      {Array.from({length:13},(_,i)=>{
        const a=Math.PI+i*Math.PI/13+.012,b=Math.PI+(i+1)*Math.PI/13-.012;
        const q=[ponto(RO,a),ponto(RO,b),ponto(RI,b),ponto(RI,a)];
        const bevel=[ponto(RO-6,a+.016),ponto(RO-6,b-.016),ponto(RI+5,b-.017),ponto(RI+5,a+.017)];
        const mid=(a+b)*.5,[rx,ry]=ponto((RO+RI)*.5,mid);
        return <g key={i} className="wd-va-pedra" style={anim(i+8,Math.cos(mid)*245,Math.sin(mid)*190-80)}>
          <polygon points={pol([q[0],extrudar(q[0]),extrudar(q[1]),q[1]])} fill={ref("borda")} stroke="#52645a" strokeWidth="1"/>
          <polygon points={pol([q[1],extrudar(q[1]),extrudar(q[2]),q[2]])} fill="#354b47"/>
          <polygon points={pol(q)} fill={ref("borda")} stroke="#1e3837" strokeWidth="2"/>
          <polygon points={pol(bevel)} fill={ref("rocha")} stroke="#718779" strokeWidth="1"/>
          <path d={runas[i%runas.length]} transform={`translate(${rx} ${ry}) rotate(${(mid+Math.PI/2)*180/Math.PI})`} stroke="#b4dfbd" strokeWidth="1.9" fill="none" opacity=".9" className="wd-va-runa"/>
        </g>;
      })}
      <g className="wd-va-pedra" style={anim(19,0,-225)}>
        <path d="M509 183 540 155 571 183 563 226 540 241 517 226Z" fill={ref("bronze")} stroke="#4f432f" strokeWidth="3"/>
        <path d="M527 189 540 176 553 189 550 209 540 220 530 209Z" fill={ref("luz")} stroke="#f4e0a5" strokeWidth="2"/>
        <path d="M536 182 540 176 542 203 530 209Z" fill="#f7fff5" opacity=".7"/>
      </g>
      {[0,1,2].map(i=>{const x=299-i*17,y=514+i*16,w=482+i*34;return <g className="wd-va-pedra" key={"piso"+i} style={anim(2-i,0,120+i*35)}><path d={`M${x} ${y}h${w}l18 12H${x+18}Z`} fill={ref("borda")} stroke="#a19d78"/><path d={`M${x+18} ${y+12}h${w}v13H${x+18}Z`} fill={ref("rocha")} stroke="#344744"/><path d={`M${x+w} ${y}l18 12v13l-18-11Z`} fill="#2e4644"/></g>;})}
      <g className="wd-va-placa">
        <path d="M177 453 221 428H859L903 453 885 524 846 550H234L195 524Z" fill="#18302b" stroke="#0f2224" strokeWidth="10"/>
        <path d="M180 440 226 416H854L900 440 879 513 842 536H238L201 513Z" fill={ref("placa")} stroke="#d2a56a" strokeWidth="3"/>
        <path d="M195 447 231 429H849L885 447 868 504 836 522H245L212 504Z" fill="none" stroke="#769185" strokeWidth="1.5"/>
        {[217,863].map(x=><g key={x}><path d={`M${x} 454l13 13-13 13-13-13Z`} fill={ref("bronze")}/><path d={`M${x} 459l8 8-8 8-8-8Z`} fill="#a7e9dc"/></g>)}
      </g>
      <g className="wd-va-titulo" fill={ref("bronze")} textAnchor="middle">
        {letras.map((l,i)=><g key={i} style={anim(i+7,((i%2)*2-1)*(100+i*10),-130)} className="wd-va-letra">
          <text x={centros[i]+3} y="503" stroke="#171f20" strokeWidth="10" fill="#342719">{l}</text>
          <text x={centros[i]} y="496" stroke="#58391f" strokeWidth="6" paintOrder="stroke">{l}</text>
          <text x={centros[i]} y="495" stroke="#ffe8ac" strokeWidth="1" fill={ref("bronze")} paintOrder="stroke">{l}</text>
        </g>)}
      </g>
      <g className="wd-va-particulas" aria-hidden="true">
        {Array.from({length:30},(_,i)=>{const x=340+(i*71)%407,y=185+(i*47)%245;return <circle key={i} cx={x} cy={y} r={i%4===0?2.8:1.4} fill={i%3?"#e6db9f":"#8ef6d2"} opacity=".8" />;})}
      </g>
      <path className="wd-va-rastro" d="M340 585Q540 610 742 585" fill="none" stroke={ref("luz")} strokeWidth="1.5" opacity=".55" strokeDasharray="5 14"/>
      </svg>
    </div>
    <div className="wd-va-rodape">
      <span className="wd-va-subtitulo">CRÔNICAS DOS PORTAIS</span>
      <p role="status">{pronto?"O portal está aberto.":texto??"Forjando o caminho entre os mundos…"}</p>
      <div className="wd-va-indicador" aria-hidden="true"><i/><i/><i/></div>
      {voltar&&<button type="button" onClick={()=>{if(tokenRef.current)relogio.cancelar(tokenRef.current);voltar();}} className="wd-carregamento-voltar">Voltar</button>}
    </div>
    <h1 className="wd-va-sr">Wilddraw</h1>
  </section>;
}

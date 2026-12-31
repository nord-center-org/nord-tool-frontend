import {useEffect,useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import {avatarPadrao} from "../../../../utils/avatar";
import {quadroLimiar} from "../../../../utils/games/limiar";
import {CARTA_LIMIAR,COR_RARIDADE,RARIDADE_LIMIAR} from "../../../../utils/games/cartasLimiar";
import {criarMotorLimiar} from "./motorLimiar";
import {criarPreviaPoderWilddraw,DURACAO_PREVIA_WILDDRAW,fichaPreviaPoderWilddraw,ROTULO_INDICADOR_PREVIA} from "./roteiroPreviaPoderWilddraw";
import "./PreviaPoderWilddraw.css";

type Ensaio=ReturnType<typeof criarPreviaPoderWilddraw>;
type Eventos=Ensaio["estado"]["eventos"];
type Metricas=ReturnType<Ensaio["metricas"]>;
const inicial:Metricas={vida:0,teto:0,hpBase:0,tetoBase:0,dano:0,abates:0,guia:false,tempo:0,pulsos:0,distancia:0,indicador:0,tiros:0,efeitos:0};
/** A mesma arena, o mesmo motor visual e o mesmo catálogo; sem sala, áudio, progresso, slot ou integração. */
export default function PreviaPoderWilddraw({cartaId}:{cartaId:string}){
 const carta=CARTA_LIMIAR[cartaId],perfil=fichaPreviaPoderWilddraw(cartaId);
 const arena=useRef<HTMLDivElement>(null),ctl=useRef({cartaId,comPoder:true,pausa:false,versao:0});
 const [pausa,setPausa]=useState(false),[comPoder,setComPoder]=useState(true),[versao,setVersao]=useState(0);
 const [m,setMetricas]=useState<Metricas>(inicial),[par,setPar]=useState({com:0,sem:0});
 const [erro,setErro]=useState(false);
 useLayoutEffect(()=>{ctl.current={cartaId,comPoder,pausa,versao};},[cartaId,comPoder,pausa,versao]);
 useLayoutEffect(()=>{if(arena.current)arena.current.dataset.preparando="true";},[cartaId,comPoder,versao]);
 useEffect(()=>{
   const alvo=arena.current;if(!alvo)return;const box:HTMLDivElement=alvo;
   let motor:ReturnType<typeof criarMotorLimiar>;
   try{motor=criarMotorLimiar(box,[{nome:"Arqueiro de treino",bot:null,avatar:avatarPadrao(0),privada:true}],"expedicao","jardim",
     {morte(){},vibrarLocal(){},privado(){}},undefined,1,undefined,undefined,undefined,undefined,undefined,undefined,true);
   }catch{setErro(true);return;}
   let ensaio:Ensaio|undefined,comparacao:Ensaio|undefined,carregando=true,assinatura="",raf=0,anterior=0,acum=0,rede=0,cont=0,ultimaMetrica=0,eventos:Eventos=[],visivel=true,forcar=true;
   const ro=new ResizeObserver(()=>{motor.redimensionar?.();forcar=true;});ro.observe(box);
   const io=new IntersectionObserver(entries=>{visivel=entries.some(e=>e.isIntersecting);forcar=true;},{threshold:.01});io.observe(box);
   function publicar(){if(ensaio){motor.aplicar?.(quadroLimiar(ensaio.estado,0),eventos);eventos=[];}}
   function mostrarMetricas(){
     if(!ensaio||!comparacao)return;const a=ensaio.metricas(),b=comparacao.metricas();
     setMetricas(a);setPar(ctl.current.comPoder?{com:a.indicador,sem:b.indicador}:{sem:a.indicador,com:b.indicador});
   }
   function reiniciar(s:string){
     assinatura=s;ensaio=criarPreviaPoderWilddraw(ctl.current.cartaId,ctl.current.comPoder);
     comparacao=criarPreviaPoderWilddraw(ctl.current.cartaId,!ctl.current.comPoder);
     (motor as typeof motor&{ajustarPrevia?:(zoom:number,x:number,y:number)=>void}).ajustarPrevia?.(ensaio.perfil.zoom,ensaio.perfil.cameraX,ensaio.perfil.cameraY);
     box.dataset.preparando="true";carregando=true;acum=rede=cont=0;eventos=ensaio.eventosIniciais.slice();publicar();mostrarMetricas();forcar=true;
   }
   function quadro(agora:number){
     const c=ctl.current,chave=[c.cartaId,c.comPoder,c.versao].join("|");
     const dt=anterior?Math.min(.085,Math.max(0,(agora-anterior)/1000)):0;anterior=agora;
     if(chave!==assinatura||cont>=DURACAO_PREVIA_WILDDRAW)reiniciar(chave);
     if(carregando&&visivel&&!document.hidden&&ensaio){
       motor.desenhar(1,0,"jogando",null);
       const cv=box.querySelector<HTMLCanvasElement>("canvas[data-visual]"),gl=box.querySelector<HTMLCanvasElement>("canvas[data-mobs-pendentes]");
       if(cv?.dataset.visual==="2d"||cv?.dataset.visual==="3d"&&gl?.dataset.mobsPendentes==="0"){
         carregando=false;box.dataset.preparando="false";forcar=false;
       }
     }else if(!c.pausa&&visivel&&!document.hidden&&ensaio){
       acum+=dt;rede+=dt;
       // 60 passos por segundo e quadros compactos a 30Hz; a interpolação real suaviza a apresentação.
       while(acum>=1/60&&cont<DURACAO_PREVIA_WILDDRAW){eventos.push(...ensaio.avancar());comparacao?.avancar();acum-=1/60;cont++;}
       if(rede>=1/30){publicar();rede%=1/30;}
       motor.desenhar(Math.min(1,acum*60),dt,"jogando",null);
       if(agora-ultimaMetrica>180){mostrarMetricas();ultimaMetrica=agora;}
       forcar=false;
     }else if(forcar&&visivel){motor.desenhar(1,0,"jogando",null);forcar=false;}
     raf=requestAnimationFrame(quadro);
   }
   raf=requestAnimationFrame(quadro);
   return()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();motor.destruir();};
 },[]);
 if(!carta)return null;
 return <section className="wd-previa-poder" aria-label={"Prévia de "+carta.nome} data-carta={cartaId} style={{"--wd-previa-raridade":COR_RARIDADE[carta.raro]} as CSSProperties}>
   <header className="wd-previa-cab"><div><small>Campo de treino · {RARIDADE_LIMIAR[carta.raro]}</small><strong>{carta.nome}</strong></div>
     <span className="wd-previa-ao-vivo"><i/>Motor real</span></header>
   <div className="wd-previa-contexto"><strong>{perfil.contexto}</strong><small>{perfil.observar}</small>{perfil.apoios.length>0&&<small>Com {perfil.apoios.map(id=>CARTA_LIMIAR[id]?.nome).join(" + ")} para ativar o efeito.</small>}</div>
   <div className="wd-previa-tela" ref={arena}><span className="wd-previa-load">{erro?"Não foi possível iniciar a prévia":"Preparando arena…"}</span></div>
   <div className="wd-previa-comparativo" aria-label={"Comparação: "+ROTULO_INDICADOR_PREVIA[perfil.indicador]}>
      <span>{ROTULO_INDICADOR_PREVIA[perfil.indicador]}</span>
      <div data-ativo={!comPoder}><small>Sem poder</small><b>{perfil.indicador==="guia"?(par.sem?"Sim":"Não"):par.sem}</b></div>
      <i aria-hidden="true">→</i><div data-ativo={comPoder}><small>Com poder</small><b>{perfil.indicador==="guia"?(par.com?"Sim":"Não"):par.com}</b></div>
   </div>
   <div className="wd-previa-controles">
     <button type="button" onClick={()=>setPausa(p=>!p)} aria-pressed={pausa}>{pausa?"▶ Reproduzir":"Ⅱ Pausar"}</button>
     <button type="button" onClick={()=>{setVersao(n=>n+1);setPausa(false);}}>↻ Repetir</button>
     <button type="button" onClick={()=>setComPoder(p=>!p)} aria-pressed={comPoder}>{comPoder?"Comparar sem poder":"Ver com poder"}</button>
   </div>
   <div className="wd-previa-medidas" aria-label="Resultado da simulação"><span><small>Vida</small><b>{m.vida}/{m.teto}</b></span>
   <span><small>Dano causado</small><b>{m.dano}</b></span><span><small>{perfil.gatilho==="movimento"?"Distância":"Abates"}</small><b>{perfil.gatilho==="movimento"?m.distancia.toFixed(1):m.abates}</b></span>
   <span><small>{m.guia?"Guia":"Ciclo"}</small><b>{m.guia?"Ativo":Math.min(5.5,m.tempo).toFixed(1)+"s"}</b></span></div>
   <p>{carta.texto} <small>{comPoder?"Poder equipado":"Comparação: somente os poderes de apoio."} · Nada é salvo ou somado ao progresso.</small></p>
 </section>;
}

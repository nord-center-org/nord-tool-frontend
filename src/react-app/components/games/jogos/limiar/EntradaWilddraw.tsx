import {configurarRenderCartoonWilddraw,luzesEstudioCartoonWilddraw} from "./direcaoArteWilddraw";
import {criarCorridaEntradaWilddraw} from "./corridaEntradaWilddraw";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as T from "three";
import { criarAvatarArqueiroWilddraw, POSE_ARQUEIRO_BASE_WILDDRAW } from "./avatarArqueiroWilddraw";
import { PortalWilddraw, CorredorSilhuetaWilddraw, IndicadorWilddraw } from "./CarregamentoWilddraw";
import type { AvatarConfig } from "@/react-app/utils/avatar";

export type EntradaWilddrawProps = {
  avatar: AvatarConfig;
  idUsuario?: number;
  aguardandoRede: boolean;
  preparandoArena?: boolean;
  erro?: string | null;
  cancelar: () => void;
  tentarNovamente: () => void;
  jogarNesteAparelho?:()=>void;
};

function Corredor({ avatar }:{avatar:AvatarConfig}){
  const caixa=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const host=caixa.current;
    if(!host)return;
    let renderer:T.WebGLRenderer;
    try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}
    catch{host.dataset.visual="reserva";return;}
    renderer.setClearColor(0,0);
    renderer.setPixelRatio(Math.min(1.3,window.devicePixelRatio||1));
    configurarRenderCartoonWilddraw(renderer,"entrada");
    const c=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,22);
    const {chave:frente,recorte,ambiente}=luzesEstudioCartoonWilddraw("entrada",[3,5,4],[-3,2,-4]);
    c.add(frente,recorte,ambiente);
    cam.position.set(2.65,1.41,4.35);cam.lookAt(0,.92,0);
    let fim=false,frame=0;
    let modelo:ReturnType<typeof criarAvatarArqueiroWilddraw>|undefined;
    const base=new T.Group(),corredor=new T.Group();c.add(corredor);corredor.add(base);
    // A passada fica legível de três quartos, com a sombra no plano dos pés.
    corredor.rotation.y=-.10;
    const dadosSombra=new Uint8Array(48*48*4);
    for(let y=0;y<48;y++)for(let x=0;x<48;x++){
      dadosSombra[4*(y*48+x)+3]=Math.round(184*Math.max(0,1-((x-23.5)/23.5)**2-((y-23.5)/23.5)**2)**2);
    }
    const mapaSombra=new T.DataTexture(dadosSombra,48,48);
    mapaSombra.magFilter=T.LinearFilter;mapaSombra.minFilter=T.LinearFilter;mapaSombra.needsUpdate=true;
    const sombra=new T.Mesh(new T.PlaneGeometry(1.24,.70),
      new T.MeshBasicMaterial({map:mapaSombra,transparent:true,depthWrite:false}));
    sombra.rotation.x=-Math.PI/2;sombra.position.y=.004;corredor.add(sombra);
    const tamanho=()=>{
      const { width,height }=host.getBoundingClientRect();
      if(!width||!height)return;
      renderer.setSize(width,height,false);
      cam.aspect=width/height;cam.updateProjectionMatrix();
    };
    const observador=new ResizeObserver(tamanho);
    observador.observe(host);tamanho();
    const canvas=renderer.domElement;
    canvas.setAttribute("aria-hidden","true");
    const perdeu=(e:Event)=>{e.preventDefault();host.dataset.visual="reserva";canvas.remove();};
    const voltou=()=>{cancelAnimationFrame(frame);anteriorCorrida=undefined;frame=requestAnimationFrame(desenhar);};
    canvas.addEventListener("webglcontextlost",perdeu);
    canvas.addEventListener("webglcontextrestored",voltou);
    let anteriorCorrida:number|undefined;const locomocao=criarCorridaEntradaWilddraw();
    const palcoCorrida:HTMLDivElement=host;
    function desenhar(agora:number){
      if(fim||!modelo||renderer.getContext().isContextLost())return;
      const dt=anteriorCorrida===undefined?0:(agora-anteriorCorrida)/1000;anteriorCorrida=agora;
      const movimento=locomocao.atualizar(dt),z=movimento.altura;
      modelo.posar({...POSE_ARQUEIRO_BASE_WILDDRAW,f:movimento.f,z,andando:movimento.intensidade>.002,correndo:true,corridaCarregamento:true,movimento});
      sombra.material.opacity=T.MathUtils.clamp(.82-z*2.8,.69,1);
      renderer.render(c,cam);
      if(!canvas.isConnected){palcoCorrida.appendChild(canvas);palcoCorrida.dataset.visual="3d";}
      frame=requestAnimationFrame(desenhar);
    }
    try {
      modelo=criarAvatarArqueiroWilddraw(avatar);
      // O modelo da partida usa Z vertical. A abertura o exibe no mesmo rig, em Y vertical.
      const eixo=new T.Group();eixo.rotation.x=-Math.PI/2;eixo.add(modelo.grupo);
      eixo.updateMatrixWorld(true);
      const box=new T.Box3().setFromObject(eixo,true);
      const centro=box.getCenter(new T.Vector3()),s=1.83/Math.max(.5,box.max.y-box.min.y);
      base.position.set(-centro.x*s,-box.min.y*s,-centro.z*s);base.scale.setScalar(s);base.add(eixo);
      frame=requestAnimationFrame(desenhar);
    } catch {host.dataset.visual="reserva";}
    return ()=>{
      fim=true;delete host.dataset.visual;cancelAnimationFrame(frame);observador.disconnect();
      canvas.removeEventListener("webglcontextlost",perdeu);
      canvas.removeEventListener("webglcontextrestored",voltou);
      sombra.geometry.dispose();sombra.material.dispose();mapaSombra.dispose();
      canvas.remove();modelo?.destruir();renderer.dispose();renderer.forceContextLoss();
    };
  },[avatar]);
  return <div className="aq-entrada-ator" aria-hidden="true" ref={caixa}><CorredorSilhuetaWilddraw/></div>;
}

export default function EntradaWilddraw({avatar,aguardandoRede,preparandoArena,erro,cancelar,tentarNovamente,jogarNesteAparelho}:EntradaWilddrawProps){
  const dialogo=useRef<HTMLDialogElement>(null);
  const foco=useRef<HTMLButtonElement>(null);
  useLayoutEffect(()=>{
    const el=dialogo.current;
    if(!el)return;
    el.showModal();
    return ()=>{if(el.open)el.close();};
  },[]);
  useEffect(()=>{if(erro)foco.current?.focus();},[erro]);
  return <dialog className="aq-entrada wd-entrada-fase" data-erro={!!erro} ref={dialogo} aria-labelledby="aq-entrada-titulo"
    onCancel={e=>{e.preventDefault();cancelar();}}>
    <div className="aq-entrada-miolo">
      <PortalWilddraw fase/>
      <div className="wd-carregamento-vinheta"/>
      {erro ? <>
        <p className="aq-entrada-rotulo">WILDDRAW · PORTAIS</p>
        <h2 id="aq-entrada-titulo">Não deu pra entrar</h2>
        <p role="alert" className="aq-entrada-erro">{erro}</p>
        <button ref={foco} type="button" className="aq-entrada-repetir" onClick={tentarNovamente}>Tentar novamente</button>
        {jogarNesteAparelho&&<button type="button" className="aq-entrada-cancelar" onClick={jogarNesteAparelho}>Jogar neste aparelho</button>}
      </> : <>
        <Corredor avatar={avatar}/>
        <p className="aq-entrada-rotulo">WILDDRAW · PORTAIS</p>
        <h2 id="aq-entrada-titulo">A caminho da arena</h2>
        <p role="status" className="aq-entrada-texto">{aguardandoRede?"Ainda conectando à partida…":preparandoArena?"Carregando o cenário…":"Preparando a partida…"}</p>
        <div className={'aq-entrada-pista'+((aguardandoRede||preparandoArena)?' aq-entrada-rede':'')} aria-hidden="true"><i/></div>
        <IndicadorWilddraw/>
      </>}
      <button type="button" className="aq-entrada-cancelar" onClick={cancelar}>{erro?"Voltar ao hub":"Cancelar"}</button>
    </div>
  </dialog>;
}

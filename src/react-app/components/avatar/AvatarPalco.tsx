import { useEffect, useRef, useState, type ReactNode } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { aplicarOclusaoAvatar, ligarRepousoAvatar, refinarMateriaisAvatar, sombraContatoAvatar } from "./acabamentoAvatar3d";
import { FUNDOS_BASE, type ConfigBaseAvatar } from "./configBaseAvatar";
import { protegerRodaAvatar } from "./gestosPalcoAvatar";
import { carregarCorpoHumano, corpoHumanoPronto, montarBaseAvatarBlender } from "./baseAvatarBlender";
import { ligarAnimacaoAvatar, type AnimacaoAvatar } from "./animacaoAvatar";

const ROSTO_PARADO={sorriso:0,abre:0,sobe:0,franze:0,piscar:0};

export type VistaAvatar3D = "corpo"|"rosto"|"maos"|"calcados";
const vistas:Record<VistaAvatar3D,{alvo:number,dist:number,elevar:number}>={
  corpo:{alvo:.87,dist:3.67,elevar:.34},
  rosto:{alvo:1.61,dist:.64,elevar:.071},
  maos:{alvo:1.02,dist:1.22,elevar:.13},
  calcados:{alvo:.23,dist:.99,elevar:.27},
};
export type LuzAvatar3D="neutra"|"janela"|"contraste";
const luzes={
  neutra:{principal:"#fff0df",apoio:"#e8efff",fundo:"#6c625b",key:2.34,amb:1.56,fill:.5,rim:1.0,x:-2.3},
  janela:{principal:"#eaf2ff",apoio:"#fff0df",fundo:"#a18a77",key:2.48,amb:1.34,fill:.64,rim:.86,x:-3.8},
  contraste:{principal:"#fff0d5",apoio:"#c8ddff",fundo:"#4b454b",key:2.42,amb:.99,fill:.25,rim:1.79,x:2.6},
};
type Angulo = "frente"|"tres"|"perfil"|"costas";
const az={frente:0,tres:.59,perfil:Math.PI/2,costas:Math.PI};
type Props={config:ConfigBaseAvatar; bracosLevantados?:boolean; vista:VistaAvatar3D; angulo:Angulo|null; luz:LuzAvatar3D; reenquadrar:number; aoGirar:()=>void; fallback: ReactNode;
  /** Animação de exemplo tocando em laço (caminhada, salto, aceno...); sem ela o avatar fica na pose parada. */
  animacao?:AnimacaoAvatar};
type Palco = {
  camera:T.PerspectiveCamera; controles:OrbitControls; cena:T.Scene; desenhar:(atualizarSombra?:boolean)=>void;
  modelo?:ReturnType<typeof montarBaseAvatarBlender>; base:T.MeshStandardMaterial;
  /** Movimento de repouso do modelo atual e a retomada do laço de quadros. */
  repouso?:ReturnType<typeof ligarRepousoAvatar>; retomar:()=>void; oclusao?:number;
  /** Esqueleto do modelo atual (ligado só quando uma animação toca), qual toca e desde quando. */
  esqueleto?:ReturnType<typeof ligarAnimacaoAvatar>|null; animacao?:AnimacaoAvatar; inicioAnimacao:number; posado:boolean; bracosLevantados:boolean; rostoVivo?:boolean;
  iluminar:(estilo:LuzAvatar3D)=>void;
  atualizarCamera:()=>void; enquadrarCorpo:()=>boolean; enquadramentoLivre:boolean; vistaAtual:VistaAvatar3D;
};

export default function AvatarPalco({config,bracosLevantados=false,vista,angulo,luz,reenquadrar,aoGirar,fallback,animacao}:Props) {
  const caixa=useRef<HTMLDivElement>(null);
  const render=useRef<Palco|null>(null);
  const aoGirarRef=useRef(aoGirar);
  const [falhou,setFalhou]=useState(false);
  // Se algum aparelho recusar os shaders do acabamento, o avatar volta ao visual anterior em vez de sumir.
  const [semAcabamento,setSemAcabamento]=useState(false);
  // As formas do corpo humano ficam num arquivo à parte; a cena abre antes e o corpo entra quando chega.
  const [corpoPronto,setCorpoPronto]=useState(corpoHumanoPronto);
  const [alturaModelo,setAlturaModelo]=useState(1.7491);
  useEffect(()=>{
    if(corpoPronto)return;
    let vivo=true;
    carregarCorpoHumano().then(()=>{if(vivo)setCorpoPronto(true);},()=>{if(vivo)setFalhou(true);});
    return ()=>{vivo=false;};
  },[corpoPronto]);
  const referenciaAnterior=useRef<{vista:VistaAvatar3D;altura:number;reenquadrar:number}|null>(null);
  useEffect(()=>{
    const el=caixa.current;
    if(!el) return;
    let gl:T.WebGLRenderer;
    try { gl=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"}); }
    catch { setFalhou(true); return; }
    gl.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    gl.shadowMap.enabled=true;
    gl.shadowMap.type=T.PCFShadowMap;
    gl.shadowMap.autoUpdate=false;
    gl.toneMapping=T.NeutralToneMapping;
    gl.toneMappingExposure=1.4;
    gl.outputColorSpace=T.SRGBColorSpace;
    gl.debug.onShaderError=(_contexto,_programa,vertice,fragmento)=>{
      console.error("Avatar 3D: shader recusado, voltando ao acabamento simples.",_contexto.getShaderInfoLog(vertice),_contexto.getShaderInfoLog(fragmento));
      setSemAcabamento(true);
    };
    gl.domElement.style.cssText="display:block;width:100%;height:100%;touch-action:none";
    gl.domElement.setAttribute("aria-hidden","true");
    el.append(gl.domElement);
    const cena=new T.Scene();
    const camera=new T.PerspectiveCamera(33,1,.04,40);
    camera.position.set(2,1.2,3.25);
    const controles=new OrbitControls(camera,gl.domElement);
    const liberarRoda=protegerRodaAvatar(el);
    // Mesmos gestos da Central; aqui a panorâmica também sobe/desce pelo personagem.
    controles.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.ROTATE,RIGHT:T.MOUSE.ROTATE};
    controles.touches={ONE:T.TOUCH.PAN,TWO:T.TOUCH.DOLLY_ROTATE};
    controles.enablePan=true;
    controles.screenSpacePanning=true;
    controles.zoomToCursor=true;
    controles.cursor.set(0,.9,0);
    controles.maxTargetRadius=1.65;
    controles.enableDamping=false;
    controles.enableZoom=true;
    controles.zoomSpeed=.85;
    controles.minDistance=.30;controles.maxDistance=6.6;
    controles.minPolarAngle=.63;controles.maxPolarAngle=1.84;
    const base=new T.MeshStandardMaterial({color:"#a5c3ba",roughness:.84});
    const disco=new T.CylinderGeometry(.51,.57,.105,72);
    const pedestal=new T.Mesh(disco,base);pedestal.position.y=-.066;cena.add(pedestal);
    pedestal.receiveShadow=true;
    // Base neutra com sombra de contato e luz de estúdio, preservando o fundo escolhido.
    const ambiente=new T.HemisphereLight("#eff6ff","#6c625b",1.56);
    const key=new T.DirectionalLight("#fff0df",2.34);key.position.set(-2.3,3.4,4.6);
    key.target.position.set(0,.85,0);
    key.castShadow=true;
    key.shadow.mapSize.set(1024,1024);
    key.shadow.camera.left=-1.12;key.shadow.camera.right=1.12;
    key.shadow.camera.top=1.3;key.shadow.camera.bottom=-1.3;
    key.shadow.camera.near=.4;key.shadow.camera.far=9;
    key.shadow.normalBias=.008;key.shadow.bias=-.00012;
    key.shadow.intensity=.62;
    // Reflexos de estúdio (gerados aqui, sem arquivo HDR): dão brilho de pele, olhos e tecido.
    const pmrem=new T.PMREMGenerator(gl);
    const sala=new RoomEnvironment();
    const reflexos=pmrem.fromScene(sala,.04).texture;
    sala.dispose();
    pmrem.dispose();
    cena.environment=reflexos;cena.environmentIntensity=.32;
    const contato=sombraContatoAvatar();cena.add(contato.malha);
    const preenchimento=new T.DirectionalLight("#e8efff",.44);preenchimento.position.set(2,1.45,2.2);
    const recorte=new T.DirectionalLight("#d7e4ff",1.37);recorte.position.set(2,3,-3);
    cena.add(ambiente,key,key.target,preenchimento,recorte);
    const desenhar=(atualizarSombra=false)=>{
      if(atualizarSombra)gl.shadowMap.needsUpdate=true;
      el.dataset.distancia=controles.getDistance().toFixed(5);
      if(import.meta.env.DEV){
        el.dataset.alvo=controles.target.toArray().map(n=>n.toFixed(5)).join(",");
        el.dataset.azimute=controles.getAzimuthalAngle().toFixed(5);
      }
      gl.render(cena,camera);
    };
    const iluminar=(estilo:LuzAvatar3D)=>{
      const l=luzes[estilo];
      key.color.set(l.principal);key.intensity=l.key;key.position.x=l.x;
      ambiente.groundColor.set(l.fundo);ambiente.intensity=l.amb*.82;
      preenchimento.color.set(l.apoio);preenchimento.intensity=l.fill;recorte.intensity=l.rim;
      desenhar(true);
    };
    let azAnterior=controles.getAzimuthalAngle(), polarAnterior=controles.getPolarAngle();
    const sincronizarCamera=()=>{
      azAnterior=controles.getAzimuthalAngle();polarAnterior=controles.getPolarAngle();
    };
    let aplicandoCamera=false;
    const atualizarCamera=()=>{
      aplicandoCamera=true;
      try{controles.update();}finally{aplicandoCamera=false;sincronizarCamera();}
      desenhar();
    };
    const enquadrarCorpo=()=>{
      const p=render.current;
      if(!p?.modelo || p.enquadramentoLivre || p.vistaAtual!=="corpo")return false;
      const caixa=new T.Box3().setFromObject(p.modelo.raiz,true);
      if(caixa.isEmpty())return false;
      const centro=caixa.getCenter(new T.Vector3());
      const eixo=camera.position.clone().sub(controles.target).normalize();
      const direita=new T.Vector3().crossVectors(camera.up,eixo).normalize();
      const cima=new T.Vector3().crossVectors(eixo,direita).normalize();
      const fy=Math.tan(T.MathUtils.degToRad(camera.fov*.5))*.82, fx=fy*camera.aspect;
      let distancia=0;
      for(const x of [caixa.min.x,caixa.max.x]) for(const y of [caixa.min.y,caixa.max.y])
        for(const z of [caixa.min.z,caixa.max.z]){
          const ponto=new T.Vector3(x,y,z).sub(centro);
          distancia=Math.max(distancia,ponto.dot(eixo)+Math.max(Math.abs(ponto.dot(direita))/fx,Math.abs(ponto.dot(cima))/fy));
        }
      controles.target.copy(centro);
      camera.position.copy(centro).addScaledVector(eixo,T.MathUtils.clamp(distancia,controles.minDistance,controles.maxDistance));
      atualizarCamera();
      return true;
    };
    // Respiração e peso do corpo: ~30 quadros por segundo só enquanto o palco aparece na tela.
    let quadro=0, ultimo=0, visivel=true;
    const animar=(agora:number)=>{
      quadro=0;
      const p=render.current;
      const tocando=!!p?.animacao&&!!p.modelo&&!p.bracosLevantados;
      if(!p||!(p.repouso||tocando||p.posado)||!visivel||document.hidden)return;
      quadro=requestAnimationFrame(animar);
      if(agora-ultimo<31)return;
      ultimo=agora;
      p.repouso?.atualizar(agora/1000);
      if(tocando){
        // O esqueleto só é ligado na primeira vez que a animação toca neste modelo.
        if(p.esqueleto===undefined)p.esqueleto=ligarAnimacaoAvatar(p.modelo!.raiz)??null;
        if(p.esqueleto){p.esqueleto.atualizar(p.animacao!,(agora-p.inicioAnimacao)/1000,0,p.rostoVivo?undefined:ROSTO_PARADO);p.posado=true;gl.shadowMap.needsUpdate=true;}
      }else if(p.posado){p.esqueleto?.repousar();p.posado=false;gl.shadowMap.needsUpdate=true;}
      else if(p.rostoVivo&&p.modelo&&!p.bracosLevantados){
        // Parado, o rosto continua vivo: troca de expressão de tempos em tempos e pisca.
        if(p.esqueleto===undefined)p.esqueleto=ligarAnimacaoAvatar(p.modelo.raiz)??null;
        p.esqueleto?.rostoVivo(agora/1000);
      }
      gl.render(cena,camera);
    };
    const retomar=()=>{if(!quadro&&visivel&&!document.hidden)quadro=requestAnimationFrame(animar);};
    const naTela=new IntersectionObserver(([x])=>{visivel=x.isIntersecting;retomar();});
    naTela.observe(el);
    document.addEventListener("visibilitychange",retomar);
    render.current={camera,controles,cena,desenhar,base,iluminar,atualizarCamera,enquadrarCorpo,enquadramentoLivre:false,vistaAtual:"corpo",retomar,
      inicioAnimacao:performance.now(),posado:false,bracosLevantados:false};
    const iniciarNavegacao=()=>{if(render.current)render.current.enquadramentoLivre=true;};
    controles.addEventListener("start",iniciarNavegacao);
    const aoMover=()=>{
      const rodou=Math.abs(azAnterior-controles.getAzimuthalAngle())>1e-5||
        Math.abs(polarAnterior-controles.getPolarAngle())>1e-5;
      sincronizarCamera();
      if(rodou&&!aplicandoCamera)aoGirarRef.current();
      desenhar();
    };
    controles.addEventListener("change",aoMover);
    const ajustarTela=(w:number,h:number)=>{

      if(w>0&&h>0){gl.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(!enquadrarCorpo())desenhar();}
    };
    // A primeira medida precede a montagem do modelo, para não enquadrar em proporção 1:1 por engano.
    ajustarTela(el.clientWidth,el.clientHeight);
    const ajustar=new ResizeObserver(([x])=>ajustarTela(x.contentRect.width,x.contentRect.height));
    ajustar.observe(el);
    const lost=(ev:Event)=>{ev.preventDefault();setFalhou(true);};
    gl.domElement.addEventListener("webglcontextlost",lost);
    return ()=>{
      liberarRoda();cancelAnimationFrame(quadro);naTela.disconnect();document.removeEventListener("visibilitychange",retomar);
      clearTimeout(render.current?.oclusao);reflexos.dispose();contato.dispose();
      ajustar.disconnect(); controles.removeEventListener("change",aoMover); controles.removeEventListener("start",iniciarNavegacao); controles.dispose();
      render.current?.modelo?.dispose(); base.dispose(); disco.dispose(); key.shadow.dispose();render.current=null;
      gl.domElement.removeEventListener("webglcontextlost",lost);gl.dispose();gl.domElement.remove();
    };
  },[]);
  useEffect(()=>{
    const p=render.current;
    if(!p || falhou || !corpoPronto) return;
    // Reagende só o último ajuste de um movimento rápido do controle.
    const id=requestAnimationFrame(()=>{
    const m=montarBaseAvatarBlender(config,bracosLevantados);
    const corpo=m.raiz.children[0] as T.Mesh;
    corpo.geometry.computeBoundingBox();
    if(!bracosLevantados)setAlturaModelo(corpo.geometry.boundingBox!.max.y);
    if(p.modelo){p.cena.remove(p.modelo.raiz);p.modelo.dispose();}
    m.raiz.traverse(obj=>{
      if(obj instanceof T.Mesh){
        const g=obj.geometry;
        // Exclude small details from self-shadowing; avoid shadow acne on hair and garment seams.
        if(g.attributes.position.count>800 && g.type==="BufferGeometry")obj.castShadow=true;
      }
    });
    clearTimeout(p.oclusao);
    p.repouso=undefined;p.esqueleto=undefined;p.posado=false;p.bracosLevantados=bracosLevantados;p.rostoVivo=config.aparencia.expressoesVivas!=="nao";
    if(!semAcabamento){
      const descartarMateriais=refinarMateriaisAvatar(m.raiz);
      const descartarBase=m.dispose;
      m.dispose=()=>{descartarBase();descartarMateriais();};
      p.repouso=ligarRepousoAvatar(m.raiz);
    }
    p.modelo=m;p.cena.add(m.raiz);
    // A oclusão leva algumas dezenas de ms: só depois que o controle para de mexer.
    if(!semAcabamento)p.oclusao=window.setTimeout(()=>{
      if(render.current?.modelo!==m)return;
      // A sombra de contato é medida na pose parada; a animação retoma no quadro seguinte.
      if(p.posado){p.esqueleto?.repousar();p.posado=false;}
      aplicarOclusaoAvatar(m.raiz);
      p.desenhar();
    },180);
    p.base.color.set("#a8a39a");
    p.cena.background=new T.Color(FUNDOS_BASE[config.fundo]);
    p.enquadrarCorpo();
    p.desenhar(true);
    p.retomar();
    });
    return ()=>cancelAnimationFrame(id);
  },[config,falhou,bracosLevantados,semAcabamento,corpoPronto]);
  useEffect(()=>{
    const p=render.current;
    if(!p || falhou) return;
    const enquadramento=vistas[vista];
    // O enquadramento acompanha a altura real do corpo gerado.
    const res=Math.round(alturaModelo/1.7491*1000)/1000;
    const baseY=bracosLevantados&&vista==="maos"?1.68:enquadramento.alvo;
    const y=baseY*res;
    const anterior=referenciaAnterior.current;
    referenciaAnterior.current={vista,altura:res,reenquadrar};
    const recomecar=!anterior||anterior.vista!==vista||anterior.altura!==res||anterior.reenquadrar!==reenquadrar;
    // Gestos livres nunca chamam um preset de volta nem recentram a órbita.
    p.vistaAtual=vista;
    if(recomecar)p.enquadramentoLivre=false;
    if(!recomecar&&angulo===null)return;
    const distBase=Math.hypot(enquadramento.dist*Math.max(1,.68/p.camera.aspect),enquadramento.elevar)*res;
    const dist=recomecar?distBase:T.MathUtils.clamp(p.controles.getDistance(),.30,6.6);
    const inclinacao=Math.atan2(enquadramento.elevar,enquadramento.dist);
    const rad=angulo===null?p.controles.getAzimuthalAngle():az[angulo];
    if(recomecar)p.controles.target.set(0,y,0);
    const destino=p.controles.target;
    p.camera.position.set(destino.x+Math.sin(rad)*dist*Math.cos(inclinacao),destino.y+dist*Math.sin(inclinacao),destino.z+Math.cos(rad)*dist*Math.cos(inclinacao));
    if(!p.enquadrarCorpo())p.atualizarCamera();
  },[vista,angulo,alturaModelo,reenquadrar,falhou,bracosLevantados]);
  useEffect(()=>{if(!falhou)render.current?.iluminar(luz);},[luz,falhou]);
  useEffect(()=>{aoGirarRef.current=aoGirar;},[aoGirar]);
  useEffect(()=>{
    const p=render.current;
    if(!p)return;
    // Cada troca recomeça a animação do início.
    p.animacao=animacao;p.inicioAnimacao=performance.now();p.retomar();
  },[animacao,falhou]);

  return <div className="relative h-full">
    <div tabIndex={0} ref={caixa} data-preview={falhou?"fallback":"3d"} role="img" aria-label="Prévia 3D do avatar. Arraste para mover, use o botão direito ou as setas para girar e a roda ou pinça para aproximar."
      className="h-full outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      style={{visibility:falhou?"hidden":"visible"}} onKeyDown={ev=>{
        if(!["ArrowLeft","ArrowRight","+","=","-"].includes(ev.key))return;
        const p=render.current;
        if(!p||falhou)return;
        ev.preventDefault();
        p.enquadramentoLivre=true;
        const delta=p.camera.position.clone().sub(p.controles.target);
        if(ev.key==="+"||ev.key==="="||ev.key==="-"){
          delta.setLength(T.MathUtils.clamp(delta.length()*(ev.key==="-"?1.18:.85),p.controles.minDistance,p.controles.maxDistance));
          p.camera.position.copy(p.controles.target.clone().add(delta));p.atualizarCamera();
          return;
        }
        aoGirarRef.current();
        delta.applyAxisAngle(new T.Vector3(0,1,0),ev.key==="ArrowLeft"?-.25:.25);
        p.camera.position.copy(p.controles.target.clone().add(delta));p.atualizarCamera();
      }} />
    {falhou&&<div className="absolute inset-0 grid place-content-center text-center">{fallback}</div>}
  </div>;
}

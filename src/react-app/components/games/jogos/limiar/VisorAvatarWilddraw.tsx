import {configurarRenderCartoonWilddraw,luzesEstudioCartoonWilddraw} from "./direcaoArteWilddraw";
import {iniciarAtaqueArmaWilddraw,amostrarAtaqueArmaWilddraw} from "./ataqueArmaWilddraw";
import {criarArmaJogavelWilddraw,poseArmaJogavelWilddraw} from "./armaJogavelWilddraw";
import {armaDaPecaWilddraw,perfilArmaWilddraw} from "./catalogoArmasFantasiaWilddraw";
import ArteFichasEventoWilddraw,{temArteFichaEventoWilddraw} from "./ArteFichasEventoWilddraw";
import ArteDiamantesWilddraw,{temArteDiamantesWilddraw} from "./ArteDiamantesWilddraw";
import {cosmeticoDoAvatarWilddraw} from "./cosmeticosVisuaisWilddraw";
import {cosmeticoCristalinoValido,type CosmeticoCristalinoId} from "./catalogoCristalinoWilddraw";
import type {VisualAprimoramentosWilddraw,VisualAprimoramentoWilddraw} from "./catalogoAprimoramentosWilddraw";
import {criarArcoEsculpidoWilddraw} from "./arcoEsculpidoWilddraw";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw";
import {normalizarAprimoramentosAvatarWilddraw,aprimoramentosDoAvatarWilddraw,equipamentosDoAvatarWilddraw,chaveEquipamentoVisualWilddraw,coresArcoEquipadoWilddraw} from "./equipamentoVisualAvatarWilddraw";
import {criarMovimentoAvatarWilddraw} from "./movimentoAvatarWilddraw";
import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw, RotateCw, ZoomIn, ZoomOut, Scan, Play, Pause } from "lucide-react";
import * as T from "three";
import type { AvatarConfig } from "../../../../utils/avatar";
import { criarAvatarArqueiroWilddraw,ancorasArqueiroWilddraw } from "./avatarArqueiroWilddraw";
import { MOVIMENTOS_VISOR_WILDDRAW, poseVisorAvatarWilddraw, limitarZoomVisorWilddraw, type MovimentoVisorWilddraw } from "./poseVisorAvatarWilddraw";
import "./VisorAvatarWilddraw.css";

type Vetor={x:number;y:number;z:number};
type BiotipoVisor=ReturnType<typeof criarAvatarArqueiroWilddraw>["biotipo"];
const V=(x:number,y:number,z:number)=>({x,y,z});
/** Repete a curva e a corda das âncoras do arco da arena, sobre o mesmo rig. */
function criarArcoVisor(id?:string,up?:VisualAprimoramentoWilddraw){
 const cores=coresArcoEquipadoWilddraw(id),esculpido=criarArcoEsculpidoWilddraw(id,up);
 const g=new T.CylinderGeometry(1,1,1,9);

 const detalhe=new T.MeshStandardMaterial({color:cores.detalhe,roughness:.40,metalness:.32});
 const corda=new T.MeshStandardMaterial({color:cores.corda,roughness:.72});
 const grupo=new T.Group(),eixo=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3(),direcao=new T.Vector3();
 grupo.add(esculpido.grupo);const segmentos=Array.from({length:3},()=>{const m=new T.Mesh(g,corda);grupo.add(m);return m;});
 function ligar(m:T.Mesh,a:Vetor,b:Vetor,r:number){
  va.set(a.x,a.y,a.z);vb.set(b.x,b.y,b.z);direcao.subVectors(vb,va);
  const d=direcao.length();m.position.copy(va).addScaledVector(direcao,.5);m.quaternion.setFromUnitVectors(eixo,direcao.normalize());m.scale.set(r,d,r);
 }
 const pontaGeo=new T.ConeGeometry(.028,.108,7),ponta=new T.Mesh(pontaGeo,detalhe);grupo.add(ponta);ponta.rotation.z=-Math.PI/2;
 function atualizar(p:ReturnType<typeof poseVisorAvatarWilddraw>,biotipo:BiotipoVisor){
  const {arco,pose,idadeDisparo,emMira,temFlecha}=p;
  // O escopo do arco é local à mão que o segura em todas as poses.
  // Repouso e locomoção levam o arco relaxado, nunca uma flecha armada.
  const mao=ancorasArqueiroWilddraw(pose,biotipo).bracos[0].mao;
  grupo.visible=!p.caido;grupo.position.set(...mao);
  grupo.rotation.set(emMira?0:-.10,emMira?0:1.03,emMira?0:.04);
  const tensao=emMira?arco.tensao:0,corda=emMira?arco.corda:0;
  esculpido.atualizar({pegada:0,altura:0,tensao,lateral:0});
  for(const [i,lado] of [-1,1].entries()){const k=esculpido.ponta(lado);ligar(segmentos[i],V(k.x,k.y,k.z),V(-.05-corda,0,0),.0065);}
  const voando=emMira&&idadeDisparo<8;
  segmentos[2].visible=ponta.visible=temFlecha;
  if(temFlecha){
   const pontaX=voando?.24+idadeDisparo*.095:.24;
   const caudaX=voando?pontaX-.31:-.05-arco.corda;
   ligar(segmentos[2],V(caudaX,0,0),V(pontaX,0,0),.009);
   ponta.position.set(pontaX,0,0);
  }
 }
 return {grupo,atualizar,destruir(){grupo.removeFromParent();g.dispose();pontaGeo.dispose();esculpido.destruir();detalhe.dispose();corda.dispose();}};
}

export default function VisorAvatarWilddraw({avatar,equipamentos,aprimoramentos,cosmetico}:{avatar?:AvatarConfig;equipamentos?:EquipamentoVisualWilddraw;aprimoramentos?:VisualAprimoramentosWilddraw;cosmetico?:CosmeticoCristalinoId|null}){
 const visualCos=cosmetico===undefined?cosmeticoDoAvatarWilddraw(avatar):cosmeticoCristalinoValido(cosmetico)?cosmetico:null;
 const chaveEquip=chaveEquipamentoVisualWilddraw(equipamentos);const visualEquip=useMemo<EquipamentoVisualWilddraw|undefined>(()=>chaveEquip==="legado"?undefined:JSON.parse(chaveEquip),[chaveEquip]);
 const chaveUp=JSON.stringify(aprimoramentos===undefined?aprimoramentosDoAvatarWilddraw(avatar,visualEquip??equipamentosDoAvatarWilddraw(avatar)):normalizarAprimoramentosAvatarWilddraw(aprimoramentos,visualEquip??equipamentosDoAvatarWilddraw(avatar)));
 const visualUp=useMemo<VisualAprimoramentosWilddraw>(()=>JSON.parse(chaveUp),[chaveUp]);
 const cristaisFallback=[visualCos,...Object.values(visualEquip??equipamentosDoAvatarWilddraw(avatar)??{})].filter((id):id is string=>typeof id==="string"&&(temArteDiamantesWilddraw(id)||temArteFichaEventoWilddraw(id)));
 const area=useRef<HTMLDivElement>(null);
 const [mov,setMov]=useState<MovimentoVisorWilddraw>("repouso");
 const [pausado,setPausado]=useState(false),[sem3d,setSem3d]=useState(false);
 const comando=useRef({mov:"repouso" as MovimentoVisorWilddraw,pausado:false,versao:0});
 const vista=useRef({angulo:-.18,zoom:1});
 function selecionar(m:MovimentoVisorWilddraw){comando.current={mov:m,pausado:false,versao:comando.current.versao+1};setMov(m);setPausado(false);}
 function girar(d:number){vista.current.angulo+=d;}
 function zoom(f:number){vista.current.zoom=limitarZoomVisorWilddraw(vista.current.zoom*f);}
 function restaurar(){vista.current={angulo:-.18,zoom:1};}
 function pausar(){const p=!comando.current.pausado;comando.current={...comando.current,pausado:p};setPausado(p);}
 useEffect(()=>{
  const host=area.current;if(!host)return;
  let render:T.WebGLRenderer;
  try{render=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});}catch{setSem3d(true);return;}
  setSem3d(false);
  const c=new T.Scene();const cam=new T.OrthographicCamera(-1,1,1,-1,.05,20);
  cam.up.set(0,0,1);cam.position.set(3,-4,2.25);cam.lookAt(0,0,.40);
  const {chave,recorte,ambiente}=luzesEstudioCartoonWilddraw("personagem",[3,-4,5],[-4,3,3]);c.add(chave,recorte,ambiente);
  configurarRenderCartoonWilddraw(render,"personagem");render.setClearColor(0,0);
  const palco=new T.Group();c.add(palco);
  const modelo=criarAvatarArqueiroWilddraw(avatar,undefined,visualEquip,visualUp,visualCos),arco=criarArcoVisor(modelo.equipamentos?.arco,modelo.aprimoramentos.arco),ator=new T.Group(),locomocao=criarMovimentoAvatarWilddraw();
  const tipoArma=armaDaPecaWilddraw(modelo.equipamentos?.arco),arma=tipoArma!=="arco"?criarArmaJogavelWilddraw(tipoArma):undefined;ator.add(modelo.grupo,arco.grupo);if(arma)modelo.grupo.add(arma.grupo);palco.add(ator);
  const pedra=new T.MeshStandardMaterial({color:"#67634e",roughness:.95}),degrau=new T.MeshStandardMaterial({color:"#393d32",roughness:.9});
  const g1=new T.CylinderGeometry(.67,.72,.07,40),g2=new T.CylinderGeometry(.72,.78,.09,40);
  const a=new T.Mesh(g1,pedra),b=new T.Mesh(g2,degrau);
  a.rotation.x=b.rotation.x=Math.PI/2;a.position.z=-.285;b.position.z=-.365;c.add(a,b);
  const aroGeo=new T.TorusGeometry(.59,.008,6,48),aroMat=new T.MeshBasicMaterial({color:"#d6b772"});
  const aro=new T.Mesh(aroGeo,aroMat);aro.position.z=-.247;c.add(aro);
  const canvas=render.domElement;canvas.setAttribute("aria-hidden","true");
  canvas.dataset.modelo=modelo.grupo.name;canvas.dataset.biotipo=modelo.biotipo;canvas.dataset.ossos=String(modelo.estatisticas.ossos);canvas.dataset.triangulos=String(Math.round(modelo.estatisticas.triangulos));host.appendChild(canvas);
  let perdido=false,acabou=false,frame=0,tempo=0,antes=0,versao=-1;
  const dimensionar=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
    const vertical=Math.max(.88,.72/(w/h));
    cam.left=-vertical*w/h;cam.right=vertical*w/h;cam.top=vertical;cam.bottom=-vertical;
    render.setPixelRatio(Math.min(1.75,window.devicePixelRatio||1,Math.sqrt(980000/(w*h))));render.setSize(w,h,false);cam.updateProjectionMatrix();
  };
  const resize=new ResizeObserver(dimensionar);resize.observe(host);dimensionar();
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;setSem3d(true);};
  const voltou=()=>{perdido=false;setSem3d(false);dimensionar();};
  canvas.addEventListener("webglcontextlost",perdeu);canvas.addEventListener("webglcontextrestored",voltou);
  const dedos=new Map<number,{x:number;y:number}>();
  const dist=()=>{const v=[...dedos.values()];return v.length===2?Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y):0;};
  const inicio=(e:PointerEvent)=>{if(e.pointerType==="mouse"&&e.button!==0)return;dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});host.setPointerCapture(e.pointerId);};
  const arrastar=(e:PointerEvent)=>{const ant=dedos.get(e.pointerId);if(!ant)return;const d0=dist();
   dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});const d1=dist();
   if(d0>0&&d1>0)vista.current.zoom=limitarZoomVisorWilddraw(vista.current.zoom*d1/d0);
   else if(dedos.size===1)vista.current.angulo+=(e.clientX-ant.x)*.012;
  };
  const fim=(e:PointerEvent)=>{dedos.delete(e.pointerId);};
  const rolar=(e:WheelEvent)=>{e.preventDefault();vista.current.zoom=limitarZoomVisorWilddraw(vista.current.zoom*Math.exp(-e.deltaY*.0015));};
  host.addEventListener("pointerdown",inicio);host.addEventListener("pointermove",arrastar);
  host.addEventListener("pointerup",fim);host.addEventListener("pointercancel",fim);host.addEventListener("lostpointercapture",fim);
  host.addEventListener("wheel",rolar,{passive:false});
  function desenhar(agora:number){
   if(acabou)return;
   const dt=antes?Math.min(.066,(agora-antes)/1000):0;antes=agora;
   const cmd=comando.current;
   if(cmd.versao!==versao){tempo=0;versao=cmd.versao;}
   else if(!cmd.pausado)tempo+=dt;
   if(!perdido){
    const p=poseVisorAvatarWilddraw(cmd.mov,tempo,locomocao,cmd.pausado?0:dt);
    const ciclo=iniciarAtaqueArmaWilddraw(tipoArma,0,26*perfilArmaWilddraw(tipoArma).intervalo),fase=amostrarAtaqueArmaWilddraw(tipoArma,cmd.mov==="ataque"?ciclo:undefined,(tempo*60)%ciclo.fim);const armaPose=arma?poseArmaJogavelWilddraw(tipoArma,p.pose,fase.fase,fase.impacto):undefined;if(arma&&armaPose){arma.posar(armaPose);arma.grupo.visible=!p.caido;}modelo.posar({...p.pose,semArco:!!arma||p.pose.semArco||!modelo.mostraArco,...(armaPose?{armaMaos:armaPose.maos}:{})});arco.atualizar(p,modelo.biotipo);arco.grupo.visible=!arma&&modelo.mostraArco&&!p.caido;canvas.dataset.arma=tipoArma;canvas.dataset.arco=modelo.mostraArco?"equipado":"vazio";canvas.dataset.arcoPostura=arco.grupo.visible?(p.emMira?"mira":"transporte"):"oculto";canvas.dataset.flecha=String(arco.grupo.visible&&p.temFlecha);canvas.dataset.passada=p.pose.movimento?.pes.map(p=>p.elevacao.toFixed(3)).join(",")??"0,0";
    ator.position.x=p.deslocamento;ator.rotation.y=cmd.mov==="esquiva"?.16*Math.sin(tempo*5):0;palco.rotation.z=vista.current.angulo;
    if(cam.zoom!==vista.current.zoom){cam.zoom=vista.current.zoom;cam.updateProjectionMatrix();}
    canvas.dataset.movimento=cmd.mov;canvas.dataset.angulo=vista.current.angulo.toFixed(3);canvas.dataset.zoom=vista.current.zoom.toFixed(2);canvas.dataset.tempo=tempo.toFixed(3);
    render.render(c,cam);
   }
   frame=requestAnimationFrame(desenhar);
  }
  frame=requestAnimationFrame(desenhar);
  return ()=>{
   acabou=true;cancelAnimationFrame(frame);resize.disconnect();
   canvas.removeEventListener("webglcontextlost",perdeu);canvas.removeEventListener("webglcontextrestored",voltou);
   host.removeEventListener("pointerdown",inicio);host.removeEventListener("pointermove",arrastar);host.removeEventListener("pointerup",fim);host.removeEventListener("pointercancel",fim);host.removeEventListener("lostpointercapture",fim);host.removeEventListener("wheel",rolar);
   arma?.destruir();modelo.destruir();arco.destruir();g1.dispose();g2.dispose();pedra.dispose();degrau.dispose();aroGeo.dispose();aroMat.dispose();render.dispose();render.forceContextLoss();canvas.remove();
  };
 },[avatar,visualEquip,visualUp,visualCos]);
 return <div className="wd-avatar-visor">
  <div ref={area} className="wd-avatar-palco" role="img" aria-label="Avatar 3D articulado do Wilddraw">
   {sem3d&&cristaisFallback.length>0&&<div style={{position:"absolute",left:8,bottom:8,display:"flex",gap:6}}>{cristaisFallback.map((id,i)=>temArteFichaEventoWilddraw(id)?<ArteFichasEventoWilddraw key={id+i} id={id} size={44}/>:<ArteDiamantesWilddraw key={id+i} id={id} size={44}/>)}</div>}
   {sem3d&&<p className="wd-avatar-sem3d" role="status">Não foi possível abrir o visor 3D neste aparelho.{Object.keys(visualUp).length>0&&" Aprimoramentos equipados: "+Object.values(visualUp).map(v=>"+"+v?.nivel+(v?.encanto?" · "+v.encanto:"")+(v?.gemas.some(Boolean)?" · "+v.gemas.filter(Boolean).join(", "):"")).join(" / ")}</p>}
  </div>
  <div className="wd-avatar-acoes" role="group" aria-label="Giro e zoom do avatar">
   <button type="button" aria-label="Girar à esquerda" onClick={()=>girar(-Math.PI/6)}><RotateCcw aria-hidden/></button>
   <button type="button" aria-label="Girar à direita" onClick={()=>girar(Math.PI/6)}><RotateCw aria-hidden/></button>
   <button type="button" aria-label="Afastar avatar" onClick={()=>zoom(1/1.18)}><ZoomOut aria-hidden/></button>
   <button type="button" aria-label="Aproximar avatar" onClick={()=>zoom(1.18)}><ZoomIn aria-hidden/></button>
   <button type="button" aria-label="Visão inicial" onClick={restaurar}><Scan aria-hidden/></button>
   <button type="button" aria-label={pausado?"Retomar movimento":"Pausar movimento"} onClick={pausar}>{pausado?<Play aria-hidden/>:<Pause aria-hidden/>}</button>
  </div>
  <div className="wd-avatar-movimentos" role="group" aria-label="Movimentos do avatar">
   {MOVIMENTOS_VISOR_WILDDRAW.map(m=><button key={m.id} type="button" aria-pressed={mov===m.id} onClick={()=>selecionar(m.id)}>{m.id==="ataque"&&armaDaPecaWilddraw(visualEquip?.arco)!=="arco"?"Atacar":m.nome}</button>)}
  </div>
  <p className="wd-avatar-legenda">Arraste para girar · Use a roda do mouse ou dois dedos para aproximar.</p>
 </div>;
}

import * as T from "three";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {PERFIS_SEGREDO_WILDDRAW,type SegredoCapituloWilddraw} from "../../../../utils/games/segredoCapituloWilddraw.ts";
import {TRANSFORMACAO_WILDDRAW as tr,type MapaPartidaWilddraw} from "./mapaPartidaWilddraw";
function assentar(g:T.Group,mapa:MapaPartidaWilddraw,p:{x:number;y:number}){const y=mapa.solo(p.x,p.y);if(y===undefined)return false;g.position.set((p.x-tr.x)/tr.escala,y,(p.y-tr.y)/tr.escala);return true;}
export function montarSegredoBiomaWilddraw(e:EstadoLimiar,mapa:MapaPartidaWilddraw){
 const g=new T.Group(),s=e.segredoCapituloV1,p=PERFIS_SEGREDO_WILDDRAW[e.bioma];g.name="segredo-de-exploracao";if(!s||!p)return g;
 const objeto=new T.Group();objeto.name="entrada";if(!assentar(objeto,mapa,s))return g;g.add(objeto);
 const liga=new T.MeshStandardMaterial({color:p.material,roughness:.82,flatShading:true}),sombra=new T.MeshStandardMaterial({color:new T.Color(p.material).multiplyScalar(.48),roughness:.9}),borda=new T.MeshStandardMaterial({color:new T.Color(p.material).lerp(new T.Color("#efcd8c"),.36),roughness:.47,metalness:.3}),luz=new T.MeshStandardMaterial({color:p.cor,emissive:p.cor,emissiveIntensity:.55});
 const cobertura=new T.Group(),parte=new T.Group();objeto.add(cobertura,parte);
 function mesh(parent:T.Group,geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 for(let i=0;i<5;i++){const a=i*2.42;const pedra=mesh(cobertura,new T.DodecahedronGeometry(.10+(i%2)*.04,0),liga,Math.cos(a)*.13,.07,Math.sin(a)*.11);pedra.scale.set(1,.56,.86);pedra.rotation.y=a;}
 let tampa:T.Group|undefined,conteudo:T.Group|undefined;
 if(s.tipo==="bau"){
  mesh(parte,new T.BoxGeometry(.40,.075,.31),sombra,0,.04);
  for(const z of [-.126,.126])mesh(parte,new T.BoxGeometry(.36,.19,.034),liga,0,.15,z);
  for(const x of [-.164,.164])mesh(parte,new T.BoxGeometry(.032,.19,.28),liga,x,.15,0);
  for(const x of [-.13,.13])for(const z of [-.148,.148])mesh(parte,new T.BoxGeometry(.043,.20,.012),borda,x,.15,z);
  mesh(parte,new T.BoxGeometry(.078,.078,.022),luz,0,.19,.15);
  conteudo=new T.Group();parte.add(conteudo);const ouro=new T.MeshStandardMaterial({color:"#e8b44d",emissive:"#f1b344",emissiveIntensity:.46,metalness:.64,roughness:.36});
  for(let i=0;i<7;i++){const a=i*2.4,moeda=mesh(conteudo,new T.CylinderGeometry(.044,.044,.014,12),ouro,Math.cos(a)*.09,.12+i%3*.014,Math.sin(a)*.08);moeda.rotation.z=Math.sin(a)*.17;}
  mesh(conteudo,new T.OctahedronGeometry(.046),luz,0,.20,.02);
  tampa=new T.Group();tampa.position.set(0,.25,-.14);parte.add(tampa);mesh(tampa,new T.BoxGeometry(.38,.08,.30),liga,0,.025,.14);for(const x of [-.13,.13])mesh(tampa,new T.BoxGeometry(.04,.092,.31),borda,x,.03,.14);
 }else if(s.tipo==="pista"){
  mesh(parte,new T.BoxGeometry(.30,.065,.23),sombra,0,.03);const placa=mesh(parte,new T.BoxGeometry(.29,.35,.065),liga,0,.22);placa.rotation.x=-.16;for(let i=0;i<4;i++){const x=i%2===0?-.068:.066,y=.14+i*.049;mesh(parte,new T.BoxGeometry(.097,.014,.012),luz,x,y,.043);}
  mesh(parte,new T.OctahedronGeometry(.052),borda,0,.40,.015);
 }else{
  mesh(parte,new T.CylinderGeometry(.22,.27,.07,10),liga,0,.04);
  const disco=mesh(parte,new T.TorusGeometry(.19,.026,6,24),borda,0,.088);disco.rotation.x=-Math.PI/2;
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5;mesh(parte,new T.OctahedronGeometry(.056),luz,Math.cos(a)*.13,.11,Math.sin(a)*.13);}
  mesh(parte,new T.OctahedronGeometry(.105),liga,0,.22);
 }
 const halo=mesh(parte,new T.TorusGeometry(.30,.012,5,32),luz,0,.045);halo.rotation.x=-Math.PI/2;
 const indicador=new T.Mesh(new T.PlaneGeometry(.36,.035),new T.MeshBasicMaterial({color:p.cor,depthTest:false}));indicador.position.set(0,.57,0);indicador.renderOrder=7;parte.add(indicador);
 objeto.userData={cobertura,parte,halo,luz,tampa,conteudo,indicador};
 if(s.destino){const fim=new T.Group();fim.name="saida";if(assentar(fim,mapa,s.destino)){const r=mesh(fim,new T.TorusGeometry(.24,.027,6,24),luz,0,.042);r.rotation.x=-Math.PI/2;mesh(fim,new T.OctahedronGeometry(.091),liga,0,.10).scale.y=.55;g.add(fim);}}
 return g;
}
export function animarSegredoBiomaWilddraw(g:T.Group,s:SegredoCapituloWilddraw,t:number,cam:T.Camera){
 const o=g.getObjectByName("entrada"),fim=g.getObjectByName("saida");if(fim)fim.visible=s.aberto;if(!o)return;
 const {cobertura,parte,halo,luz,tampa,conteudo,indicador}=o.userData as {cobertura:T.Group;parte:T.Group;halo:T.Mesh;luz:T.MeshStandardMaterial;tampa?:T.Group;conteudo?:T.Group;indicador:T.Mesh};
 cobertura.visible=!s.revelado;parte.visible=s.revelado;halo.visible=!s.aberto;halo.scale.setScalar(1+.1*Math.sin(t*3.8));luz.emissiveIntensity=s.aberto?.15:.45+.23*Math.sin(t*4);
 if(tampa)tampa.rotation.x=s.aberto?-1.42:0;if(conteudo)conteudo.visible=s.aberto;
 indicador.visible=!s.aberto&&s.progresso>0;indicador.scale.x=Math.max(.001,s.progresso/60);indicador.quaternion.copy(parte.getWorldQuaternion(new T.Quaternion()).invert().multiply(cam.quaternion));
}
export function pintarSegredoBioma2dWilddraw(ctx:CanvasRenderingContext2D,e:EstadoLimiar,u:number,t:number){const s=e.segredoCapituloV1,p=PERFIS_SEGREDO_WILDDRAW[e.bioma];if(!s||!p)return;
 ctx.save();ctx.translate(s.x*u,s.y*u);ctx.scale(u,u);ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(0,.08,.39,.22,0,0,Math.PI*2);ctx.fill();
 if(!s.revelado){ctx.fillStyle=p.material;for(let i=0;i<5;i++){const a=i*2.42;ctx.beginPath();ctx.ellipse(Math.cos(a)*.17,Math.sin(a)*.11,.15,.083,a,0,Math.PI*2);ctx.fill();}ctx.restore();return;}
 ctx.strokeStyle=p.cor;ctx.lineWidth=.025;if(!s.aberto){ctx.beginPath();ctx.ellipse(0,.03,.46+.02*Math.sin(t*4),.28,0,0,Math.PI*2);ctx.stroke();}
 ctx.fillStyle=p.material;ctx.strokeStyle="#2b2b25";ctx.lineWidth=.035;
 if(s.tipo==="bau"){ctx.fillRect(-.31,-.29,.62,.31);ctx.strokeRect(-.31,-.29,.62,.31);ctx.fillStyle=p.cor;ctx.fillRect(-.055,-.18,.12,.10);ctx.fillStyle=p.material;ctx.beginPath();ctx.moveTo(-.32,-.29);ctx.lineTo(.32,-.29);ctx.lineTo(.26,s.aberto?-.57:-.39);ctx.lineTo(-.26,s.aberto?-.57:-.39);ctx.closePath();ctx.fill();ctx.stroke();}
 else if(s.tipo==="pista"){ctx.fillRect(-.22,-.55,.44,.56);ctx.strokeRect(-.22,-.55,.44,.56);ctx.strokeStyle=p.cor;for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(-.14,-.45+i*.095);ctx.lineTo(.13,-.45+i*.095);ctx.stroke();}}
 else{ctx.beginPath();ctx.ellipse(0,0,.33,.2,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=p.cor;ctx.beginPath();ctx.moveTo(0,-.3);ctx.lineTo(.15,-.08);ctx.lineTo(0,.14);ctx.lineTo(-.15,-.08);ctx.closePath();ctx.stroke();}
 if(s.progresso&&!s.aberto){ctx.fillStyle="#15221b";ctx.fillRect(-.36,-.66,.72,.06);ctx.fillStyle=p.cor;ctx.fillRect(-.36,-.66,.72*s.progresso/60,.06);}ctx.restore();if(s.aberto&&s.destino){ctx.save();ctx.strokeStyle=p.cor;ctx.lineWidth=Math.max(1,u*.04);ctx.beginPath();ctx.ellipse(s.destino.x*u,s.destino.y*u,.36*u,.22*u,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
}

import {nomesEstruturasWilddraw} from "../../../../utils/games/destruicaoWilddraw.ts";
import * as T from "three";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {perfisObjetosWilddraw,type ObjetoBiomaWilddraw} from "../../../../utils/games/objetosBiomaWilddraw.ts";
import type {MapaPartidaWilddraw} from "./mapaPartidaWilddraw";
import {TRANSFORMACAO_WILDDRAW as tr} from "./mapaPartidaWilddraw";

function criarModelo(o:ObjetoBiomaWilddraw,p:typeof perfisObjetosWilddraw[string]){
 const g=new T.Group(), corpo=new T.Group();g.add(corpo);
 const base=new T.MeshStandardMaterial({color:p.cor,emissive:p.cor,emissiveIntensity:.12,roughness:p.forma==="cristal"?.29:.82,metalness:p.forma==="metal"?.57:.05,flatShading:true});
 const borda=new T.MeshStandardMaterial({color:new T.Color(p.cor).lerp(new T.Color("#f1d6a2"),.39),roughness:.58,emissive:p.cor,emissiveIntensity:.12});
 const luz=new T.MeshStandardMaterial({color:p.luz,emissive:p.luz,emissiveIntensity:.72,roughness:.4});
 const escura=new T.MeshStandardMaterial({color:new T.Color(p.cor).multiplyScalar(.44),roughness:.91});
 function mesh(geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;corpo.add(m);return m;}
 const cilindro=(r1:number,r2:number,h:number,n:number,mat:T.Material,y:number)=>mesh(new T.CylinderGeometry(r1,r2,h,n),mat,0,y);
 cilindro(.24,.3,.075,8,escura,.025);
 if(o.tipo==="urna"){
  if(p.forma==="madeira"||p.forma==="metal"){mesh(new T.BoxGeometry(.39,.30,.29),base,0,.19);mesh(new T.CylinderGeometry(.20,.20,.29,8,1,false,0,Math.PI),borda,0,.32).rotation.z=Math.PI/2;for(const x of [-.145,.145])mesh(new T.BoxGeometry(.045,.32,.306),escura,x,.19);mesh(new T.BoxGeometry(.075,.089,.025),luz,0,.22,.157);}
  else if(p.forma==="cristal"){const a=mesh(new T.DodecahedronGeometry(.22,0),base,0,.26);a.scale.set(.82,1.45,.82);mesh(new T.OctahedronGeometry(.079),luz,0,.46);}
  else if(p.forma==="coral"||p.forma==="fungo"){cilindro(.11,.15,.24,10,base,.18);const cap=mesh(new T.SphereGeometry(.21,12,7,0,Math.PI*2,0,Math.PI*.63),borda,0,.32);cap.scale.set(1,.63,1);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;mesh(new T.SphereGeometry(.035,6,4),luz,Math.cos(a)*.14,.42,Math.sin(a)*.14);}}
  else if(p.forma==="osso"){cilindro(.16,.2,.27,7,base,.19);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;mesh(new T.CapsuleGeometry(.025,.24,2,5),borda,Math.cos(a)*.16,.21,Math.sin(a)*.16);}cilindro(.13,.19,.065,7,escura,.37);}
  else{cilindro(.19,.13,.20,9,base,.20);cilindro(.14,.19,.11,9,base,.355);cilindro(.19,.16,.04,9,borda,.425);for(let i=0;i<6;i++){const a=i*Math.PI/3;mesh(new T.BoxGeometry(.042,.21,.036),borda,Math.cos(a)*.163,.26,Math.sin(a)*.163).rotation.y=-a;}}
 }else if(o.tipo==="altar"){
  cilindro(.21,.26,.08,8,borda,.115);cilindro(.14,.18,.25,6,base,.265);cilindro(.23,.14,.08,8,borda,.43);
  if(p.forma==="madeira"||p.forma==="fungo"||p.forma==="coral"){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const m=mesh(new T.CapsuleGeometry(.035,.22,3,5),base,Math.cos(a)*.10,.54,Math.sin(a)*.10);m.rotation.z=Math.cos(a)*.6;m.rotation.x=Math.sin(a)*.6;}}
  else{mesh(new T.OctahedronGeometry(.13),luz,0,.59);for(let i=0;i<4;i++){const a=i*Math.PI/2;mesh(new T.BoxGeometry(.055,.20,.055),borda,Math.cos(a)*.16,.54,Math.sin(a)*.16);}}
  mesh(new T.SphereGeometry(.055,10,8),luz,0,.64);
 }else{
  const pedra=o.tipo==="saida"?.75:1;
  for(const l of [-1,1]){mesh(new T.BoxGeometry(.10,.45*pedra,.14),base,l*.21,.29*pedra);mesh(new T.BoxGeometry(.13,.04,.17),borda,l*.21,.52*pedra);}
  const arco=mesh(new T.TorusGeometry(.21,.042,6,16,Math.PI),borda,0,.50*pedra);arco.scale.y=pedra;
  const miolo=mesh(new T.CircleGeometry(.18,24),luz,0,.43*pedra,.015);miolo.scale.y=.98*pedra;miolo.material=luz.clone();(miolo.material as T.MeshStandardMaterial).transparent=true;(miolo.material as T.MeshStandardMaterial).opacity=.46;(miolo.material as T.MeshStandardMaterial).side=T.DoubleSide;
  mesh(new T.OctahedronGeometry(.065),luz,0,.74*pedra);
  const portalRim=mesh(new T.TorusGeometry(.21,.014,6,24,Math.PI),luz,0,.50*pedra,.04);portalRim.scale.y=pedra;
  for(const l of [-1,1]){mesh(new T.BoxGeometry(.035,.34*pedra,.023),luz,l*.21,.32*pedra,.08);mesh(new T.OctahedronGeometry(.055),borda,l*.23,.13,.06);}

 }
 corpo.scale.y=o.tipo==="urna"?1.3:o.tipo==="altar"?1.45:1.65;
 const anel=mesh(new T.TorusGeometry(.32,.018,5,32),luz,0,.039);anel.rotation.x=-Math.PI/2;
 const fundo=new T.Mesh(new T.PlaneGeometry(.42,.052),new T.MeshBasicMaterial({color:"#1c2526",depthTest:false}));fundo.position.set(0,.82,.01);fundo.renderOrder=7;g.add(fundo);
 const barra=new T.Mesh(new T.PlaneGeometry(.40,.033),new T.MeshBasicMaterial({color:p.luz,depthTest:false}));barra.position.set(0,.82,.02);barra.renderOrder=8;g.add(barra);
 fundo.position.y=barra.position.y=o.tipo==="urna"?.69:o.tipo==="altar"?1.05:1.31;g.userData={corpo,anel,fundo,barra};return g;
}
/** Estruturas destrutíveis compartilham o solo e o material local, sem malha flutuante. */
function criarEstrutura(e:EstadoLimiar,p:typeof perfisObjetosWilddraw[string]){
 const g=new T.Group(),emPe=new T.Group(),destrocos=new T.Group();g.add(emPe,destrocos);
 const mat=new T.MeshStandardMaterial({color:p.cor,roughness:p.forma==="cristal"?.32:.82,metalness:p.forma==="metal"?.62:.08,flatShading:true});
 const escuro=new T.MeshStandardMaterial({color:new T.Color(p.cor).multiplyScalar(.46),roughness:.93});
 const detalhe=new T.MeshStandardMaterial({color:new T.Color(p.cor).lerp(new T.Color(p.luz),.38),roughness:.62,flatShading:true});
 const claro=new T.MeshStandardMaterial({color:p.luz,emissive:p.luz,emissiveIntensity:.16,roughness:.51});
 const add=(grupo:T.Group,geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number)=>{const v=new T.Mesh(geo,m);v.position.set(x,y,z);v.castShadow=v.receiveShadow=true;grupo.add(v);return v;};
 const base=add(emPe,new T.CylinderGeometry(.32,.38,.12,9),escuro,0,.06,0);base.scale.z=.88;
 const id=Object.keys(nomesEstruturasWilddraw).indexOf(e.bioma),v=(id%3)*.085;
 if(p.forma==="madeira"||p.forma==="osso"){for(let i=0;i<4;i++){const x=(i-1.5)*.17,h=.54+v+(i%2)*.14;const m=add(emPe,new T.CylinderGeometry(.055,.085,h,7),i%2?mat:detalhe,x,h/2+.06,(i%2)*.05);m.rotation.z=(i-1.5)*.10;}for(const y of [.22,.42])add(emPe,new T.BoxGeometry(.63,.045,.085),escuro,0,y,.055).rotation.z=.08*(id%2?1:-1);}
 else if(p.forma==="cristal"){for(let i=0;i<5;i++){const a=i*Math.PI*2/5,r=i===0?0:.20,h=.26+v+(i===0?.31:.04*(i%3));const m=add(emPe,new T.ConeGeometry(.15,h*2,5),i%2?detalhe:mat,Math.sin(a)*r,h,Math.cos(a)*r);m.rotation.z=Math.sin(a)*.20;}}
 else if(p.forma==="metal"){for(let i=0;i<3;i++)add(emPe,new T.BoxGeometry(.19,.63+v,.22),mat,(i-1)*.20,.40,0).rotation.z=(i-1)*.08;for(const y of [.18,.55])add(emPe,new T.BoxGeometry(.68,.065,.29),detalhe,0,y,0);for(let i=0;i<4;i++)add(emPe,new T.CylinderGeometry(.033,.033,.028,8),claro,(i-1.5)*.16,.43,.17).rotation.x=Math.PI/2;}
 else if(p.forma==="fungo"||p.forma==="coral"){for(let i=0;i<5;i++){const a=i*Math.PI*2/5,h=.25+v+(i%3)*.08,x=Math.cos(a)*.20,z=Math.sin(a)*.20;const m=add(emPe,new T.CapsuleGeometry(.083,h,3,7),mat,x,h*.65+.10,z);m.rotation.z=-Math.cos(a)*.31;m.rotation.x=Math.sin(a)*.31;const topo=add(emPe,new T.DodecahedronGeometry(.12,0),detalhe,x*1.15,h+.16,z*1.15);topo.scale.y=p.forma==="fungo"?.48:1.25;}}
 else{for(let i=0;i<4;i++){const m=add(emPe,new T.DodecahedronGeometry(.26,0),i%2?detalhe:mat,Math.sin(i*2.4)*.19,.22+(i%2)*.31+v*.5,Math.cos(i*2.4)*.14);m.scale.set(.9,.94+v,1);m.rotation.set(i*.31,i*.53,i*.22);}}
 const rachaduras=new T.Group();emPe.add(rachaduras);for(let i=0;i<4;i++){const q=add(rachaduras,new T.BoxGeometry(.026,.16,.034),escuro,-.06+.08*(i%2),.22+i*.12,.17);q.rotation.z=(i%2?1:-1)*.85;}
 for(let i=0;i<8;i++){const a=i*2.399,r=.12+(i%4)*.105;const m=add(destrocos,new T.DodecahedronGeometry(.082+(i%3)*.014,0),i%2?detalhe:mat,Math.cos(a)*r,.067,Math.sin(a)*r);m.scale.set(1.2,.6,.83);m.rotation.y=a;m.userData={r,a};}
 destrocos.visible=false;
 const barra=new T.Mesh(new T.PlaneGeometry(.68,.038),new T.MeshBasicMaterial({color:p.luz,depthTest:false})),fundo=new T.Mesh(new T.PlaneGeometry(.70,.055),new T.MeshBasicMaterial({color:"#202626",depthTest:false}));barra.position.set(0,1.02,.012);fundo.position.set(0,1.02,0);barra.renderOrder=8;fundo.renderOrder=7;g.add(barra,fundo);
 g.name="estrutura";g.userData={emPe,destrocos,rachaduras,barra,fundo};return g;
}
function animarEstrutura(g:T.Group,e:EstadoLimiar,camera:T.Camera){
 const o=e.destruicaoV1?.estrutura,n=g.getObjectByName("estrutura");if(!o||!n)return;
 const {emPe,destrocos,rachaduras,barra,fundo}=n.userData,fr=o.hp/o.max,quebrou=o.hp===0,queda=quebrou?Math.max(0,Math.min(1,(e.passo-(o.quebradaEm??e.passo))/14)):0;
 emPe.visible=!quebrou||queda<1;emPe.scale.y=quebrou?Math.max(.02,1-queda*queda):1;emPe.rotation.z=quebrou?queda*.32:0;destrocos.visible=quebrou;rachaduras.visible=fr<.78;rachaduras.children.forEach((m:T.Object3D,i:number)=>m.visible=fr<.79-i*.15);
 for(const m of destrocos.children){const {r,a}=m.userData;const dispersao=Math.min(1,queda*2);m.position.x=Math.cos(a)*r*dispersao;m.position.z=Math.sin(a)*r*dispersao;m.position.y=.067+Math.sin(Math.PI*queda)*(.06+r*.12);}
 barra.visible=fundo.visible=!quebrou;barra.scale.x=Math.max(.001,fr);barra.position.x=-(1-fr)*.34;const local=n.getWorldQuaternion(new T.Quaternion()).invert().multiply(camera.quaternion);barra.quaternion.copy(local);fundo.quaternion.copy(local);
}
export function montarObjetosBiomaWilddraw(e:EstadoLimiar,mapa:MapaPartidaWilddraw){
 const grupo=new T.Group(),p=perfisObjetosWilddraw[e.bioma];grupo.name="objetos-interativos-wilddraw";if(!p)return grupo;
 for(const o of e.objetosBiomaV1?.objetos??[]){const y=mapa.solo(o.x,o.y);if(y===undefined)continue;const g=criarModelo(o,p);g.name=String(o.id);g.position.set((o.x-tr.x)/tr.escala,y,(o.y-tr.y)/tr.escala);grupo.add(g);}const estrutura=e.destruicaoV1?.estrutura;if(estrutura){const g=criarEstrutura(e,p),y=mapa.solo(estrutura.x,estrutura.y);if(y!==undefined){g.position.set((estrutura.x-tr.x)/tr.escala,y,(estrutura.y-tr.y)/tr.escala);grupo.add(g);}}return grupo;
}
export function animarObjetosBiomaWilddraw(g:T.Group,e:EstadoLimiar,t:number,camera:T.Camera){
 for(const o of e.objetosBiomaV1?.objetos??[]){const n=g.getObjectByName(String(o.id));if(!n)continue;n.visible=!o.usado;const {anel,barra,fundo}=n.userData as {anel:T.Mesh;barra:T.Mesh;fundo:T.Mesh};anel.scale.setScalar(1+.07*Math.sin(t*4+o.id));const valor=o.tipo==="urna"?o.hp/o.max:o.progresso/60;barra.visible=fundo.visible=o.tipo==="urna"?o.hp<o.max:o.progresso>0;barra.scale.x=Math.max(.001,valor);barra.position.x=-(1-valor)*.2;const local=n.getWorldQuaternion(new T.Quaternion()).invert().multiply(camera.quaternion);barra.quaternion.copy(local);fundo.quaternion.copy(local);}
 animarEstrutura(g,e,camera);
}
export function pintarObjetosBioma2dWilddraw(ctx:CanvasRenderingContext2D,e:EstadoLimiar,u:number,t:number){
 const p=perfisObjetosWilddraw[e.bioma];if(!p)return;
 pintarEstrutura2d(ctx,e,u,p);
 for(const o of e.objetosBiomaV1?.objetos??[]){if(o.usado)continue;ctx.save();ctx.translate(o.x*u,o.y*u);ctx.scale(u,u);ctx.fillStyle="#0006";ctx.beginPath();ctx.ellipse(0,.09,.49,.27,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle=p.luz;ctx.lineWidth=.032;ctx.beginPath();ctx.ellipse(0,.04,.48+.025*Math.sin(t*4),.31,0,0,Math.PI*2);ctx.stroke();
 const grad=ctx.createLinearGradient(-.3,-.6,.3,0);grad.addColorStop(0,p.luz);grad.addColorStop(.42,p.cor);grad.addColorStop(1,"#242526");ctx.fillStyle=grad;ctx.strokeStyle="#202626";ctx.lineWidth=.03;
 if(o.tipo==="urna"){ctx.beginPath();if(p.forma==="cristal"){ctx.moveTo(0,-.64);ctx.lineTo(.30,-.31);ctx.lineTo(.18,0);ctx.lineTo(-.18,0);ctx.lineTo(-.30,-.31);}else if(p.forma==="madeira"||p.forma==="metal"){ctx.roundRect(-.32,-.47,.64,.46,.08);}else{ctx.ellipse(0,-.28,.27,.34,0,0,Math.PI*2);}ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle=p.luz;ctx.beginPath();ctx.moveTo(-.19,-.34);ctx.lineTo(.19,-.34);ctx.stroke();}
 else if(o.tipo==="altar"){ctx.fillRect(-.23,-.4,.46,.41);ctx.beginPath();ctx.moveTo(0,-.83);ctx.lineTo(.22,-.51);ctx.lineTo(0,-.31);ctx.lineTo(-.22,-.51);ctx.closePath();ctx.fill();ctx.stroke();}
 else{ctx.lineWidth=.13;ctx.strokeStyle=p.cor;ctx.beginPath();ctx.moveTo(-.32,0);ctx.lineTo(-.32,-.43);ctx.arc(0,-.43,.32,Math.PI,0);ctx.lineTo(.32,0);ctx.stroke();ctx.fillStyle=p.luz+"88";ctx.fill();}
 const valor=o.tipo==="urna"?o.hp/o.max:o.progresso/60;if(o.tipo==="urna"?o.hp<o.max:o.progresso>0){ctx.fillStyle="#1c2526";ctx.fillRect(-.35,-.95,.7,.07);ctx.fillStyle=p.luz;ctx.fillRect(-.34,-.94,.68*valor,.05);}ctx.restore();}
}

function pintarEstrutura2d(ctx:CanvasRenderingContext2D,e:EstadoLimiar,u:number,p:typeof perfisObjetosWilddraw[string]){
 const o=e.destruicaoV1?.estrutura;if(!o)return;ctx.save();ctx.translate(o.x*u,o.y*u);ctx.scale(u,u);
 const fr=o.hp/o.max,queda=o.hp===0?Math.min(1,Math.max(0,(e.passo-(o.quebradaEm??e.passo))/14)):0;
 ctx.fillStyle="#0005";ctx.beginPath();ctx.ellipse(0,.09,.51,.26,0,0,Math.PI*2);ctx.fill();
 const grad=ctx.createLinearGradient(-.35,-.65,.35,.04);grad.addColorStop(0,p.luz);grad.addColorStop(.42,p.cor);grad.addColorStop(1,"#302c29");ctx.fillStyle=grad;ctx.strokeStyle="#292826";ctx.lineWidth=.024;
 if(o.hp>0||queda<1){ctx.save();ctx.scale(1,Math.max(.02,1-queda*queda));
 const mat=p.forma;if(mat==="madeira"||mat==="osso"){for(let i=0;i<4;i++){ctx.beginPath();ctx.roundRect(-.36+i*.18,-.66-(i%2)*.12,.15,.67+(i%2)*.12,.055);ctx.fill();ctx.stroke();}ctx.fillRect(-.39,-.41,.78,.075);}
 else if(mat==="metal"){for(let i=0;i<3;i++){ctx.fillRect(-.38+i*.25,-.70,.23,.70);ctx.strokeRect(-.38+i*.25,-.70,.23,.70);}ctx.fillRect(-.42,-.55,.84,.09);ctx.fillRect(-.42,-.19,.84,.09);}
 else{for(let i=0;i<4;i++){const x=-.34+i*.21,h=.45+(i%2)*.29;ctx.beginPath();ctx.moveTo(x-.13,0);ctx.lineTo(x-.15,-h*.58);ctx.lineTo(x,-h);ctx.lineTo(x+.13,-h*.4);ctx.lineTo(x+.16,0);ctx.closePath();ctx.fill();ctx.stroke();}}
 if(fr<.78){ctx.strokeStyle="#241f1d";ctx.lineWidth=.041;ctx.beginPath();ctx.moveTo(-.09,-.60);ctx.lineTo(.02,-.42);ctx.lineTo(-.07,-.29);ctx.lineTo(.10,-.14);ctx.stroke();}ctx.restore();}
 if(o.hp===0){for(let i=0;i<8;i++){const a=i*2.399,r=(.12+(i%4)*.105)*Math.min(1,queda*2),x=Math.cos(a)*r,y=Math.sin(a)*r*.7;ctx.beginPath();ctx.moveTo(x-.11,y);ctx.lineTo(x-.05,y-.11);ctx.lineTo(x+.10,y-.09);ctx.lineTo(x+.08,y+.05);ctx.closePath();ctx.fill();ctx.stroke();}}
 else{ctx.fillStyle="#222b2a";ctx.fillRect(-.43,-.98,.86,.07);ctx.fillStyle=p.luz;ctx.fillRect(-.42,-.97,.84*fr,.05);}
 ctx.restore();
}

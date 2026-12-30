import * as T from "three";
import {criarModeloArmaFantasiaWilddraw} from "./modelosArmasFantasiaWilddraw.ts";
import {MODELOS_NOVOS_ARMAS_WILDDRAW,perfilArmaWilddraw,type ArmaFantasiaWilddraw,type ModeloArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import type {PoseArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";
import {FASES_ARMAS_WILDDRAW} from "./ataqueArmaWilddraw.ts";
type P=[number,number,number];
export type PoseArmaJogavelWilddraw={maos:{direita:P;esquerda?:P};rotacao:P;impulso:number};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** A pegada do modelo coincide com a posição usada pelo esqueleto, também em movimento. */
// Deslocamentos de punho e rotação relativa ao transporte. Cada gesto tem
// antecipação, contato e seguimento próprios; a recuperação retorna ao repouso.
type Chave=[P,P];
const neutro:Chave=[[0,0,0],[0,0,0]];
const gestos:Readonly<Record<ArmaFantasiaWilddraw,readonly [Chave,Chave,Chave]>>={
 arco:[neutro,neutro,neutro],
 besta:[[[-.06,0,.04],[.08,0,.08]],[[.10,0,.015],[0,0,0]],[[-.045,0,.055],[0,.14,-.09]]],
 cajado:[[[-.05,.035,.14],[.23,.31,-.35]],[[.12,.01,.04],[0,-.22,-.16]],[[.07,-.02,-.025],[-.17,-.07,.20]]],
 varinha:[[[-.045,-.03,.06],[.08,.32,-.32]],[[.11,.03,.05],[0,-.50,.32]],[[.03,-.04,.015],[.24,-.18,-.23]]],
 funda:[[[-.06,.05,.11],[-.30,.47,-.70]],[[.13,.025,.025],[0,-.38,.50]],[[.03,-.05,-.025],[.28,-.23,.87]]],
 arremesso:[[[-.10,-.025,.12],[.25,.40,-.24]],[[.15,.025,.03],[0,-.55,.10]],[[.07,.055,-.04],[-.20,-.45,.35]]],
 adaga:[[[-.09,0,.035],[.03,.19,-.10]],[[.16,.025,.01],[0,-.68,0]],[[.08,.01,-.02],[.07,-.38,.12]]],
 "espada-curta":[[[-.04,-.08,.09],[.16,.23,-.86]],[[.12,.045,.035],[.08,-.55,.33]],[[.02,.07,.015],[-.10,-.34,.72]]],
 "espada-pesada":[[[-.04,.025,.22],[-.15,.79,-.18]],[[.13,.01,.015],[.12,-.73,.09]],[[.09,.02,-.08],[.18,-.42,.15]]],
 machado:[[[-.06,-.065,.14],[.12,.64,-.57]],[[.12,.03,.025],[-.07,-.65,.24]],[[.03,.065,-.045],[-.17,-.32,.53]]],
 "machado-pesado":[[[-.10,-.07,.19],[.08,.58,-.84]],[[.13,.015,.045],[.04,-.65,.17]],[[.02,.09,-.045],[-.18,-.35,.68]]],
 martelo:[[[-.045,-.015,.16],[-.09,.51,-.26]],[[.13,.015,-.025],[.12,-.65,.15]],[[.07,.04,-.075],[.18,-.24,.27]]],
 "martelo-pesado":[[[-.045,.015,.24],[-.12,.70,-.12]],[[.14,.015,-.04],[.13,-.81,.12]],[[.07,.035,-.09],[.20,-.38,.25]]],
 lanca:[[[-.12,.015,.045],[0,.18,-.04]],[[.17,.005,.018],[0,-.96,0]],[[.09,0,.015],[0,-.53,.03]]],
};
function interpolar(a:Chave,b:Chave,t:number):Chave{const v=clamp(t),k=v*v*(3-2*v);return a.map((p,i)=>p.map((x,j)=>x+(b[i][j]-x)*k) as P) as Chave;}
export function gestoArmaWilddraw(arma:ArmaFantasiaWilddraw,fase:number,impacto=FASES_ARMAS_WILDDRAW[arma].preparo):Chave{
 const f=clamp(fase),i=Math.max(.12,Math.min(.83,impacto)),pre=i*.69,pos=i+(1-i)*.28,[a,b,c]=gestos[arma];
 if(f<=pre)return interpolar(neutro,a,f/pre);
 if(f<=i)return interpolar(a,b,(f-pre)/(i-pre));
 if(f<=pos)return interpolar(b,c,(f-i)/(pos-i));
 return interpolar(c,neutro,(f-pos)/(1-pos));
}
export function poseArmaJogavelWilddraw(arma:ArmaFantasiaWilddraw,p:PoseArqueiroWilddraw,fase:number,impacto=FASES_ARMAS_WILDDRAW[arma].preparo,abaixar=0):PoseArmaJogavelWilddraw{
 const perfil=perfilArmaWilddraw(arma),[v,r]=gestoArmaWilddraw(arma,fase,impacto),z=p.z+(p.reacao?.altura??0),passo=(p.movimento?.f??p.f)*(p.movimento?.intensidade??0),pux=p.movimento?.pesoX??0;
 const corpo=perfil.classe==="corpo a corpo",magia=perfil.classe==="magia",altura=corpo?.34:.39;
 const direita:P=[(corpo?.26:arma==="besta"?.24:.27)+v[0]+pux,-.15+v[1],altura+z+(magia?.10:0)+v[2]+passo*.018];
 const base:P=arma==="besta"?[0,0,0]:magia?[.12,arma==="varinha"?1.04:.31,0]:corpo?[0,perfil.duasMaos?1.03:.74,0]:[0,1.04,0];
 const rotacao:P=base.map((x,i)=>x+r[i]) as P;const baixar=clamp(abaixar);direita[0]-=.17*baixar;direita[1]-=.055*baixar;direita[2]-=.13*baixar;rotacao[1]+=1.05*baixar;rotacao[2]-=.31*baixar;
 const apoio:P=arma==="besta"?[.22,0,-.036]:arma==="cajado"?[0,0,-.19]:[0,0,-.15];
 const esquerda:P|undefined=perfil.duasMaos?new T.Vector3(...apoio).applyEuler(new T.Euler(...rotacao)).add(new T.Vector3(...direita)).toArray() as P:undefined;
 return {maos:{direita,...(esquerda?{esquerda}:{})},rotacao,impulso:Math.hypot(...v)};
}
function haste(raio1:number,raio2:number,h:number,z:number,n=9){const g=new T.CylinderGeometry(raio1,raio2,h,n);g.rotateX(Math.PI/2);g.translate(0,0,z);return g;}
function lamina(pts:readonly [number,number][],prof=.027){const s=new T.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,z):s.moveTo(x,z));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:prof,bevelEnabled:true,bevelThickness:.005,bevelSize:.006,bevelSegments:1,steps:1,curveSegments:8});g.rotateX(Math.PI/2);g.translate(0,prof/2,0);return g;}
function modeloNovo(tipo:ArmaFantasiaWilddraw){
 const g=new T.Group(),metal=new T.MeshStandardMaterial({color:"#9faeb5",metalness:.62,roughness:.43,flatShading:true}),claro=new T.MeshStandardMaterial({color:"#e2d9b7",metalness:.42,roughness:.4}),madeira=new T.MeshStandardMaterial({color:tipo==="varinha"?"#6f536b":"#785439",roughness:.8}),couro=new T.MeshStandardMaterial({color:"#422e2a",roughness:.88}),gema=new T.MeshStandardMaterial({color:tipo==="varinha"?"#caa0ff":"#a5d8b6",emissive:tipo==="varinha"?"#9d59e8":"#559e85",emissiveIntensity:.33,roughness:.32,metalness:.12});
 function mesh(geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);m.castShadow=true;return m;}
 function empunhadura(l=.19,r=.035){mesh(haste(r,r*.94,l,-l*.31,10),madeira);for(let i=0;i<5;i++)mesh(haste(r*1.05,r*1.05,.012,-l*.68+i*l*.18,10),couro);mesh(new T.SphereGeometry(r*1.05,9,6),claro,0,0,-l*.89);}
 if(tipo==="varinha"){empunhadura(.22,.026);mesh(haste(.018,.030,.33,.13,8),madeira);for(let i=0;i<3;i++){const q=mesh(new T.TorusGeometry(.027+i*.006,.006,5,12),claro,0,0,.22+i*.036);q.rotation.z=i*.3;}mesh(new T.OctahedronGeometry(.069),gema,0,0,.35).scale.z=1.45;for(const x of [-.045,.045])mesh(lamina([[0,.22],[x*.9,.30],[x,.37],[0,.32]],.012),metal);}
 else if(tipo==="funda"){empunhadura(.21,.035);for(const l of [-1,1]){const s=mesh(haste(.025,.032,.26,.11,8),madeira,l*.07,0,.02);s.rotation.y=l*.47;const q=mesh(new T.CapsuleGeometry(.012,.23,3,6),couro,l*.07,0,.25);q.rotation.y=-l*.30;}mesh(new T.SphereGeometry(.053,10,7),metal,0,0,.22);mesh(new T.TorusGeometry(.055,.012,6,12),claro,0,0,.23);}
 else if(tipo==="arremesso"||tipo==="adaga"||tipo==="espada-pesada"||tipo==="lanca"){
  const pesada=tipo==="espada-pesada",lanca=tipo==="lanca",adaga=tipo==="adaga"||tipo==="arremesso",l=lanca?.84:pesada?.68:adaga?.31:.46;
  empunhadura(lanca?.50:pesada?.25:.15,lanca?.032:pesada?.039:.028);
  if(lanca){mesh(haste(.028,.033,.57,.22,9),madeira);mesh(lamina([[0,.49],[-.062,.57],[-.033,.69],[0,l],[.033,.69],[.062,.57]],.023),metal);mesh(haste(.038,.04,.06,.49,10),claro);}
  else{const w=pesada?.070:.034;mesh(lamina([[-w,.02],[-w,l*.68],[0,l],[w,l*.68],[w,.02]],pesada?.04:.022),metal);mesh(lamina([[0,.04],[-.009,l*.67],[0,l*.95],[.009,l*.67]],.012),claro);mesh(lamina([[-w*1.9,.01],[-w*1.2,-.025],[0,-.01],[w*1.2,-.025],[w*1.9,.01],[w*1.4,.035],[-w*1.4,.035]],.026),claro);mesh(new T.OctahedronGeometry(pesada?.035:.023),gema,0,.022,.025);}
 }else if(tipo==="machado"||tipo==="machado-pesado"){
  const pesada=tipo==="machado-pesado",l=pesada?.74:.48,w=pesada?.20:.145;
  empunhadura(pesada?.33:.18,.034);mesh(haste(.027,.033,l*.79,l*.36,9),madeira);mesh(lamina([[0,l*.60],[w*.48,l*.58],[w,l*.78],[w*.84,l*1.01],[w*.32,l*.93],[0,l*.87]],.053),metal);
  if(pesada)mesh(lamina([[0,l*.60],[-w*.48,l*.58],[-w,l*.78],[-w*.84,l*1.01],[-w*.32,l*.93],[0,l*.87]],.053),metal);
  mesh(haste(.049,.049,.10,l*.73,8),claro);mesh(new T.OctahedronGeometry(.038),gema,0,.041,l*.73);
 }else{
  const pesada=tipo==="martelo-pesado",l=pesada?.67:.44,w=pesada?.25:.17;
  empunhadura(pesada?.31:.18,.038);mesh(haste(.029,.037,l*.78,l*.35,10),madeira);mesh(new T.BoxGeometry(w,.105,.13),metal,0,0,l*.86);for(const x of [-w*.49,w*.49])mesh(new T.BoxGeometry(.047,.132,.148),claro,x,0,l*.86);mesh(new T.BoxGeometry(.085,.123,.137),couro,0,0,l*.86);mesh(new T.OctahedronGeometry(.036),gema,0,.077,l*.86);
 }
 return {grupo:g,destruir(){g.removeFromParent();g.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose();});for(const m of [metal,claro,madeira,couro,gema])m.dispose();}};
}
export function criarArmaJogavelWilddraw(tipo:ArmaFantasiaWilddraw){
 const base=MODELOS_NOVOS_ARMAS_WILDDRAW.includes(tipo as ModeloArmaFantasiaWilddraw)?criarModeloArmaFantasiaWilddraw(tipo as ModeloArmaFantasiaWilddraw):modeloNovo(tipo);
 return {grupo:base.grupo,posar(p:PoseArmaJogavelWilddraw){base.grupo.position.set(...p.maos.direita);base.grupo.rotation.set(...p.rotacao);},destruir(){base.destruir();}};
}
export function pintarArmaJogavel2dWilddraw(ctx:CanvasRenderingContext2D,arma:ArmaFantasiaWilddraw,u:number,fase:number,impacto=FASES_ARMAS_WILDDRAW[arma].preparo,abaixar=0){
 const p=perfilArmaWilddraw(arma),[v,r]=gestoArmaWilddraw(arma,fase,impacto);ctx.save();ctx.translate((.30+v[0]-.18*abaixar)*u,(-.11-v[2]*.6-v[1]+.13*abaixar)*u);ctx.scale(u,u);ctx.rotate(r[2]+r[1]*.55+.80*abaixar+(p.classe==="corpo a corpo"?-.3:0));ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#e7d09b";ctx.lineWidth=.035;ctx.fillStyle="#815935";
 if(arma==="besta"){ctx.fillRect(-.18,-.055,.52,.11);ctx.beginPath();ctx.moveTo(.20,-.30);ctx.quadraticCurveTo(.06,0,.20,.30);ctx.stroke();ctx.beginPath();ctx.moveTo(.20,-.30);ctx.lineTo(-.08,0);ctx.lineTo(.20,.30);ctx.stroke();}
 else if(arma==="funda"){ctx.fillRect(-.16,-.04,.32,.08);ctx.beginPath();ctx.moveTo(.12,0);ctx.lineTo(.30,-.16);ctx.moveTo(.12,0);ctx.lineTo(.30,.16);ctx.stroke();ctx.beginPath();ctx.moveTo(.30,-.16);ctx.lineTo(.20,0);ctx.lineTo(.30,.16);ctx.stroke();}
 else if(p.classe==="magia"){ctx.fillRect(-.12,-.04,arma==="cajado"?.56:.31,.08);ctx.fillStyle=arma==="cajado"?"#abdbff":"#d9acff";ctx.beginPath();ctx.ellipse(arma==="cajado"?.45:.22,0,.085,.075,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
 else{const l=arma==="lanca"?.64:p.duasMaos?.58:arma==="adaga"||arma==="arremesso"?.22:.37;ctx.fillRect(-.16,-.04,.23,.08);ctx.fillStyle="#ced9d6";if(arma.includes("martelo"))ctx.fillRect(l-.13,-.13,.17,.26);else if(arma.includes("machado")){ctx.beginPath();ctx.moveTo(l-.12,0);ctx.quadraticCurveTo(l-.15,-.25,l+.08,-.20);ctx.lineTo(l+.12,0);ctx.closePath();ctx.fill();if(p.duasMaos){ctx.beginPath();ctx.moveTo(l-.12,0);ctx.quadraticCurveTo(l-.15,.25,l+.08,.20);ctx.lineTo(l+.12,0);ctx.fill();}}else{ctx.beginPath();ctx.moveTo(.04,-.06);ctx.lineTo(l-.08,-.055);ctx.lineTo(l,0);ctx.lineTo(l-.08,.055);ctx.lineTo(.04,.06);ctx.closePath();ctx.fill();ctx.stroke();}}
 ctx.restore();
}

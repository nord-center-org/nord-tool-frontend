import * as T from "three";
import type {CampoPartidaWilddraw} from "./campoPartidaWilddraw.ts";
import {TRANSFORMACAO_WILDDRAW as X} from "./mapaPartidaWilddraw.ts";
import type {EcossistemaSubBiomaWilddraw} from "./ecossistemasSubBiomasWilddraw.ts";
import type {FamiliaSubBiomaWilddraw} from "./subBiomasVisuaisWilddraw.ts";
type Estilo="fronda"|"cristal"|"coral"|"micelio"|"liquen"|"fosseis";
const estilos:Record<FamiliaSubBiomaWilddraw,Estilo>={jardim:"fronda",geada:"cristal",eclipse:"liquen","brejo-sinos":"fronda","costa-afundada":"coral","mina-ambar":"cristal","desfiladeiro-sal":"cristal","forja-submersa":"liquen","picos-vidro":"cristal","deserto-cinza":"liquen","falesias-cobre":"liquen","biblioteca-viva":"fronda","campo-esporos":"micelio","bosque-invertido":"fronda","bastilha-trovao":"liquen","recife-madreperola":"coral","salao-espelhos":"cristal","pomar-celeste":"fronda","vale-ossadas":"fosseis","cratera-rubra":"cristal"};
type Local={x:number;y:number;h:number;estilo:Estilo;forma:number;tom:string;giro:number;escala:number};
/** Pequenos organismos decorativos assentados no terreno, nunca atravessando o caminho. */
export function locaisFloraEcossistemaWilddraw(campo:CampoPartidaWilddraw,p:EcossistemaSubBiomaWilddraw){const locais:Local[]=[];for(let i=0;i<180&&locais.length<26;i++){const n=97000+i*7,x=1.8+24.4*campo.acaso(n),y=1.5+15*campo.acaso(n+1);if(Math.hypot(x-14,y-9)<3.2||campo.classe(x,y)!=="terra"||campo.obstaculos.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+.85)||locais.some(o=>Math.hypot(o.x-x,o.y-y)<1.15))continue;const h=campo.solo(x,y,.15);if(h===undefined)continue;const bordas=[campo.solo(x-.48,y,.14),campo.solo(x+.48,y,.14),campo.solo(x,y-.48,.14),campo.solo(x,y+.48,.14)];if(bordas.some(b=>b===undefined||Math.abs(b-h)>.08))continue;const secundario=!!p.familiaSecundaria&&i%4===0,estilo=estilos[secundario?p.familiaSecundaria!:p.visual.familia];locais.push({x,y,h:Math.min(h,...bordas.map(b=>b!))-.008,estilo,forma:secundario?(p.forma+1)%3:p.forma,tom:secundario?(p.tomSecundario??p.tom):p.tom,giro:campo.acaso(n+2)*Math.PI*2,escala:.78+campo.acaso(n+3)*.24});}return locais;}
/** Malha leve, com folhas/facetas articuladas e silhuetas diferentes. */
export function geometriaFloraEcossistemaWilddraw(estilo:Estilo,forma:number){const pos:number[]=[],cores:number[]=[];const tri=(a:number[],b:number[],c:number[],s:number)=>{pos.push(...a,...b,...c);for(let i=0;i<3;i++)cores.push(s,s,s);};
 const n=4+forma*2;for(let i=0;i<n;i++){const a=i*Math.PI*2/n+.23*(i%2),dx=Math.cos(a),dz=Math.sin(a),largura=.035+.009*(i%3),r=.12+.025*forma+.018*(i%3),h=.16+.032*forma+.027*(i%2),base=[dx*.015,0,dz*.015];
  if(estilo==="fronda"||estilo==="coral"||estilo==="fosseis"){
   const curva=estilo==="coral"?.66:estilo==="fosseis"?.28:.86,centro=[dx*r*.48,h*.68,dz*r*.48],esq=[centro[0]-dz*largura,centro[1]-.02,centro[2]+dx*largura],dir=[centro[0]+dz*largura,centro[1]-.02,centro[2]-dx*largura],ponta=[dx*r,h*curva,dz*r];
   tri(base,esq,centro,.64);tri(base,centro,dir,.86);tri(esq,ponta,centro,.78);tri(centro,ponta,dir,1);if(estilo!=="fronda"){const bif=[dx*r*.59-dz*.05,h*.87,dz*r*.59+dx*.05];tri(centro,bif,esq,.9);tri(centro,dir,bif,.69);}
  }else if(estilo==="micelio"){
   const x=dx*r*.62,z=dz*r*.62,raio=.047+.014*forma,topo=h*.79,centro=[x,topo+.034,z];for(let j=0;j<8;j++){const q=j*Math.PI/4,k=(j+1)*Math.PI/4,ca=[x+Math.cos(q)*raio,topo,z+Math.sin(q)*raio],cb=[x+Math.cos(k)*raio,topo,z+Math.sin(k)*raio];tri(centro,ca,cb,.88+.018*j);tri([x,0,z],ca,cb,.56);}
  }else{
   const x=dx*r*.55,z=dz*r*.55,raio=estilo==="liquen"?.045+.015*forma:largura,topo=[x+dx*.026,estilo==="liquen"?h*.42:h,z+dz*.026];for(let j=0;j<5;j++){const q=j*Math.PI*2/5,k=(j+1)*Math.PI*2/5;tri([x+Math.cos(q)*raio,0,z+Math.sin(q)*raio],topo,[x+Math.cos(k)*raio,0,z+Math.sin(k)*raio],.55+.105*j);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(cores,3));g.computeVertexNormals();return g;
}
export function montarFloraEcossistemaWilddraw(campo:CampoPartidaWilddraw,p:EcossistemaSubBiomaWilddraw){const grupo=new T.Group();grupo.name="flora-ecossistema-wilddraw";const lotes=new Map<string,Local[]>();for(const l of locaisFloraEcossistemaWilddraw(campo,p)){const k=l.estilo+":"+l.forma;const a=lotes.get(k)??[];a.push(l);lotes.set(k,a);}for(const a of lotes.values()){const geo=geometriaFloraEcossistemaWilddraw(a[0].estilo,a[0].forma),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}),mesh=new T.InstancedMesh(geo,mat,a.length),obj=new T.Object3D();for(const [i,l]of a.entries()){obj.position.set((l.x-X.x)/X.escala,l.h,(l.y-X.y)/X.escala);obj.rotation.y=l.giro;obj.scale.setScalar(l.escala);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(l.tom));}mesh.computeBoundingSphere();grupo.add(mesh);}return grupo;}

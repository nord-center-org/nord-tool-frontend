import * as T from "three";
import type {CampoPartidaWilddraw} from "./campoPartidaWilddraw.ts";
import type {EcossistemaSubBiomaWilddraw} from "./ecossistemasSubBiomasWilddraw.ts";

/** Atmosfera discreta: 1 draw call, sem colisao, sem RNG de combate.
 * O efeito usa ar e não objetos sólidos; não cria pedras/props flutuando. */
export function montarClimaVisualSubBiomaWilddraw(campo:CampoPartidaWilddraw,p:EcossistemaSubBiomaWilddraw){
 const tipo=p.clima.tipo,n=tipo==="bruma"?24:tipo==="neve"?54:44,pos=new Float32Array(n*3);
 for(let i=0;i<n;i++){pos[i*3]=(campo.acaso(96000+i*3)-.5)*12.2;pos[i*3+1]=.8+campo.acaso(96001+i*3)*1.3;pos[i*3+2]=(campo.acaso(96002+i*3)-.5)*7.8;}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(pos,3));
 const velocidade=tipo==="poeira"?1.25:tipo==="neve"?.32:tipo==="embers"?.76:tipo==="bruma"?.19:.5;
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tempo:{value:0},cor:{value:new T.Color(p.clima.cor)},vel:{value:velocidade},tamanho:{value:tipo==="bruma"?4.8:tipo==="neve"?3.4:2.6},opacidade:{value:tipo==="bruma"?.15:.34},diamante:{value:tipo==="cristal"?1:0}},vertexShader:`uniform float tempo,vel,tamanho; varying float brilho; void main(){vec3 p=position;float fase=position.y*6.1+position.x*1.8;p.x=mod(position.x+6.1+tempo*vel+sin(tempo*.63+fase)*.15,12.2)-6.1;p.z=mod(position.z+3.9+tempo*vel*.39+cos(tempo*.44+fase)*.12,7.8)-3.9;p.y+=sin(tempo*1.4+fase)*.16;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=tamanho*(.75+.25*sin(fase));brilho=.5+.5*sin(tempo*.55+fase);}`,fragmentShader:`uniform vec3 cor;uniform float opacidade,diamante; varying float brilho;void main(){vec2 q=gl_PointCoord-.5;float d=mix(length(q)*2.,(abs(q.x)+abs(q.y))*2.,diamante);float a=(1.-smoothstep(.18,1.,d))*opacidade*(.65+.35*brilho);gl_FragColor=vec4(cor,a);}`});
 const pontos=new T.Points(g,material);pontos.name="clima-ecossistema-wilddraw";pontos.frustumCulled=false;pontos.userData.opacidadeBase=material.uniforms.opacidade.value;pontos.userData.velBase=velocidade;return pontos;
}
export function animarClimaVisualSubBiomaWilddraw(grupo:T.Object3D|undefined,segundos:number,intensidade=1){const m=grupo?.getObjectByName("clima-ecossistema-wilddraw") as T.Points<T.BufferGeometry,T.ShaderMaterial>|undefined;if(m){m.material.uniforms.tempo.value=segundos;m.material.uniforms.opacidade.value=Math.min(.72,Number(m.userData.opacidadeBase)*intensidade);m.material.uniforms.vel.value=Number(m.userData.velBase)*intensidade;}}

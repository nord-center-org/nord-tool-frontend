import * as T from "three";
import corShader from "./jardim-cor.glsl?raw";
import alturaShader from "./jardim-altura.glsl?raw";
import asperezaShader from "./jardim-aspereza.glsl?raw";
import {pixelsRuidoMacroJardim} from "./ruidoMacroJardim";
export type MaterialJardimMapas={cor:T.Texture;dados:T.Texture;relevo:{value:number};tinta:{value:number};destruir:()=>void};
const vertex="precision highp float; in vec3 position; in vec2 uv; out vec2 wdUv; void main(){wdUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const precision="precision highp float; precision highp int;\n";
const pack=`in vec2 wdUv;out vec4 wdOut;uniform sampler2D altitude;uniform sampler2D aspereza;void main(){wdOut=vec4(texture(altitude,wdUv).r,texture(aspereza,wdUv).r,0.,1.);}`;
/** Material Maker em tempo de jogo: tres canais autorais gerados uma vez por cena,
 * empacotados em duas texturas GPU; macro ruido vem do FastNoiseLite por seed.
 * Nenhuma imagem externa, sem draw extra por emissor/frame. */
export function criarMapasJardimWilddraw(gl:T.WebGLRenderer,semente:number,nivel=1):MaterialJardimMapas|null{
 if(gl.getContext().isContextLost())return null;
 const size=nivel===2?384:256,targets:T.WebGLRenderTarget[]=[],mat=[] as T.RawShaderMaterial[];
 const tMacro=new T.DataTexture(pixelsRuidoMacroJardim(semente),64,64,T.RGBAFormat);tMacro.wrapS=tMacro.wrapT=T.RepeatWrapping;tMacro.minFilter=tMacro.magFilter=T.LinearFilter;tMacro.needsUpdate=true;
 const cena=new T.Scene(),cam=new T.Camera(),quad=new T.PlaneGeometry(2,2);const anterior=gl.getRenderTarget(),corAnterior=gl.getClearColor(new T.Color()),alphaAnterior=gl.getClearAlpha(),auto=gl.autoClear;
 function alvo(bake:boolean){const r=new T.WebGLRenderTarget(size,size,{depthBuffer:false,stencilBuffer:false,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:bake?T.LinearMipmapLinearFilter:T.LinearFilter,generateMipmaps:bake});r.texture.colorSpace=T.NoColorSpace;targets.push(r);return r;}
 function render(shader:string,u:Record<string,T.IUniform>,r:T.WebGLRenderTarget){
  const m=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:vertex,fragmentShader:precision+shader,uniforms:u,depthTest:false,depthWrite:false,toneMapped:false});mat.push(m);const plano=new T.Mesh(quad,m);plano.frustumCulled=false;cena.add(plano);
  gl.setRenderTarget(r);gl.clear();gl.render(cena,cam);cena.remove(plano);
  // Confirmar compilacao sem depender de mensagens no console; pixel alfa e esperado 255.
  const px=new Uint8Array(4);gl.readRenderTargetPixels(r,size>>1,size>>1,1,1,px);if(px[3]<250)throw Error("Material Maker shader invalido");
 }
 let manter:T.WebGLRenderTarget[]=[];
 try{
  gl.autoClear=true;gl.setClearColor(0,0);
  const color=alvo(true),h=alvo(false),r=alvo(false),data=alvo(true),uniforms={wdSeed:{value:(semente>>>0)/4294967296},wdMacro:{value:tMacro}};
  render(corShader,uniforms,color);render(alturaShader,uniforms,h);render(asperezaShader,uniforms,r);render(pack,{altitude:{value:h.texture},aspereza:{value:r.texture}},data);
  manter=[color,data];let vivo=true;return {cor:color.texture,dados:data.texture,relevo:{value:nivel===0?0:.028},tinta:{value:nivel===0?.38:.65},destruir(){if(!vivo)return;vivo=false;color.dispose();data.dispose();}};
 }catch{ return null; }
 finally{gl.setRenderTarget(anterior);gl.setClearColor(corAnterior,alphaAnterior);gl.autoClear=auto;mat.forEach(m=>m.dispose());quad.dispose();tMacro.dispose();targets.filter(t=>!manter.includes(t)).forEach(t=>t.dispose());}
}
/** Mantem instancia/culling e malha anterior; apenas tinta, aspereza e relevo de micro superficie. */
export function aplicarMaterialJardimWilddraw(m:T.MeshStandardMaterial,mapas:MaterialJardimMapas){
 m.customProgramCacheKey=()=>"wd-material-maker-lajes-v1";
 m.onBeforeCompile=s=>{
  s.uniforms.wdPedraCor={value:mapas.cor};s.uniforms.wdPedraDados={value:mapas.dados};s.uniforms.wdPedraRelevo=mapas.relevo;s.uniforms.wdPedraTinta=mapas.tinta;
  s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWdPedra;\n");
  s.vertexShader=s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
    vec4 wdVert=vec4(position,1.);
    #ifdef USE_INSTANCING
      wdVert=instanceMatrix*wdVert;
    #endif
    vWdPedra=(modelMatrix*wdVert).xyz;`);
  s.fragmentShader=s.fragmentShader.replace("#include <common>",`#include <common>
    varying vec3 vWdPedra;uniform sampler2D wdPedraCor;uniform sampler2D wdPedraDados;uniform float wdPedraRelevo;uniform float wdPedraTinta;`);
  s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
    vec2 wdUv=(vWdPedra.xz+vWdPedra.y*vec2(.37,.49))*1.65;
    vec3 wdCor=texture2D(wdPedraCor,wdUv).rgb;
    vec2 wdDados=texture2D(wdPedraDados,wdUv).rg;
    diffuseColor.rgb*=mix(vec3(1.),clamp(wdCor*3.05,vec3(.78),vec3(1.60)),wdPedraTinta);`);
  s.fragmentShader=s.fragmentShader.replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,wdDados.g,.72*wdPedraTinta);`);
  s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
    vec3 wdDX=dFdx(-vViewPosition),wdDY=dFdy(-vViewPosition);
    vec3 wdR1=cross(wdDY,normal),wdR2=cross(normal,wdDX);
    float wdDet=dot(wdDX,wdR1)*faceDirection;
    vec3 wdGrad=sign(wdDet)*(dFdx(wdDados.r)*wdR1+dFdy(wdDados.r)*wdR2);
    if(abs(wdDet)>1e-7)normal=normalize(abs(wdDet)*normal-wdPedraRelevo*wdGrad);`);
 };
}
export function adaptarMaterialJardimWilddraw(mapas:MaterialJardimMapas,nivel:number){mapas.relevo.value=nivel===0?0:nivel===2?.044:.028;mapas.tinta.value=nivel===0?.38:nivel===2?.76:.65;}

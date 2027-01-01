import * as T from "three";
import { gerarMapas, LADO_POR_NIVEL, type Material, type NivelQualidade, type Textura } from "../../../../utils/games/mundo/materiais.ts";
import { MM_COMUM, MM_GRAFOS } from "./materialMakerNord.generated.ts";
export type MaterialNord=keyof typeof MM_GRAFOS;
const ESTILO:Record<MaterialNord,{metal:number;opacidade:number;relevo:number}>={
  madeira:{metal:0,opacidade:1,relevo:.08},couro:{metal:0,opacidade:1,relevo:.028},tecido:{metal:0,opacidade:1,relevo:.028},metal:{metal:.78,opacidade:1,relevo:.022},pedra:{metal:0,opacidade:1,relevo:.09},vidro:{metal:.05,opacidade:.58,relevo:.012},agua:{metal:.10,opacidade:.78,relevo:.055}
};
const VERTEX="in vec3 position;in vec2 uv;out vec2 ngUv;void main(){ngUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const niveis=(n:NivelQualidade):NivelQualidade=>n===1||n===2||n===3?n:0;
export const sementeMaterialNord=(seed:number)=>((Math.imul(Number.isSafeInteger(seed)?seed|0:1,0x9e3779b1)>>>0)/4294967296);
const configurar=(tex:T.Texture,cor:boolean)=>{tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=cor?T.SRGBColorSpace:T.NoColorSpace;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;return tex;};
function dataTexture(t:Textura,cor:boolean){const tex=configurar(new T.DataTexture(new Uint8Array(t.rgba),t.lado,t.lado,T.RGBAFormat),cor);tex.needsUpdate=true;return tex;}
export interface MaterialNordHandle {material:T.MeshStandardMaterial;via:"material-maker"|"fallback";lado:number;destruir():void}
/** Gera os mapas no contexto existente. O chamador reutiliza o handle nas pecas da mesma identidade e o descarta ao sair. */
export function criarMaterialNord(renderer:T.WebGLRenderer|null,tipo:MaterialNord,nivel:NivelQualidade,seed=1):MaterialNordHandle {
  if(!Object.hasOwn(MM_GRAFOS,tipo))throw RangeError("Material fora da biblioteca");
  const n=niveis(nivel),lado=LADO_POR_NIVEL[n],estilo=ESTILO[tipo];
  const recursos:{dispose():void}[]=[];let material:T.MeshStandardMaterial|undefined,via:MaterialNordHandle["via"]="fallback",morto=false;
  const limpar=()=>{for(const r of recursos.splice(0)){try{r.dispose();}catch{/* liberar os demais */}}};
  const montar=(map:T.Texture,rug:T.Texture,normal:T.Texture|null,bump:T.Texture|null)=>new T.MeshStandardMaterial({map,roughnessMap:rug,roughness:1,metalness:estilo.metal,transparent:estilo.opacidade<1,opacity:estilo.opacidade,depthWrite:estilo.opacidade===1,normalMap:n>0?normal:null,bumpMap:n>0?bump:null,bumpScale:n>0?estilo.relevo:0});
  if(renderer&&!renderer.getContext().isContextLost()){
    const alvo=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),mip=renderer.getActiveMipmapLevel(),auto=renderer.autoClear;
    const debug=renderer.debug,check=debug.checkShaderErrors,onError=debug.onShaderError;let falha=false;
    const quad=new T.PlaneGeometry(2,2),cena=new T.Scene(),camera=new T.Camera();let shader:T.RawShaderMaterial|undefined;
    try{
      debug.checkShaderErrors=true;debug.onShaderError=()=>{falha=true;};renderer.autoClear=true;
      const mapas={} as Record<keyof typeof MM_GRAFOS[MaterialNord],T.Texture>;
      for(const canal of ["cor","altura","aspereza"] as const){
        const rt=new T.WebGLRenderTarget(lado,lado,{depthBuffer:false,stencilBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,colorSpace:canal==="cor"?T.LinearSRGBColorSpace:T.NoColorSpace});recursos.push(rt);rt.texture.name=`NordMM:${tipo}:${canal}`;
        shader=new T.RawShaderMaterial({glslVersion:T.GLSL3,vertexShader:VERTEX,fragmentShader:"precision highp float;\nprecision highp int;\n"+MM_COMUM+"\n"+MM_GRAFOS[tipo][canal],uniforms:{ngSeed:{value:sementeMaterialNord(seed)}},depthTest:false,depthWrite:false,toneMapped:false});
        const mesh=new T.Mesh(quad,shader);mesh.frustumCulled=false;cena.add(mesh);renderer.setRenderTarget(rt);renderer.render(cena,camera);cena.remove(mesh);shader.dispose();shader=undefined;if(falha||renderer.getContext().isContextLost())throw Error("Grafo indisponivel");
        mapas[canal]=rt.texture; // sampler e formato definidos antes de alocar o framebuffer
      }
      material=montar(mapas.cor,mapas.aspereza,null,mapas.altura);via="material-maker";
    }catch{try{renderer.setRenderTarget(alvo,face,mip);}catch{/* contexto perdido */}limpar();}finally{shader?.dispose();quad.dispose();renderer.autoClear=auto;debug.checkShaderErrors=check;debug.onShaderError=onError;try{renderer.setRenderTarget(alvo,face,mip);}catch{material?.dispose();material=undefined;via="fallback";limpar();}}
  }
  if(!material){const mapas=gerarMapas(tipo as Material,n,Number.isSafeInteger(seed)?seed:1);const c=dataTexture(mapas.cor,true),r=dataTexture(mapas.rugosidade,false),nor=dataTexture(mapas.normal,false);recursos.push(c,r,nor);material=montar(c,r,nor,null);}
  const m=material;
  return {material:m,via,lado,destruir(){if(morto)return;morto=true;m.dispose();limpar();}};
}
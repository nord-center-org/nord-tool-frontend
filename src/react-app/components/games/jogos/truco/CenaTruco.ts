import * as T from "three";
import type { CartaTruco } from "@/react-app/utils/games/truco";

import { criarNordRender } from "../../render/nordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import type { NivelQualidade } from "../../render/qualidadeNordRender";
import { climaTruco, perfilLuzTruco } from "./climaTruco";
import { geometriasCartaTruco, geometriaMesaTruco, texturaPapelTruco } from "./modelosTruco";
import { criarMaterialNord } from "../../render/materiais/materialNordRender";

export type LugarTruco={x:number;y:number;w:number;h:number};
export type VisualCartaTruco=LugarTruco&{carta:CartaTruco|null;selecionada?:boolean;manilha?:boolean;ang?:number;voo?:number};

export function criarCenaTruco(caixa:HTMLElement,hud:HTMLCanvasElement,clima=climaTruco("feltro")){
  const nord=criarNordRender({exposicao:clima.exposicao,orcamentoPixels:850_000,powerPreference:"low-power"});
  if(!nord)return null;
  const gl=nord.renderer,tela=nord.tela;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,0,-1,.1,1800);
  camera.position.z=800;
  const quente=new T.DirectionalLight(clima.chave,clima.intensidade),frio=new T.DirectionalLight(clima.recorte,clima.preencher);
  scene.add(quente,quente.target,frio,frio.target,new T.HemisphereLight(clima.hemisferio,clima.solo,clima.ambiente));
  quente.castShadow=true;
  gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
  const pos=criarPosNordRender(nord,scene,camera,"media",{cor:clima.cor,vinheta:{forca:.10,suavidade:.45},bloom:{forca:.09,raio:.20,limiar:1.18}});
  let largura=1,altura=1,atual:NivelQualidade="media",assinaturaSombra="";
  function atualizarSombras(){
    const p=perfilLuzTruco(atual);
    const a=Math.max(largura,altura,10)*1.45;
    quente.target.position.set(largura/2,-altura/2,-12);
    quente.position.set(largura*clima.foco[0],-altura*(1-clima.foco[1]),a*.75);
    frio.target.position.copy(quente.target.position);frio.position.set(largura*(1-clima.foco[0]),-altura*.65,a*.4);
    nord!.sombrear(quente,a,p.sombra||512);gl.shadowMap.needsUpdate=true;
  }
  const restaurar=()=>{assinaturaSombra="";atualizarSombras();};
  tela.addEventListener("webglcontextrestored",restaurar);
  const {corpo:cartaGeo,face:faceGeo}=geometriasCartaTruco(),mesaGeo=geometriaMesaTruco(),papel=texturaPapelTruco();
  const tecido=criarMaterialNord(null,"tecido",0,59),madeiraNord=criarMaterialNord(null,"madeira",0,83);
  const disco=new T.CircleGeometry(1,72),plano=new T.PlaneGeometry(),aroGeo=new T.RingGeometry(.986,1,84),cubo=new T.BoxGeometry();
  const m=new T.MeshStandardMaterial({color:"#fff",roughness:.82,metalness:0});
  const flat=new T.MeshBasicMaterial({color:"#fff",toneMapped:false});
  const faceMat=new T.MeshBasicMaterial({color:"#fff",map:papel,toneMapped:false});
  const sombraCarta=new T.MeshBasicMaterial({color:"#fff",transparent:true,opacity:.52,depthWrite:false,toneMapped:false});
  const glow=new T.MeshStandardMaterial({color:clima.aro,emissive:clima.aro,emissiveIntensity:.025,metalness:.32,roughness:.68});
  function acabamento(a:string,b:string,trama:number,superficie:T.Texture){
    return new T.ShaderMaterial({
      uniforms:{a:{value:new T.Color(a)},b:{value:new T.Color(b)},t:{value:trama},superficie:{value:superficie},foco:{value:new T.Vector2(...clima.foco)}},
      vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:[
        "varying vec2 p;uniform vec3 a;uniform vec3 b;uniform float t;uniform vec2 foco;uniform sampler2D superficie;",
        "void main(){vec2 q=(p-foco)*vec2(.91,1.15);float l=1.-smoothstep(.06,.79,length(q));",
        "float r=fract(sin(dot(floor(p*vec2(768.,512.)),vec2(124.9,92.1)))*43758.5453);",
        "float ondas=.035*sin((p.y+sin(p.x*15.)*.02)*260.)*step(.85,t);",
        "vec3 mat=texture2D(superficie,p*vec2(7.,5.)).rgb;float trama=dot(mat,vec3(.299,.587,.114));",
        "gl_FragColor=vec4(mix(a,b,clamp(l*(.84+t*.10)+r*.045+(ondas+(trama-.36)*.16)*t,0.,1.)),1.);",
        "#include <colorspace_fragment>",
        "}",
      ].join("\n"),
    });
  }
  const sala=acabamento(...clima.sala,0,madeiraNord.material.map!),feltro=acabamento(...clima.feltro,.48,tecido.material.map!),nogueira=acabamento(...clima.madeira,1,madeiraNord.material.map!);
  const fundo=new T.Mesh(plano,sala),madeira=new T.Mesh(mesaGeo,nogueira),mesa=new T.Mesh(disco,feltro),aro=new T.Mesh(aroGeo,glow);
  const sombraMesa=new T.Mesh(disco,new T.MeshBasicMaterial({color:clima.sombra,toneMapped:false}));
  const contato=new T.Mesh(disco,new T.ShadowMaterial({color:clima.sombra,opacity:.32}));
  contato.receiveShadow=true;scene.add(sombraMesa,fundo,madeira,mesa,aro,contato);
  const corpos=new T.InstancedMesh(cartaGeo,m,128),faces=new T.InstancedMesh(faceGeo,faceMat,128);
  const sombras=new T.InstancedMesh(faceGeo,sombraCarta,128),enfeites=new T.InstancedMesh(cubo,flat,80);
  const lotes=[corpos,faces,sombras,enfeites];corpos.castShadow=true;
  for(const l of lotes){l.frustumCulled=false;l.count=0;l.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(l);}
  const o=new T.Object3D(),tone=new T.Color();
  function inst(slot:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,d:number,cor:string,ang=0){
    if(slot.count>=slot.instanceMatrix.count||w<=0||h<=0)return;
    const k=slot.count++;
    o.position.set(x,-y,z);o.scale.set(w,h,d);o.rotation.z=-ang;
    o.updateMatrix();slot.setMatrixAt(k,o.matrix);slot.setColorAt(k,tone.set(cor));
  }
  const perdeu=()=>{tela.style.visibility="hidden";};
  tela.addEventListener("webglcontextlost",perdeu);
  return{
    nivel(nivel:NivelQualidade){
      atual=nivel;const p=perfilLuzTruco(nivel);nord.definirPerfil({orcamentoPixels:p.pixels,escalaMaxima:p.dpr,sombras:p.sombra>0,mapaSombra:p.sombra||512},scene);
      pos.definirNivel(nivel);atualizarSombras();tela.dataset.qualidade=nivel;tela.dataset.sombras=String(p.sombra);
    },
    pos(){return pos.passos.join(",")||"direto";},
    redimensionar(w:number,h:number){
      largura=w;altura=h;camera.right=w;camera.bottom=-h;camera.updateProjectionMatrix();
      fundo.position.set(w/2,-h/2,-36);fundo.scale.set(w,h,1);
      nord.ajustar(w,h);pos.redimensionar(w,h);tela.style.width=w+"px";tela.style.height=h+"px";atualizarSombras();
    },
    pintar(cx:number,cy:number,rx:number,ry:number,cartas:readonly VisualCartaTruco[],dt:number){
      if(nord.contextoPerdido()||gl.getContext().isContextLost())return false;
      if(nord.ajustar(largura,altura,dt*1000))pos.redimensionar(largura,altura);
      const assinatura=cartas.map(c=>[c.x,c.y,c.w,c.h,c.ang,c.voo].join(",")).join("|");
      if(assinatura!==assinaturaSombra){assinaturaSombra=assinatura;gl.shadowMap.needsUpdate=true;}
      for(const l of lotes)l.count=0;
      sombraMesa.position.set(cx,-cy-7,-21);sombraMesa.scale.set(rx+13,ry+15,1);
      madeira.position.set(cx,-cy,-17);madeira.scale.set(rx+Math.min(16,largura*.025),ry+Math.min(13,altura*.025),1);
      mesa.position.set(cx,-cy,-13);mesa.scale.set(rx,ry,1);contato.position.set(cx,-cy,-12.9);contato.scale.set(rx,ry,1);
      aro.position.set(cx,-cy,-11);aro.scale.set(rx+3,ry+3,1);
      for(let i=0;i<44;i++){
        const a=i*Math.PI/22;
        inst(enfeites,cx+Math.cos(a)*(rx-7),cy+Math.sin(a)*(ry-6),-10,4,.9,.5,clima.pesponto,a+Math.PI/2);
      }
      for(const [i,c]of cartas.entries()){
        const ang=c.ang??0,x=c.x+c.w/2,y=c.y+c.h/2,z=i*1.55+(c.voo??0);
        inst(sombras,x+1.15,y+2.4,z-2,c.w+1,c.h+1,1,clima.sombra,ang);
        inst(corpos,x,y,z-1,c.w+1,c.h+1,4,c.selecionada?"#40c6c8":c.manilha?"#eeb66d":"#d0b09a",ang);
        inst(faces,x,y,z+.4,c.w,c.h,1,c.carta?"#f5e7c9":"#194453",ang);
      }
      for(const l of lotes){l.instanceMatrix.needsUpdate=true;if(l.instanceColor)l.instanceColor.needsUpdate=true;}
      const ok=pos.desenhar();tela.style.visibility=ok?"":"hidden";return ok;
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",restaurar);
      lotes.forEach(o=>o.dispose());[cartaGeo,faceGeo,mesaGeo,disco,plano,aroGeo,cubo].forEach(g=>g.dispose());
      [m,flat,faceMat,sombraCarta,glow,sala,feltro,nogueira,sombraMesa.material,contato.material].forEach(m=>m.dispose());papel.dispose();tecido.destruir();madeiraNord.destruir();quente.shadow.dispose();pos.destruir();nord.destruir();
    },
  };
}

import * as T from "three";
import type { Carta } from "@/react-app/utils/games/cartas";
import type { PontoCarta } from "@/react-app/utils/games/animacaoCartas";

export interface CartaNaMesaUno { carta:Carta|null; ponto:PontoCarta; dobra?:number; apagada?:boolean }
interface TemaUno { centro:string; borda:string; aro:string }
type PintarCarta = (ctx:CanvasRenderingContext2D,c:Carta|null,x:number,y:number,w:number,apagada?:boolean,sombra?:boolean)=>void;
const MAX_CARTAS=255;

export function criarCenaUno(caixa:HTMLElement,hud:HTMLCanvasElement,tema:TemaUno,pintarCarta:PintarCarta){
  let render:T.WebGLRenderer;
  try{render=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=render.domElement;
  tela.style.cssText=hud.style.cssText;tela.style.pointerEvents="none";tela.setAttribute("aria-hidden","true");
  caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,.1,2500);
  cam.position.z=1100;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.12;
  const luz=new T.DirectionalLight("#fff2d4",1.75),fria=new T.DirectionalLight("#97c9fa",1.17);
  luz.position.set(-9,11,19);fria.position.set(3,-2,3);
  cena.add(luz,fria,new T.HemisphereLight("#f0ebde","#312339",1.4));
  const plano=new T.PlaneGeometry(), oval=new T.CircleGeometry(1,88), aroGeo=new T.RingGeometry(.978,1,110);
  const degrau=new T.CylinderGeometry(1,1.03,1,92);degrau.rotateX(Math.PI/2);
  const forma=new T.Shape(),r=.105,x=.486,y=.729;
  forma.moveTo(-x+r,-y);forma.lineTo(x-r,-y);forma.quadraticCurveTo(x,-y,x,-y+r);
  forma.lineTo(x,y-r);forma.quadraticCurveTo(x,y,x-r,y);forma.lineTo(-x+r,y);
  forma.quadraticCurveTo(-x,y,-x,y-r);forma.lineTo(-x,-y+r);forma.quadraticCurveTo(-x,-y,-x+r,-y);
  const cartaGeo=new T.ExtrudeGeometry(forma,{depth:.17,bevelEnabled:true,bevelThickness:.04,bevelSize:.009,bevelSegments:2,steps:1,curveSegments:4});
  const materiais=new Set<T.Material>();
  function base(color:string,metalness=0,emissiveIntensity=0){
    const m=new T.MeshStandardMaterial({color,metalness,roughness:metalness?.36:.71,emissive:color,emissiveIntensity});materiais.add(m);return m;
  }
  function tecido(a:string,b:string,ruido:number){
    const m=new T.ShaderMaterial({
      uniforms:{a:{value:new T.Color(a)},b:{value:new T.Color(b)},n:{value:ruido}},
      vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:[
        "varying vec2 p;uniform vec3 a;uniform vec3 b;uniform float n;",
        "void main(){vec2 q=p-vec2(.39,.57);float l=1.-smoothstep(.13,.73,length(q));",
        "float d=fract(sin(dot(floor(gl_FragCoord.xy),vec2(126.5,78.23)))*43758.5453);",
        "gl_FragColor=vec4(mix(a,b,clamp(l*.84+n*(d-.5),0.,1.)),1.);",
        "#include <colorspace_fragment>",
        "}",
      ].join("\n"),
    });materiais.add(m);return m;
  }
  const fundo=new T.Mesh(plano,tecido("#070c16","#242a41",.13));cena.add(fundo);
  const borda=new T.Mesh(degrau,base(tema.aro,.19)),metal=new T.Mesh(aroGeo,base("#dda675",.54,.08));
  const feltro=new T.Mesh(oval,tecido(tema.borda,tema.centro,.27)),costura=new T.Mesh(aroGeo,base("#edd8ad",.37,.06));
  const pele=base("#d4c19f",.14),mesaEscura=new T.Mesh(oval,base("#10131d",.02));
  cena.add(mesaEscura,borda,metal,feltro,costura);
  const pts:number[]=[];
  for(let i=0;i<112;i++){
    const t=i*Math.PI/56,f=t+.019;pts.push(Math.cos(t),Math.sin(t),0,Math.cos(f),Math.sin(f),0);
  }
  const fio=new T.BufferGeometry();fio.setAttribute("position",new T.Float32BufferAttribute(pts,3));
  const fioMat=new T.LineBasicMaterial({color:"#d9c6a9",transparent:true,opacity:.52,depthWrite:false});materiais.add(fioMat);
  const linha=new T.LineSegments(fio,fioMat);cena.add(linha);
  const luzJogada=new T.Mesh(aroGeo,base("#67d5ff",.25,.28));cena.add(luzJogada);
  const temp=new T.Object3D();
  const blocos=new T.InstancedMesh(cartaGeo,pele,MAX_CARTAS);
  blocos.frustumCulled=false;blocos.count=0;blocos.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(blocos);
  const capas=new Map<string,{m:T.MeshBasicMaterial;t:T.CanvasTexture}>();
  function capa(carta:Carta|null,apagada:boolean){
    const segura=carta&&/^(?:[rbgy](?:[0-9PI]|\+2)|w(?:C|\+4))$/.test(carta)?carta:null;
    const chave=(segura??"verso")+(apagada?"/off":"");
    const previa=capas.get(chave);if(previa)return previa.m;
    const prisma=document.createElement("canvas");prisma.width=144;prisma.height=216;
    const g=prisma.getContext("2d")!;
    pintarCarta(g,segura,0,0,144,false,false);
    const t=new T.CanvasTexture(prisma);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,render.capabilities.getMaxAnisotropy());
    const m=new T.MeshBasicMaterial({map:t,alphaTest:.36,toneMapped:false,color:apagada?"#809098":"#ffffff"});
    capas.set(chave,{m,t});materiais.add(m);return m;
  }
  const faces=new Map<T.MeshBasicMaterial,T.InstancedMesh>();
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;tela.style.visibility="hidden";};
  const voltou=()=>{perdido=false;};
  let perdido=false;
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  return {
    redimensionar(w:number,h:number,dpr:number){
      cam.right=w;cam.bottom=-h;cam.updateProjectionMatrix();
      fundo.position.set(w/2,-h/2,-32);fundo.scale.set(w,h,1);
      render.setPixelRatio(dpr);render.setSize(w,h);
    },
    pintar(cx:number,cy:number,rx:number,ry:number,cor:string,raio:number,cartas:readonly CartaNaMesaUno[]){
      if(perdido||render.getContext().isContextLost())return false;
      mesaEscura.position.set(cx,-cy-5,-17);mesaEscura.scale.set(rx+14,ry+14,1);
      borda.position.set(cx,-cy,-12);borda.scale.set(rx+10,ry+10,8);
      feltro.position.set(cx,-cy,-6);feltro.scale.set(rx,ry,1);
      metal.position.set(cx,-cy,-4);metal.scale.set(rx+6,ry+6,1);
      costura.position.set(cx,-cy,-4);costura.scale.set(Math.max(1,rx-15),Math.max(1,ry-15),1);
      linha.position.set(cx,-cy,-3.8);linha.scale.set(Math.max(1,rx-8),Math.max(1,ry-8),1);
      luzJogada.position.set(cx,-cy,-3.4);luzJogada.scale.set(raio+3,raio+3,1);
      luzJogada.material.color.set(cor);luzJogada.material.emissive.set(cor);
      let k=0;
      for(const f of faces.values())f.count=0;
      for(const card of cartas){
        if(k>=MAX_CARTAS)break;
        const p=card.ponto,dobra=Math.max(.045,card.dobra??1),z=2+k*.72;
        const material=capa(card.carta,!!card.apagada);
        let f=faces.get(material);
        if(!f){
          f=new T.InstancedMesh(plano,material,MAX_CARTAS);f.count=0;f.frustumCulled=false;
          f.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(f);faces.set(material,f);
        }
        temp.position.set(p.x,-p.y,z+.35);temp.rotation.z=-p.ang;temp.scale.set(p.w*dobra,p.w*1.5,1);
        temp.updateMatrix();f.setMatrixAt(f.count++,temp.matrix);
        temp.position.set(p.x,-p.y-1.1,z-.10);
        temp.scale.set(p.w*dobra,p.w,1.05);temp.updateMatrix();blocos.setMatrixAt(k++,temp.matrix);
      }
      for(const f of faces.values())if(f.count)f.instanceMatrix.needsUpdate=true;
      blocos.count=k;blocos.instanceMatrix.needsUpdate=true;
      try{render.render(cena,cam);tela.style.visibility="";return true;}
      catch{tela.style.visibility="hidden";return false;}
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      capas.forEach(c=>c.t.dispose());materiais.forEach(m=>m.dispose());[plano,oval,aroGeo,degrau,cartaGeo,fio].forEach(g=>g.dispose());
      faces.forEach(f=>f.dispose());blocos.dispose();render.dispose();tela.remove();
    },
  };
}

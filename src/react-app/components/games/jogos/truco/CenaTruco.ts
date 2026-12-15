import * as T from "three";
import type { CartaTruco } from "@/react-app/utils/games/truco";

export type LugarTruco={x:number;y:number;w:number;h:number};
export type VisualCartaTruco=LugarTruco&{carta:CartaTruco|null;selecionada?:boolean;manilha?:boolean;ang?:number;voo?:number};

export function criarCenaTruco(caixa:HTMLElement,hud:HTMLCanvasElement){
  let gl:T.WebGLRenderer;
  try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=gl.domElement;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1,0,-1,.1,1800);
  camera.position.z=800;gl.toneMapping=T.ACESFilmicToneMapping;
  const quente=new T.DirectionalLight("#ffe8bf",2.15),frio=new T.DirectionalLight("#a0c7ff",1.16);
  quente.position.set(-7,8,12);frio.position.set(6,-1,3);scene.add(quente,frio,new T.HemisphereLight("#e3f7dd","#423151",1.32));
  const quadro=new T.Shape(),a=.48,b=.48,r=.077;
  quadro.moveTo(-a+r,-b);quadro.lineTo(a-r,-b);quadro.quadraticCurveTo(a,-b,a,-b+r);quadro.lineTo(a,b-r);
  quadro.quadraticCurveTo(a,b,a-r,b);quadro.lineTo(-a+r,b);quadro.quadraticCurveTo(-a,b,-a,b-r);
  quadro.lineTo(-a,-b+r);quadro.quadraticCurveTo(-a,-b,-a+r,-b);
  const cartaGeo=new T.ExtrudeGeometry(quadro,{depth:.30,bevelThickness:.057,bevelSize:.02,bevelEnabled:true,bevelSegments:2,curveSegments:4,steps:1});
  const disco=new T.CircleGeometry(1,72),plano=new T.PlaneGeometry(),aroGeo=new T.RingGeometry(.972,1,84),cubo=new T.BoxGeometry();
  const m=new T.MeshStandardMaterial({color:"#fff",roughness:.39,metalness:.19});
  const flat=new T.MeshBasicMaterial({color:"#fff",toneMapped:false});
  const glow=new T.MeshStandardMaterial({color:"#e5bd6f",emissive:"#ffbc4f",emissiveIntensity:.17,metalness:.50,roughness:.45});
  function acabamento(a:string,b:string,trama:number){
    return new T.ShaderMaterial({
      uniforms:{a:{value:new T.Color(a)},b:{value:new T.Color(b)},t:{value:trama}},
      vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:[
        "varying vec2 p;uniform vec3 a;uniform vec3 b;uniform float t;",
        "void main(){vec2 q=p-vec2(.42,.56);float l=1.-smoothstep(.10,.72,length(q));",
        "float r=fract(sin(dot(floor(gl_FragCoord.xy),vec2(124.9,92.1)))*43758.5453);",
        "float ondas=.15*sin((p.y+sin(p.x*15.)*.02)*330.);",
        "gl_FragColor=vec4(mix(a,b,clamp(l*(.84+t*.10)+r*.13+ondas*t,0.,1.)),1.);",
        "#include <colorspace_fragment>",
        "}",
      ].join("\n"),
    });
  }
  const sala=acabamento("#090e1b","#223345",0),feltro=acabamento("#093632","#1a6653",0),nogueira=acabamento("#352232","#8c5231",1);
  const fundo=new T.Mesh(plano,sala),madeira=new T.Mesh(disco,nogueira),mesa=new T.Mesh(disco,feltro),aro=new T.Mesh(aroGeo,glow);
  const sombraMesa=new T.Mesh(disco,new T.MeshBasicMaterial({color:"#070b13",toneMapped:false}));
  scene.add(sombraMesa,fundo,madeira,mesa,aro);
  const corpos=new T.InstancedMesh(cartaGeo,m,128),faces=new T.InstancedMesh(cartaGeo,flat,128);
  const sombras=new T.InstancedMesh(cartaGeo,flat,128),enfeites=new T.InstancedMesh(cubo,flat,80);
  const lotes=[corpos,faces,sombras,enfeites];
  for(const l of lotes){l.frustumCulled=false;l.count=0;l.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(l);}
  const o=new T.Object3D(),tone=new T.Color();
  function inst(slot:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,d:number,cor:string,ang=0){
    if(slot.count>=slot.instanceMatrix.count||w<=0||h<=0)return;
    const k=slot.count++;
    o.position.set(x,-y,z);o.scale.set(w,h,d);o.rotation.z=-ang;
    o.updateMatrix();slot.setMatrixAt(k,o.matrix);slot.setColorAt(k,tone.set(cor));
  }
  let perdido=false;
  const perdeu=(ev:Event)=>{ev.preventDefault();perdido=true;tela.style.visibility="hidden";};const voltou=()=>{perdido=false;};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  return{
    redimensionar(w:number,h:number,dpr:number){
      camera.right=w;camera.bottom=-h;camera.updateProjectionMatrix();
      fundo.position.set(w/2,-h/2,-36);fundo.scale.set(w,h,1);gl.setPixelRatio(dpr);gl.setSize(w,h);
    },
    pintar(cx:number,cy:number,rx:number,ry:number,cartas:readonly VisualCartaTruco[]){
      if(perdido||gl.getContext().isContextLost())return false;
      for(const l of lotes)l.count=0;
      sombraMesa.position.set(cx,-cy-7,-21);sombraMesa.scale.set(rx+13,ry+15,1);
      madeira.position.set(cx,-cy,-17);madeira.scale.set(rx+9,ry+8,1);
      mesa.position.set(cx,-cy,-13);mesa.scale.set(rx,ry,1);
      aro.position.set(cx,-cy,-11);aro.scale.set(rx+3,ry+3,1);
      for(let i=0;i<44;i++){
        const a=i*Math.PI/22;
        inst(enfeites,cx+Math.cos(a)*(rx-7),cy+Math.sin(a)*(ry-6),-10,4,.9,.5,"#608675",a+Math.PI/2);
      }
      for(const [i,c]of cartas.entries()){
        const ang=c.ang??0,x=c.x+c.w/2,y=c.y+c.h/2,z=i*.61+(c.voo??0);
        inst(sombras,x+1.8,y+3.3,z-2,c.w,c.h,1,"#0b202a",ang);
        inst(corpos,x,y+1.4,z-1,c.w+1,c.h+1,4,c.selecionada?"#40c6c8":c.manilha?"#eeb66d":"#d0b09a",ang);
        inst(faces,x,y,z,c.w,c.h,1.4,c.carta?"#f5e7c9":"#194453",ang);
      }
      for(const l of lotes){l.instanceMatrix.needsUpdate=true;if(l.instanceColor)l.instanceColor.needsUpdate=true;}
      try{gl.render(scene,camera);tela.style.visibility="";return true;}
      catch{tela.style.visibility="hidden";return false;}
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      lotes.forEach(o=>o.dispose());[cartaGeo,disco,plano,aroGeo,cubo].forEach(g=>g.dispose());
      [m,flat,glow,sala,feltro,nogueira,sombraMesa.material].forEach(m=>m.dispose());gl.dispose();tela.remove();
    },
  };
}

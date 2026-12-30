import {configurarRenderCartoonWilddraw} from "./direcaoArteWilddraw";
import { useEffect, useRef } from "react";
import * as T from "three";
import type { BiomaLimiar } from "@/react-app/utils/games/limiar";
import { perfilCampoWilddraw } from "./perfisCampoWilddraw";

type TemaMaquete = Record<"rocha"|"base"|"grama"|"trilha"|"muro"|"borda"|"telha"|"arvore"|"copa"|"luz",string>;

const TEMAS:Partial<Record<BiomaLimiar,TemaMaquete>> = {
  jardim:{rocha:"#886a52",base:"#4d4b55",grama:"#748a4f",trilha:"#c39b69",muro:"#bdad8d",borda:"#8b7e6b",telha:"#9e694c",arvore:"#345a49",copa:"#6a8952",luz:"#ded09b"},
  geada:{rocha:"#7e9cbd",base:"#425787",grama:"#bcf3fb",trilha:"#e4f9f3",muro:"#bccee4",borda:"#739cbd",telha:"#358db9",arvore:"#4987b9",copa:"#a4e5ec",luz:"#c0e7ff"},
  eclipse:{rocha:"#94799f",base:"#4d3b76",grama:"#a387c2",trilha:"#f0b9ab",muro:"#d8bcdb",borda:"#8668a1",telha:"#8e5eab",arvore:"#55468d",copa:"#c398e7",luz:"#f8b8e1"},
};
function temaMaquete(bioma:BiomaLimiar):TemaMaquete{
  const original=TEMAS[bioma];
  if(original)return original;
  const {terra,musgo,pedra,mort,folhas,luz}=perfilCampoWilddraw(bioma);
  return {rocha:pedra,base:mort,grama:musgo,trilha:pedra,muro:pedra,borda:terra,telha:terra,arvore:folhas[0],copa:folhas[1],luz};
}

export default function MapaArqueiros({bioma}:{bioma:BiomaLimiar}) {
  const caixa=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const host=caixa.current;
    if(!host)return;
    let render:T.WebGLRenderer;
    try{render=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}
    catch{return;}
    const p=temaMaquete(bioma), scene=new T.Scene(), camera=new T.OrthographicCamera(-6,6,5,-5,.1,60);
    const ilha=new T.Group(), maquete=new T.Group();scene.add(ilha);ilha.add(maquete);
    camera.position.set(9,10,13);camera.lookAt(0,.65,0);
    render.setClearColor(0,0);configurarRenderCartoonWilddraw(render,"mapa");
    render.domElement.setAttribute("aria-hidden","true");host.appendChild(render.domElement);
    const sun=new T.DirectionalLight("#fff2d0",2.5),rim=new T.DirectionalLight("#cbddff",1.29);
    sun.position.set(-3,9,5);rim.position.set(8,3,-6);scene.add(sun,rim,new T.HemisphereLight("#e9f8ff","#676480",1.66));
    const mats=new Map<string,T.MeshStandardMaterial>();
    const geometries:T.BufferGeometry[]=[];
    const geo=<G extends T.BufferGeometry>(g:G)=>{geometries.push(g);return g;};
    const aro=geo(new T.TorusGeometry(1,.11,6,16)),cube=geo(new T.BoxGeometry()), pebble=geo(new T.IcosahedronGeometry(1,1)), crown=geo(new T.IcosahedronGeometry(1,1));
    const cone=geo(new T.ConeGeometry(1,1,6)),pole=geo(new T.CylinderGeometry(.85,1,1,8));
    const mesh=(g:T.BufferGeometry,color:string,x:number,y:number,z:number,w:number,h:number,d:number,rot=0)=>{
      let m=mats.get(color);
      if(!m){m=new T.MeshStandardMaterial({color,roughness:.79});mats.set(color,m);}
      const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=rot;maquete.add(o);return o;
    };
    const pontos=Array.from({length:40},(_,i)=>{
      const a=i*Math.PI/20,r=1+Math.cos(a*3)*.068+Math.sin(a*5)*.052;
      return new T.Vector2(Math.cos(a)*r*3.63,Math.sin(a)*r*2.65);
    });
    const shape=new T.Shape(pontos);
    const camada=(cor:string,prof:number,y:number,esc:number)=>{
      const g=geo(new T.ExtrudeGeometry(shape,{depth:prof,bevelEnabled:true,bevelSegments:2,bevelThickness:.14,bevelSize:.14,steps:1}));
      g.rotateX(-Math.PI/2);mesh(g,cor,0,y,0,esc,1,esc);
    };
    camada(p.base,.48,-1.04,.86);camada(p.rocha,.49,-.67,1);camada(p.grama,.32,-.22,1.01);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,r=1+.05*Math.cos(a*3);
      mesh(pebble,i%3?p.rocha:p.base,Math.cos(a)*3.52*r,-.45+(i%4)*.085,Math.sin(a)*2.54*r,.23,.22,.28,i*.64);
    }
    const trilha=[[-1.9,1.77],[-1.45,1.46],[-.92,1.14],[-.36,1.08],[.15,.73],[.49,.32],[.54,-.17]];
    trilha.forEach(([x,z],i)=>mesh(cube,i%2?p.trilha:bioma==="jardim"?"#ccad83":"#eed09c",x,.225,z,.62,.09,.4,.22*Math.cos(i)));
    const muro=(x:number,z:number,larg:number,rot=0)=>{
      mesh(cube,p.borda,x,.44,z,larg,.43,.34,rot);
      mesh(cube,p.muro,x,.68,z,larg,.14,.42,rot);
      const count=Math.max(1,Math.floor(larg/.41));
      for(let i=0;i<count;i++){
        const l=(i-(count-1)/2)*.43;mesh(cube,p.muro,x+Math.cos(rot)*l,.80,z-Math.sin(rot)*l,.23,.22,.33,rot);
      }
    };
    muro(-.55,-1.36,2.66);muro(-1.95,-.88,1.13,Math.PI/2);muro(1.49,-.86,1.04,Math.PI/2);
    for(const [x,z] of [[-1.45,-.35],[.92,-.62],[.25,-1.58]]){
      mesh(pole,p.borda,x,.62,z,.26,.99,.26);
      mesh(cube,p.muro,x,1.19,z,.61,.18,.61);
    }
    // Cada destino tem um marco visual próprio.
    if(bioma==="geada"){
      mesh(cube,p.muro,.22,.44,-.42,1.82,.43,1.21);
      mesh(cube,"#60bfe1",.22,.92,-.42,1.66,.47,1.18);
      mesh(cone,"#91eafa",.22,1.43,-.42,1.24,.73,.92,Math.PI/6);
      for(const x of [-.45,.2,.87])mesh(cube,"#e4f7ff",x,.92,.2,.08,.56,.08);
    }else if(bioma==="eclipse"){
      mesh(pole,p.borda,.16,.50,-.45,.74,.52,.74);
      mesh(pebble,p.telha,.16,1.2,-.45,.52,1.07,.47);
      mesh(pebble,p.luz,.16,2.03,-.45,.30,.26,.25);
    }else{
      // Porta interrompida: pedras diferentes, abóbada faltando e um tronco que tomou a alvenaria.
      mesh(cube,p.borda,-.07,.31,-.49,2.12,.19,1.47,.08);
      const pedraVelha=["#b7aa91","#948776","#bca885","#a49a83","#8c897a"];
      for(const [lado,altura,muralha] of [[-1,5,-.54],[1,3,-.64]]){
        for(let i=0;i<altura;i++){
          const bloco=mesh(cube,pedraVelha[(i+lado+6)%5],.05+lado*.89+(i%2)*.045,.36+i*.235,muralha,.49-i*.031,.23,.56-(i%3)*.016,lado*.043*i);
          bloco.rotation.z=(i%3-1)*.043;
          if((i+lado)%2===0)mesh(pebble,i%3?"#63774d":"#53694c",.13+lado*.99,.45+i*.231,muralha+.22,.18,.065,.18,.17*i);
        }
      }
      for(let i=3;i<9;i++){
        const a=i*Math.PI/10,x=.046+Math.cos(a)*.78,y=1.09+Math.sin(a)*.72;
        const bloco=mesh(cube,pedraVelha[i%5],x,y,-.59,.30,.26,.50,-.027*i);
        bloco.rotation.z=a-Math.PI/2;
      }
      mesh(aro,"#b17a4c",-.79,1.37,-.294,.12,.12,.12);
      mesh(pebble,"#d1c18f",-.79,1.37,-.29,.048,.048,.039);
      for(const [x,z,h] of [[1.13,-.24,.13],[1.36,-.59,.22],[.98,.13,.15],[1.67,.19,.12],[-.76,-.01,.14],[1.79,-.29,.17],[.38,-1.2,.12]]){
        mesh(pebble,pedraVelha[Math.floor(x*10+30)%5],x,.22+h*.43,z,h*1.4,h,.225,x*.86);
      }
      const a=mesh(pole,"#625441",1.42,.64,-1.11,.15,1.37,.12);a.rotation.z=-.43;
      const ram=mesh(pole,"#6b5941",1.26,1.08,-1.08,.07,.62,.067);ram.rotation.z=.75;
      mesh(crown,"#697e49",1.76,1.31,-1.11,.55,.32,.48,.20);
      mesh(crown,"#89915a",1.22,1.38,-1.24,.32,.25,.30,.76);
      for(const [x,z] of [[-1.86,1.54],[-1.62,1.43],[-1.35,1.32]]){
        mesh(cube,"#ad8659",x,.248,z,.19,.11,.6,-.52);
      }
    }
    for(const [x,z,k] of [[-2.69,-.42,1.04],[2.45,-1.07,1.19],[1.98,1.12,.81],[-1.09,-1.94,.70],[2.87,.20,.70]]){
      mesh(pole,"#835938",x,.38,z,.10,.65*k,.10);
      mesh(cone,p.arvore,x,.78*k,z,.63*k,.90*k,.54*k,.22);
      mesh(crown,p.copa,x-.13,.99*k,z-.03,.50*k,.62*k,.49*k,.75);
    }
    for(let i=0;i<27;i++){
      const a=i*2.399,r=1.7+i%4*.31,x=Math.cos(a)*r,z=Math.sin(a)*r*.74;
      if(Math.abs(x)<1.3&&Math.abs(z)<1.5)continue;
      mesh(pebble,i%3===0?p.luz:i%2?p.copa:p.arvore,x,.29,z,.11+(i%3)*.11,.10,.19,i*.84);
    }
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible=true,frame=0;
    const loop=(t:number)=>{
      if(visible){const a=t/1000;ilha.position.y=motion.matches?0:Math.sin(a*1.34)*.065;ilha.rotation.y=motion.matches?0:Math.sin(a*.58)*.067;render.render(scene,camera);}
      frame=requestAnimationFrame(loop);
    };
    const tamanho=()=>{
      const {width:w,height:h}=host.getBoundingClientRect();
      if(!w||!h)return;
      const x=w/h,y=Math.max(3.83,4.08/x);
      camera.left=-y*x;camera.right=y*x;camera.top=y;camera.bottom=-y;camera.updateProjectionMatrix();
      render.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));render.setSize(w,h,false);render.render(scene,camera);
    };
    const rs=new ResizeObserver(tamanho), emTela=new IntersectionObserver(([ev])=>{visible=ev.isIntersecting;});
    rs.observe(host);emTela.observe(host);tamanho();frame=requestAnimationFrame(loop);
    return ()=>{cancelAnimationFrame(frame);rs.disconnect();emTela.disconnect();render.domElement.remove();geometries.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());render.dispose();render.forceContextLoss();};
  },[bioma]);
  return <div className="aq-island" ref={caixa} role="img" aria-label="Maquete isométrica do bioma selecionado">
    <svg viewBox="0 0 500 350" aria-hidden="true" className="aq-island-fallback">
      <ellipse cx="255" cy="272" rx="152" ry="35" fill="#164d98" opacity=".35"/>
      <path fill="#785f85" d="M83 210l163 81 160-84-17 51-144 63-145-68z"/>
      <path fill="#87d474" d="M83 210l162-86 161 83-160 84z"/>
      <path fill="#f0ca83" d="M106 226l110-60 29 12-110 61zm167-56 78 42-23 13-76-42z"/>
      <path fill="#ad805e" d="M183 167v-54l57 28v56zm56 32 66-35v-55l-66 32z"/>
      <path fill="#efc99d" d="M180 112l62-33 66 29-67 37z"/>
      <path fill="#dd7f50" d="M173 112l59-57 86 50-77 46z"/>
      <path fill="#378a68" d="M115 181l23-59 23 56zm181 55 23-66 25 57z"/>
    </svg>
  </div>;
}

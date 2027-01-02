import { MOVIMENTOS_MOB, animacoesMob, controlarAnimacaoMob, type MovimentoMob } from "./animacoesMobWilddraw";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import * as T from "three";
import type { FichaBestiario } from "./bestiarioJardim";
import { carregarModeloBestiario,type BiomaBestiario } from "./catalogosBestiario";
import { descartarModelo } from "./modeloBestiarioJardim";

type Palco={trocar:(objeto:T.Group,flutua:boolean,bioma:BiomaBestiario)=>void;mostrar:(angulo:number,zoom:number)=>void;tocar:(mov?:MovimentoMob)=>void;fechar:()=>void};
function criarPalco(host:HTMLDivElement,aviso:(falhou:boolean)=>void):Palco{
  const render=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
  render.setClearColor(0,0);render.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
  render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.26;
  render.domElement.setAttribute("aria-hidden","true");host.append(render.domElement);
  const cena=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,75);
  cena.add(new T.HemisphereLight("#e9dfbf","#34332a",2.3));
  const principal=new T.DirectionalLight("#ffe3bd",3);principal.position.set(-3,5,5);cena.add(principal);
  const recorte=new T.DirectionalLight("#a1ccaf",2.8);recorte.position.set(3,4,-5);cena.add(recorte);
  const conjunto=new T.Group();cena.add(conjunto);
  const base=new T.Group();
  const prato=new T.Mesh(new T.CylinderGeometry(1.18,1.24,.12,64),new T.MeshStandardMaterial({color:"#474e3c",roughness:.94}));
  prato.position.y=-.075;base.add(prato);
  const filete=new T.Mesh(new T.TorusGeometry(1.1,.008,6,64),new T.MeshStandardMaterial({color:"#887b4a"}));
  filete.rotation.x=-Math.PI/2;filete.position.y=-.012;base.add(filete);conjunto.add(base);
  const pivor=new T.Group();conjunto.add(pivor);
  let limites:T.Vector3[]=[];
  const projetado=new T.Vector3(),eixoVertical=new T.Vector3(0,1,0);
  let modelo:T.Group|undefined, altura=1,largura=1,ang=.46,zoom=1,perdido=false;
  function pintar(){
    const {clientWidth:w,clientHeight:h}=host;
    if(w<1||h<1||perdido)return;
    render.setSize(w,h,false);camera.aspect=w/h;
    const foco=altura*.49;
    const folga=(largura>altura*1.25?1.15:1)*((modelo?.name==="mariposa"||modelo?.name==="cervo"||modelo?.name==="aranha-estufa")&&posar?1.22:1)*((modelo?.name==="lebre-neve"||modelo?.name==="urso-bruma")&&posar?1.40:1)*(modelo?.name==="caranguejo-tanque"&&posar?1.32:1)*(modelo?.name==="corvo-astrolabio"&&posar?1.26:1)*(modelo?.name==="astronomo-oculto"&&posar?1.18:1)*(modelo?.name==="esfinge-partida"&&posar?1.39:1)*(modelo?.name==="rei-anel"&&posar?1.22:1)*(modelo?.name==="sapo-taboa"&&posar?1.19:1)*(modelo?.name==="garca-lodo"&&posar?1.24:1)*(modelo?.name==="tatu-do-prisma"&&posar?1.30:1);
    let d=Math.max(altura*2.04,largura*2.0/camera.aspect,2.7)*folga;
    function posicionar(distancia:number){
      camera.position.set(0,foco+distancia*.19,distancia);camera.lookAt(0,foco,0);
      camera.updateProjectionMatrix();camera.updateMatrixWorld();
    }
    // Mantém a silhueta inteira na vista inicial, inclusive após girar modelos profundos.
    for(let i=0;i<6;i++){
      posicionar(d);
      if(limites.every(c=>{
        projetado.copy(c).applyAxisAngle(eixoVertical,ang).project(camera);
        return Math.abs(projetado.x)<.91&&Math.abs(projetado.y)<.91;
      }))break;
      d*=1.075;
    }
    posicionar(d/zoom);
    pivor.rotation.y=ang;
    render.render(cena,camera);
  }
  let biomaAtual:BiomaBestiario="jardim";
  let posar:ReturnType<typeof controlarAnimacaoMob>, quadro=0;
  function parar(){
    if(quadro)cancelAnimationFrame(quadro);
    quadro=0;
  }
  const resize=new ResizeObserver(pintar);resize.observe(host);
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;aviso(true);};
  const voltou=()=>{perdido=false;aviso(false);pintar();};
  render.domElement.addEventListener("webglcontextlost",perdeu);
  render.domElement.addEventListener("webglcontextrestored",voltou);
  return {
    trocar(objeto,flutua,bioma){
      if(modelo){pivor.remove(modelo);descartarModelo(modelo);}
      parar();biomaAtual=bioma;posar=controlarAnimacaoMob(objeto,bioma);
      modelo=objeto;const caixa=new T.Box3().setFromObject(modelo);
      const s=caixa.getSize(new T.Vector3()),p=caixa.getCenter(new T.Vector3());
      // O voo pertence à silhueta, não a um erro de ancoragem do pé.

      modelo.position.set(-p.x,flutua?0:-caixa.min.y,-p.z);
      pivor.add(modelo);altura=flutua?caixa.max.y:s.y;largura=Math.hypot(s.x,s.z);
      limites=[-s.x/2,s.x/2].flatMap(x=>[flutua?caixa.min.y:0,altura].flatMap(y=>[-s.z/2,s.z/2].map(z=>new T.Vector3(x,y,z))));
      base.scale.setScalar(Math.max(.67,largura*.49));pintar();
    },
    mostrar(a,z){ang=a;zoom=z;pintar();},
    tocar(mov){
      parar();posar?.(undefined);pintar();
      const dur=mov&&modelo?animacoesMob(modelo.name,biomaAtual)?.[mov]:undefined;
      if(!posar||!mov||!dur)return;
      const inicio=performance.now();
      const ciclo=(agora:number)=>{
        const t=Math.max(0,(agora-inicio)/1000);
        posar?.(mov,mov==="Caminhada"?t:Math.min(t,dur));
        if(!perdido&&render.domElement.width>0)render.render(cena,camera);
        quadro=mov==="Caminhada"||t<dur?requestAnimationFrame(ciclo):0;
      };
      quadro=requestAnimationFrame(ciclo);
    },
    fechar(){
      parar();
      resize.disconnect();
      render.domElement.removeEventListener("webglcontextlost",perdeu);
      render.domElement.removeEventListener("webglcontextrestored",voltou);
      descartarModelo(cena);render.dispose();render.forceContextLoss();render.domElement.remove();
    },
  };
}

export default function VisorBestiario({mob,bioma}:{mob:FichaBestiario;bioma:BiomaBestiario}){
  const host=useRef<HTMLDivElement>(null),palco=useRef<Palco|null>(null);
  const estado=useRef({angulo:.46,zoom:1}),arrasto=useRef<number|null>(null);
  const [falhou,avisar]=useState(false);
  useEffect(()=>{
    if(!host.current)return;
    try{palco.current=criarPalco(host.current,avisar);}
    catch{avisar(true);}
    return ()=>{palco.current?.fechar();palco.current=null;};
  },[]);
  const [modeloFalhou,setModeloFalhou]=useState(false);
  const temAnimacao=!!animacoesMob(mob.id,bioma);
  useEffect(()=>{
    let ativo=true;
    void carregarModeloBestiario(bioma,mob).then(objeto=>{
      if(!ativo||!palco.current){descartarModelo(objeto);return;}
      palco.current.trocar(objeto,mob.flutua??mob.id==="mariposa",bioma);setModeloFalhou(false);
    }).catch(()=>{if(ativo)setModeloFalhou(true);});
    return ()=>{ativo=false;};
  },[bioma,mob]);
  function mostrar(angulo:number,zoom=estado.current.zoom){
    estado.current={angulo,zoom:T.MathUtils.clamp(zoom,.77,1.55)};palco.current?.mostrar(angulo,estado.current.zoom);
  }
  function arrastar(e:PointerEvent<HTMLDivElement>){
    if(arrasto.current===null)return;
    mostrar(estado.current.angulo+(e.clientX-arrasto.current)*.011);arrasto.current=e.clientX;
  }
  return <div className={temAnimacao?"wd-best-visual wd-best-visual-animado":"wd-best-visual"}>
    <div className="wd-best-palco" ref={host} role="img" aria-label={`Modelo 3D de ${mob.nome}: ${mob.marca}`}
      onPointerDown={e=>{if(e.button!==0||!e.isPrimary)return;arrasto.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId);}}
      onPointerMove={arrastar} onLostPointerCapture={()=>{arrasto.current=null;}}
      onPointerUp={()=>{arrasto.current=null;}} onPointerCancel={()=>{arrasto.current=null;}}/>
    {falhou||modeloFalhou?<div className="wd-best-sem3d" role="status">O 3D não está disponível neste dispositivo.</div>:<div className="wd-best-controles" role="group" aria-label="Controles do modelo 3D">
      <button type="button" aria-label="Girar à esquerda" onClick={()=>mostrar(estado.current.angulo-.42)}>↶</button>
      <button type="button" aria-label="Girar à direita" onClick={()=>mostrar(estado.current.angulo+.42)}>↷</button>
      <button type="button" aria-label="Afastar" onClick={()=>mostrar(estado.current.angulo,estado.current.zoom/1.15)}>−</button>
      <button type="button" aria-label="Aproximar" onClick={()=>mostrar(estado.current.angulo,estado.current.zoom*1.15)}>+</button>
      <button type="button" className="wd-best-reset" onClick={()=>mostrar(.46,1)}>Vista inicial</button>
    </div>}
    {temAnimacao&&!falhou&&!modeloFalhou&&<div className="wd-best-controles wd-best-animacoes" role="group" aria-label="Animações do inimigo">
      {MOVIMENTOS_MOB.map(mov=><button key={mov} type="button" onClick={()=>palco.current?.tocar(mov)}>{mov==="Caminhada"&&(mob.flutua??mob.id==="mariposa")?"Voo":mov}</button>)}
      <button type="button" onClick={()=>palco.current?.tocar()}>Parar</button>
    </div>}
  </div>;
}

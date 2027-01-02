import {poseEfeitoFamiliarPermanenteWilddraw,poseProjetilFamiliarPermanenteWilddraw,type PecaEfeitoFamiliarPermanente} from "./efeitosFamiliaresPermanentesWilddraw";
import {idVisualFamiliarPermanente} from "./modelosFamiliaresPermanentesWilddraw";
import {useEffect,useRef,useState} from "react";
import * as T from "three";
import IconeFamiliarPermanenteWilddraw from "./IconeFamiliarPermanenteWilddraw";
import {criarModeloFamiliarPermanenteWilddraw} from "./modelosFamiliaresPermanentesWilddraw";
import "./VisorFamiliarPermanenteWilddraw.css";
/** Uma única instância WebGL no painel; modelo idêntico à arena, sem estado de conta. */
export default function VisorFamiliarPermanenteWilddraw({id,nivel=1,equipamento,ativo=true}:{id:string;nivel?:number;equipamento?:string;ativo?:boolean}){
 const host=useRef<HTMLDivElement>(null),[falhou,setFalhou]=useState(false),acao=useRef(-999),giro=useRef(-.26);
 useEffect(()=>{
  if(!ativo||!host.current)return;const el=host.current;
  let render:T.WebGLRenderer;
  try{render=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});}catch{setFalhou(true);return;}
  setFalhou(false);const m=criarModeloFamiliarPermanenteWilddraw(id,equipamento);if(!m){render.dispose();render.forceContextLoss();setFalhou(true);return;}
  const cena=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,15);cam.up.set(0,0,1);cam.position.set(2,-3,1.75);cam.lookAt(0,0,.23);
  const luz=new T.DirectionalLight("#ffead3",3.15);luz.position.set(2,-3,5);const recorte=new T.DirectionalLight("#c6e8ea",1.65);recorte.position.set(-3,2,2);
  cena.add(luz,recorte,new T.HemisphereLight("#eee9ce","#44534a",2),m.grupo);
  const geo=new T.CylinderGeometry(.65,.69,.03,28),mat=new T.MeshStandardMaterial({color:"#625e48",roughness:.9}),base=new T.Mesh(geo,mat);base.rotation.x=Math.PI/2;base.position.z=-.04;cena.add(base);
  const formas={folha:new T.IcosahedronGeometry(1,0),cristal:new T.OctahedronGeometry(1,0),aro:new T.TorusGeometry(1,.055,5,22),gota:new T.SphereGeometry(1,8,5),marca:new T.BoxGeometry(1,1,1)};
  const fx=Array.from({length:16},()=>{const material=new T.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:0,depthWrite:false}),mesh=new T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>(formas.folha,material);mesh.visible=false;cena.add(mesh);return mesh;});
  const alvo=new T.Mesh(new T.CylinderGeometry(.09,.12,.19,10),new T.MeshStandardMaterial({color:"#64564b",roughness:.9}));alvo.rotation.x=Math.PI/2;alvo.position.set(.60,0,.08);alvo.visible=false;cena.add(alvo);
  function pintar(ps:PecaEfeitoFamiliarPermanente[]){fx.forEach((mesh,i)=>{const p=ps[i];mesh.visible=!!p&&p.op>.05;if(!p)return;mesh.geometry=formas[p.forma];mesh.material.color.set(p.cor);mesh.material.opacity=p.op;mesh.position.set(p.x,-p.y,p.z);mesh.rotation.z=-p.giro;mesh.scale.set(p.sx*.58,p.sy*.58,p.sz*.58);});}
  render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.05;render.setClearColor(0,0);el.append(render.domElement);
  render.domElement.dataset.familiar=id;
  const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight),r=w/h,zoom=.77;cam.left=-zoom*r;cam.right=zoom*r;cam.top=zoom;cam.bottom=-zoom;cam.updateProjectionMatrix();render.setPixelRatio(Math.min(devicePixelRatio||1,1.5));render.setSize(w,h);};
  const ob=new ResizeObserver(resize);ob.observe(el);resize();let raf=0,visivel=true,perdido=false;const io=new IntersectionObserver(es=>{visivel=es.some(e=>e.isIntersecting);});io.observe(el);
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;setFalhou(true);};render.domElement.addEventListener("webglcontextlost",perdeu);
  const loop=(agora:number)=>{raf=requestAnimationFrame(loop);if(!visivel||perdido||document.hidden)return;const t=agora/1000,idade=t-acao.current,a=Math.max(0,1-idade/.75),fid=idVisualFamiliarPermanente(id),demonstrando=idade>=0&&idade<1.3;
    m.grupo.rotation.z=demonstrando?0:giro.current+.07*Math.sin(t*.55);m.animar({tempo:t,andar:demonstrando?0:.42+.38*Math.sin(t*1.6)**2,ataque:a});
    alvo.visible=!!fid&&demonstrando;let ps:PecaEfeitoFamiliarPermanente[]=[];
    if(fid&&demonstrando){
      const atira=fid==="familiar-raposa-musgo"||fid==="familiar-coruja-geada";
      if(atira&&idade>=.12&&idade<.48){const f=Math.min(1,(idade-.12)/.36);ps=poseProjetilFamiliarPermanenteWilddraw(fid,{x:.28+.32*f,y:0,vx:1,vy:0},.32*f,t).map(p=>({...p,z:fid==="familiar-coruja-geada"?.60-.2*f:.28}));}
      else if(idade>=(atira?.48:.12))ps=poseEfeitoFamiliarPermanenteWilddraw(fid,{x:.24,y:0,z:.22},{x:.60,y:0,z:.06},idade-(atira?.48:.12),.30).map(p=>({...p,x:.36+(p.x-.36)*.68,y:p.y*.6,z:p.z*.6}));
    }
    pintar(ps);render.render(cena,cam);};
  raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);io.disconnect();ob.disconnect();render.domElement.removeEventListener("webglcontextlost",perdeu);m.destruir();geo.dispose();mat.dispose();for(const g of Object.values(formas))g.dispose();for(const f of fx)f.material.dispose();alvo.geometry.dispose();alvo.material.dispose();render.dispose();render.forceContextLoss();render.domElement.remove();};
 },[id,equipamento,ativo]);
 return <div className="wd-familiar-visor"><div className="wd-familiar-palco" ref={host} role="img" aria-label={"Familiar "+id}>{(!ativo||falhou)&&<IconeFamiliarPermanenteWilddraw id={id} size={100}/>}</div><div className="wd-familiar-acoes"><small>Nv. {Math.max(1,nivel)}</small><button type="button" aria-label="Girar familiar" onClick={()=>giro.current+=Math.PI/3}>↻</button><button type="button" onClick={()=>acao.current=performance.now()/1000}>Habilidade</button></div></div>;
}

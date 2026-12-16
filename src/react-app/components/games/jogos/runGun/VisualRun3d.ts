import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { EstadoRun, FaseRun } from "@/react-app/utils/games/runGun";
import { CORES_JOGADORES } from "../../central/sprites";

const TEMAS = {
  costa: { ceu: 0x8ec6c3, estrutura: 0x676c5e, piso: 0x435c64, energia: 0xffab5e, frio: 0x7df0df },
  ferrovia: { ceu: 0x7e8caf, estrutura: 0x465269, piso: 0x393c46, energia: 0xffbc72, frio: 0x91d7fa },
  fortaleza: { ceu: 0x685c79, estrutura: 0x464354, piso: 0x363c52, energia: 0xff744f, frio: 0x9ab9ff },
};
const W=16, H=W*9/16, PITCH=.49, Z=H/Math.sin(PITCH);
const eixoX=(x:number)=>(x-.5)*W;
const eixoZ=(y:number)=>(y-.71)*Z;
const lerp=T.MathUtils.lerp;

export function criarVisualRun3d(caixa:HTMLElement,fase:FaseRun,vagas:number){
  let r:T.WebGLRenderer;
  try { r=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"}); } catch { return null; }
  const tela=r.domElement;
  tela.setAttribute("aria-hidden","true");
  tela.style.cssText="position:absolute;inset:0;margin:auto;pointer-events:none;border-radius:12px;display:none";
  caixa.prepend(tela);

  const t=TEMAS[fase], cena=new T.Scene();
  cena.background=new T.Color(t.ceu);
  cena.fog=new T.Fog(t.ceu,20,47);
  const camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,70);
  const alvo=eixoZ(.50);
  camera.position.set(0,18*Math.sin(PITCH),18*Math.cos(PITCH)+alvo);
  camera.lookAt(0,0,alvo);
  const sol=new T.DirectionalLight(0xffe7cd,2.45); sol.position.set(-4,8,5);
  const contorno=new T.DirectionalLight(t.frio,1.5); contorno.position.set(5,2,-8);
  cena.add(sol,contorno,new T.HemisphereLight(0xd2eaff,0x40334b,1.45));
  r.toneMapping=T.ACESFilmicToneMapping; r.toneMappingExposure=1.13;

  const geos=new Set<T.BufferGeometry>(), mats=new Set<T.Material>();
  const geo=<G extends T.BufferGeometry>(g:G)=>{geos.add(g);return g;};
  function mat(color:T.ColorRepresentation,metalness=.15,roughness=.7,emissiveIntensity=0){
    const m=new T.MeshStandardMaterial({color,metalness,roughness,emissive:color,emissiveIntensity});
    mats.add(m); return m;
  }
  const box=geo(new T.BoxGeometry(1,1,1)), esfera=geo(new T.SphereGeometry(1,14,10));
  const octa=geo(new T.OctahedronGeometry(1)), tubo=geo(new T.CylinderGeometry(.5,.5,1,12));
  const capsula=geo(new T.CapsuleGeometry(.5,.45,4,8)), disco=geo(new T.CircleGeometry(1,20));
  const roda=geo(new T.TorusGeometry(.45,.12,6,14));
  const aro=geo(new T.TorusGeometry(1,.027,6,24));
  const chanfro=(()=>{
    const s=new T.Shape();s.moveTo(-.48,-.29);s.lineTo(-.34,-.45);s.lineTo(.36,-.45);
    s.lineTo(.48,-.24);s.lineTo(.48,.28);s.lineTo(.34,.45);s.lineTo(-.34,.45);s.lineTo(-.48,.28);s.closePath();
    return geo(new T.ExtrudeGeometry(s,{depth:.78,bevelEnabled:true,bevelSize:.045,bevelThickness:.045,bevelSegments:2})).translate(0,0,-.39);
  })();
  const estrutura=mat(t.estrutura,.32,.61), piso=mat(t.piso,.24,.77), escuro=mat(0x1b2b35,.29,.64);
  const liga=mat(0x8396a2,.52,.41), luz=mat(t.energia,.15,.38,.73), frio=mat(t.frio,.13,.48,.68);
  const inimigo=mat(0xb55d52,.41,.50), resgate=mat(0x62d7ad,.16,.48,.38);
  const bom=mat(0xffd377,.12,.40,.92), ruim=mat(0xff6878,.10,.38,.97);
  const sombra=new T.MeshBasicMaterial({color:0x111b25,opacity:.39,transparent:true,depthWrite:false,side:T.DoubleSide});mats.add(sombra);
  function grupo(p:T.Object3D,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
  function m(p:T.Object3D,g:T.BufferGeometry,a:T.Material,x:number,y:number,z:number,sx=1,sy=1,sz=1){
    const o=new T.Mesh(g,a);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  }
  const set=grupo(cena);
  const baseFundo=mat(fase==="costa"?0x416c68:t.piso,.07,.94);
  m(set,box,baseFundo,0,-.45,-10.6,42,.34,11.3);
  m(set,box,estrutura,0,-.25,-8.6,35,.38,4.8);
  for(let i=-8;i<=8;i++){
    const x=i*1.35;
    m(set,box,liga,x,-.03,-6.38,.49,.045,.076);
    if(fase==="costa")m(set,box,frio,x-.28,-.26,-5.91,.20+(i%3+3)*.06,.016,.026);
  }
  // Pistas totalmente decorativas. Espaço lógico 2D e regras continuam no motor existente.
  m(set,box,piso,0,-.22,0,27,.42,10.6);
  m(set,box,estrutura,0,-.27,-5.35,27,.58,.75);
  m(set,box,liga,0,.002,-4.90,27,.015,.060);
  m(set,box,liga,0,.002,4.90,27,.015,.060);
  for (let i=-8;i<=8;i++){
    const x=i*1.06;
    for(const z of [-4.62,4.62]){
      m(set,box,luz,x,.008,z,.49,.015,.058);
      m(set,box,escuro,x-.32,.006,z,.06,.009,.18);
    }
    m(set,box,estrutura,x,.002,0,.017,.007,9.50);
    if(i%3===0){
      m(set,box,estrutura,x,.055,3.70,.63,.11,.52);
      for(const z of [3.57,3.83]) m(set,box,liga,x,.118,z,.43,.013,.026);
    }
  }
  for(const z of [-6.47,-7.12]) m(set,box,liga,0,.02,z,27,.11,.072);
  for(let i=-7;i<=7;i++) m(set,box,escuro,i*1.10,-.025,-6.80,.27,.13,1.12);
  for(let i=0;i<9;i++){
    const x=(i-4)*2.27, y=.95+(i*7%5)*.27, z=-8.2-(i%2)*.7;
    if(fase==="costa"){
      m(set,box,estrutura,x,.55,z,1.85,1.1,.84);
      for(let j=0;j<5;j++)m(set,box,liga,x-.72+j*.36,.58,z+.434,.042,.82,.042);
      m(set,box,escuro,x,y,z-.76,1.8,1.65,.11);
      m(set,box,luz,x+.32,y+.64,z-.66,.34,.055,.06);
      if(i%3===0){
        m(set,box,liga,x-1,1.5,-10,.11,3.9,.14);
        m(set,box,liga,x-.2,3.42,-10,1.83,.15,.18);
        m(set,box,escuro,x+.5,2.87,-10,.036,.93,.045);
      }
    }else if(fase==="ferrovia"){
      m(set,chanfro,estrutura,x,.76,z,2.14,1.40,1.1);
      m(set,box,escuro,x,.84,z+.50,1.79,.52,.1);
      for(let j=0;j<3;j++)m(set,box,j===1?frio:liga,x-.55+.55*j,.85,z+.57,.33,.23,.038);
      for(const v of [-.70,.70])m(set,esfera,escuro,x+v,.15,z+.42,.26,.26,.14);
    }else{
      m(set,chanfro,estrutura,x,.70+y*.44,z,1.72,y*1.30,1.13);
      m(set,box,escuro,x,y*.6,z+.51,1.33,y*.91,.13);
      m(set,box,luz,x+.43,y*.64,z+.63,.075,y*.72,.045);
      m(set,tubo,liga,x-.45,y+.53,z-.19,.23,1.8,.23);
    }
  }
  const silhueta=mat(t.estrutura,0,.93);
  for(let i=0;i<14;i++){
    const x=(i-6.5)*2.15, y=(i*13%10)*.19;
    m(set,octa,silhueta,x,.15+y*.55,-12.5-(i%4)*.53,2.1,1.25+y,1.9).rotation.y=i*.71;
  }
  // Une a geometria fixa por material para baratear o cenário em telas móveis.
  set.updateMatrixWorld(true);
  const lotes=new Map<T.Material,T.Mesh[]>();
  set.traverse(obj=>{
    if(!(obj instanceof T.Mesh)||Array.isArray(obj.material))return;
    const mat=obj.material as T.Material, lista=lotes.get(mat)??[];lista.push(obj);lotes.set(mat,lista);
  });
  for(const [material,lista] of lotes){
    if(lista.length<2)continue;
    const clones=lista.map(o=>(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld));
    const unido=mergeGeometries(clones);
    clones.forEach(g=>g.dispose());
    if(!unido)continue;
    lista.forEach(o=>o.removeFromParent());set.add(new T.Mesh(geo(unido),material));
  }
  const sombraEm=(tamanho:number)=>{const o=m(cena,disco,sombra,0,.012,0,tamanho,tamanho*.67,1); o.rotation.x=-Math.PI/2;return o;};
  function agente(i:number){
    const raiz=grupo(cena), corpo=grupo(raiz,0, .68,0), cabeca=grupo(corpo,0,.37,0);
    const cor=mat(CORES_JOGADORES[i%CORES_JOGADORES.length],.31,.43);
    m(corpo,chanfro,cor,0,.06,0,.43,.48,.33);
    m(corpo,box,liga,0,.107,.17,.27,.18,.08);
    for(const z of [-.16,.16])m(corpo,box,escuro,-.16,.01,z,.12,.29,.17);
    m(cabeca,esfera,cor,0,0,0,.177,.165,.168);
    m(cabeca,chanfro,escuro,.104,-.015,.027,.125,.12,.221);
    m(cabeca,box,frio,.151,-.018,.035,.036,.060,.182);
    const bracos=[-1,1].map(lado=>{
      const ombro=grupo(corpo,0,.15,lado*.209);
      m(ombro,esfera,cor,0,-.03,0,.113,.114,.104);
      m(ombro,capsula,escuro,0,-.17,0,.128,.196,.137);
      return ombro;
    });
    const emissor=grupo(corpo,.27,-.045,.12);
    m(emissor,chanfro,liga,0,0,0,.28,.14,.15);
    m(emissor,box,escuro,.19,.018,0,.19,.068,.078);
    const flash=m(emissor,octa,bom,.31,0,0,.145,.065,.065);flash.visible=false;
    const pernas=[-1,1].map(lado=>{
      const coxa=grupo(raiz,0,.51,lado*.12);
      m(coxa,capsula,cor,0,-.10,0,.173,.146,.163);
      const canela=grupo(coxa,0,-.23,0);
      m(canela,capsula,escuro,0,-.091,0,.159,.139,.154);
      m(canela,chanfro,liga,.058,-.211,0,.27,.12,.164);
      return {coxa,canela};
    });
    const veiculo=grupo(cena);
    m(veiculo,chanfro,cor,0,.38,0,1.0,.49,.57);
    m(veiculo,chanfro,liga,.07,.63,0,.48,.27,.36);
    m(veiculo,box,frio,.45,.65,0,.14,.067,.21);
    const rodas:T.Mesh[]=[];
    for(const z of [-.32,.32])for(const x of [-.34,.0,.34]){
      rodas.push(m(veiculo,roda,escuro,x,.20,z,.42,.42,.45));
      m(veiculo,esfera,liga,x,.20,z*1.12,.079,.079,.03);
    }
    return {raiz,corpo,cabeca,bracos,pernas,emissor,flash,veiculo,rodas,sombra:sombraEm(.40),corrida:0,disparo:0};
  }
  const pilotos=Array.from({length:vagas},(_,i)=>agente(i));
  function robo(){
    const raiz=grupo(cena), drone=grupo(raiz,0,.57,0), mech=grupo(raiz);
    m(drone,chanfro,inimigo,0,.07,0,.64,.25,.52);
    m(drone,chanfro,escuro,-.26,-.02,0,.26,.13,.33);
    m(drone,box,ruim,-.40,-.02,0,.05,.055,.21);
    const rotores=[-.35,.35].map(z=>{const r=grupo(drone,0,.16,z);
      m(r,tubo,liga,0,0,0,.34,.10,.34);
      m(r,box,escuro,0,.066,0,.45,.020,.10);
      m(r,box,escuro,0,.066,0,.10,.020,.45);
      return r;});
    m(mech,chanfro,inimigo,0,.64,0,.59,.55,.55);
    m(mech,chanfro,liga,-.05,.98,0,.39,.25,.37);
    m(mech,box,ruim,-.272,.97,0,.055,.077,.28);
    const pes=[-.24,.24].map(z=>{const perna=grupo(mech,0,.50,z);
      m(perna,chanfro,escuro,0,-.19,0,.212,.38,.20);
      m(perna,chanfro,liga,-.045,-.395,0,.29,.14,.24);
      return perna;});
    return {raiz,drone,mech,rotores,pes,sombra:sombraEm(.43)};
  }
  const robos=Array.from({length:12},robo);
  const aliados=Array.from({length:2},()=>{
    const raiz=grupo(cena), brilho=m(raiz,aro,resgate,0,.05,0,.32,.32,.86);brilho.rotation.x=-Math.PI/2;
    m(raiz,capsula,resgate,0,.43,0,.30,.43,.27);
    m(raiz,esfera,liga,0,.79,0,.142,.14,.138);
    m(raiz,box,frio,0,1.08,0,.18,.067,.036);
    m(raiz,box,frio,0,1.08,0,.067,.18,.036);
    return {raiz,brilho};
  });
  const traces=Array.from({length:112},()=>m(cena,octa,bom,0,0,0,.15,.04,.045));
  const anteriores=new Map<number,EstadoRun["inimigos"][number]>();
  const tags=pilotos.map(()=>({x:0,y:0})); const tmp=new T.Vector3();
  let w=1,h=1, perdido=false;
  const onLost=(ev:Event)=>{ev.preventDefault();perdido=true;tela.style.display="none";};
  const onRestored=()=>{perdido=false;};
  tela.addEventListener("webglcontextlost",onLost);
  tela.addEventListener("webglcontextrestored",onRestored);
  function redimensionar(w0:number,h0:number){
    w=w0;h=h0;r.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1,Math.sqrt(1_250_000/(w*h))));r.setSize(w,h);
  }
  function desenhar(e:EstadoRun,prev:EstadoRun|null,alfa:number){
    if(perdido||r.getContext().isContextLost()){tela.style.display="none";return null;}
    const t=lerp(prev?.passo??e.passo,e.passo,alfa)/60;
    anteriores.clear();
    if(prev)for(const bot of prev.inimigos) anteriores.set(bot.id,bot);
    for(let i=0;i<pilotos.length;i++){
      const p=e.jogadores[i],rig=pilotos[i];const live=!!p?.vivo;
      rig.raiz.visible=live&&!p.veiculo;rig.veiculo.visible=live&&p.veiculo;rig.sombra.visible=live;
      if(!live)continue;
      const a=prev?.jogadores[i]?.vivo?prev.jogadores[i]:p;
      const x=eixoX(lerp(a.x,p.x,alfa)),z=eixoZ(lerp(a.y,p.y,alfa));
      const dx=p.x-a.x,dz=p.y-a.y;
      rig.corrida=lerp(rig.corrida,Math.min(1,Math.hypot(dx,dz)*190),.23);
      rig.disparo=lerp(rig.disparo,p.recarga>0&&p.recarga>(p.veiculo?4:9)?1:0,.45);
      const onda=t*Math.PI*4.4+i*.65, passo=rig.corrida;
      rig.raiz.position.set(x,0,z);rig.veiculo.position.set(x,0,z);rig.sombra.position.set(x,.014,z);
      rig.raiz.rotation.y=lerp(rig.raiz.rotation.y,T.MathUtils.clamp(-dz*53,-.24,.24),.17);
      rig.corpo.position.y=.68+.035*Math.abs(Math.sin(onda))*passo+.008*Math.sin(t*4);
      rig.corpo.rotation.y=.11*Math.sin(onda)*passo;
      rig.corpo.rotation.z=-.11*passo+.075*rig.disparo;
      rig.cabeca.rotation.y=.08*Math.sin(t*3+i);
      rig.emissor.position.x=.275-.085*rig.disparo;
      rig.flash.visible=rig.disparo>.39; rig.flash.scale.x=.14+.12*rig.disparo;
      rig.bracos.forEach((a,j)=>{a.rotation.z=1.06+Math.sin(onda+j*Math.PI)*.19*passo+.16*rig.disparo;});
      rig.pernas.forEach(({coxa,canela},j)=>{const s=Math.sin(onda+j*Math.PI);coxa.rotation.z=s*.58*passo;canela.rotation.z=-Math.max(0,-s)*.70*passo;});
      for(const roda of rig.rodas) roda.rotation.z=-t*8.5*passo;
      tmp.set(x,p.veiculo?1.08:1.38,z).project(camera);
      tags[i].x=(tmp.x+.999)*.5*w;tags[i].y=(1-tmp.y)*.5*h;
    }
    robos.forEach((rig,i)=>{
      const b=e.inimigos[i];rig.raiz.visible=!!b;rig.sombra.visible=!!b;if(!b)return;
      const a=anteriores.get(b.id)??b;
      const x=eixoX(lerp(a.x,b.x,alfa)),z=eixoZ(lerp(a.y,b.y,alfa)),drone=b.tipo==="drone";
      rig.raiz.position.set(x,0,z);rig.sombra.position.set(x,.013,z);
      rig.drone.visible=drone;rig.mech.visible=!drone;rig.raiz.scale.setScalar(b.tipo==="chefe"?1.4:1);
      if(drone){rig.drone.position.y=.58+.087*Math.sin(t*7+b.id);for(const o of rig.rotores)o.rotation.y=t*26;}
      else rig.pes.forEach((o,j)=>{o.rotation.z=.19*Math.sin(t*7+b.id+j*Math.PI);});
    });
    aliados.forEach((o,i)=>{const p=e.prisioneiros[i];o.raiz.visible=!!p;if(p){o.raiz.position.set(eixoX(p.x),0,eixoZ(p.y));o.brilho.scale.setScalar(.33+.045*Math.sin(t*8));}});
    let slot=0;
    for(const b of e.balas){
      if(slot>=traces.length)break;
      if(b.x<-.03||b.x>1.03||b.y<.36||b.y>.99)continue;
      const o=traces[slot++];o.visible=true;o.material=b.hostil?ruim:bom;
      o.position.set(eixoX(b.x-b.vx*(1-alfa)),.22,eixoZ(b.y-b.vy*(1-alfa)+.011));
      o.scale.set(b.explosiva?.128:.20,b.explosiva?.091:.04,b.explosiva?.091:.045);
    }
    for(let i=slot;i<traces.length;i++)traces[i].visible=false;
    try{r.render(cena,camera);tela.style.display="";return tags;}catch{perdido=true;tela.style.display="none";return null;}
  }
  function destruir(){
    tela.removeEventListener("webglcontextlost",onLost);tela.removeEventListener("webglcontextrestored",onRestored);
    geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());r.dispose();r.forceContextLoss();tela.remove();
  }
  return {redimensionar,desenhar,destruir};
}

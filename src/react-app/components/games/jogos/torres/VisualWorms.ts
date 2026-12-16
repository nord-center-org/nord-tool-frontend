import * as T from "three";
import { LH, LW, type EstadoTorres } from "@/react-app/utils/games/torres";

type Tema = { ceu: [string,string]; chao: string; topo: string };
type Ponto = {x:number;y:number};
export function criarVisualWorms(palco: HTMLElement, hud: HTMLCanvasElement, tema: Tema, cores: readonly string[]) {
  let gl:T.WebGLRenderer;
  try { gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"}); } catch { return null; }
  const tela=gl.domElement; tela.setAttribute("aria-hidden","true");
  tela.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden";
  palco.insertBefore(tela,hud);
  const cena=new T.Scene(), cam=new T.OrthographicCamera(0,LW,0,-LH,.1,100);
  cam.position.z=36;
  gl.toneMapping=T.ACESFilmicToneMapping;
  const sol=new T.DirectionalLight("#fff0cf",2.45), rebote=new T.DirectionalLight("#9bd9fa",1.3);
  sol.position.set(-9,14,12); rebote.position.set(7,-4,2);
  cena.add(sol,rebote,new T.HemisphereLight("#dfebff","#58424d",1.45));
  const cubo=new T.BoxGeometry(), esfera=new T.SphereGeometry(1,14,10), cristal=new T.DodecahedronGeometry(1);
  const anel=new T.TorusGeometry(1,.052,7,32), cilindro=new T.CylinderGeometry(1,1,1,12);
  const plano=new T.PlaneGeometry(), ponta=new T.ConeGeometry(1,1,7);
  const s=new T.Shape();
  s.moveTo(-.43,-.43);s.lineTo(.43,-.43);s.lineTo(.43,.43);s.lineTo(-.43,.43);s.closePath();
  const tijolo=new T.ExtrudeGeometry(s,{depth:.39,bevelEnabled:true,bevelThickness:.085,bevelSize:.047,bevelSegments:1,steps:1});
  const geos=[cubo,esfera,cristal,anel,cilindro,plano,ponta,tijolo];
  const mats:T.Material[]=[], lotes:T.InstancedMesh[]=[];
  function cor(c:string,metal=.1,emissive=0) {
    const m=new T.MeshStandardMaterial({color:c,roughness:metal>.4?.4:.74,metalness:metal,emissive:c,emissiveIntensity:emissive});
    mats.push(m); return m;
  }
  function mesh(g:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,a:number,b:number,d:number) {
    const o=new T.Mesh(g,m);p.add(o);o.position.set(x,-y,z);o.scale.set(a,b,d);return o;
  }
  const ceu=new T.ShaderMaterial({uniforms:{a:{value:new T.Color(tema.ceu[0])},b:{value:new T.Color(tema.ceu[1])}},vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 p;uniform vec3 a;uniform vec3 b;void main(){gl_FragColor=vec4(mix(b,a,pow(p.y,.73)),1.);\n#include <colorspace_fragment>\n}"});
  mats.push(ceu); mesh(plano,ceu,cena,LW/2,LH/2,-24,LW,LH,1);
  const nevoa=new T.MeshBasicMaterial({color:tema.ceu[0]}); mats.push(nevoa);
  const montanha=cor(tema.chao,.04), pico=cor(tema.topo,.03), nuvem=cor("#e9f4fa",0,.13), terra=cor(tema.chao,.09), musgo=cor(tema.topo,.12);
  mesh(esfera,nuvem,cena,LW*.75,LH*.25,-18,2.42,2.42,.25);
  for(let i=0;i<13;i++) {
    const x=(i+.25)*4, h=3.9+(i*29%9)*.78;
    const o=mesh(cristal,i%2?montanha:nevoa,cena,x,LH-4,-14,5.28,h,1.1);
    o.rotation.z=(i%3-1)*.21;
    const p=mesh(cristal,pico,cena,x+.15,LH-4-h*.61,-13.45,2.12,h*.41,.45);
    p.rotation.z=(i%3-1)*.21;
  }
  const nuvens=Array.from({length:5},(_,i)=>{
    const g=new T.Group();cena.add(g);
    for(let q=0;q<4;q++)mesh(esfera,nuvem,g,(q-1.5)*1.07,((q*7)%5)*.09,0,1.15,.36+q*.09,.20);
    return {g,x:i*12,y:3+(i*11)%9};
  });
  function lote(g:T.BufferGeometry,m:T.Material,n:number){
    const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;cena.add(o);lotes.push(o);return o;
  }
  const base=lote(cubo,terra,LW), grama=lote(cubo,musgo,LW), fragmentos=lote(cristal,cor("#ffffff",.12),52);
  const blocos=[lote(tijolo,cor("#bd854f",.13),LW*LH),lote(tijolo,cor("#abb6bc",.22),LW*LH),lote(tijolo,cor("#7c9fb8",.56),LW*LH)];
  const enfeites=lote(cubo,cor("#fff",.28),LW*LH);
  const d=new T.Object3D(), c=new T.Color();
  function inst(o:T.InstancedMesh,x:number,y:number,z:number,a:number,b:number,p:number,tom?:string,rot=0){
    if(o.count>=o.instanceMatrix.count)return;
    d.position.set(x,-y,z);d.scale.set(a,b,p);d.rotation.set(0,0,rot);d.updateMatrix();
    const i=o.count++;o.setMatrixAt(i,d.matrix);if(tom)o.setColorAt(i,c.set(tom));
  }
  function marcar(o:T.InstancedMesh){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
  let chaCache:number[]=[]; let blocoCache:number[]=[];
  function terreno(e:EstadoTorres) {
    if(chaCache.length!==e.chao.length || e.chao.some((y,i)=>y!==chaCache[i])) {
      chaCache=[...e.chao];base.count=0;grama.count=0;
      e.chao.forEach((y,x)=>{inst(base,x+.5,(y+LH)/2,-.7,1.02,LH-y,2.8);inst(grama,x+.5,y+.14,.02,1.025,.29,1.71);});
      marcar(base);marcar(grama);
    }
    if(blocoCache.length!==e.blocos.length || e.blocos.some((b,i)=>b!==blocoCache[i])) {
      blocoCache=[...e.blocos];blocos.forEach(o=>o.count=0);enfeites.count=0;
      for(let i=0;i<e.blocos.length;i++) {
        const mat=e.blocos[i];if(!mat)continue;
        const x=i%LW+.5,y=Math.floor(i/LW)+.5;
        inst(blocos[mat-1],x,y,.2,1,1,1,i%2?"#e6e6e6":"#ffffff");
        inst(enfeites,x,y+.20,.676,.61,.047,.037,["","#805833","#5c747d","#36536e"][mat]);
        if(mat===3) inst(enfeites,x-.29,y-.23,.677,.081,.075,.041,"#bfd4de");
      }
      blocos.forEach(marcar);marcar(enfeites);
    }
  }
  const dourado=cor("#ffd478",.46,.19), viseira=cor("#1c374b",.54), olhos=cor("#b6f4f8",.12,1.18);
  const reis=cores.slice(0,8).map((c,i)=>{
    const g=new T.Group(), rig=new T.Group();g.add(rig);cena.add(g);
    const capa=cor(c,.12,.19), escuro=cor("#172338",.15);
    mesh(esfera,capa,rig,0,-.66,1,.39,.51,.25);
    mesh(cristal,escuro,rig,0,-.37,.88,.34,.37,.28);
    mesh(esfera,viseira,rig,0,-1.09,1,.29,.274,.233);
    mesh(cubo,olhos,rig,0,-1.10,1.205,.30,.041,.046);
    mesh(cilindro,dourado,rig,0,-1.39,1,.286,.11,.225);
    for(const x of [-.19,0,.19])mesh(ponta,dourado,rig,x,-1.50,1,.076,.18,.077);
    const maos=[-1,1].map(k=>mesh(esfera,capa,rig,k*.38,-.66,1.10,.10,.183,.12));
    for(const k of [-1,1])mesh(cubo,escuro,rig,k*.15,-.11,1.01,.19,.22,.34);
    return{g,rig,maos,i};
  });
  const alvo=cor("#ac2e75",.35,.36), miolo=cor("#ffeeb2",.32,.51);
  const alvos=Array.from({length:5},()=>{
    const g=new T.Group();cena.add(g);
    mesh(anel,alvo,g,0,0,1,.54,.54,.7);
    mesh(anel,miolo,g,0,0,1,.35,.35,.7);
    const gema=mesh(cristal,alvo,g,0,0,1,.22,.22,.23);
    return {g,gema};
  });
  const orb=mesh(cristal,miolo,cena,0,0,1,.26,.26,.26);
  const brilho=mesh(anel,alvo,cena,0,0,1.3,.38,.38,.4);
  let perdido=false,morto=false,w0=0,h0=0,d0=0, tick=-1, projAnt:Ponto|null=null, projAtual:Ponto|null=null, idade=-1;
  const perdeu=(ev:Event)=>{ev.preventDefault();perdido=true;esconder();},voltou=()=>{perdido=false;};
  function esconder(){tela.style.visibility="hidden";}
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  return {
    esconder,
    desenhar(e:EstadoTorres,tempo:number,alfa:number,w:number,h:number,dpr:number,efeitos:readonly {x:number;y:number;t:number;vida:number;cor:string}[],vencedor:number|null){
      if(perdido||morto||w<1||h<1||gl.getContext().isContextLost()){esconder();return false;}
      const q=Math.min(1.5,dpr,Math.sqrt(950000/(w*h)));
      if(w!==w0||h!==h0||d0!==q){w0=w;h0=h;d0=q;gl.setPixelRatio(q);gl.setSize(w,h,false);}
      terreno(e);
      nuvens.forEach(n=>n.g.position.set((n.x+tempo*.61)%(LW+14)-7,-n.y,-16));
      reis.forEach(({g,rig,maos,i})=>{
        const r=e.reis[i];g.visible=!!r?.vivo;if(!r?.vivo)return;
        g.position.set(r.x,-r.y,0);
        rig.position.y=i===vencedor?Math.abs(Math.sin(tempo*6))*.44:Math.sin(tempo*3+i)*.035;
        rig.rotation.z=Math.sin(tempo*1.9+i)*.035;
        maos.forEach((m,j)=>{m.position.y=.65+Math.sin(tempo*3+i+j*2)*.08+(i===vencedor?.32:0);});
      });
      alvos.forEach(({g,gema},i)=>{const a=e.alvos[i];g.visible=!!a;if(a){g.position.set(a.x,-a.y,0);gema.rotation.set(tempo*.85,tempo*1.9,0);}});
      const p=e.projetil;
      if(tick!==e.passo){projAnt=p&&p.idade>=idade&&e.passo>tick&&projAtual?projAtual:null;projAtual=p?{x:p.x,y:p.y}:null;idade=p?.idade??-1;tick=e.passo;}
      orb.visible=brilho.visible=!!p;
      if(p){
        const x=projAnt?T.MathUtils.lerp(projAnt.x,p.x,alfa):p.x,y=projAnt?T.MathUtils.lerp(projAnt.y,p.y,alfa):p.y;
        orb.position.set(x,-y,1.28);orb.scale.setScalar(p.arma==="bomba"?.37:.247);orb.rotation.set(tempo*4,tempo*7,tempo*3);
        brilho.position.copy(orb.position);brilho.rotation.set(.37,tempo*2,tempo*3);brilho.scale.setScalar(p.arma==="bomba"?.58:.36);
      }
      fragmentos.count=0;
      for(const f of efeitos.slice(-52)) {
        const v=Math.max(.03,.17*(1-f.t/f.vida));
        inst(fragmentos,f.x,f.y,1.2+Math.sin(f.x)*.56,v,v*1.3,v,f.cor,f.t*9);
      }
      marcar(fragmentos);
      try{gl.render(cena,cam);tela.style.visibility="";return true;}catch{esconder();return false;}
    },
    destruir(){
      if(morto)return;morto=true;
      tela.removeEventListener("webglcontextlost",perdeu); tela.removeEventListener("webglcontextrestored",voltou);
      lotes.forEach(o=>o.dispose()); geos.forEach(o=>o.dispose()); mats.forEach(o=>o.dispose());
      gl.dispose();gl.forceContextLoss();tela.remove();
    }
  };
}


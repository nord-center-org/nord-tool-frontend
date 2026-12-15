import * as T from "three";
import { CARRINHOS, CHAO, LH, LW, type EstadoMineracao } from "@/react-app/utils/games/mineracao";

type TemaMina3D={ceu:readonly string[];terra:string;cascalho:string;pedra:string;dura:string;fundo:string};
type Pos={x:number;y:number};
export function posMineiro(atual:Pos,antes:Pos|undefined,alfa:number):Pos{
  if(!antes||Math.abs(atual.x-antes.x)+Math.abs(atual.y-antes.y)>1.15)return atual;
  const t=Math.max(0,Math.min(1,alfa));
  return {x:antes.x+(atual.x-antes.x)*t,y:antes.y+(atual.y-antes.y)*t};
}

export function criarMina3D(caixa:HTMLElement,hud:HTMLCanvasElement,tema:TemaMina3D,surficie:string,uniformes:readonly string[]){
  let gl:T.WebGLRenderer;
  try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=gl.domElement;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,LW,0,-LH,.1,150);
  cam.position.z=70;gl.toneMapping=T.ACESFilmicToneMapping;
  const sol=new T.DirectionalLight("#ffefd1",2.05),fim=new T.DirectionalLight("#77c7ff",1.18);
  sol.position.set(-4,7,10);fim.position.set(5,-4,5);cena.add(sol,fim,new T.HemisphereLight("#dfecff","#39231e",1.45));
  const caixaGeo=new T.BoxGeometry(),esfera=new T.SphereGeometry(1,12,8),roda=new T.CylinderGeometry(1,1,1,14);
  roda.rotateX(Math.PI/2);
  const plano=new T.PlaneGeometry(),oct=new T.OctahedronGeometry(1),torus=new T.TorusGeometry(1,.073,6,24);
  const s=new T.Shape();
  s.moveTo(-.47,-.37);s.lineTo(-.36,-.47);s.lineTo(.38,-.47);s.lineTo(.47,-.37);
  s.lineTo(.47,.37);s.lineTo(.35,.47);s.lineTo(-.38,.47);s.lineTo(-.47,.37);s.closePath();
  const rocha=new T.ExtrudeGeometry(s,{depth:.15,bevelEnabled:true,bevelSize:.024,bevelThickness:.044,bevelSegments:1,steps:1});
  const geos=[caixaGeo,esfera,roda,plano,oct,torus,rocha];
  const mats=new Set<T.Material>();
  const metal=(color:string,metalness=0,emissiveIntensity=0)=>{
    const m=new T.MeshStandardMaterial({color,metalness,roughness:metalness?.38:.74,emissive:color,emissiveIntensity});mats.add(m);return m;
  };
  const transparente=new T.MeshBasicMaterial({color:"#f7cd77",transparent:true,opacity:.48,depthWrite:false,toneMapped:false});mats.add(transparente);
  const escuro=metal("#182233",.23),degrau=metal("#486172",.53),latão=metal("#fae29b",.26,.27);
  const metalBloco=metal("#fff",.13),mineral=metal("#fff",.24,.10),feltro=metal("#fff",.08);
  function shader(a:string,b:string,superior:boolean){
    const m=new T.ShaderMaterial({
      uniforms:{a:{value:new T.Color(a)},b:{value:new T.Color(b)},v:{value:superior?1:0}},
      vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:[
        "varying vec2 p;uniform vec3 a;uniform vec3 b;uniform int v;",
        "void main(){vec2 q=p;float onda=sin(q.y*59.+sin(q.x*14.+q.y*15.)*1.85)*.032;",
        "float s=fract(sin(dot(floor(gl_FragCoord.xy),vec2(123.4,69.1)))*43758.5453);",
        "float f=v==1?q.y*.91+onda:.15+q.y*.65+onda;",
        "gl_FragColor=vec4(mix(a,b,clamp(f+s*.065,0.,1.)),1.);",
        "#include <colorspace_fragment>",
        "}",
      ].join("\n"),
    });mats.add(m);return m;
  }
  function mesh(g:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number){
    const o=new T.Mesh(g,m);o.position.set(x,-y,z);o.scale.set(w,h,d);p.add(o);return o;
  }
  mesh(plano,shader(tema.fundo,tema.pedra,false),cena,LW/2,(LH+CHAO)/2,-12,LW,LH-CHAO,1);
  mesh(plano,shader(tema.ceu[1],tema.ceu[0],true),cena,LW/2,CHAO/2,-12,LW,CHAO,1);
  const distância=metal(tema.pedra,.04),mato=metal(surficie,.03),trilho=metal("#597685",.55),redeira=metal("#402e27",.2);
  for(let i=0;i<12;i++){
    const x=(i+.5)*LW/12,j=.55+((i*13)%11)*.11;
    const a=mesh(oct,distância,cena,x,CHAO-.22,-7,1.7,j,1.1);a.rotation.z=(i%3-1)*.27;
  }
  mesh(caixaGeo,trilho,cena,LW/2,CHAO-.1,-1,LW,.07,.32);
  for(let h=1;h<LW;h++)mesh(caixaGeo,redeira,cena,h,CHAO-.05,-1.4,.19,.13,.40);
  for(const x of CARRINHOS){
    mesh(caixaGeo,escuro,cena,x,CHAO-.56,2,1.67,.64,.52);
    mesh(caixaGeo,degrau,cena,x,CHAO-.53,2.35,1.42,.45,.22);
    mesh(caixaGeo,latão,cena,x,CHAO-.865,2.14,1.79,.12,.40);
    mesh(caixaGeo,trilho,cena,x,CHAO-.30,2.15,1.53,.08,.26);
    for(const s of [-1,1]){
      mesh(roda,escuro,cena,x+s*.55,CHAO-.18,2.34,.196,.193,.26);
      mesh(roda,latão,cena,x+s*.55,CHAO-.18,2.55,.077,.077,.08);
    }
  }
  const qtd=LW*LH;
  const blocos=new T.InstancedMesh(rocha,metalBloco,qtd),miolos=new T.InstancedMesh(rocha,feltro,qtd);
  const veios=new T.InstancedMesh(oct,mineral,qtd*2),faixa=new T.InstancedMesh(caixaGeo,mato,LW);
  for(const o of [blocos,miolos,veios,faixa]){o.count=0;o.frustumCulled=false;cena.add(o);}
  const dummy=new T.Object3D(),cor=new T.Color();
  const cores=["#000000",tema.terra,tema.cascalho,tema.pedra,tema.dura,"#c3e0e6","#ffcc54","#78ecf8"].map(c=>new T.Color(c));
  const fundos=cores.map((c,i)=>i>=5?new T.Color(tema.pedra).lerp(c,.15):c.clone());
  const claro=new T.Color("#f0d7af"),escurece=new T.Color("#192132");
  function inst(o:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,d:number,c?:T.Color,rot=0){
    if(o.count>=o.instanceMatrix.count)return;
    dummy.position.set(x,-y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,rot);
    const i=o.count++;dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);if(c)o.setColorAt(i,c);
  }
  let cache:number[]=[];
  function terreno(blocosEstado:number[]){
    if(cache.length===blocosEstado.length&&!blocosEstado.some((v,i)=>v!==cache[i]))return;
    cache=[...blocosEstado];for(const o of [blocos,miolos,veios,faixa])o.count=0;
    for(let i=0;i<qtd;i++){
      const b=blocosEstado[i];if(!b||!fundos[b])continue;
      const x=i%LW+.5,y=Math.floor(i/LW)+.5,ru=(Math.imul(i+83,7919)%17)/17;
      cor.copy(fundos[b]).lerp(escurece,.15*ru);
      inst(blocos,x,y,-1.2,1.01,1.01,.75,cor);
      cor.copy(fundos[b]).lerp(claro,.05+.11*ru);
      inst(miolos,x+.012,y-.018,-.68,.92,.91,.44,cor);
      if(Math.floor(y)===CHAO&&b===1)inst(faixa,x,y-.455,-.4,.97,.085,.34);
      if(b>=5){
        inst(veios,x-.16,y-.04,.07,.22,.25,.12,cores[b],ru-.55);
        inst(veios,x+.20,y+.15,.09,.15,.18,.1,cores[b],ru+.38);
      }
    }
    for(const o of [blocos,miolos,veios,faixa]){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
  }
  const operários=uniformes.slice(0,8).map((c,k)=>{
    const unidade=new T.Group(),rig=new T.Group();cena.add(unidade);unidade.add(rig);
    const tecido=metal(c,.10),pele=metal(["#a1674b","#e0ad82","#73462e","#c38768"][k%4]);
    mesh(caixaGeo,tecido,rig,0,-.03,1,.39,.37,.22);
    mesh(caixaGeo,escuro,rig,-.24,-.04,.96,.16,.35,.19);
    mesh(esfera,pele,rig,.04,-.31,1,.18,.168,.14);
    mesh(esfera,latão,rig,.03,-.40,1,.228,.13,.17);
    mesh(caixaGeo,latão,rig,.17,-.365,1.06,.16,.04,.16);
    mesh(caixaGeo,metal("#fffcdb",.1,.52),rig,.205,-.435,1.13,.08,.07,.049);
    const membros=[-1,1].map(s=>{
      const braço=new T.Group(),perna=new T.Group();
      braço.position.set(s*.13,.105,1.15);perna.position.set(s*.105,-.154,1.01);
      rig.add(braço,perna);
      mesh(caixaGeo,tecido,braço,s*.08,.10,.01,.105,.21,.13);
      mesh(esfera,pele,braço,s*.09,.226,.02,.071,.077,.07);
      mesh(caixaGeo,escuro,perna,0,.095,.015,.135,.23,.137);
      mesh(caixaGeo,degrau,perna,.043,.228,.029,.205,.068,.158);
      return {braço,perna};
    });
    return{unidade,rig,membros};
  });
  const glifos=new T.InstancedMesh(torus,transparente,52);
  glifos.frustumCulled=false;glifos.count=0;glifos.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(glifos);
  let perdido=false;
  const perdeu=(ev:Event)=>{ev.preventDefault();perdido=true;tela.style.visibility="hidden";},voltou=()=>{perdido=false;};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  return{
    redimensionar(w:number,h:number,dpr:number){gl.setPixelRatio(dpr);gl.setSize(w,h);},
    pintar(e:EstadoMineracao,antes:readonly Pos[],alfa:number,tempo:number){
      if(perdido||gl.getContext().isContextLost())return false;
      terreno(e.blocos);glifos.count=0;
      for(const [i,p]of operários.entries()){
        const j=e.jogadores[i];p.unidade.visible=!!j&&e.passo>=j.foraAte;if(!j||!p.unidade.visible)continue;
        const a=posMineiro(j,antes[i],alfa),andar=Math.min(1,Math.abs(j.vx)*14),fase=Math.sin(tempo*(6+andar*7)+i*1.83)*andar;
        p.unidade.position.set(a.x,-a.y,1);p.rig.scale.x=j.lado;
        p.rig.rotation.z=(j.atordoado?Math.sin(tempo*18)*.15:0)+fase*.063;
        p.membros.forEach(({braço,perna},k)=>{braço.rotation.z=fase*(k?-.87:.87);perna.rotation.z=fase*(k?.79:-.79);});
      }
      for(const token of e.dinamites){
        const pulso=.19+.055*Math.sin(tempo*13+token.id);
        inst(glifos,token.x,token.y-.12,3,pulso,pulso,1,undefined,tempo*.3);
      }
      glifos.instanceMatrix.needsUpdate=true;
      try{gl.render(cena,cam);tela.style.visibility="";return true;}
      catch{tela.style.visibility="hidden";return false;}
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      [blocos,miolos,veios,faixa,glifos].forEach(o=>o.dispose());geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());gl.dispose();tela.remove();
    },
  };
}

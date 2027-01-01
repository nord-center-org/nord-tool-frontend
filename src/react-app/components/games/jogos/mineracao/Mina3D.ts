import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { LUZ_MINA, FEIXE_MINA, HALO_MINA, pixelsFeixeMina, pixelsHaloMina, lampadasGaleria, limiteLuzesMina, clarãoMina } from "./luzMineracao";
import type { MinaMineracao } from "./motorMineracao";
import { criarNordRender } from "../../render/nordRender";
import * as T from "three";
import { CARRINHOS, CHAO, LH, LW, type EstadoMineracao } from "@/react-app/utils/games/mineracao";

type TemaMina3D={ceu:readonly string[];terra:string;cascalho:string;pedra:string;dura:string;fundo:string};
type Pos={x:number;y:number};
export function posMineiro(atual:Pos,antes:Pos|undefined,alfa:number):Pos{
  if(!antes||Math.abs(atual.x-antes.x)+Math.abs(atual.y-antes.y)>1.15)return atual;
  const t=Math.max(0,Math.min(1,alfa));
  return {x:antes.x+(atual.x-antes.x)*t,y:antes.y+(atual.y-antes.y)*t};
}

export function criarMina3D(caixa:HTMLElement,hud:HTMLCanvasElement,tema:TemaMina3D,surficie:string,uniformes:readonly string[],mina:MinaMineracao){
  const clima=LUZ_MINA[mina];
  const recurso=criarNordRender({alpha:false,antialias:true,powerPreference:"low-power",sombras:true,exposicao:clima.exposicao,orcamentoPixels:1_130_000,escalaMaxima:1.55});
  if(!recurso)return null;
  const nord=recurso,tela=nord.tela;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,LW,0,-LH,.1,150);
  cam.position.z=70;
  const sol=new T.DirectionalLight(clima.chave,clima.intensidade),fim=new T.DirectionalLight(clima.recorte,clima.preenchimento);
  sol.position.set(LW/2-13,4,22);sol.target.position.set(LW/2,-LH/2,0);fim.position.set(LW+4,-LH/2,8);
  const ambiente=new T.HemisphereLight(clima.ambiente,clima.terra,clima.hemisferio);cena.add(sol,sol.target,fim,ambiente);
  nord.sombrear(sol,Math.max(LW,LH)*1.5,1024);
  nord.renderer.shadowMap.autoUpdate=false;nord.renderer.shadowMap.needsUpdate=true;
  const pos=criarPosNordRender(nord,cena,cam,"media",{cor:clima.cor,vinheta:{forca:.07,suavidade:.64},bloom:{forca:.12,raio:.18,limiar:1.12}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* perfil sem armazenamento */}
  const alterarNivel=(nivel:NivelQualidade)=>{
    const p=PERFIS[nivel];nord.definirPerfil({...p,orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels),mapaSombra:Math.min(1024,p.mapaSombra)},cena);
    nord.renderer.shadowMap.needsUpdate=true;pos.definirNivel(nivel);tela.dataset.qualidade=nivel;
  };
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),alterarNivel);
  alterarNivel(qualidade.nivel);tela.dataset.clima=clima.nome;
  const texturas:T.DataTexture[]=[];
  function textura(pixels:Uint8Array,w:number,h:number){const t=new T.DataTexture(pixels,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;texturas.push(t);return t;}
  const feixeTex=textura(pixelsFeixeMina(mina),...FEIXE_MINA),haloTex=textura(pixelsHaloMina(mina),HALO_MINA,HALO_MINA);
  const sombrasRestauradas=()=>{nord.renderer.shadowMap.needsUpdate=true;};tela.addEventListener("webglcontextrestored",sombrasRestauradas);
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
  for(const o of [blocos,miolos,veios,faixa]){o.count=0;o.frustumCulled=false;o.receiveShadow=true;cena.add(o);}
  blocos.castShadow=true;miolos.castShadow=true;
  const feixeMat=new T.MeshBasicMaterial({map:feixeTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.78});
  const haloMat=new T.MeshBasicMaterial({map:haloTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.68});
  const flashMat=haloMat.clone();flashMat.opacity=0;
  mats.add(feixeMat);mats.add(haloMat);mats.add(flashMat);
  const feixes=uniformes.slice(0,8).map(()=>mesh(plano,feixeMat,cena,0,0,2.08,3.3,1.55,1));
  const fixas=CARRINHOS.map(x=>mesh(plano,haloMat,cena,x+.7,CHAO-1.0,2.09,3.0,3.0,1));
  const lampadas=Array.from({length:6},()=>{const g=new T.Group();cena.add(g);g.visible=false;
    mesh(caixaGeo,escuro,g,0,0,.08,.16,.25,.10);mesh(caixaGeo,latão,g,0,-.035,.16,.13,.15,.09);
    const halo=mesh(plano,haloMat,g,0,0,.19,2.5,2.5,1);return {g,halo};
  });
  const flash=mesh(plano,flashMat,cena,0,0,2.1,5.1,5.1,1);flash.visible=false;
  const luzes=Array.from({length:4},()=>{const l=new T.PointLight(new T.Color(clima.lanterna[0]/255,clima.lanterna[1]/255,clima.lanterna[2]/255),0,5,2);cena.add(l);return l;});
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
    const pontos=lampadasGaleria(blocosEstado,LW,LH,CHAO);
    lampadas.forEach(({g},i)=>{const p=pontos[i];g.visible=!!p;if(p)g.position.set(p.x,-p.y,2.06);});
    tela.dataset.lampadas=String(pontos.length+fixas.length);nord.renderer.shadowMap.needsUpdate=true;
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
  let wCss=1,hCss=1;
  return{
    redimensionar(w:number,h:number){wCss=w;hCss=h;tela.style.width=w+"px";tela.style.height=h+"px";if(!nord.contextoPerdido()&&nord.ajustar(w,h))pos.redimensionar(w,h);},
    pintar(e:EstadoMineracao,antes:readonly Pos[],alfa:number,tempo:number,dt:number,explosao:{x:number;y:number;restante:number}|null,reduzir:boolean,clara:boolean){
      if(nord.contextoPerdido()){tela.style.visibility="hidden";return false;}
      qualidade.registrar(dt*1000,!document.hidden);
      ambiente.intensity=clima.hemisferio+(clara?.50:0);nord.renderer.toneMappingExposure=clima.exposicao+(clara?.24:0);tela.dataset.minaClara=String(clara);
      if(nord.ajustar(wCss,hCss,dt*1000))pos.redimensionar(wCss,hCss);
      terreno(e.blocos);glifos.count=0;
      const ativos=limiteLuzesMina(qualidade.nivel);let alocadas=0;
      luzes.forEach(l=>l.intensity=0);
      feixes.forEach(f=>f.visible=false);
      flash.visible=!!explosao&&explosao.restante>0;flashMat.opacity=clarãoMina(explosao?.restante??0,reduzir);
      if(explosao)flash.position.set(explosao.x,-explosao.y,2.1);
      for(const [i,p]of operários.entries()){
        const j=e.jogadores[i];p.unidade.visible=!!j&&e.passo>=j.foraAte;if(!j||!p.unidade.visible)continue;
        const a=posMineiro(j,antes[i],alfa),andar=Math.min(1,Math.abs(j.vx)*14),fase=Math.sin(tempo*(6+andar*7)+i*1.83)*andar;
        p.unidade.position.set(a.x,-a.y,1);p.rig.scale.x=j.lado;
        const f=feixes[i];if(f&&a.y>CHAO-.2){f.visible=true;f.position.set(a.x+j.lado*1.72,-a.y+.38,2.08);f.scale.x=3.3*j.lado;}
        if(a.y>CHAO-.2&&alocadas<ativos){const l=luzes[alocadas++];l.position.set(a.x+j.lado*.42,-a.y+.42,3.4);l.intensity=2.0;}
        p.rig.rotation.z=(j.atordoado?Math.sin(tempo*18)*.15:0)+fase*.063;
        p.membros.forEach(({braço,perna},k)=>{braço.rotation.z=fase*(k?-.87:.87);perna.rotation.z=fase*(k?.79:-.79);});
      }
      for(const token of e.dinamites){
        const pulso=.19+.055*Math.sin(tempo*13+token.id);
        inst(glifos,token.x,token.y-.12,3,pulso,pulso,1,undefined,tempo*.3);
      }
      glifos.instanceMatrix.needsUpdate=true;
      tela.dataset.luzes=String(alocadas);
      const ok=pos.desenhar();tela.style.visibility=ok?"":"hidden";return ok;
    },
    destruir(){
      tela.removeEventListener("webglcontextrestored",sombrasRestauradas);pos.destruir();
      [blocos,miolos,veios,faixa,glifos].forEach(o=>o.dispose());geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());texturas.forEach(t=>t.dispose());nord.destruir();
    },
  };
}

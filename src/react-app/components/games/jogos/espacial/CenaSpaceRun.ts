import * as T from "three";
import { H, SETORES, W, type EstadoEspacial, type Planeta, type Setor } from "@/react-app/utils/games/espacial";
import { CORES_JOGADORES, spriteDoAvatar } from "../../central/sprites";
import type { VagaJogo } from "../../comum/MolduraPartida";
import { criarNordRender } from "../../render/nordRender";
import { ControleQualidade, chaveAparelho, PERFIS, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender, type PosNordRender } from "../../render/posNordRender";

type QuadroNave = { x:number; y:number };
const TEMAS = {
  nebulosa:{fundo:"#03091a",nuvem:"#7653b0",luz:"#387fba",estrelas:"#c5a6ff", sol:"#e9dcff", recorte:"#74cfff", semente:17, angulo:.47},
  aneis:{fundo:"#03101b",nuvem:"#287d91",luz:"#bd8e6c",estrelas:"#c1eeff", sol:"#fff0ca", recorte:"#60d8ff", semente:43, angulo:-.29},
  binario:{fundo:"#0a061a",nuvem:"#5256ba",luz:"#bd426f",estrelas:"#ffd9cf", sol:"#ffcfb3", recorte:"#92a9ff", semente:71, angulo:.79},
} as const;
const giro=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const PAUSA_LIMITADA=.06;

export function criarCenaSpaceRun(caixa:HTMLElement,hud:HTMLCanvasElement,vagas:VagaJogo[],setor:Setor){
  const nord=criarNordRender({alpha:false,antialias:true,powerPreference:"low-power",exposicao:1.13,sombras:false});
  if(!nord)return null;
  const tela=nord.tela;
  tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const setorDados=SETORES[setor], tema=TEMAS[setor];
  const cena=new T.Scene(),camera=new T.OrthographicCamera(0,W,0,-H,.1,150);
  camera.position.z=48;
  const principal=new T.DirectionalLight(tema.sol,3.15),recorte=new T.DirectionalLight(tema.recorte,1.25);
  principal.position.set(W*.13,H*.6,20);principal.target.position.set(W/2,-H/2,0);recorte.position.set(W*.9,-H*.7,9);
  nord.sombrear(principal,Math.max(W,H)*1.4);principal.castShadow=true;cena.add(principal,principal.target,recorte,new T.HemisphereLight("#cde9ff","#17233e",1.05));
  let armazenamento:Storage|null=null;try{armazenamento=window.localStorage;}catch{/* navegador sem armazenamento */}
  let posProcesso:PosNordRender|null=null,largura=1,altura=1;
  function aplicarNivel(nivel:NivelQualidade){
    // Em órbita, a sombra é só nos próprios objetos: nunca escurece o HUD nem a rota.
    nord!.definirPerfil(PERFIS[nivel],cena);
    if(posProcesso){try{posProcesso.definirNivel(nivel);}catch{posProcesso.destruir();posProcesso=null;}}
    else if(nivel!=="baixa"){try{posProcesso=criarPosNordRender(nord!,cena,camera,nivel,{cor:"neutro",bloom:{forca:.24,raio:.38,limiar:1.1},vinheta:{forca:.08,suavidade:.32}});}catch{/* manter render direto */}}
    if(nord!.ajustar(largura,altura))posProcesso?.redimensionar(largura,altura);
    tela.dataset.qualidade=nivel;
  }
  const qualidade=new ControleQualidade(armazenamento,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);

  const esfera=new T.SphereGeometry(1,18,12),esferaPlaneta=new T.SphereGeometry(1,44,28);
  const cubo=new T.BoxGeometry(1,1,1),joia=new T.OctahedronGeometry(1),rochaGeo=new T.IcosahedronGeometry(1,1);
  const cascoForma=new T.Shape();
  cascoForma.moveTo(-.61,.14);cascoForma.lineTo(-.51,.29);cascoForma.lineTo(.05,.31);
  cascoForma.lineTo(.63,.14);cascoForma.lineTo(.81,0);cascoForma.lineTo(.63,-.14);
  cascoForma.lineTo(.05,-.31);cascoForma.lineTo(-.51,-.29);cascoForma.lineTo(-.61,-.14);cascoForma.closePath();
  const cascoGeo=new T.ExtrudeGeometry(cascoForma,{depth:.11,bevelEnabled:true,bevelThickness:.058,bevelSize:.047,bevelSegments:2,steps:1});
  const asaForma=new T.Shape();
  asaForma.moveTo(-.45,0);asaForma.lineTo(.26,0);asaForma.lineTo(-.30,.60);
  asaForma.lineTo(-.59,.55);asaForma.lineTo(-.46,.24);asaForma.closePath();
  const asaGeo=new T.ExtrudeGeometry(asaForma,{depth:.047,bevelEnabled:true,bevelThickness:.028,bevelSize:.024,bevelSegments:1,steps:1});
  const cilindro=new T.CylinderGeometry(1,1,1,14),cone=new T.ConeGeometry(1,1,16);
  const aro=new T.TorusGeometry(1,.062,9,52),disco=new T.CircleGeometry(1,46),plano=new T.PlaneGeometry(1,1);
  const geos:T.BufferGeometry[]=[esfera,esferaPlaneta,cubo,joia,rochaGeo,cascoGeo,asaGeo,cilindro,cone,aro,disco,plano];
  const mats=new Set<T.Material>(), textures:T.Texture[]=[];
  const material=(cor:string,metal=0,em=0)=>{
    const m=new T.MeshStandardMaterial({color:cor,metalness:metal,roughness:metal?.42:.75,emissive:cor,emissiveIntensity:em});mats.add(m);return m;
  };
  function forma(g:T.BufferGeometry,m:T.Material,grupo:T.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);grupo.add(o);return o;
  }
  const fundo=new T.ShaderMaterial({
    uniforms:{base:{value:new T.Color(tema.fundo)},nuvem:{value:new T.Color(tema.nuvem)},luz:{value:new T.Color(tema.luz)},t:{value:0},semente:{value:tema.semente},angulo:{value:tema.angulo},detalhe:{value:1}},
    vertexShader:"varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:[
      "varying vec2 p; uniform vec3 base,nuvem,luz; uniform float t,semente,angulo,detalhe;",
      "float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7))+semente)*43758.5453);}",
      "float ns(vec2 v){vec2 i=floor(v),u=fract(v);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}",
      "float fbm(vec2 v){float f=.54*ns(v)+.28*ns(v*2.07+6.)+.12*ns(v*4.11+11.);if(detalhe>.5)f+=.06*ns(v*8.23+23.);return f;}",
      "void main(){vec2 q=p-vec2(.5,.52);vec2 v=q*vec2(7.5,5.5);float f=fbm(v+vec2(t*.004,0));",
      "float fil=fbm(v*1.8+vec2(f*2.5,-f*1.8));float eixo=abs(q.y-angulo*q.x+.20*(f-.5));",
      "float gas=exp(-eixo*8.2)*smoothstep(.18,.83,fil);float po=pow(max(0.,1.-abs(fil-.44)*3.8),3.);",
      "float centro=exp(-length((q-vec2(.22,.19))*vec2(4.0,5.1)))*.35;",
      "vec3 color=base+gas*nuvem*.76+centro*luz*.48+gas*po*luz*.32;",
      "gl_FragColor=vec4(color,1.);",
      "#include <colorspace_fragment>",
      "}",
    ].join("\n"),
  });
  mats.add(fundo);forma(plano,fundo,cena,W/2,-H/2,-37,W,H,1);
  const pos=new Float32Array(450*3),cores=new Float32Array(450*3);
  const baseCor=new T.Color(tema.estrelas);
  for(let i=0;i<450;i++){
    pos[i*3]=(i*11.63219+.3)%W;pos[i*3+1]=-((i*7.47157+.33)%H);pos[i*3+2]=-33+(i%5)*.22;
    const l=.22+((i*17)%47)/70;
    cores[i*3]=baseCor.r*l;cores[i*3+1]=baseCor.g*l;cores[i*3+2]=baseCor.b*l;
  }
  const estrelaGeo=new T.BufferGeometry();
  estrelaGeo.setAttribute("position",new T.BufferAttribute(pos,3));estrelaGeo.setAttribute("color",new T.BufferAttribute(cores,3));geos.push(estrelaGeo);
  const estrelaMat=new T.PointsMaterial({size:1.4,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:.77,depthWrite:false});
  mats.add(estrelaMat);cena.add(new T.Points(estrelaGeo,estrelaMat));
  const estrelasVivas=Array.from({length:14},(_,i)=>forma(joia,material(i%3===0?"#fff0bf":tema.estrelas,0,.56),cena,(i*6.51+2.4)%W,-((i*3.77+1.5)%H),-30,.075,.11,.045));

  function mapaPlaneta(p:Planeta,i:number){
    const t=document.createElement("canvas");t.width=192;t.height=96;
    const ctx=t.getContext("2d")!,pixels=ctx.createImageData(t.width,t.height);
    const cor=new T.Color(p.cor).getHex(T.SRGBColorSpace);
    const rgb=[cor>>16&255,cor>>8&255,cor&255];
    for(let y=0;y<t.height;y++)for(let x=0;x<t.width;x++){
      const tx=x/t.width*Math.PI*2,ty=y/t.height;
      const v=Math.sin(tx*3+i*.73)*.039+Math.sin(tx*6+ty*9)*.021;
      const b=.78+.16*Math.sin((ty+v)*52)+.11*Math.sin(ty*144+v*23)+.065*Math.cos(tx*9+y*.092);
      const z=(x+y*t.width)*4;
      for(let k=0;k<3;k++)pixels.data[z+k]=Math.max(4,Math.min(255,rgb[k]*b+((y*53+x*131)%13)*1.16));
      pixels.data[z+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    const tx=new T.CanvasTexture(t);tx.colorSpace=T.SRGBColorSpace;textures.push(tx);return tx;
  }
  const planetas=setorDados.planetas.map((p,i)=>{
    const m=material("#ffffff",.08,.025);m.map=mapaPlaneta(p,i);m.emissive.set(p.cor);
    const globo=forma(esferaPlaneta,m,cena,p.x,-p.y,-.12,p.r,p.r,p.r);
    globo.rotation.z=-.29+i*.37;
    // Espalhamento suave no limbo, com faixa de crepúsculo voltada à estrela. O raio físico não muda.
    const atmosfera=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{cor:{value:new T.Color(p.cor)},sol:{value:new T.Color(tema.sol)}},
      vertexShader:"varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`varying vec2 v;uniform vec3 cor,sol;void main(){float r=length(v);float ar=smoothstep(.69,.77,r)*(1.-smoothstep(.77,.99,r));float l=.48+.52*max(0.,dot(normalize(v+vec2(.0001)),normalize(vec2(-.55,.83))));gl_FragColor=vec4(mix(cor,sol,l*.55)*1.25,ar*l*.72);
#include <colorspace_fragment>
}`});
    mats.add(atmosfera);forma(plano,atmosfera,cena,p.x,-p.y,-.4,p.r*2.6,p.r*2.6,1);
    globo.castShadow=true;globo.receiveShadow=true;
    const gravidadeM=new T.MeshBasicMaterial({color:p.cor,transparent:true,opacity:.12,depthWrite:false});
    mats.add(gravidadeM);
    const halo=forma(aro,gravidadeM,cena,p.x,-p.y,-.32,p.r*1.16,p.r*1.16,.36);
    const aneis:T.Mesh[]=[];
    if(setor==="aneis"||setor==="nebulosa"){
      for(let k=0;k<3;k++){
        const m2=new T.MeshBasicMaterial({color:k%2?p.cor:"#a1c0f4",transparent:true,opacity:k===0?.21:.12,depthWrite:false});
        mats.add(m2);
        const ring=forma(aro,m2,cena,p.x,-p.y,-.46,p.r*(1.40+.105*k),p.r*(1.40+.105*k),.37);
        ring.rotation.set(.99,.27,-.21);aneis.push(ring);
      }
    }
    return {globo,halo,aneis,r:p.r};
  });

  const metal=material("#839dbd",.66),tampa=material("#293e61",.42),branco=material("#d4e4ff",.28,.24);
  const vidro=material("#4db4d7",.39,.21),ciano=material("#64ddfa",.13,.78);
  const dourado=material("#ffc85b",.36,.47),apagado=material("#8d7957",.42,.17);
  const rochaMat=material("#7f7485",.25), minério=material("#bd94b2",.36,.12);
  const pulsoMat=material("#ff648b",.14,.92);
  const anelPlano=new T.Group(), obstaculos=new T.Group(), navesPlano=new T.Group();
  cena.add(anelPlano,obstaculos,navesPlano);
  const gates=setorDados.aneis.map(([x,y],i)=>{
    const grupo=new T.Group();grupo.position.set(x,-y,-.22);anelPlano.add(grupo);
    const borda=forma(aro,apagado,grupo,0,0,0,1.1,1.1,.8);
    const marca=forma(aro,apagado,grupo,0,0,-.04,1.28,1.28,.48);
    for(let k=0;k<4;k++){
      const t=k*Math.PI/2+Math.PI*.25,x=1.1*Math.cos(t),y=1.1*Math.sin(t);
      forma(joia,i===0?branco:metal,grupo,x,y,.041,.162,.124,.10).rotation.z=t;
    }
    return {grupo,borda,marca};
  });
  // Traçado de referência no plano, sem criar obstáculos ou rota nova.
  const rotaPontos=setorDados.aneis.flatMap(([x,y],i)=>{
    const [a,b]=setorDados.aneis[(i+1)%setorDados.aneis.length];
    const d=Math.hypot(a-x,b-y);return Array.from({length:Math.max(0,Math.floor(d/.66)-2)},(_,k)=>{
      const z=(1.1+k*.66)/d;return [T.MathUtils.lerp(x,a,z),-T.MathUtils.lerp(y,b,z),-1.8];
    });
  });
  const rotaGeo=new T.BufferGeometry();rotaGeo.setAttribute("position",new T.Float32BufferAttribute(rotaPontos.flat(),3));geos.push(rotaGeo);
  const rotaMat=new T.PointsMaterial({color:"#688fc0",size:2,transparent:true,opacity:.39,sizeAttenuation:false});mats.add(rotaMat);
  anelPlano.add(new T.Points(rotaGeo,rotaMat));

  const naves=vagas.map(({avatar},i)=>{
    const g=new T.Group();navesPlano.add(g);
    const cor=CORES_JOGADORES[i%8], pintura=material(cor,.52,.06), motor=material(cor,.16,.66);
    for(const sinal of [-1,1]){
      const a=forma(asaGeo,metal,g,-.12,0,.02,.97,sinal,.68);
      a.rotation.y=.062;
      const d=forma(cilindro,tampa,g,-.374,sinal*.446,.079,.128,.46,.128);d.rotation.z=Math.PI/2;
      forma(esfera,pintura,g,-.27,sinal*.45,.144,.255,.072,.108);
      forma(joia,branco,g,-.571,sinal*.443,.155,.077,.067,.05);
    }
    forma(cascoGeo,pintura,g,0,0,.055,.94,.94,1);
    forma(esfera,tampa,g,.125,0,.21,.408,.161,.125);
    forma(esfera,vidro,g,.20,0,.25,.281,.133,.098);
    forma(esfera,branco,g,.68,0,.15,.10,.052,.05);
    for(const sinal of [-1,1])forma(cubo,branco,g,-.265,sinal*.236,.198,.186,.037,.025);
    const foto=new T.CanvasTexture(spriteDoAvatar(avatar,"space-piloto-"+JSON.stringify(avatar)));
    textures.push(foto);foto.magFilter=T.NearestFilter;foto.minFilter=T.NearestFilter;foto.colorSpace=T.SRGBColorSpace;
    const decal=new T.MeshBasicMaterial({map:foto,transparent:true,depthWrite:false,toneMapped:false});mats.add(decal);
    const piloto=forma(plano,decal,g,.21,0,.358,.19,.19,1);
    const fulgor=[-.446,.446].map(y=>{
      const p=forma(cone,motor,g,-.74,y,.083,.071,.42,.071);p.rotation.z=Math.PI/2;return p;
    });
    const escudo=forma(aro,ciano,navesPlano,0,0,1.16,.77,.77,.4);
    const esteira=Array.from({length:9},(_,k)=>forma(joia,motor,navesPlano,0,0,.41-k*.009,.065,.045,.055));
    return {g,piloto,fulgor,escudo,esteira,pontos:[] as QuadroNave[],angulo:0,vel:0,acum:0,amostra:0};
  });
  const rochas=new Map<number,T.Group>(),cristais=new Map<number,T.Group>(),tiros:T.Mesh[]=[];
  function reiniciar(){
    naves.forEach(a=>{a.pontos.length=0;a.acum=0;a.amostra=0;a.vel=0;});
    obstaculos.clear();rochas.clear();cristais.clear();tiros.length=0;
  }
  // Reaplica perfil após montar todos os objetos; fallback permanece independente da apresentação.
  aplicarNivel(qualidade.nivel);
  const perdeu=()=>{tela.style.display="none";};
  tela.addEventListener("webglcontextlost",perdeu);
  return {
    redimensionar(w:number,h:number){
      largura=Math.max(1,w);altura=Math.max(1,h);tela.style.width=largura+"px";tela.style.height=altura+"px";
      if(nord.ajustar(largura,altura))posProcesso?.redimensionar(largura,altura);
    },
    reiniciar,
    desenhar(e:EstadoEspacial,antes:QuadroNave[],alfa:number,dt:number,tempo:number){
      if(nord.contextoPerdido())return false;
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      fundo.uniforms.detalhe.value=qualidade.nivel==="baixa"?0:1;
      if(nord.ajustar(largura,altura,dt*1000))posProcesso?.redimensionar(largura,altura);
      const delta=Math.min(PAUSA_LIMITADA,Math.max(0,dt));
      fundo.uniforms.t.value=tempo;
      estrelasVivas.forEach((a,i)=>{a.scale.setScalar(.045+.055*Math.abs(Math.sin(tempo*1.2+i)));});
      planetas.forEach((p,i)=>{
        p.globo.rotation.y=tempo*(i%2?-.22:.19);
        p.halo.scale.setScalar(p.r*(1.145+.014*Math.sin(tempo*2.3+i)));
        p.aneis.forEach((o,k)=>{o.rotation.z=-.21+k*.022+Math.sin(tempo*.17+i)*.026;});
      });
      anelPlano.visible=e.modo==="corrida";
      if(anelPlano.visible)gates.forEach((g,i)=>{
        const destaque=e.naves.some(n=>!n.bot&&n.terminouEm===null&&n.anel%gates.length===i);
        const [x,y]=setorDados.aneis[i];
        const equivalentes=setorDados.aneis.flatMap(([a,b],k)=>a===x&&b===y?[k]:[]);
        const selecionado=equivalentes.find(k=>e.naves.some(n=>!n.bot&&n.terminouEm===null&&n.anel%gates.length===k));
        g.grupo.visible=i===(selecionado??equivalentes[0]);
        g.borda.material=destaque?dourado:apagado;
        g.marca.material=destaque?dourado:apagado;
        g.marca.visible=destaque;
        g.marca.scale.setScalar(1.22+.046*Math.sin(tempo*6.2));
      });
      naves.forEach((a,i)=>{
        const n=e.naves[i];
        const ativo=!!n&&e.passo>=n.explodidaAte&&!(e.modo==="corrida"&&n.terminouEm!==null&&e.passo-n.terminouEm>60);
        a.g.visible=ativo;a.escudo.visible=false;
        if(!n||!ativo){a.esteira.forEach(x=>{x.visible=false;});a.pontos.length=0;a.amostra=0;return;}
        const ant=antes[i]??n;
        const salto=Math.abs(n.x-ant.x)>3||Math.abs(n.y-ant.y)>3||a.pontos.length>0&&Math.hypot(n.x-a.pontos[0].x,n.y-a.pontos[0].y)>3;
        if(salto){a.pontos.length=0;a.amostra=0;a.angulo=n.ang;}
        const x=salto?n.x:T.MathUtils.lerp(ant.x,n.x,alfa),y=salto?n.y:T.MathUtils.lerp(ant.y,n.y,alfa);
        a.g.position.set(x,-y,1.58);
        a.angulo+=giro(a.angulo,n.ang)*(1-Math.exp(-delta*28));
        a.g.rotation.z=-a.angulo;
        const vel=Math.hypot(n.vx,n.vy);a.vel=T.MathUtils.damp(a.vel,vel,13,delta);
        a.g.rotation.x=Math.sin(tempo*4+i)*Math.min(.13,vel*.5);
        a.piloto.rotation.z=a.angulo;
        a.fulgor.forEach((o,k)=>{
          o.scale.y=.17+a.vel*1.55+.042*Math.sin(tempo*27+k*2.1);
          o.position.x=-.67-o.scale.y*.40;
        });
        a.escudo.visible=e.passo<n.atordoadaAte;
        a.escudo.position.set(x,-y,1.19);
        a.escudo.scale.setScalar(.76+.07*Math.sin(tempo*11));
        a.acum+=delta;
        if(a.acum>.026&&vel>.046){
          a.pontos.unshift({x:x-.58*Math.cos(n.ang),y:y-.58*Math.sin(n.ang)});
          a.pontos.length=Math.min(a.esteira.length,a.pontos.length);
          a.acum=0;a.amostra=.30;
        }
        a.amostra=Math.max(0,a.amostra-delta);
        a.esteira.forEach((o,k)=>{
          const r=a.pontos[k];o.visible=!!r&&a.amostra>0;
          if(!r)return;
          o.position.set(r.x,-r.y,.35-k*.014);
          const s=(.083-k*.006)*Math.min(1,a.amostra*7);
          o.scale.set(s*1.2,s*.65,s);
        });
      });
      const rochasAtivas=new Set<number>();
      for(const r of e.rochas){
        rochasAtivas.add(r.id);
        let a=rochas.get(r.id);
        if(!a){
          a=new T.Group();obstaculos.add(a);rochas.set(r.id,a);
          forma(rochaGeo,rochaMat,a,0,0,0,.94,.88,.83).rotation.set(.37,.68,r.id);
          forma(rochaGeo,rochaMat,a,-.38,.22,.11,.65,.54,.43);
          forma(rochaGeo,rochaMat,a,.41,-.23,.12,.50,.58,.51);
          for(let j=0;j<4;j++){
            const a2=r.id/(j+2)+j*1.79;
            forma(joia,minério,a,Math.cos(a2)*.60,Math.sin(a2)*.57,.66,.115,.095,.075);
          }
        }
        a.position.set(r.x,-r.y,0);a.scale.setScalar(r.r);
        a.rotation.set(tempo*.34+r.id,tempo*.29,tempo*.37+r.id*.79);
      }
      for(const [id,a] of rochas)if(!rochasAtivas.has(id)){a.removeFromParent();rochas.delete(id);}
      const cristaisAtivos=new Set<number>();
      for(const c of e.cristais){
        cristaisAtivos.add(c.id);
        let a=cristais.get(c.id);
        if(!a){
          a=new T.Group();obstaculos.add(a);cristais.set(c.id,a);
          forma(joia,ciano,a,0,0,0,.212,.349,.186);
          forma(aro,branco,a,0,0,-.02,.27,.235,.45).rotation.x=.72;
        }
        a.position.set(c.x,-c.y,1.15+.1*Math.sin(tempo*5+c.id));a.rotation.y=tempo*2.45+c.id;
      }
      for(const [id,a] of cristais)if(!cristaisAtivos.has(id)){a.removeFromParent();cristais.delete(id);}
      e.tiros.forEach((p,i)=>{
        tiros[i]??=forma(esfera,pulsoMat,obstaculos,0,0,1.15,.16,.063,.06);
        const o=tiros[i];o.visible=true;o.position.set(p.x,-p.y,1.13);o.rotation.z=-Math.atan2(p.vy,p.vx);
      });
      for(let i=e.tiros.length;i<tiros.length;i++)tiros[i].visible=false;
      let ok=posProcesso?.desenhar()??nord.desenhar(cena,camera);
      if(!ok&&posProcesso&&!nord.contextoPerdido()){posProcesso.destruir();posProcesso=null;ok=nord.desenhar(cena,camera);}
      tela.style.display=ok?"block":"none";return ok;
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);
      geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
      posProcesso?.destruir();principal.shadow.map?.dispose();nord.destruir();nord.renderer.forceContextLoss();
    },
  };
}

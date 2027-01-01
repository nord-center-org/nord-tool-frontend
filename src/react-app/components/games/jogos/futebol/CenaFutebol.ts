import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { CLIMA_FUTEBOL,pixelsCeuFutebol,pixelsLuzFutebol,pixelsSombraFutebol,TAM_CEU_FUT,TAM_LUZ_FUT,TAM_SOMBRA_FUT } from "./luzFutebol";
import type { AtletaFut, CampoFut, EstadoFut } from "@/react-app/utils/games/futebolArcade";

const L = 26, P = 15;
export const TIMES_FUT = ["#22d3ee", "#fb7185"] as const;
export const CAMPOS_FUT = {
  gramado: { base:"#18272d", piso:"#1b533e", faixa:"#28634c", linha:"#e2f4da", detalhe:"#77e5b3", ceu:"#0c1825" },
  society: { base:"#25293c", piso:"#304269", faixa:"#384f78", linha:"#e2edf6", detalhe:"#ffb063", ceu:"#121829" },
  praia: { base:"#473231", piso:"#9e6c40", faixa:"#a97545", linha:"#fff0cb", detalhe:"#82e7ea", ceu:"#22223b" },
} as const;

export function posFut(atual: {x:number;y:number}, anterior: {x:number;y:number}|undefined, alfa:number) {
  if (!anterior || Math.abs(atual.x-anterior.x)+Math.abs(atual.y-anterior.y)>.095) return atual;
  const t=T.MathUtils.clamp(alfa,0,1);
  return { x:T.MathUtils.lerp(anterior.x,atual.x,t), y:T.MathUtils.lerp(anterior.y,atual.y,t) };
}

export function criarCenaFutebol(caixa: HTMLDivElement,hud: HTMLCanvasElement,campo: CampoFut) {
  const clima=CLIMA_FUTEBOL[campo];
  const renderer=criarNordRender({antialias:true,powerPreference:"low-power",sombras:false,exposicao:clima.exposicao,orcamentoPixels:1_130_000,escalaMaxima:1.65});
  if(!renderer)return null;
  const nord=renderer,tela=nord.tela;
  tela.style.cssText=hud.style.cssText;
  tela.setAttribute("aria-hidden","true");
  caixa.insertBefore(tela,hud);
  const pal=CAMPOS_FUT[campo], cena=new T.Scene();
  cena.background=new T.Color(pal.ceu);
  const cam=new T.OrthographicCamera(-19,19,12,-12,.1,150);
  cam.position.set(0,26,20); cam.lookAt(0,.2,-.7);
  const sol=new T.DirectionalLight(clima.chave,clima.intensidade);
  sol.position.set(-7,12,8);
  const contra=new T.DirectionalLight(clima.recorte,clima.preenchimento);
  contra.position.set(7,5,-10);
  cena.add(sol,contra,new T.HemisphereLight(clima.ambiente,clima.terra,1.32));
  const posRender=criarPosNordRender(nord,cena,cam,"media",{cor:clima.cor,vinheta:{forca:.06,suavidade:.55},bloom:{forca:.12,raio:.19,limiar:1.15}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  let nivel:NivelQualidade="media";
  const aplicarNivel=(n:NivelQualidade)=>{nivel=n;const p=PERFIS[n];nord.definirPerfil({...p,sombras:false,orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels)},cena);posRender.definirNivel(n);tela.dataset.qualidade=n;};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  const texture=(dados:Uint8Array,tam:readonly [number,number],cor:boolean)=>{const t=new T.DataTexture(dados,tam[0],tam[1]);if(cor)t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
  const ceu=texture(pixelsCeuFutebol(campo),TAM_CEU_FUT,true),fachos=texture(pixelsLuzFutebol(campo),TAM_LUZ_FUT,true),sombraTex=texture(pixelsSombraFutebol(),[TAM_SOMBRA_FUT,TAM_SOMBRA_FUT],false);
  cena.background=ceu;
  const placa=new T.PlaneGeometry(1,1);
  const box=new T.BoxGeometry(), bolaGeo=new T.IcosahedronGeometry(1,2), esfera=new T.SphereGeometry(1,14,8);
  const tubo=new T.CapsuleGeometry(.25,.60,4,9), disco=new T.CircleGeometry(1,26), aro=new T.RingGeometry(.81,1,36);
  const geos:T.BufferGeometry[]=[box,bolaGeo,esfera,tubo,disco,aro,placa], mats=new Set<T.Material>();
  const mat=(color:string,metalness=0,emissiveIntensity=0)=>{
    const m=new T.MeshStandardMaterial({color,metalness,roughness:metalness?.38:.79,emissive:color,emissiveIntensity});mats.add(m);return m;
  };
  const mesh=(geo:T.BufferGeometry,m:T.Material,parent:T.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;
  };
  const chapa=mat("#334857",.44),metal=mat("#7a94a6",.62),escuro=mat("#161f2c",.24),areia=mat(pal.base);
  const piso=mat(pal.piso),faixa=mat(pal.faixa),linha=mat(pal.linha,.02,.26),acento=mat(pal.detalhe,.28,.35);
  const luz=mat(clima.refletor,.1,.75),roda=mat("#112037"),fundo=new T.Group();cena.add(fundo);
  const pisoTex = new Uint8Array(64 * 64 * 4);
  let sr = 41837;
  for(let i=0;i<pisoTex.length;i+=4){
    sr=(Math.imul(sr,1664525)+1013904223)>>>0;
    const v=218+((sr>>>24)%38);
    pisoTex[i]=pisoTex[i+1]=pisoTex[i+2]=v;pisoTex[i+3]=255;
  }
  const textura=new T.DataTexture(pisoTex,64,64);
  textura.wrapS=textura.wrapT=T.RepeatWrapping; textura.repeat.set(8,5);
  textura.magFilter=T.LinearFilter;textura.minFilter=T.LinearMipmapLinearFilter;
  textura.generateMipmaps=true;textura.needsUpdate=true;
  piso.map=textura;faixa.map=textura;
  mesh(box,areia,fundo,0,-.94,-1.2,47,1.3,39);
  mesh(box,chapa,fundo,0,-.47,0,L+1.35,.68,P+1.25);
  mesh(box,piso,fundo,0,-.115,0,L,.225,P);
  for(let i=0;i<8;i++)if(i%2===0)mesh(box,faixa,fundo,-L/2+(i+.5)*L/8,.008,0,L/8,.014,P);
  const matFachos=new T.MeshBasicMaterial({map:fachos,transparent:true,depthWrite:false,toneMapped:false});mats.add(matFachos);
  const luzPiso=mesh(placa,matFachos,fundo,0,.026,0,L,P,1);luzPiso.rotation.x=-Math.PI/2;luzPiso.renderOrder=1;
  const risco=(x:number,z:number,w:number,d:number)=>mesh(box,linha,fundo,x,.034,z,w,.032,d);
  risco(0,0,.07,P);
  for(const z of [-P/2,P/2])risco(0,z,L,.075);
  for(const x of [-L/2,L/2])risco(x,0,.075,P);
  const centroGeo=new T.RingGeometry(1.87,1.93,60);geos.push(centroGeo);
  mesh(centroGeo,linha,fundo,0,.035,0,1,1,1).rotation.x=-Math.PI/2;
  mesh(disco,linha,fundo,0,.035,0,.08,.08,1).rotation.x=-Math.PI/2;
  const gl=mat("#e7f3f4",.39);
  const netMat=new T.LineBasicMaterial({color:"#abc7d7",transparent:true,opacity:.52});mats.add(netMat);
  for(const s of [-1,1]){
    const x=s*L/2,z=P*.12,larg=z*2;
    risco(x-s*1.25,z*1.48,2.5,.065);risco(x-s*1.25,-z*1.48,2.5,.065);risco(x-s*2.5,0,.065,z*2.96);
    for(const k of [-1,1]) {
      mesh(box,gl,fundo,x,.72,k*z,.10,1.44,.10);
      mesh(box,gl,fundo,x+s*.58,.72,k*z,1.16,.075,.07).position.y=1.44;
      mesh(box,chapa,fundo,x+s*1.16,.66,k*z,.07,1.32,.073);
    }
    mesh(box,gl,fundo,x,1.44,0,.1,.1,larg+.10);
    mesh(box,gl,fundo,x+s*1.16,1.33,0,.078,.075,larg+.10);
    const linhas:number[]=[];
    for(let i=0;i<=12;i++){const zz=(i/12-.5)*larg;linhas.push(x,1.44,zz,x+s*1.16,1.33,zz,x+s*1.16,1.33,zz,x+s*1.16,.03,zz);}
    for(let i=1;i<6;i++){const f=i/6;linhas.push(x+s*1.16,1.33*f,-z,x+s*1.16,1.33*f,z,x+s*1.16*f,1.44-.11*f,-z,x+s*1.16*f,1.44-.11*f,z);}
    const net=new T.BufferGeometry();net.setAttribute("position",new T.Float32BufferAttribute(linhas,3));geos.push(net);fundo.add(new T.LineSegments(net,netMat));
  }
  // Estrutura periférica ao fundo: gradação de alturas, arquibancada, rede e refletores.
  const predios=["#253947","#2b4056","#354955","#36405f","#524a56"].map(c=>mat(c,.12));
  for(let i=0;i<12;i++){
    const x=(i-5.5)*3.7, h=1.75+((i*47)%19)*.21, z=-15.8-(i%3)*.7, w=2.75+i%3*.19;
    mesh(box,predios[i%predios.length],fundo,x,h/2-.28,z,w,h,2.15);
    mesh(box,chapa,fundo,x,h-.21,z,w+.17,.14,2.31);
    for(let j=0;j<Math.floor(h/.8);j++)for(let k=0;k<3;k++){
      mesh(box,(j*9+k*7+i)%4===0?luz:escuro,fundo,x+(k-1)*.62,.53+j*.72,z+1.08,.21,.33,.025);
    }
  }
  for(let i=0;i<3;i++){
    mesh(box,chapa,fundo,0,.27+i*.37,-9.5-i*.72,22,.54+i*.4,.81);
    for(let j=0;j<21;j++) mesh(box,j%5===0?acento:predios[(j+i)%5],fundo,(j-10)*.98,.60+i*.56,-9.7-i*.72,.66,.16,.64);
  }
  for(const s of [-1,1]){
    mesh(box,metal,fundo,s*14.5,2.75,-9,.12,5.45,.12);
    mesh(box,escuro,fundo,s*14.5,5.38,-8.88,2,.55,.24);
    for(let k=-2;k<=2;k++)mesh(box,luz,fundo,s*14.5+k*.35,5.38,-8.74,.26,.29,.10);
    for(let k=0;k<7;k++){
      const zz=-6.9+k*2.3;
      mesh(box,chapa,fundo,s*15.48,.56,zz,.14,1.43,.14);
      if(k<6)mesh(box,metal,fundo,s*15.48,1.23,zz+1.15,.07,.07,2.30);
    }
  }
  // Faixas de borda e placas genéricas, sem marcas externas.
  for(let i=0;i<12;i++){
    mesh(box,i%4===0?acento:chapa,fundo,(i-5.5)*2.35,.11,P/2+.65,2.03,.16,.24);
  }
  if(campo==="society")for(const z of [-P/2-.32,P/2+.32])mesh(box,chapa,fundo,0,.19,z,L,.53,.17);
  if(campo==="praia")for(let i=0;i<13;i++){
    const x=(i-6)*2.12,z=(i%2?1:-1)*(P/2+.32);
    mesh(box,acento,fundo,x,.18,z,.055,.43,.055);
  }
  // Agrupa estrutura estática por geometria/material para evitar centenas de draw calls.
  fundo.updateMatrixWorld(true);
  const grupos=new Map<string,T.Mesh[]>();
  for(const o of [...fundo.children])if(o instanceof T.Mesh){
    const chave=o.geometry.uuid+":"+String((o.material as T.Material).uuid);
    const lista=grupos.get(chave)??[];lista.push(o);grupos.set(chave,lista);
  }
  const lotes:T.InstancedMesh[]=[];
  for(const lista of grupos.values()){
    if(lista.length<2)continue;
    const lote=new T.InstancedMesh(lista[0].geometry,lista[0].material,lista.length);
    lista.forEach((o,i)=>{lote.setMatrixAt(i,o.matrix);fundo.remove(o);});
    lote.instanceMatrix.needsUpdate=true;lote.computeBoundingSphere();fundo.add(lote);lotes.push(lote);
  }
  const sombras=new T.MeshBasicMaterial({map:sombraTex,color:"#030712",opacity:.78,transparent:true,depthWrite:false,toneMapped:false});
  const gold=new T.MeshBasicMaterial({color:"#ffe78b",side:T.DoubleSide});
  mats.add(sombras);mats.add(gold);
  const camisas=TIMES_FUT.map(c=>mat(c,.14,.14)),meias=TIMES_FUT.map(c=>mat(c,.07,.06)),uniformeG=mat("#facc5b",.18,.16);
  const peles=["#8d5233","#d49b72","#562e25","#bc805b","#e1aa86"].map(c=>mat(c)),cabelos=["#312220","#17171c","#5b3824"].map(c=>mat(c));
  function personagem(i:number,time:0|1,goleiro=false){
    const raiz=new T.Group(),rig=new T.Group(),cintura=new T.Group();
    cena.add(raiz);raiz.add(rig);rig.add(cintura);
    const sombra=mesh(placa,sombras,raiz,0,.057,0,1.12,.86,1);sombra.rotation.x=-Math.PI/2;sombra.renderOrder=2;
    const marca=mesh(aro,gold,raiz,0,.063,0,.65,.65,1);marca.rotation.x=-Math.PI/2;marca.visible=false;
    const pele=peles[i%peles.length],shirt=goleiro?uniformeG:camisas[time];
    const peito=mesh(tubo,shirt,cintura,0,1.13,0,1.21,.49,.87);
    mesh(box,escuro,cintura,0,.80,0,.44,.27,.33);
    mesh(esfera,pele,cintura,0,1.64,.04,.19,.223,.177);
    mesh(esfera,cabelos[i%3],cintura,0,1.75,.005,.187,.13,.179);
    mesh(box,goleiro?acento:gl,cintura,0,1.19,.189,.145,.10,.017);
    const braços:T.Group[]=[],coxas:T.Group[]=[],joelhos:T.Group[]=[];
    for(const s of [-1,1]){
      const braço=new T.Group();braço.position.set(s*.30,1.34,.01);braço.rotation.z=s*.17;cintura.add(braço);braços.push(braço);
      mesh(tubo,shirt,braço,0,-.105,0,.38,.25,.41);
      mesh(tubo,pele,braço,0,-.30,.012,.32,.25,.35);
      mesh(esfera,goleiro?gl:pele,braço,0,-.43,.028,.093,.083,.081);
      const coxa=new T.Group();coxa.position.set(s*.145,.75,0);cintura.add(coxa);coxas.push(coxa);
      mesh(tubo,escuro,coxa,0,-.17,0,.50,.35,.49);
      const joelho=new T.Group();joelho.position.y=-.35;coxa.add(joelho);joelhos.push(joelho);
      mesh(tubo,meias[time],joelho,0,-.16,0,.36,.32,.38);
      mesh(box,roda,joelho,0,-.32,.062,.19,.12,.30);
      mesh(box,gl,joelho,0,-.367,.062,.184,.032,.291);
    }
    return {raiz,rig,cintura,peito,marca,braços,coxas,joelhos,angulo:time===0?Math.PI/2:-Math.PI/2,ciclo:i*1.31,golpe:0};
  }
  const atletas=Array.from({length:2},(_,time)=>Array.from({length:16},(_,i)=>personagem(i,time as 0|1)));
  for(const a of atletas.flat())a.raiz.visible=false;
  const todos=atletas.flat();
  const guardas=[personagem(4,0,true),personagem(7,1,true)];
  const bRaiz=new T.Group(),esportiva=new T.Group();cena.add(bRaiz);bRaiz.add(esportiva);
  mesh(bolaGeo,gl,esportiva,0,0,0,.243,.243,.243);
  const marcas=[[0,1,0],[0,-1,0],[.78,.30,.50],[-.78,-.30,-.50],[-.70,.38,.58],[.70,-.38,-.58]];
  const pent=new T.CircleGeometry(.089,5);geos.push(pent);
  for(const [x,y,z]of marcas){
    const v=new T.Vector3(x,y,z).normalize();
    const o=mesh(pent,escuro,esportiva,v.x*.244,v.y*.244,v.z*.244,1,1,1);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v);
  }
  const bSombra=mesh(placa,sombras,cena,0,.061,0,.76,.58,1);bSombra.rotation.x=-Math.PI/2;bSombra.renderOrder=2;
  let largura=1,altura=1,tempo=0;
  let flash=0;
  let ultimaBola:{x:number;y:number}|undefined;
  const point=new T.Vector3(),axis=new T.Vector3(),giro=new T.Quaternion();
  function animar(a:ReturnType<typeof personagem>,p:AtletaFut,prev:AtletaFut|undefined,alpha:number,dt:number,dono:boolean,chute:boolean){
    const q=posFut(p,prev,alpha),v=Math.min(1,Math.hypot(p.vx,p.vy)/.0034);
    const slider=p.recarga>=77?(p.recarga-77)/13:0;
    const atual=Math.atan2(Math.cos(p.angulo)*L,Math.sin(p.angulo)*P);
    a.angulo+=Math.atan2(Math.sin(atual-a.angulo),Math.cos(atual-a.angulo))*Math.min(1,dt*15);
    a.ciclo+=dt*(3+v*9);
    if(chute&&a.golpe<=0) a.golpe=.21;
    a.golpe=Math.max(0,a.golpe-dt);
    a.raiz.position.set((q.x-.5)*L,0,(q.y-.5)*P);
    a.rig.rotation.y=a.angulo; a.rig.rotation.x=.09*v-.92*slider;
    const pp=Math.sin(a.ciclo)*v;
    a.cintura.position.y=.035*Math.sin(a.ciclo*2)*v-slider*.43;
    a.peito.rotation.z=pp*.095;
    a.marca.visible=dono||p.carga>0;
    a.marca.scale.setScalar(p.carga>0?1+Math.min(90,p.carga)*.005:1+.07*Math.sin(tempo*9));
    a.braços.forEach((m,i)=>{m.rotation.x=pp*(i===0?1:-1)*.78-slider*.48;});
    a.coxas.forEach((m,i)=>{const onda=pp*(i===0?-1:1);m.rotation.x=onda*.91+(i===0?-1.02*Math.sin(Math.PI*a.golpe/.23):0)+slider*.55;});
    a.joelhos.forEach((m,i)=>{m.rotation.x=Math.max(0,Math.sin(a.ciclo+(i===0?0:Math.PI))*v)*.56-slider*.69;});
  }
  aplicarNivel(qualidade.nivel);
  return {
    redimensionar(w:number,h:number){
      largura=w; altura=h;
      const aspecto=w/h, vertical=Math.max(10.65,16.8/aspecto);
      cam.top=vertical;cam.bottom=-vertical;cam.left=-vertical*aspecto;cam.right=vertical*aspecto;
      cam.updateProjectionMatrix();tela.style.width=w+"px";tela.style.height=h+"px";if(!nord.contextoPerdido()){nord.ajustar(w,h);posRender.redimensionar(w,h);}
    },
    reset(){ultimaBola=undefined;flash=0;for(const a of todos)a.golpe=0;},
    gol(){flash=.66;},
    tela(x:number,z:number,y=0){
      point.set((x-.5)*L,y,(z-.5)*P).project(cam);
      return {x:(point.x+1)*largura/2,y:(1-point.y)*altura/2};
    },
    pintar(e:EstadoFut,antes:EstadoFut|null,alfa:number,dt:number){
      if(nord.contextoPerdido()){tela.style.visibility="hidden";return false;}
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      if(nord.ajustar(largura,altura,dt*1000))posRender.redimensionar(largura,altura);
      sombras.opacity=nivel==="baixa"?.62:.78;
      const d=Math.min(.05,Math.max(0,dt)); tempo+=d; flash=Math.max(0,flash-d);
      acento.emissiveIntensity=flash>.04?.35+flash*2:.35;
      for(const a of todos)a.raiz.visible=false;
      for(const [i,p]of e.jogadores.entries()){
        const a=atletas[p.time][i]; if(!a)continue;
        a.raiz.visible=p.vivo;
        animar(a,p,antes?.jogadores[i],alfa,d,e.bola.dono===i,antes?.bola.dono===i&&e.bola.dono===null);
      }
      for(const [i,a]of guardas.entries()){
        const k=T.MathUtils.lerp(antes?.goleiros[i]??e.goleiros[i],e.goleiros[i],alfa);
        a.raiz.position.set((i===0?-.47:.47)*L,0,(k-.5)*P);
        a.rig.rotation.y=i===0?Math.PI/2:-Math.PI/2;a.braços[0].rotation.z=.45;a.braços[1].rotation.z=-.45;
        a.cintura.position.y=Math.sin(tempo*10)*.035;
      }
      const b=posFut(e.bola,antes?.bola,alfa),x=(b.x-.5)*L,z=(b.y-.5)*P;
      const dx=x-(ultimaBola?.x??x),dz=z-(ultimaBola?.y??z),dist=Math.hypot(dx,dz);
      if(dist>0&&dist<2){axis.set(dz,0,-dx).normalize();giro.setFromAxisAngle(axis,dist/.243);esportiva.quaternion.premultiply(giro);}
      ultimaBola={x,y:z};
      bRaiz.position.set(x,.26,z);bSombra.position.set(x,.061,z);
      const ok=posRender.desenhar();tela.style.visibility=ok?"":"hidden";return ok;
    },
    destruir(){
      textura.dispose();ceu.dispose();fachos.dispose();sombraTex.dispose();posRender.destruir();lotes.forEach(o=>o.dispose());geos.forEach(o=>o.dispose());mats.forEach(o=>o.dispose());nord.destruir();
    },
  };
}

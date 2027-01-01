import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { CLIMAS_USURPER, pintarCeuUsurper, pixelsHaloUsurper } from "./luzUsurper";
import { CORES_CABELO, PELES } from "@/react-app/utils/avatar";
import { ALT, ARENAS, LARG, type Arena, type EstadoCoroa } from "@/react-app/utils/games/coroa";
import { CORES_JOGADORES } from "../../central/sprites";
import type { VagaJogo } from "../../comum/MolduraPartida";

type Pos = { x:number; y:number };
const PALETA = {
  castelo: { piso:"#57546a", friso:"#c09276", forro:"#312d49", brilho:"#ffd497" },
  floresta: { piso:"#514b43", friso:"#8bab64", forro:"#252c39", brilho:"#b7e986" },
  nuvens: { piso:"#9e94ad", friso:"#ffe3c8", forro:"#535979", brilho:"#fff1bb" },
} as const;

export function criarCenaUsurper(caixa: HTMLElement, hud:HTMLCanvasElement,vagas:VagaJogo[],arena:Arena){
  const clima=CLIMAS_USURPER[arena];
  const nord=criarNordRender({alpha:false,antialias:true,powerPreference:"low-power",sombras:true,exposicao:clima.exposicao,orcamentoPixels:1_130_000});
  if(!nord)return null;
  const render=nord.renderer,tela=nord.tela,c=PALETA[arena];
  tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),camera=new T.OrthographicCamera(0,LARG,0,-ALT,.1,150);
  camera.position.z=55;
  const principal=new T.DirectionalLight(clima.sol,clima.forca), recorte=new T.DirectionalLight(clima.recorte,1.28);
  principal.position.set(4,7,18);principal.target.position.set(LARG/2,-ALT/2,0);recorte.position.set(18,4,-6);
  nord.sombrear(principal,30,1024);
  cena.add(principal,principal.target,recorte,new T.HemisphereLight(clima.ambiente,clima.terra,clima.preenchimento));
  const posRender=criarPosNordRender(nord,cena,camera,"media",{cor:"neutro",vinheta:{forca:.045,suavidade:.48},bloom:{forca:.085,raio:.18,limiar:1.05}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  let nivel:NivelQualidade="media";
  const aplicarNivel=(n:NivelQualidade)=>{nivel=n;const p=PERFIS[n];nord.definirPerfil({...p,sombras:n==="alta"||n==="ultra",mapaSombra:Math.min(1024,p.mapaSombra),orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels)},cena);posRender.definirNivel(n);tela.dataset.qualidade=n;tela.dataset.clima=clima.nome;};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  const reduzir=window.matchMedia("(prefers-reduced-motion: reduce)");

  const box=new T.BoxGeometry(1,1,1), oval=new T.SphereGeometry(1,16,10), cone=new T.ConeGeometry(1,1,6);
  const cilindro=new T.CylinderGeometry(1,1,1,22), losango=new T.OctahedronGeometry(1), capsula=new T.CapsuleGeometry(.5,.55,3,9);
  const aro=new T.TorusGeometry(1,.068,6,26), disco=new T.CircleGeometry(1,40), placa=new T.PlaneGeometry(1,1);
  const geos=[box,oval,cone,cilindro,losango,capsula,aro,disco,placa];
  const refs=new Map<string,T.MeshStandardMaterial>();
  const mat=(cor:string,metal=0,lum=0)=>{
    const key=[cor,metal,lum].join("/");
    let m=refs.get(key);
    if(!m){m=new T.MeshStandardMaterial({color:cor,metalness:metal,roughness:metal?.47:.74,emissive:cor,emissiveIntensity:lum});refs.set(key,m);}
    return m;
  };
  function solido(geo:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number){
    const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o;
  }
  const textura=(dados:Uint8Array,n:number)=>{const t=new T.DataTexture(dados,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;};
  const ceu=new T.CanvasTexture(pintarCeuUsurper(arena)),halo=textura(pixelsHaloUsurper(),64);
  ceu.colorSpace=T.SRGBColorSpace;ceu.magFilter=T.LinearFilter;ceu.minFilter=T.LinearFilter;ceu.generateMipmaps=false;
  const fundo=new T.MeshBasicMaterial({map:ceu,toneMapped:false});
  solido(placa,fundo,cena,LARG/2,-ALT/2,-42,LARG,ALT,1);
  const bordaCor=new T.Color(c.friso),bordaRGB=new Uint8Array(4*8);
  for(let y=0;y<8;y++){const cor=bordaCor.clone().multiplyScalar(.30+y*.10).convertLinearToSRGB();bordaRGB.set([Math.round(cor.r*255),Math.round(cor.g*255),Math.round(cor.b*255),255],y*4);}
  const bordaTex=new T.DataTexture(bordaRGB,1,8,T.RGBAFormat);bordaTex.colorSpace=T.SRGBColorSpace;bordaTex.magFilter=T.LinearFilter;bordaTex.minFilter=T.LinearFilter;bordaTex.needsUpdate=true;
  const bordaMat=new T.MeshBasicMaterial({map:bordaTex,toneMapped:false});
  const plataformas=new T.Group(), objetos=new T.Group();
  cena.add(plataformas,objetos);
  const luz=mat(c.brilho,.12,.72);
  const friso=mat(c.friso,.29,.23),chao=mat(c.piso,.21),base=mat(c.forro,.22);
  const metal=mat("#b9c9de",.56), sombra=mat("#20213a",.28), ouro=mat("#f4b639",.48,.43);
  const coral=mat("#fa685a",.21,.55), vemelho=mat("#5a243c",.19);
  const poeira:T.Mesh[]=[];
  for(let i=0;i<22;i++){
    const q=solido(losango,luz,cena,(i*11.37)%LARG,-1.1-((i*17)%111)*.105,-9,.035,.041,.031);
    poeira.push(q);
  }

  // Câmera frontal: a face de cima nunca sobe acima de p.y (a altura real de colisão).
  for(const p of ARENAS[arena]){
    const x=p.x+p.w/2,y=-p.y;
    solido(box,chao,plataformas,x,y-.242,0,p.w,.484,1.19);
    solido(box,friso,plataformas,x,y-.049,.025,p.w,.098,1.25);
    solido(placa,bordaMat,cena,x,y-.045,.82,p.w,.09,1);
    solido(box,base,plataformas,x,y-.458,.12,p.w,.126,1.04);
    const segmentos=Math.max(2,Math.round(p.w/1.18)),w=p.w/segmentos;
    for(let i=0;i<segmentos;i++){
      const a=p.x+w*(i+.5);
      solido(box,i%2?base:chao,plataformas,a,y-.257,.608,w-.028,.281,.052);
      if(arena==="castelo"&&(i%2===0||p.w>10)){
        solido(box,friso,plataformas,a,y-.258,.647,.087,.22,.045);
      }else if(arena==="floresta"){
        const raiz=solido(cone,base,plataformas,a,y-.53,.24,.18+.025*(i%3),.40+(i%3)*.1,.22);
        raiz.rotation.z=(i%2?1:-1)*.18+Math.PI;
        if(i%2)solido(oval,friso,plataformas,a,y-.197,.683,.18,.067,.062).rotation.z=.31;
      }else{
        solido(losango,friso,plataformas,a,y-.54,.41,.086,.29+(i%3)*.10,.11);
      }
    }
    if(p.w<8)for(const d of [-1,1]){
      solido(box,friso,plataformas,x+d*(p.w/2-.10),y-.25,.68,.14,.39,.106);
      solido(losango,luz,plataformas,x+d*(p.w/2-.12),y-.25,.753,.072,.082,.068);
    }
  }
  const lotes:T.InstancedMesh[]=[];
  function agrupar(p:T.Group){
    const matMeshes=new Map<string,T.Mesh<T.BufferGeometry,T.Material>[]>();
    for(const o of [...p.children])if(o instanceof T.Mesh){
      const k=o.geometry.uuid+o.material.uuid,l=matMeshes.get(k)??[];l.push(o);matMeshes.set(k,l);
    }
    for(const l of matMeshes.values())if(l.length>=2){
      const i=new T.InstancedMesh(l[0].geometry,l[0].material,l.length);
      l.forEach((m,j)=>{m.updateMatrix();i.setMatrixAt(j,m.matrix);p.remove(m);});
      i.instanceMatrix.needsUpdate=true;p.add(i);lotes.push(i);
    }
  }
  agrupar(plataformas);
  plataformas.traverse(o=>{if(o instanceof T.Mesh)o.receiveShadow=true;});
  const personagens=vagas.map(({avatar},i)=>{
    const ancora=new T.Group(),giro=new T.Group(),tronco=new T.Group();cena.add(ancora);ancora.add(giro);giro.add(tronco);
    const tom=mat(CORES_JOGADORES[i%8],.31);
    const pele=mat(PELES[avatar.pele]??PELES.p3),cabelo=mat(CORES_CABELO[avatar.corCabelo]??CORES_CABELO.preto);
    solido(oval,sombra,tronco,0,.55,0,.24,.25,.17);
    solido(oval,tom,tronco,0,.85,0,.31,.31,.22);
    solido(box,metal,tronco,0,.846,.194,.265,.18,.08);
    solido(losango,ouro,tronco,0,.856,.25,.064,.083,.048);
    const capa=solido(box,tom,tronco,0,.53,-.21,.44,.61,.10);
    solido(oval,pele,tronco,0,1.24,.021,.228,.245,.19);
    for(const s of [-1,1])solido(oval,sombra,tronco,s*.081,1.286,.195,.031,.037,.021);
    solido(oval,pele,tronco,0,1.242,.203,.044,.045,.05);
    if(avatar.capacete){
      solido(oval,metal,tronco,0,1.396,-.017,.255,.147,.21);
      solido(box,tom,tronco,0,1.346,.173,.38,.074,.088);
    }else if(avatar.cabelo!=="careca"){
      solido(oval,cabelo,tronco,-.01,1.399,-.034,.235,.111,.20);
      if(/longo|cachos|trancas|rabo|dreads/.test(avatar.cabelo))solido(oval,cabelo,tronco,0,1.19,-.165,.205,.232,.127);
    }
    const membros=[-1,1].map(d=>{
      const braco=new T.Group(),cot=new T.Group(),perna=new T.Group(),joelho=new T.Group();
      braco.position.set(d*.286,1.038,0);braco.rotation.z=d*.19;tronco.add(braco);
      solido(oval,metal,braco,d*.025,-.035,0,.104,.093,.107);
      solido(capsula,tom,braco,0,-.131,0,.171,.161,.143);
      cot.position.y=-.196;braco.add(cot);
      solido(capsula,sombra,cot,0,-.081,0,.132,.134,.133);
      solido(oval,pele,cot,0,-.154,.03,.064,.073,.062);
      perna.position.set(d*.129,.59,0);tronco.add(perna);
      solido(capsula,sombra,perna,0,-.133,0,.169,.185,.154);
      joelho.position.y=-.248;perna.add(joelho);
      solido(capsula,tom,joelho,0,-.108,0,.152,.151,.148);
      solido(oval,metal,joelho,0,-.262,.073,.09,.066,.142);
      return {braco,cot,perna,joelho};
    });
    const rastro=Array.from({length:3},()=>solido(losango,tom,objetos,0,0,1.9,.2,.055,.065));
    const estrelas=Array.from({length:3},()=>solido(losango,ouro,ancora,0,1.58,.45,.05,.065,.05));
    tronco.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true;});
    return {ancora,giro,tronco,capa,membros,rastro,estrelas,virada:.84,ciclo:i*.78,ritmo:0};
  });
  const coroa=new T.Group(),bomba=new T.Group();objetos.add(coroa,bomba);
  const haloMat=new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,toneMapped:false,opacity:.8});
  const aura=solido(placa,haloMat,objetos,0,0,2.18,2.00,2.00,1);
  solido(cilindro,ouro,coroa,0,.004,0,.315,.155,.315);
  for(let k=0;k<5;k++){
    const a=k*Math.PI*2/5,x=Math.sin(a)*.255,z=Math.cos(a)*.255;
    solido(cone,ouro,coroa,x,.181,z,.094,.26,.094);
    solido(losango,coral,coroa,x,.327,z,.049,.058,.047);
  }
  solido(losango,coral,coroa,0,.043,.318,.077,.091,.049);
  solido(oval,vemelho,bomba,0,0,0,.229,.224,.20);
  solido(aro,coral,bomba,0,.01,0,.224,.218,.5);
  solido(losango,coral,bomba,0,.249,0,.092,.089,.088);
  const perigo=solido(aro,coral,bomba,0,.041,-.021,.31,.31,.67);
  const moedas:T.Group[]=[];
  aplicarNivel(qualidade.nivel);
  let wAtual=1,hAtual=1;
  function novo(){
    personagens.forEach((p,i)=>{p.virada=.84;p.ciclo=i*.78;p.ritmo=0;});
  }
  return {
    redimensionar(w:number,h:number){
      wAtual=w;hAtual=h;tela.style.width=`${w}px`;tela.style.height=`${h}px`;
      if(!nord.contextoPerdido()){nord.ajustar(w,h);posRender.redimensionar(w,h);}
    },
    novo,
    desenhar(e:EstadoCoroa,antes:Pos[],alfa:number,dt:number,tempo:number,fim:boolean,vencedor:number|null){
      if(nord.contextoPerdido()){tela.style.display="none";return false;}
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      if(nord.ajustar(wAtual,hAtual,dt*1000))posRender.redimensionar(wAtual,hAtual);
      const delta=Math.min(.06,Math.max(0,dt));
      const climaTempo=reduzir.matches?0:tempo;
      poeira.forEach((o,i)=>{
        o.visible=nivel!=="baixa"&&!reduzir.matches;
        const a=climaTempo*(arena==="nuvens"?1.6:.67)+i*.68;
        o.position.x=(i*11.37+climaTempo*.09)%LARG;o.rotation.z=a;
        o.scale.setScalar(.026+.014*(1+Math.sin(a)));
      });
      personagens.forEach((p,i)=>{
        const j=e.jogadores[i];p.ancora.visible=!!j&&!j.fora;
        if(!j||j.fora){p.rastro.forEach(o=>{o.visible=false;});return;}
        const a=antes[i]??j, x=T.MathUtils.lerp(a.x,j.x,alfa), y=-T.MathUtils.lerp(a.y,j.y,alfa);
        p.ancora.position.set(x,y,1.3);
        const dash=e.passo<j.investidaAte, ar=!j.noChao, correndo=Math.abs(j.vx)>.011&&!fim;
        const alvo=fim&&vencedor===i?0:j.olhar*.86;
        p.virada+=Math.atan2(Math.sin(alvo-p.virada),Math.cos(alvo-p.virada))*(1-Math.exp(-delta*21));
        p.giro.rotation.y=p.virada;
        p.giro.visible=e.dono!==i||e.passo>=e.protegidoAte||Math.floor(e.passo/5)%2===0;
        p.ritmo=T.MathUtils.damp(p.ritmo,correndo&&!ar?1:0,16,delta);
        p.ciclo=(p.ciclo+delta*(dash?19:12)*p.ritmo)%(2*Math.PI);
        const passo=Math.sin(p.ciclo)*p.ritmo;
        p.tronco.position.y=Math.abs(passo)*.066+(fim&&vencedor===i?Math.abs(Math.sin(tempo*8))*.11:0);
        p.tronco.rotation.x=dash?.37:ar?(j.vy>0?-.12:.14):.10*p.ritmo;
        p.tronco.rotation.z=dash?-.18*j.olhar:0;
        p.capa.rotation.x=.27+Math.abs(passo)*.36+(dash?.45:ar?.21:0);
        p.membros.forEach((m,k)=>{
          const s=k?passo:-passo;
          m.perna.rotation.x=ar?k?.48:-.68:s*.69;
          m.joelho.rotation.x=ar?k?.69:.29:Math.max(0,-s)*.91;
          m.braco.rotation.x=fim&&vencedor===i?-2.56:ar?-.57+s*.13:-s*.61;
          m.cot.rotation.x=ar?-.53:-.24-Math.max(0,s)*.37;
        });
        p.estrelas.forEach((o,k)=>{
          o.visible=e.passo<j.atordoadoAte;
          const h=tempo*6+k*Math.PI*2/3;
          o.position.set(Math.sin(h)*.39,1.64+Math.cos(h)*.065,Math.cos(h)*.28);
        });
        p.rastro.forEach((o,k)=>{
          o.visible=dash;
          o.position.set(x-j.olhar*(.44+k*.26),y+.44+k*.20,1.16);
          o.scale.set(.29+k*.087,.048,.08);
        });
      });
      const dono=e.dono===null?null:personagens[e.dono]?.ancora;
      coroa.visible=e.modo==="coroa";aura.visible=coroa.visible;
      if(coroa.visible){
        coroa.position.set(dono?.position.x??e.coroa.x,(dono?dono.position.y+1.88:-e.coroa.y)+Math.sin(tempo*4.7)*.077,2.45);
        coroa.rotation.y=tempo*1.9;
        aura.position.set(coroa.position.x,coroa.position.y+.12,2.18);
        haloMat.opacity=reduzir.matches?.68:.68+.10*Math.sin(climaTempo*1.7);
      }
      bomba.visible=e.modo==="pegapega"&&!!dono?.visible;
      if(bomba.visible&&dono){
        const critico=e.bombaAte-e.passo<300, pulso=Math.sin(tempo*(critico?21:8));
        bomba.position.set(dono.position.x,dono.position.y+1.90,2.52);bomba.rotation.y=tempo*2.0;
        perigo.scale.setScalar(.31+(pulso+.65)*.027);
      }
      e.moedas.forEach((m,i)=>{
        let moeda=moedas[i];
        if(!moeda){
          moeda=new T.Group();objetos.add(moeda);moedas.push(moeda);
          solido(cilindro,ouro,moeda,0,0,0,.202,.073,.202).rotation.x=Math.PI/2;
          solido(losango,luz,moeda,0,0,.045,.061,.083,.031);
        }
        moeda.visible=true;moeda.position.set(m.x,-m.y+Math.sin(tempo*4+i)*.062,2.38);moeda.rotation.y=tempo*3.3+i;
      });
      for(let i=e.moedas.length;i<moedas.length;i++)moedas[i].visible=false;
      const ok=posRender.desenhar();tela.style.display=ok?"block":"none";return ok;
    },
    destruir(){
      posRender.destruir();principal.shadow.dispose();lotes.forEach(o=>o.dispose());geos.forEach(o=>o.dispose());refs.forEach(o=>o.dispose());fundo.dispose();haloMat.dispose();bordaMat.dispose();bordaTex.dispose();ceu.dispose();halo.dispose();
      nord.destruir();render.forceContextLoss();
    },
  };
}

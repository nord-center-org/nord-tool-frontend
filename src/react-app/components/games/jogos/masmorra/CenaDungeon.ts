import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { LUZ_DUNGEON,pixelsTochaDungeon,pixelsSombraDungeon,pixelsNevoaDungeon,TAM_TOCHA_DUNGEON,TAM_SOMBRA_DUNGEON,TAM_NEVOA_DUNGEON,pulsoTochaDungeon } from "./luzDungeon";
import { CORES_CABELO, PELES } from "@/react-app/utils/avatar";
import { PORTA, SH, SW, espinhosAltos, type Coleta, type EstadoMasmorra, type Inimigo, type Lado } from "@/react-app/utils/games/masmorra";
import { CORES_JOGADORES } from "../../central/sprites";
import type { VagaJogo } from "../../comum/MolduraPartida";
import type { TemaMasmorra } from "./motorMasmorra";

type Ponto = { x: number; y: number };
type Porta = { grade: T.Group; sinal: T.Mesh; chefe: boolean };
const VIZ: Record<Lado, readonly [number,number]> = { n:[0,-1], s:[0,1], l:[-1,0], o:[1,0] };
const PALETAS = {
  pedra: { vazio:"#10141e", piso:["#45414b","#413f46","#393944","#4a4446"], muralha:"#605865", cantos:"#85737a", chama:"#ffa956", escuro:"#242032", cristal:"#c79478", ambiente:"#c0b2dd" },
  gelo: { vazio:"#0c1e2f", piso:["#263f56","#2c485b","#354e64","#345369"], muralha:"#49748b", cantos:"#7bc3da", chama:"#92f2ff", escuro:"#162b48", cristal:"#58d9ee", ambiente:"#b7deff" },
  lava: { vazio:"#211219", piso:["#4b2c37","#54333b","#49292d","#603b3e"], muralha:"#684047", cantos:"#97655d", chama:"#ff9a45", escuro:"#331d2b", cristal:"#fa6c46", ambiente:"#eac1e5" },
} as const;
const INCLINACAO = .82;
const YCAM = Math.sqrt(1-INCLINACAO*INCLINACAO);
const Z = (y:number) => y/INCLINACAO;
const hash = (x:number,y:number) => ((Math.imul(x+87, 113) ^ Math.imul(y+491,313)) >>> 0);

export function criarCenaDungeon(caixa: HTMLElement, overlay: HTMLCanvasElement, vagas: VagaJogo[], tema: TemaMasmorra) {
  const render=criarNordRender({alpha:false,antialias:true,powerPreference:"low-power",sombras:false,exposicao:1.18,orcamentoPixels:1_130_000,escalaMaxima:1.55});
  if(!render)return null;
  const nord=render,tela=nord.tela,pal=PALETAS[tema];
  tela.style.cssText=overlay.style.cssText;
  tela.setAttribute("aria-hidden","true");
  caixa.insertBefore(tela,overlay);
  const scene=new T.Scene();
  scene.background=new T.Color(pal.vazio);
  const camera=new T.OrthographicCamera(-(SW+2)/2,(SW+2)/2,(SH+2)/2,-(SH+2)/2,.1,100);
  const centro=new T.Vector3(SW/2,0,Z(SH/2));
  camera.position.copy(centro).add(new T.Vector3(0,INCLINACAO*30,YCAM*30));
  camera.lookAt(centro);
  const clima=LUZ_DUNGEON[tema];
  const luz=new T.DirectionalLight(clima.chave,clima.forca);
  luz.position.set(-5,13,6);
  const azul=new T.DirectionalLight(clima.recorte,1.22);
  azul.position.set(SW,9,-8);
  scene.add(luz,azul,new T.HemisphereLight(clima.ambiente,clima.terra,1.38));
  const posRender=criarPosNordRender(nord,scene,camera,"media",{cor:clima.cor,vinheta:{forca:.10,suavidade:.60},bloom:{forca:.12,raio:.19,limiar:1.1}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  const aplicarNivel=(n:NivelQualidade)=>{const p=PERFIS[n];nord.definirPerfil({...p,sombras:false,orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels)},scene);posRender.definirNivel(n);tela.dataset.qualidade=n;};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  const texture=(dados:Uint8Array,w:number,h:number,cor=true)=>{const t=new T.DataTexture(dados,w,h);if(cor)t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;};
  const texTocha=texture(pixelsTochaDungeon(tema),TAM_TOCHA_DUNGEON,TAM_TOCHA_DUNGEON),texSombra=texture(pixelsSombraDungeon(),TAM_SOMBRA_DUNGEON,TAM_SOMBRA_DUNGEON,false),texNevoa=texture(pixelsNevoaDungeon(tema),...TAM_NEVOA_DUNGEON);

  const cubo=new T.BoxGeometry(1,1,1), cilindro=new T.CylinderGeometry(1,1,1,16);
  const esfera=new T.SphereGeometry(1,16,10), cone=new T.ConeGeometry(1,1,6);
  const anel=new T.TorusGeometry(1,.07,8,30), disco=new T.CircleGeometry(1,24);
  const joia=new T.OctahedronGeometry(1), tubo=new T.CapsuleGeometry(.5,.55,4,9);
  const plano=new T.PlaneGeometry(1,1);
  const geo=[cubo,cilindro,esfera,cone,anel,disco,joia,tubo,plano];
  const materiais=new Map<string,T.MeshStandardMaterial>();
  const mat=(cor:string, metal=0, brilho=0)=>{
    const k=[cor,metal,brilho].join("/");
    let m=materiais.get(k);
    if(!m){m=new T.MeshStandardMaterial({color:cor,roughness:metal?.44:.79,metalness:metal,emissive:cor,emissiveIntensity:brilho});materiais.set(k,m);}
    return m;
  };
  function forma(g:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,a:number,b:number,c:number){
    const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,c);p.add(o);return o;
  }
  const escuro=mat(pal.escuro,.25), pedra=mat(pal.muralha,.28), quina=mat(pal.cantos,.31);
  const emissivo=mat(pal.chama,.18,.62), prata=mat("#c3d2e2",.55), ferro=mat("#283143",.53);
  const ouro=mat("#eab153",.48,.13), olho=mat("#ffe5ad",.12,1);
  const fechado=mat("#ff727a",.28,.6), livre=mat("#74dcb9",.25,.48);
  const sombra=new T.MeshBasicMaterial({map:texSombra,transparent:true,opacity:.61,depthWrite:false});

  // Textura procedural leve: poros, pequenos riscos e a borda gasta de cada ladrilho.
  const texCanvas=document.createElement("canvas");
  texCanvas.width=64;texCanvas.height=64;
  const pincel=texCanvas.getContext("2d")!;
  pincel.fillStyle="#e9e9e9";pincel.fillRect(0,0,64,64);
  for(let i=0;i<140;i++){
    const x=hash(i,13)%64,y=hash(2*i,31)%64;
    pincel.fillStyle=i%3?"#dcdcdc":"#f7f7f7";
    pincel.fillRect(x,y,1+(i%3),1+(i%2));
  }
  pincel.strokeStyle="#f8f8f8";pincel.strokeRect(1.5,1.5,61,61);
  pincel.strokeStyle="#bbbbbb";pincel.strokeRect(.5,.5,63,63);
  const placaTextura=new T.CanvasTexture(texCanvas);
  placaTextura.colorSpace=T.SRGBColorSpace;
  placaTextura.anisotropy=Math.min(4,nord.renderer.capabilities.getMaxAnisotropy());
  const chao=pal.piso.map(cor=>{
    const m=mat(cor,.08);m.map=placaTextura;return m;
  });
  const piso=new T.Group(), conteudo=new T.Group(), atores=new T.Group();
  scene.add(piso,conteudo,atores);
  forma(cubo,escuro,piso,SW/2,-.37,Z(SH/2),SW+1.81,.52,Z(SH+1.8));
  for(let z=0;z<SH;z++)for(let x=0;x<SW;x++){
    const h=hash(x,z);
    forma(cubo,chao[h%4],piso,x+.5,-.045,Z(z+.5),.981,.09,Z(.981));
    if(h%9===0){
      const fragmento=forma(cubo,tema==="lava"?mat("#845052",.1,.18):quina,piso,x+.55,.008,Z(z+.52),.34,.011,.027);
      fragmento.rotation.y=h%13*.27;
    }
  }
  for(const [x,z] of [[.94,.9],[SW-.94,.9],[.94,SH-.9],[SW-.94,SH-.9]]){
    const marca=forma(anel,mat(pal.cristal,.22,.24),piso,x,.009,Z(z),.37,.37,.18);
    marca.rotation.x=-Math.PI/2;
    forma(joia,emissivo,piso,x,.045,Z(z),.11,.055,.11);
  }
  const fixos:T.InstancedMesh[]=[];
  const lotesSala:T.InstancedMesh[]=[];
  function agrupar(p:T.Group){
    const porMaterial=new Map<string,T.Mesh<T.BufferGeometry,T.Material>[]>();
    for(const f of [...p.children])if(f instanceof T.Mesh){
      const k=f.geometry.uuid+f.material.uuid, l=porMaterial.get(k)??[];
      l.push(f);porMaterial.set(k,l);
    }
    for(const l of porMaterial.values())if(l.length>1){
      const batch=new T.InstancedMesh(l[0].geometry,l[0].material,l.length);
      l.forEach((f,i)=>{f.updateMatrix();batch.setMatrixAt(i,f.matrix);p.remove(f);});
      batch.instanceMatrix.needsUpdate=true;p.add(batch);
      if(p===piso)fixos.push(batch);else lotesSala.push(batch);
    }
  }
  agrupar(piso);
  const nevoaMat=new T.MeshBasicMaterial({map:texNevoa,transparent:true,depthWrite:false,toneMapped:false});
  const nevoa=forma(plano,nevoaMat,scene,SW/2,.012,Z(SH/2),SW,Z(SH),1);nevoa.rotation.x=-Math.PI/2;nevoa.renderOrder=-1;
  const fogo:{externa:T.Mesh; nucleo:T.Mesh; x:number; y:number; halo:T.MeshBasicMaterial; luz:T.PointLight}[]=[];
  const braseiros=new T.Group(); scene.add(braseiros);
  for(const [x,y] of [[2,-.68],[SW-2,-.68],[2,SH+.66],[SW-2,SH+.66]]){
    const z=Z(y), alto=y<0?.62:.37;
    forma(cilindro,pedra,braseiros,x,alto*.44,z,.25,alto,.25);
    forma(cilindro,quina,braseiros,x,alto,z,.36,.15,.31);
    const halo=new T.MeshBasicMaterial({map:texTocha,transparent:true,opacity:.86,depthWrite:false,toneMapped:false});
    const rad=forma(plano,halo,braseiros,x,.016,z,6.4,Z(5.8),1);rad.rotation.x=-Math.PI/2;rad.renderOrder=0;
    const ilumina=new T.PointLight(pal.chama,4.6,5.4,2);ilumina.position.set(x,alto+.31,z);braseiros.add(ilumina);
    const externa=forma(joia,emissivo,braseiros,x,alto+.27,z,.215,.43,.20);
    const nucleo=forma(cone,olho,braseiros,x,alto+.22,z,.082,.35,.086);
    fogo.push({externa,nucleo,x,y:alto+.27,halo,luz:ilumina});
  }
  const herois=vagas.map(({avatar},i)=>{
    const base=new T.Group(), corpo=new T.Group(), torso=new T.Group();
    atores.add(base);base.add(corpo);corpo.add(torso);
    const tom=mat(CORES_JOGADORES[i%8],.31);
    const pele=mat(PELES[avatar.pele]??PELES.p3);
    const cabelo=mat(CORES_CABELO[avatar.corCabelo]??CORES_CABELO.preto);
    const marca=forma(anel,mat(CORES_JOGADORES[i%8],.2,.45),base,0,.03,0,.368,.315,.48);
    marca.rotation.x=-Math.PI/2;
    forma(disco,sombra,base,.04,.018,.06,.4,.32,1).rotation.x=-Math.PI/2;
    forma(esfera,ferro,torso,0,.46,0,.231,.20,.146);
    forma(esfera,tom,torso,0,.707,0,.27,.27,.178);
    forma(cubo,prata,torso,0,.744,.16,.213,.15,.047);
    forma(joia,ouro,torso,0,.745,.196,.062,.072,.041);
    const capa=forma(cubo,tom,torso,0,.49,-.173,.38,.52,.07);
    const face=forma(esfera,pele,torso,0,1.084,.022,.212,.223,.19);
    forma(esfera,pele,torso,0,1.064,.199,.039,.040,.031);
    for(const d of [-1,1])forma(esfera,ferro,torso,d*.078,1.112,.193,.029,.029,.013);
    if(avatar.capacete){
      forma(esfera,prata,torso,0,1.23,-.012,.22,.138,.211);
      forma(cubo,tom,torso,0,1.19,.19,.31,.048,.064);
    }else if(avatar.cabelo!=="careca"){
      forma(esfera,cabelo,torso,0,1.24,-.024,.211,.102,.19);
      if(/longo|cachos|rabo|dreads|trancas/.test(avatar.cabelo))forma(esfera,cabelo,torso,0,1.02,-.16,.18,.23,.105);
    }
    const membros=[-1,1].map(d=>{
      const ombro=new T.Group(),cotovelo=new T.Group(),quadril=new T.Group(),joelho=new T.Group();
      ombro.position.set(d*.255,.859,0);ombro.rotation.z=d*.22;torso.add(ombro);
      forma(esfera,prata,ombro,d*.035,-.027,0,.105,.09,.106);
      forma(tubo,tom,ombro,0,-.10,0,.142,.152,.145);
      cotovelo.position.y=-.162;ombro.add(cotovelo);
      forma(tubo,ferro,cotovelo,0,-.058,0,.111,.11,.113);
      forma(esfera,pele,cotovelo,0,-.126,.024,.055,.064,.055);
      quadril.position.set(d*.113,.47,0);torso.add(quadril);
      forma(tubo,ferro,quadril,0,-.103,0,.165,.16,.148);
      joelho.position.y=-.19;quadril.add(joelho);
      forma(tubo,tom,joelho,0,-.091,0,.147,.142,.136);
      forma(esfera,ferro,joelho,0,-.219,.062,.081,.058,.13);
      return {ombro,cotovelo,quadril,joelho};
    });
    const espada=new T.Group();
    membros[1].cotovelo.add(espada);espada.position.set(0,-.125,.02);espada.rotation.x=-1.16;
    forma(cubo,ouro,espada,0,.047,0,.195,.044,.045);
    forma(cubo,prata,espada,0,.299,0,.072,.46,.029);
    forma(cone,prata,espada,0,.566,0,.041,.083,.029);
    const fantasma=new T.Group();base.add(fantasma);
    const etereo=mat("#9fc5ff",.2,.47);
    forma(esfera,etereo,fantasma,0,.63,0,.236,.286,.179);
    forma(cone,etereo,fantasma,0,.42,0,.207,.37,.18).rotation.z=Math.PI;
    for(const d of [-1,1])forma(esfera,escuro,fantasma,d*.075,.696,.166,.035,.045,.016);
    return {base,corpo,torso,capa,face,membros,espada,fantasma,marca,giro:0,ciclo:i*.61,marcha:0};
  });

  const monstros=new Map<number,{tipo:Inimigo["tipo"];base:T.Group; partes:T.Object3D[];face:T.Material|undefined}>();
  const itens=new Map<number,{tipo:Coleta["tipo"];base:T.Group}>();
  const balas:T.Mesh[]=[];
  const portas:Porta[]=[];
  const armadilhas:T.Group[]=[];
  let bau:{tampa:T.Group;selo:T.Mesh}|null=null;
  let chaveSala="",wCss=1,hCss=1;
  let deslocX=0,deslocY=0;

  function zerar(){
    conteudo.clear();monstros.clear();itens.clear();balas.length=0;portas.length=0;armadilhas.length=0;
    lotesSala.splice(0).forEach(l=>l.dispose());bau=null;chaveSala="";
    herois.forEach((a,i)=>{a.giro=0;a.ciclo=i*.61;a.marcha=0;});
  }
  function montarSala(e:EstadoMasmorra){
    zerar();
    const s=e.salas[e.atual];
    const pedraFixa=new T.Group();conteudo.add(pedraFixa);
    for(const lado of Object.keys(PORTA) as Lado[]){
      const hor=lado==="n"||lado==="s", proxima=PORTA[lado];
      const c=hor?SH:SW, max=hor?SW:SH;
      const borda=lado==="n"||lado==="l"?-.38:c+.38;
      const norte=lado==="n", altura=norte?.94:lado==="s"?.27:.62;
      for(let k=-1;k<=max;k++){
        const v=k+.5;
        if(s.portas[lado]&&Math.abs(v-max*.5)<1.5)continue;
        const x=hor?v:borda, z=hor?Z(borda):Z(v);
        forma(cubo,pedra,pedraFixa,x,altura*.45,z, hor?.974:.79,altura,hor?Z(.72):Z(.974));
        forma(cubo,quina,pedraFixa,x,altura*.93,z, hor?.985:.86,.122,hor?Z(.85):Z(.985));
        if(k%4===0)forma(cubo,escuro,pedraFixa,x,altura*.36,z+.42,.32,.14,.09);
      }
      if(!s.portas[lado])continue;
      const [dx,dy]=VIZ[lado], viz=e.salas.find(v=>v.gx===s.gx+dx&&v.gy===s.gy+dy);
      const p=new T.Group();p.position.set(proxima.x,0,Z(proxima.y));
      p.rotation.y=hor?0:Math.PI/2;conteudo.add(p);
      const chefe=viz?.tipo==="chefe";
      const portal=chefe?mat("#a24f67",.39):quina;
      forma(cubo,escuro,p,0,-.033,0,2.16,.08,.87);
      for(const d of [-1,1]){
        forma(cubo,portal,p,d*1.17,.41,0,.276,.82,.71);
        forma(cubo,ferro,p,d*1.17,.12,0,.40,.16,.76);
        forma(joia,chefe?fechado:emissivo,p,d*1.17,.88,0,.14,.19,.15);
      }
      // A travessa fica apenas ao norte e baixa: não encobre a área jogável.
      if(norte)forma(cubo,portal,p,0,.83,-.31,2.48,.16,.27);
      const grade=new T.Group();p.add(grade);
      for(let i=-2;i<=2;i++)forma(cubo,prata,grade,i*.39,.345,0,.066,.68,.12);
      forma(cubo,ferro,grade,0,.46,0,2.14,.079,.14);
      const sinal=forma(joia,livre,p,0,.14,.14,.108,.135,.102);
      portas.push({grade,sinal,chefe});
    }
    for(const sp of s.espinhos){
      const g=new T.Group();g.position.set(sp.x+.5,0,Z(sp.y+.5));conteudo.add(g);
      forma(cubo,ferro,g,0,.02,0,.94,.05,Z(.94));
      forma(cubo,quina,g,0,.031,0,.81,.017,Z(.81));
      const pontas=new T.Group();g.add(pontas);
      for(const x of [-.26,0,.26])for(const z of [-.26,0,.26])forma(cone,prata,pontas,x,.17,Z(z),.087,.36,.087);
      armadilhas.push(pontas);
    }
    if(s.bau){
      const g=new T.Group(),tampa=new T.Group();g.position.set(s.bau.x,0,Z(s.bau.y));g.add(tampa);conteudo.add(g);
      const madeira=mat(tema==="gelo"?"#54638e":"#925931",.16);
      forma(cubo,madeira,g,0,.204,0,.82,.408,.56);
      for(const i of [-1,1])forma(cubo,ouro,g,i*.278,.197,.29,.072,.35,.03);
      tampa.position.set(0,.41,-.278);
      forma(cubo,madeira,tampa,0,.069,.274,.84,.137,.56);
      forma(cubo,ouro,tampa,0,.096,.277,.86,.085,.062);
      const selo=forma(joia,emissivo,tampa,0,.033,.584,.098,.106,.035);
      bau={tampa,selo};
    }
    // Cada tema dá às bordas uma silhueta própria sem colocar obstáculos falsos no piso.
    for(const [x,y] of [[.38,-.59],[SW-.38,-.59],[.38,SH+.59],[SW-.38,SH+.59]]){
      const z=Z(y);
      if(tema==="gelo"){
        for(let k=0;k<3;k++)forma(joia,mat(pal.cristal,.19,.26),pedraFixa,x+(k-1)*.16,.30+k*.06,z,.11,.32+k*.09,.11).rotation.z=(k-1)*.24;
      }else if(tema==="lava"){
        forma(cilindro,ferro,pedraFixa,x,.25,z,.32,.34,.32);
        forma(cilindro,emissivo,pedraFixa,x,.45,z,.238,.06,.238);
        for(let k=0;k<3;k++)forma(cone,quina,pedraFixa,x+(k-1)*.19,.53,z,.07,.18,.11);
      }else{
        forma(cilindro,pedra,pedraFixa,x,.34,z,.30,.64,.30);
        forma(cilindro,quina,pedraFixa,x,.656,z,.34,.12,.34);
        forma(joia,ouro,pedraFixa,x,.78,z,.11,.18,.11);
      }
    }
    agrupar(pedraFixa);
  }

  function inimigo(m:Inimigo){
    const base=new T.Group(),p:T.Object3D[]=[];
    conteudo.add(base);
    let face:T.Material|undefined;
    if(m.tipo==="slime"){
      const corpo=forma(esfera,mat("#52bd7e",.04,.09),base,0,.28,0,.48,.34,.37);
      forma(esfera,mat("#b0f6c3",.12,.18),corpo,-.29,.48,.52,.32,.17,.17);
      for(const d of [-1,1])forma(esfera,escuro,corpo,.31*d,.06,.86,.14,.22,.13);
      p.push(corpo);
    }else if(m.tipo==="morcego"){
      const roxo=mat("#9766de",.16,.13),asaMat=mat("#644bad",.22);
      forma(esfera,roxo,base,0,.72,0,.22,.21,.17);
      for(const d of [-1,1]){
        forma(cone,roxo,base,d*.134,.93,0,.081,.22,.079).rotation.z=d*-.19;
        forma(esfera,olho,base,d*.075,.77,.162,.037,.039,.023);
        const asa=new T.Group();asa.position.set(d*.14,.74,0);base.add(asa);
        forma(esfera,asaMat,asa,d*.22,0,0,.30,.084,.21).rotation.y=d*.2;
        forma(joia,roxo,asa,d*.39,0,-.06,.26,.059,.21).rotation.y=d*.27;
        p.push(asa);
      }
    }else if(m.tipo==="esqueleto"){
      const osso=mat("#e4d5c2",.05);
      forma(esfera,osso,base,0,.88,0,.225,.219,.179);
      forma(cubo,osso,base,0,.715,.036,.233,.085,.16);
      forma(tubo,osso,base,0,.435,0,.136,.35,.15);
      for(const d of [-1,1]){
        forma(esfera,ferro,base,d*.096,.875,.162,.056,.052,.019);
        for(let k=0;k<3;k++)forma(esfera,osso,base,d*.107,.43+k*.07,.008,.104,.025,.093);
        const b=new T.Group(), perna=new T.Group();
        b.position.set(d*.226,.58,0);perna.position.set(d*.087,.35,0);base.add(b,perna);
        b.rotation.z=d*.22;
        forma(tubo,osso,b,0,-.167,0,.10,.251,.103);
        forma(tubo,osso,perna,0,-.151,0,.103,.242,.099);
        p.push(b,perna);
      }
    }else{
      const rocha=mat("#615b76",.34);
      face=mat("#f8ad71",.3,.89);
      forma(cubo,rocha,base,0,.78,0,1.15,1.3,.74);
      forma(cubo,ferro,base,0,1.46,.034,.91,.66,.76);
      forma(joia,face,base,0,.83,.422,.192,.28,.123);
      for(const d of [-1,1]){
        forma(cone,prata,base,.40*d,1.83,.13,.147,.46,.151).rotation.z=d*-.29;
        forma(cubo,face,base,.202*d,1.46,.426,.18,.096,.033);
        forma(cubo,rocha,base,.33*d,.17,0,.37,.36,.62);
        const braco=new T.Group();base.add(braco);braco.position.set(d*.72,1.06,0);
        forma(esfera,rocha,braco,0,.015,0,.285,.25,.26);
        forma(cubo,rocha,braco,0,-.338,.043,.36,.55,.37);
        forma(cubo,quina,braco,0,-.637,.09,.43,.279,.42);
        p.push(braco);
      }
    }
    const item={tipo:m.tipo,base,partes:p,face};monstros.set(m.id,item);return item;
  }

  function premio(c:Coleta){
    const base=new T.Group();conteudo.add(base);
    if(c.tipo==="chave"){
      forma(anel,ouro,base,0,.11,0,.142,.142,.086);
      forma(cubo,ouro,base,0,-.075,0,.073,.25,.07);
      forma(cubo,ouro,base,.07,-.165,0,.16,.065,.07);
    }else if(c.tipo==="moeda"){
      forma(cilindro,ouro,base,0,0,0,.135,.064,.135).rotation.x=Math.PI/2;
      forma(joia,olho,base,0,0,.043,.058,.077,.02);
    }else if(c.tipo==="vidaMax"||c.tipo==="coracao"){
      const rubi=mat(c.tipo==="vidaMax"?"#fb90d3":"#fb6478",.17,.35);
      for(const x of [-.071,.071])forma(esfera,rubi,base,x,.055,0,.103,.103,.08);
      forma(joia,rubi,base,0,-.045,0,.156,.143,.084);
    }else{
      forma(joia,mat(c.tipo==="dano"?"#fbbb77":"#73efbc",.24,.5),base,0,0,0,.128,.198,.133);
      forma(anel,prata,base,0,-.04,0,.154,.154,.28).rotation.x=Math.PI/2;
    }
    const item={tipo:c.tipo,base};itens.set(c.id,item);return item;
  }
  aplicarNivel(qualidade.nivel);
  return {
    redimensionar(w:number,h:number){
      wCss=w;hCss=h;tela.style.width=w+"px";tela.style.height=h+"px";if(!nord.contextoPerdido()){nord.ajustar(w,h);posRender.redimensionar(w,h);}
    },
    zerar,
    desenhar(e:EstadoMasmorra,antes:Ponto[],alfa:number,dt:number,tempo:number,sx:number,sy:number,fim:boolean,vencedor:number|null){
      if(nord.contextoPerdido()){tela.style.display="none";return false;}
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      if(nord.ajustar(wCss,hCss,dt*1000))posRender.redimensionar(wCss,hCss);
      const s=e.salas[e.atual];
      if(!s)return false;
      const chave=e.semente+"/"+e.atual;
      if(chaveSala!==chave){montarSala(e);chaveSala=chave;}
      const d=Math.min(.06,Math.max(0,dt));
      // Tremor visual compartilhado com o HUD, sem modificar posições da simulação.
      if(sx!==deslocX||sy!==deslocY){
        camera.left=-(SW+2)/2-sx;camera.right=(SW+2)/2-sx;
        camera.top=(SH+2)/2+sy;camera.bottom=-(SH+2)/2+sy;
        camera.updateProjectionMatrix();deslocX=sx;deslocY=sy;
      }
      fogo.forEach((f,i)=>{
        const a=tempo*11+i*2.3,pulso=pulsoTochaDungeon(tempo,i);
        f.halo.opacity=.83*pulso;f.luz.intensity=(qualidade.nivel==="baixa"?2.4:4.6)*pulso;
        f.externa.scale.y=.40+.10*Math.sin(a);
        f.externa.rotation.y=tempo*2.5+i;f.externa.rotation.z=Math.sin(a*.81)*.23;
        f.nucleo.position.y=f.y-.06+.047*Math.sin(a+.5);
      });
      portas.forEach(({sinal,grade,chefe})=>{
        const chaveAusente=chefe&&!e.temChave,tranca=chaveAusente||e.inimigos.length>0;
        grade.visible=tranca;sinal.material=chaveAusente?ouro:tranca?fechado:livre;
      });
      const altos=espinhosAltos(e);
      armadilhas.forEach(a=>{a.position.y=T.MathUtils.damp(a.position.y,altos?.013:-.31,22,d);});
      if(bau&&s.bau){
        bau.tampa.rotation.x=T.MathUtils.damp(bau.tampa.rotation.x,s.bau.aberto?-1.05:0,12,d);
        bau.selo.visible=!s.bau.aberto;
      }
      herois.forEach((a,i)=>{
        const j=e.jogadores[i];
        a.base.visible=!!j;
        if(!j)return;
        const p=antes[j.id]??j;
        const x=T.MathUtils.lerp(p.x,j.x,alfa), y=T.MathUtils.lerp(p.y,j.y,alfa);
        a.base.position.set(x,0,Z(y));
        const move=Math.abs(j.x-p.x)+Math.abs(j.y-p.y)>.001;
        const vez=Math.atan2(j.olhar.x,j.olhar.y);
        a.giro+=Math.atan2(Math.sin(vez-a.giro),Math.cos(vez-a.giro))*(1-Math.exp(-d*24));
        a.corpo.rotation.y=a.giro;
        a.corpo.visible=!j.fantasma&&(e.passo>=j.invulAte||Math.floor(e.passo/4)%2===0);
        a.fantasma.visible=j.fantasma;
        a.fantasma.position.y=Math.sin(tempo*3.3+i)*.11;
        a.fantasma.rotation.y=a.giro;
        a.marca.scale.set(j.fantasma?.29:.368,.315,.48);
        const esquiva=e.passo<j.esquivaAte&&!j.fantasma, corre=move&&!fim;
        const vitoria=fim&&(e.venceram||vencedor===j.id);
        a.marcha=T.MathUtils.damp(a.marcha,corre?1:0,16,d);
        a.ciclo=(a.ciclo+d*(esquiva?21:12)*a.marcha)%(2*Math.PI);
        const balanco=Math.sin(a.ciclo)*a.marcha;
        const golpe=j.ataque>11?T.MathUtils.clamp((20-j.ataque)/9,0,1):0;
        a.torso.position.y=Math.abs(balanco)*.058+(vitoria?Math.abs(Math.sin(tempo*8))*.19:0);
        a.torso.rotation.x=esquiva?.48:.045*a.marcha;
        a.torso.rotation.y=j.ataque>11?-.58+golpe*1.3:0;
        a.capa.rotation.x=.24+Math.abs(balanco)*.20+(esquiva?.47:0);
        a.face.rotation.z=.025*balanco;
        a.membros.forEach((b,k)=>{
          const vel=k?balanco:-balanco;
          b.quadril.rotation.x=vel*.72;b.joelho.rotation.x=Math.max(0,-vel)*.85;
          b.ombro.rotation.x=vitoria?-2.29:k&&j.ataque>11?-1.39+golpe*.55:-vel*.61;
          b.cotovelo.rotation.x=k?-.57:-.25-Math.max(0,vel)*.45;
        });
        a.espada.rotation.z=j.ataque>11?-1.12+golpe*2.03:.13;
      });
      const inscritos=new Set<number>();
      for(const m of e.inimigos){
        inscritos.add(m.id);
        let b=monstros.get(m.id);if(b&&b.tipo!==m.tipo){b.base.removeFromParent();b=undefined;}
        b??=inimigo(m);
        b.base.position.set(m.x,0,Z(m.y));
        if(Math.hypot(m.vx,m.vy)>.003)b.base.rotation.y=Math.atan2(m.vx,m.vy);
        if(m.tipo==="slime"){
          const pulso=Math.sin(tempo*7+m.id);
          b.partes[0].scale.set(.48+pulso*.042,.34-pulso*.058,.37+pulso*.028);
        }else if(m.tipo==="morcego"){
          b.base.position.y=.11*Math.sin(tempo*9+m.id);
          b.partes.forEach((p,k)=>{p.rotation.z=(k?1:-1)*Math.sin(tempo*16+m.id)*.62;});
        }else if(m.tipo==="esqueleto"){
          b.partes.forEach((p,k)=>{p.rotation.x=(k%2?1:-1)*Math.sin(tempo*9+m.id+k*Math.PI/2)*.46;});
        }else{
          b.base.rotation.y=Math.sin(tempo*1.3)*.35;
          b.partes.forEach((p,k)=>{p.rotation.x=Math.sin(tempo*(m.fase?5:2.4)+k)*.34;});
          if(b.face instanceof T.MeshStandardMaterial)b.face.emissiveIntensity=m.fase?1.25+.25*Math.sin(tempo*9):.8;
        }
      }
      for(const [id,m] of monstros)if(!inscritos.has(id)){m.base.removeFromParent();monstros.delete(id);}
      const moedas=new Set<number>();
      for(const c of e.coletas){
        moedas.add(c.id);
        let b=itens.get(c.id);if(b&&b.tipo!==c.tipo){b.base.removeFromParent();b=undefined;}
        b??=premio(c);
        b.base.position.set(c.x,.42+.105*Math.sin(tempo*4+c.id),Z(c.y));b.base.rotation.y=tempo*2.2+c.id;
      }
      for(const [id,b] of itens)if(!moedas.has(id)){b.base.removeFromParent();itens.delete(id);}
      e.projeteis.forEach((p,i)=>{
        balas[i]??=forma(esfera,emissivo,conteudo,0,0,0,.115,.115,.115);
        balas[i].position.set(p.x,.31,Z(p.y));balas[i].visible=true;
      });
      balas.slice(e.projeteis.length).forEach(b=>{b.visible=false;});
      const ok=posRender.desenhar();tela.style.display=ok?"":"none";return ok;
    },
    destruir(){
      zerar();fixos.forEach(l=>l.dispose());geo.forEach(g=>g.dispose());materiais.forEach(m=>m.dispose());placaTextura.dispose();sombra.dispose();texTocha.dispose();texSombra.dispose();texNevoa.dispose();nevoaMat.dispose();posRender.destruir();
      braseiros.children.forEach(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshBasicMaterial)o.material.dispose();});
      nord.destruir();
    },
  };
}

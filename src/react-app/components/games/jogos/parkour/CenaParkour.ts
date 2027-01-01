import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { CLIMA_PARKOUR, pixelsCeuParkour, pixelsSombraParkour, TAM_CEU_PARKOUR, TAM_SOMBRA_PARKOUR, sombraParkour } from "./luzParkour";
import { CORES_CABELO, PELES } from "@/react-app/utils/avatar";
import type { CursoParkour, EstadoParkour } from "@/react-app/utils/games/parkour";
import { CORES_JOGADORES } from "../../central/sprites";
import type { VagaJogo } from "../../comum/MolduraPartida";

export const MARCAS_PARKOUR = [.3, .62, .88] as const;
export const CORES_CURSO = {
  templo: { titulo: "TEMPLO DAS LANTERNAS", ceu: "#203338", profundo: "#102029", fundo: "#455556", face: "#566f65", borda: "#85c7aa", luz: "#f8d282", pedra: "#455d50" },
  canyon: { titulo: "CÂNION DO COBRE", ceu: "#392435", profundo: "#1c182a", fundo: "#75434d", face: "#965543", borda: "#edac66", luz: "#ffdb96", pedra: "#713f39" },
  fabrica: { titulo: "FÁBRICA DA MADRUGADA", ceu: "#1d3046", profundo: "#101725", fundo: "#3b5571", face: "#344e66", borda: "#6ce3e8", luz: "#faac64", pedra: "#3c576f" },
} as const;

export function molduraParkour(w: number, h: number, n: number) {
  const faixa = h / Math.max(1, n);
  return { faixa, esq: w * .067, percurso: w * .872, piso: faixa * .76 };
}

/** A altura desenhada usa a mesma escala no avatar e nos limiares dos obstáculos. */
export function interpolarParkour(p: {x: number; altura: number; penalidade: number}, a: typeof p | undefined, alfa: number) {
  if (!a || p.penalidade > a.penalidade || Math.abs(p.x - a.x) > .03) return p;
  return { x: T.MathUtils.lerp(a.x,p.x,alfa), altura: T.MathUtils.lerp(a.altura,p.altura,alfa) };
}

export function criarCenaParkour(caixa: HTMLElement, canvas: HTMLCanvasElement, vagas: VagaJogo[], curso: CursoParkour) {
  const clima=CLIMA_PARKOUR[curso];
  const renderer=criarNordRender({antialias:true,powerPreference:"low-power",sombras:false,exposicao:clima.exposicao,orcamentoPixels:1_130_000,escalaMaxima:1.6});
  if(!renderer)return null;
  const nord=renderer,render=nord.renderer,tela=nord.tela;
  tela.style.cssText = canvas.style.cssText;
  tela.setAttribute("aria-hidden","true");
  caixa.insertBefore(tela, canvas);
  const cena = new T.Scene(), c = CORES_CURSO[curso];
  cena.background = new T.Color(c.profundo);
  // A projeção permanece frontal: donos de vagas veem exatamente o mesmo X e a mesma altura em 2D e 3D.
  const camera = new T.OrthographicCamera(0,1,0,-1,.1,4000);
  camera.position.z = 2000;
  const sol = new T.DirectionalLight(clima.chave, clima.intensidade);
  sol.position.set(-2,4,7);
  const fill = new T.DirectionalLight(clima.recorte, clima.preenchimento);
  fill.position.set(2,1,-4);
  cena.add(sol,fill,new T.HemisphereLight(clima.ambiente,clima.sombra,1.55));

  const posRender=criarPosNordRender(nord,cena,camera,"media",{cor:clima.cor,vinheta:{forca:.08,suavidade:.55},bloom:{forca:.14,raio:.20,limiar:1.1}});
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  let nivel:NivelQualidade="media";
  const aplicarNivel=(n:NivelQualidade)=>{nivel=n;const p=PERFIS[n];nord.definirPerfil({...p,sombras:false,orcamentoPixels:Math.min(1_130_000,p.orcamentoPixels)},cena);posRender.definirNivel(n);tela.dataset.qualidade=n;};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  const textura=(dados:Uint8Array,tam:readonly [number,number],cor:boolean)=>{
    const t=new T.DataTexture(dados,tam[0],tam[1]);if(cor)t.colorSpace=T.SRGBColorSpace;
    t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;return t;
  };
  const ceu=textura(pixelsCeuParkour(curso),TAM_CEU_PARKOUR,true),sombra=textura(pixelsSombraParkour(),TAM_SOMBRA_PARKOUR,false);
  const matCeu=new T.MeshBasicMaterial({map:ceu,toneMapped:false});
  const sombras:T.MeshBasicMaterial[]=[];
  const caixaGeo = new T.BoxGeometry(1,1,1);
  // Cisalhamento somente no volume: a aresta frontal coincide com o ponto de contato.
  const lajeGeo = new T.BoxGeometry(1,1,1);
  const pts = lajeGeo.attributes.position;
  for (let i=0; i<pts.count; i++) {
    const f = .5 - pts.getZ(i);
    pts.setXYZ(i,pts.getX(i)+f*.06,pts.getY(i)+f*.35,pts.getZ(i));
  }
  lajeGeo.computeVertexNormals();
  const esferaGeo = new T.SphereGeometry(1,14,9);
  const coneGeo = new T.ConeGeometry(1,1,5);
  const pernaGeo = new T.CapsuleGeometry(.5,.56,3,9);
  const rodaGeo = new T.CylinderGeometry(1,1,1,24);
  const placaGeo = new T.PlaneGeometry(1,1);
  const geometrias = [caixaGeo,lajeGeo,esferaGeo,coneGeo,pernaGeo,rodaGeo,placaGeo];
  const mats = new Map<string,T.Material>();
  const material = (cor: string, metal = 0, brilho = 0, flat = false) => {
    const k = [cor,metal,brilho,flat].join("/");
    let m = mats.get(k);
    if (!m) {
      m = flat ? new T.MeshBasicMaterial({color:cor, toneMapped:false}) : new T.MeshStandardMaterial({color:cor,metalness:metal,roughness:.71,emissive:cor,emissiveIntensity:brilho});
      mats.set(k,m);
    }
    return m;
  };
  function item(geo:T.BufferGeometry, m:T.Material, g:T.Object3D, x:number,y:number,z:number, a:number,b:number,d:number) {
    const mesh = new T.Mesh(geo,m); mesh.position.set(x,y,z); mesh.scale.set(a,b,d); g.add(mesh); return mesh;
  }
  const madeira = material(c.face,.18), interior = material(c.pedra,.22), linha = material(c.borda,.16,.23);
  const brilho = material(c.luz,.15,.47), noite = material("#12212e",.15), branco = material("#edf3eb",.12);
  const laranja = material("#f38f3f",.2,.25), serrado = material("#91a8b6",.6);
  const pousado = material("#60e8ac",.16,.46);
  const grupos = vagas.map(({avatar}, i) => {
    const raiz = new T.Group(), pista = new T.Group(), efeitos = new T.Group(), ator = new T.Group(), rot = new T.Group();
    raiz.add(pista,efeitos,ator); ator.add(rot); cena.add(raiz);
    const tom = material(CORES_JOGADORES[i%8],.12);
    const pele = material(PELES[avatar.pele] ?? PELES.p3);
    const cabelo = material(CORES_CABELO[avatar.corCabelo] ?? CORES_CABELO.preto);
    item(esferaGeo,noite,rot,0,.65,0,.26,.24,.19);
    item(esferaGeo,tom,rot,0,.97,0,.35,.33,.22);
    item(caixaGeo,branco,rot,0,.99,.21,.23,.105,.055);
    item(esferaGeo,pele,rot,0,1.46,.024,.25,.285,.23);
    item(esferaGeo,pele,rot,0,1.44,.231,.046,.041,.039);
    for (const d of [-1,1]) {
      item(esferaGeo,noite,rot,d*.09,1.51,.229,.034,.033,.019);
      item(esferaGeo,pele,rot,d*.236,1.46,.018,.039,.06,.047);
    }
    if (avatar.capacete || avatar.cabelo !== "careca") {
      item(esferaGeo,avatar.capacete?tom:cabelo,rot,0,1.64,-.03,.27,avatar.capacete?.15:.12,.246);
      if (avatar.capacete) item(esferaGeo,noite,rot,0,1.617,.159,.262,.032,.135);
      else if (/longo|cachos|rabo|trancas|dreads/i.test(avatar.cabelo)) item(esferaGeo,cabelo,rot,0,1.43,-.146,.22,.3,.13);
    }
    const juntas = [-1,1].map(s => {
      const braco = new T.Group(), cot = new T.Group(), perna = new T.Group(), joelho = new T.Group();
      braco.position.set(s*.32,1.12,0); braco.rotation.z = s*.17; cot.position.y = -.217; braco.add(cot);
      item(pernaGeo,tom,braco,0,-.105,0,.185,.187,.177);
      item(pernaGeo,pele,cot,0,-.075,0,.145,.126,.135);
      item(esferaGeo,pele,cot,0,-.184,.023,.076,.084,.077);
      perna.position.set(s*.151,.63,0); joelho.position.y = -.279; perna.add(joelho);
      item(pernaGeo,noite,perna,0,-.12,0,.20,.193,.18);
      item(pernaGeo,tom,joelho,0,-.112,0,.165,.17,.162);
      item(esferaGeo,branco,joelho,0,-.28,.067,.102,.076,.168);
      rot.add(braco,perna);
      return { braco,cot,perna,joelho };
    });
    const sombraMat=new T.MeshBasicMaterial({map:sombra,transparent:true,opacity:.68,depthWrite:false,toneMapped:false});sombras.push(sombraMat);
    const contato=item(placaGeo,sombraMat,efeitos,0,0,20,1,1,1);
    const rastros = Array.from({length: 3}, () => item(caixaGeo,tom,efeitos,0,0,4,1,1,1));
    const aterrissagem = Array.from({length: 4}, () => item(esferaGeo,branco,efeitos,0,0,5,1,1,1));
    return { raiz,pista,ator,rot,juntas,rastros,aterrissagem,contato,sombraMat, serra: [] as T.Mesh[], checks: [] as T.Mesh[],
      anterior: 0, toque: 0, ciclo: i*.65, giro: Math.PI*.41 };
  });
  const lotes: T.InstancedMesh[] = [];
  let w=1,h=1, fase=0, pistaRef="";
  function descartarPistas() {
    for (const lote of lotes.splice(0)) {
      lote.removeFromParent(); lote.dispose();
    }
    grupos.forEach(g=>g.pista.clear());
  }
  function encaixar(estado:EstadoParkour) {
    descartarPistas();
    const {faixa,esq,percurso,piso}=molduraParkour(w,h,estado.jogadores.length);
    grupos.forEach((g,i)=>{
      g.raiz.position.y=-(i*faixa+piso);
      const p=g.pista;
      const bg1 = matCeu, bg2=material(c.fundo,.1), bg3=material(c.profundo,0,0,true);
      item(placaGeo,bg1,p,w*.5,piso-faixa/2,-120,w,faixa,1);
      item(placaGeo,bg3,p,w*.5,-faixa*.18,-118,w,faixa*.12,1);
      item(esferaGeo,brilho,p,w*(curso==="templo"?.76:.83),faixa*.52,-84,faixa*.085,faixa*.085,1);
      const horizonte=material(c.fundo,0,0,true);
      for(let k=0;k<7;k++){
        const x=w*((k+.26)/6.7), alt=faixa*(.07+((k*17+4)%11)*.005);
        item(coneGeo,horizonte,p,x,faixa*.34,-98,w*.095,alt+faixa*.23,9).rotation.z=(k%2?-.18:.14);
      }
      const estrela=material(c.borda,0,0,true);
      for(let k=0;k<14;k++){
        const x=w*(.02+((k*41+13)%97)/101);
        const y=faixa*(.415+((k*23+5)%21)*.011);
        item(placaGeo,estrela,p,x,y,-91,Math.max(1,faixa*.0047),Math.max(1,faixa*.0047),1);
      }
      for(let k=0;k<12;k++){
        const x=w*((k+.1)/11.1), a=(k*3.7)%4;
        if(curso==="canyon") {
          item(coneGeo,bg2,p,x,faixa*.132,-78,w*.09,faixa*(.29+.086*a),10).rotation.z=(k%3-1)*.31;
          item(coneGeo,interior,p,x+w*.037,faixa*.09,-69,w*.064,faixa*(.13+.056*a),8);
        } else if(curso==="fabrica") {
          const altura=faixa*(.15+.073*a);
          item(caixaGeo,bg2,p,x,altura*.48,-78,w*.048,altura,12);
          item(caixaGeo,brilho,p,x,altura,-72,w*.035,Math.max(1,faixa*.012),2);
          item(caixaGeo,interior,p,x+w*.027,faixa*.12,-76,w*.014,faixa*.24,12);
        } else {
          const altura=faixa*(.16+.05*a);
          if(k%3===1){
            item(coneGeo,bg2,p,x,altura*.9,-76,w*.052,altura*.5,10);
            item(coneGeo,bg2,p,x,altura*1.19,-76,w*.046,altura*.34,10);
            item(caixaGeo,interior,p,x,altura*.4,-77,w*.049,altura*.78,14);
            for(const d of [-1,1]) item(caixaGeo,brilho,p,x+d*w*.013,altura*.57,-68,w*.008,faixa*.046,1);
          }else if(k%3===0){
            item(coneGeo,bg2,p,x,altura*.8,-75,w*.069,altura*.38,10);
            item(caixaGeo,interior,p,x,altura*.35,-77,w*.059,altura*.67,14);
            item(caixaGeo,brilho,p,x,altura*.56,-68,w*.009,faixa*.033,1);
          }else{
            item(coneGeo,interior,p,x,altura*.61,-76,w*.041,altura*.92,10);
          }
        }
      }

      const gaps=estado.obstaculos.filter(o=>o.tipo==="fosso").map(o=>o.x);
      const solidos = [0,...gaps.flatMap(x=>[x-.014,x+.014]),1];
      for(let k=0;k+1<solidos.length;k+=2){
        const [a,b]=[solidos[k],solidos[k+1]], largura=b-a;
        const centro=esq+percurso*(a+b)/2;
        item(lajeGeo,madeira,p,centro,-faixa*.047,0,percurso*largura,faixa*.094,18);
        item(caixaGeo,linha,p,centro,-faixa*.015,9,percurso*largura,Math.max(2,faixa*.014),2.2);
        item(caixaGeo,interior,p,centro,-faixa*.074,10,percurso*largura,faixa*.015,2);
        for(let x=a+.016; x<b-.012; x+=.037) {
          item(caixaGeo,brilho,p,esq+percurso*x,-faixa*.068,12,percurso*.007,Math.max(1,faixa*.025),1);
        }
      }
      g.serra=[]; g.checks=[];
      for(const o of estado.obstaculos){
        const x=esq+o.x*percurso;
        if(o.tipo==="muro"){
          const a=faixa*.15;
          item(lajeGeo,interior,p,x,a/2,4,percurso*.025,a,19);
          item(caixaGeo,linha,p,x,a*.94,15,percurso*.025,Math.max(2,a*.12),2);
          for(let d=-1;d<=1;d++) item(caixaGeo,brilho,p,x+d*percurso*.007,a*.44,15,percurso*.003,a*.54,1).rotation.z=-.35;
        }else if(o.tipo==="serra"){
          const rz=faixa*.05, rx=Math.min(rz,percurso*.019);
          const roda=new T.Group(); roda.position.set(x,faixa*.035,14); p.add(roda);
          const disco=item(rodaGeo,serrado,roda,0,0,0,rx,4,rz); disco.rotation.x=Math.PI/2;
          item(esferaGeo,laranja,roda,0,0,3,rx*.31,rz*.27,3);
          for(let k=0;k<10;k++){
            const t=k*Math.PI/5;
            const dente=item(coneGeo,serrado,roda,Math.sin(t)*rx,Math.cos(t)*rz,0,rx*.33,rz*.27,3);
            dente.rotation.z=-t;
          }
          // Anima o conjunto sem alterar a fase ou a posição da colisão.
          g.serra.push(disco);
        }else{
          for(const s of [-1,1]) item(caixaGeo,laranja,p,x+s*percurso*.015,-faixa*.016,14,percurso*.005,faixa*.025,1);
        }
      }
      for(const marca of MARCAS_PARKOUR){
        const x=esq+marca*percurso;
        item(caixaGeo,interior,p,x,faixa*.145,-8,Math.max(2,percurso*.004),faixa*.29,6);
        const lanterna=item(esferaGeo,brilho,p,x,faixa*.299,-6,Math.max(3,percurso*.006),faixa*.026,5);
        g.checks.push(lanterna);
      }
      for(const x of [esq,esq+percurso]){
        item(caixaGeo,branco,p,x,faixa*.106,4,percurso*.006,faixa*.212,9);
        item(caixaGeo,brilho,p,x,faixa*.218,4,percurso*.019,faixa*.026,10);
      }
      // Agrupa a arquitetura imóvel; checkpoints e serras ficam com a animação própria.
      const buckets=new Map<string,T.Mesh<T.BufferGeometry,T.Material>[]>();
      for(const o of [...p.children]) if(o instanceof T.Mesh && !g.checks.includes(o)){
        const k=o.geometry.uuid+"/"+o.material.uuid, b=buckets.get(k)??[];
        b.push(o);buckets.set(k,b);
      }
      for(const b of buckets.values()) if(b.length>1){
        const im=new T.InstancedMesh(b[0].geometry,b[0].material,b.length);
        b.forEach((o,j)=>{o.updateMatrix();im.setMatrixAt(j,o.matrix);p.remove(o);});
        im.instanceMatrix.needsUpdate=true;p.add(im);lotes.push(im);
      }
    });
  }
  aplicarNivel(qualidade.nivel);
  return {
    redimensionar(largura:number,altura:number){
      w=largura;h=altura;pistaRef="";
      camera.right=w;camera.bottom=-h;camera.updateProjectionMatrix();
      tela.style.width=w+"px";tela.style.height=h+"px";
      if(!nord.contextoPerdido()){nord.ajustar(w,h);posRender.redimensionar(w,h);}
    },
    zerar(e:EstadoParkour|null){
      fase=0;
      grupos.forEach((g,i)=>{g.anterior=e?.jogadores[i]?.altura??0;g.toque=0;g.ciclo=i*.65;g.giro=Math.PI*.41;});
    },
    desenhar(e:EstadoParkour,antes:EstadoParkour|null,alfa:number,dt:number){
      if(nord.contextoPerdido()){tela.style.display="none";return false;}
      qualidade.registrar(dt*1000,document.visibilityState==="visible");
      if(nord.ajustar(w,h,dt*1000))posRender.redimensionar(w,h);
      const ref=e.obstaculos.map(o=>o.x+o.tipo).join("/");
      if(pistaRef!==ref){encaixar(e);pistaRef=ref;}
      const delta=Math.max(0,Math.min(.05,dt));fase+=delta;
      const {faixa,esq,percurso}=molduraParkour(w,h,e.jogadores.length);
      e.jogadores.forEach((p,i)=>{
        const g=grupos[i], pos=interpolarParkour(p,antes?.jogadores[i],alfa);
        const escal=Math.min(faixa*.168,w*.065,54), ar=pos.altura>.004;
        const dash=p.dashAte>e.passo && !p.penalidade && !p.terminou;
        const movendo=Math.abs(p.velocidade)>.0002 && !p.penalidade && !p.terminou;
        const x=esq+pos.x*percurso, y=pos.altura*faixa*1.25;
        const s=sombraParkour(pos.altura);
        g.contato.visible=!e.obstaculos.some(o=>o.tipo==="fosso"&&Math.abs(o.x-pos.x)<.014);
        g.contato.position.set(x,-Math.max(1,faixa*.014),22);
        g.contato.scale.set(escal*s.largura*1.08,Math.max(2,escal*.24),1);
        g.sombraMat.opacity=s.opacidade*(nivel==="baixa"?.78:1);
        g.ator.position.set(x,y,24);g.ator.scale.setScalar(escal);
        g.ator.visible=!p.penalidade||p.penalidade%10<7;
        const ang=p.velocidade<0?-Math.PI*.41:Math.PI*.41;
        g.giro+=Math.atan2(Math.sin(ang-g.giro),Math.cos(ang-g.giro))*(1-Math.exp(-18*delta));
        g.rot.rotation.y=g.giro;
        g.rot.rotation.x=dash?.27:ar?(p.vy<0?-.13:.12):movendo?.1:0;
        g.ciclo=(g.ciclo+delta*(dash?18:12)*(movendo?1:0))%(2*Math.PI);
        g.rot.position.y=!ar&&movendo?.054*Math.abs(Math.sin(g.ciclo)):0;
        g.juntas.forEach((j,k)=>{
          const s=(k?1:-1)*Math.sin(g.ciclo), carga=p.penalidade>0;
          j.perna.rotation.x=ar?k?.42:-.85:movendo?s*.70:0;
          j.joelho.rotation.x=ar?k?.62:.3:Math.max(0,-s)*(movendo?.94:0);
          j.braco.rotation.x=p.terminou?-2.43:carga?-.72:ar?-.8+s*.17:movendo?-s*.57:0;
          j.cot.rotation.x=ar||movendo?-.53:-.12;
        });
        if(g.anterior>.015 && p.altura===0 && !p.penalidade)g.toque=.24;
        g.anterior=p.altura;g.toque=Math.max(0,g.toque-delta);
        g.rastros.forEach((r,k)=>{
          r.visible=dash;
          r.position.set(x-(p.velocidade<0?-1:1)*escal*(k*.42+.52),y+escal*(.55+k*.17),18);
          r.scale.set(escal*(.44+k*.10),Math.max(1,escal*.04),2);
        });
        g.aterrissagem.forEach((o,k)=>{
          o.visible=g.toque>0;
          const l=1-g.toque/.24;
          const raio=escal*(.14+l*.56);
          o.position.set(x+(k-1.5)*raio,escal*l*.17,26);
          o.scale.setScalar(Math.max(.5,escal*.091*(1-l)));
        });
        for(const roda of g.serra) if(roda.parent)roda.parent.rotation.z=-fase*4.8;
        g.checks.forEach((o,k)=>{o.material=p.checkpoint>=MARCAS_PARKOUR[k]?pousado:brilho;});
      });
      const ok=posRender.desenhar();tela.style.display=ok?"block":"none";return ok;
    },
    destruir(){
      descartarPistas();geometrias.forEach(o=>o.dispose());mats.forEach(m=>m.dispose());
      sombras.forEach(o=>o.dispose());matCeu.dispose();ceu.dispose();sombra.dispose();posRender.destruir();
      nord.destruir();render.forceContextLoss();
    },
  };
}

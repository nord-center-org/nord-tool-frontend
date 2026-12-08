import * as T from "three";
import type { PoseNpc, SlugNpc } from "@/react-app/utils/centralEquipe/rotinaNpc";
import { passo3d, piso3d } from "@/react-app/utils/centralEquipe/passoEscritorio3d";
import { ANGULO_CADEIRA, caixa, estender, esfera, POSTOS_3D, tubo } from "./escritorioModelo3d";

type Estilo = {
  pele: number; cabelo: number; manga: number; jeans: number; penteado: "preso" | "curto" | "longo" | "chanel" | "topete";
  oculos?: boolean; fones?: boolean; barba?: boolean;
};

const fisionomia: Record<SlugNpc, Estilo> = {
  rodolfo: { pele:0xc88963,cabelo:0x462b21,manga:0xe8e3d6,jeans:0x2f5074,penteado:"curto" },
  "livia-guedes": { pele:0xbb805c,cabelo:0x22232e,manga:0x46688b,jeans:0x314b6a,penteado:"preso" },
  "helena-cifra": { pele:0xd4a17d,cabelo:0xa8784f,manga:0x486782,jeans:0x95785e,penteado:"longo",oculos:true },
  "bento-vilar": { pele:0xc99571,cabelo:0x202931,manga:0x29333c,jeans:0x294760,penteado:"topete",fones:true },
  "tomas-nogueira": { pele:0xbf875f,cabelo:0x663828,manga:0x566555,jeans:0x4b5052,penteado:"topete",barba:true },
  "clara-sampaio": { pele:0xddab87,cabelo:0xa44f2d,manga:0xf2e8da,jeans:0x3b6283,penteado:"chanel",oculos:true },
};

const uniforme = 0xe87d28, reflexo = 0xffd95f;
const v = (x: number, y: number, z: number) => new T.Vector3(x,y,z);
const suavizar=(x:number)=> x*x*(3-2*x);
const giro=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const limitar=(x:number,max:number)=>Math.max(-max,Math.min(max,x));

export function criarPersonagem3d(cena:T.Object3D,slug:SlugNpc) {
  const estilo = fisionomia[slug];
  const grupo = new T.Group();
  const tronco = new T.Group();
  const cabeca = new T.Group();
  const posto=POSTOS_3D[slug];
  const repouso=posto.frente+ANGULO_CADEIRA[slug];
  cena.add(grupo); grupo.add(tronco); tronco.add(cabeca);
  grupo.position.set(posto.x,0,posto.z);
  grupo.rotation.y=repouso;
  esfera(tronco,estilo.jeans,0,.033,0,.161,.119,.115);
  esfera(tronco,estilo.manga,0,.232,0,.218,.242,.129);
  esfera(tronco,uniforme,0,.203,0,.205,.216,.143);
  esfera(tronco,estilo.manga,0,.248,.108,.065,.19,.061);
  for(const lado of [-1,1]) {
    caixa(tronco,reflexo,lado*.105,.235,.124,.045,.301,.036).rotation.z=lado*.06;
    caixa(tronco,0xf8eda3,lado*.110,.13,.140,.151,.037,.026);
    caixa(tronco,reflexo,lado*.104,.237,-.130,.045,.310,.031);
    caixa(tronco,0xf5ebca,lado*.106,.132,.154,.142,.011,.012);
    caixa(tronco,0x3a3940,lado*.168,.199,.113,.042,.035,.021).rotation.z=lado*.09;
  }
  caixa(tronco,0x343744,0,.240,.153,.012,.27,.010);
  caixa(tronco,0xe8e5dc,.130,.314,.148,.057,.071,.013).rotation.z=-.10;
  caixa(tronco,0x527291,.130,.328,.156,.045,.020,.010).rotation.z=-.10;
  esfera(tronco,estilo.pele,0,.449,0,.067,.083,.069);
  cabeca.position.set(0,.64,.004);
  esfera(cabeca,estilo.pele,0,-.006,.008,.196,.223,.172);
  esfera(cabeca,estilo.pele,0,-.037,.168,.039,.029,.040);
  const olhos: { peca:T.Group; pupila:T.Mesh; brilho:T.Mesh; sobrancelha:T.Mesh; lado:number }[]=[];
  for(const lado of [-1,1]) {
    esfera(cabeca,estilo.pele,lado*.19,-.030,.002,.038,.055,.033);
    esfera(cabeca,new T.Color(estilo.pele).lerp(new T.Color(0xd27d65),.45).getHex(),lado*.139,-.052,.131,.046,.027,.017).rotation.y=lado*.42;
    const peca=new T.Group(); peca.position.set(lado*.078,.020,.153); cabeca.add(peca);
    esfera(peca,0xffefdd,0,0,0,.051,.035,.039);
    esfera(peca,0x835a43,0,-.001,.031,.026,.026,.015);
    const pupila=esfera(peca,0x211e28,0,-.002,.043,.016,.019,.006);
    const brilho=esfera(peca,0xfff8ef,.008,.009,.048,.007,.007,.004);
    const sobrancelha=esfera(cabeca,estilo.cabelo,lado*.078,.073,.155,.045,.011,.035);
    sobrancelha.rotation.z=lado*.10;
    olhos.push({ peca,pupila,brilho,sobrancelha,lado });
  }
  const boca=esfera(cabeca,0x773e2f,0,-.093,.153,.043,.011,.021);
  esfera(cabeca,estilo.cabelo,0,.112,-.049,.208,.152,.162);
  esfera(cabeca,estilo.cabelo,-.076,.155,.062,.139,.097,.124).rotation.z=.18;
  esfera(cabeca,estilo.cabelo,.092,.130,.036,.123,.095,.135).rotation.z=-.29;
  const franja=esfera(cabeca,estilo.cabelo,-.055,.124,.135,.161,.053,.068);
  franja.rotation.z=estilo.penteado==="chanel" ? .42 : -.24;
  const brilhoCabelo=new T.Color(estilo.cabelo).lerp(new T.Color(0xb4a08e),.21).getHex();
  esfera(cabeca,brilhoCabelo,-.070,.179,.105,.124,.025,.040).rotation.z=franja.rotation.z;
  esfera(cabeca,brilhoCabelo,.097,.160,.107,.070,.018,.023).rotation.z=-.33;
  if(estilo.penteado==="preso") esfera(cabeca,estilo.cabelo,-.078,.247,-.105,.111,.093,.091);
  if(estilo.penteado==="chanel"||estilo.penteado==="longo") {
    for(const lado of [-1,1]) {
      const comprido=estilo.penteado==="longo";
      esfera(cabeca,estilo.cabelo,lado*.159,comprido?-.060:-.007,-.032,.072,comprido?.218:.170,.131).rotation.z=lado*.18;
    }
  }
  if(estilo.penteado==="topete") esfera(cabeca,estilo.cabelo,-.066,.186,.097,.147,.055,.124).rotation.z=-.25;
  if(estilo.barba) esfera(cabeca,estilo.cabelo,0,-.134,.102,.106,.050,.069);
  if(estilo.oculos) {
    const aroGeom=new T.TorusGeometry(.047,.0055,7,18);
    for(const lado of [-1,1]) {
      const aro=new T.Mesh(aroGeom,new T.MeshStandardMaterial({color:0x3b2c28,roughness:.7}));
      cabeca.add(aro); aro.position.set(lado*.077,.015,.190); aro.scale.y=.83;
    }
    caixa(cabeca,0x3b2c28,0,.021,.190,.058,.012,.009);
  }
  if(estilo.fones) {
    for(const lado of [-1,1]) esfera(tronco,0x28425d,lado*.139,.414,.056,.057,.066,.049).rotation.z=lado*.25;
  }
  const calca = estilo.jeans;
  const pernas=[-1,1].map(lado=>({
    lado, coxa:tubo(grupo,calca,0,0,0,.083,1), joelho:esfera(grupo,calca,0,0,0,.088,.089,.087), canela:tubo(grupo,calca,0,0,0,.064,1),
    pe:esfera(grupo,0x533d32,0,0,0,.078,.067,.133), sola:esfera(grupo,0x2b3438,0,0,0,.082,.023,.135),
  }));
  const bracos=[-1,1].map(lado=>({
    lado, manga:tubo(tronco,estilo.manga,0,0,0,.072,1), cotovelo:esfera(tronco,estilo.pele,0,0,0,.049,.054,.056),
    pulso:tubo(tronco,estilo.pele,0,0,0,.046,1), mao:esfera(tronco,estilo.pele,0,0,0,.057,.034,.071),
  }));
  let olharGravado=0;

  return {
    grupo,
    atualizar(pose:PoseNpc|undefined, agora:number, delta:number, indice:number, camera:Readonly<T.Vector3>) {
      const t=agora/1000 + indice*1.7;
      const andar=pose?.momento==="andando";
      const sentado = !pose ? 1 : ["levantando","sentando"].includes(pose.momento) ? 1-suavizar(pose.transicao ?? 1) : 0;
      const ciclo = passo3d(pose?.fase ?? 0);
      const movimento = andar ? suavizar(pose.passada ?? 1) : 0;
      const ponto = pose ? piso3d(pose.ponto.x,pose.ponto.y) : posto;
      const virar = (pose?.direcao ?? repouso);
      const alvo = sentado>.01 ? virar + giro(virar,repouso)*sentado : virar;
      if(delta>0) grupo.rotation.y += giro(grupo.rotation.y,alvo) * (1-Math.exp(-delta/100));
      grupo.position.set(ponto.x+(posto.x-ponto.x)*sentado,0,ponto.z+(posto.z-ponto.z)*sentado);
      const locX = ciclo.peso * movimento;
      const hipY = .674 - .168 * sentado + ciclo.quique * movimento;
      const hipZ = -.115*sentado;
      tronco.position.set(locX,hipY,hipZ);
      const conversa=pose?.momento==="falando";
      // Personagens alternam a concentração na bancada com olhadas curtas ao redor.
      // O tronco e a cabeça compartilham a rotação, sem travar os pés nem virar um sprite para a câmera.
      const faseOlhar=(t*.153+indice*.22+.49)%1;
      const verSala=Math.sin(Math.PI*Math.max(0,Math.min(1,(faseOlhar-.11)/.76)))**2;
      const sala=Math.atan2(camera.x-grupo.position.x,camera.z-grupo.position.z);
      const cabecaEmRelacao=giro(grupo.rotation.y,sala);
      const acompanhar = conversa ? .18 : sentado*verSala*.90 + (.13*movimento);
      const direcaoDoOlhar=limitar(cabecaEmRelacao,1.72)*acompanhar;
      if(delta>0) olharGravado+=(direcaoDoOlhar-olharGravado)*(1-Math.exp(-delta/175));
      const olhar=olharGravado;
      tronco.rotation.set(.053 + .14*sentado + .08*movimento - .15*sentado*verSala,
        ciclo.ombros*movimento+olhar*.42, .019*Math.sin(t*2)+ciclo.peso*movimento);
      cabeca.rotation.set(.033 + .045*Math.sin(t*1.72) + .10*sentado - .18*sentado*verSala,
        .093*Math.sin(t*1.15)+olhar*.74, .052*Math.sin(t*1.64));
      const cicloPiscar=(t+indice*.23)%3.37;
      const piscada=cicloPiscar<.16?Math.sin(Math.PI*cicloPiscar/.16)**2:0;
      for(const olho of olhos) {
        olho.peca.scale.y = 1-.94*piscada;
        olho.pupila.position.x=.009*limitar(olhar,1);
        olho.brilho.position.x=.008+olho.pupila.position.x;
        olho.sobrancelha.position.y=.073+(conversa?.015:0)+.008*verSala*olho.lado;
      }
      boca.scale.y=conversa ? .011 + .011*(1+Math.sin(t*19)) : .011;
      for(const perna of pernas) {
        const {lado,coxa,joelho,canela,pe,sola}=perna;
        const passo=lado<0 ? ciclo.esquerda : ciclo.direita;
        const hip=v(lado*.10+locX,hipY,hipZ);
        const tornozelo=v(lado*.133,.09+passo.altura*movimento,.31*sentado+passo.frente*movimento);
        const joelhoAlvo=v(lado*(.125+.033*sentado),hipY- .295+.24*sentado+passo.altura*.42*movimento,
          tornozelo.z*.51 + .107 + .105*sentado);
        estender(coxa,hip,joelhoAlvo);
        joelho.position.copy(joelhoAlvo);
        estender(canela,joelhoAlvo,tornozelo);
        pe.position.copy(tornozelo).add(v(0,-.018,.060));
        sola.position.copy(tornozelo).add(v(0,-.065,.060));
        pe.rotation.x = -.7 * passo.altura * movimento;
      }
      for(const braco of bracos) {
        const {lado,manga,cotovelo,pulso,mao}=braco;
        const digitar=sentado*(1-verSala*.87)*(.011*Math.sin(t*13+lado*2)+.005*Math.sin(t*23+lado*2));
        const swing=ciclo.braco*movimento*lado;
        const gesticular=conversa && lado===1 ? .26*(.5+.5*Math.sin(t*5)) : 0;
        const ombro=v(lado*.191,.328,.002);
        const cot=v(lado*(.222+gesticular*.43),.121+.051*sentado+gesticular*.32,.035-.43*swing+.09*sentado);
        const m=v(lado*(.188+gesticular*.36),-.013+.21*sentado+gesticular+digitar,.070+swing+.234*sentado+.63*gesticular);
        estender(manga,ombro,cot);
        cotovelo.position.copy(cot);
        estender(pulso,cot,m);
        mao.position.copy(m);
      }
    },
  };
}


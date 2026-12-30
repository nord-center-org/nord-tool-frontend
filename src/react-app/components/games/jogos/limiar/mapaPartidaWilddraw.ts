
import { criarCampoPartidaWilddraw, contornoCampoWilddraw } from "./campoPartidaWilddraw.ts";
import { coordenadaIlha, gerarTerrenoWilddraw, percursoLigacao, pontoIlha } from "./terrenoWilddraw.ts";

type Ponto={x:number;y:number};
type XYZ=readonly [number,number,number];
const CENTRO_X=14,CENTRO_Y=9, S=2.2, G=.31, COL=91, LIN=58;
const dirs=[[1,0],[-1,0],[0,1],[0,-1]] as const;
const distancia=(p:Ponto,q:Ponto)=>Math.hypot(p.x-q.x,p.y-q.y);

export const sementeDoAndarWilddraw=(raiz:number,andar:number)=>(raiz+Math.imul(andar-1,0x9e3779b9))>>>0;
export const projetarTerrenoWilddraw=([x,,z]:XYZ):Ponto=>({x:CENTRO_X+x*S,y:CENTRO_Y+z*S});
export const TRANSFORMACAO_WILDDRAW={x:CENTRO_X,y:CENTRO_Y,escala:S,altura:1.25,piso:-.32};

function criarMapa(semente:number,bioma:string,campoNovo=false,sentinela=false,versao:1|2=1){
  const campo=campoNovo||sentinela?criarCampoPartidaWilddraw(semente,sentinela,bioma,versao):undefined;
  const forma=campo?undefined:gerarTerrenoWilddraw(semente,bioma);
  const travessias=forma?.ligacoes.map(l=>{
    const curva=percursoLigacao(forma.ilhas[l.a],forma.ilhas[l.b],l);
    const largura=(t:number)=>l.largura/2*(l.rotulo==="passarela"?1:.88+.12*Math.cos(t*2*Math.PI));
    return {curva,largura,amostras:Array.from({length:25},(_,i)=>curva(i/24))};
  })??[];
  function solo(x:number,y:number,r=0):number|undefined{
    if(campo)return campo.solo(x,y,r);
    const sx=(x-CENTRO_X)/S,sz=(y-CENTRO_Y)/S,folga=r/S;
    let h:number|undefined;
    for(const ilha of forma?.ilhas??[]){
      const u=coordenadaIlha(ilha,sx,sz);
      if(u.t<=1-folga/Math.min(ilha.rx,ilha.rz))h=Math.max(h??-Infinity,pontoIlha(ilha,u.a,u.t)[1]);
    }
    for(const {largura,amostras} of travessias){
      for(let i=0;i<24;i++){
        const a=amostras[i],b=amostras[i+1],dx=b[0]-a[0],dz=b[2]-a[2];
        const t=Math.min(1,Math.max(0,((sx-a[0])*dx+(sz-a[2])*dz)/(dx*dx+dz*dz||1)));
        if((sx-a[0]-dx*t)**2+(sz-a[2]-dz*t)**2<=(Math.max(0,largura((i+t)/24)-folga))**2)
          h=Math.max(h??-Infinity,a[1]+(b[1]-a[1])*t);
      }
    }
    return h;
  }
  const anda=(x:number,y:number,r=.29)=>solo(x,y,r)!==undefined;
  const ponto=(i:number):Ponto=>({x:(i%COL+.5)*G,y:(Math.floor(i/COL)+.5)*G});
  const casas=new Uint8Array(COL*LIN);
  const vivas:number[]=[];
  for(let i=0;i<casas.length;i++){
    const q=ponto(i);
    if(anda(q.x,q.y,.26)){casas[i]=1;vivas.push(i);}
  }
  const vizinhos=(i:number)=>dirs.flatMap(([dx,dy])=>{
    const x=i%COL+dx,y=Math.floor(i/COL)+dy;
    return x>=0&&x<COL&&y>=0&&y<LIN&&casas[y*COL+x]?[y*COL+x]:[];
  });
  function proximo(q:Ponto){
    const cx=Math.max(0,Math.min(COL-1,Math.floor(q.x/G))),cy=Math.max(0,Math.min(LIN-1,Math.floor(q.y/G)));
    let melhor=-1,d=Infinity;
    for(let j=Math.max(0,cy-3);j<=Math.min(LIN-1,cy+3);j++)for(let i=Math.max(0,cx-3);i<=Math.min(COL-1,cx+3);i++){
      const k=j*COL+i;
      if(!casas[k])continue;
      const m=distancia(q,ponto(k));
      if(m<d){d=m;melhor=k;}
    }
    return melhor;
  }
  const origem=forma?.ilhas[0];
  const centro=campo?.centro??projetarTerrenoWilddraw([origem?.x??0,0,origem?.z??0]);
  const chegaveis:number[]=[], visitados=new Uint8Array(casas.length);
  const inicial=proximo(centro);
  if(inicial>=0){visitados[inicial]=1;chegaveis.push(inicial);}
  for(let i=0;i<chegaveis.length;i++)for(const k of vizinhos(chegaveis[i]))if(!visitados[k]){
    visitados[k]=1;chegaveis.push(k);
  }
  for(const k of vivas)if(!visitados[k])casas[k]=0;
  const pontos=chegaveis.map(ponto);
  const rotas=new Map<number,Int16Array>();
  function reto(a:Ponto,b:Ponto,r:number){
    const n=Math.ceil(distancia(a,b)/.45);
    for(let t=1;t<=n;t++)if(!anda(a.x+(b.x-a.x)*t/n,a.y+(b.y-a.y)*t/n,r))return false;
    return true;
  }
  function rumo(a:Ponto,b:Ponto,r=.28){
    if(reto(a,b,r))return b;
    const fim=proximo(b),origem=proximo(a);
    if(fim<0||origem<0||origem===fim)return b;
    let rota=rotas.get(fim);
    if(!rota){
      if(rotas.size>=10)rotas.delete(rotas.keys().next().value!);
      rota=new Int16Array(casas.length).fill(-1);
      rota[fim]=fim;
      const fila=[fim];
      for(let i=0;i<fila.length;i++)for(const k of vizinhos(fila[i]))if(rota[k]<0){rota[k]=fila[i];fila.push(k);}
      rotas.set(fim,rota);
    }
    const seguinte=rota[origem];
    if(seguinte<0)return b;
    return ponto(seguinte);
  }
  const contornos=campo?contornoCampoWilddraw():forma?.ilhas.map(ilha=>Array.from({length:64},(_,i)=>projetarTerrenoWilddraw(pontoIlha(ilha,i*Math.PI/32,1))))??[];
  const pontes=campo?[]:travessias.map(({curva,largura})=>[
    ...Array.from({length:25},(_,i)=>projetarTerrenoWilddraw(curva(i/24,-largura(i/24)))),
    ...Array.from({length:25},(_,i)=>projetarTerrenoWilddraw(curva(1-i/24,largura(1-i/24)))),
  ]);
  return {semente,bioma,versao,campo,centro,solo,anda,rumo,pontos,contornos,pontes};
}

export type MapaPartidaWilddraw=ReturnType<typeof criarMapa>;
const mapas=new Map<string,MapaPartidaWilddraw>();
export function mapaDaPartidaWilddraw(e:{sementeTerreno?:number;andar:number;andarCenario?:number;bioma:string;campoWilddraw?:true;sentinela?:true;qualidadeCampoV2?:true}){
  if(!Number.isInteger(e.sementeTerreno))return undefined;
  const semente=sementeDoAndarWilddraw(e.sementeTerreno!,e.andarCenario??e.andar);
  const chave=e.bioma+":"+semente+":"+Boolean(e.campoWilddraw)+":"+Boolean(e.sentinela)+":"+Boolean(e.qualidadeCampoV2);
  let mapa=mapas.get(chave);
  if(!mapa){
    if(mapas.size>=8)mapas.delete(mapas.keys().next().value!);
    mapa=criarMapa(semente,e.bioma,e.campoWilddraw,e.sentinela,e.qualidadeCampoV2?2:1);mapas.set(chave,mapa);
  }
  return mapa;
}

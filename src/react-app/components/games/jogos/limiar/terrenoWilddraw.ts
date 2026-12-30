import { acasoWilddraw, montarPlanoBioma } from "./biomaProceduralWilddraw.ts";

const TAU=2*Math.PI;
const clamp=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export type Ilha = { x:number; z:number; y:number; rx:number; rz:number; giro:number; fase:number; relevo:number; borda:number; perfil:number; escarpa:number };
export type Ligacao = { a:number; b:number; largura:number; altura:number; curva:number; rotulo:"ponte"|"passarela"|"rampa" };
type Ponto = [number,number,number];

export function gerarTerrenoWilddraw(semente:number,bioma:string){
  const plano=montarPlanoBioma(semente), r=acasoWilddraw(semente^0xB3D75099), tipo=plano.tipoTrajeto;
  const molhado=["brejo-sinos","costa-afundada","forja-submersa","recife-madreperola","estufas-geada","geada"].includes(bioma);
  const dunas=bioma==="deserto-cinza"||bioma==="desfiladeiro-sal";
  const quatro=r()<.28;
  // Cada traçado tem silhueta e hierarquia próprias, não o mesmo anel de ilhas redondas.
  // Coordenadas e escala de cada setor são perturbadas pela semente.
  const layouts=[
    [[-1.60,-.25,1.90,1.24,.11],[1.83,.29,1.26,1.14,-.03]],
    [[-1.31,.83,1.86,1.22,.00],[1.38,-.91,1.16,1.22,.48]],
    [[-.52,-.08,1.54,1.42,.12],[1.98,-.89,.99,.92,-.04],[-1.79,1.98,1.12,.82,.26],...(quatro?[[-2.12,-1.81,.84,.78,.04]]:[])],
    [[0,0,3.24,2.16,.13]],
  ];
  const layout=layouts[tipo], n=layout.length;
  const eixo=(r()-.50)*1.55, espelho=r()<.5?-1:1;
  const c=Math.cos(eixo),s=Math.sin(eixo);
  const ilhas:Ilha[]=layout.map(([x,z,rx,rz,y],i)=>{
    const px=(x+(r()-.50)*.38)*espelho,pz=z+(r()-.50)*.38;
    const maior=i===0;
    return {x:px*c-pz*s,z:px*s+pz*c,y:y+(r()-.5)*.12,
      rx:rx*(.92+r()*.14),rz:rz*(.94+r()*.15),
      giro:eixo+(r()-.50)*.71,fase:r()*TAU,perfil:tipo,
      relevo:(molhado?.085:dunas?.23:tipo===3?.34:.20)*(.85+r()*.55),
      escarpa:(tipo===1&&i===1?.65:maior?.43:.34)+r()*.14,
      borda:dunas?.12:tipo===3?.26:.15+r()*.07};
  });
  // Árvore de menores vãos: cada ilha entra na rede. Nenhuma fica desconectada.
  const conectadas=new Set([0]), ligacoes:Ligacao[]=[];
  while(conectadas.size<n){
    let a=0,b=0,dist=Infinity;
    for(const i of conectadas)for(let j=0;j<n;j++)if(!conectadas.has(j)){
      const d=Math.hypot(ilhas[i].x-ilhas[j].x,ilhas[i].z-ilhas[j].z);
      if(d<dist){dist=d;a=i;b=j;}
    }
    conectadas.add(b);
    ligacoes.push({a,b,largura:(tipo===0?.73:.50)+r()*.15,altura:tipo===1?.025:.04+r()*.07,curva:(r()-.5)*.43,
      rotulo:molhado?"passarela":tipo===1?"rampa":"ponte"});
  }
  return {tipo,ilhas,ligacoes};
}

export function limiteIlha(ilha:Ilha,a:number){
  const p=ilha.fase;
  const enseada=ilha.perfil===3?.30*Math.pow(Math.max(0,Math.cos(a-p)),8):0;
  return 1-enseada+ilha.borda*(.57*Math.sin(3*a+p)+.36*Math.cos(5*a-p)+.22*Math.sin(9*a+p)+.15*Math.cos(13*a-2*p));
}

/** As formas são amostradas de uma superfície nova, não distorções de vértices da maquete. */
export function pontoIlha(ilha:Ilha,a:number,t:number):Ponto{
  const r=t*limiteIlha(ilha,a), lx=Math.cos(a)*ilha.rx*r,lz=Math.sin(a)*ilha.rz*r;
  const c=Math.cos(ilha.giro),s=Math.sin(ilha.giro),x=ilha.x+lx*c-lz*s,z=ilha.z+lx*s+lz*c;
  const ondas=.50*Math.sin(lx*1.85+lz*.62+ilha.fase)+.25*Math.cos(lz*2.75-lx*.72-ilha.fase)
    +.085*Math.sin(lx*7+lz*3.8+ilha.fase);
  const crista=ilha.perfil===3?.42*Math.pow(Math.max(0,-Math.cos(a-ilha.fase)),2)*t**2*(1-.25*t)
    :ilha.perfil===1?.11*(1+Math.sin(a+ilha.fase))*t*t:0;
  const y=ilha.y+ilha.relevo*(ondas+.28*(1-t*t))+crista-.050*t**6;
  return [x,y,z];
}

export function coordenadaIlha(ilha:Ilha,x:number,z:number){
  const dx=x-ilha.x,dz=z-ilha.z,c=Math.cos(ilha.giro),s=Math.sin(ilha.giro);
  const u=(dx*c+dz*s)/ilha.rx,v=(-dx*s+dz*c)/ilha.rz;
  const a=Math.atan2(v,u);
  return {a,t:Math.hypot(u,v)/limiteIlha(ilha,a)};
}

export function percursoLigacao(a:Ilha,b:Ilha,l:Ligacao){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),ux=dx/d,uz=dz/d;
  const bordaA=coordenadaIlha(a,a.x+ux,a.z+uz),bordaB=coordenadaIlha(b,b.x-ux,b.z-uz);
  const margem=l.largura>.70?.62:.67;
  function cabeceira(ilha:Ilha,angulo:number){
    let ponto=pontoIlha(ilha,angulo,margem);
    for(let raio=margem;raio>.24;raio-=.06){
      ponto=pontoIlha(ilha,angulo,raio);
      if([-l.largura/2,l.largura/2].every(lado=>
        coordenadaIlha(ilha,ponto[0]-uz*lado,ponto[2]+ux*lado).t<.92))break;
    }
    return ponto;
  }
  const p=cabeceira(a,bordaA.a),q=cabeceira(b,bordaB.a);
  return (t:number,lado=0):Ponto=>{
    const desvio=Math.sin(Math.PI*t)*l.curva;
    const x=lerp(p[0],q[0],t)-uz*(lado+desvio),z=lerp(p[2],q[2],t)+ux*(lado+desvio);
    const ia=coordenadaIlha(a,x,z),ib=coordenadaIlha(b,x,z);
    const chaoA=pontoIlha(a,ia.a,clamp(ia.t,0,1))[1];
    const chaoB=pontoIlha(b,ib.a,clamp(ib.t,0,1))[1];
    const suave=(u:number)=>{const q=clamp(u,0,1);return q*q*(3-2*q);};
    const yBase=lerp(p[1]+.028,q[1]+.028,t)+Math.sin(Math.PI*t)*l.altura;
    let y=yBase+(1-suave(t/.27))*(chaoA-p[1])+(1-suave((1-t)/.27))*(chaoB-q[1]);
    // The ramp follows each shore, then blends into the free span over the gap.
    y=Math.max(y,lerp(y,chaoA+.028,(1-suave((ia.t-1)/.16))*suave((1-t)/.22)),
      lerp(y,chaoB+.028,(1-suave((ib.t-1)/.16))*suave(t/.22)));
    y=lerp(y,chaoA+.028,1-suave(t/.15));
    y=lerp(y,chaoB+.028,1-suave((1-t)/.15));
    return [x,y,z];
  };
}

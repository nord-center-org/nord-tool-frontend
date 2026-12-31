
import {VISUAL_CONSTELACAO} from "./poderConstelacaoWilddraw.ts";
import {VISUAL_CHUVA} from "./poderChuvaWilddraw.ts";
import {VISUAL_PEDRAS} from "./poderPedrasWilddraw.ts";
import {EFEITO_FRAGMENTO_CADENTE} from "./poderFragmentoCadenteWilddraw.ts";
import {EFEITO_ELIXIR_RUBRO} from "./poderElixirRubroWilddraw.ts";
import {EFEITO_ELIXIR_DOURADO} from "./poderElixirDouradoWilddraw.ts";
import {EFEITO_ELIXIR_POLAR} from "./poderElixirPolarWilddraw.ts";
import {EFEITO_ELIXIR_VIOLETA} from "./poderElixirVioletaWilddraw.ts";

export type EstiloMeteoroWilddraw="constelacao"|"pedras"|"chuva"|"cadente"|"rubro"|"dourado"|"polar"|"violeta";
type Perfil={corpo:string;incandescente:string;trilha:string;poeira:string;impacto:string;tamanho:number;altura:number;voo:number;duracao:number;forma:"rocha"|"prisma"|"cristal";nucleo2?:true};
export const PERFIS_METEORO_WILDDRAW:Readonly<Record<EstiloMeteoroWilddraw,Perfil>>={
  constelacao:{corpo:"#3b3044",incandescente:"#fff3ba",trilha:"#b49cff",poeira:"#8d73b7",impacto:"#ffd18a",tamanho:.52,altura:4.2,voo:.29,duracao:1.25,forma:"rocha"},
  pedras:{corpo:"#594944",incandescente:"#ffd4a0",trilha:"#ba8663",poeira:"#b8a28a",impacto:"#f6b56c",tamanho:.38,altura:3.2,voo:.24,duracao:1.08,forma:"rocha"},
  chuva:{corpo:"#4d5368",incandescente:"#dce5ff",trilha:"#9aa6e1",poeira:"#747491",impacto:"#eabf91",tamanho:.37,altura:3.55,voo:.27,duracao:1.25,forma:"rocha",nucleo2:true},
  cadente:{corpo:"#4d3933",incandescente:"#ffd4a0",trilha:"#fe8a45",poeira:"#927a60",impacto:"#ffba72",tamanho:.32,altura:3.1,voo:.23,duracao:1.05,forma:"rocha"},
  rubro:{corpo:"#4d2725",incandescente:"#ffdf86",trilha:"#f57431",poeira:"#9a503c",impacto:"#ffb354",tamanho:.48,altura:4.05,voo:.27,duracao:1.22,forma:"rocha"},
  dourado:{corpo:"#9d6b30",incandescente:"#fffacd",trilha:"#ffd554",poeira:"#b99652",impacto:"#fff3af",tamanho:.43,altura:3.92,voo:.25,duracao:1.16,forma:"prisma"},
  polar:{corpo:"#4f93c1",incandescente:"#e0faff",trilha:"#78d4f7",poeira:"#9bccde",impacto:"#caefff",tamanho:.41,altura:3.9,voo:.3,duracao:1.27,forma:"cristal"},
  violeta:{corpo:"#59386b",incandescente:"#efd3fa",trilha:"#c576ee",poeira:"#8f5fa8",impacto:"#d4a0f8",tamanho:.47,altura:3.65,voo:.30,duracao:1.32,forma:"prisma"},
};
export function tipoMeteoroWilddraw(v?:number,efeito?:number):EstiloMeteoroWilddraw|undefined{
  if((efeito??0)&EFEITO_ELIXIR_POLAR)return "polar";
  if((efeito??0)&EFEITO_ELIXIR_VIOLETA)return "violeta";
  if((efeito??0)&EFEITO_ELIXIR_DOURADO)return "dourado";
  if((efeito??0)&EFEITO_ELIXIR_RUBRO)return "rubro";
  if((efeito??0)&EFEITO_FRAGMENTO_CADENTE)return "cadente";
  if((v??0)&VISUAL_CHUVA)return "chuva";
  if((v??0)&VISUAL_PEDRAS)return "pedras";
  if((v??0)&VISUAL_CONSTELACAO)return "constelacao";
  return undefined;
}
export function duracaoMeteoroWilddraw(v?:number,efeito?:number):number|undefined{
  const tipo=tipoMeteoroWilddraw(v,efeito);return tipo?PERFIS_METEORO_WILDDRAW[tipo].duracao:undefined;
}
type Ponto={x:number;y:number;z:number};
type Nucleo=Ponto&{tam:number;giro:number;indice:number};
type Segmento={a:Ponto;b:Ponto;raio:number;op:number};
type Estilhaco=Ponto&{tam:number;giro:number;fogo:boolean};
type Onda={x:number;y:number;r:number;op:number};
type Poeira=Ponto&{tam:number;op:number};
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const suave=(v:number)=>{v=clamp(v);return v*v*(3-2*v);};
const hash=(n:number)=>((Math.imul(n|0,0x45d9f3b)>>>0)%65521)/65521;
/**
 * a) imediato: marca/clarão no ponto do impacto autoritativo; b) queda visual residual breve,
 * sem retardar a simulação; c) onda de choque, detritos balísticos e poeira.
 * A mesma curva contínua serve ao WebGL e ao fallback; nenhum RNG do jogo é utilizado.
 */
export function poseMeteoroWilddraw(estilo:EstiloMeteoroWilddraw,t:number,r:number,semente=0,carga=1){
  const p=PERFIS_METEORO_WILDDRAW[estilo],nucleos:Nucleo[]=[],rastro:Segmento[]=[],ondas:Onda[]=[],estilhacos:Estilhaco[]=[],poeira:Poeira[]=[];
  const total=p.nucleo2?2:1,raio=Math.max(.3,r),fase=clamp(t/p.duracao);
  const ladoBase=hash(semente+8)>.5?-1:1,ang=-.55+(hash(semente+17)-.5)*.65;
  const nSegmentos=carga>16?4:carga>7?6:9,quantidade=carga>16?5:carga>7?8:13;
  let clarão=0,terra=0;
  for(let i=0;i<total;i++){
    const lado=total===2?(i===0?-1:1):ladoBase,atraso=total===2?i*.045:0,voo=p.voo;
    const idade=t-atraso,alvoX=total===2?lado*.34:0,alvoY=total===2?lado*.16:0;
    const trajetoria=(idade:number):Ponto=>{
      const u=idade/voo;
      // Acceleration towards ground, interpolated backward for tail; clamps exactly at touchdown.
      const f=u<0?1-u*.23:1-(.14*clamp(u)+.86*clamp(u)**2.15);
      const giro=ang+lado*.18;
      return {x:alvoX+lado*Math.cos(giro)*p.altura*.64*f,
        y:alvoY+Math.sin(giro)*p.altura*.50*f,
        z:.10+p.altura*f};
    };
    if(idade>=0&&idade<voo){
      const u=clamp(idade/voo),a=trajetoria(idade);
      // The body keeps its mass during flight; only the very last frames compress.
      const tam=p.tamanho*(.86+.14*suave(u/.45))*(1-.55*suave((u-.89)/.11));
      nucleos.push({...a,tam,giro:lado*(idade*4.2+hash(semente+i)*Math.PI*2),indice:i});
    }
    if(idade>=0&&idade<voo+.20){
      const cauda=.22,op=1-suave((idade-voo)/.20);
      for(let k=0;k<nSegmentos;k++){
        const f0=k/nSegmentos,f1=(k+1)/nSegmentos,
          d0=Math.min(voo,idade-f0*cauda),d1=Math.min(voo,idade-f1*cauda);
        if(d0-d1<.0001)continue;
        const a=trajetoria(d0),b=trajetoria(d1),s=(1-f0)**1.4;
        rastro.push({a,b,raio:p.tamanho*.66*s*op,op:op*s});
      }
    }
    if(idade>=voo){
      const u=clamp((idade-voo)/Math.max(.01,p.duracao-voo-atraso)),resto=1-suave(u);
      const expansão=1-(1-u)**3,explosao=(1-clamp((idade-voo)/.13))**2;
      clarão=Math.max(clarão,explosao);
      terra=Math.max(terra,resto);
      if(resto>.005){
        ondas.push({x:alvoX,y:alvoY,r:raio*(.11+.89*expansão)*(total===2?.83:1),op:resto});
        if(carga<12&&(estilo==="constelacao"||estilo==="polar"||estilo==="chuva")){
          const atrasoOnda=clamp((u-.13)/.87);
          if(atrasoOnda>0)ondas.push({x:alvoX,y:alvoY,r:raio*(.08+.88*(1-(1-atrasoOnda)**3))*(total===2?.72:1),op:(1-atrasoOnda)*resto*.7});
        }
        for(let n=0;n<quantidade;n++){
          // Real parabolic arc with different ballistic velocities, ending on the terrain.
          const a=n*2.3999632297+hash(semente+i*137+n)*.5+lado*.21,
            f=clamp(u/(.65+hash(semente+n+50)*.35)),alcance=raio*(.22+.62*(.4+hash(semente+n*31)*.6))*f,
            h=(.5+hash(semente+n*9)*.9)*4*f*(1-f),tam=p.tamanho*(.15+hash(semente+n*47)*.14)*(1-suave((f-.55)/.45));
          if(tam>.002)estilhacos.push({x:alvoX+Math.cos(a)*alcance,y:alvoY+Math.sin(a)*alcance,z:.06+h,tam,giro:a+f*5.5,fogo:n%3!==0});
        }
        const fumaca=carga>16?2:carga>7?3:6;
        for(let n=0;n<fumaca;n++){
          const a=n*2.39996+hash(semente+n*91)*.5,idade=clamp((u-.03*n)/Math.max(.15,1-.03*n)),op=suave(idade*5)*(1-suave(idade));
          if(op>.012)poeira.push({x:alvoX+Math.cos(a)*raio*(.12+.58*idade),y:alvoY+Math.sin(a)*raio*(.12+.58*idade),z:.08+idade*.52,tam:(.12+.24*idade)*Math.sqrt(op),op});
        }
      }
    }
  }
  return {perfil:p,nucleos,rastro,ondas,estilhacos,poeira,clarão,terra,fase,ancora:(1-clamp(t/.12))**2};
}

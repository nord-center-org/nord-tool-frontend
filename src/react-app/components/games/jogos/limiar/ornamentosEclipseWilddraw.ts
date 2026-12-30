import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";

const basalto=["#302a36","#4b4056","#65536d","#393241"];
const cobre=["#86674d","#b38a66","#694957"];
const brasa="#dca8ca";
export function santuariosEclipse(campo:CampoPartidaWilddraw):{pecas:ObjetoCampo[];bases:{x:number;y:number;rx:number;ry:number}[]}{
  const a=campo.acaso;
  const pecas:ObjetoCampo[]=[],bases:{x:number;y:number;rx:number;ry:number}[]=[];
  const margens=[[5,8,10],[23,20,25],[7.8,12,3.5],[22,18,25.5]];
  for(let v=0;v<margens.length;v++){
    const lado=v<2?-1:1, y=(lado===-1?-1.5:19.5)+(a(8421+v)-.5)*.3;
    const rx=v%2===0?1.91:1.62,ry=.72;
    const pt=margens[v][Math.floor(a(8240+v)*3)];
    const xs=[pt,...margens[v]].map(x=>x+(a(8339+v)-.5)*.49);
    const x=xs.find(x=>[-rx,0,rx].every(dx=>[-ry,0,ry].every(dy=>
      (campo.aberto||Math.abs(campo.secao(x+dx,y+dy).banda)>campo.margem+.42)&&
      bases.every(b=>Math.abs(b.x-x)>b.rx+rx+.5||Math.abs(b.y-y)>b.ry+ry+.5))));
    if(x===undefined)continue;
    bases.push({x,y,rx,ry});
    const cotas=[-rx,0,rx].flatMap(dx=>[-ry,0,ry].map(dy=>campo.altura(x+dx,y+dy)));
    const fundo=Math.min(...cotas)-.06,topo=Math.max(...cotas)+.08;
    const add=(forma:ObjetoCampo["forma"],dx:number,dy:number,base:number,w:number,d:number,h:number,cor:string,giro=0,inclinar=0,luz?:true)=>
      pecas.push({forma,x:x+dx,y:y+dy,base,w,d,h,cor,giro,inclinar,luz});
    add("bloco",0,0,fundo,rx*1.98,ry*1.99,topo-fundo,basalto[0]);
    for(let i=0;i<10;i++){
      const dx=(i-4.5)*rx*.188;
      add("bloco",dx,-lado*.60,topo-.045,rx*.18,.26,.092,basalto[i%4],(a(200+v*99+i)-.5)*.17);
    }
    for(let i=0;i<8;i++){
      if(a(5039+i+v*17)<.26)continue;
      const dx=(i-3.5)*rx*.229,dy=-lado*(.63+a(7536+i+v*17)*.09);
      const cota=campo.altura(x+dx,y+dy);
      add("copa",dx,dy,cota-.06,.33+a(630+i)*.17,.23,.15+a(880+i)*.06,basalto[i%4],i*.81);
    }
    if(v%2===0){
      // Portal de colunas truncadas. A moeda escura fica dentro de um aro, não sobre ele.
      for(const s of [-1,1]){
        const dx=s*rx*.68,h=s===lado?1.36:1.13;
        add("bloco",dx,0,topo,.78,.86,.165,basalto[2],.063*s);
        for(let i=0;i<4;i++)add("bloco",dx,0,topo+.158+i*h/4,.56-i*.043,.63-i*.037,h/4+.009,basalto[i%4],s*(.035+i*.048));
        add("cristal",dx,0,topo+.144+h,.48,.49,.33,basalto[3],s*.13,s*.12);
        for(let i=0;i<3;i++){
          add("bloco",dx,-lado*.347,topo+.38+i*.19,.22-i*.028,.038,.038,cobre[i],i*.38,.1+i*.20);
        }
      }
      add("bloco",0,.07,topo,1.56,.76,.24,basalto[1],.04);
      add("bloco",0,.09,topo+.215,.72,.52,.19,cobre[2]);
      add("aro",0,.1,topo+.378,1.12,.26,1.12,cobre[1]);
      // Meia-lua escura e orla iluminada, voltadas para a arena.
      add("copa",-.06,.13,topo+.427,.66,.17,.68,basalto[0]);
      for(let i=0;i<5;i++){
        const t=-1.05+i*.53;
        add("cristal",Math.cos(t)*.37,.02,topo+.76+Math.sin(t)*.36,.103,.1,.122,brasa,0,t,true);
      }
    }else{
      // Marco desabado: três pilares menores, um tombado sobre o estrado.
      for(let i=0;i<3;i++){
        const dx=(i-1)*.79,dy=i===0?-.20:.16,h=.22+a(510+v*99+i)*.59;
        add("bloco",dx,dy,topo,.61,.66,.123,basalto[2],.18*i);
        add("bloco",dx,dy,topo+.1,.46,.48,h,basalto[i],.23*i,.10*(i-1));
        add("cristal",dx,dy,topo+h+.055,.33,.35,.25,cobre[i],.14*i,.26*i);
      }
      add("bloco",.51,-lado*.31,topo-.005,1.43,.43,.247,basalto[3],.23);
      for(let j=0;j<5;j++)add("copa",-.99+j*.37,-lado*.42,topo-.07,.36,.35,.12+(j%3)*.06,basalto[j%4],j*.72);
    }
  }
  return {pecas,bases};
}

export function marcasEclipse(campo:CampoPartidaWilddraw){
  const arcos:{x:number;y:number;largura:number;angulo:number;cobre:boolean}[]=[];
  const a=campo.acaso;
  for(const [i,[x,y]] of [[6.6,9.7],[13.9,9],[21.1,9.8],[8.7,4.4],[21.8,14.4]].entries()){
    const cx=x+(a(718+i)-.5)*2.6,cy=y+(a(756+i)-.5)*2.5;
    const r=.81+a(407+i)*.38,giro=a(810+i)*6.28;
    if(campo.solo(cx,cy,r+.42)===undefined||campo.obstaculos.some(o=>Math.hypot(cx-o.x,cy-o.y)<o.r+r+.44))continue;
    for(let k=0;k<30;k++){
      const fase=k*Math.PI/15+giro;
      if(a(841+i*100+k)<.17)continue;
      arcos.push({x:cx+Math.cos(fase)*r,y:cy+Math.sin(fase)*r,largura:r*.218,angulo:Math.PI/2-fase,cobre:k%7===0});
      if(k<18&&k%2===0)arcos.push({x:cx+Math.cos(fase)*r*.72,y:cy+Math.sin(fase)*r*.72,largura:r*.29,angulo:Math.PI/2-fase,cobre:true});
    }
  }
  return arcos;
}

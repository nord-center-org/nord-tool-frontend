import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";

type P=[number,number];
export type PontoCosta=[number,number,number];
type Viga={de:PontoCosta;ate:PontoCosta;largura:number;espessura:number;cor:string};
const madeiras=["#4e3f31","#605041","#82705a","#9f886b","#b09b7c","#746853"];
const ferro="#475251";
const producoes=["nau-partida","cais-torto","estaleiro-abandonado"] as const;
type EstruturaCosta=(typeof producoes)[number];

export function ornamentosCosta(campo:CampoPartidaWilddraw){
  const r=campo.acaso, pecas:ObjetoCampo[]=[], vigas:Viga[]=[];
  const bases:{x:number;y:number;rx:number;ry:number;tipo:EstruturaCosta;amostras:P[]}[]=[];
  const inicial=Math.floor(r(74101)*producoes.length);
  const inverso=r(74111)<.5?-1:1;
  for(const [i,y0] of [-1.78,19.78].entries()){
    const tipo=producoes[(inicial+i)%producoes.length], n=74120+i*410;
    let y=y0+(r(n)-.5)*.16;
    const escala=.84+.25*r(n+1);
    const a=(r(n+2)-.5)*.13, co=Math.cos(a),si=Math.sin(a);
    const lado=i===0?1:-1, sinal=i===0?inverso:-inverso;
    const rx=tipo==="nau-partida"?3.6:tipo==="cais-torto"?3.18:2.78,ry=tipo==="cais-torto"?1.64:1.43;
    const rot=(x:number,u:number,v:number):P=>[x+sinal*escala*(u*co-v*si),y+escala*(u*si+v*co)];
    const intervalos=[6.25,9.4,13.4,17.2,20.3,23.0];
    const k=Math.floor(r(n+3)*intervalos.length);
    const candidatos=intervalos.slice(k).concat(intervalos.slice(0,k)).map(t=>t+(r(n+4)-.5)*.58);
    const subdividir=(q:number)=>[-q,-q*.75,-q*.5,-q*.25,0,q*.25,q*.5,q*.75,q];
    const malha=subdividir(rx).flatMap(u=>subdividir(ry).map(v=>[u,v] as P));
    const encaixa=(t:number)=>malha.every(([u,v])=>{
      const [px,py]=rot(t,u,v);
      return (lado===1?py<-.08:py>18.08)&&limiteVisualJardim(campo,px,py)>.28;
    });
    let x=candidatos.find(encaixa);
    if(x===undefined){ y-=lado*.90; x=candidatos.find(encaixa); }
    if(x===undefined)continue;
    const amostras=malha.map(([u,v])=>rot(x,u,v));
    bases.push({x,y,rx:(rx*co+ry*Math.abs(si))*escala,ry:(ry*co+rx*Math.abs(si))*escala,tipo,amostras});
    const chao=(u:number,v:number)=>baseSolidaJardim(campo,...rot(x,u,v));
    const cota=chao(0,0);
    const p=(u:number,v:number,h:number):PontoCosta=>[...rot(x,u,v),h];
    const viga=(origem:PontoCosta,fim:PontoCosta,largura:number,espessura:number,cor:string)=>
      vigas.push({de:p(...origem),ate:p(...fim),largura:largura*escala,espessura:espessura*escala,cor});
    const tabua=(u:number,v:number,h:number,w:number,d:number,altura:number,cor:string,giro=0,forma:ObjetoCampo["forma"]="bloco")=>{
      const [px,py]=rot(x,u,v);
      pecas.push({forma,x:px,y:py,base:h,w:w*escala,d:d*escala,h:altura,cor,giro:-a+giro});
    };
    const pino=(u:number,v:number,h:number)=>tabua(u,v,h,.075,.075,.038,ferro,0,"cilindro");
    if(tipo==="nau-partida"){
      const perfil=(u:number)=>Math.max(.18,1-Math.pow(Math.abs((u+.07)/3.46),1.73));
      const casco=(u:number,f:number,s:number):PontoCosta=>[u,s*(.14+.99*perfil(u)*Math.sin(f*1.36)),chao(u,0)-.18+f*(1.07+.38*(1-perfil(u)))];
      const cortes=[-3.24,-2.80,-2.34,-1.87,-1.43,-.99,-.54,-.09,.36,.79,1.23,1.66,2.10,2.54,2.99,3.40];
      for(const ladoCasco of [-1,1]){
        for(let j=0;j<cortes.length-1;j++){
          const u=cortes[j],v=cortes[j+1];
          const resto=(ladoCasco===1?4:2)+Math.floor(r(n+25+j+(ladoCasco+1)*25)*3);
          for(let k=0;k<resto;k++){
            if(k>1&&r(n+66+j*7+k+(ladoCasco+1)*9)<.15)continue;
            viga(casco(u,k*.142+.13,ladoCasco),casco(v,k*.142+.13,ladoCasco),
              .125,.14,madeiras[(j+Math.floor(r(n+61+k+j*14)*6))%6]);
          }
          if(j%2===0){
            const f=.68+r(n+130+j)*.28;
            let anterior:PontoCosta=[u,0,chao(u,0)-.16];
            for(let k=1;k<=5;k++){
              const atual=casco(u,f*k/5,ladoCasco);
              viga(anterior,atual,.17,.17,madeiras[k%3]);
              anterior=atual;
            }
          }
        }
      }
      for(const u of [-3.24,-2.35,-1.46,-.56,.34,1.24,2.14,3.03]){
        const f=u+.37, base=Math.min(chao(u,0),chao(f,0))-.075;
        tabua((u+f)/2,0,base,.48,.23,.19,madeiras[0]);
        pino((u+f)/2,0,base+.167);
      }
      viga([3.10,0,chao(3.10,0)-.14],[3.47,0,chao(3.47,0)+1.15],.24,.24,madeiras[1]);
    }else if(tipo==="cais-torto"){
      const topo=cota+.34, ladoCais=i===0?-1:1;
      for(const u of [-2.92,-1.69,-.35,.94,2.52])for(const v of [-.49,.49]){
        const h=chao(u,v)-.09, quebrado=u===2.52&&v>.1;
        tabua(u,v,h,.26,.24,Math.max(.13,topo-h+(quebrado?-.08:.29)),madeiras[1],.06,"cilindro");
        if(!quebrado)pino(u,v,topo+.27);
      }
      for(const v of [-.44,.44]){
        viga([-2.98,v,topo-.08],[2.55,v,topo-.02],.18,.16,madeiras[0]);
        viga([-.87,v,topo-.17],[.13,v+ladoCais*.92,topo-.19],.15,.16,madeiras[0]);
      }
      for(let j=0;j<17;j++){
        const u=(j-8)*.345;
        if(j>5&&j<14&&r(n+60+j)<.22)continue;
        tabua(u,0,topo+(r(n+82+j)-.5)*.063,.31,.98+r(n+94+j)*.19,.106,madeiras[j%6],(r(n+39+j)-.5)*.21);
      }
      for(const u of [-.84,-.51,-.18,.15]){
        tabua(u,ladoCais*.96,topo-.12,.28,1.22,.105,madeiras[3],.11);
        const h=chao(u,ladoCais*1.44)-.08;
        tabua(u,ladoCais*1.44,h,.16,.16,Math.max(.16,topo-h-.04),madeiras[0],0,"cilindro");
      }
    }else{
      const pe=1.03+r(n+11)*.26, altura=cota+1.24+r(n+8)*.21, coberta=i===0?-.46:.46;
      for(const u of [-2.42,-.87,.79,2.35]){
        for(const v of [-.83,.83]){
          const h=chao(u,v)-.11;
          tabua(u,v,h,.42,.49,.25,"#817867");
          tabua(u,v,h+.14,.20,.22,Math.max(.24,altura-.56-h),madeiras[0]);
          viga([u,v,altura-.56],[u,0,altura],.15,.19,madeiras[2]);
          viga([u+(u>0?-.40:.40),v,altura-.70],[u,v,altura-.36],.095,.105,madeiras[2]);
        }
      }
      viga([-2.57,0,altura],[2.51,0,altura],.18,.15,madeiras[0]);
      for(const v of [-.85,.85])viga([-2.55,v,altura-.55],[2.50,v,altura-.55],.15,.17,madeiras[1]);
      for(let j=0;j<15;j++){
        if(j>8&&r(n+30+j)<.58)continue;
        const u=(j-7)*.347;
        viga([u,0,altura+.075],[u,coberta*2.37,altura-.56],.14,.10,madeiras[(j+3)%6]);
      }
      for(const u of [-1.65,-.48,.81,1.93]){
        const lastro=chao(u,0);
        viga([u,-.99,lastro-.09],[u,.94,lastro+.13],.12+(u<0?.05:0),.18,madeiras[0]);
        tabua(u,.22,lastro-.06,.23,.29,pe*.16,"#807968",.25,"cilindro");
      }
    }
  }
  // Cascas, fragmentos e seixos de maré: enterrados na mesma malha do talude.
  for(let i=0;i<108;i++){
    const n=78433+i*13, eixo=.6+27.1*r(n), s=r(n+1)<.5?-1:1;
    const t=campo.horizontal?-campo.secao(eixo,0).banda:-campo.secao(0,eixo).banda;
    const margem=t+s*(campo.margem+.34+r(n+2)*1.54);
    const [x,y]=campo.aberto?[eixo,s===1?18.11+r(n+2)*1.31:-.11-r(n+2)*1.31]:
      campo.horizontal?[eixo,margem]:[margem,eixo];
    if(limiteVisualJardim(campo,x,y)<.27||campo.classe(x,y)==="trilha"||campo.classe(x,y)==="ponte"||
      bases.some(b=>Math.abs(x-b.x)<b.rx+.28&&Math.abs(y-b.y)<b.ry+.28))continue;
    const h=Math.min(baseSolidaJardim(campo,x,y),baseSolidaJardim(campo,x+.085,y+.055),baseSolidaJardim(campo,x-.085,y-.055));
    const w=.055+r(n+3)*.16;
    pecas.push({forma:i%5===0?"bloco":"copa",x,y,base:h-.031,w,d:w*(.48+r(n+4)*.64),
      h:.049+r(n+5)*.058,giro:r(n+7)*Math.PI,cor:i%5===0?"#786551":["#d4c3a4","#a99e83","#5d7269","#b7a58e"][i%4]});
  }
  if(!campo.aberto)for(let i=0;i<22;i++){
    const n=80161+i*17,t=1.1+(campo.horizontal?25.9:15.5)*r(n),s=r(n+3)<.5?1:-1;
    const margem=campo.margem+.73+r(n+1)*1.5;
    const k=campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda;
    const centro:P=campo.horizontal?[t,k+s*margem]:[k+s*margem,t];
    const a=r(n+9)*Math.PI,largura=.42+r(n+5)*.73;
    const pontos=[-.5,.5].map(f=>[centro[0]+Math.cos(a)*largura*f,centro[1]+Math.sin(a)*largura*f] as P);
    if([centro,...pontos].some(([x,y])=>limiteVisualJardim(campo,x,y)<.34||campo.secao(x,y).ponte<2.50||
      !["terra","borda"].includes(campo.classe(x,y))||bases.some(b=>Math.abs(x-b.x)<b.rx+.38&&Math.abs(y-b.y)<b.ry+.40)))continue;
    const chao=([x,y]:P)=>baseSolidaJardim(campo,x,y);
    const [a0,a1]=pontos;
    vigas.push({de:[...a0,chao(a0)+.019],ate:[...a1,chao(a1)+.021],largura:.039+r(n+7)*.044,
      espessura:.073,cor:["#645a49","#9c896e","#8e7a60"][i%3]});
  }
  return {bases,pecas,vigas};
}

export function travessiasCosta(campo:CampoPartidaWilddraw){
  if(campo.aberto)return [];
  const pecas:ObjetoCampo[]=[];
  for(const [i,centro] of campo.pontes.entries()){
    // Cada tábua segue a linha curva da margem, não um retângulo no vazio.
    const ponto=(u:number,v:number):P=>{
      const t=centro+u,k=campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda;
      return campo.horizontal?[t,k+v]:[k+v,t];
    };
    const n=Math.ceil((campo.margem+.22)/.265);
    for(let j=-n;j<=n;j++){
      const r=campo.acaso(79302+i*64+j),v=.265*j;
      for(let k=-2;k<=2;k++){
        const u=k*.696,[x,y]=ponto(u,v);
        const h=Math.min(...[-.345,0,.345].flatMap(dx=>[-.136,.136].map(dy=>campo.altura(...ponto(u+dx,v+dy)))));
        pecas.push({forma:"bloco",x,y,base:h-.046,w:campo.horizontal?.711:.266,d:campo.horizontal?.266:.711,
          h:.124,cor:["#746553","#80705b","#897963","#796953","#84725b"][Math.floor(campo.acaso(78404+i*218+(j+n)*5+k)*5)],giro:(r-.5)*.026});
      }
    }
  }
  return pecas;
}

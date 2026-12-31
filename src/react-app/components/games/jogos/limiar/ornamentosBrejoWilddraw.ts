import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";

const madeira=["#573d2c","#6c4f37","#745941","#7f6449","#624633"];
const bronze=["#94744d","#a78a5b","#85734c"], lodo="#4c5134";
export function passarelasBrejo(campo:CampoPartidaWilddraw){
  if(campo.aberto)return [];
  const pecas:ObjetoCampo[]=[];
  for(const [i,centro] of campo.pontes.entries()){
    const transversal=campo.horizontal?-campo.secao(centro,0).banda:-campo.secao(0,centro).banda;
    const ponto=(u:number,v:number)=>campo.horizontal?[centro+u,transversal+v]:[transversal+v,centro+u];
    for(let j=0;j<14;j++){
      const v=(j-6.5)*.306;
      const t=Math.max(campo.margem+.43,1.98);
      if(Math.abs(v)>t)continue;
      const acaso=campo.acaso(2640+i*70+j), deslocamento=(acaso-.5)*.099;
      const [x,y]=ponto(deslocamento,v);
      const apoio=Math.max(...[-1.87,-1,0,1,1.87].map(u=>{
        const [xx,yy]=ponto(u+deslocamento,v);return campo.altura(xx,yy);
      }));
      const comprimento=3.70+acaso*.16,largura=.282+acaso*.02;
      pecas.push({forma:"bloco",x,y,base:apoio-.036,w:campo.horizontal?comprimento:largura,
        d:campo.horizontal?largura:comprimento,h:.121+acaso*.026,cor:madeira[j%madeira.length],giro:deslocamento*.18});
      for(const lado of [-1,1]){
        const [xx,yy]=ponto(lado*1.62,v);
        pecas.push({forma:"cilindro",x:xx,y:yy,base:apoio+.074+acaso*.024,w:.045,d:.045,h:.023,cor:"#302d26"});
      }
    }
    // Longarinas abaixo do piso: a travessia encaixa no talude, sem grade na rota.
    for(const lado of [-1,1])for(let j=0;j<10;j++){
      const u=lado*1.83,v=(j-4.5)*.40;
      const [x,y]=ponto(u,v),h=campo.altura(x,y);
      pecas.push({forma:"bloco",x,y,base:h-.223,w:campo.horizontal?.16:.405,
        d:campo.horizontal?.405:.16,h:.251,cor:j%2?"#483724":"#4d3929"});
    }
  }
  return pecas;
}

export function oratoriosBrejo(campo:CampoPartidaWilddraw){
  const bases:{x:number;y:number;rx:number;ry:number}[]=[], pecas:ObjetoCampo[]=[];
  for(const [i, candidatos] of [[5.7,8.8,10.4],[21.6,23.6,25.1],[8.4,5.1,10.9],[22.1,25.1,19.9]].entries()){
    const y=(i<2?-1.54:19.55)+(campo.acaso(60130+i)-.5)*.36,lado=i<2?1:-1;
    const rx=i%2===0?1.96:1.37,ry=.79,j=Math.floor(campo.acaso(44905+i)*3);
    const p=[candidatos[j],...candidatos].find(x=>[-rx,0,rx].every(dx=>[-ry,0,ry].every(dy=>
      limiteVisualJardim(campo,x+dx,y+dy)>.24)));
    if(p===undefined)continue;
    const x=p;
    bases.push({x,y,rx,ry});
    const cotas=[-rx,0,rx].flatMap(dx=>[-ry,0,ry].map(dy=>baseSolidaJardim(campo,x+dx,y+dy)));
    const fundo=Math.min(...cotas)-.06,apoio=Math.max(...cotas)+.095;
    const add=(forma:ObjetoCampo["forma"],u:number,v:number,h0:number,w:number,d:number,h:number,cor:string,giro=0,inclinar=0)=>
      pecas.push({forma,x:x+u,y:y+v,base:h0,w,d,h,cor,giro,inclinar});
    add("bloco",0,0,fundo,rx*1.98,ry*1.98,apoio-fundo, lodo);
    for(let j=0;j<8;j++)add("bloco",(j-3.5)*rx*.237,0,apoio-.012,rx*.216,ry*1.85,.084,madeira[(j+i)%5],(campo.acaso(980+i*30+j)-.5)*.10);
    const alturaViga=i%2===0?1.53:1.15,viga=apoio+alturaViga;
    for(const s of [-1,1])for(const zz of [-.51,.46]){
      const u=s*rx*.75;
      add("bloco",u,zz,apoio-.09,.28,.30,.26,"#686653",zz*.15);
      add("cilindro",u,zz,apoio+.12,.124,.128,alturaViga-.084,madeira[(i+2)%5],0,s*.025);
      add("bloco",u-s*.21,zz,viga-.34,.39,.085,.104,madeira[0],0,s*.76);
    }
    for(const z of [-.51,.46])add("bloco",0,z,viga-.02,rx*1.76,.125,.15,madeira[0],.012);
    for(let j=0;j<8;j++){
      if(i%2===1&&j>=6)continue;
      const x=(j-3.5)*rx*.244;
      add("bloco",x,.015,viga+.09,rx*.234,1.36,.09,j%3?madeira[1]:lodo,(j-3)*.023);
    }
    for(let j=0;j<(i%2===0?3:1);j++){
      const dx=i%2===0?(j-1)*.76:0, cor=bronze[j],medida=j===1?.50:.38,beiral=viga-(j===1?.79:.61);
      add("cilindro",dx,lado*.61,beiral+.09,.06,.066,viga-beiral-.008,madeira[0]);
      // Borda, saia e coroa do sino assentadas no mesmo eixo.
      add("cilindro",dx,lado*.58,beiral,medida,medida,.075,cor);
      add("cone",dx,lado*.58,beiral+.04,medida*.91,medida*.91,.32, cor);
      add("copa",dx,lado*.58,beiral-.071,.120,.11,.14,"#534b36");
    }
  }
  return {bases,pecas};
}

export function taboasBrejo(campo:CampoPartidaWilddraw){
  if(campo.aberto)return [];
  const a=campo.acaso,mudas:{x:number;y:number;h:number;altura:number;giro:number}[]=[];
  for(let i=0;i<37;i++){
    const t=.83+i*.72+(a(64900+i)-.5)*.6;
    const centro=campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda;
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const n=4400+i*8+j+s*17,u=t+(a(n)-.5)*.44;
      const v=centro+s*(campo.margem+.13+a(n+3)*.59);
      const [x,y]=campo.horizontal?[u,v]:[v,u];
      const secao=campo.secao(x,y);
      if(secao.ponte<2.41||Math.abs(secao.banda)<campo.margem+.10||campo.classe(x,y)==="trilha")continue;
      mudas.push({x,y,h:baseSolidaJardim(campo,x,y)-.026,altura:.29+a(n+5)*.47,giro:a(n+44)*Math.PI*2});
    }
  }
  return mudas;
}

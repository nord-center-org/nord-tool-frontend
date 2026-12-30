import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw";

export type FormaCampo="bloco"|"cilindro"|"copa"|"cristal"|"cone"|"aro";
export type ObjetoCampo={forma:FormaCampo;x:number;y:number;base:number;w:number;d:number;h:number;cor:string;giro?:number;inclinar?:number;luz?:true};
export const BASE_PAISAGEM_WILDDRAW=-.86;
export function baseFirmeWilddraw(campo:CampoPartidaWilddraw,x:number,y:number){
  const classe=campo.classe(x,y);
  if(classe==="agua"||classe==="borda"&&!campo.aberto&&Math.abs(campo.secao(x,y).banda)<campo.margem+.26)return undefined;
  return classe==="borda"?BASE_PAISAGEM_WILDDRAW:campo.altura(x,y);
}

// Cada conjunto tem uma silhueta própria. As peças superiores medem a altura
// a partir da base das de baixo; não são posicionadas em alturas absolutas.
export function marcosCampoWilddraw(campo:CampoPartidaWilddraw):ObjetoCampo[]{
  const p=campo.perfil,r=campo.acaso,saida:ObjetoCampo[]=[];
  const madeira="#735041",metal="#555b69",folha=p.folhas[1],marfim="#d8c6a5";
  const x0=campo.horizontal?14:campo.secao(14,0).banda>0?22:6;
  const y=-1.36-r(82403)*.25,desvio=(r(82401)-.5)*1.30;
  const x=[x0+desvio,14+desvio,6+desvio,22+desvio].find(xx=>
    [-2.6,-1.5,0,1.5,2.6].every(dx=>baseFirmeWilddraw(campo,xx+dx,y)!==undefined))??x0;
  const base=baseFirmeWilddraw(campo,x,y)??BASE_PAISAGEM_WILDDRAW;
  const põe=(forma:FormaCampo,xx:number,yy:number,z:number,w:number,d:number,h:number,cor=p.pedra,giro=0,inclinar=0,luz?:true)=>
    saida.push({forma,x:x+xx,y:y+yy,base:base+z,w,d,h,cor,giro,inclinar,luz});
  const bloco=(xx:number,yy:number,z:number,w:number,d:number,h:number,cor=p.pedra,giro=0)=>põe("bloco",xx,yy,z,w,d,h,cor,giro);
  const col=(xx:number,yy:number,z:number,w:number,h:number,cor=p.pedra)=>põe("cilindro",xx,yy,z,w,w,h,cor);
  const fundação=(w:number,d=1.55,h=.30)=>bloco(0,0,0,w,d,h,p.mort);
  const arco=(xx:number,yy:number,z:number,r0:number,cor=p.pedra)=>{
    for(const s of [-1,1]) for(let j=0;j<4;j++)bloco(xx+s*r0,yy,z+j*.19,.42,.46,.19,cor);
    for(let i=0;i<=12;i++){
      const t=i*Math.PI/12;
      bloco(xx+Math.cos(t)*r0,yy,z+.73+Math.sin(t)*(.58+r0*.16),.34,.42,.22,cor,-t);
    }
  };
  switch(p.marco){
    case "arcada":
      fundação(4.9);arco(-1.15,0,.30,.70);arco(1.15,0,.30,.70);
      for(let i=0;i<7;i++)põe("copa",-2.25+i*.71,.50,.24,.51,.46,.28,i%2?folha:p.folhas[0]);
      break;
    case "estufa":
      fundação(5.2,2.20);
      for(const s of [-1,1]){for(const a of [-1.8,-.6,.6,1.8])col(a,s*.81,.30,.15,1.38,metal);bloco(0,s*.81,1.68,4.1,.18,.18,metal);}
      for(let i=0;i<9;i++){
        const xx=-1.9+i*.47;
        bloco(xx,0,.30,.37,1.55,.15,"#78919a");
        põe("cristal",xx,0,1.64,.47,1.88,.57,i%2?p.agua:p.brilho,0,0);
        if(i%2)col(xx,.15,.45,.29,.42,p.folhas[1]);
      }
      col(0,0,.30,.18,1.42,metal);bloco(0,0,1.73,4.35,.24,.13,p.pedra);
      break;
    case "obeliscos":
      fundação(5.0);
      for(let i=-2;i<=2;i++){
        const xx=i*.95,h=1.1+(2-Math.abs(i))*.37;
        bloco(xx,0,.30,.7,.72,.19,p.mort);
        bloco(xx,0,.49,.5,.53,h,p.pedra,.12*i);
        põe("cristal",xx,0,.49+h,.44,.44,.44,p.brilho,0,0,true);
      }
      break;
    case "sinos":
      fundação(5.1,1.9,.24);
      for(let j=-2;j<=2;j++)bloco(j*.87,0,.24,.84,1.94,.11,madeira);
      for(const s of [-1,1]){bloco(s*1.68,0,.35,.23,.29,1.78,madeira);col(s*2.28,.65,.35,.15,.93,p.folhas[0]);}
      bloco(0,0,2.07,3.70,.38,.27,madeira);
      for(const a of [-1,0,1]){
        const h=a===0?.66:.46;
        col(a,0,2.07-h,.08,h,metal);põe("cone",a,0,2.07-h-.41,.53,.54,.48,p.luz);
      }
      break;
    case "nau":
      fundação(5.7,2.1,.20);
      for(let j=-4;j<=4;j++){
        const largura=1.82-Math.abs(j)*.23;
        bloco(j*.60,0,.20,.64,largura,.20,madeira);
        for(const s of [-1,1])bloco(j*.60,s*largura*.45,.4,.64,.13,.45+Math.abs(j)*.077,"#543b33");
      }
      col(.30,0,.40,.16,2.7,"#4a3633");bloco(.3,0,2.13,2.6,.12,.13,madeira);
      bloco(.40,0,1.46,.87,.09,.68,"#c3b290",.11);
      break;
    case "mina":
      fundação(5.7,2.4,.20);arco(-.65,-.30,.20,.95,p.mort);
      for(let i=-3;i<=3;i++){bloco(.08,i*.26,.20,1.45,.16,.08,madeira);}
      for(const s of [-1,1])bloco(s*.46,.35,.28,.072,2.06,.07,metal);
      bloco(.36,.70,.41,1.14,.59,.30,metal);
      for(const s of [-1,1]){ col(s*.48,.70,.22,.21,.30,p.mort);põe("cristal",s*1.45,.26,.20,.7,.64,.59,p.luz,.3,.19,true);}
      break;
    case "arcoSal":
      fundação(5.7,2.0,.32);
      arco(0,0,.32,1.40,p.pedra);
      for(let j=-3;j<=3;j++){if(j) põe("cristal",j*.71,.54,.31,.38,.39,.35+Math.abs(j)*.12,"#f3e1d5",j,.12*j);}
      break;
    case "caldeira":
      fundação(5.6,1.86,.30);
      for(const s of [-1,1]){
        col(s*1.12,0,.30,1.41,.93,"#85705e");põe("copa",s*1.12,0,1.11,1.42,1.37,.56,"#88765e");
        col(s*1.12,0,1.60,.38,.69,metal);põe("aro",s*1.46,.68,.60,.35,.12,.36,p.luz);
      }
      bloco(0,0,.75,2.1,.21,.25,metal);bloco(0,.35,.42,.84,.49,.51,p.mort);
      break;
    case "vidro":
      fundação(5.5,2.1,.24);
      for(let j=0;j<11;j++){
        const a=(j-5)*.43,altura=.55+(5-Math.abs(j-5))*.27;
        põe("cristal",a,j%2*.32,.20,.42+j%3*.16,.44,altura,j%3===0?p.brilho:p.agua,.28*j,.12*(j-5));
      }
      break;
    case "torreCinza":
      fundação(5.5,2.2,.28);
      for(let k=0;k<7;k++)for(let j=0;j<10;j++){
        if(k>3&&j>6) continue;
        const t=j*Math.PI/5;
        bloco(-.6+Math.cos(t)*.76,Math.sin(t)*.65,.28+k*.23,.56,.49,.23,p.pedra,t);
      }
      for(let j=0;j<7;j++)põe("copa",.45+j*.26,.4,.20,.53,.57,.21,p.folhas[j%3],j*.25);
      break;
    case "elevador":
      fundação(6,2.2,.30);
      for(const s of [-1,1]){bloco(s*1.7,.12,.30,.26,.38,2.45,madeira);bloco(s*1.7,-.59,.30,.19,.31,1.95,madeira);}
      bloco(0,.10,2.75,3.80,.43,.26,madeira);
      for(const s of [-1,1]){col(s*.73,0,1.20,.11,1.57,metal);bloco(s*.73,0,.30,.15,.18,.9,madeira);}
      bloco(0,.06,1.20,2.13,1.08,.16,madeira);põe("aro",0,-.12,2.40,.61,.21,.60,p.luz);
      break;
    case "estantes":
      fundação(5.7,2.1,.29);
      for(const s of [-1,1]){
        for(const a of [-.67,.67])bloco(s*1.28+a,.02,.29,.14,.52,1.59,madeira);
        for(let linha=0;linha<3;linha++){
          const z=.29+linha*.51;bloco(s*1.28,.02,z,1.50,.53,.12,madeira);
          for(let l=0;l<8;l++)bloco(s*1.28+(l-3.5)*.14,-.032,z+.12,.11,.29,.28+.09*r(330+l),[p.luz,p.folhas[0],"#85495b","#a4754f"][l%4]);
        }
      }
      break;
    case "fungos":
      for(let i=0;i<8;i++){
        const xx=(i-3.5)*.66,yy=(i%3-1)*.29,h=.44+r(34+i)*1.0,c=.68+h*.38;
        col(xx,yy,0,.15+h*.10,h,p.pedra);põe("copa",xx,yy,h*.87,c,c,.32+h*.17,p.folhas[i%3]);
        põe("copa",xx,yy,h+.18,.22,.24,.09,p.luz,0,0,true);
      }
      break;
    case "raizes":
      fundação(5.7,2.0,.23);
      for(const s of [-1,1]){col(s*2.1,0,.23,.72,1.96,p.mort);põe("copa",s*2.1,0,1.68,1.67,1.31,.66,p.pedra);}
      bloco(0,0,2.02,4.75,.77,.38,p.pedra);
      for(let i=0;i<13;i++){
        const xx=-2+i*.34,h=.32+r(i+831)*1.15;
        põe("cone",xx,.08,2.01-h,.25,.23,h,p.folhas[i%3],0,Math.PI);
      }
      for(let i=0;i<6;i++)põe("copa",-1.65+i*.65,0,2.27,.88,.78,.48,folha);
      break;
    case "bastilha":
      fundação(5.35,2.2,.30);
      for(const s of [-1,1]){
        const h=1.61+(s+1)*.17;
        bloco(s*1.20,0,.30,1.25,1.22,h,p.mort);bloco(s*1.20,0,.30+h,1.47,1.43,.18,p.pedra);
        for(let j=-1;j<=1;j++)bloco(s*1.2+j*.44,.45,.48+h,.26,.32,.25,p.mort);
        col(s*1.2,0,.48+h,.095,.84,metal);põe("cristal",s*1.2,0,1.32+h,.21,.21,.27,p.luz,0,0,true);
      }
      break;
    case "coral":
      for(let i=0;i<9;i++){
        const xx=(i-4)*.58,yy=.22*Math.sin(i*2),h=.28+.68*r(112+i),cor=p.folhas[i%3];
        põe("copa",xx,yy,0,.57,.65,.29,p.pedra);
        col(xx,yy,.13,.26,h,cor);
        for(const s of [-1,1])põe("cilindro",xx+s*.13,yy,.23,.13,.14,h*.84,cor,0,s*.57);
        põe("copa",xx,yy,.13+h,.40,.35,.28,p.luz);
      }
      break;
    case "espelhos":
      fundação(5.6,2.0,.30);
      for(let j=-1;j<=1;j++){
        const xx=j*1.65,h=j===0?1.54:1.27,w=j===0?1.23:1.04;
        bloco(xx,.02,.30,w+.40,.77,.19,p.mort);
        bloco(xx,0,.49,w,.21,h,"#b69057");
        bloco(xx,-.12,.56,w-.22,.12,h-.17,"#aebdd4");
        põe("cristal",xx,-.19,.56+h-.21,.19,.08,.25,p.luz,0,0,true);
      }
      break;
    case "pomar":
      fundação(5.7,1.90,.25);
      for(let i=0;i<5;i++){
        const xx=(i-2)*1.02,h=.65+.52*r(4510+i),yy=i%2*.08;
        col(xx,yy,.25,.17,h,madeira);
        põe("copa",xx,yy,.25+h*.72,.91,.81,.57,p.folhas[i%3]);
        for(let j=0;j<4;j++)põe("copa",xx+(j-1.5)*.17,yy-.22,.32+h*.73,.18,.18,.19,j%2?"#d0a949":"#ac6262");
      }
      break;
    case "ossadas":
      for(let i=0;i<7;i++){
        const xx=(i-3)*.56;bloco(xx,.25,0,.58,.47,.25,marfim);
        for(const s of [-1,1]){
          const yy=s*(.38+i%2*.058);
          for(let j=0;j<5;j++)põe("copa",xx,yy+s*Math.sin(j*.48)*.31,j*.19,.25,.29,.32,marfim,0,s*.36);
        }
      }
      põe("copa",2.04,0,.02,1.34,.91,.79,marfim);
      for(const s of [-1,1])põe("aro",2.04+s*.27,-.39,.33,.22,.16,.22,p.mort);
      break;
    case "cratera":
      for(let i=0;i<10;i++){
        const xx=(i-4.5)*.52,yy=(i%3-1)*.34,h=.43+.91*r(3790+i);
        col(xx,yy,0,.63,h,p.mort);
        põe("cristal",xx,yy,.5*h,.29,.33,.52*h,p.brilho,0,0,true);
      }
      break;
  }
  return saida;
}

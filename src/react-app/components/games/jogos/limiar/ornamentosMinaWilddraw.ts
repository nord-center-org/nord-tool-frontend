import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";

const pal={basalto:"#4d3e34",cascalho:"#79644c",fossil:"#bd996d",carvao:"#29241f",
  madeira:"#684c37",madeiraClara:"#8e6848",ferro:"#57514a",cobre:"#a37748",ambar:"#ffb74e",resina:"#cc7024"};
const modelos=["boca-de-galeria","guincho-de-poco","lavador-de-resina"] as const;
type MarcoMina=(typeof modelos)[number];

export function marcosMina(campo:CampoPartidaWilddraw){
  const a=campo.acaso,pecas:ObjetoCampo[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:MarcoMina}[]=[];
  const inicial=Math.floor(a(91020)*modelos.length);
  for(const [i,y0] of [-1.86,19.86].entries()){
    const n=91030+i*127,tipo=modelos[(inicial+i)%modelos.length],s=i===0?1:-1;
    const rx=tipo==="boca-de-galeria"?2.55:tipo==="guincho-de-poco"?1.37:2.85,ry=1.37;
    let y=y0+(a(n)-.5)*.25;
    const alvos=[6.2,10.5,13.7,18.4,22.8].map(x=>x+(a(n+3)-.5)*.81),inicio=Math.floor(a(n+1)*alvos.length);
    const ordem=alvos.slice(inicio).concat(alvos.slice(0,inicio));
    const solo=(x:number)=>[-rx,-rx*.5,0,rx*.5,rx].every(u=>[-ry,-ry*.5,0,ry*.5,ry].every(v=>
      (s===1?y+v<0:y+v>18)&&limiteVisualJardim(campo,x+u,y+v)>.23));
    let x=ordem.find(solo);
    if(x===undefined){y-=s*.8;x=ordem.find(solo);}
    if(x===undefined)continue;
    bases.push({x,y,rx,ry,tipo});
    const h=(u:number,v:number)=>baseSolidaJardim(campo,x+u,y+v*s);
    const suporte=(u:number,v:number,w:number,d:number)=>Math.min(h(u,v),h(u-w/2,v-d/2),h(u+w/2,v+d/2),
      h(u+w/2,v-d/2),h(u-w/2,v+d/2));
    const chao=Math.max(h(0,0),h(rx*.85,0),h(-rx*.85,0),h(0,-.9),h(0,.9));
    const por=(forma:ObjetoCampo["forma"],u:number,v:number,base:number,w:number,d:number,altura:number,cor:string,giro=0,inclinar=0,luz?:true)=>
      pecas.push({forma,x:x+u,y:y+v*s,base,w,d,h:altura,cor,giro:giro*s,inclinar,luz});
    const b=(u:number,v:number,z:number,w:number,d:number,altura:number,cor:string,giro=0,inclinar=0)=>
      por("bloco",u,v,z,w,d,altura,cor,giro,inclinar);
    const lamp=(u:number,v:number,base:number)=>{
      por("cilindro",u,v,base,.23,.23,.075,pal.ferro);
      por("cilindro",u,v,base+.075,.144,.144,.18,pal.ambar,0,0,true);
      for(const dx of [-.076,.076])for(const dy of [-.063,.063])b(u+dx,v+dy,base+.055,.026,.025,.22,pal.ferro);
      por("cone",u,v,base+.264,.23,.23,.092,pal.ferro);
    };
    const pilar=(u:number,v:number,topo:number)=>{
      const apoio=suporte(u,v,.42,.46)-.055;
      b(u,v,apoio,.42,.46,Math.max(.15,chao-apoio+.105),pal.cascalho,.05);
      b(u,v,chao+.074,.25,.28,topo-chao-.073,pal.madeira,.028);
      b(u,v,topo-.16,.30,.31,.075,pal.ferro);
    };
    if(tipo==="boca-de-galeria"){
      const H=chao+1.25+a(n+12)*.35,L=1.30+a(n+14)*.30;
      const z=suporte(0,-.58,4.52,1.16)-.075;
      b(0,-.74,z,2.22,.85,chao-z+1.08,"#645144");
      for(const u of [-1.59,1.59])for(let j=0;j<4;j++){
        const xx=u+(a(n+17+j+(u>0?71:0))-.5)*.37;
        por("copa",xx,-.26+j*.036,z+j*.26,.92,.98,.50+a(n+27+j)*.16,j%2?pal.basalto:pal.cascalho,j*.86,.18);
      }
      b(0,.062,chao-.06,L*1.66,.085,H-chao-.23,pal.carvao);
      for(const u of [-L*.64,L*.64]){
        pilar(u,.27,H);
        b(u*1.19,.28,chao+.98,.57,.22,.13,pal.madeiraClara,0,u>0?-.67:.67);
        lamp(u,.475,chao+.66);
      }
      b(0,.28,H-.085,L*1.81,.31,.207,pal.madeiraClara);
      for(let j=0;j<11;j++){
        const u=(j-5)*.416,v=-.58+(a(n+29+j)-.5)*.45;
        const base=suporte(u,v,.55,.66)-.099;
        por("copa",u,v,base,.58+a(n+40+j)*.25,.79,chao-base+.81+a(n+22+j)*.61,
          j%3===0?pal.cascalho:pal.basalto,j*.77,0);
        if(j%3===0)por("cristal",u,v+.26,chao+.65,.19,.17,.23+a(n+j)*.22,j%2?pal.resina:pal.ambar,j,.24,true);
      }
      for(let j=0;j<5;j++)b(0,.42+j*.168,h(0,.42+j*.168)-.039,.92,.139,.08,pal.madeira);
    }else if(tipo==="guincho-de-poco"){
      const H=chao+1.92+a(n+12)*.33;
      for(let j=0;j<12;j++){
        const ang=j*Math.PI/6,u=Math.cos(ang)*.75,v=Math.sin(ang)*.71,apoio=h(u,v)-.065;
        b(u,v,apoio,.43,.345,chao-apoio+.16,j%2?pal.cascalho:pal.fossil,-ang);
      }
      b(0,0,h(0,0)-.04,1.05,1.02,.049,pal.carvao);
      for(const u of [-1,1]){
        pilar(u,-.21,H);
        b(u*.86,.23,chao+.26,.24,.81,.125,pal.madeira,0,u>0?.85:-.85);
      }
      b(0,-.22,H-.048,2.28,.31,.19,pal.madeiraClara);
      por("aro",0,-.017,H-.79,1.05,1.05,.91,pal.cobre,.02);
      b(0,0,H-.36,.744,.11,.07,pal.ferro);
      b(0,.025,H-.68,.075,.067,.63,pal.madeiraClara);
      b(.17,.27,chao+.08,.056,.055,H-chao-.59,pal.cobre);
      lamp(.93,.005,H-.56);
    }else{
      const elevado=chao+.84+a(n+14)*.25;
      for(const u of [-2.24,-.64,1.29,2.08])pilar(u,-.44,elevado);
      for(const u of [-1.86,-.23,1.93])pilar(u,.55,elevado-.17);
      for(let j=0;j<14;j++){
        if(j>9&&a(n+34+j)<.27)continue;
        b((j-6.5)*.338,.03,elevado-.14,.322,1.16,.12,j%3?pal.madeira:pal.madeiraClara);
      }
      b(-.32,-.34,elevado+.05,1.58,.76,.25,pal.ferro);
      for(const u of [-.96,.34])b(u,-.34,elevado+.23,.29,.83,.31,pal.madeiraClara,0,u>0?-.18:.18);
      for(let j=0;j<7;j++){
        const xx=(j-3)*.17;
        por("cristal",xx,-.32,elevado+.19,.21,.35,.19+a(n+50+j)*.28,j%3?pal.resina:pal.ambar,.63*j,.24,true);
      }
      for(let j=0;j<7;j++){
        const u=1.08+j*.24;
        b(u,.33,elevado-.32-j*.055,.27,.58,.10,pal.madeiraClara,.02);
      }
      for(const u of [1.84,2.05,2.30,2.54]){
        const z=h(u,.66)-.034;
        por("copa",u,.66,z,.41,.54,.15,pal.basalto);
        por("cristal",u,.74,z+.065,.16,.23,.21,pal.ambar,u,.24,true);
      }
      lamp(-1.91,.57,elevado-.10);
      // Vagonete vazio: réplica cenográfica que remete ao Vagão Mímico.
      const carro=-1.46,via=.93,cotaCarro=suporte(carro,via,1.12,.63);
      for(const u of [-.31,.31])for(const v of [-.25,.25]){
        por("cilindro",carro+u,via+v,cotaCarro-.04,.32,.11,.14,pal.ferro,Math.PI/2,Math.PI/2);
      }
      b(carro,via,cotaCarro+.11,1.03,.62,.10,pal.ferro);
      for(const v of [-.26,.26])b(carro,via+v,cotaCarro+.18,1.01,.10,.28,pal.madeiraClara);
      for(const u of [-.46,.46])b(carro+u,via,cotaCarro+.18,.11,.62,.29,pal.madeiraClara);
      for(const u of [-.31,.31])for(const v of [-.316,.316])b(carro+u,via+v,cotaCarro+.178,.067,.046,.305,pal.ferro);

    }
  }

  // Veios curvos de resina na beirada do corte e inclusões bem baixas no piso seco.
  for(let i=0;i<36;i++){
    const n=93550+i*39,t=1.5+a(n)*(campo.horizontal?24.9:15.2),s=i%2?1:-1;
    const eixo=campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda;
    const margem=eixo+s*(campo.margem+.20+a(n+1)*.49);
    const [x,y]=campo.aberto?[t,s===1?17.41:-.55]:campo.horizontal?[t,margem]:[margem,t];
    if(limiteVisualJardim(campo,x,y)<.15||(!campo.aberto&&campo.secao(x,y).ponte<2.5)||
      bases.some(m=>Math.abs(m.x-x)<m.rx+.35&&Math.abs(m.y-y)<m.ry+.28))continue;
    for(let j=0;j<5;j++){
      const x1=x+(a(n+2+j)-.5)*.71,y1=y+(a(n+10+j)-.5)*.54;
      if(limiteVisualJardim(campo,x1,y1)<.10||(!campo.aberto&&campo.secao(x1,y1).ponte<2.47)||
        campo.obstaculos.some(o=>Math.hypot(x1-o.x,y1-o.y)<o.r+.32))continue;
      const h=Math.min(baseSolidaJardim(campo,x1,y1),baseSolidaJardim(campo,x1+.09,y1-.06),baseSolidaJardim(campo,x1-.09,y1+.06));
      const longe=x1<0||x1>28||y1<0||y1>18;
      pecas.push({forma:"cristal",x:x1,y:y1,base:h-.055,w:.09+a(n+21+j)*.16,d:.13+a(n+15+j)*.19,
        h:.11+a(n+30+j)*(longe?.37:.095),cor:j%3===0?pal.ambar:pal.resina,
        giro:a(n+23+j)*Math.PI,inclinar:(j-2)*.26,luz:j%3===0?true:undefined});
    }
  }
  return {bases,pecas};
}

export function trilhosMina(campo:CampoPartidaWilddraw){
  const a=campo.acaso,pecas:ObjetoCampo[]=[];
  const traçado=(t:number)=>campo.aberto?8.6+1.56*Math.sin(t*.22+a(94201)*6):
    (campo.horizontal?-campo.secao(t,0).banda:-campo.secao(0,t).banda)+
    (a(94201)<.5?-1:1)*(campo.margem+1.24+Math.sin(t*.25+a(94204)*6)*.32);
  const p=(t:number,d=0):[number,number]=>campo.horizontal||campo.aberto?[t,traçado(t)+d]:[traçado(t)+d,t];
  for(let i=0;i<(campo.horizontal||campo.aberto?66:41);i++){
    const t=1.10+i*.392,n=94221+i*13;
    if(a(n)<.065||Math.sin(t*.81+a(94207)*5)<-.82)continue;
    const [x,y]=p(t),piso=campo.solo(x,y,.61);
    if(piso===undefined||![-.49,.49].every(d=>campo.solo(...p(t,d),.1)!==undefined))continue;
    const apoio=Math.min(piso,campo.altura(...p(t,-.44)),campo.altura(...p(t,.44)));
    const [nx,ny]=p(t+.392),giro=-Math.atan2(ny-y,nx-x);
    pecas.push({forma:"bloco",x,y,base:apoio-.058,w:.20,d:.95,h:.101,giro:giro+(a(n+1)-.5)*.19,
      cor:a(n+2)<.48?pal.madeira:pal.madeiraClara});
    for(const d of [-.31,.31]){
      const [rx,ry]=p(t+.196,d),[ax,ay]=p(t,d),[bx,by]=p(t+.392,d);
      const chão=campo.solo(rx,ry,.10),h0=campo.solo(ax,ay,.10),h1=campo.solo(bx,by,.10);
      if(chão===undefined||h0===undefined||h1===undefined)continue;
      pecas.push({forma:"bloco",x:rx,y:ry,base:Math.min(chão,h0,h1)-.016,
        w:Math.hypot(bx-ax,by-ay)+.014,d:.079,h:.094,cor:pal.ferro,giro:-Math.atan2(by-ay,bx-ax)});
    }
  }
  return pecas;
}

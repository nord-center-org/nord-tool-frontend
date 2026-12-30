import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

const formas=["ala-dos-tomos","arquivo-de-gavetas","prensa-enraizada"] as const;
const capas=["#694742","#795c42","#646645","#634e56","#94744a","#4c6061","#77614e"];
const escura="#453429",madeira="#705039",avelha="#95805a",papel="#d5bd8b",latao="#bc9455";
type P=[number,number,number];
type Caixa={x:number;y:number;h:number;w:number;d:number;t:number;cor:string;giro:number;tipo:"madeira"|"papel"|"ferro"|"luz"};
type Raiz={trajeto:P[];cor:string;raio:number};

export function acervoDaBiblioteca(c:CampoPartidaWilddraw){
  const a=c.acaso,caixas:Caixa[]=[],raizes:Raiz[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof formas[number]}[]=[];
  function caixa(x:number,y:number,h:number,w:number,d:number,t:number,cor:string,giro=0,tipo:Caixa["tipo"]="madeira"){
    caixas.push({x,y,h,w,d,t,cor,giro,tipo});
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=81102+i*399,tipo=formas[(Math.floor(a(81101)*3)+i)%3],rx=tipo==="ala-dos-tomos"?3.52:3.11,ry=1.30;
    const xs=[6.3,10,14,18,21.7],j=Math.floor(a(n)*xs.length);
    let lugar:{x:number;y:number}|undefined;
    for(const d of [1.39,2.33]){
      const y=(i?18:0)+lado*d;
      const x=xs.slice(j).concat(xs.slice(0,j)).map(x=>x+(a(n+8)-.5)*.64).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){lugar={x,y};break;}
    }
    if(!lugar)continue;
    const {x,y}=lugar,F=1;
    bases.push({x,y,rx,ry,tipo});
    const piso=(u:number,v:number)=>baseSolidaJardim(c,x+u,y+v*F);
    const z=Math.max(...[-.75,-.35,0,.35,.75].flatMap(u=>[-.66,0,.66].map(v=>piso(u*rx,v*ry))))+.064;
    const P=(u:number,v:number,h:number):P=>[x+u,y+v*F,z+h];
    const pc=(u:number,v:number,h:number,w:number,d:number,t:number,cor:string,g=0,k:Caixa["tipo"]="madeira")=>caixa(...P(u,v,h),w,d,t,cor,g*F,k);
    function pe(u:number,v:number,h:number){
      const b=piso(u,v)-z-.055,t=h-b;
      pc(u,v,b+t/2,.38,.38,t,escura);
      pc(u,v,b+.07,.49,.46,.17,"#71654f");
    }
    function livro(u:number,v:number,h:number,w:number,d:number,H:number,k:number,aberto=false){
      pc(u,v,h+H*.5,w,d,H-.023,papel,0,"papel");
      const tom=capas[((k%capas.length)+capas.length)%capas.length];
      pc(u,v,h+.011,w+.071,d+.05,.021,tom);
      pc(u,v,h+H-.011,w+.071,d+.05,.021,tom);
      if(!aberto)pc(u,v+d*.44,h+H*.50,w+.046,.047,H,tom);
      else pc(u,v+.021,h+H-.003,.032,d*.93,.017,"#8f7550",0,"papel");
    }
    function lanterna(u:number,v:number,h:number){
      const b=piso(u,v)-z;
      pc(u,v,b+.045,.34,.34,.15,escura);
      pc(u,v,(b+h)/2,.095,.097,h-b,escura);
      pc(u,v,h,.26,.24,.08,latao,0,"ferro");
      pc(u,v,h+.14,.165,.17,.222,"#f3ba63",0,"luz");
      pc(u,v,h+.267,.25,.24,.081,escura);
      for(const r of [-1,1])pc(u+r*.103,v,h+.14,.039,.081,.209,latao,0,"ferro");
    }
    if(tipo==="ala-dos-tomos"){
      // Três alas quebradas, de alturas diferentes; lombadas e lacunas seguem a semente.
      for(let j=0;j<3;j++){
        const u=(j-1)*1.96,v=.08+Math.abs(j-1)*.32,H=1.18+a(n+j+27)*.56;
        for(const s of [-1,1]){
          pe(u+s*.82,v,.09);
          pc(u+s*.82,v,H*.5,.17,.89,H,madeira);
        }
        pc(u,v-.34,H*.50,1.7,.16,H,escura);
        for(let k=0;k<=3;k++){
          const h=k*H/3;
          pc(u,v,h,1.79,.95,.091,k===3?avelha:madeira);
          if(k===3)continue;
          let borda=-.71;
          for(let b=0;b<8;b++){
            const w=.11+.10*a(n+j*31+k*45+b*7),incl=a(n+j*25+k*23+b)<.22;
            if(borda+w>=.77)break;
            if(!incl)livro(u+borda+w*.5,v+.23,h+.05,w,.43,H*.22+a(n+b+75)*.087,n+b+k+j);
            borda+=w+.037;
          }
        }
      }
      lanterna(-2.91,.85,.87);lanterna(2.82,.89,.69);
    }else if(tipo==="arquivo-de-gavetas"){
      for(let j=0;j<3;j++){
        const u=(j-1)*1.57,v=(j-1)*F*.25,H=1.17+a(n+61+j*13)*.49;
        for(const s of [-1,1])pe(u+s*.51,v,.11);
        pc(u,v,H*.5,1.35,.80,H,escura);
        pc(u,v,H+.025,1.44,.93,.091,avelha);
        for(let k=0;k<5;k++){
          const h=.117+(H-.14)*(k+.5)/5,ext=.10+(k===Math.floor(a(n+j+2)*5)?.19+a(n+j+16)*.32:0);
          for(const s of [-1,1]){
            const ux=u+s*.319;
            pc(ux,v+.39+ext*.50,h,.59,ext+.06,(H-.18)/5-.018,k%2?madeira:avelha);
            pc(ux,v+.42+ext,h+.011,.228,.024,.073,papel,0,"papel");
            pc(ux,v+.45+ext,h-.025,.121,.047,.031,latao,0,"ferro");
          }
        }
        if(j!==1)livro(u-.13,v,H+.078,.64,.50,.13,n+j);
      }
      lanterna(2.47,.58,.92);
    }else{
      const H=1.42+a(n+21)*.46;
      for(const s of [-1,1]){
        for(const t of [-1,1])pe(s*1.30,t*.56,H);
        for(const v of [-.55,.55])pc(s*1.30,v,H*.56,.27,.27,H*.93,madeira);
      }
      pc(0,0,H,2.99,1.49,.194,escura);
      pc(0,0,.36,2.77,1.39,.24,madeira);
      for(let k=0;k<3;k++)livro(.04*k,.11,.48+k*.13,1.28-.11*k,.78,.112,n+k,k===2);
      pc(0,.01,.91,1.62,1.0,.136,avelha);
      pc(0,.03,(H+.96)*.5,.156,.151,H-.91,latao,0,"ferro");
      pc(0,.03,H+.17,1.24,.13,.095,cobreDaMadeira(a(n)),.24,"ferro");
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const dx=s*(1.82+j*.27),dv=(j-1)*.44;
        const H0=piso(dx,dv)-z;
        raizes.push({raio:.05+.018*a(n+31+j),cor:j%2?"#655740":"#534833",trajeto:[
          P(s*1.20,.54,.56+.22*a(n+j)),P(s*1.39,.55,.23),P(dx*.87,dv*.69,H0+.105),P(dx,dv,H0-.056)]});
      }
      lanterna(-2.45,.68,.81);lanterna(2.43,.78,.58);
    }
  }

  const folhas:{x:number;y:number;h:number;giro:number;estado:number}[]=[];
  for(let i=0;i<145&&folhas.length<22;i++){
    const n=82716+i*13,x=1.2+25.6*a(n),y=1.2+15.6*a(n+1);
    if(c.classe(x,y)!=="terra"&&c.classe(x,y)!=="trilha")continue;
    const h=c.solo(x,y,.61);
    if(h===undefined||limiteVisualJardim(c,x,y)<.76||folhas.some(p=>Math.hypot(p.x-x,p.y-y)<1.91))continue;
    folhas.push({x,y,h,giro:a(n+3)*Math.PI*2,estado:a(n+6)});
  }

  for(const p of c.obstaculos){
    const h=pisoDosObstaculos(c,p.x,p.y),grande=p.r>.5,t=grande?6:3+p.i%3;
    for(let i=0;i<t;i++){
      const n=83131+p.i*31+i*7,giro=a(n)*.64-.32,w=grande?1.45-i*.12:.41-i*.037,d=grande?.88-i*.072:.36-i*.029;
      const y=p.y+(a(n+2)-.5)*.07,x=p.x+(a(n+4)-.5)*.09,z=h+.06+i*.066,cor=capas[(p.i+i)%capas.length];
      caixa(x,y,z,w,d,.064,papel,giro,"papel");
      caixa(x,y,z+.04,w+.046,d+.038,.023,cor,giro);
    }
  }
  return {caixas,raizes,bases,folhas};
}

function pisoDosObstaculos(c:CampoPartidaWilddraw,x:number,y:number){
  return Math.min(baseSolidaJardim(c,x,y),baseSolidaJardim(c,x-.17,y-.13),baseSolidaJardim(c,x+.17,y+.13))-.04;
}
const cobreDaMadeira=(a:number)=>a>.53?"#a57b4a":"#ab8a52";

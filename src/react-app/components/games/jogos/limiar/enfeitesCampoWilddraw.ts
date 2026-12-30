import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";
import { escolherMargens, compor, type ReceitaEnfeite } from "./acabamentosCampoWilddraw.ts";

import { estufaDeGeada } from "./ornamentosGeadaWilddraw.ts";

export type FamiliaEnfeite="estufa"|"obelisco"|"sino"|"costa"|"mina"|"sal"|"forja"|"vidro"|"cinzas"|"cobre"|"livros"|"esporos"|"raízes"|"torre"|"coral"|"espelhos"|"pomar"|"ossadas"|"vulcão";
const W="#614434",FERRO="#434e5a",OURO="#aa8253",OSSO="#ddd0af";
const b=(x:number,y:number,s:number,w:number,d:number,h:number,c:string,g=0):ReceitaEnfeite=>["bloco",x,y,s,w,d,h,c,g];
const t=(x:number,y:number,s:number,w:number,h:number,c:string,inc=0):ReceitaEnfeite=>["cilindro",x,y,s,w,w,h,c,0,inc];
const k=(x:number,y:number,s:number,w:number,d:number,h:number,c:string,inc=0,l?:true):ReceitaEnfeite=>["cristal",x,y,s,w,d,h,c,0,inc,l];
const g=(x:number,y:number,s:number,w:number,d:number,h:number,c:string):ReceitaEnfeite=>["copa",x,y,s,w,d,h,c];
const a=(x:number,y:number,s:number,w:number,h:number,c:string):ReceitaEnfeite=>["aro",x,y,s,w,.18,h,c];
const base=(w:number,d:number,c:string)=>b(0,0,0,w,d,.18,c);
const espelho=(x:number,h:number,w:number,luz:string):ReceitaEnfeite[]=>[
  b(x,0,0,w+.37,.72,.20,"#5b4759"),b(x,0,.15,w,.25,h,OURO),b(x,-.123,.27,w-.16,.075,h-.23,"#aebdcc"),k(x,-.16,h+.075,.24,.19,.26,luz,0,true),
];
const cada=(n:number,fn:(i:number)=>ReceitaEnfeite|ReceitaEnfeite[]):ReceitaEnfeite[]=>Array.from({length:n},(_,i)=>fn(i)).flatMap(x=>Array.isArray(x[0])?x as ReceitaEnfeite[]:[x as ReceitaEnfeite]);

function desenhar(familia:FamiliaEnfeite,i:number, p:CampoPartidaWilddraw["perfil"]):ReceitaEnfeite[]{
  const f=p.folhas,l=p.luz,pedra=p.pedra,mu=p.mort,cl=p.brilho;
  switch(familia){
    case "estufa": return []; // Composição assentada pelo próprio relevo abaixo.
    case "obelisco":
      return [base(3.5,1.30,mu),...cada(3,j=>{const x=(j-1)*1.25,h=j===1?1.43:.92;
        return [b(x,0,.18,.64,.68,.15,pedra),b(x,0,.33,.37,.39,h,mu),k(x,0,.33+h,.41,.42,.36,cl,0,true),
          b(x,-.211,.46,.065,.06,h*.68,l)];}),...cada(4,j=>k((j-1.5)*.79,-.56,.11,.11,.13,.19,l,0,true))];
    case "sino":
      return i===2?cada(7,j=>[b(j*.45-1.35,0,-.04,.44,.95,.14,W),t(j*.45-1.35,.41,-.16,.12,.39,pedra)])
        :[base(3.75,1.26,mu),t(-1.4,0,.08,.25,1.86,W),t(1.4,0,.08,.25,1.86,W),b(0,0,1.84,3.20,.33,.25,W),
          ...cada(3,j=>[t(j-.98,0,1.40,.083,.49,FERRO),["cone",j-.98,0,1.06,.56,.57,.47,OURO],t(j-.98,0,1.04,.08,.10,l)])];
    case "costa":
      return [base(3.9,1.1,mu),...cada(7,j=>[b((j-3)*.50,0,.12,.48,1.16-(j%3)*.12,.13,W),t((j-3)*.5,.46,-.09,.14,.39+j%2*.20,"#674a40")]),
        t(-.9,-.12,.12,.15,1.6,"#6e5040"),b(-.8,0,1.18,1.62,.11,.13,W),b(-.58,-.04,.64,.81,.06,.51,"#bcad8e",.10),
        ...cada(3,j=>g(j*.37-.37,.61,-.04,.22,.41,.16,pedra))];
    case "mina":
      return [base(3.75,1.4,mu),...cada(7,j=>b((j-3)*.49,0,.18,.27,1.10,.10,W)),
        ...cada(2,j=>b(0,(j-.5)*.68,.275,3.51,.075,.07,FERRO)),b(.2,0,.32,.91,.61,.32,FERRO),
        ...cada(4,j=>k(j*.16-.07,0,.58,.25,.39,.34,l,(j-2)*.17,true)),
        t(-1.43,.49,.18,.15,1.06,W),t(-1.43,-.49,.18,.15,1.06,W),b(-1.43,0,1.19,.16,1.24,.18,W)];
    case "sal":
      return cada(12,j=>{const x=(j-5.5)*.29,y=.36*Math.sin(j*.79);
        return [g(x,y,-.09,.63,.52,.23,pedra),k(x,y,.055,.32,.34,.37+(j%4)*.16,"#eaddd3",(j-6)*.08),k(x+.15,y-.22,.005,.14,.21,.23,l,.12)];});
    case "forja":
      return [base(3.8,1.70,mu),...cada(2,j=>{const x=(j-.5)*1.64;
        return [t(x,0,.18,.95,.66,"#7b6760"),g(x,0,.72,.97,.87,.29,"#9d7e67"),t(x,-.06,.88,.27,.61,FERRO),a(x,-.63,.44,.46,.46,OURO),
          b(x,-.65,.55,.20,.47,.18,FERRO)];}),b(0,0,.48,1.61,.21,.19,FERRO),k(0,-.38,.246,.18,.16,.21,l,0,true)];
    case "vidro":
      return cada(11,j=>{const x=(j-5)*.29,y=.31*Math.cos(j*.91),h=.44+(1-Math.abs(j-5)/7)*1.11;
        return [g(x,y,-.07,.53,.52,.18,pedra),k(x,y,-.04,.32+(j%3)*.065,.39,h,j%2?cl:p.agua,(j-5)*.09),k(x-.16,y+.18,-.04,.14,.19,h*.47,l,.13)];});
    case "cinzas":
      return [base(3.2,1.18,mu),...cada(5,j=>b(-.8,0,.17+j*.18,.69-(j===4?.23:0),.61,.19,pedra,j*.11)),
        ...cada(7,j=>[g(j*.28-.3,.35*Math.cos(j),.09,.40,.43,.16+(j%3)*.12,f[j%3]),k(j*.26-.25,.34,.13,.17,.16,.21,"#a95a4a",0,j%3===0?true:undefined)]),
        b(.57,.19,.13,1.18,.23,.22,"#a08e7e",.28)];
    case "cobre":
      return [base(3.55,1.57,mu),...cada(2,j=>[t((j-.5)*2.5,.48,.16,.22,1.71,W),t((j-.5)*2.5,-.39,.16,.21,1.46,W)]),
        b(0,.48,1.73,2.85,.22,.23,OURO),b(0,-.35,.73,2.03,.81,.12,W),a(0,.35,1.29,.55,.59,OURO),
        t(-.69,.10,.79,.09,.99,FERRO),t(.69,.10,.79,.09,.99,FERRO),...cada(4,j=>k((j-1.5)*.69,.63,-.04,.23,.24,.32,"#72a08b",.13))];
    case "livros":
      return [base(3.55,1.56,mu),...cada(2,j=>[b((j-.5)*2.68,.08,.18,.16,.53,1.44,W),
        b((j-.5)*2.48,-.38,.18,.18,.69,.65,pedra)]),...cada(3,j=>{
          const y=.18+j*.43;return [b(0,.08,y,2.77,.56,.13,W),...cada(12,k=>b(k*.20-1.11,.11,y+.13,.14,.34,.22+(k%3)*.044,[l,f[1],"#894d57",FERRO][k%4]))];
        }),b(0,-.43,.18,1.1,.49,.23,mu),g(1.23,-.22,.29,.45,.41,.39,f[0])];
    case "esporos":
      return cada(8,j=>{const x=(j-3.5)*.45,y=.35*Math.sin(j*.91),h=.43+(j%3)*.21;
        return [t(x,y,-.04,.13,h,pedra),g(x,y,h-.11,.65,.61,.27,f[j%3]),k(x,y,h+.09,.12,.14,.13,l,0,true)];});
    case "raízes":
      return [base(3.92,1.42,mu),...cada(2,j=>[t((j-.5)*2.74,0,.16,.57,1.57,mu),g((j-.5)*2.74,0,1.58,.91,.85,.31,pedra)]),
        b(0,0,1.59,3.6,.63,.31,pedra),...cada(10,j=>{const h=.32+(j%4)*.17;return ["cone",(j-4.5)*.34,.05,1.64-h,.26,.19,h,f[j%3],0,Math.PI];}),
        ...cada(4,j=>g((j-1.5)*.80,0,1.85,.90,.87,.44,f[j%3]))];
    case "torre":
      return [base(3.75,1.46,mu),...cada(2,j=>{const x=(j-.5)*2.14,h=1.07+j*.44;
        return [b(x,0,.16,1.1,.86,h,pedra),b(x,0,h+.16,1.24,1.01,.15,mu),t(x,0,h+.29,.11,.72,FERRO),
          k(x,0,h+.99,.21,.23,.28,cl,0,true),b(x,-.44,.38,.20,.065,.49,FERRO)];}),
        b(0,0,.18,1.06,.63,.51,mu)];
    case "coral":
      return cada(9,j=>{const x=(j-4)*.38,y=.20*Math.sin(j),h=.31+(j%3)*.23,c=f[j%3];
        return [g(x,y,-.05,.5,.46,.18,pedra),t(x,y,.02,.14,h,c),
          t(x-.11,y,.075,.11,h*.74,c,.53),t(x+.13,y,.075,.11,h*.74,c,-.50),g(x,y,h-.02,.25,.24,.13,l)];});
    case "espelhos":
      return [base(3.6,1.47,mu),...espelho(-1.14,.89,.74,l),...espelho(0,1.34,.84,l),...espelho(1.14,.89,.74,l),
        ...cada(7,j=>b((j-3)*.46,-.64,.16,.44,.27,.07,j%2?p.terra:l))];
    case "pomar":
      return [base(3.9,1.66,mu),...cada(5,j=>{const xx=(j-2)*.73,h=.54+(j%3)*.11,y=j%2*.16;
        return [t(xx,y,.14,.14,h,W),g(xx,y,.12+h*.76,.75,.64,.57,f[j%3]),
          ...cada(4,k=>g(xx+(k-1.5)*.119,y-.20,.23+h*.66,.12,.13,.14,k%2?"#caa348":"#c16c5d"))];}),
        ...cada(2,j=>[t((j-.5)*1.4,-.57,.16,.39,.20,"#856542"),g((j-.5)*1.4,-.57,.30,.31,.32,.19,"#dc9e57")])];
    case "ossadas":
      return [base(3.8,1.50,mu),...cada(6,j=>{const x=(j-2.5)*.53,h=.49+(5-j)*.069;return [
        b(x,0,.13,.44,.31,.17,OSSO),...cada(6,k=>g(x-.071,.54*Math.sin((k-2.5)*.40),.17+h*Math.cos((k-2.5)*.41),.20,.23,.30,OSSO)),
        t(x,-.49,.06,.19,.53,OSSO),t(x,.49,.06,.19,.53,OSSO)];}),
        g(1.38,-.14,.12,.83,.58,.47,OSSO),a(1.58,-.36,.33,.18,.16,mu)];
    case "vulcão":
      return cada(10,j=>{const x=(j-4.5)*.34,y=.19*Math.cos(j*.52),h=.37+(j%4)*.24;
        return [t(x,y,-.04,.40,h,mu),k(x,y,.22*h,.28,.31,.31*h,cl,.12,true),g(x,y,-.06,.44,.50,.17,f[j%3])];});
  }
}

export function enfeitesDaFamilia(campo:CampoPartidaWilddraw,familia:FamiliaEnfeite):ObjetoCampo[]{
  const locais=escolherMargens(campo);
  return locais.flatMap((m,i)=>{
    if(!m)return [];
    const escala=(i===2?.74:1)*(.89+campo.acaso(82918+i)*.18);
    if(familia==="estufa"){
      const amostras=[-1.64,0,1.64].flatMap(dx=>[-.88,0,.88].map(dy=>[m.x+dx*escala,m.y+dy*escala]));
      if(amostras.some(([x,y])=>y>=0&&y<=18||!campo.aberto&&Math.abs(campo.secao(x,y).banda)<campo.margem+.29))return [];
      const cotas=amostras.map(([x,y])=>campo.altura(x,y)),fundo=Math.min(...cotas)-.018;
      const ajuste=(Math.max(...cotas)-fundo)/escala;
      return compor(estufaDeGeada(i,k=>campo.acaso(k+78771+i*800),ajuste),fundo,m.x,m.y,escala);
    }
    const fundacao=Math.min(m.base,campo.altura(m.x-1.41,m.y-.44),campo.altura(m.x+1.41,m.y+.44))-.025;
    return compor(desenhar(familia,i,campo.perfil),fundacao,m.x,m.y,escala);
  });
}

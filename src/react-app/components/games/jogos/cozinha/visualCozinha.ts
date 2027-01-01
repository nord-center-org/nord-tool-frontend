import { ALTURA, type Celula, type EstadoCozinha, type Item, type TipoCelula } from "@/react-app/utils/games/cozinha";
import { nomeCompactoVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { CORES_JOGADORES, desenharCorpo } from "../../central/sprites";
import { layoutCozinha, posicaoCozinhaVisual } from "./cameraCozinha";
import type { ClimaCozinha, FonteCozinha, ParticulaCozinha } from "./climaCozinha";
import type { VagaJogo } from "../../comum/MolduraPartida";

export const COR_TIPO: Partial<Record<TipoCelula, string>> = { tabua: "#d97706", fogao: "#111827", pia: "#38bdf8", retorno: "#64748b", pilha: "#f8fafc", entrega: "#16a34a", lixeira: "#374151" };
export const COR_ING: Record<string, string> = { tomate: "#dc2626", alface: "#22c55e", carne: "#b45309", pao: "#f59e0b", sopa: "#ef4444" };
export const CORES_TIME = ["#ef4444", "#3b82f6"];
type TemaVisual = { fundo: string; piso: [string,string]; balcao: string; tampo: string };
export type PosicaoChef = { x: number; z: number; andando: boolean };

const ESTACAO: Partial<Record<TipoCelula,string>> = { tabua:"Cortar",fogao:"Fogão",pia:"Lavar",retorno:"Sujos",pilha:"Pratos",entrega:"Servir",lixeira:"Lixo" };
const circulo=(c:CanvasRenderingContext2D,x:number,y:number,r:number,cor:string)=>{
  c.fillStyle=cor;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
};
function barra(c:CanvasRenderingContext2D,x:number,y:number,t:number,p:number,cor="#22c55e"){
  c.fillStyle="#111827";c.fillRect(x-t*.38,y,t*.76,Math.max(2,t*.10));
  c.fillStyle=cor;c.fillRect(x-t*.36,y+.5,t*.72*Math.max(0,Math.min(1,p)),Math.max(1,t*.08));
}
function item(c:CanvasRenderingContext2D,it:Item,x:number,y:number,t:number){
  if(it.k==="ing"){
    circulo(c,x,y,t*.19,COR_ING[it.ing]);if(it.corte>0&&it.corte<1)barra(c,x,y+t*.28,t,it.corte);
  }else if(it.k==="prato"){
    circulo(c,x,y,t*.28,"#f8fafc");
    it.itens.forEach((ing,i)=>circulo(c,x+(i-1)*t*.11,y+(i%2)*t*.09,t*.10,COR_ING[ing]));
  }else if(it.k==="sujos"){
    circulo(c,x,y,t*.28,"#a8a29e");c.fillStyle="#111827";c.font=`bold ${Math.max(8,t*.27)}px sans-serif`;c.fillText(String(it.n),x,y+t*.08);
  }else if(it.k==="extintor"){
    c.fillStyle="#dc2626";c.fillRect(x-t*.13,y-t*.25,t*.26,t*.5);
    c.fillStyle="#111827";c.fillRect(x-t*.09,y-t*.31,t*.18,t*.08);
  }else{
    circulo(c,x,y,t*.27,it.k==="panela"?"#64748b":"#1f2937");
    c.fillStyle="#1f2937";c.fillRect(x+t*.19,y-t*.045,t*.21,t*.09);
    if(it.queimado||it.carne||it.tomates)circulo(c,x,y,t*.17,it.queimado?"#171717":it.carne?COR_ING.carne:COR_ING.tomate);
    if(!it.queimado&&(it.carne||it.tomates>=3))barra(c,x,y+t*.30,t,it.coz<1?it.coz:(it.coz-1)/.8,it.coz<1?"#22c55e":"#f97316");
  }
}
function desenharCelula(c:CanvasRenderingContext2D,cel:Celula,x:number,y:number,t:number,tema:TemaVisual,alternada:boolean){
  c.fillStyle=tema.piso[alternada?0:1];c.fillRect(x,y,t+.25,t+.25);
  if(cel.tipo==="chao")return;
  c.fillStyle=tema.balcao;c.fillRect(x+t*.035,y+t*.09,t*.93,t*.91);
  c.fillStyle=COR_TIPO[cel.tipo]??(cel.tipo==="caixa"?"#a16207":tema.tampo);
  c.fillRect(x+t*.06,y+t*.035,t*.88,t*.8);
  if(cel.caixa)circulo(c,x+t*.5,y+t*.42,t*.19,COR_ING[cel.caixa]);
  else if(cel.item)item(c,cel.item,x+t*.5,y+t*.4,t);
  else if(cel.pratos){circulo(c,x+t*.5,y+t*.4,t*.27,cel.tipo==="pilha"?"#f8fafc":"#a8a29e");c.fillStyle="#111827";c.font=`bold ${Math.max(7,t*.25)}px sans-serif`;c.fillText(String(cel.pratos),x+t*.5,y+t*.48);}
  else if(ESTACAO[cel.tipo]&&t>=14){
    c.font=`bold ${Math.max(7,t*.23)}px sans-serif`;c.fillStyle=cel.tipo==="fogao"||cel.tipo==="lixeira"||cel.tipo==="retorno"?"#fff":"#17202a";
    c.fillText(ESTACAO[cel.tipo]!,x+t*.5,y+t*.52,t*.81);
  }
  if(cel.lavagem>0)barra(c,x+t*.5,y+t*.83,t,cel.lavagem/80);
  if(cel.fogo>0){
    c.fillStyle="#f97316";c.beginPath();c.moveTo(x+t*.16,y+t*.74);c.lineTo(x+t*.32,y+t*.22);c.lineTo(x+t*.48,y+t*.48);c.lineTo(x+t*.63,y+t*.1);c.lineTo(x+t*.86,y+t*.74);c.closePath();c.fill();
    circulo(c,x+t*.53,y+t*.64,t*.13,"#fde047");
  }
}
export function desenharCozinha2D(c:CanvasRenderingContext2D,e:EstadoCozinha,tema:TemaVisual,folhas:HTMLCanvasElement[],pos:PosicaoChef[],w:number,h:number,tempo:number,clima?:ClimaCozinha,fontes:readonly FonteCozinha[]=[],efeitos:readonly ParticulaCozinha[]=[]){
  const fundo=c.createRadialGradient(w*.5,h*.46,0,w*.5,h*.46,Math.max(w,h)*.75);
  fundo.addColorStop(0,clima?.fundoBrilho??tema.fundo);fundo.addColorStop(1,tema.fundo);
  c.fillStyle=fundo;c.fillRect(0,0,w,h);
  const layout=layoutCozinha(e.largura,w,h);
  const t=Math.max(.01,Math.min((w-6)/layout.largura,(h-6)/layout.altura)),ox=(w-layout.largura*t)/2,oy=(h-layout.altura*t)/2;
  const proj=(x:number,z:number)=>{const p=posicaoCozinhaVisual(x,z,layout.empilhado);return{x:ox+p.x*t,y:oy+p.z*t}};
  c.textAlign="center";c.textBaseline="alphabetic";
  e.celulas.forEach((cel,i)=>{const x=i%e.largura,z=Math.floor(i/e.largura),p=proj(x,z);desenharCelula(c,cel,p.x,p.y,t,tema,(x+z)%2===0);});
  if(e.cozinhas===2){c.fillStyle="#e2e8f0";if(layout.empilhado)c.fillRect(ox,oy+(ALTURA+.3)*t-1,layout.largura*t,2);
    else c.fillRect(ox+e.largura*t/2-1,oy,2,ALTURA*t);}
  c.save();
  if(clima){
    for(const f of fontes.filter(f=>f.tipo==="fogo")){
      const p=proj(f.x,f.z),r=t*.60,grad=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
      grad.addColorStop(0,clima.halo);grad.addColorStop(1,clima.halo+"00");
      c.globalAlpha=.15*f.intensidade;c.fillStyle=grad;c.fillRect(p.x-r,p.y-r,r*2,r*2);
    }
    for(const a of efeitos){
      const p=proj(a.x,a.z),y=p.y-(a.y-1)*t*.45,r=Math.max(.5,a.raio*t);
      const cor=a.tipo==="vapor"?clima.vapor:clima.fumaca,grad=c.createRadialGradient(p.x,y,0,p.x,y,r);
      grad.addColorStop(0,cor);grad.addColorStop(1,cor+"00");
      c.globalAlpha=a.opacidade;c.fillStyle=grad;c.fillRect(p.x-r,y-r,r*2,r*2);
    }
  }
  c.restore();
  e.cozinheiros.forEach((s,i)=>{
    const p=proj(pos[i].x,pos[i].z);
    circulo(c,p.x,p.y,t*.36,e.cozinhas===2?CORES_TIME[s.time]:CORES_JOGADORES[i%8]);
    if(folhas[i])desenharCorpo(c,folhas[i],s.dir,pos[i].andando?"andando":"parado",tempo,p.x,p.y+t*.24,t*.95);
    if(s.mao)item(c,s.mao,p.x+t*.23,p.y+t*.12,t*.72);
  });
  return (x:number,z:number)=>{const p=proj(x,z);return{x:p.x,y:p.y-t*.68}};
}
export function rotulosCozinha(c:CanvasRenderingContext2D,e:EstadoCozinha,vagas:VagaJogo[],pos:PosicaoChef[],w:number,h:number,proj:(x:number,z:number)=>{x:number;y:number}){
  c.textAlign="center";c.textBaseline="middle";c.font=`600 ${w<500?10:12}px system-ui,sans-serif`;
  const usados:{x:number;y:number;w:number}[]=[];
  e.cozinheiros.forEach((s,i)=>{
    const p=proj(pos[i].x,pos[i].z),nome=nomeCompactoVagaJogo(vagas,i),larg=Math.min(w*.25,Math.max(18,c.measureText(nome).width+8));
    const x=Math.min(w-larg/2-2,Math.max(larg/2+2,p.x));let y=Math.max(9,Math.min(h-9,p.y));
    while(y>9&&usados.some(a=>Math.abs(a.x-x)<(a.w+larg)/2&&Math.abs(a.y-y)<15))y=Math.max(9,y-15);
    usados.push({x,y,w:larg});
    c.fillStyle="rgba(15,23,42,.90)";c.fillRect(x-larg/2,y-7,larg,14);
    c.fillStyle=e.cozinhas===2?CORES_TIME[s.time]:CORES_JOGADORES[i%8];c.fillRect(x-larg/2,y-7,2,14);
    c.fillStyle="#fff";c.fillText(nome,x,y,larg-6);
  });
}

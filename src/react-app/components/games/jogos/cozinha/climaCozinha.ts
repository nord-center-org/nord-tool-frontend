import type { EstadoCozinha, TemaCozinha } from "../../../../utils/games/cozinha.ts";
import type { NivelQualidade } from "../../render/qualidadeNordRender.ts";
import type { PresetCor } from "../../render/posNordRender.ts";

export interface ClimaCozinha {
  nome:string; chave:string; recorte:string; ambiente:string; solo:string;
  intensidade:number; preencher:number; hemisferio:number; exposicao:number;
  cor:PresetCor; halo:string; fundoBrilho:string; vapor:string; fumaca:string;
}
/** Luz autoral por cozinha: a leitura das estações continua sendo prioridade. */
export const CLIMAS_COZINHA: Readonly<Record<TemaCozinha,ClimaCozinha>> = {
  bistro: {nome:"Bistrô de fim de tarde",chave:"#ffe1b5",recorte:"#c4dcff",ambiente:"#fff1dc",solo:"#68483d",intensidade:2.45,preencher:.65,hemisferio:1.35,exposicao:1.06,cor:"quente",halo:"#ffbe70",fundoBrilho:"#4b3426",vapor:"#fff0d8",fumaca:"#8b8278"},
  food: {nome:"Food truck sob luz fresca",chave:"#fff5db",recorte:"#9ee3ff",ambiente:"#e9fcff",solo:"#365969",intensidade:2.25,preencher:.83,hemisferio:1.42,exposicao:1.03,cor:"neutro",halo:"#ffce82",fundoBrilho:"#155a75",vapor:"#e4f3fb",fumaca:"#71808a"},
  navio: {nome:"Cozinha náutica de vigília",chave:"#ffcf91",recorte:"#8dbfff",ambiente:"#e1edff",solo:"#424359",intensidade:2.55,preencher:.91,hemisferio:1.31,exposicao:1.09,cor:"quente",halo:"#ffc16d",fundoBrilho:"#163a55",vapor:"#e6f1ff",fumaca:"#77808a"},
};
export type TipoClimaCozinha="fogo"|"fumaca"|"vapor";
export interface FonteCozinha { id:number; x:number; z:number; tipo:TipoClimaCozinha; intensidade:number }
export interface ParticulaCozinha { x:number; y:number; z:number; raio:number; opacidade:number; tipo:TipoClimaCozinha }
const PRIORIDADE:Record<TipoClimaCozinha,number>={fogo:3,fumaca:2,vapor:1};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export const limitesClimaCozinha=(nivel:NivelQualidade):{particulas:number;porFonte:number;luzes:number} =>
  nivel==="baixa"?{particulas:6,porFonte:1,luzes:0}:nivel==="media"?{particulas:16,porFonte:2,luzes:1}:nivel==="alta"?{particulas:28,porFonte:3,luzes:2}:{particulas:40,porFonte:4,luzes:3};

/** Efeitos opcionais vêm de células e utensílios reais, não alteram passo, RNG nem colisão. */
export function fontesClimaCozinha(e:Pick<EstadoCozinha,"celulas"|"largura">): FonteCozinha[]{
  const fontes:FonteCozinha[]=[];
  e.celulas.forEach((c,id)=>{
    let tipo:TipoClimaCozinha|null=null,intensidade=0;
    const it=c.item;
    if(c.fogo>0){tipo="fogo";intensidade=clamp(c.fogo/100,.25,1);}
    else if(c.tipo==="fogao"&&it&&(it.k==="panela"||it.k==="frigideira")&&(it.carne||it.tomates>=3)){
      if(it.queimado||it.coz>=1.25){tipo="fumaca";intensidade=clamp(.42+(it.coz-1.25)*.7,.42,1);}
      else if(it.coz>.02){tipo="vapor";intensidade=clamp(it.coz*.8,.18,.85);}
    }
    if(tipo)fontes.push({id,x:id%e.largura+.5,z:Math.floor(id/e.largura)+.5,tipo,intensidade});
  });
  return fontes.sort((a,b)=>PRIORIDADE[b.tipo]-PRIORIDADE[a.tipo]||b.intensidade-a.intensidade||a.id-b.id);
}
export function particulasClimaCozinha(fontes:readonly FonteCozinha[],nivel:NivelQualidade,tempo:number,reduzir:boolean):ParticulaCozinha[]{
  const cap=limitesClimaCozinha(nivel),particulas:ParticulaCozinha[]=[];
  const t=Number.isFinite(tempo)?Math.max(0,tempo):0;
  for(const f of fontes){
    for(let i=0;i<(reduzir?1:cap.porFonte)&&particulas.length<cap.particulas;i++){
      const fase=reduzir?.36:((t*(f.tipo==="vapor"?.6:.48)+f.id*.173+i*.31)%1);
      const onda=reduzir?0:Math.sin(f.id*1.7+i*3.1+fase*6);
      particulas.push({x:f.x+onda*(.035+fase*.085),z:f.z+.025*Math.cos(f.id+i),y:1.2+fase*(f.tipo==="vapor"?.64:.83),
        raio:.16+fase*.23,opacidade:clamp((1-fase*.85)*f.intensidade*(f.tipo==="vapor"?.54:.47),.025,.49),
        tipo:f.tipo});
    }
    if(particulas.length>=cap.particulas)break;
  }
  return particulas;
}

/** Fundo radial pequeno, procedural e independente da resolução da tela. */
export const LADO_FUNDO_COZINHA=64;
export function pixelsFundoCozinha(borda:string,centro:string):Uint8Array{
  const rgb=(s:string)=>[1,3,5].map(i=>Number.parseInt(s.slice(i,i+2),16));
  const a=rgb(borda),b=rgb(centro),lado=LADO_FUNDO_COZINHA,dados=new Uint8Array(lado*lado*4);
  for(let y=0;y<lado;y++)for(let x=0;x<lado;x++){
    const i=(y*lado+x)*4,r=Math.min(1,Math.hypot((x/(lado-1)-.5)*1.65,(y/(lado-1)-.54)*1.65));
    const t=(1-r*r)**2;
    for(let k=0;k<3;k++)dados[i+k]=Math.round(a[k]+(b[k]-a[k])*t);
    dados[i+3]=255;
  }
  return dados;
}

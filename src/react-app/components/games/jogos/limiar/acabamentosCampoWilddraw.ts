import { formarEscarpasSal } from "./ornamentosSalWilddraw.ts";
import { marcosMina } from "./ornamentosMinaWilddraw.ts";
import { ornamentosCosta } from "./ornamentosCostaWilddraw.ts";
import { oratoriosBrejo } from "./ornamentosBrejoWilddraw.ts";
import { santuariosEclipse } from "./ornamentosEclipseWilddraw.ts";
import { enfeitesDaFamilia } from "./enfeitesCampoWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import type { ObjetoCampo } from "./marcosCampoWilddraw.ts";

export type EstiloTalude={
  solo:readonly [string,string,string]; estratos:readonly [string,string,string,string,string]; fundo:string;
  grao:number; inundacao:number; geada?:true; eclipse?:true; brejo?:true; costa?:true; mina?:true; sal?:true; vidro?:true; cinza?:true; cobre?:true; biblioteca?:true; esporos?:true;
};
export type EstiloPiso="laje"|"mosaico"|"tabuas"|"cascalho"|"trilho"|"placas";
export type AcabamentoCampo={
  talude:EstiloTalude; piso:EstiloPiso; borda:"folhosa"|"conifera"|"rochosa"|"ruina"; enfeites:(campo:CampoPartidaWilddraw)=>ObjetoCampo[];
};
export type ReceitaEnfeite=readonly [ObjetoCampo["forma"],number,number,number,number,number,number,string,number?,number?,true?];
export function compor(pecas:readonly ReceitaEnfeite[],fundacao:number,x:number,y:number,escala=1):ObjetoCampo[]{
  return pecas.map(([forma,xx,yy,base,w,d,h,cor,giro,inclinar,luz])=>({
    forma,x:x+xx*escala,y:y+yy*escala,base:fundacao+base*escala,w:w*escala,d:d*escala,h:h*escala,cor,giro,inclinar,luz,
  }));
}

// Cada terreno entra aqui depois de ganhar composição própria.
export const ACABAMENTOS_CAMPO_WILDDRAW:Record<string,AcabamentoCampo>={
  "cratera-rubra":{talude:{"solo":["#392b32","#804e4c","#af6455"],"estratos":["#a57263","#865754","#69434a","#50363e","#392733"],"fundo":"#613c44","grao":1.22,"inundacao":1.15},piso:"placas",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"vulcão")},
  "vale-ossadas":{talude:{"solo":["#775b43","#bca471","#e1cca5"],"estratos":["#cbb387","#ae926b","#8e735a","#725442","#584135"],"fundo":"#86694c","grao":1.16,"inundacao":0.95},piso:"cascalho",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"ossadas")},
  "pomar-celeste":{talude:{"solo":["#576644","#919b64","#b9c88a"],"estratos":["#b6bd86","#929b6a","#727f59","#566a4d","#40503e"],"fundo":"#68784e","grao":0.8,"inundacao":0.59},piso:"laje",borda:"folhosa",enfeites:c=>enfeitesDaFamilia(c,"pomar")},
  "salao-espelhos":{talude:{"solo":["#514560","#8e7c9e","#cfc1cd"],"estratos":["#c5b5c9","#9e8bad","#806e97","#665779","#4a3c63"],"fundo":"#63516f","grao":0.34,"inundacao":0.42},piso:"mosaico",borda:"ruina",enfeites:c=>enfeitesDaFamilia(c,"espelhos")},
  "recife-madreperola":{talude:{"solo":["#748879","#c0b2a5","#e9d1c1"],"estratos":["#dfc7b6","#bbb7a7","#8ca3a0","#638690","#4e7180"],"fundo":"#6f928e","grao":0.72,"inundacao":0.63},piso:"cascalho",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"coral")},
  "bastilha-trovao":{talude:{"solo":["#333c52","#5c6e91","#91a6c2"],"estratos":["#a1aec7","#7d91af","#637393","#4a5d83","#353e5e"],"fundo":"#515c76","grao":0.98,"inundacao":0.68},piso:"placas",borda:"ruina",enfeites:c=>enfeitesDaFamilia(c,"torre")},
  "bosque-invertido":{talude:{"solo":["#375849","#648670","#abd0a1"],"estratos":["#a3b58b","#779881","#5a7b6d","#41665c","#324a43"],"fundo":"#486957","grao":0.91,"inundacao":0.78},piso:"laje",borda:"folhosa",enfeites:c=>enfeitesDaFamilia(c,"raízes")},
  "campo-esporos":{talude:{"solo":["#443651","#7e5c7d","#ab86a9"],"estratos":["#ab8aab","#827086","#625369","#54435e","#3c2d4b"],"fundo":"#5e4d65","grao":0.84,"inundacao":0.93,esporos:true},piso:"laje",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"esporos")},
  "biblioteca-viva":{talude:{"solo":["#514836","#777454","#ae9e71"],"estratos":["#998264","#786d58","#5f6149","#4b5541","#3b4235"],"fundo":"#57513f","grao":0.89,"inundacao":0.68,biblioteca:true},piso:"mosaico",borda:"folhosa",enfeites:c=>enfeitesDaFamilia(c,"livros")},
  "falesias-cobre":{talude:{"solo":["#684030","#a66f4b","#c48c62"],"estratos":["#d49b71","#ae744d","#8d5940","#794538","#543531"],"fundo":"#81503e","grao":1.03,"inundacao":1.15,cobre:true},piso:"tabuas",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"cobre")},
  "deserto-cinza":{talude:{"solo":["#423c40","#80736a","#a89c90"],"estratos":["#a3978c","#897d75","#70666a","#5a5056","#453c44"],"fundo":"#6a5f5b","grao":1.44,"inundacao":0.95,cinza:true},piso:"cascalho",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"cinzas")},
  "picos-vidro":{talude:{"solo":["#355367","#7297ae","#bbe7eb"],"estratos":["#b3dce5","#82b6cc","#608fae","#4f718e","#384f71"],"fundo":"#58798f","grao":0.63,"inundacao":0.55,vidro:true},piso:"mosaico",borda:"rochosa",enfeites:c=>enfeitesDaFamilia(c,"vidro")},
  "forja-submersa":{talude:{"solo":["#3e4d4f","#6e7771","#9c927b"],"estratos":["#a19b7e","#7c7b68","#5e6460","#465456","#333f44"],"fundo":"#4d5857","grao":1.04,"inundacao":0.72},piso:"placas",borda:"ruina",enfeites:c=>enfeitesDaFamilia(c,"forja")},
  "desfiladeiro-sal":{talude:{"solo":["#a49388","#dacaba","#f3e4d5"],"estratos":["#e2d2bd","#c3af9e","#a08e86","#8a7778","#716568"],"fundo":"#968884","grao":1.3,"inundacao":0.72,sal:true},piso:"placas",borda:"rochosa",enfeites:c=>formarEscarpasSal(c).pecas},
  "mina-ambar":{talude:{"solo":["#533e29","#927250","#c38a54"],"estratos":["#ba926d","#976d48","#76563c","#684633","#433023"],"fundo":"#76523a","grao":1.2,"inundacao":0.9,mina:true},piso:"trilho",borda:"rochosa",enfeites:c=>marcosMina(c).pecas},
  "costa-afundada":{talude:{"solo":["#74704e","#b7a786","#d6c6a3"],"estratos":["#a59a77","#837f66","#666f63","#485b57","#3f4f50"],"fundo":"#52615d","grao":0.73,"inundacao":0.64,costa:true},piso:"cascalho",borda:"rochosa",enfeites:c=>ornamentosCosta(c).pecas},
  "brejo-sinos":{talude:{"solo":["#333b25","#596448","#839152"],"estratos":["#80734f","#67694a","#475741","#3b4b35","#2d392d"],"fundo":"#434537","grao":1.12,"inundacao":0.86,brejo:true},piso:"tabuas",borda:"folhosa",enfeites:c=>oratoriosBrejo(c).pecas},
  "eclipse":{talude:{"solo":["#322940","#675476","#9875a1"],"estratos":["#847090","#66546e","#443b56","#3d3449","#2a2139"],"fundo":"#4c3f55","grao":0.78,"inundacao":0.8,eclipse:true},piso:"mosaico",borda:"ruina",enfeites:c=>santuariosEclipse(c).pecas},
  "geada":{talude:{"solo":["#6e8494","#acc6d5","#d7e7e9"],"estratos":["#bbd2df","#8faaba","#7d9da9","#607a8f","#52677d"],"fundo":"#698293","grao":0.65,"inundacao":0.55,geada:true},piso:"placas",borda:"conifera",enfeites:c=>enfeitesDaFamilia(c,"estufa")},};
export function acabamentoCampoWilddraw(bioma:string){
  return Object.prototype.hasOwnProperty.call(ACABAMENTOS_CAMPO_WILDDRAW,bioma)?ACABAMENTOS_CAMPO_WILDDRAW[bioma]:undefined;
}

export function escolherMargens(campo:CampoPartidaWilddraw){
  // Centros fora da área do jogador e longe das travessias ou do canal.
  const regioes=[[2.5,-1.2,5.0,-1.9,6.8,-1.0],[23,-1.2,21,-1.9,25.5,-1.7],[26.1,19.25,22.9,19.4,20.8,20.0]] as const;
  return regioes.map(lista=>{
    for(let i=0;i<lista.length;i+=2){
      const x=lista[i]+(campo.acaso(271+i)-.5)*.52,y=lista[i+1];
      const seguro=campo.aberto||[-1.5,0,1.5].every(dx=>Math.abs(campo.secao(x+dx,y).banda)>campo.margem+.7);
      if(seguro)return {x,y,base:campo.altura(x,y)-.025};
    }
    return null;
  });
}

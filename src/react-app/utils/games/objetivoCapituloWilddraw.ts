import { TICKS_CHEFE, perfilClasseWilddraw, sortearInimigoWilddraw, type ClasseCombateWilddraw } from "./combateWilddraw.ts";
import type { BiomaLimiar, Ponto } from "./limiar.ts";

export type TipoObjetivoCapituloWilddraw="sobrevivencia"|"resgate"|"defesa"|"exploracao";
export type TemaOndaCapituloWilddraw="mista"|"fortes"|"vigias"|"emboscada";
type Alvo=Ponto&{progresso:number;meta:number;raio:number};
export type ObjetivoCapituloWilddraw={
  tipo:TipoObjetivoCapituloWilddraw;titulo:string;objeto:string;alvos:Alvo[];
  concluido:boolean;tema:TemaOndaCapituloWilddraw;
};
const TIPOS:readonly TipoObjetivoCapituloWilddraw[]=["sobrevivencia","resgate","defesa","exploracao"];
const TITULOS={sobrevivencia:"Sobrevivência",resgate:"Resgate",defesa:"Defesa",exploracao:"Exploração"} as const;
const OBJETOS:Record<BiomaLimiar,readonly [string,string,string]>={
  jardim:["Viajantes","Santuário das heras","Marcas antigas"],geada:["Exploradores","Estufa sagrada","Cristais de geada"],eclipse:["Peregrinos","Altar do eclipse","Selos lunares"],
  "brejo-sinos":["Escuteiros","Campanário","Sinos perdidos"],"costa-afundada":["Náufragos","Farol","Destroços marcados"],"mina-ambar":["Mineiros","Marco de resina","Veios de âmbar"],"desfiladeiro-sal":["Caravaneiros","Abrigo de sal","Obeliscos"],
  "forja-submersa":["Ferreiros","Caldeira","Válvulas"],"picos-vidro":["Alpinistas","Prisma","Pedras de vidro"],"deserto-cinza":["Andarilhos","Braseiro","Ruínas soterradas"],"falesias-cobre":["Operários","Torre de cabos","Marcos de cobre"],
  "biblioteca-viva":["Arquivistas","Prensa de raízes","Volumes selados"],"campo-esporos":["Coletores","Círculo de micélio","Esporos raros"],"bosque-invertido":["Batedores","Raiz-mãe","Ramos suspensos"],
  "bastilha-trovao":["Sentinelas","Para-raios","Sinetes"],"recife-madreperola":["Mergulhadores","Ânfora","Leques de nácar"],"salao-espelhos":["Artistas","Espelho-mestre","Reflexos"],"pomar-celeste":["Jardineiros","Aqueduto","Frutos celestes"],"vale-ossadas":["Arqueólogos","Ossário","Relíquias antigas"],"cratera-rubra":["Viajantes","Fumarola","Cristais de cinábrio"],
};
const TEMA_ROTULO:Record<TemaOndaCapituloWilddraw,string>={mista:"Horda mista",fortes:"Companhia blindada",vigias:"Patrulha à distância",emboscada:"Emboscada"};
function hash(seed:number, texto:string){let h=(seed>>>0)^0x9e3779b9;for(let i=0;i<texto.length;i++){h=Math.imul(h^texto.charCodeAt(i),0x45d9f3b);h^=h>>>16;}return h>>>0;}
const distancia=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
export function tipoObjetivoCapituloWilddraw(capitulo:number):TipoObjetivoCapituloWilddraw{return TIPOS[(Math.max(1,Math.floor(capitulo))-1)%TIPOS.length];}
export function temaOndaCapituloWilddraw(raiz:number,capitulo:number,bioma:string,onda:number):TemaOndaCapituloWilddraw{
  if(onda<=2)return "mista";
  const t=hash(raiz,bioma+":"+capitulo+":"+onda)%10;
  return t<4?"mista":t<6?"fortes":t<8?"vigias":"emboscada";
}
export function sortearInimigoTemaCapituloWilddraw(onda:number,rng:()=>number,tema:TemaOndaCapituloWilddraw){
  if(tema==="mista"||rng()>=.39)return sortearInimigoWilddraw(onda,rng);
  const classe:ClasseCombateWilddraw=tema==="fortes"?(onda>=5&&rng()<.14?"elite":"forte"):tema==="vigias"?(rng()<.18?"suporte":"distancia"):"simples";
  const p=perfilClasseWilddraw(classe);return {tipo:p.tipo,classe,variante:Math.floor(rng()*p.variantes)};
}
type Lugar={pontos:readonly Ponto[];centro:Ponto;livre:(p:Ponto)=>boolean};
export function criarObjetivoCapituloWilddraw(capitulo:number,raiz:number,bioma:BiomaLimiar,lugar:Lugar):ObjetivoCapituloWilddraw{
  const tipo=tipoObjetivoCapituloWilddraw(capitulo),objetos=OBJETOS[bioma]??["Viajantes","Altar","Relíquias"];
  const objeto=tipo==="resgate"?objetos[0]:tipo==="defesa"?objetos[1]:tipo==="exploracao"?objetos[2]:"Horda";
  const tema=temaOndaCapituloWilddraw(raiz,capitulo,bioma,1);
  const quantidade=tipo==="resgate"?2+hash(raiz,bioma+":"+capitulo)%2:tipo==="exploracao"?3:tipo==="defesa"?1:0;
  const livres=lugar.pontos.filter(p=>lugar.livre(p));
  const alvos:Alvo[]=[];
  for(let i=0;i<quantidade;i++){
    // Escolhe pontos caminháveis da componente conexa do terreno, afastados da entrada e uns dos outros.
    const preferidos=livres.filter(p=>distancia(p,lugar.centro)>3.2&&alvos.every(a=>distancia(a,p)>3.3));
    const menos=livres.filter(p=>alvos.every(a=>distancia(a,p)>1.4));
    const candidatos=preferidos.length?preferidos:menos.length?menos:livres;
    if(!candidatos.length)continue;
    const p=candidatos[hash(raiz,bioma+":"+capitulo+":"+i)%candidatos.length];
    alvos.push({x:p.x,y:p.y,progresso:0,meta:tipo==="resgate"?90:tipo==="exploracao"?18:(45+hash(raiz,bioma+":"+capitulo)%16)*60,raio:tipo==="defesa"?2.9:1.25});
  }
  // Um mapa incompatível não cria objetivos inalcançáveis: sobrevive no mesmo capítulo.
  if(quantidade>0&&alvos.length!==quantidade)return {tipo:"sobrevivencia",titulo:TITULOS.sobrevivencia,objeto:"Horda",alvos:[],concluido:false,tema};
  return {tipo,titulo:TITULOS[tipo],objeto,alvos,concluido:false,tema};
}
type Jogador=Ponto&{hp:number};
type Inimigo=Ponto&{vida:number};
export function atualizarObjetivoCapituloWilddraw(obj:ObjetivoCapituloWilddraw,tempo:number,jogadores:readonly Jogador[],inimigos:readonly Inimigo[]){
  if(obj.concluido)return;
  if(obj.tipo==="sobrevivencia"){obj.concluido=tempo>=TICKS_CHEFE;return;}
  for(const a of obj.alvos){
    if(a.progresso>=a.meta)continue;
    const perto=jogadores.some(j=>j.hp>0&&distancia(j,a)<=a.raio);
    // Defesa exige presença e área sem inimigos; contestação suspende a captura, não causa derrota impossível.
    const contestado=obj.tipo==="defesa"&&inimigos.some(m=>m.vida>0&&distancia(m,a)<=a.raio);
    if(perto&&!contestado)a.progresso=Math.min(a.meta,a.progresso+1);
    else if(obj.tipo==="resgate")a.progresso=Math.max(0,a.progresso-2);
  }
  obj.concluido=obj.alvos.every(a=>a.progresso>=a.meta);
}
export function alvoPendenteObjetivoWilddraw(obj:ObjetivoCapituloWilddraw|undefined,p:Ponto){
  if(!obj||obj.concluido||obj.tipo==="sobrevivencia")return undefined;
  return obj.alvos.filter(a=>a.progresso<a.meta).sort((a,b)=>distancia(a,p)-distancia(b,p))[0];
}
export function resumoCapituloObjetivoWilddraw(obj:ObjetivoCapituloWilddraw,tempo:number){
  const prontos=obj.alvos.filter(a=>a.progresso>=a.meta).length;
  const ativo=obj.alvos.find(a=>a.progresso<a.meta);
  const contador=obj.tipo==="sobrevivencia"?"Sobreviva "+Math.floor(Math.min(tempo,TICKS_CHEFE)/3600)+"/10 min":
    obj.tipo==="defesa"?"Defenda "+obj.objeto+" "+Math.floor((obj.alvos[0]?.progresso??0)/60)+"/"+Math.ceil((obj.alvos[0]?.meta??0)/60)+"s":
    (obj.tipo==="resgate"?"Liberte":"Visite")+" "+prontos+"/"+obj.alvos.length+(obj.tipo==="resgate"&&ativo?" · "+Math.floor(100*ativo.progresso/ativo.meta)+"%":"");
  return {titulo:obj.titulo,tarefa:obj.tipo==="sobrevivencia"?"Sobreviva até o chefe final":obj.tipo==="resgate"?"Permaneça perto de "+obj.objeto+" até libertá-los":obj.tipo==="defesa"?"Permaneça no círculo e impeça inimigos de ocupar "+obj.objeto:"Visite "+obj.objeto,contador:obj.concluido?"Meta concluída · derrote os chefes":contador,concluido:obj.concluido,onda:TEMA_ROTULO[obj.tema]};
}

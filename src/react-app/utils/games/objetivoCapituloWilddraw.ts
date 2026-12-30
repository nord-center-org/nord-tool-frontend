import { TICKS_CHEFE, perfilClasseWilddraw, sortearInimigoWilddraw, type ClasseCombateWilddraw } from "./combateWilddraw.ts";
import type { BiomaLimiar, Ponto } from "./limiar.ts";

export type TipoObjetivoCapituloWilddraw="sobrevivencia"|"resgate"|"defesa"|"exploracao";
export type TemaOndaCapituloWilddraw="mista"|"fortes"|"vigias"|"emboscada";
type Alvo=Ponto&{progresso:number;meta:number;raio:number};
export type ObjetivoCapituloWilddraw={
  tipo:TipoObjetivoCapituloWilddraw;titulo:string;objeto:string;alvos:Alvo[];
  concluido:boolean;tema:TemaOndaCapituloWilddraw;formatoBiomaV1?:BiomaLimiar;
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
type Disposicao="periferia"|"nucleo"|"travessia";
type PerfilObjetivoBioma={nome:string;ordem:readonly [number,number,number,number];quantidade:readonly [number,number,number];tempo:readonly [number,number,number];raio:readonly [number,number,number];disposicao:Disposicao};
const perfil=(nome:string,ordem:PerfilObjetivoBioma["ordem"],quantidade:PerfilObjetivoBioma["quantidade"],tempo:PerfilObjetivoBioma["tempo"],raio:PerfilObjetivoBioma["raio"],disposicao:Disposicao):PerfilObjetivoBioma=>({nome,ordem,quantidade,tempo,raio,disposicao});
/** Os três valores de quantidade/tempo/raio correspondem a resgate, defesa e exploração.
 * Defesa é expressa em segundos, demais em ticks. Nenhum perfil consome RNG de combate. */
export const PERFIS_OBJETIVO_BIOMA_WILDDRAW:Record<BiomaLimiar,PerfilObjetivoBioma>={
 jardim:perfil("Caminhos das ruínas",[0,1,2,3],[2,1,3],[90,48,18],[1.25,2.9,1.25],"travessia"),
 geada:perfil("Abrigos da geada",[1,3,0,2],[2,1,3],[108,42,32],[1.2,2.6,1.1],"nucleo"),
 eclipse:perfil("Rota dos selos",[3,2,1,0],[3,2,4],[72,24,26],[1.15,2.4,1.05],"periferia"),
 "brejo-sinos":perfil("Margens dos sinos",[1,0,3,2],[2,2,3],[95,25,22],[1.35,2.3,1.35],"travessia"),
 "costa-afundada":perfil("Travessia da maré",[3,1,2,0],[3,1,4],[74,46,20],[1.4,2.7,1.25],"travessia"),
 "mina-ambar":perfil("Galerias da resina",[2,3,0,1],[2,1,4],[90,50,24],[1.15,2.4,1.1],"nucleo"),
 "desfiladeiro-sal":perfil("Marcos da caravana",[1,2,3,0],[3,1,3],[80,48,24],[1.3,2.8,1.15],"periferia"),
 "forja-submersa":perfil("Válvulas da caldeira",[2,1,0,3],[2,2,3],[100,28,30],[1.2,2.5,1.15],"travessia"),
 "picos-vidro":perfil("Rota dos prismas",[3,0,2,1],[2,1,4],[100,40,30],[1.1,2.45,1.0],"periferia"),
 "deserto-cinza":perfil("Oásis entre cinzas",[1,2,0,3],[3,1,2],[80,54,38],[1.3,3.1,1.3],"nucleo"),
 "falesias-cobre":perfil("Cabos das falésias",[2,3,1,0],[2,2,3],[90,22,32],[1.2,2.4,1.3],"travessia"),
 "biblioteca-viva":perfil("Salas do arquivo",[3,1,0,2],[2,1,4],[86,44,35],[1.15,2.8,1.1],"nucleo"),
 "campo-esporos":perfil("Clareiras de micélio",[1,0,2,3],[3,1,3],[76,48,24],[1.4,3.0,1.1],"periferia"),
 "bosque-invertido":perfil("Raízes suspensas",[3,2,0,1],[2,2,4],[94,24,22],[1.25,2.45,1.2],"travessia"),
 "bastilha-trovao":perfil("Postos da bastilha",[2,0,3,1],[2,2,3],[92,30,24],[1.2,2.7,1.15],"periferia"),
 "recife-madreperola":perfil("Canais de nácar",[1,3,2,0],[3,1,3],[76,46,30],[1.4,2.9,1.35],"travessia"),
 "salao-espelhos":perfil("Rotas refletidas",[3,0,1,2],[2,2,4],[105,22,32],[1.1,2.4,1.05],"travessia"),
 "pomar-celeste":perfil("Clareiras do pomar",[1,2,0,3],[3,1,3],[78,52,28],[1.35,3.0,1.3],"nucleo"),
 "vale-ossadas":perfil("Marcos do ossário",[2,1,3,0],[2,2,4],[96,24,26],[1.2,2.5,1.1],"periferia"),
 "cratera-rubra":perfil("Refúgios da cratera",[2,3,0,1],[3,1,2],[80,58,34],[1.25,2.6,1.2],"nucleo"),
};
export function tipoObjetivoBiomaWilddraw(capitulo:number,bioma:BiomaLimiar):TipoObjetivoCapituloWilddraw{
 if(capitulo<=1)return "sobrevivencia";
 const p=PERFIS_OBJETIVO_BIOMA_WILDDRAW[bioma];
 return p?TIPOS[p.ordem[(Math.floor(capitulo)-1)%4]]:tipoObjetivoCapituloWilddraw(capitulo);
}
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
export function criarObjetivoCapituloWilddraw(capitulo:number,raiz:number,bioma:BiomaLimiar,lugar:Lugar,formatoBiomaV1?:true):ObjetivoCapituloWilddraw{
  const p=formatoBiomaV1?PERFIS_OBJETIVO_BIOMA_WILDDRAW[bioma]:undefined,tipo=p?tipoObjetivoBiomaWilddraw(capitulo,bioma):tipoObjetivoCapituloWilddraw(capitulo),objetos=OBJETOS[bioma]??["Viajantes","Altar","Relíquias"];
  const objeto=tipo==="resgate"?objetos[0]:tipo==="defesa"?objetos[1]:tipo==="exploracao"?objetos[2]:"Horda";
  const tema=temaOndaCapituloWilddraw(raiz,capitulo,bioma,1);
  const indice=tipo==="resgate"?0:tipo==="defesa"?1:2;
  const quantidade=p?tipo==="sobrevivencia"?0:p.quantidade[indice]:tipo==="resgate"?2+hash(raiz,bioma+":"+capitulo)%2:tipo==="exploracao"?3:tipo==="defesa"?1:0;
  const livres=lugar.pontos.filter(p=>lugar.livre(p));
  const alvos:Alvo[]=[];
  for(let i=0;i<quantidade;i++){
    // Escolhe pontos caminháveis da componente conexa do terreno, afastados da entrada e uns dos outros.
    const preferidos=livres.filter(p=>distancia(p,lugar.centro)>3.2&&alvos.every(a=>distancia(a,p)>3.3));
    const menos=livres.filter(p=>alvos.every(a=>distancia(a,p)>1.4));
    const coesos=p?preferidos.filter(q=>p.disposicao==="periferia"?distancia(q,lugar.centro)>5.2:p.disposicao==="nucleo"?distancia(q,lugar.centro)<6.4:(i%2===0?q.x<lugar.centro.x-1.3:q.x>lugar.centro.x+1.3)):[];
    const candidatos=coesos.length?coesos:preferidos.length?preferidos:menos.length?menos:p?[]:livres;
    if(!candidatos.length)continue;
    const ponto=candidatos[hash(raiz,bioma+":"+capitulo+":"+i)%candidatos.length];
    alvos.push({x:ponto.x,y:ponto.y,progresso:0,meta:p?p.tempo[indice]*(tipo==="defesa"?60:1):tipo==="resgate"?90:tipo==="exploracao"?18:(45+hash(raiz,bioma+":"+capitulo)%16)*60,raio:p?p.raio[indice]:tipo==="defesa"?2.9:1.25});
  }
  // Um mapa incompatível não cria objetivos inalcançáveis: sobrevive no mesmo capítulo.
  if(quantidade>0&&alvos.length!==quantidade)return {tipo:"sobrevivencia",titulo:TITULOS.sobrevivencia,objeto:"Horda",alvos:[],concluido:false,tema,...(p?{formatoBiomaV1:bioma}:{})};
  return {tipo,titulo:TITULOS[tipo],objeto,alvos,concluido:false,tema,...(p?{formatoBiomaV1:bioma}:{})};
}
/** Verifica o perfil novo recebido no espelho, sem recalcular o terreno por frame. */
export function validarObjetivoBiomaWilddraw(v:unknown,bioma:BiomaLimiar,capitulo:number):boolean{
 if(!v||typeof v!=="object")return false;
 const o=v as ObjetivoCapituloWilddraw,p=PERFIS_OBJETIVO_BIOMA_WILDDRAW[bioma];
 if(!p||o.formatoBiomaV1!==bioma||!Number.isSafeInteger(capitulo)||capitulo<1||!Array.isArray(o.alvos)||typeof o.concluido!=="boolean"||!Object.prototype.hasOwnProperty.call(TEMA_ROTULO,o.tema))return false;
 const esperado=tipoObjetivoBiomaWilddraw(capitulo,bioma);
 if(o.tipo==="sobrevivencia")return o.alvos.length===0&&o.titulo===TITULOS.sobrevivencia&&o.objeto==="Horda";
 if(o.tipo!==esperado)return false;
 const i=o.tipo==="resgate"?0:o.tipo==="defesa"?1:2;
 return o.titulo===TITULOS[o.tipo]&&o.objeto===OBJETOS[bioma][i]&&o.alvos.length===p.quantidade[i]&&o.alvos.every((a,n)=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=28&&a.y>=0&&a.y<=18&&a.meta===p.tempo[i]*(o.tipo==="defesa"?60:1)&&a.raio===p.raio[i]&&Number.isInteger(a.progresso)&&a.progresso>=0&&a.progresso<=a.meta&&o.alvos.slice(0,n).every(b=>distancia(a,b)>1.4));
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
  const pendentes=obj.alvos.filter(a=>a.progresso<a.meta);
  const ativo=obj.formatoBiomaV1?[...pendentes].sort((a,b)=>b.progresso/b.meta-a.progresso/a.meta)[0]:pendentes[0];
  const contador=obj.tipo==="sobrevivencia"?"Sobreviva "+Math.floor(Math.min(tempo,TICKS_CHEFE)/3600)+"/10 min":
    obj.tipo==="defesa"?(obj.alvos.length>1?"Defenda "+prontos+"/"+obj.alvos.length+" · "+Math.floor(obj.alvos.reduce((n,a)=>n+a.progresso,0)/60)+"/"+Math.ceil(obj.alvos.reduce((n,a)=>n+a.meta,0)/60)+"s":"Defenda "+obj.objeto+" "+Math.floor((obj.alvos[0]?.progresso??0)/60)+"/"+Math.ceil((obj.alvos[0]?.meta??0)/60)+"s"):
    (obj.tipo==="resgate"?"Liberte":"Visite")+" "+prontos+"/"+obj.alvos.length+(obj.tipo==="resgate"&&ativo?" · "+Math.floor(100*ativo.progresso/ativo.meta)+"%":"");
  const formato=obj.formatoBiomaV1?PERFIS_OBJETIVO_BIOMA_WILDDRAW[obj.formatoBiomaV1]?.nome:undefined;
  const tarefa=obj.tipo==="sobrevivencia"?"Sobreviva até o chefe final":obj.tipo==="resgate"?"Permaneça perto de "+obj.objeto+" até libertá-los":obj.tipo==="defesa"?(obj.alvos.length>1?"Proteja cada posto de "+obj.objeto+" até completar a defesa":"Permaneça no círculo e impeça inimigos de ocupar "+obj.objeto):"Visite "+obj.objeto;
  return {titulo:obj.titulo,tarefa:formato?formato+" · "+tarefa:tarefa,formato,contador:obj.concluido?"Meta concluída · derrote os chefes":contador,concluido:obj.concluido,onda:TEMA_ROTULO[obj.tema]};
}

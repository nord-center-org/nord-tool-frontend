import {poseDerrotaMobWilddraw,type MotivoDerrotaWilddraw,type RegistroDerrotaWilddraw} from "./derrotaVisualWilddraw.ts";
import {criarReacaoAvatarWilddraw,formaReacaoMobWilddraw} from "./reacoesAvatarWilddraw.ts";
import {amostrarAtaqueInimigoWilddraw} from "../../../../utils/games/ataquesInimigosWilddraw.ts";
import { alcanceCorporalWilddraw } from "./alcanceCorporalWilddraw.ts";
import * as T from "three";
import {poseReacaoFlechaWilddraw} from "../../../../utils/games/impactoFlechaWilddraw.ts";
import type { EstadoLimiar,MonstroLimiar } from "../../../../utils/games/limiar.ts";
import type { FichaBestiario,ClasseBestiario } from "./bestiarioJardim.ts";
import { carregarModeloBestiario,type BiomaBestiario } from "./catalogosBestiario.ts";
import { controlarAnimacaoMob,animacoesMob,type MovimentoMob } from "./animacoesMobWilddraw.ts";
import { descartarModelo } from "./modeloBestiarioJardim.ts";
import { criarPeleMobWilddraw } from "./peleMobWilddraw.ts";

import { fichaDaPartida } from "./identidadeMobWilddraw.ts";
export { fichaDaPartida } from "./identidadeMobWilddraw.ts";
const porte:Record<ClasseBestiario,number>={simples:.93,forte:1.10,distancia:1.02,elite:1.22,suporte:1.08,subchefe:1.39,chefe:2.10};
type Tempos=NonNullable<ReturnType<typeof animacoesMob>>;
type Ator={id:number;ficha:FichaBestiario;obj:T.Group;pele:ReturnType<typeof criarPeleMobWilddraw>;pivot:T.Group;escala:number;pose:NonNullable<ReturnType<typeof controlarAnimacaoMob>>;tempos:Tempos;bioma:BiomaBestiario;x:number;y:number;z:number;dir:number;andando:boolean;passo:number;ultimo:number;fase:number;morte?:number;motivoMorte?:MotivoDerrotaWilddraw;visivel:boolean;mov?:MovimentoMob;amostra:number;reacao:ReturnType<typeof criarReacaoAvatarWilddraw>};
export function momentoMobPartida(m:MonstroLimiar,e:EstadoLimiar,dist:number,tempos:Tempos){
 if(m.ataqueV1){const v=amostrarAtaqueInimigoWilddraw(m.ataqueV1,e.passo);return m.frio>e.passo||!v?undefined:v.fase*tempos.Ataque;}
 if(e.antecipacaoMobV1)return undefined;
 const congelado=m.frio>e.passo,limite=(e.combateV3?alcanceCorporalWilddraw(m.tipo,m.classe)?.golpe:undefined)??(m.tipo==="colosso"?12:m.tipo==="vigia"?(e.sentinela?6.3:12):.75);
 const dur=Math.min(tempos.Ataque,e.sentinela?(m.tipo==="colosso"?2.8:m.tipo==="vigia"?2.4:1.28):m.tipo==="colosso"?1.35:m.tipo==="vigia"?1.6:.66);
 const desde=(e.passo-(m.sinalAtaque??-1e6))/60,ate=(m.proximo-e.passo)/60;
 if(!congelado&&desde>=0&&desde<dur*.55)return tempos.Ataque*(.45+desde/dur);
 if(!congelado&&dist<limite&&ate>=0&&ate<dur*.45)return tempos.Ataque*(.45-ate/dur);
 return undefined;
}
/** Animações são apenas renderização; não alteram colisão, pontuação ou RNG. */
export function criarMobsPartidaWilddraw(pai:T.Group|T.Scene){
 const atores=new Map<number,Ator>(),reservas=new Map<string,Ator[]>(),falhas=new Set<string>();
 const pendentes=new Map<number,string>();
 let geracao=0,bioma:BiomaBestiario|undefined,passo=-1,morto=false,ultimoTick=-Infinity;
 const box=new T.Box3(),v=new T.Vector3();
 function destruirAtor(a:Ator){a.pivot.removeFromParent();a.pele.destruir();descartarModelo(a.obj);}
 function reciclarAtor(a:Ator){a.pivot.removeFromParent();a.pose(undefined);a.pele.atualizar();const list=reservas.get(a.ficha.id)??[];if(list.length>=2||[...reservas.values()].reduce((sum,v)=>sum+v.length,0)>=8)destruirAtor(a);else{list.push(a);reservas.set(a.ficha.id,list);}}
 function limpar(){geracao++;pendentes.clear();for(const a of atores.values())destruirAtor(a);for(const list of reservas.values())for(const a of list)destruirAtor(a);atores.clear();reservas.clear();falhas.clear();}
 let desejados=new Map<number,MonstroLimiar>();
 function inserir(a:Ator,m:MonstroLimiar,t:number){a.id=m.id;a.x=m.x;a.y=m.y;a.z=0;a.dir=0;a.andando=false;a.passo=passo;a.ultimo=t;a.fase=(m.id*.173)%a.tempos.Caminhada;a.morte=undefined;a.motivoMorte=undefined;a.mov=undefined;a.amostra=-1;a.visivel=false;a.pivot.visible=false;a.pivot.scale.setScalar(1);a.reacao=criarReacaoAvatarWilddraw();pai.add(a.pivot);atores.set(m.id,a);}
 function solicitar(m:MonstroLimiar,ficha:FichaBestiario,b:BiomaBestiario,t:number){
   const antigo=reservas.get(ficha.id)?.pop();if(antigo){inserir(antigo,m,t);return;}
   if(pendentes.size>=3||pendentes.has(m.id)||falhas.has(ficha.id))return;pendentes.set(m.id,ficha.id);const versao=geracao;
   void carregarModeloBestiario(b,ficha).then(obj=>{
     if(morto||versao!==geracao){descartarModelo(obj);return;}
     const pose=controlarAnimacaoMob(obj,b),tempos=animacoesMob(ficha.id,b);if(!pose||!tempos){descartarModelo(obj);falhas.add(ficha.id);return;}
     const atual=desejados.get(m.id);if(!atual||fichaDaPartida(b,atual.tipo,atual.id,atual.classe,atual.variante).id!==ficha.id){descartarModelo(obj);return;}
     obj.updateMatrixWorld(true);box.setFromObject(obj,true);const centro=box.getCenter(v),tam=box.getSize(new T.Vector3()),flutua=ficha.flutua||ficha.id==="mariposa"&&b==="jardim";
     const altura=flutua?box.max.y:tam.y,escala=porte[ficha.classe]/Math.max(tam.x,tam.z,altura*.86,.1);
     const pele=criarPeleMobWilddraw(obj),pivot=new T.Group(),orientacao=new T.Group();
     orientacao.rotation.x=Math.PI/2;orientacao.scale.setScalar(escala);pele.grupo.position.set(-centro.x,flutua?0:-box.min.y,-centro.z);
     orientacao.add(pele.grupo);pivot.add(orientacao);
     const a:Ator={id:m.id,ficha,obj,pele,pivot,escala,pose,tempos,bioma:b,x:m.x,y:m.y,z:0,dir:0,andando:false,passo,ultimo:t,fase:0,visivel:true,amostra:-1,reacao:criarReacaoAvatarWilddraw()};inserir(a,atual,t);
   }).catch(()=>{if(versao===geracao)falhas.add(ficha.id);}).finally(()=>{if(versao===geracao)pendentes.delete(m.id);});
 }
 function atualizar(e:EstadoLimiar,t:number,solo:(x:number,y:number)=>number,derrotas?:ReadonlyMap<number,RegistroDerrotaWilddraw>){
   if(morto)return {vivos:new Set<number>(),mortos:new Set<number>(),pendentes:0,falhas:0,reagindo:0};
   if(bioma!==e.bioma){limpar();bioma=e.bioma;ultimoTick=-Infinity;}
   else if(e.passo<passo){
     // Replays e reinícios do mostruário reaproveitam modelos já carregados, mas não poses antigas.
     geracao++;pendentes.clear();ultimoTick=-Infinity;
     for(const [id,a] of atores){const m=e.monstros.find(m=>m.id===id);
       if(!m||fichaDaPartida(e.bioma,m.tipo,m.id,m.classe,m.variante).id!==a.ficha.id){atores.delete(id);reciclarAtor(a);}
       else{a.morte=undefined;a.motivoMorte=undefined;a.mov=undefined;a.amostra=-1;a.ultimo=-1;a.fase=0;a.andando=false;a.pivot.scale.setScalar(1);a.reacao=criarReacaoAvatarWilddraw();a.pivot.visible=false;a.visivel=false;}
     }
   }
   desejados=new Map(e.monstros.map(m=>[m.id,m]));
   const vivos=new Set<number>(),mortos=new Set<number>();let reagindo=0;
   for(const [id,a] of atores){
     if(!desejados.has(id)&&a.morte===undefined){a.morte=t;a.motivoMorte=derrotas?.get(id)?.motivo;}
     if(a.morte!==undefined){const q=poseDerrotaMobWilddraw(t-a.morte,Math.min(a.tempos.Morte,1.75),a.motivoMorte);if(q.acabou){atores.delete(id);reciclarAtor(a);continue;}
       mortos.add(id);a.pivot.scale.set(q.sumir,q.sumir,q.sumir*q.compressao);a.pivot.rotation.set(0,0,a.dir+q.torcao);
     }
   }
   const dt=Math.max(0,Math.min(.1,t-ultimoTick));ultimoTick=t;
   // Mantém o modelo visível até concluir o carregamento; sem atraso no jogo.
   for(const m of e.monstros){
     let a=atores.get(m.id);
     const ficha=fichaDaPartida(e.bioma,m.tipo,m.id,m.classe,m.variante);
     if(a&&a.ficha.id!==ficha.id){atores.delete(m.id);reciclarAtor(a);a=undefined;}
     if(!a){solicitar(m,ficha,e.bioma,t);continue;}
     vivos.add(m.id);if(a.morte!==undefined){a.morte=undefined;a.motivoMorte=undefined;a.pivot.scale.setScalar(1);a.reacao=criarReacaoAvatarWilddraw();}
     const dx=m.x-a.x,dy=m.y-a.y,recebeuRecuo=m.impactoFlechaV1?.inicio===e.passo,movendo=!recebeuRecuo&&Math.hypot(dx,dy)>.001;
     if(a.passo!==e.passo){a.andando=movendo&&e.fase==="batalha";a.passo=e.passo;}
     let dist=Infinity,alvo:{x:number;y:number}|undefined;
     for(const j of e.jogadores)if(j.hp>0){const d=Math.hypot(j.x-m.x,j.y-m.y);if(d<dist){dist=d;alvo=j;}}
     const at=momentoMobPartida(m,e,dist,a.tempos),direcao=m.ataqueV1?Math.atan2(m.ataqueV1.dx,m.ataqueV1.dy):movendo?Math.atan2(dx,dy):alvo?Math.atan2(alvo.x-m.x,alvo.y-m.y):a.dir;
     a.dir+=Math.atan2(Math.sin(direcao-a.dir),Math.cos(direcao-a.dir))*Math.min(1,dt*16+.12);
     a.x=m.x;a.y=m.y;a.z=solo(a.x,a.y);a.pivot.position.set(a.x,-a.y,a.z);a.pivot.rotation.z=a.dir;
     const reacao=a.reacao.atualizar({dt,hp:m.vida,maxHp:m.max}),forma=formaReacaoMobWilddraw(e.combateV3?reacao.forca:0,a.ficha.classe);const flecha=poseReacaoFlechaWilddraw(m.impactoFlechaV1,e.passo);a.pivot.rotation.set(flecha.y,flecha.x,a.dir);a.pivot.scale.set(forma.x/flecha.escala,forma.y/flecha.escala,forma.z*flecha.escala);if((reacao.forca>.02||flecha.pulso>.02)&&e.combateV3)reagindo++;
     if(a.andando||a.ficha.flutua)a.fase=(a.fase+dt*(e.sentinela?.75:1))%a.tempos.Caminhada;
     const mov=at!==undefined?"Ataque":m.frio>e.passo?undefined:a.andando||a.ficha.flutua?"Caminhada":undefined;
     a.mov=mov;a.amostra=at??a.fase;
     if(!a.visivel){a.pose(mov,a.amostra);a.pele.atualizar();a.pivot.visible=true;a.visivel=true;}
   }
   // Limite adaptativo de amostras; o movimento espacial permanece em todos os frames.
   const ativos=[...atores.values()],freq=ativos.length>25?15:ativos.length>12?20:30;
   const orcamento=Math.max(3,Math.min(14,Math.ceil(ativos.length*freq/60)+2));
   ativos.sort((a,b)=>(e.antecipacaoMobV1?(a.mov==="Ataque"?0:1)-(b.mov==="Ataque"?0:1):0)||a.ultimo-b.ultimo);
   let atualizados=0;
   for(const a of ativos){
     if(atualizados>=orcamento||t-a.ultimo<1/freq&&a.ultimo>=0)continue;
     a.ultimo=t;atualizados++;
     if(a.morte!==undefined){const q=poseDerrotaMobWilddraw(t-a.morte,Math.min(a.tempos.Morte,1.75),a.motivoMorte);a.pose("Morte",q.fase*a.tempos.Morte);}
     else if(a.mov==="Ataque")a.pose("Ataque",a.amostra);
     else a.pose(a.mov,a.amostra);
     a.pele.atualizar();
   }
   passo=e.passo;return{vivos,mortos,reagindo,pendentes:e.monstros.length-vivos.size,falhas:[...desejados.values()].filter(m=>falhas.has(fichaDaPartida(e.bioma,m.tipo,m.id,m.classe,m.variante).id)).length};
 }
 function reiniciarPrevia(){
   geracao++;pendentes.clear();desejados.clear();falhas.clear();
   for(const a of atores.values())reciclarAtor(a);
   atores.clear();passo=-1;ultimoTick=-Infinity;
 }
 return {atualizar,limpar,reiniciarPrevia,destruir(){morto=true;limpar();}, get quantidade(){return atores.size;},get chamadas(){return [...atores.values()].reduce((s,a)=>s+a.pele.chamadas,0);}};
}

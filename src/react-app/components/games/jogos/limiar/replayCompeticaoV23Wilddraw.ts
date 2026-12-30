import {FESTAS_WILDDRAW} from "./eventosWilddraw.ts";
import {lerRegraCompetitivaWilddraw,particaoRankingWilddraw,type RegraCompetitivaWilddraw} from "./competicaoWilddraw.ts";
import {MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2,criarCompeticaoV2Wilddraw,passoCompeticaoV2Wilddraw,validarQuadrosCompeticaoV2Wilddraw,resultadoCompeticaoV2Wilddraw} from "./replayCompeticaoV2Wilddraw.ts";
import {registrarQuadro,type QuadroEvento} from "./replayEventoWilddraw.ts";
import type {Entrada} from "../../../../utils/games/bombas.ts";
import type {EstadoLimiar} from "../../../../utils/games/limiar.ts";

export const MOTOR_COMPETICAO_V23="wilddraw-competicao-motor-v2.3" as const;
export const REGRA_COMPETICAO_V23="evento-festival-tematico-v2.3" as const;
type Festival="junino"|"aboboras"|"lanternas";
const temas={
 junino:{nome:"Passos de brasa",historia:"As fogueiras do Jardim despertaram. Corra entre os guardiões para alimentar a chama.",instrucao:"Percorra 4 unidades de terreno para acender 2 s de dano +35%.",cor:"#fbbf24",insignia:"Lacre da Fogueira"},
 aboboras:{nome:"Ecos das máscaras",historia:"As máscaras das Ruínas aprisionaram as vozes dos viajantes. Cada eco rompe o encantamento.",instrucao:"Cada eco recolhido marca inimigos próximos por 3 s.",cor:"#c084fc",insignia:"Lacre da Máscara"},
 lanternas:{nome:"Vigília da luz",historia:"O frio apagou as lanternas das Estufas. Esquive quando a luz falhar para voltar a acendê-la.",instrucao:"A cada 6 s a luz se apaga por 3 s. Esquive para reacender e ganhar um escudo.",cor:"#7dd3fc",insignia:"Lacre da Lanterna"},
} as const;
function invalido():never{throw Error("Replay sazonal V2.3 inválido.");}
function idFestival(edicao:string):Festival|undefined{
 const m=/^festival-(junino|aboboras|lanternas)-20[0-9]{2}$/.exec(edicao);return m?.[1] as Festival|undefined;
}
export function regraCompeticaoV23Suportada(v:unknown):RegraCompetitivaWilddraw|null{
 const r=lerRegraCompetitivaWilddraw(v);if(!r||r.versaoMotor!==MOTOR_COMPETICAO_V23||r.versaoRegra!==REGRA_COMPETICAO_V23)return null;
 const id=idFestival(r.edicao),f=FESTAS_WILDDRAW.find(x=>x.id===id);if(!f)return null;
 let h=0;for(const c of r.edicao)h=(Math.imul(h,31)+c.charCodeAt(0))|0;
 return r.bioma===f.bioma&&r.modo===f.modo&&r.limite===5&&r.semente===(Math.imul(h,0x9e3779b9)>>>0)?r:null;
}
export function temaFestivalWilddraw(r:RegraCompetitivaWilddraw){const id=idFestival(r.edicao);if(!id||!regraCompeticaoV23Suportada(r))return invalido();return temas[id];}
type EstadoFestival={id:Festival;etapa:number;distancia:number;brasaAte:number;tempo:number;apagouAte:number;acesa:boolean;ativacoes:number};
const estados=new WeakMap<EstadoLimiar,EstadoFestival>();
export function resumoFestivalWilddraw(e:EstadoLimiar){
 const f=estados.get(e);if(!f)return null;const t=temas[f.id];
 const progresso=f.id==="junino"?(f.brasaAte>f.tempo?"Chama acesa · "+Math.ceil((f.brasaAte-f.tempo)/60)+"s":"Brasa "+Math.min(100,Math.floor(f.distancia/4*100))+"%"):f.id==="aboboras"?"Ecos libertados "+e.favor+"/4":f.apagouAte>f.tempo&&!f.acesa?"Luz apagada · esquive agora!":"Lanterna acesa";
 return {...t,id:f.id,progresso,ativacoes:f.ativacoes};
}
type Sessao={interno:ReturnType<typeof criarCompeticaoV2Wilddraw>;regra:RegraCompetitivaWilddraw;festival:EstadoFestival};
function nota(e:EstadoLimiar,texto:string){const j=e.jogadores[0];e.eventos.push({tipo:"nota",x:j.x,y:j.y,dono:j.id,texto,feedbackV1:"objetivo"});}
function preparar(x:Sessao){
 const e=x.interno.estado,f=x.festival;if(f.etapa!==e.andar){f.etapa=e.andar;f.distancia=0;f.brasaAte=0;f.tempo=0;f.apagouAte=0;f.acesa=true;}
 if(f.id==="junino")e.modificadorOnda={nome:temas.junino.nome,tipo:"buff",ate:e.passo+2,dano:f.brasaAte>f.tempo?1.35:1,movimento:1};
 if(f.id==="lanternas")e.modificadorOnda={nome:temas.lanternas.nome,tipo:f.apagouAte>f.tempo&&!f.acesa?"debuff":"buff",ate:e.passo+2,dano:1,movimento:f.apagouAte>f.tempo&&!f.acesa?.78:1};
}
export function criarCompeticaoV23Wilddraw(v:unknown):Sessao{
 const r=regraCompeticaoV23Suportada(v);if(!r)return invalido();
 const interno=criarCompeticaoV2Wilddraw({...r,versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2});
 const festival:EstadoFestival={id:idFestival(r.edicao)!,etapa:0,distancia:0,brasaAte:0,tempo:0,apagouAte:0,acesa:true,ativacoes:0};
 estados.set(interno.estado,festival);interno.estado.tituloEvento=FESTAS_WILDDRAW.find(f=>f.id===festival.id)!.nome;
 const x={interno,regra:r,festival};preparar(x);return x;
}
export function passoCompeticaoV23Wilddraw(x:Sessao,q:QuadroEvento){
 const e=x.interno.estado,f=x.festival,j=e.jogadores[0];preparar(x);
 const antes={x:j.x,y:j.y,favor:e.favor,dash:j.dashAte,etapa:e.andar,timer:e.stageTimer};
 const terminou=passoCompeticaoV2Wilddraw(x.interno,q);
 if(terminou)return true;
 if(e.andar!==antes.etapa){preparar(x);return false;}
 if(e.stageTimer<=antes.timer||j.hp<=0)return false;
 f.tempo++;
 if(f.id==="junino"){
  if(f.brasaAte<=f.tempo){f.distancia+=Math.min(.25,Math.hypot(j.x-antes.x,j.y-antes.y));if(f.distancia>=4){f.distancia=0;f.brasaAte=f.tempo+120;f.ativacoes++;nota(e,"Chama acesa");e.eventos.push({tipo:"impacto",x:j.x,y:j.y,dono:j.id,r:1.6,el:"brasa"});}}
 }else if(f.id==="aboboras"){
  if(e.favor>antes.favor){f.ativacoes++;for(const m of e.monstros)if(m.vida>0&&Math.hypot(m.x-j.x,m.y-j.y)<=4.5)m.marca=Math.max(m.marca,e.passo+180);nota(e,"Eco libertado");e.eventos.push({tipo:"impacto",x:j.x,y:j.y,dono:j.id,r:4.5});}
 }else{
  if(f.tempo%360===0){f.apagouAte=f.tempo+180;f.acesa=false;nota(e,"A lanterna apagou");}
  if(!f.acesa&&f.apagouAte>f.tempo&&j.dashAte>antes.dash){f.acesa=true;f.ativacoes++;if(j.escudo<1){j.escudo=1;j.sinalEscudo=e.passo;}nota(e,"Lanterna reacendida");e.eventos.push({tipo:"impacto",x:j.x,y:j.y,dono:j.id,r:1.8,el:"gelo"});}
 }
 preparar(x);return false;
}
export function criarGravadorCompeticaoV23Wilddraw(regra:unknown,prefixo:unknown=[]){
 if(!validarQuadrosCompeticaoV2Wilddraw(prefixo,true))return invalido();
 const x=criarCompeticaoV23Wilddraw(regra),quadros=prefixo.map(q=>[...q] as QuadroEvento);
 for(const q of quadros)for(let i=0;i<q[0];i++)passoCompeticaoV23Wilddraw(x,q);
 return {estado:x.interno.estado,terminou:()=>x.interno.encerrada,ticks:()=>x.interno.ticks,
  passo(entrada:Entrada|undefined,carta:string|null){if(x.interno.encerrada||x.interno.invalida)return invalido();return passoCompeticaoV23Wilddraw(x,registrarQuadro(quadros,entrada,carta));},
  checkpoint:()=>{if(x.interno.invalida)return invalido();return quadros.map(q=>[...q] as QuadroEvento);},
  resultado:()=>({...resultadoCompeticaoV2Wilddraw(x.interno),particao:particaoRankingWilddraw(x.regra)})};
}
export function verificarReplayCompeticaoV23Wilddraw(regra:unknown,quadros:unknown){
 if(!validarQuadrosCompeticaoV2Wilddraw(quadros))return invalido();return criarGravadorCompeticaoV23Wilddraw(regra,quadros).resultado();
}

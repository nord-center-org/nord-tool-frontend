import {amostrarTrocaArmaWilddraw,validarTrocaArmaWilddraw} from "./trocaArmaWilddraw.ts";
import {iniciarAtaqueArmaWilddraw,amostrarAtaqueArmaWilddraw,ataqueArmaValidoWilddraw,trilhasContatoArmaWilddraw,escalaImpactoArmaWilddraw} from "./ataqueArmaWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {ARSENAL_WILDDRAW,ARMAS_FANTASIA_WILDDRAW,armaDaPecaWilddraw,idPecaArmaWilddraw,armaDoCodigoWilddraw,codigoArmaWilddraw,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {criarArmaJogavelWilddraw,poseArmaJogavelWilddraw,gestoArmaWilddraw} from "./armaJogavelWilddraw.ts";
import {ancorasArqueiroWilddraw,POSE_ARQUEIRO_BASE_WILDDRAW} from "./avatarArqueiroWilddraw.ts";
import {OFERTAS_ARSENAL_WILDDRAW,periodoLojaWilddraw} from "./catalogoLojaWilddraw.ts";
import {executarLojaWilddraw,consultarLojaWilddraw} from "./transacoesLojaWilddraw.ts";
import {atributosEquipadosWilddraw,encaixaEquipamento,chaveInventarioWilddraw,inventarioInicialWilddraw,lerInventarioWilddraw,executarAcaoInventarioWilddraw,fichaEquipamento} from "./dadosInventarioWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw,snapshotDaAparenciaWilddraw,aplicarSnapshotEquipamentoWilddraw,type JogadorComEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,armaAtivaLimiar,alcanceArmaLimiar,quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
class Memoria{m=new Map<string,string>();get length(){return this.m.size;}key(i:number){return [...this.m.keys()][i]??null;}getItem(k:string){return this.m.get(k)??null;}setItem(k:string,v:string){this.m.set(k,v);}}
const contexto={modo:"expedicao",ranqueado:false,evento:false,combateV3:true};
const entrada={direcao:null,a:false,b:false};
const criar=()=>criarLimiar({modo:"expedicao",bioma:"jardim",semente:19,sementeCombate:19,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true});
test("13 novas armas são compráveis e equipáveis por recibos reais, kit legado preservado",async()=>{
 const store=new Memoria();store.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:5000,diamantes:7}));store.setItem(chaveInventarioWilddraw(1),JSON.stringify(inventarioInicialWilddraw()));const data=new Date("2026-12-24T12:00Z"),amb={storage:store,agora:()=>data,lock:<T>(_k:string,f:()=>T|Promise<T>)=>Promise.resolve().then(f)};
 assert.equal(inventarioInicialWilddraw().itens.length,7);assert.equal(ARSENAL_WILDDRAW.length,13);assert.equal(OFERTAS_ARSENAL_WILDDRAW.length,13);
 for(const [i,a] of ARSENAL_WILDDRAW.entries()){const produto=idPecaArmaWilddraw(a),id=(i+1).toString(16).padStart(32,"0");assert.equal(armaDaPecaWilddraw(produto),a);assert.equal(fichaEquipamento(produto)?.tipo,"arco");const r=await executarLojaWilddraw(1,{tipo:"compra",operacaoId:id,produto,dia:periodoLojaWilddraw(data),cotacao:consultarLojaWilddraw(1,data,store).todos.find(o=>o.oferta.id===produto)?.cotacao},amb);assert.ok(r.ok,produto+":"+JSON.stringify(r));const item="loja:"+id;assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"equipar",slot:"arco",id:item},store).ok);const inv=lerInventarioWilddraw(1,store);assert.equal(inv.equipados.arco,item);const e=criar();assert.ok(aplicarEquipamentoLocalWilddraw(e.jogadores[0],inv,new Map(),contexto));assert.equal(armaAtivaLimiar(e,e.jogadores[0]),a);}
 assert.equal(lerInventarioWilddraw(1,store).itens.length,20);assert.equal(lerInventarioWilddraw(2,store).itens.length,7);
});
test("cada tipo de arma causa dano real no motor e arcos padrão permanecem inalterados",()=>{
 const vistos=new Set<string>();
 for(const a of ["arco",...ARSENAL_WILDDRAW] as ArmaFantasiaWilddraw[]){const e=criar(),j=e.jogadores[0];if(a!=="arco")j.armaV1=a;const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);const m=e.monstros[0];assert.ok(m,a);e.monstros=[m];j.invulnerável=e.passo+200;j.a={};j.cartas=[];j.cdPulso=0;j.infusões=[];j.familiares=[];j.órbitas=[];e.pulsos=[];m.x=j.x+Math.min(ARMAS_FANTASIA_WILDDRAW[a].classe==="corpo a corpo"?1:2.4,alcanceArmaLimiar(e,j)*.45);m.y=j.y;m.max=m.vida=1000;m.proximo=99999;
 passoLimiar(e,[entrada]);if(a!=="arco"){const fase=j.armaAtaqueV1!;assert.ok(fase,a);assert.equal(fase.arma,a);assert.equal(m.vida,1000,a);assert.equal(e.pulsos.length,0,a);assert.equal(fase.resolvido,false);const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.jogadores[0].armaAtaqueV1,fase);while(e.passo<fase.impacto-1)passoLimiar(e,[entrada]);assert.equal(m.vida,1000,a);assert.equal(e.pulsos.length,0,a);passoLimiar(e,[entrada]);assert.equal(fase.resolvido,true,a);assert.equal(j.cdPulso,fase.fim,a);}else assert.equal(j.armaAtaqueV1,undefined);if(ARMAS_FANTASIA_WILDDRAW[a].classe==="corpo a corpo"){assert.ok(m.vida<1000,a);assert.equal(e.pulsos.length,0,a);}else{assert.ok(e.pulsos.length>0,a);if(a!=="arco"){assert.equal(e.pulsos[0].armaV1,a);const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.equal(q.pulsos[0].armaV1,a);assert.equal(q.jogadores[0].armaV1,a);}for(let i=0;i<20;i++)passoLimiar(e,[entrada]);assert.ok(m.vida<1000,a);}vistos.add(a);
 }assert.equal(vistos.size,14);
});
test("13 modelos independentes, mãos do esqueleto coincidem com a pegada",()=>{const dims=new Set<string>();for(const a of ARSENAL_WILDDRAW){assert.equal(armaDoCodigoWilddraw(codigoArmaWilddraw(a)),a);const m=criarArmaJogavelWilddraw(a),p=poseArmaJogavelWilddraw(a,POSE_ARQUEIRO_BASE_WILDDRAW,.34),pose={...POSE_ARQUEIRO_BASE_WILDDRAW,semArco:true,armaMaos:p.maos};m.posar(p);const anc=ancorasArqueiroWilddraw(pose);assert.deepEqual(anc.bracos[1].mao,p.maos.direita);if(p.maos.esquerda)assert.deepEqual(anc.bracos[0].mao,p.maos.esquerda);assert.deepEqual(m.grupo.position.toArray(),p.maos.direita);const b=new T.Box3().setFromObject(m.grupo).getSize(new T.Vector3());assert.ok([b.x,b.y,b.z].every(x=>Number.isFinite(x)&&x>0&&x<1.7),a);dims.add([b.x,b.y,b.z].map(x=>x.toFixed(3)).join(":"));m.destruir();}assert.equal(dims.size,13);});
test("arma não altera treinamento, ranking, bot, nem quadro antigo",()=>{const e=criar(),j=e.jogadores[0];j.armaV1="martelo-pesado";e.tituloEvento="Teste oficial";assert.equal(armaAtivaLimiar(e,j),"arco");delete e.tituloEvento;j.bot="medio";assert.equal(armaAtivaLimiar(e,j),"arco");assert.equal(armaDoCodigoWilddraw(999),undefined);const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.equal(q.jogadores[0].armaV1,undefined);});

test("arma corporal não acerta através de obstáculo e atinge quando caminho abre",()=>{const e=criar(),j=e.jogadores[0];j.armaV1="espada-pesada";const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);const m=e.monstros[0];e.monstros=[m];j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];j.invulnerável=e.passo+100;j.cdPulso=0;m.x=j.x+.8;m.y=j.y;m.vida=m.max=1000;e.barreiras=[{x:j.x+.4,y:j.y,r:.25,tipo:"pedra"}];e.pulsos=[];passoLimiar(e,[entrada]);assert.equal(m.vida,1000);e.barreiras=[];j.cdPulso=0;passoLimiar(e,[entrada]);const fase=j.armaAtaqueV1!;assert.ok(fase);while(e.passo<fase.impacto)passoLimiar(e,[entrada]);assert.ok(m.vida<1000);});

test("treze gestos contínuos e diferentes, sincronizados ao impacto e recuperação",()=>{
 const assinaturas=new Set<string>();
 for(const arma of ARSENAL_WILDDRAW){
  const a=iniciarAtaqueArmaWilddraw(arma,100,60*ARMAS_FANTASIA_WILDDRAW[arma].intervalo);
  assert.ok(ataqueArmaValidoWilddraw(a));
  const fase=amostrarAtaqueArmaWilddraw(arma,a,a.impacto);
  assert.ok(fase.ativo);assert.equal(fase.fase,fase.impacto);
  const p=poseArmaJogavelWilddraw(arma,POSE_ARQUEIRO_BASE_WILDDRAW,fase.fase,fase.impacto);
  const idle=poseArmaJogavelWilddraw(arma,POSE_ARQUEIRO_BASE_WILDDRAW,1,fase.impacto);
  assert.notDeepEqual(p,idle);
  assert.deepEqual(poseArmaJogavelWilddraw(arma,POSE_ARQUEIRO_BASE_WILDDRAW,0,fase.impacto),idle);
  assinaturas.add(JSON.stringify(gestoArmaWilddraw(arma,fase.impacto,fase.impacto)));
  let anterior=poseArmaJogavelWilddraw(arma,POSE_ARQUEIRO_BASE_WILDDRAW,0,fase.impacto);
  for(let i=1;i<=200;i++){const novo=poseArmaJogavelWilddraw(arma,POSE_ARQUEIRO_BASE_WILDDRAW,i/200,fase.impacto);assert.ok(new T.Vector3(...novo.maos.direita).distanceTo(new T.Vector3(...anterior.maos.direita))<.09,arma);assert.ok(new T.Vector3(...novo.rotacao).distanceTo(new T.Vector3(...anterior.rotacao))<.30,arma);anterior=novo;}
 }
 assert.equal(assinaturas.size,13);
 assert.equal(ataqueArmaValidoWilddraw({arma:"besta",inicio:1,impacto:0,fim:2,resolvido:false}),false);
});

test("contatos de lâmina, estocada e martelo possuem trilhas e duração próprias",()=>{
 const a={x:2,y:2},b={x:3,y:2};
 const espada=trilhasContatoArmaWilddraw("espada-curta",a,b,.05),lanca=trilhasContatoArmaWilddraw("lanca",a,b,.05),martelo=trilhasContatoArmaWilddraw("martelo",a,b,.05);
 assert.equal(espada.length,12);assert.equal(lanca.length,3);assert.equal(martelo.length,10);
 assert.ok(trilhasContatoArmaWilddraw("martelo-pesado",a,b,.05)[0].ate.x>martelo[0].ate.x);
 assert.equal(trilhasContatoArmaWilddraw("espada-curta",a,b,.3).length,0);
});

test("reserva usa arma de verdade e nunca soma os dois bônus de equipamento",async()=>{
 const store=new Memoria();store.setItem("nord:wilddraw:saldo:v1:1",JSON.stringify({moedas:500,diamantes:0}));store.setItem(chaveInventarioWilddraw(1),JSON.stringify(inventarioInicialWilddraw()));const data=new Date("2026-12-24T12:00Z"),amb={storage:store,agora:()=>data,lock:<T>(_k:string,f:()=>T|Promise<T>)=>Promise.resolve().then(f)},produto=idPecaArmaWilddraw("martelo-pesado"),id="77777777777777777777777777777777";
 const original=lerInventarioWilddraw(1,store),antes=atributosEquipadosWilddraw(original);
 assert.ok(encaixaEquipamento("arco","armaReserva"));assert.equal(encaixaEquipamento("torso","armaReserva"),false);
 const r=await executarLojaWilddraw(1,{tipo:"compra",operacaoId:id,produto,dia:periodoLojaWilddraw(data),cotacao:consultarLojaWilddraw(1,data,store).todos.find(o=>o.oferta.id===produto)?.cotacao},amb);assert.ok(r.ok);
 assert.ok(executarAcaoInventarioWilddraw(1,{tipo:"equipar",slot:"armaReserva",id:"loja:"+id},store).ok);
 const inv=lerInventarioWilddraw(1,store);assert.deepEqual(atributosEquipadosWilddraw(inv),antes);assert.equal(inv.equipados.arco,original.equipados.arco);
 const e=criar(),j=e.jogadores[0];assert.ok(aplicarEquipamentoLocalWilddraw(j,inv,new Map([["loja:"+id,3]]),contexto));assert.equal(j.armaPrincipalV1,"arco");assert.equal(j.armaReservaV1,"martelo-pesado");assert.notDeepEqual((j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonus,(j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonusReserva);
});
test("A confirma oferta sem trocar; troca bloqueia disparos até o fim, depois ataque com arma certa e retorna sem cura",()=>{
 const e=criar(),j=e.jogadores[0],eq={arco:"arco-freixo",armaReserva:idPecaArmaWilddraw("martelo-pesado")};assert.ok(aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(0,eq,contexto),contexto));
 const oferta=e.ofertas[0];if(oferta){passoLimiar(e,[{...entrada,a:true}]);assert.equal(j.armaTrocaV1,undefined);}passoLimiar(e,[entrada]);const alvo=e.monstros[0];e.monstros=[alvo];j.invulnerável=e.passo+1000;j.hp=j.teto*.55;const hp=j.hp;alvo.x=j.x+.9;alvo.y=j.y;alvo.max=alvo.vida=1000;alvo.proximo=999999;j.cdPulso=0;e.pulsos=[];
 passoLimiar(e,[{...entrada,a:true}]);const a=j.armaTrocaV1!;assert.ok(a);assert.equal(armaAtivaLimiar(e,j),"arco");assert.equal(e.pulsos.length,0);assert.ok(validarTrocaArmaWilddraw(j));const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.jogadores[0].armaTrocaV1,a);
 assert.equal(amostrarTrocaArmaWilddraw(j,a.inicio).arma,"arco");assert.equal(amostrarTrocaArmaWilddraw(j,(a.inicio+a.fim)/2).arma,"martelo-pesado");
 while(e.passo<a.fim-1){passoLimiar(e,[{...entrada,a:true}]);assert.equal(armaAtivaLimiar(e,j),"arco");assert.equal(e.pulsos.length,0);assert.equal(alvo.vida,1000);}
 passoLimiar(e,[{...entrada,a:true}]);assert.equal(armaAtivaLimiar(e,j),"martelo-pesado");assert.equal(j.armaTrocaV1,undefined);assert.equal(j.armaAlternadaV1,true);assert.ok(j.hp<=hp);assert.deepEqual((j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonus,(j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonusReserva);
 for(let i=0;i<125&&alvo.vida===1000;i++)passoLimiar(e,[{...entrada,a:true}]);assert.ok(alvo.vida<1000);assert.equal(e.pulsos.length,0);assert.equal(j.armaAlternadaV1,true);
 // Releasing A is required before swapping back; the held input does not oscillate.
 passoLimiar(e,[entrada]);passoLimiar(e,[{...entrada,a:true}]);const volta=j.armaTrocaV1!;assert.ok(volta);while(e.passo<volta.fim)passoLimiar(e,[entrada]);assert.equal(armaAtivaLimiar(e,j),"arco");assert.equal(j.armaAlternadaV1,undefined);assert.ok(j.hp<=hp);assert.deepEqual((j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonus,(j as JogadorComEquipamentoWilddraw).equipamentoPermanenteV1?.bonusPrincipal);
});
test("treino rejeita o segundo slot e quadro inválido de troca; posição intermediária suave",()=>{
 const e=criar(),j=e.jogadores[0],eq={arco:"arco-freixo",armaReserva:idPecaArmaWilddraw("besta")};
 assert.equal(snapshotDaAparenciaWilddraw(0,eq,{...contexto,evento:true}),undefined);assert.equal(validarTrocaArmaWilddraw({armaReservaV1:"besta"}),false);
 assert.ok(aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(0,eq,contexto),contexto));assert.equal(validarTrocaArmaWilddraw(j),true);
 const pose0=poseArmaJogavelWilddraw("besta",POSE_ARQUEIRO_BASE_WILDDRAW,1,.39,0),pose1=poseArmaJogavelWilddraw("besta",POSE_ARQUEIRO_BASE_WILDDRAW,1,.39,1);assert.ok(pose1.maos.direita[2]<pose0.maos.direita[2]);assert.notDeepEqual(pose1.rotacao,pose0.rotacao);
});


test("efeitos de contato usam dano liquido real, inclusive critico e HP restante",()=>{
 for(const [arma,hp,oficial] of [["martelo-pesado",1000,false],["adaga",3,false],["arco",1000,false],["arco",1000,true]] as const){
  const e=criar(),j=e.jogadores[0];if(arma!=="arco")j.armaV1=arma;if(oficial)e.tituloEvento="oficial";
  const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);const m=e.monstros[0];e.monstros=[m];e.barreiras=[];j.invulnerável=e.passo+200;j.a={crítico:1};j.cartas=[];j.cdPulso=0;j.infusões=[];j.familiares=[];j.órbitas=[];e.pulsos=[];m.x=j.x+.8;m.y=j.y;m.vida=m.max=hp;m.proximo=99999;
  let evento:typeof e.eventos[number]|undefined;for(let i=0;i<100&&!evento;i++){passoLimiar(e,[entrada]);evento=e.eventos.find(v=>v.tipo==="impacto"&&v.impactoCritico!==undefined);}
  assert.ok(evento,arma);const liquido=hp-Math.max(0,m.vida);assert.ok(liquido>0);
  if(oficial){assert.equal(evento.danoContatoArma,undefined);continue;}
  assert.equal(evento.danoContatoArma,liquido,arma);assert.equal(evento.impactoCritico,liquido,arma);
 }
});
test("contato pesado em 3D e fallback escala a mesma trilha sem aumentar particulas",()=>{
 const o={x:1,y:2},a={x:2,y:2};for(const arma of ["martelo-pesado","adaga","espada-curta"] as const){
  const fraco=trilhasContatoArmaWilddraw(arma,o,a,.08,4),forte=trilhasContatoArmaWilddraw(arma,o,a,.08,80),legado=trilhasContatoArmaWilddraw(arma,o,a,.08);
  assert.equal(fraco.length,forte.length);assert.equal(forte.length,legado.length);assert.ok(forte[0].raio>fraco[0].raio);
  const distancia=(v:typeof fraco[0])=>Math.hypot(v.ate.x-a.x,v.ate.y-a.y);assert.ok(distancia(forte[0])>distancia(fraco[0]));
  assert.deepEqual(trilhasContatoArmaWilddraw(arma,o,a,.08,NaN),legado);
 }
 assert.equal(escalaImpactoArmaWilddraw(1e6),1.65);assert.equal(escalaImpactoArmaWilddraw(0),.62);assert.equal(escalaImpactoArmaWilddraw(undefined),1);
});

test("motivo da derrota vem do abate real, com identidade exata e sem mudar ranking oficial",()=>{
 for(const [arma,els,esperado,oficial] of [["adaga",[],"corte",false],["martelo-pesado",[],"impacto",false],["arco",["gelo"],"gelo",false],["arco",[],"perfuracao",true]] as const){
  const e=criar(),j=e.jogadores[0];j.armaV1=arma;if(oficial)e.tituloEvento="oficial";
  const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);
  const m=e.monstros[0];e.monstros=[m];e.barreiras=[];j.invulnerável=e.passo+200;j.a={};j.cartas=[];j.cdPulso=0;j.infusões=[...els];j.familiares=[];j.órbitas=[];e.pulsos=[];m.x=j.x+.8;m.y=j.y;m.vida=1;m.proximo=99999;
  let evento:typeof e.eventos[number]|undefined;
  for(let i=0;i<100&&!evento;i++){passoLimiar(e,[entrada]);evento=e.eventos.find(v=>v.tipo==="abate");}
  assert.ok(evento,arma);assert.equal(e.monstros.some(o=>o.id===m.id),false);
  if(oficial)assert.equal(evento.derrotaVisual,undefined);
  else{assert.equal(evento.derrotaVisual?.id,m.id);assert.equal(evento.derrotaVisual?.motivo,esperado);assert.ok(Math.abs(Math.hypot(evento.derrotaVisual!.dx,evento.derrotaVisual!.dy)-1)<.001);}
 }
});
test("queda do jogador registra causa e direcao do projetil letal mas nao escudo nem retorno",()=>{
 for(const caso of ["letal","escudo","retorno","oficial"] as const){
  const e=criar(),j=e.jogadores[0];const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);e.monstros=[];e.barreiras=[];j.a={};j.cartas=[];j.invulnerável=0;j.hp=1;
  if(caso==="escudo")j.escudo=1;if(caso==="retorno")j.revives=1;if(caso==="oficial")e.tituloEvento="oficial";
  e.pulsos=[{id:999,sx:j.x-.2,sy:j.y,x:j.x-.2,y:j.y,vx:.2,vy:0,dono:-1,dano:40,t:100,inimigo:true,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:["gelo"],r:.25}];
  passoLimiar(e,[entrada]);const ev=e.eventos.find(v=>v.tipo==="queda");
  if(caso==="letal"){assert.equal(j.hp,0);assert.deepEqual(ev?.derrotaVisual,{id:j.id,motivo:"gelo",dx:1,dy:0});}
  else if(caso==="oficial"){assert.equal(j.hp,0);assert.ok(ev);assert.equal(ev.derrotaVisual,undefined);}
  else {assert.ok(j.hp>0,caso);assert.equal(ev,undefined);}
 }
});
test("dano persistente letal nao e atribuido falsamente a arma equipada",()=>{
 const e=criar(),j=e.jogadores[0];const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);const m=e.monstros[0];e.monstros=[m];e.barreiras=[];j.invulnerável=e.passo+200;j.a={};j.cartas=[];j.cdPulso=99999;j.familiares=[];j.órbitas=[];e.pulsos=[];m.x=j.x+3;m.y=j.y;m.vida=1;m.proximo=99999;m.dot={x:15,y:e.passo+200};m.fase=j.id;
 let ev:typeof e.eventos[number]|undefined;for(let i=0;i<25&&!ev;i++){passoLimiar(e,[entrada]);ev=e.eventos.find(v=>v.tipo==="abate");}
 assert.equal(ev?.derrotaVisual?.motivo,"persistente");assert.equal(ev?.derrotaVisual?.id,m.id);
});

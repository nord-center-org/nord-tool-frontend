import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {TICKS_CHEFE} from "./combateWilddraw.ts";
import {calcularDificuldadeCapituloWilddraw,fatoresDificuldadeCapituloWilddraw,fixarDificuldadeCapituloWilddraw,lerDificuldadeCapituloWilddraw,validarDificuldadeCapituloWilddraw} from "./dificuldadeCapituloWilddraw.ts";
import {aplicarEquipamentoLocalWilddraw} from "../../components/games/jogos/limiar/atributosPermanentesWilddraw.ts";
import {inventarioInicialWilddraw} from "../../components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {desserializar} from "./espelho.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
const V={direcao:null,a:false,b:false} as const;
const ctx={modo:"expedicao",evento:false,ranqueado:false,combateV3:true,equilibrioLivreV1:true};
const store=()=>{const m=new Map<string,string>();return {getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};};
const criar=(replay=false,cap=1,raiz=20)=>criarLimiar({modo:"expedicao",bioma:"jardim",semente:raiz,sementeCombate:55,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,capituloInicial:cap,capituloReplay:replay?true:undefined});
function equipar(e:EstadoLimiar){aplicarEquipamentoLocalWilddraw(e.jogadores[0],inventarioInicialWilddraw(),new Map(),ctx,{vida:30,arma:.2,passo:.05,critico:.08,esquiva:.05,reducao:.15,resistencia:.1,familiar:.15});}
function abrir(e:EstadoLimiar){for(const j of e.jogadores)if(e.ofertas[j.id])aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]);passoLimiar(e,[V]);}
test("nível real e equipamento efetivo elevam moderadamente as curvas, sem apagar o ganho",()=>{
 const a=criar(),b=criar(),c=criar();equipar(b);equipar(c);c.jogadores[0].nível=25;
 const fa=fatoresDificuldadeCapituloWilddraw(calcularDificuldadeCapituloWilddraw(a)),fb=fatoresDificuldadeCapituloWilddraw(calcularDificuldadeCapituloWilddraw(b)),fc=fatoresDificuldadeCapituloWilddraw(calcularDificuldadeCapituloWilddraw(c));
 assert.equal(fa.vida,1);assert.ok(fb.vida>fa.vida&&fc.vida>fb.vida&&fc.dano<1.23&&fc.movimento<1.1);
 for(const e of [a,b,c]){fixarDificuldadeCapituloWilddraw(e);abrir(e);}
 assert.deepEqual(a.monstros.map(m=>m.classe),b.monstros.map(m=>m.classe));assert.equal(a.monstros.length,c.monstros.length);
 assert.ok(b.monstros.every((m,i)=>m.max>=a.monstros[i].max));assert.ok(c.monstros.some((m,i)=>m.max>b.monstros[i].max));
});
test("primeira entrada fixa a ficha; mudança de nível, morte/replay e equipamentos não recalculam",()=>{
 const s=store(),a=criar();equipar(a);a.jogadores[0].nível=12;fixarDificuldadeCapituloWilddraw(a,1,s);
 const original=a.dificuldadeCapituloV1!;abrir(a);a.jogadores[0].nível=60;fixarDificuldadeCapituloWilddraw(a,1,s);assert.deepEqual(a.dificuldadeCapituloV1,original);
 const tardio=criar();abrir(tardio);passoLimiar(tardio,[V]);fixarDificuldadeCapituloWilddraw(tardio,1,s);assert.equal(tardio.dificuldadeCapituloV1,undefined);
 const b=criar(true);fixarDificuldadeCapituloWilddraw(b,1,s);assert.deepEqual(b.dificuldadeCapituloV1,original);
 const c=criar();fixarDificuldadeCapituloWilddraw(c,2,s);assert.notDeepEqual(c.dificuldadeCapituloV1,original);
 assert.equal(lerDificuldadeCapituloWilddraw(1,21,1,s),undefined);
 const legado=criar(true,2);fixarDificuldadeCapituloWilddraw(legado,1,s);assert.equal(legado.dificuldadeCapituloV1?.legado,true);assert.equal(fatoresDificuldadeCapituloWilddraw(legado.dificuldadeCapituloV1).vida,1);
});
test("novo capítulo real captura nível alcançado uma vez, ficha anterior fica intacta",()=>{
 const s=store(),e=criar();fixarDificuldadeCapituloWilddraw(e,1,s);const antigo=e.dificuldadeCapituloV1!;
 abrir(e);e.jogadores[0].nível=25;e.jogadores[0].cdPulso=1e6;e.tempoCapitulo=TICKS_CHEFE-1;e.subchefeInvocado=true;e.monstros=[];e.barreiras=[];
 passoLimiar(e,[V]);const m=e.monstros.find(m=>m.classe==="chefe")!;assert.ok(m);m.x=13;m.y=9;m.proximo=1e6;e.barreiras=[];e.campoWilddraw=undefined;e.sementeTerreno=20;
 // Projétil real da fixture encerra o chefe, sem falsear o contador.
 e.pulsos=[{id:99999,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:0,dano:100000,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.2}];
 passoLimiar(e,[V]);for(let i=0;i<4&&e.andar===1;i++)abrir(e);
 assert.equal(e.andar,2);assert.equal(e.dificuldadeCapituloV1?.nivel,25);assert.equal(e.dificuldadeCapituloV1?.capitulo,2);fixarDificuldadeCapituloWilddraw(e,1,s);
 assert.deepEqual(lerDificuldadeCapituloWilddraw(1,20,1,s),antigo);assert.equal(lerDificuldadeCapituloWilddraw(1,20,2,s)?.nivel,25);
});
test("save e quadro congelam perfil e rejeitam alteração de capítulo; eventos, legado e bots fora",()=>{
 const a=criar();equipar(a);fixarDificuldadeCapituloWilddraw(a);const q=desserializar(quadroLimiar(a,0)) as Record<string,unknown>;
 assert.deepEqual(expandirQuadroLimiar(q)?.dificuldadeCapituloV1,a.dificuldadeCapituloV1);
 assert.equal(expandirQuadroLimiar({...q,dificuldadeCapituloV1:{...a.dificuldadeCapituloV1,nivel:101}}),null);
 assert.equal(validarDificuldadeCapituloWilddraw(a.dificuldadeCapituloV1,20,2),false);
 const salvo=decodificarEstadoNativo(codificarEstadoNativo(a)) as EstadoLimiar;assert.deepEqual(salvo.dificuldadeCapituloV1,a.dificuldadeCapituloV1);
 const evento=criarLimiar({modo:"surto",bioma:"jardim",semente:20,bots:[null],combateV3:true,terrenoProcedural:true,evento:{id:"qa",nome:"QA",edicao:"qa"}});
 fixarDificuldadeCapituloWilddraw(evento);assert.equal(evento.dificuldadeCapituloV1,undefined);
});

// Q18: desafio explicitamente escolhido recalcula a dificuldade do replay sem tocar a ficha normal.
import {pedidoDesafioCapituloWilddraw,ehDesafioCapituloWilddraw,DESAFIO_CAPITULO_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
test("desafio especial só é oferecido em capítulo concluído e nunca é tentativa oficial",()=>{
 const c={raiz:20,capitulo:1,bioma:"jardim" as const},atual={...c,capitulo:2};
 const p=pedidoDesafioCapituloWilddraw(c,atual);assert.ok(p?.capituloReplay);assert.ok(ehDesafioCapituloWilddraw(p.modo,p.capituloReplay,p.evento));
 assert.equal(p.evento?.edicao,undefined);assert.equal(pedidoDesafioCapituloWilddraw(atual,atual),undefined);assert.equal(pedidoDesafioCapituloWilddraw({...c,raiz:21},atual),undefined);
 assert.equal(ehDesafioCapituloWilddraw("expedicao",false,DESAFIO_CAPITULO_WILDDRAW),false);
 assert.equal(ehDesafioCapituloWilddraw("surto",true,DESAFIO_CAPITULO_WILDDRAW),false);
 assert.equal(ehDesafioCapituloWilddraw("expedicao",true,{...DESAFIO_CAPITULO_WILDDRAW,edicao:"mensal-qa"}),false);
});
test("replay normal mantém ficha; desafio usa nível e equipamento reais, não muda referência e congela durante a luta",()=>{
 const s=store(),a=criar();fixarDificuldadeCapituloWilddraw(a,1,s);const original=a.dificuldadeCapituloV1!;
 const normal=criar(true),desafio=criar(true);equipar(normal);equipar(desafio);
 normal.jogadores[0].nível=desafio.jogadores[0].nível=16;
 fixarDificuldadeCapituloWilddraw(normal,1,s);fixarDificuldadeCapituloWilddraw(desafio,1,s,true);
 const perfil=desafio.dificuldadeCapituloV1!;assert.equal(perfil.desafio,true);assert.equal(perfil.nivel,16);assert.ok(perfil.equipamento>0);assert.deepEqual(normal.dificuldadeCapituloV1,original);assert.deepEqual(lerDificuldadeCapituloWilddraw(1,20,1,s),original);
 abrir(normal);abrir(desafio);assert.ok(desafio.monstros.some((m,i)=>m.max>normal.monstros[i].max));
 desafio.jogadores[0].nível=90;fixarDificuldadeCapituloWilddraw(desafio,1,s,true);assert.deepEqual(desafio.dificuldadeCapituloV1,perfil);
 const q=desserializar(quadroLimiar(desafio,0)) as Record<string,unknown>;assert.deepEqual(expandirQuadroLimiar(q)?.dificuldadeCapituloV1,perfil);assert.equal(expandirQuadroLimiar({...q,capituloReplay:undefined}),null);
 const novo=criar(true,3);equipar(novo);fixarDificuldadeCapituloWilddraw(novo,1,s,true);assert.equal(lerDificuldadeCapituloWilddraw(1,20,3,s),undefined);assert.ok(novo.dificuldadeCapituloV1?.desafio);
 const naoReplay=criar();fixarDificuldadeCapituloWilddraw(naoReplay,1,s,true);assert.notEqual(naoReplay.dificuldadeCapituloV1?.desafio,true);
});

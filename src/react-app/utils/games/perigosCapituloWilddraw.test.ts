import assert from "node:assert/strict";
import { test } from "node:test";
import { criarLimiar, passoLimiar, quadroLimiar, expandirQuadroLimiar } from "./limiar.ts";
import { desserializar } from "./espelho.ts";
import { BIOMAS_WILDDRAW } from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import { mapaDaPartidaWilddraw } from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import { fasePerigoWilddraw, fatorMovimentoPerigoWilddraw, pontoSeguroPerigosWilddraw, tipoPerigoBiomaWilddraw, perfilPerigoVisualWilddraw, atualizarDesarmePerigoWilddraw, PERFIL_PERIGO_WILDDRAW, TICKS_DESARME_WILDDRAW } from "./perigosCapituloWilddraw.ts";
import type { BiomaLimiar } from "./limiar.ts";
const V={direcao:null,a:false,b:false} as const;
const A={...V,a:true};
const d=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
function jogo(bioma:BiomaLimiar,capitulo=2,semente=271,on=true){
 return criarLimiar({modo:"expedicao",bioma,semente,sementeCombate:99,bots:[null],combateV3:true,fluxoV2:true,objetivosCapituloV1:true,perigosCapituloV1:on?true:undefined,capituloInicial:capitulo,terrenoProcedural:true,campoNovo:true});
}
test("vinte biomas, quatro famílias e controles caminháveis longe do spawn e metas",()=>{
 const temas=new Set<string>();
 for(const b of BIOMAS_WILDDRAW){
   const e=jogo(b.id),r=jogo(b.id),mapa=mapaDaPartidaWilddraw(e)!;
   assert.deepEqual(e.perigosCapitulo,r.perigosCapitulo);
   assert.ok(e.perigosCapitulo?.length,b.id+" sem perigo");assert.ok(e.perigosCapitulo!.length<=2);
   for(const p of e.perigosCapitulo!){
     temas.add(p.tipo);assert.equal(p.tipo,tipoPerigoBiomaWilddraw(b.id));assert.ok(mapa.anda(p.x,p.y,p.raio+.65));assert.ok(mapa.anda(p.controle.x,p.controle.y,.5));
     assert.ok(e.jogadores.every(j=>d(p,j)>p.raio+4&&d(p.controle,j)>4));
     assert.ok(e.objetivoCapitulo!.alvos.every(a=>d(p,a)>a.raio+p.raio+1.35&&d(p.controle,a)>a.raio+2.35));
     assert.ok(d(p,p.controle)>p.raio+1);
     assert.equal(pontoSeguroPerigosWilddraw(e.perigosCapitulo,p),false);assert.equal(pontoSeguroPerigosWilddraw(e.perigosCapitulo,p.controle),false);
     assert.ok([0,1,2,3].every(i=>mapa.anda(p.x+Math.cos(i*Math.PI/2)*(p.raio+.72),p.y+Math.sin(i*Math.PI/2)*(p.raio+.72),.3)));
   }
   passoLimiar(e,[A]);assert.ok(e.monstros.every(m=>pontoSeguroPerigosWilddraw(e.perigosCapitulo,m)),b.id+" spawn sobre perigo");
 }
 assert.equal(temas.size,4);
});
test("aviso antecede ativação e pulso, desarme tem presença e é permanente",()=>{
 const e=jogo("jardim");const p=e.perigosCapitulo![0],c=PERFIL_PERIGO_WILDDRAW[p.tipo];
 assert.equal(fasePerigoWilddraw(p,0).fase,"dormindo");
 const inicio=c.dormindo-p.atraso;
 assert.equal(fasePerigoWilddraw(p,inicio).fase,"aviso");
 assert.equal(fasePerigoWilddraw(p,inicio+c.aviso-1).pulso,false);
 assert.equal(fasePerigoWilddraw(p,inicio+c.aviso).pulso,true);
 for(let i=0;i<40;i++)atualizarDesarmePerigoWilddraw(p,[{...p.controle,hp:100}]);assert.equal(p.desarme,40);
 atualizarDesarmePerigoWilddraw(p,[{...p.controle,hp:0}]);assert.equal(p.desarme,38);
 for(let i=0;i<TICKS_DESARME_WILDDRAW;i++)atualizarDesarmePerigoWilddraw(p,[{...p.controle,hp:100}]);
 assert.equal(p.desarmado,true);assert.equal(fasePerigoWilddraw(p,inicio+c.aviso).fase,"desarmado");
});
test("os quatro perigos retiram HP de jogadores e mobs no motor, sem dano durante aviso",()=>{
 for(const bioma of ["jardim","geada","cratera-rubra","eclipse"] as const){
   const e=jogo(bioma);passoLimiar(e,[A]);const p=e.perigosCapitulo![0],c=PERFIL_PERIGO_WILDDRAW[p.tipo],j=e.jogadores[0];
   e.perigosCapitulo=[p];j.x=p.x;j.y=p.y;j.invulnerável=0;j.escudo=0;j.a={};j.cdPulso=99999;j.cartas=[];j.familiares=[];j.órbitas=[];
   const m=e.monstros[0];m.x=p.x;m.y=p.y;m.proximo=99999;m.vida=1000;m.max=1000;e.monstros=[m];e.pulsos=[];
   const tIni=c.dormindo-p.atraso-1;e.tempoCapitulo=tIni;const hp=j.hp,vida=m.vida;
   passoLimiar(e,[V]);assert.equal(j.hp,hp,bioma+" aviso");assert.equal(m.vida,vida);
   e.tempoCapitulo=c.dormindo+c.aviso-p.atraso-1;
   passoLimiar(e,[V]);assert.ok(j.hp<hp,bioma+" jogador");assert.ok(m.vida<vida,bioma+" mob");
 }
});
test("gelo reduz movimento de qualquer ator somente na fase ativa",()=>{
 const p=jogo("geada").perigosCapitulo![0],c=PERFIL_PERIGO_WILDDRAW.gelo;
 assert.equal(fatorMovimentoPerigoWilddraw([p],p,0),1);
 const ativo=c.dormindo+c.aviso-p.atraso;
 assert.equal(fatorMovimentoPerigoWilddraw([p],p,ativo),c.movimento);
 assert.equal(fatorMovimentoPerigoWilddraw([p],p.controle,ativo),1);
 p.desarmado=true;assert.equal(fatorMovimentoPerigoWilddraw([p],p,ativo),1);
});
test("desarme real pelo personagem, mantém progresso no quadro remoto e sem perigos legados",()=>{
 const e=jogo("jardim");passoLimiar(e,[A]);const p=e.perigosCapitulo![0];
 e.jogadores[0].x=p.controle.x;e.jogadores[0].y=p.controle.y;e.monstros=[];e.pulsos=[];
 for(let i=0;i<TICKS_DESARME_WILDDRAW;i++)passoLimiar(e,[V]);
 assert.ok(p.desarmado);
 const quadro=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;
 assert.deepEqual(quadro.perigosCapitulo,e.perigosCapitulo);
 const ruim=desserializar(quadroLimiar(e,0)) as typeof quadro;ruim.perigosCapitulo=[{...p,tipo:"invalido" as typeof p.tipo}];assert.equal(expandirQuadroLimiar(ruim),null);
 assert.equal(jogo("jardim",2,271,false).perigosCapitulo,undefined);
 const outra=criarLimiar({modo:"surto",bioma:"jardim",semente:1,bots:[null],combateV3:true,perigosCapituloV1:true});assert.equal(outra.perigosCapitulo,undefined);
});

test("cada um dos vinte biomas tem identidade legível e material visual próprio",()=>{const perfis=BIOMAS_WILDDRAW.map(b=>perfilPerigoVisualWilddraw(b.id));assert.equal(new Set(perfis.map(p=>p.nome)).size,20);assert.equal(new Set(perfis.map(p=>p.material)).size,20);assert.ok(perfis.every(p=>/^#[0-9a-f]{6}$/i.test(p.luz)&&/^#[0-9a-f]{6}$/i.test(p.sombra)));});

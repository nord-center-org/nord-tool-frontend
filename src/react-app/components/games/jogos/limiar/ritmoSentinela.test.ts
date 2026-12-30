import assert from "node:assert/strict";
import {test} from "node:test";
import {aplicarCartaLimiar,criarLimiar,LARGURA_LIMIAR as W,ALTURA_LIMIAR as H,passoLimiar,type BiomaLimiar} from "../../../../utils/games/limiar.ts";
import {BIOMAS_JOGAVEIS} from "./catalogoBiomasWilddraw.ts";
import {SENTINELA_WILDDRAW} from "./eventosWilddraw.ts";
import {inimigoSentinela,margemSentinela as margem} from "./inimigosSentinela.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";

function comecar(semente:number,bioma:BiomaLimiar){
  const e=criarLimiar({modo:"surto",bioma,semente,terrenoProcedural:true,campoNovo:true,fluxoV2:true,bots:[null],evento:SENTINELA_WILDDRAW});
  aplicarCartaLimiar(e,e.jogadores[0],e.ofertas[0].cartas[0]);passoLimiar(e,[]);
  assert.equal(e.fase,"batalha");
  return e;
}
test("a arena do Sentinela é seca, com entrada pelas quatro bordas em todos os biomas",()=>{
  for(const bioma of BIOMAS_JOGAVEIS)for(const semente of [31,125,991]){
    const e=comecar(semente,bioma),mapa=mapaDaPartidaWilddraw(e)!;
    assert.ok(mapa.campo?.aberto);
    assert.equal(e.barreiras.length,0);
    assert.equal(e.jogadores[0].x,W/2);
    assert.equal(e.jogadores[0].y,H/2);
    const lados=new Set<string>();
    for(const b of e.monstros){
      const lado=b.x===margem?"esquerda":b.x===W-margem?"direita":b.y===margem?"alto":b.y===H-margem?"baixo":null;
      assert.ok(lado);
      lados.add(lado);
      assert.ok(mapa.anda(b.x,b.y,.38));
    }
    assert.equal(lados.size,4);
  }
});

test("Sentinela avança lentamente e o Vigia dispara um projétil por ataque espaçado",()=>{
  const e=comecar(311,"geada");
  const vigia=e.monstros.find(m=>m.tipo==="vigia")!;
  const p=e.jogadores[0];
  assert.ok(vigia.proximo-e.passo>=240);
  e.monstros=[vigia];p.cdPulso=100_000;p.invulnerável=100_000;
  vigia.x=p.x+4;vigia.y=p.y;
  for(let i=0;i<90;i++){passoLimiar(e,[]);assert.ok(!e.pulsos.some(x=>x.inimigo));}
  assert.ok(vigia.x>p.x+3.0&&vigia.x<p.x+3.2);
  while(e.passo+1<vigia.proximo){passoLimiar(e,[]);assert.ok(!e.pulsos.some(x=>x.inimigo));}
  passoLimiar(e,[]);
  assert.equal(e.pulsos.filter(x=>x.inimigo).length,1);
  assert.ok(vigia.proximo-e.passo>=390);
  assert.ok(inimigoSentinela("vesper",40,1).velocidade<.031);
  assert.ok(inimigoSentinela("colosso",40,1).intervalo>350);
});

test("Sentinela moderno permite vencer o primeiro chefe com escolhas comuns e progressao gradual",()=>{
  const cenarios=[["jardim",31,1],["geada",125,1],["jardim",991,1],["geada",21,2],["eclipse",17,1],["jardim",87,1]] as const;
  for(const [bioma,semente,n] of cenarios){
    const e=criarLimiar({modo:"surto",bioma,semente,sementeCombate:semente,terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true,sentinelaDefesaV1:true,bots:Array(n).fill(null),evento:SENTINELA_WILDDRAW});
    for(let t=0;t<12000&&e.fase!=="fim"&&e.andar<=5;t++){
      for(const j of e.jogadores){
        const oferta=e.ofertas[j.id];if(oferta?.cartas.length)aplicarCartaLimiar(e,j,oferta.cartas[0]);
      }
      passoLimiar(e,[]);
    }
    assert.equal(e.chefes,1,`seed ${semente}: primeiro chefe precisa cair`);
    assert.ok(e.andar>=6&&e.defesaSentinela!.integridade>0,`seed ${semente}: santuário deve sobreviver`);
    assert.ok(e.jogadores.some(j=>j.hp>0));
  }
});
test("perfis da Sentinela preservam ataque lento mas escalam com ondas e cooperacao",()=>{
  for(const tipo of ["muda","vesper","vigia","colosso"] as const){
    const inicio=inimigoSentinela(tipo,1,1),chefe=inimigoSentinela(tipo,5,1),tarde=inimigoSentinela(tipo,30,1),coop=inimigoSentinela(tipo,5,4);
    assert.ok(chefe.vida>inicio.vida&&tarde.vida>chefe.vida&&coop.vida>chefe.vida);
    assert.ok(tarde.dano>chefe.dano&&tarde.velocidade>chefe.velocidade);
    assert.ok(tarde.velocidade<=inicio.velocidade*1.3&&tarde.intervalo>=inicio.intervalo*.82);
    assert.equal(coop.dano,chefe.dano);assert.equal(coop.velocidade,chefe.velocidade);
  }
});

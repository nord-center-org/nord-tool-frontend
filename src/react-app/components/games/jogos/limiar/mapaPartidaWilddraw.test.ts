import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {formatarCapituloWilddraw,gerarAmostrasNomesWilddraw,nomeCapituloWilddraw} from "./capitulosWilddraw.ts";
import assert from "node:assert/strict";
import {test} from "node:test";
import {criarLimiar,expandirQuadroLimiar,passoLimiar,quadroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import {gerarTerrenoWilddraw} from "./terrenoWilddraw.ts";
import {mapaDaPartidaWilddraw,projetarTerrenoWilddraw,sementeDoAndarWilddraw} from "./mapaPartidaWilddraw.ts";

test("os três biomas jogáveis têm rota entre as regiões sorteadas",()=>{
  for(const bioma of ["jardim","geada","eclipse"] as const)for(let s=0;s<25;s++){
    const mapa=mapaDaPartidaWilddraw({sementeTerreno:s,bioma,andar:1})!;
    for(const i of gerarTerrenoWilddraw(s,bioma).ilhas){
      const c=projetarTerrenoWilddraw([i.x,i.y,i.z]);
      assert.ok(mapa.pontos.some(p=>Math.hypot(p.x-c.x,p.y-c.y)<.55),bioma+" "+s+" região sem acesso");
    }
  }
});
test("o host, o espelho e as oito vagas usam o terreno da partida",()=>{
  const jogo=criarLimiar({modo:"expedicao",bioma:"jardim",semente:22,terrenoProcedural:true,bots:Array(8).fill(null)});
  const mapa=mapaDaPartidaWilddraw(jogo)!;
  assert.ok(jogo.jogadores.every(j=>mapa.anda(j.x,j.y,.26)));
  const convidado=expandirQuadroLimiar(desserializar(quadroLimiar(jogo,5)))!;
  assert.equal(mapaDaPartidaWilddraw(convidado),mapa);
  assert.equal(mapaDaPartidaWilddraw({...jogo,andar:2})?.semente,sementeDoAndarWilddraw(22,2));
  assert.notDeepEqual(mapa.contornos,mapaDaPartidaWilddraw({...jogo,andar:2})?.contornos);
  for(let i=0;i<780;i++)passoLimiar(jogo,jogo.jogadores.map(()=>({direcao:null,a:false,b:false,eixoX:1,eixoY:0})));
  assert.ok(jogo.monstros.length>0);
  assert.ok(jogo.jogadores.every(j=>mapa.anda(j.x,j.y,.26)));
  assert.ok(jogo.monstros.every(m=>mapa.anda(m.x,m.y,.20)));
  assert.equal(mapaDaPartidaWilddraw({...jogo,sementeTerreno:undefined}),undefined);
});

test("o nome segue a semente, o bioma e muda a cada novo capítulo",()=>{
  for(const raiz of [0,1,42,970,0xffffffff])for(const bioma of ["jardim","geada","eclipse","campo-esporos"]){
    const nomes=Array.from({length:8},(_,i)=>{
      const s=sementeDoAndarWilddraw(raiz,i+1);
      const nome=nomeCapituloWilddraw(bioma,s);
      assert.equal(nome,nomeCapituloWilddraw(bioma,s));
      return nome;
    });
    assert.equal(new Set(nomes).size,8);
  }
  assert.match(nomeCapituloWilddraw("campo-esporos",42),/Fungos|Esporos|Copas|Névoa/);
});

test("a Expedição chega ao capítulo 101 sem voltar ao índice dos biomas",()=>{
  const jogo=criarLimiar({modo:"expedicao",bioma:"geada",semente:20,terrenoProcedural:true,bots:[null]});
  jogo.andar=100;
  jogo.fase="batalha";
  jogo.monstros=[];
  passoLimiar(jogo,[]);
  assert.equal(jogo.andar,101);
  assert.equal(formatarCapituloWilddraw(jogo.andar),"101");
  assert.equal(mapaDaPartidaWilddraw(jogo)?.semente,sementeDoAndarWilddraw(20,101));
});

test("Amostras gera seis nomes com começos distintos sem repetir a lista anterior",()=>{
  for(const {id} of BIOMAS_WILDDRAW)for(let s=0;s<24;s++){
    const a=gerarAmostrasNomesWilddraw(id,s);
    const b=gerarAmostrasNomesWilddraw(id,s+1,a);
    assert.equal(a.length,6,id);
    assert.equal(b.length,6,id);
    assert.equal(new Set([...a,...b]).size,12,id);
    assert.equal(new Set(b.map(n=>n.split(" ")[0])).size,6,id);
    assert.equal(new Set(b.map(n=>n.slice(n.indexOf(" ")+1))).size,6,id);
  }
  const nomes=BIOMAS_WILDDRAW.map(b=>nomeCapituloWilddraw(b.id,42).split(" ")[0]);
  assert.ok(new Set(nomes).size>10,"trocar de bioma também muda o início do nome");
});

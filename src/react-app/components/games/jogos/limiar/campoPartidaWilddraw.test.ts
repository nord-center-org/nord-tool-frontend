import { test } from "node:test";
import assert from "node:assert/strict";
import { criarCampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { mapaDaPartidaWilddraw, sementeDoAndarWilddraw } from "./mapaPartidaWilddraw.ts";
import { criarLimiar } from "../../../../utils/games/limiar.ts";
import { BIOMAS_JOGAVEIS } from "./catalogoBiomasWilddraw.ts";
import { BASE_PAISAGEM_WILDDRAW, baseFirmeWilddraw, marcosCampoWilddraw } from "./marcosCampoWilddraw.ts";
import { geometriaArvoreCampo } from "./arvoresCampoWilddraw.ts";

const sementes=Array.from({length:4},(_,i)=>sementeDoAndarWilddraw(2301,i+1));
const projeto=(c:ReturnType<typeof criarCampoPartidaWilddraw>)=>JSON.stringify([
  c.tipo,c.centro,
  Array.from({length:17*27},(_,i)=>{const x=i%27+.5,y=Math.floor(i/27)+.5;return [c.classe(x,y),+c.altura(x,y).toFixed(2)];}),
]);

test("todos os 20 biomas têm campos conectados e traçados reproduzíveis",()=>{
  const tipos=new Set<string>();
  for(const bioma of BIOMAS_JOGAVEIS){
    const plantas=new Set<string>();
    for(const s of sementes){
      const campo=criarCampoPartidaWilddraw(s,false,bioma);
      const mapa=mapaDaPartidaWilddraw({sementeTerreno:s,andar:1,bioma,campoWilddraw:true})!;
      const nome=bioma+":"+s;
      tipos.add(campo.tipo);
      assert.ok(campo.perfil.traçados.includes(campo.tipo),nome);
      assert.deepEqual(mapa.centro,campo.centro,nome);
      assert.ok(mapa.pontos.length>3100,"A área conectada deve ser ampla: "+nome);
      // Pontos do mapa são o componente alcançável a partir do spawn. Ele precisa
      // atravessar a arena nas duas direções, não apenas ocupar um dos lados.
      assert.ok(mapa.pontos.some(p=>p.x<4)&&mapa.pontos.some(p=>p.x>24),nome);
      assert.ok(mapa.pontos.some(p=>p.y<3)&&mapa.pontos.some(p=>p.y>15),nome);
      assert.ok(campo.solo(campo.centro.x,campo.centro.y,.26)!==undefined,nome);
      if(!campo.aberto){
        let agua=0,ponte=0;
        for(let y=1;y<17;y+=.6)for(let x=1;x<27;x+=.6){
          if(campo.classe(x,y)==="agua"){agua++;assert.equal(campo.solo(x,y),undefined,nome);}
          if(campo.classe(x,y)==="ponte"&&campo.solo(x,y)!==undefined)ponte++;
        }
        assert.ok(agua>35&&ponte>15,nome);
      }
      const planta=projeto(campo);
      assert.equal(planta,projeto(criarCampoPartidaWilddraw(s,false,bioma)),nome);
      plantas.add(planta);
    }
    assert.ok(plantas.size>1,bioma+" deve variar com a semente");
  }
  assert.equal(tipos.size,4);
});

test("os vinte marcos têm silhuetas distintas e apoio na paisagem",()=>{
  const modelos=new Set<string>();
  const nomes=new Set<string>();
  for(const bioma of BIOMAS_JOGAVEIS){
    let modelo="";
    for(const s of sementes){
      const campo=criarCampoPartidaWilddraw(s,false,bioma),pecas=marcosCampoWilddraw(campo);
      nomes.add(campo.perfil.marco);
      assert.ok(pecas.length>=6,bioma);
      for(const p of pecas){
        assert.ok([p.x,p.y,p.base,p.w,p.d,p.h].every(Number.isFinite),bioma);
        assert.ok(p.w>0&&p.d>0&&p.h>0,bioma);
        assert.ok(p.base>=BASE_PAISAGEM_WILDDRAW-1e-6,bioma);
      }
      const base=pecas.filter(p=>Math.abs(p.base-BASE_PAISAGEM_WILDDRAW)<1e-6);
      assert.ok(base.some(p=>baseFirmeWilddraw(campo,p.x,p.y)===BASE_PAISAGEM_WILDDRAW),bioma+": sem fundação no solo");
      const ancora=base[0];
      modelo ||= JSON.stringify(pecas.map(p=>[p.forma,+(p.x-ancora.x).toFixed(3),+(p.y-ancora.y).toFixed(3),+(p.base-ancora.base).toFixed(3),p.w,p.d,p.h,p.giro??0]));
    }
    modelos.add(modelo);
  }
  assert.equal(nomes.size,BIOMAS_JOGAVEIS.length);
  assert.equal(modelos.size,BIOMAS_JOGAVEIS.length,"Não basta trocar cores do mesmo marco");
});

test("vegetação tem raízes, volume e variantes de geometria",()=>{
  const variantes=new Set<string>();
  for(const estilo of ["folhosa","conifera","seco"] as const)for(let variante=0;variante<3;variante++){
    const geo=geometriaArvoreCampo(estilo,variante);
    const pos=geo.getAttribute("position");
    assert.ok(pos.count>=100&&pos.count%3===0,estilo);
    assert.ok(Array.from(pos.array).every(Number.isFinite),estilo);
    assert.equal(geo.getAttribute("color").count,pos.count,estilo);
    geo.computeBoundingBox();
    assert.ok(geo.boundingBox&&geo.boundingBox.min.y<=0&&geo.boundingBox.max.y>.75,estilo);
    variantes.add(JSON.stringify(Array.from(pos.array.slice(0,120))));
    geo.dispose();
  }
  assert.equal(variantes.size,9);
});

test("mesma semente gera a mesma planta e não troca a geometria de saves antigos",()=>{
  const e=criarLimiar({modo:"expedicao",bioma:"eclipse",semente:33,bots:[null],terrenoProcedural:true,campoNovo:true,capituloInicial:3});
  const campo=mapaDaPartidaWilddraw(e)?.campo;
  assert.ok(campo);
  assert.ok(campo.solo(e.jogadores[0].x,e.jogadores[0].y)!==undefined);
  const sentinela=criarLimiar({modo:"surto",bioma:"geada",semente:33,bots:[null],terrenoProcedural:true,campoNovo:true,
    evento:{id:"sentinela",nome:"Sentinela",cercoInfinito:true,sentinela:true}});
  assert.equal(sentinela.jogadores[0].x,14);
  assert.equal(sentinela.jogadores[0].y,9);
  const p=mapaDaPartidaWilddraw({bioma:e.bioma,sementeTerreno:e.sementeTerreno,andar:e.andar});
  assert.equal(p?.campo,undefined);
  assert.equal(mapaDaPartidaWilddraw(e),mapaDaPartidaWilddraw({...e}));
});

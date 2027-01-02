import test from "node:test";
import assert from "node:assert/strict";
import { PROJETEIS_MOB_WILDDRAW, codigoProjetilMobWilddraw, lerCodigoProjetilMobWilddraw, poseProjetilMobWilddraw } from "./projeteisMobWilddraw.ts";
import { FICHAS_BESTIARIO, type BiomaBestiario } from "./catalogosBestiario.ts";
import { fichaDaPartida } from "./identidadeMobWilddraw.ts";
import { criarLimiar, passoLimiar, aplicarCartaLimiar, quadroLimiar, expandirQuadroLimiar, type MonstroLimiar } from "../../../../utils/games/limiar.ts";
import { temposAtaqueInimigoWilddraw } from "../../../../utils/games/ataquesInimigosWilddraw.ts";
import { quadroVisualPulsoWilddraw } from "./poderQuartzoWilddraw.ts";
import { perfilRastroWilddraw, criarInterpoladorCombateWilddraw } from "./animacaoCombateWilddraw.ts";

const PERFIS=PROJETEIS_MOB_WILDDRAW;
test("80 emissores: cada espécie de distância, suporte, subchefe e chefe possui exatamente um identificador autêntico",()=>{
  const vistos=new Set<number>(),nomes=new Set<string>();
  for(const [b,lista] of Object.entries(FICHAS_BESTIARIO)){
    const bioma=b as BiomaBestiario;
    for(const ficha of lista){
      const tipo=ficha.classe==="distancia"||ficha.classe==="suporte"?"vigia":ficha.classe==="chefe"||ficha.classe==="subchefe"?"colosso":ficha.classe==="simples"?"muda":"vesper";
      const codigo=codigoProjetilMobWilddraw(bioma,{id:654,tipo,classe:ficha.classe,variante:0});
      if(tipo==="muda"||tipo==="vesper"){assert.equal(codigo,undefined);continue;}
      assert.ok(codigo&&codigo===codigoProjetilMobWilddraw(bioma,{id:123,tipo,classe:ficha.classe,variante:0}),ficha.id);
      const perfil=PERFIS[codigo-1];
      assert.equal(perfil.especie,ficha.id);assert.equal(perfil.bioma,bioma);
      assert.ok(!vistos.has(codigo));vistos.add(codigo);nomes.add(perfil.nome);
    }
  }
  assert.equal(vistos.size,80);assert.equal(nomes.size,80);assert.deepEqual([...vistos].sort((a,b)=>a-b),Array.from({length:80},(_,i)=>i+1));
});
test("identidade legada sem classe coincide com a criatura do renderizador",()=>{
  for(const b of Object.keys(FICHAS_BESTIARIO) as BiomaBestiario[])for(const tipo of ["vigia","colosso"] as const)for(let id=1;id<=6;id++){
    const f=fichaDaPartida(b,tipo,id);
    const codigo=codigoProjetilMobWilddraw(b,{id,tipo});
    assert.ok(codigo);assert.equal(PERFIS[codigo-1].especie,f.id);
  }
});
test("80/80 assinaturas de formato, ornamento, trilha, movimento e paleta únicas; geometrias finitas",()=>{
  const assinaturas=new Set<string>();
  for(const p of PERFIS){
    assinaturas.add(JSON.stringify([p.corpo,p.ornamento,p.rastro,p.cor,p.luz,p.sombra,p.movimento,p.comprimento,p.largura,p.ritmo]));
    const pose1=poseProjetilMobWilddraw(p.codigo,0,9)!,pose2=poseProjetilMobWilddraw(p.codigo,.46,9)!;
    assert.notDeepEqual(pose1.pecas,pose2.pecas,p.nome+" animado");
    assert.deepEqual(pose1,poseProjetilMobWilddraw(p.codigo,0,9));
    assert.ok(pose1.pecas.length>=5&&pose1.pecas.length<=6);
    assert.equal(pose1.pecas[0].frente,0);assert.equal(pose1.pecas[0].lado,0);
    for(const tempo of [0,.1,.5,1,15,500]){
      const v=poseProjetilMobWilddraw(p.codigo,tempo,-22,.14)!;
      assert.ok(v.pecas.every(k=>[k.frente,k.lado,k.z,k.sx,k.sy,k.sz,k.giro,k.op].every(Number.isFinite)&&k.sx>0&&k.sy>0&&k.sz>0&&k.op>0&&k.op<=1&&/^#[a-f0-9]{6}$/i.test(k.cor)));
      assert.ok(v.pecas.slice(-3).every(k=>k.frente<0));assert.ok(v.pecas.every(k=>Math.abs(k.lado)<.3));
    }
  }
  assert.equal(assinaturas.size,80);
  for(const v of [-1,0,81,1.2,NaN,Infinity,"1",null,undefined]){assert.equal(lerCodigoProjetilMobWilddraw(v),undefined);assert.equal(poseProjetilMobWilddraw(v,0,0),undefined);}
});
test("orçamento máximo: 315 projéteis conservam núcleo e no máximo 1890 primitivas",()=>{
  const poses=Array.from({length:315},(_,id)=>poseProjetilMobWilddraw(1+id%80,123.4,id)!.pecas);
  assert.ok(poses.reduce((n,p)=>n+p.length,0)<=315*6);
  assert.ok(poses.every(p=>p[0].frente===0&&p[0].lado===0));
});
test("motor legado: vigia e colosso atiram sem visual de poderes, e classe não altera a trajetória",()=>{
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:88,bots:[null],fluxoV2:true});
  const j=e.jogadores[0];aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]);passoLimiar(e,[{direcao:null,a:false,b:false}]);
  e.barreiras=[];e.pulsos=[];j.cdPulso=1e9;j.invulnerável=1e9;
  const dist=3.8;
  const m:MonstroLimiar={id:999,tipo:"vigia",x:j.x-dist,y:j.y,vida:100,max:100,fase:0,frio:0,marca:0,proximo:e.passo,dot:{x:0,y:0},últimoFrio:-999};
  e.monstros=[m];passoLimiar(e,[{direcao:null,a:false,b:false}]);
  const inimigos=e.pulsos.filter(p=>p.inimigo);assert.equal(inimigos.length,1);
  assert.equal(inimigos[0].visual??0,0);assert.equal(inimigos[0].dono,-1);
  assert.ok(Math.abs(Math.hypot(inimigos[0].vx,inimigos[0].vy)-.115)<1e-9);
  e.pulsos=[];e.monstros=[{...m,tipo:"colosso",x:j.x-dist,proximo:e.passo}];passoLimiar(e,[{direcao:null,a:false,b:false}]);
  assert.equal(e.pulsos.length,5);assert.ok(e.pulsos.every(p=>p.inimigo&&(p.visual??0)===0&&p.dono===-1));
});
test("compacto opcional no oitavo valor mantém formato aceito pelo cliente antigo; rastro inimigo independe de bitmask",()=>{
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:88,bots:[null],fluxoV2:true});
  const quadro=quadroLimiar(e,0) as Record<string,unknown>;
  const base=[300,300,12,0,14,1,0];
  const descritores=[base,...PERFIS.map(p=>[...base,p.codigo]),[300,300,33,0,11,0,0,1]];
  const expandido=expandirQuadroLimiar({...quadro,pulsosCompactos:descritores});
  assert.ok(expandido);assert.equal(expandido.pulsos.length,82);
  const flecha=expandido.pulsos[81];assert.equal(flecha.inimigo,false);assert.equal(flecha.visual,1);assert.equal(flecha.vx,.33);
  for(let i=0;i<81;i++){
    const p:typeof e.pulsos[number]=expandido.pulsos[i];assert.ok(p.inimigo);assert.equal(p.x,3);assert.equal(p.vx,.12);assert.equal(p.r,.14);
    // Cliente anterior máscara o oitavo valor; nenhum poder é renderizado para inimigo
    // e perfilRastroWilddraw ignora especial no caso inimigo=true.
    const visual=quadroVisualPulsoWilddraw(descritores[i][7]);assert.equal(typeof visual,"number");
    assert.deepEqual(perfilRastroWilddraw(.12,10,true,!!visual),perfilRastroWilddraw(.12,10,true,false));
  }
});




test("dois mobs atirando no mesmo tick: códigos preservados e rastros não trocam ao reordenar o espelho",()=>{
  const V={direcao:null,a:false,b:false} as const,e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:88,bots:[null],fluxoV2:true,combateV3:true});
  const j=e.jogadores[0];aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]);passoLimiar(e,[V]);
  e.barreiras=[];e.pulsos=[];j.cdPulso=1e9;j.invulnerável=1e9;
  const m:MonstroLimiar={id:999,tipo:"vigia",classe:"distancia",variante:0,x:j.x-4,y:j.y+.07,vida:100,max:100,fase:0,frio:0,marca:0,proximo:e.passo,dot:{x:0,y:0},últimoFrio:-999};
  const outro:MonstroLimiar={...m,id:998,classe:"suporte",x:m.x,y:j.y-.07};
  // Espécies têm preparações diferentes: escalonar o início para o mesmo impacto.
  const tm=temposAtaqueInimigoWilddraw(e.bioma,m).preparo,to=temposAtaqueInimigoWilddraw(e.bioma,outro).preparo;
  const impacto=e.passo+1+Math.max(tm,to);
  m.proximo=impacto-tm;outro.proximo=impacto-to;
  e.monstros=[m,outro];
  while(e.passo<impacto-1){passoLimiar(e,[V]);assert.equal(e.pulsos.length,0);}
  assert.equal(m.ataqueV1?.impacto,impacto);assert.equal(outro.ataqueV1?.impacto,impacto);
  passoLimiar(e,[V]);
  const esperado=[codigoProjetilMobWilddraw(e.bioma,m),codigoProjetilMobWilddraw(e.bioma,outro)];
  type ComCodigo=typeof e.pulsos[number]&{projetilMob?:number};
  const cod=(p:typeof e.pulsos[number])=>(p as ComCodigo).projetilMob;
  assert.deepEqual(e.pulsos.map(cod),esperado);
  const rede=criarInterpoladorCombateWilddraw(),primeiro=expandirQuadroLimiar(quadroLimiar(e,0))!;
  assert.deepEqual(primeiro.pulsos.map(cod),esperado);rede.atualizar(primeiro,0,1,true);
  const ids=new Map(primeiro.pulsos.map(p=>[cod(p),rede.projetil(p.id)!.idVisual]));
  passoLimiar(e,[V]);e.pulsos.reverse();
  const segundo=expandirQuadroLimiar(quadroLimiar(e,0))!;
  assert.deepEqual(segundo.pulsos.map(cod),esperado.slice().reverse());rede.atualizar(segundo,.033,1,true);
  for(const p of segundo.pulsos)assert.equal(rede.projetil(p.id)!.idVisual,ids.get(cod(p)));
  // Quadro de versão anterior, sem oitavo campo: não inventar espécie, renderizador usa o inimigo genérico.
  const q=quadroLimiar(e,0) as Record<string,unknown>;
  const antigo=expandirQuadroLimiar({...q,pulsosCompactos:[[300,300,12,0,14,1,0]]})!;
  assert.ok(antigo.pulsos[0].inimigo);assert.equal(cod(antigo.pulsos[0]),undefined);assert.equal(poseProjetilMobWilddraw(cod(antigo.pulsos[0]),0,0),undefined);
});


test("códigos do protocolo são fixos por bioma e emissor, não pela ordem ou ID do mob na partida",()=>{
  const base={jardim:1,geada:5,eclipse:9,"brejo-sinos":13,"costa-afundada":17,"mina-ambar":21,"desfiladeiro-sal":25,"forja-submersa":29,"picos-vidro":33,"deserto-cinza":37,"falesias-cobre":41,"biblioteca-viva":45,"campo-esporos":49,"bosque-invertido":53,"bastilha-trovao":57,"recife-madreperola":61,"salao-espelhos":65,"pomar-celeste":69,"vale-ossadas":73,"cratera-rubra":77} as const;
  for(const [b,inicio] of Object.entries(base)){
    const bioma=b as BiomaBestiario;
    for(const [i,classe] of (["distancia","suporte","subchefe","chefe"] as const).entries()){
      assert.equal(codigoProjetilMobWilddraw(bioma,{id:319,tipo:i<2?"vigia":"colosso",classe,variante:0}),inicio+i);
    }
  }
});



test("todos os 80 emissores recebem a identidade do projétil no motor real, sem variar dano, velocidade ou dispersão",()=>{
  const V={direcao:null,a:false,b:false} as const;
  for(const p of PERFIS){
    const ficha=FICHAS_BESTIARIO[p.bioma].find(f=>f.id===p.especie)!;
    const tipo=ficha.classe==="distancia"||ficha.classe==="suporte"?"vigia":"colosso";
    const e=criarLimiar({modo:"expedicao",bioma:p.bioma,semente:88,bots:[null],fluxoV2:true,combateV3:true});
    const j=e.jogadores[0];aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]);passoLimiar(e,[V]);
    e.barreiras=[];e.pulsos=[];j.cdPulso=1e9;j.invulnerável=1e9;
    const m:MonstroLimiar={id:999,tipo,classe:ficha.classe,variante:0,x:j.x-3.8,y:j.y,vida:100,max:100,fase:0,frio:0,marca:0,proximo:e.passo,dot:{x:0,y:0},últimoFrio:-999};
    e.monstros=[m];passoLimiar(e,[V]);
    assert.ok(m.ataqueV1?.projetil,p.especie);assert.equal(e.pulsos.length,0,p.especie);
    const impacto=m.ataqueV1.impacto;
    while(e.passo<impacto-1){passoLimiar(e,[V]);assert.equal(e.pulsos.length,0,p.especie);}
    passoLimiar(e,[V]);
    assert.equal(e.pulsos.length,tipo==="vigia"?1:5,p.especie);
    for(const a of e.pulsos){
      assert.equal((a as typeof a&{projetilMob?:number}).projetilMob,p.codigo,p.especie);
      assert.ok(a.inimigo&&a.dono===-1&&a.dano>0&&Math.abs(Math.hypot(a.vx,a.vy)-.115)<1e-9);
      assert.equal(a.visual??0,0);
    }
  }
});


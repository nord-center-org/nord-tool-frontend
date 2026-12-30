import {amostrarCorridaEntradaWilddraw} from "./corridaEntradaWilddraw.ts";
import {normalizarEquipamentoVisualAvatarWilddraw,equipamentoVisualTemWilddraw,perfilArcoEquipadoWilddraw,coresArcoEquipadoWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {poseQuedaAvatarWilddraw} from "./quedaAvatarWilddraw.ts";
import {poseReacaoAvatarWilddraw} from "./reacoesAvatarWilddraw.ts";
import {aparenciaEquipamentosWilddraw,inventarioInicialWilddraw} from "./dadosInventarioWilddraw.ts";
import {amostrarMovimentoWilddraw} from "./movimentoAvatarWilddraw.ts";
import {BIOTIPOS_WILDDRAW,avatarComBiotipoWilddraw} from "./perfilAvatarWilddraw.ts";
import assert from "node:assert/strict";
import {test} from "node:test";
import {Box3,Vector3} from "three";
import {avatarPadrao,CABELOS,PELES,CORES_CABELO,CORES_OLHOS} from "../../../../utils/avatar.ts";
import {criarAvatarArqueiroWilddraw,estiloAvatarArqueiroWilddraw,ancorasArqueiroWilddraw,POSE_ARQUEIRO_BASE_WILDDRAW} from "./avatarArqueiroWilddraw.ts";

test("herda identidade real do NordTool, caracteriza vestes medievais e nao usa EPI",()=>{
 const cfg={...avatarPadrao(1),pele:"p8",corCabelo:"ruivo",corOlhos:"verde",tracos:"feminino"} as const;
 const e=estiloAvatarArqueiroWilddraw(cfg,"#92754d");
 assert.equal(e.pele,PELES.p8);assert.equal(e.cabelo,CORES_CABELO.ruivo);assert.equal(e.olhos,CORES_OLHOS.verde);assert.equal(e.tracoFeminino,true);
 const a=criarAvatarArqueiroWilddraw(cfg);assert.equal(a.estatisticas.chamadas,1);assert.equal(a.estatisticas.ossos,15);
 assert.ok(Object.keys(a.estatisticas.partes).some(x=>x.includes("peitoral")));assert.ok(!Object.keys(a.estatisticas.partes).some(x=>x.includes("capacete")));a.destruir();
});
test("18 penteados, geometria e pesos finitos, teto de 15000 triangulos",()=>{
 for(const cabelo of CABELOS){
  const a=criarAvatarArqueiroWilddraw({...avatarPadrao(1),cabelo});const g=a.malha.geometry;
  assert.ok(a.estatisticas.triangulos<=15000,cabelo);
  for(const n of ["position","normal","color","skinWeight","skinIndex"]){
   const b=g.getAttribute(n);assert.ok(b.array.every(Number.isFinite),cabelo+":"+n);
  }
  assert.ok(g.getAttribute("skinIndex").array.every(v=>v>=0&&v<15));
  const weights=g.getAttribute("skinWeight").array;for(let i=0;i<weights.length;i+=4)assert.ok(Math.abs(weights[i]+weights[i+1]+weights[i+2]+weights[i+3]-1)<1e-6);
  a.destruir();
 }
});
test("pe no piso em repouso, arc pose preserva pegada e corrida alterna membros",()=>{
 const a=criarAvatarArqueiroWilddraw(avatarPadrao(1));a.posar(POSE_ARQUEIRO_BASE_WILDDRAW);
 a.malha.computeBoundingBox();const b=a.malha.boundingBox!;
 assert.ok(Math.abs(b.min.z+.32)<.001);
 assert.ok(b.max.z-b.min.z>1.20&&b.max.z-b.min.z<1.55);
 for(const f of [-1,-.5,0,.5,1]){
  const p={...POSE_ARQUEIRO_BASE_WILDDRAW,f,z:.02,andando:true,arco:{recuo:-.04,mao:-.18,nock:.8,tensao:.9,torso:.05}};
  a.posar(p);const anc=ancorasArqueiroWilddraw(p);
  assert.deepEqual(a.ossos.maoA.position.toArray(),anc.bracos[0].mao);
  assert.deepEqual(a.ossos.maoB.position.toArray(),anc.bracos[1].mao);
  const r=ancorasArqueiroWilddraw({...p,correndo:true});
  assert.ok(Math.abs(r.bracos[0].mao[0]-r.bracos[1].mao[0])>.05||f===0);
 }
 a.posar({...POSE_ARQUEIRO_BASE_WILDDRAW,caido:true});a.malha.computeBoundingBox();const queda=new Box3().copy(a.malha.boundingBox!).applyMatrix4(a.malha.matrixWorld);assert.ok(queda.min.z>=-.35&&queda.max.z<.65);
 assert.ok(new Vector3().copy(queda.min).toArray().every(Number.isFinite));a.destruir();
});

test("rosto é esculpido numa superfície e membros compartilham pesos contínuos nas juntas",()=>{
 const a=criarAvatarArqueiroWilddraw({...avatarPadrao(1),barba:"nenhuma"});
 const p=a.estatisticas.partes;
 assert.ok(p.rosto>1300);
 assert.equal(p["ponte do nariz"],undefined);
 assert.equal(p["maçã da face"],undefined);
 assert.ok(p["braço anatômico A"]>400&&p["perna anatômica B"]>400);
 const pesos=a.malha.geometry.getAttribute("skinWeight").array;
 let misturados=0;for(let i=0;i<pesos.length;i+=4)if(pesos[i]>.02&&pesos[i+1]>.02)misturados++;
 assert.ok(misturados>500);
 a.posar({...POSE_ARQUEIRO_BASE_WILDDRAW,correndo:true,andando:true,f:.95,z:.03});
 a.malha.computeBoundingBox();assert.ok(a.malha.boundingBox!.min.toArray().every(Number.isFinite));
 a.destruir();
});
test("cotovelos naturais, mãos preservadas e apoio assimétrico na mira",()=>{
 for(const tensao of [0,.25,.5,.75,1]){
 const pose={...POSE_ARQUEIRO_BASE_WILDDRAW,arco:{...POSE_ARQUEIRO_BASE_WILDDRAW.arco,tensao,mao:-.16-.10*tensao,recuo:-.03*tensao}};
 const a=ancorasArqueiroWilddraw(pose);
 for(const braco of a.bracos){
 const d=(x:number[],y:number[])=>Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]);
 assert.ok(d(braco.ombro,braco.cotovelo)>.19&&d(braco.ombro,braco.cotovelo)<.27);
 assert.ok(d(braco.cotovelo,braco.mao)>.19&&d(braco.cotovelo,braco.mao)<.27);
 }
 assert.equal(a.bracos[0].mao[0],.46+pose.arco.recuo);
 assert.ok(Math.abs(a.pernas[0].pe[0]-a.pernas[1].pe[0])>.10);
 }
});
test("cabeça cartoon contínua com olhos expressivos, cabelo esculpido e identidade NordTool",()=>{
 const a=criarAvatarArqueiroWilddraw({...avatarPadrao(1),cabelo:"curto",corCabelo:"castanho",corOlhos:"verde",pele:"p5"});
 const p=a.estatisticas.partes;
 assert.ok(p.rosto>1800);assert.ok(p.olho>500);assert.ok(p["orelha cartoon"]>100);assert.equal(p["ponta do nariz"],undefined);assert.ok(p["cabelo moldado"]>500);assert.ok(p.sorriso>30);
 assert.equal(a.estilo.cabelo,CORES_CABELO.castanho);assert.equal(a.estilo.olhos,CORES_OLHOS.verde);
 a.destruir();
});

test("cinco biotipos distinguem silhuetas, mantêm a identidade e o arco nas mesmas âncoras",()=>{
 const base=avatarPadrao(3);
 const dims:number[]=[];
 for(const biotipo of BIOTIPOS_WILDDRAW){
  const a=criarAvatarArqueiroWilddraw(avatarComBiotipoWilddraw(base,biotipo));a.posar(POSE_ARQUEIRO_BASE_WILDDRAW);
  assert.equal(a.biotipo,biotipo);assert.equal(a.estilo.pele,estiloAvatarArqueiroWilddraw(base).pele);
  assert.equal(a.estatisticas.chamadas,1);assert.ok(a.estatisticas.triangulos<15000);
  a.malha.computeBoundingBox();const box=a.malha.boundingBox!;
  assert.ok(Math.abs(box.min.z+.32)<.002);dims.push(box.max.y-box.min.y);
  const aPadrao=ancorasArqueiroWilddraw(POSE_ARQUEIRO_BASE_WILDDRAW),aForma=ancorasArqueiroWilddraw(POSE_ARQUEIRO_BASE_WILDDRAW,biotipo);
  assert.deepEqual(aForma.bracos.map(b=>b.mao),aPadrao.bracos.map(b=>b.mao));
  assert.deepEqual(a.ossos.maoA.position.toArray(),aPadrao.bracos[0].mao);
  a.destruir();
 }
 assert.ok(Math.max(...dims)-Math.min(...dims)>.045);
});
test("sola apoiada e joelhos flexionados nos cinco biotipos durante marcha e corrida",()=>{
 for(const biotipo of BIOTIPOS_WILDDRAW){
  const a=criarAvatarArqueiroWilddraw(avatarComBiotipoWilddraw(avatarPadrao(1),biotipo));
  for(const corrida of [0,1])for(let i=0;i<12;i++){
   const m=amostrarMovimentoWilddraw(i/12,1,corrida,1,0),p={...POSE_ARQUEIRO_BASE_WILDDRAW,f:m.f,z:m.altura,andando:true,movimento:m};
   const anc=ancorasArqueiroWilddraw(p,biotipo);a.posar(p);a.malha.computeBoundingBox();
   const b=a.malha.boundingBox!;assert.ok(b.min.z>=-.337,biotipo+":"+i+":"+b.min.z);
   for(const [index,leg] of anc.pernas.entries()){
    const d=(x:number[],y:number[])=>Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]);assert.ok(d(leg.quadril,leg.joelho)>.15&&d(leg.joelho,leg.tornozelo)>.15);
    assert.equal(leg.contato,m.pes[index].contato);
   }
   assert.deepEqual(a.ossos.maoA.position.toArray(),anc.bracos[0].mao);
  }
  a.destruir();
 }
});
test("biotipos mudam estrutura, estatura, ombro e comprimento de perna, não apenas largura",()=>{
 const p=POSE_ARQUEIRO_BASE_WILDDRAW;
 const esguio=ancorasArqueiroWilddraw(p,"esguio"),compacto=ancorasArqueiroWilddraw(p,"compacto"),atleta=ancorasArqueiroWilddraw(p,"atletico"),robusto=ancorasArqueiroWilddraw(p,"robusto");
 assert.ok(esguio.pernas[0].quadril[2]-compacto.pernas[0].quadril[2]>.08);
 assert.ok(Math.abs(atleta.bracos[0].ombro[1]-atleta.bracos[1].ombro[1])>Math.abs(esguio.bracos[0].ombro[1]-esguio.bracos[1].ombro[1])+.085);
 assert.ok(Math.abs(robusto.pernas[0].quadril[1]-robusto.pernas[1].quadril[1])>Math.abs(atleta.pernas[0].quadril[1]-atleta.pernas[1].quadril[1]));
 assert.deepEqual(esguio.bracos.map(b=>b.mao),compacto.bracos.map(b=>b.mao));
 const a=criarAvatarArqueiroWilddraw(avatarComBiotipoWilddraw(avatarPadrao(1),"esguio")),b=criarAvatarArqueiroWilddraw(avatarComBiotipoWilddraw(avatarPadrao(1),"compacto"));
 a.malha.computeBoundingBox();b.malha.computeBoundingBox();assert.ok(a.ossos["cabeça"].position.z>b.ossos["cabeça"].position.z+.085);
 assert.ok(a.malha.boundingBox!.max.z>b.malha.boundingBox!.max.z+.035);
 a.destruir();b.destruir();
});
test("equipamento visual alterna peças reais, avatar base sem acessórios e mão livre sem arco",()=>{
 const cfg=avatarPadrao(3),kit=aparenciaEquipamentosWilddraw(inventarioInicialWilddraw());
 const a=criarAvatarArqueiroWilddraw(cfg,undefined,kit),vazio=criarAvatarArqueiroWilddraw(cfg,undefined,{}),antigo=criarAvatarArqueiroWilddraw(cfg);
 assert.equal(a.mostraArco,true);assert.equal(vazio.mostraArco,false);assert.equal(antigo.mostraArco,true);
 const k=a.estatisticas.partes,v=vazio.estatisticas.partes;
 for(const n of ["aljava","placa peitoral","luva esculpida","bota","capa de viagem","capuz de linho"])assert.ok(k[n]>0,n);
 for(const n of ["aljava","placa peitoral","luva esculpida","bota","capa de viagem","capuz de linho"])assert.equal(v[n],undefined,n);
 assert.ok(v["mão base"]>0&&v["calçado base"]>0&&v["túnica principal"]>0);
 vazio.posar({...POSE_ARQUEIRO_BASE_WILDDRAW,semArco:true});assert.ok(vazio.ossos.maoA.position.z<.30);assert.ok(a.estatisticas.triangulos<15000&&vazio.estatisticas.triangulos<a.estatisticas.triangulos);
 assert.equal(a.estilo.pele,vazio.estilo.pele);a.destruir();vazio.destruir();antigo.destruir();
});
test("reação corporal e puxada do arco não alteram as mãos/âncoras de disparo",()=>{
 const a=criarAvatarArqueiroWilddraw(avatarPadrao(1)),base=POSE_ARQUEIRO_BASE_WILDDRAW;
 a.posar(base);const torso=a.ossos.torso.position.toArray();
 const p={...base,arco:{...base.arco,tensao:.82,puxada:.82,preparo:1,impulso:0},reacao:poseReacaoAvatarWilddraw(.07,.8,-1,0)};
 a.posar(p);const anc=ancorasArqueiroWilddraw(p);
 assert.deepEqual(a.ossos.maoA.position.toArray(),anc.bracos[0].mao);
 assert.deepEqual(a.ossos.maoB.position.toArray(),anc.bracos[1].mao);
 assert.ok(a.ossos.torso.position.x<torso[0]);assert.ok(a.ossos.torso.rotation.y<-.055);
 a.posar(base);assert.deepEqual(a.ossos.torso.position.toArray(),torso);a.destruir();
});
test("queda animada de todos os biotipos toca o chão e não desloca ator ou colisão",()=>{
 for(const b of BIOTIPOS_WILDDRAW){
  const a=criarAvatarArqueiroWilddraw(avatarComBiotipoWilddraw(avatarPadrao(1),b));
  for(const [x,y] of [[1,0],[-1,0],[0,1],[.707,.707]])for(const t of [.01,.18,.42,.75,1.6]){
   a.posar({...POSE_ARQUEIRO_BASE_WILDDRAW,caido:true,queda:poseQuedaAvatarWilddraw(t,b,x,y)});
   const pt=new Vector3();let min=Infinity,max=-Infinity;
   for(let i=0;i<a.malha.geometry.getAttribute("position").count;i+=3){a.malha.getVertexPosition(i,pt);pt.applyMatrix4(a.malha.matrixWorld);min=Math.min(min,pt.z);max=Math.max(max,pt.z);}
   assert.ok(min>=-.37&&min<=-.27,b+":"+x+":"+y+":"+t+":"+min);
   assert.ok(t!==1.6||max<.42,b+":"+max);
   assert.deepEqual(a.grupo.position.toArray(),[0,0,0]);
  }
  a.posar(POSE_ARQUEIRO_BASE_WILDDRAW);assert.equal(a.malha.position.z,0);a.destruir();
 }
});
test("seis peças de loot mantêm identidade e recebem formas exclusivas sem romper slots",()=>{
 const variantes={arco:"arco-raiz-antiga",manto:"manto-espinheiro",pes:"botas-estufa",maos:"luvas-cristal",torso:"gibao-eclipse",cabeca:"capuz-penumbra"} as const;
 assert.deepEqual(normalizarEquipamentoVisualAvatarWilddraw(variantes),variantes);
 for(const [slot,id,base] of [["arco","arco-raiz-antiga","arco-freixo"],["manto","manto-espinheiro","manto-viajante"],["pes","botas-estufa","botas-vereda"],["maos","luvas-cristal","luvas-costura"],["torso","gibao-eclipse","gibao-couro"],["cabeca","capuz-penumbra","capuz-linho"]] as const){
  assert.equal(equipamentoVisualTemWilddraw({[slot]:id},slot,base),true);
  assert.equal(equipamentoVisualTemWilddraw({[slot]:id},slot,id),true);
 }
 assert.deepEqual(normalizarEquipamentoVisualAvatarWilddraw({pes:"luvas-cristal"}),{});
 const a=criarAvatarArqueiroWilddraw(avatarPadrao(3),undefined,variantes),parts=a.estatisticas.partes;
 assert.equal(a.mostraArco,true);
 for(const nome of ["fibras espinheiro","garradeiras da estufa","punho da estufa","cristais da braçadeira","cristal fosco da luva","fio mineral eclipse","medalhao eclipse","contorno penumbra"])assert.ok(parts[nome]>0,nome);
 assert.ok(a.estatisticas.triangulos<15500,String(a.estatisticas.triangulos));
 a.posar(POSE_ARQUEIRO_BASE_WILDDRAW);a.malha.computeBoundingBox();assert.ok(a.malha.boundingBox!.min.z>=-.325);
 a.destruir();
});
test("arco de raiz tem curvatura e largura próprias sem modificar empunhadura e pontas da corda",()=>{
 for(const tensao of [0,.5,1])for(const lado of [-1,1]){
  for(const f of [0,1]){
   const raiz=perfilArcoEquipadoWilddraw("arco-raiz-antiga",f,lado,tensao),base=perfilArcoEquipadoWilddraw("arco-freixo",f,lado,tensao);
   assert.ok(Math.abs(raiz.curva-base.curva)<1e-8&&Math.abs(raiz.lateral)<1e-8&&raiz.altura===base.altura);
  }
  assert.notDeepEqual(perfilArcoEquipadoWilddraw("arco-raiz-antiga",.35,lado,tensao),perfilArcoEquipadoWilddraw("arco-freixo",.35,lado,tensao));
 }
 assert.notDeepEqual(coresArcoEquipadoWilddraw("arco-raiz-antiga"),coresArcoEquipadoWilddraw("arco-freixo"));
});
test("corrida do loading dobra braços e pernas de cinco biotipos, pés sem afundamento e sem alterar combate",()=>{
 for(const biotipo of BIOTIPOS_WILDDRAW){
  const a=criarAvatarArqueiroWilddraw(avatarComBiotipoWilddraw(avatarPadrao(1),biotipo));
  for(let i=0;i<24;i++){
   const m=amostrarCorridaEntradaWilddraw(i/24),pose={...POSE_ARQUEIRO_BASE_WILDDRAW,andando:true,correndo:true,corridaCarregamento:true,f:m.f,z:m.altura,movimento:m};
   const anc=ancorasArqueiroWilddraw(pose,biotipo);a.posar(pose);a.malha.computeBoundingBox();
   const d=(u:number[],v:number[])=>Math.hypot(u[0]-v[0],u[1]-v[1],u[2]-v[2]);
   for(const l of anc.pernas){assert.ok(d(l.quadril,l.joelho)>.14&&d(l.joelho,l.tornozelo)>.14);}
   for(const b of anc.bracos){assert.ok(d(b.ombro,b.cotovelo)>.19&&d(b.ombro,b.cotovelo)<.26);assert.ok(d(b.cotovelo,b.mao)>.19&&d(b.cotovelo,b.mao)<.27);assert.ok(b.mao[2]<=b.ombro[2]-.13);assert.ok(Math.abs(b.mao[1])>=Math.abs(b.ombro[1])-.01); }
   assert.ok(a.malha.boundingBox!.min.z>=-.345,biotipo+":"+i+":"+a.malha.boundingBox!.min.z);
  }
  a.posar(POSE_ARQUEIRO_BASE_WILDDRAW);assert.equal(a.ossos.maoA.rotation.x,0);assert.deepEqual(a.ossos.maoA.position.toArray(),ancorasArqueiroWilddraw(POSE_ARQUEIRO_BASE_WILDDRAW,biotipo).bracos[0].mao);
  a.destruir();
 }
});
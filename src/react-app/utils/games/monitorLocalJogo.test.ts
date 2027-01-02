import test from "node:test";
import assert from "node:assert/strict";
import { MonitorLocalJogo } from "./monitorLocalJogo.ts";
import { prepararDiagnostico } from "./diagnosticoOperacao.ts";
const SHA = "0123456789abcdef0123456789abcdef01234567";

test("primeiro desenho e duas janelas de FPS de motor sem aba oculta",()=>{
  const m=new MonitorLocalJogo("caos",SHA,"celular",1000,()=>"sim:fixa");
  m.quadro(0,1250,true,false);
  for(let i=0;i<=60;i++)m.quadro(i*1000/60,1250+i*1000/60,true,true);
  m.quadro(8000,9250,false,true);
  for(let i=0;i<=30;i++)m.quadro(9000+i*1000/30,10250+i*1000/30,true,true);
  m.finalizar(false);m.finalizar(true);
  assert.deepEqual(m.resumo(),{jogo:"caos",versao:SHA,tela:"celular",fpsMediana:60,fpsPior5:30,cargaMsMediana:250,partidas:1,quedas:0});
  assert.equal(prepararDiagnostico("caos","desempenho",m.resumo(),true)?.metricas?.versao,SHA);
  assert.deepEqual(m.resumo(),m.resumo());
});
test("sem permissão ou marca revogada nunca reaproveita dados da partida",()=>{
  let marca:string|null=null;
  const sem=new MonitorLocalJogo("caos",SHA,"celular",0,()=>marca);
  marca="sim:novo";sem.quadro(0,200,true,true);sem.finalizar(false);assert.equal(sem.resumo(),null);
  const m=new MonitorLocalJogo("caos",SHA,"celular",0,()=>marca);
  m.quadro(0,200,true,true);assert.equal(m.resumo()?.cargaMsMediana,200);
  marca=null;assert.equal(m.resumo(),null);
  marca="sim:outro";m.quadro(1000,1200,true,true);m.finalizar(true);assert.equal(m.resumo(),null);
});
test("fim duplicado e saída antes do jogo não fabricam queda; revanche é nova tentativa",()=>{
  const m=new MonitorLocalJogo("caos",SHA,"celular",0,()=>"sim:x");
  m.finalizar(true);assert.equal(m.resumo(),null);
  m.quadro(0,100,true,true);m.finalizar(true);m.finalizar(false);
  m.revanche();m.quadro(500,600,true,true);m.finalizar(false);
  assert.equal(m.resumo()?.partidas,2);assert.equal(m.resumo()?.quedas,1);
});
test("pausa corta janela; queda real de frame visível entra no cálculo",()=>{
  const m=new MonitorLocalJogo("caos",SHA,"celular",0,()=>"sim:x");
  m.quadro(0,100,true,true);m.quadro(16,116,true,true);m.pausar();
  m.quadro(5000,5100,true,true);m.quadro(6200,6300,true,true);
  assert.equal(m.resumo()?.fpsMediana,1);assert.equal(m.resumo()?.cargaMsMediana,100);
});

test("envio explícito, retentativa idempotente e sem revisão ou identificadores", async () => {
  let marca: string | null = "sim:x";
  const m = new MonitorLocalJogo("caos", SHA, "celular", 0, () => marca);
  m.quadro(0, 100, true, true); m.finalizar(false);
  const enviados: unknown[] = [];
  const id = "04bf6254-e9e0-4eb4-99a9-799aa4aac440";
  assert.equal(enviados.length, 0);
  await m.enviarManual(async r => { enviados.push(r); throw Error("rede"); }, () => id);
  assert.equal(m.estadoManual(), "falhou");
  await m.enviarManual(async r => { enviados.push(r); }, () => "outro");
  assert.deepEqual(enviados[0], enviados[1]);
  assert.deepEqual(enviados[1], { jogo: "caos", tela: "celular", fpsMediana: null, fpsPior5: null,
    cargaMsMediana: 100, partidas: 1, quedas: 0, idEnvio: id, consentimento: true });
  await m.enviarManual(async r => { enviados.push(r); });
  assert.equal(enviados.length, 2);
  marca = null; m.descartar();
  await m.enviarManual(async r => { enviados.push(r); });
  assert.equal(enviados.length, 2);
});

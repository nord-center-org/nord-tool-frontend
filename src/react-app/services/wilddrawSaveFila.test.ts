import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaSaveWilddraw,registroFilaValido,canonizarSnapshotWilddraw,type RegistroFilaWilddraw,type RepositorioFilaWilddraw,type TransporteFilaWilddraw} from "./wilddrawSaveFila.ts";
import type {LiberacaoSaveWilddraw,LeaseSaveWilddraw,OperacaoSaveWilddraw,ResultadoSaveWilddraw,VisaoSaveWilddraw} from "./wilddrawSaveTransporte.ts";
class Repo implements RepositorioFilaWilddraw{
 d=new Map<number,unknown>();falha=false;falharQuando:((r:RegistroFilaWilddraw)=>boolean)|null=null;
 async ler(c:number){return structuredClone(this.d.get(c)??null);}
 async trocar(c:number,seq:number,r:RegistroFilaWilddraw){
  if(this.falha||this.falharQuando?.(r))return false;
  const a=this.d.get(c) as RegistroFilaWilddraw|undefined;if((a?.seq??0)!==seq)return false;
  assert.ok(registroFilaValido(r,c));this.d.set(c,structuredClone(r));return true;
 }
}
const id=(n:number)=>"00000000-0000-4000-8000-"+n.toString().padStart(12,"0");
const data="2026-12-28T12:00:00Z",expira="2026-12-28T12:01:30Z";
const snapshot=(n:number)=>({preferencias:{biotipo:"equilibrado"},campanhaLocal:{capitulo:n},checkpointLocal:null});
class Api implements TransporteFilaWilddraw{
 rev=0;salvo:unknown=null;epoch=0;lease:string|null=null;calls:OperacaoSaveWilddraw[]=[];reservas:string[]=[];
 aplicarSemResposta=false;assumirSemResposta=false;offline=false;ocupada=false;renovacoes=0;
 liberarSemResposta=false;liberacoes=0;
 private grants=new Map<string,{idLease:string;epoch:number}>();private ops=new Map<string,{op:OperacaoSaveWilddraw;rev:number}>();
 visao():VisaoSaveWilddraw{return {revisao:this.rev,schema:this.rev?2:1,snapshot:structuredClone(this.salvo),atualizado:this.rev?data:null,ocupada:!!this.lease||this.ocupada};}
 async ler(){if(this.offline)throw Error("offline");return this.visao();}
 async assumir(op:string,base:number,transferir:boolean):Promise<LeaseSaveWilddraw>{
  assert.equal(transferir,false);this.reservas.push(op);if(this.offline)throw Error("offline");
  const g=this.grants.get(op);
  if(g){if(this.lease===g.idLease)return {situacao:"ativa",...g,expiraEm:expira,atual:this.visao()};return {situacao:"lease_perdido",idLease:null,epoch:null,expiraEm:null,atual:this.visao()};}
  if(base!==this.rev||this.lease||this.ocupada)return {situacao:base!==this.rev?"conflito_revisao":"ocupada",idLease:null,epoch:null,expiraEm:null,atual:this.visao()};
  this.lease=id(900+ ++this.epoch);const nova={idLease:this.lease,epoch:this.epoch};this.grants.set(op,nova);
  if(this.assumirSemResposta){this.assumirSemResposta=false;throw Error("grant lost");}
  return {situacao:"ativa",...nova,expiraEm:expira,atual:this.visao()};
 }
 async renovar(lease:string,epoch:number):Promise<LeaseSaveWilddraw>{
  this.renovacoes++;if(this.offline)throw Error("offline");
  return this.lease===lease&&epoch===this.epoch?{situacao:"ativa",idLease:lease,epoch,expiraEm:expira,atual:this.visao()}:{situacao:"lease_perdido",idLease:null,epoch:null,expiraEm:null,atual:this.visao()};
 }
 async liberar(lease:string,epoch:number):Promise<LiberacaoSaveWilddraw>{
  this.liberacoes++;if(this.offline)throw Error("offline");
  if(epoch!==this.epoch||this.lease!==null&&this.lease!==lease)return {situacao:"lease_perdido",idLease:null,epoch:null,expiraEm:null,atual:this.visao()};
  this.lease=null;if(this.liberarSemResposta){this.liberarSemResposta=false;throw Error("release lost");}
  return {situacao:"liberada",idLease:null,epoch:null,expiraEm:null,atual:this.visao()};
 }
 async salvar(op:OperacaoSaveWilddraw):Promise<ResultadoSaveWilddraw>{
  this.calls.push(structuredClone(op));if(this.offline)throw Error("offline");
  const a=this.ops.get(op.idOperacao);
  if(a){assert.deepEqual(op,a.op);return {situacao:"salvo",revisaoAplicada:a.rev,idempotente:true,leaseVigente:this.lease===op.idLease,atual:this.visao()};}
  if(this.lease!==op.idLease||this.epoch!==op.epoch||op.revisaoBase!==this.rev)return {situacao:this.lease!==op.idLease?"lease_perdido":"conflito_revisao",revisaoAplicada:null,idempotente:false,leaseVigente:false,atual:this.visao()};
  this.salvo=structuredClone(op.snapshot);this.rev++;this.ops.set(op.idOperacao,{op:structuredClone(op),rev:this.rev});
  if(this.aplicarSemResposta){this.aplicarSemResposta=false;throw Error("put lost");}
  return {situacao:"salvo",revisaoAplicada:this.rev,idempotente:false,leaseVigente:true,atual:this.visao()};
 }
}
function ambiente(){const repo=new Repo(),api=new Api();let seq=0;const nova=(c=7)=>criarFilaSaveWilddraw(c,repo,api,()=>id(++seq));return {repo,api,nova};}
test("guarda primeiro; grant e PUT perdidos repetem IDs e bytes após reload; novo snapshot nunca troca operação pendente",async()=>{
 const {repo,api,nova}=ambiente(),f=nova();
 assert.equal((await f.guardar(snapshot(1),0)).situacao,"local");
 assert.equal(api.calls.length,0);
 api.assumirSemResposta=true;assert.equal((await f.sincronizar()).situacao,"pendente");const grant=(await f.ler()).reserva!;
 const outra=nova();api.aplicarSemResposta=true;assert.equal((await outra.sincronizar()).situacao,"pendente");
 assert.deepEqual(api.reservas,[grant.idOperacao,grant.idOperacao]);const p=(await outra.ler()).pendente!;
 assert.equal(api.rev,1);assert.equal(p.payload,canonizarSnapshotWilddraw(snapshot(1)));
 assert.equal((await outra.guardar(snapshot(2),(await outra.ler()).seq)).situacao,"local");
 assert.equal((await nova().sincronizar()).situacao,"pendente");
 assert.deepEqual(api.calls[0],api.calls[1]);assert.equal(api.rev,1);assert.equal((await outra.ler()).pendente,null);
 assert.equal((await outra.sincronizar()).situacao,"sincronizado");assert.equal(api.rev,2);assert.deepEqual(api.salvo,snapshot(2));
 assert.ok(registroFilaValido(await repo.ler(7),7));
});
test("remote existente diferente ou schema incompatível nunca vira overwrite automático",async()=>{
 const {repo,api,nova}=ambiente();api.rev=1;api.salvo=snapshot(8);
 const f=nova();await f.guardar(snapshot(1),0);const r=await f.sincronizar();
 assert.equal(r.situacao,"conflito");assert.equal(api.reservas.length,0);assert.equal(api.calls.length,0);
 const l=await f.ler();assert.equal(l.desejado,canonizarSnapshotWilddraw(snapshot(1)));assert.deepEqual(l.conflito?.snapshot,snapshot(8));
 const b=nova(8);await b.guardar(snapshot(3),0);assert.equal((await b.ler()).desejado,canonizarSnapshotWilddraw(snapshot(3)));assert.notDeepEqual(await repo.ler(7),await repo.ler(8));
});
test("lease ocupada não toma controle; falha local impede rede; CAS rejeita captura antiga",async()=>{
 const {repo,api,nova}=ambiente(),f=nova();
 repo.falha=true;assert.equal((await f.guardar(snapshot(1),0)).situacao,"falha_local");assert.equal((await f.sincronizar()).situacao,"local");assert.equal(api.reservas.length,0);
 repo.falha=false;await f.guardar(snapshot(1),0);assert.equal((await nova().guardar(snapshot(2),0)).situacao,"falha_local");
 api.ocupada=true;assert.equal((await f.sincronizar()).situacao,"conflito");assert.equal(api.calls.length,0);assert.equal(api.reservas.length,1);
});
test("falha persistindo confirmação preserva exatamente o PUT e reenvia sem duplicar revisão",async()=>{
 const {repo,api,nova}=ambiente(),f=nova();await f.guardar(snapshot(1),0);
 repo.falharQuando=r=>r.confirmado?.revisao===1&&r.pendente===null;
 assert.equal((await f.sincronizar()).situacao,"pendente");assert.equal(api.rev,1);assert.ok((await f.ler()).pendente);
 repo.falharQuando=null;assert.equal((await nova().sincronizar()).situacao,"sincronizado");assert.equal(api.rev,1);assert.deepEqual(api.calls[0],api.calls[1]);
 assert.equal((await f.heartbeat()).situacao,"sincronizado");assert.equal(api.renovacoes,1);
});
test("lease expirada comprovadamente sem PUT aplicado só reemite depois de confirmar base; lease de outro aparelho vira conflito",async()=>{
 const {api,nova}=ambiente(),f=nova();await f.guardar(snapshot(1),0);assert.equal((await f.sincronizar()).situacao,"sincronizado");
 await f.guardar(snapshot(2),(await f.ler()).seq);api.lease=null;
 assert.equal((await f.sincronizar()).situacao,"pendente");assert.equal(api.rev,1);assert.equal((await f.ler()).lease,null);
 assert.equal((await f.sincronizar()).situacao,"sincronizado");assert.equal(api.rev,2);
 api.lease=id(999);api.epoch=99;await f.guardar(snapshot(3),(await f.ler()).seq);assert.equal((await f.sincronizar()).situacao,"conflito");assert.equal(api.rev,2);
});
test("retry confirmado em revisão mais nova não substitui cópia local",async()=>{
 const {api,nova}=ambiente(),f=nova();await f.guardar(snapshot(1),0);api.aplicarSemResposta=true;await f.sincronizar();
 api.rev=2;api.salvo=snapshot(9);api.lease=id(999);api.epoch=99;
 assert.equal((await nova().sincronizar()).situacao,"conflito");const r=await f.ler();assert.ok(r.pendente);assert.deepEqual(r.conflito?.snapshot,snapshot(9));
});
test("registro local corrompido falha fechado e não zera save",async()=>{
 const {repo,api,nova}=ambiente();repo.d.set(7,{v:1,conta:7,seq:1,desejado:"{}"});
 const f=nova();assert.equal((await f.guardar(snapshot(7),1)).situacao,"falha_local");assert.equal((await f.sincronizar()).situacao,"falha_local");assert.equal(api.calls.length,0);
});

test("fim explícito não descarta PUT pendente; release perdido é repetível; reabrir sem mudanças adquire lease sem nova revisão",async()=>{
 const {api,nova}=ambiente(),f=nova();await f.guardar(snapshot(1),0);api.aplicarSemResposta=true;await f.sincronizar();
 assert.equal((await f.encerrar()).situacao,"pendente");assert.equal(api.liberacoes,0);
 await f.sincronizar();api.liberarSemResposta=true;assert.equal((await f.encerrar()).situacao,"pendente");assert.ok((await f.ler()).lease);
 assert.equal((await nova().encerrar()).situacao,"sincronizado");assert.equal(api.liberacoes,2);assert.equal((await f.ler()).lease,null);assert.equal(api.rev,1);
 assert.equal((await f.abrirSessao()).situacao,"sincronizado");assert.ok((await f.ler()).lease);assert.equal(api.rev,1);assert.equal(api.epoch,2);
});

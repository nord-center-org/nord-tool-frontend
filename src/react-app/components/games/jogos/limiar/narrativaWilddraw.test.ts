import test from "node:test";
import assert from "node:assert/strict";
import {arcoDoCapituloWilddraw,arcoComDecisaoPendenteWilddraw,decidirArcoWilddraw,deveApresentarArcoWilddraw,escolherOrigemWilddraw,historiaCapituloWilddraw,lembrarArcoWilddraw,lembrarCapituloWilddraw,fechoCapituloWilddraw,lembrarFechoWilddraw,objetivoNarrativoWilddraw,lerDiarioWilddraw,revelarPistaWilddraw,salvarDiarioWilddraw,ORIGENS_WILDDRAW,MUNDOS_NARRATIVOS_WILDDRAW} from "./narrativaWilddraw.ts";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {criarLimiar} from "../../../../utils/games/limiar.ts";
const armazenamento=()=>{const dados=new Map<string,string>();return {dados,getItem(k:string){return dados.get(k)??null;},setItem(k:string,v:string){dados.set(k,v);}};};
test("Q1/Q11: arcos infinitos determinísticos, tamanhos variáveis e capítulos sem buracos",()=>{
 const comprimentos=new Set<number>();let anterior=0;
 for(let c=1;c<=2000;c++){
  const a=arcoDoCapituloWilddraw(47,c);assert.deepEqual(a,arcoDoCapituloWilddraw(47,c));comprimentos.add(a.duracao);
  assert.ok(a.inicio<=c&&a.fim>=c);assert.equal(a.etapa,c-a.inicio+1);assert.ok(a.duracao>=4&&a.duracao<=10);
  if(c===a.inicio){assert.equal(a.numero,anterior+1);anterior=a.numero;}
 }
 assert.ok(comprimentos.size>=5);
 const alto=arcoDoCapituloWilddraw(7,Number.MAX_SAFE_INTEGER-5);assert.ok(alto.fim>=Number.MAX_SAFE_INTEGER-5&&Number.isSafeInteger(alto.fim));
});
test("Q2/Q3: origens e nome afetam exclusivamente falas, nunca a campanha ou objetivo",()=>{
 const s=armazenamento(),d=lerDiarioWilddraw(s,1,31),c=inicioCampanhaWilddraw(31),antes=JSON.stringify(c);
 const hs=ORIGENS_WILDDRAW.map(o=>historiaCapituloWilddraw(c,"Nicolas",escolherOrigemWilddraw(d,o.id)));
 assert.equal(new Set(hs.map(h=>h.falas[1].texto)).size,4);assert.ok(hs.every(h=>h.falas[1].voz==="Nicolas"));
 assert.ok(hs.every(h=>h.objetivo===hs[0].objetivo&&h.capitulo===hs[0].capitulo&&h.bioma.id===c.bioma));
 assert.equal(JSON.stringify(c),antes);
 const escolhido=escolherOrigemWilddraw(d,"vigia");assert.equal(escolherOrigemWilddraw(escolhido,"cartografo").origem,"vigia");
});
test("Q4–8: vinte mundos com aliados próprios e recorrentes, guardiões corrompidos, pistas e diálogos",()=>{
 const d=lerDiarioWilddraw(undefined,undefined,31),h=BIOMAS_WILDDRAW.map(b=>historiaCapituloWilddraw({raiz:31,capitulo:1,bioma:b.id},"Arqueiro",d));
 assert.equal(h.length,20);assert.equal(new Set(h.map(x=>x.mundo.aliado)).size,20);assert.equal(Object.keys(MUNDOS_NARRATIVOS_WILDDRAW).length,20);
 assert.ok(h.every(x=>x.falas.length===3&&x.pista.length>70&&x.objetivo.includes("guardião corrompido")));
 const primeiro=inicioCampanhaWilddraw(31),retorno={...primeiro,capitulo:4},r=historiaCapituloWilddraw(retorno,"Nicolas",d,[primeiro]);
 assert.equal(r.visitas,1);assert.equal(r.mundo.aliado,h[0].mundo.aliado);assert.ok(r.falas[0].texto.includes("Você voltou"));
});
test("Q10: decisão somente após conclusão, uma vez, muda narrativa do arco seguinte sem mudar mundo",()=>{
 const d=lerDiarioWilddraw(undefined,undefined,31),a=arcoDoCapituloWilddraw(31,1),c={raiz:31,capitulo:a.fim+1,bioma:"eclipse" as const};
 assert.equal(decidirArcoWilddraw(d,31,a.fim,a.fim,"selar"),d);
 const selar=decidirArcoWilddraw(d,31,a.fim,a.fim+1,"selar"),investigar=decidirArcoWilddraw(d,31,a.fim,a.fim+1,"investigar");
 assert.equal(selar.decisoes[a.numero],"selar");assert.equal(decidirArcoWilddraw(selar,31,a.fim,a.fim+4,"investigar"),selar);
 const x=historiaCapituloWilddraw(c,"Nicolas",selar),y=historiaCapituloWilddraw(c,"Nicolas",investigar);
 assert.notEqual(x.consequencia,y.consequencia);assert.equal(x.objetivo,y.objetivo);assert.equal(x.bioma.id,y.bioma.id);
 assert.equal(arcoComDecisaoPendenteWilddraw(c,c.capitulo,d)?.numero,a.numero);
 assert.equal(arcoComDecisaoPendenteWilddraw(c,c.capitulo,selar),undefined);
});
test("Q9: introdução uma vez por capítulo, replay sempre direto, leitura e pista persistem por conta/raiz",()=>{
 const s=armazenamento(),c=inicioCampanhaWilddraw(52),d=lerDiarioWilddraw(s,1,52),arco=arcoDoCapituloWilddraw(52,1);
 assert.equal(deveApresentarArcoWilddraw(c,1,d),true);assert.equal(deveApresentarArcoWilddraw(c,2,d),false);
 const salvo=salvarDiarioWilddraw(s,1,52,revelarPistaWilddraw(lembrarCapituloWilddraw(lembrarArcoWilddraw(escolherOrigemWilddraw(d,"peregrino"),arco.numero),c,"ler"),1));
 assert.equal(deveApresentarArcoWilddraw(c,1,salvo),false);
 const seguinte={...c,capitulo:2};assert.ok(deveApresentarArcoWilddraw(seguinte,2,salvo));const pulado=lembrarCapituloWilddraw(salvo,seguinte,"pular");assert.equal(deveApresentarArcoWilddraw(seguinte,2,pulado),false);assert.deepEqual(pulado.capitulosLidos,[1]);assert.deepEqual(pulado.capitulosPulados,[2]);
 assert.deepEqual(lerDiarioWilddraw(s,1,52),salvo);assert.equal(lerDiarioWilddraw(s,2,52).origem,undefined);assert.equal(lerDiarioWilddraw(s,1,53).origem,undefined);
 const outraAba=salvarDiarioWilddraw(s,1,52,revelarPistaWilddraw(d,2));assert.deepEqual(outraAba.pistas,[1,2]);assert.equal(outraAba.origem,"peregrino");
 const p={...c,capitulo:arco.fim+1};assert.equal(deveApresentarArcoWilddraw(p,p.capitulo,outraAba),true);
});
test("dados antigos inválidos são tratados sem impactar registros da campanha",()=>{
 const s=armazenamento();s.setItem("@NordGames:wilddraw:diario-v1:1:31",JSON.stringify({origem:"impossível",arcosLidos:[-1,1,1,"x"],pistas:[2,0],decisoes:{"1":"investigar","0":"selar","2":"hack"}}));
 const d=lerDiarioWilddraw(s,1,31);assert.deepEqual(d.arcosLidos,[1]);assert.deepEqual(d.pistas,[2]);assert.deepEqual(d.decisoes,{"1":"investigar"});assert.equal(d.origem,undefined);
 const falha={getItem(){throw Error("storage indisponível");},setItem(){throw Error("storage indisponível");}};
 assert.equal(salvarDiarioWilddraw(falha,1,31,escolherOrigemWilddraw(d,"cartografo")).origem,"cartografo");
});
test("a crônica expõe a missão que o próprio motor gera, sem modificar partida/terreno",()=>{
 for(const capitulo of [1,2,3,4]){
   const c={raiz:71,capitulo,bioma:"jardim" as const},real=criarLimiar({modo:"expedicao",bioma:c.bioma,semente:c.raiz,capituloInicial:capitulo,terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true,objetivosCapituloV1:true,bots:[null]});
   const missao=objetivoNarrativoWilddraw(c),obj=real.objetivoCapitulo;
   assert.ok(obj);assert.equal(missao.tipo,obj.tipo);assert.equal(missao.objeto,obj.objeto);assert.equal(missao.quantidade,obj.alvos.length);
   assert.equal(real.andar,capitulo);
 }
});
test("epílogo nunca conclui capítulo por conta própria; leitura não altera progresso",()=>{
 const c=inicioCampanhaWilddraw(99),d=lerDiarioWilddraw(undefined,undefined,99);
 assert.equal(fechoCapituloWilddraw(c,1,d),undefined);assert.equal(lembrarFechoWilddraw(d,c,1),d);
 const f=fechoCapituloWilddraw(c,2,d);assert.ok(f?.novo&&f.objetivo.tipo==="sobrevivencia"&&f.chefe.length>0);
 const l=lembrarFechoWilddraw(d,c,2);assert.deepEqual(l.fechosLidos,[1]);assert.equal(fechoCapituloWilddraw(c,2,l)?.novo,false);
 const aberto=lembrarCapituloWilddraw(d,c,"pular");assert.deepEqual(aberto.capitulosPulados,[1]);assert.deepEqual(aberto.capitulosLidos,[]);
});

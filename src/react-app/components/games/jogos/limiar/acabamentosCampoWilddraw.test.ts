import { formacoesDaCratera } from "./ornamentosCrateraWilddraw.ts";
import { vestigiosDasOssadas } from "./ornamentosOssadasWilddraw.ts";
import { pomaresCelestes } from "./ornamentosPomarWilddraw.ts";
import { galeriasDosEspelhos } from "./ornamentosEspelhosWilddraw.ts";
import { estruturasDoRecife } from "./ornamentosRecifeWilddraw.ts";
import { fortificacoesDoTrovao } from "./ornamentosTrovaoWilddraw.ts";
import { relictosDoBosque } from "./ornamentosBosqueWilddraw.ts";
import { coloniasDeEsporos } from "./ornamentosEsporosWilddraw.ts";
import { acervoDaBiblioteca } from "./ornamentosBibliotecaWilddraw.ts";
import { estruturasDasFalesias, pisoDasFalesias } from "./ornamentosCobreWilddraw.ts";
import { vestigiosDoDeserto } from "./ornamentosCinzaWilddraw.ts";
import { esculpirPicosVidro } from "./ornamentosPicosWilddraw.ts";
import { estruturasDaForja, placasDaForja, passarelasDaForja } from "./ornamentosForjaWilddraw.ts";
import { formarEscarpasSal, crostasSal } from "./ornamentosSalWilddraw.ts";
import { marcosMina, trilhosMina } from "./ornamentosMinaWilddraw.ts";
import { ornamentosCosta, travessiasCosta } from "./ornamentosCostaWilddraw.ts";
import { oratoriosBrejo, passarelasBrejo, taboasBrejo } from "./ornamentosBrejoWilddraw.ts";
import { marcasEclipse, santuariosEclipse } from "./ornamentosEclipseWilddraw.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { acabamentoCampoWilddraw } from "./acabamentosCampoWilddraw.ts";
import { criarCampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";
import { BIOMAS_JOGAVEIS } from "./catalogoBiomasWilddraw.ts";
import { construirSoloJardim, limiteVisualJardim, baseSolidaJardim } from "./barrancoJardimWilddraw.ts";

const selecao=process.env.WILDDRAW_TESTAR_BIOMA;
const fila=BIOMAS_JOGAVEIS.filter(id=>id!=="jardim"&&(!selecao||selecao===id));
for(const id of fila)test(`Acabamento próprio e terreno contínuo: ${id}`,()=>{
  const acabamento=acabamentoCampoWilddraw(id);
  assert.ok(acabamento);
  for(const raiz of [16,79,320,4219]){
    const campo=criarCampoPartidaWilddraw(raiz,false,id);
    const props=acabamento.enfeites(campo);
    assert.ok(props.length>=7);
    const bases=props.filter(p=>p.base<=campo.altura(p.x,p.y)+.13);
    assert.ok(bases.length>=2,"a composição tem pontos de apoio");
    const formas=new Set(props.map(p=>p.forma));
    assert.ok(formas.size>=2,"não basta trocar a cor de um único objeto");
    assert.ok(props.every(m=>[m.x,m.y,m.w,m.d,m.h,m.base].every(Number.isFinite)&&m.w>0&&m.d>0&&m.h>0));
    assert.ok([-6,-5,32,35].some(x=>[-5,3,7,14,22].some(y=>limiteVisualJardim(campo,x,y)>0&&baseSolidaJardim(campo,x,y)>-.9)),"o chão não termina na borda jogável");
  }
  const campo=criarCampoPartidaWilddraw(79,false,id),solo=construirSoloJardim(campo,acabamento.talude);
  assert.ok(solo.geometria.getAttribute("position").count>68000);
  solo.geometria.dispose();
});
test("Jardim mantém o tratamento aprovado; os outros não compartilham a mesma assinatura",()=>{
  assert.equal(acabamentoCampoWilddraw("jardim"),undefined);
  if(selecao)return;
  const assinaturas=fila.map(id=>{
    const a=acabamentoCampoWilddraw(id)!;
    return JSON.stringify([a.piso,a.talude.solo,a.enfeites(criarCampoPartidaWilddraw(79,false,id))]);
  });
  assert.equal(new Set(assinaturas).size,fila.length);
});

test("Estufas: composição variada, assentada na margem e fora do canal",()=>{
  const ornamentos=acabamentoCampoWilddraw("geada")!.enfeites;
  for(const aberto of [false,true])for(let s=11;s<41;s++){
    const campo=criarCampoPartidaWilddraw(s,aberto,"geada"),pecas=ornamentos(campo);
    assert.deepEqual(pecas,ornamentos(criarCampoPartidaWilddraw(s,aberto,"geada")));
    const bases=pecas.filter(m=>m.forma==="bloco"&&m.w>1.9&&m.d>=1.27&&m.giro===0);
    assert.ok(bases.length>0,"há pelo menos uma estufa");
    assert.ok(pecas.some(m=>Math.abs(m.inclinar??0)>.43),"há telhado de duas águas");
    for(const base of bases){
      for(const x of [base.x-base.w*.49,base.x,base.x+base.w*.49])
        for(const y of [base.y-base.d*.49,base.y,base.y+base.d*.49]){
          assert.ok(y<0||y>18,"o jogador não atravessa a estrutura");
          assert.ok(aberto||Math.abs(campo.secao(x,y).banda)>campo.margem,"o canal não cruza a fundação");
          const h=campo.altura(x,y);
          assert.ok(base.base<h&&base.base+base.h>h,"a base passa do fundo até o topo do relevo");
        }
    }
  }
  assert.notDeepEqual(ornamentos(criarCampoPartidaWilddraw(11,false,"geada")),
    ornamentos(criarCampoPartidaWilddraw(15,false,"geada")));
});

test("Eclipse: os santuários não invadem a arena, o rio ou os vizinhos",()=>{
  for(const aberto of [true,false])for(let i=11;i<50;i++){
    const campo=criarCampoPartidaWilddraw(i,aberto,"eclipse");
    const {bases,pecas}=santuariosEclipse(campo);
    assert.ok(bases.length>=2);
    assert.ok(pecas.some(m=>m.forma==="aro"));
    for(const m of bases)for(const dx of [-m.rx,0,m.rx])for(const dy of [-m.ry,0,m.ry]){
      const x=m.x+dx,y=m.y+dy;
      assert.ok(y<0||y>18);
      assert.ok(campo.aberto||Math.abs(campo.secao(x,y).banda)>campo.margem);
      assert.ok(pecas.some(p=>p.x===m.x&&p.y===m.y&&p.base<campo.altura(x,y)&&p.base+p.h>campo.altura(x,y)));
    }
    const marcas=marcasEclipse(campo);
    assert.ok(marcas.length>=12);
    assert.ok(marcas.every(m=>campo.solo(m.x,m.y,.11)!==undefined));
    const repetido=criarCampoPartidaWilddraw(i,aberto,"eclipse");
    assert.deepEqual({bases,pecas},santuariosEclipse(repetido));
    assert.deepEqual(marcas,marcasEclipse(repetido));
  }
  assert.notDeepEqual(marcasEclipse(criarCampoPartidaWilddraw(11,false,"eclipse")),
    marcasEclipse(criarCampoPartidaWilddraw(12,false,"eclipse")));
});

test("Brejo: passarelas completas e taboas fora das travessias; Sentinela continua seco",()=>{
  for(let i=9;i<46;i++){
    const campo=criarCampoPartidaWilddraw(i,false,"brejo-sinos"),seco=criarCampoPartidaWilddraw(i,true,"brejo-sinos");
    const deck=passarelasBrejo(campo),taboas=taboasBrejo(campo);
    assert.ok(taboas.length>35);
    assert.ok(taboas.every(t=>campo.secao(t.x,t.y).ponte>=2.41&&t.h<baseSolidaJardim(campo,t.x,t.y)));
    assert.deepEqual(taboasBrejo(seco),[]);
    assert.deepEqual(passarelasBrejo(seco),[]);
    for(const centro of campo.pontes){
      const travessia=deck.filter(m=>m.forma==="bloco"&&Math.abs((campo.horizontal?m.x:m.y)-centro)<.1);
      assert.ok(travessia.length>=12);
      assert.ok(travessia.filter(a=>campo.classe(a.x,a.y)==="ponte").length>=8);
      for(const a of travessia){
        assert.ok(a.base+a.h>campo.altura(a.x,a.y));
        assert.ok(["ponte","trilha","terra"].includes(campo.classe(a.x,a.y)));
      }
    }
    for(const m of oratoriosBrejo(campo).bases)for(const dx of [-m.rx,m.rx])for(const dy of [-m.ry,m.ry]){
      const x=m.x+dx,y=m.y+dy;
      assert.ok(y<0||y>18);
      assert.ok(limiteVisualJardim(campo,x,y)>.24);
    }
  }
});

test("Costa: três estruturas de verdade, apoiadas, repetíveis e fora da rota",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=9;s<69;s++){
    const campo=criarCampoPartidaWilddraw(s,seco,"costa-afundada"),a=ornamentosCosta(campo);
    assert.ok(a.bases.length>=1);
    const pontes=travessiasCosta(campo);
    assert.ok(seco?pontes.length===0:pontes.length>=campo.pontes.length*15);
    assert.ok(pontes.every(p=>p.base<campo.altura(p.x,p.y)+.01));
    assert.ok(a.vigas.length>=10);
    assert.deepEqual(a,ornamentosCosta(criarCampoPartidaWilddraw(s,seco,"costa-afundada")));
    for(const b of a.bases){
      tipos.add(b.tipo);
      for(const [x,y] of b.amostras){
        assert.ok((y<0||y>18)&&limiteVisualJardim(campo,x,y)>.28);
      }
    }
    assert.ok(a.vigas.every(v=>[...v.de,...v.ate].every(Number.isFinite)&&v.largura>0&&v.espessura>0));
    for(const p of a.pecas.filter(p=>p.forma==="copa")){
      assert.ok(p.base<baseSolidaJardim(campo,p.x,p.y));
      assert.ok(limiteVisualJardim(campo,p.x,p.y)>=.27);
    }
  }
  assert.deepEqual([...tipos].sort(),["cais-torto","estaleiro-abandonado","nau-partida"]);
});

test("Mina: estruturas distintas e trilhos sobre solo transitável",()=>{
  const tipos=new Set<string>();
  for(const aberto of [false,true])for(let raiz=10;raiz<82;raiz++){
    const c=criarCampoPartidaWilddraw(raiz,aberto,"mina-ambar"),mina=marcosMina(c),trilhos=trilhosMina(c);
    assert.ok(mina.bases.length);
    assert.ok(trilhos.length>=12);
    assert.deepEqual(mina,marcosMina(criarCampoPartidaWilddraw(raiz,aberto,"mina-ambar")));
    for(const b of mina.bases){
      tipos.add(b.tipo);
      for(const x of [b.x-b.rx,b.x,b.x+b.rx])for(const y of [b.y-b.ry,b.y,b.y+b.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.23);
      }
    }
    for(const p of trilhos){
      assert.ok(c.solo(p.x,p.y,.1)!==undefined);
      assert.ok(p.base<=baseSolidaJardim(c,p.x,p.y));
    }
    assert.ok(mina.pecas.some(p=>p.luz&&p.cor==="#ffb74e"));
  }
  assert.deepEqual([...tipos].sort(),["boca-de-galeria","guincho-de-poco","lavador-de-resina"]);
});

test("Sal: erosão de três silhuetas e placas apoiadas sem bloquear passagem",()=>{
  const tipos=new Set<string>();
  for(const aberto of [false,true])for(let s=10;s<74;s++){
    const c=criarCampoPartidaWilddraw(s,aberto,"desfiladeiro-sal"),sal=formarEscarpasSal(c),crostas=crostasSal(c);
    assert.ok(sal.bases.length>0);
    assert.ok(sal.faces.length>80&&crostas.length>35);
    for(const m of sal.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.24);
      }
    }
    assert.ok(sal.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(sal.faces.some(f=>f.p.some(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.08)));
    assert.ok(crostas.every(({p:[x,y,h],raio})=>h===c.solo(x,y,raio+.20)&&limiteVisualJardim(c,x,y)>=raio+.13));
    if(s===11)assert.deepEqual(sal,formarEscarpasSal(criarCampoPartidaWilddraw(s,aberto,"desfiladeiro-sal")));
  }
  assert.deepEqual([...tipos].sort(),["anfiteatro-fendido","arco-de-erosao","torres-do-assobio"]);
});

test("Forja: caldeiras, foles e comportas variam com a semente e se apoiam no terreno",()=>{
  const tipos=new Set<string>();
  for(const aberto of [false,true])for(let s=10;s<74;s++){
    const c=criarCampoPartidaWilddraw(s,aberto,"forja-submersa"),bases=estruturasDaForja(c),placas=placasDaForja(c);
    assert.ok(bases.length>0);
    for(const b of bases){
      tipos.add(b.tipo);
      assert.ok(b.amostras.every(p=>(p.y<0||p.y>18)&&limiteVisualJardim(c,p.x,p.y)>=.25&&p.h>b.fundo&&p.h<b.piso));
    }
    assert.ok(placas.length>=3);
    const passarelas=passarelasDaForja(c);
    assert.ok(aberto?passarelas.length===0:passarelas.length>=c.pontes.length*20);
    assert.ok(passarelas.every(p=>p.h<c.altura(p.x,p.y)+.001));
    assert.ok(placas.every(p=>c.classe(p.x,p.y)==="trilha"&&p.base<=c.solo(p.x,p.y,.58)!));
    if(s===11){
      const copia=criarCampoPartidaWilddraw(s,aberto,"forja-submersa");
      assert.deepEqual(bases,estruturasDaForja(copia));
      assert.deepEqual(placas,placasDaForja(copia));
    }
  }
  assert.deepEqual([...tipos].sort(),["caldeira-tripla","comporta-basculante","estacao-dos-foles"]);
});

test("Picos: três estruturas facetadas, embasamento e escamas de mica no terreno",()=>{
  const tipos=new Set<string>();
  for(const aberto of [false,true])for(let s=10;s<74;s++){
    const c=criarCampoPartidaWilddraw(s,aberto,"picos-vidro"),v=esculpirPicosVidro(c);
    assert.ok(v.bases.length>=1&&v.faces.length>140&&v.grupos.length>=10);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.24);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.faces.some(f=>f.p.some(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.07)));
    assert.ok(v.grupos.every(({x,y})=>c.solo(x,y,.72)!==undefined&&limiteVisualJardim(c,x,y)>=.81));
    if(s===11)assert.deepEqual(v,esculpirPicosVidro(criarCampoPartidaWilddraw(s,aberto,"picos-vidro")));
  }
  assert.deepEqual([...tipos].sort(),["coroa-de-espigoes","dobra-do-abismo","refletores-convergentes"]);
});

test("Cinza: portão, moinho e refúgio variam; brasas assentam fora das rotas e canais",()=>{
  const tipos=new Set<string>();
  for(const aberto of [false,true])for(let s=10;s<74;s++){
    const c=criarCampoPartidaWilddraw(s,aberto,"deserto-cinza"),v=vestigiosDoDeserto(c);
    assert.ok(v.bases.length>0&&v.brasas.length>=8&&v.faces.length>300);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.faces.some(f=>f.p.some(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.06)));
    assert.ok(v.brasas.every(({x,y,raio})=>c.classe(x,y)==="terra"&&c.solo(x,y,raio+.16)!==undefined));
    if(s===11)assert.deepEqual(v,vestigiosDoDeserto(criarCampoPartidaWilddraw(s,aberto,"deserto-cinza")));
  }
  assert.deepEqual([...tipos].sort(),["moinho-rasgado","portao-soterrado","refugio-do-rescaldo"]);
});

test("Falésias: três estruturas com fundação amostrada, passarelas coladas ao piso e cobre oxidado",()=>{
  const tipos=new Set<string>();
  for(const aberto of [false,true])for(let s=10;s<74;s++){
    const c=criarCampoPartidaWilddraw(s,aberto,"falesias-cobre"),v=estruturasDasFalesias(c),p=pisoDasFalesias(c);
    assert.ok(v.bases.length>0&&v.barras.length>=21&&p.pedacos.length>=8);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.barras.every(b=>[...b.a,...b.b].every(Number.isFinite)&&Math.hypot(...b.a.map((n,i)=>n-b.b[i]))>.01));
    assert.ok(v.barras.some(b=>b.a[2]<baseSolidaJardim(c,b.a[0],b.a[1])-.09));
    assert.ok(aberto?p.itens.length===0:p.itens.length>=c.pontes.length*30);
    assert.ok(p.itens.every(i=>i.h-.026<=c.altura(i.x,i.y)+.001));
    assert.ok(p.pedacos.every(({x,y,h})=>c.classe(x,y)==="terra"&&h<=c.solo(x,y,.55)!+.006));
    if(s===11)assert.deepEqual(v,estruturasDasFalesias(criarCampoPartidaWilddraw(s,aberto,"falesias-cobre")));
  }
  assert.deepEqual([...tipos].sort(),["galeria-em-degraus","guindaste-de-contrapesos","torre-do-montacargas"]);
});

test("Biblioteca: acervo variado, raízes assentadas e páginas sem bloquear o caminho",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<74;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"biblioteca-viva"),v=acervoDaBiblioteca(c);
    assert.ok(v.bases.length>0&&v.caixas.length>=20&&v.folhas.length>=12);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.caixas.every(p=>[p.x,p.y,p.h,p.giro].every(Number.isFinite)&&p.w>0&&p.d>0&&p.t>0));
    assert.ok(v.caixas.some(p=>p.tipo==="luz")&&v.caixas.some(p=>p.tipo==="papel"));
    assert.ok(v.raizes.every(r=>{const [x,y,h]=r.trajeto.at(-1)!;return h<baseSolidaJardim(c,x,y);}));
    assert.ok(v.folhas.every(({x,y,h})=>h===c.solo(x,y,.61)&&limiteVisualJardim(c,x,y)>=.76));
    if(s===11)assert.deepEqual(v,acervoDaBiblioteca(criarCampoPartidaWilddraw(s,seco,"biblioteca-viva")));
  }
  assert.deepEqual([...tipos].sort(),["ala-dos-tomos","arquivo-de-gavetas","prensa-enraizada"]);
});

test("Esporos: colônias exclusivas, lamelas e ninhos baixos apoiados em solo seco",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<62;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"campo-esporos"),v=coloniasDeEsporos(c);
    assert.ok(v.bases.length>0&&v.ninhos.length>=12&&v.faces.length>2000);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.faces.some(f=>f.luz)&&v.faces.some(f=>f.p.some(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.05)));
    assert.ok(v.ninhos.every(({x,y,raio})=>c.classe(x,y)==="terra"&&c.solo(x,y,raio+.10)!==undefined));
    if(s===11)assert.deepEqual(v,coloniasDeEsporos(criarCampoPartidaWilddraw(s,seco,"campo-esporos")));
  }
  assert.deepEqual([...tipos].sort(),["catedral-dos-chapeus","galhada-luminosa","paredao-de-orelhas"]);
});


test("Bosque Invertido: tres silhuetas, apoios abaixo do piso e mudas em solo livre",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<60;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"bosque-invertido"),v=relictosDoBosque(c);
    assert.ok(v.bases.length>=1&&v.brotos.length>=14&&v.ancoras.length>=4);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.ancoras.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.09));
    assert.ok(v.brotos.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.41)!==undefined&&h===baseSolidaJardim(c,x,y)));
    if(s===11)assert.deepEqual(v,relictosDoBosque(criarCampoPartidaWilddraw(s,seco,"bosque-invertido")));
  }
  assert.deepEqual([...tipos].sort(),["corredor-dos-pendoes","dossel-da-laje","jardim-da-bruma"]);
});

test("Bastilha: formas exclusivas, fundacoes apoiadas e ferragens sem bloquear o corredor",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<61;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"bastilha-trovao"),v=fortificacoesDoTrovao(c);
    assert.ok(v.bases.length>=1&&v.condutores.length>=13&&v.apoios.length>=8);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.apoios.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.10));
    assert.ok(v.condutores.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.50)!==undefined&&h===baseSolidaJardim(c,x,y)));
    if(v.bases.some(m=>m.tipo==="coroa-do-para-raios"))assert.ok(v.faces.some(f=>f.luz));
    if(s===11)assert.deepEqual(v,fortificacoesDoTrovao(criarCampoPartidaWilddraw(s,seco,"bastilha-trovao")));
  }
  assert.deepEqual([...tipos].sort(),["coroa-do-para-raios","portao-do-ferrolho","sino-da-cornija"]);
});

test("Recife: valvas, gorgonias e anforas distintas, bases e colheitas apoiadas",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<61;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"recife-madreperola"),v=estruturasDoRecife(c);
    assert.ok(v.bases.length>=1&&v.colheitas.length>=13&&v.raizes.length>=10);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.raizes.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.09));
    assert.ok(v.colheitas.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.50)!==undefined&&h===baseSolidaJardim(c,x,y)));
    if(v.bases.some(m=>m.tipo==="valvas-da-matriarca"))assert.ok(v.faces.some(f=>f.luz));
    if(s===11)assert.deepEqual(v,estruturasDoRecife(criarCampoPartidaWilddraw(s,seco,"recife-madreperola")));
  }
  assert.deepEqual([...tipos].sort(),["alfandega-das-anforas","jardim-de-gorgonias","valvas-da-matriarca"]);
});

test("Salao: conjuntos distintos, fundacoes e marchetaria alinhadas ao piso",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<61;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"salao-espelhos"),v=galeriasDosEspelhos(c);
    assert.ok(v.bases.length>=1&&v.mosaicos.length>=14&&v.apoios.length>=8);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.apoios.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.08));
    assert.ok(v.mosaicos.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.52)!==undefined&&h===baseSolidaJardim(c,x,y)));
    if(s===11)assert.deepEqual(v,galeriasDosEspelhos(criarCampoPartidaWilddraw(s,seco,"salao-espelhos")));
  }
  assert.deepEqual([...tipos].sort(),["camarim-do-realejo","triptico-da-majestade","varanda-das-cariatides"]);
});

test("Pomar: tres conjuntos, flores firmes e aqueduto cenografico inclusive no Sentinela seco",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<61;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"pomar-celeste"),v=pomaresCelestes(c);
    assert.ok(v.bases.length>=1&&v.flores.length>=14&&v.apoios.length>=2);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.apoios.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.08));
    assert.ok(v.flores.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.48)!==undefined&&h===baseSolidaJardim(c,x,y)));
    if(seco)assert.ok(c.aberto);
    if(s===11)assert.deepEqual(v,pomaresCelestes(criarCampoPartidaWilddraw(s,seco,"pomar-celeste")));
  }
  assert.deepEqual([...tipos].sort(),["aqueduto-da-serpe","espaldeira-das-peras","prensa-das-aduelas"]);
});

test("Ossadas: costelas, ossario e fossil exclusivos, fundacoes sob o relevo e margem fora da arena",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<61;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"vale-ossadas"),v=vestigiosDasOssadas(c);
    assert.ok(v.bases.length>=1&&v.vestigios.length>=14&&v.apoios.length>=2);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.apoios.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.08));
    assert.ok(v.vestigios.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.49)!==undefined&&h===baseSolidaJardim(c,x,y)));
    if(seco)assert.ok(c.aberto);
    if(s===11)assert.deepEqual(v,vestigiosDasOssadas(criarCampoPartidaWilddraw(s,seco,"vale-ossadas")));
  }
  assert.deepEqual([...tipos].sort(),["costelas-do-golem","fossil-do-colosso","ossario-do-abutre"]);
});

test("Cratera: caldeira, chamines e escamas de obsidiana, fundacoes sob o relevo e margem fora da arena",()=>{
  const tipos=new Set<string>();
  for(const seco of [false,true])for(let s=10;s<61;s++){
    const c=criarCampoPartidaWilddraw(s,seco,"cratera-rubra"),v=formacoesDaCratera(c);
    assert.ok(v.bases.length>=1&&v.jazidas.length>=14&&v.apoios.length>=2);
    for(const m of v.bases){
      tipos.add(m.tipo);
      for(const x of [m.x-m.rx,m.x,m.x+m.rx])for(const y of [m.y-m.ry,m.y,m.y+m.ry]){
        assert.ok(y<0||y>18);
        assert.ok(limiteVisualJardim(c,x,y)>.25);
      }
    }
    assert.ok(v.faces.every(f=>f.p.flat().every(Number.isFinite)));
    assert.ok(v.apoios.every(([x,y,h])=>h<baseSolidaJardim(c,x,y)-.08));
    assert.ok(v.jazidas.every(([x,y,h])=>c.classe(x,y)==="terra"&&c.solo(x,y,.50)!==undefined&&h===baseSolidaJardim(c,x,y)));
    assert.ok(v.faces.some(f=>f.luz));
    if(seco)assert.ok(c.aberto);
    if(s===11)assert.deepEqual(v,formacoesDaCratera(criarCampoPartidaWilddraw(s,seco,"cratera-rubra")));
  }
  assert.deepEqual([...tipos].sort(),["chamine-da-gargula","coroa-do-anciao","dorso-da-caldeira"]);
});

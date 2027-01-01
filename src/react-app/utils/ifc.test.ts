import { test } from "node:test";
import assert from "node:assert/strict";

import { contarTipos, decodificarTexto, lerIfc, lerItens } from "./ifc.ts";

/** Um IFC mínimo, montado à mão: projeto → edifício → pavimento → parede e porta, com Pset e Qto na parede. */
const exemplo = `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('ViewDefinition'),'2;1');
FILE_SCHEMA(('IFC4'));
ENDSEC;
DATA;
#1=IFCPROJECT('0a',$,'Obra Teste',$,$,$,$,$,$);
#2=IFCBUILDING('0b',$,'Torre 1',$,$,$,$,$,.ELEMENT.,$,$,$);
#3=IFCBUILDINGSTOREY('0c',$,'T\\X2\\00E9\\X0\\rreo',$,$,$,$,$,.ELEMENT.,0.);
#4=IFCWALLSTANDARDCASE('0d',$,'Parede; externa',$,$,$,$,$,$);
#5=IFCDOOR('0e',$,'Porta P1',$,$,$,$,$,0.8,2.1,$,$,$);
#10=IFCRELAGGREGATES('1a',$,$,$,#1,(#2));
#11=IFCRELAGGREGATES('1b',$,$,$,#2,(#3));
#12=IFCRELCONTAINEDINSPATIALSTRUCTURE('1c',$,$,$,(#4,#5),#3);
#20=IFCPROPERTYSINGLEVALUE('IsExternal',$,IFCBOOLEAN(.T.),$);
#21=IFCPROPERTYSINGLEVALUE('Reference',$,IFCIDENTIFIER('PE-01 d''água'),$);
#22=IFCPROPERTYSET('2a',$,'Pset_WallCommon',$,(#20,#21));
#23=IFCQUANTITYLENGTH('Length',$,$,4.5,$);
#24=IFCQUANTITYAREA('NetSideArea',$,$,12.15,$);
#25=IFCELEMENTQUANTITY('2b',$,'Qto_WallBaseQuantities',$,$,(#23,#24));
#26=IFCRELDEFINESBYPROPERTIES('3a',$,$,$,(#4),#22);
#27=IFCRELDEFINESBYPROPERTIES('3b',$,$,$,(#4),#25);
#30=IFCCOLUMN('0f',$,'Pilar solto',$,$,$,$,$,$);
ENDSEC;
END-ISO-10303-21;
`;

test("lê os itens com texto, referência, enum e lista, sem quebrar no ; dentro do texto", () => {
  const { esquema, itens } = lerItens(exemplo);
  assert.equal(esquema, "IFC4");
  assert.equal(itens.get(4)?.args[2], "Parede; externa");
  assert.deepEqual(itens.get(12)?.args[4], [{ ref: 4 }, { ref: 5 }]);
  assert.deepEqual(itens.get(2)?.args[8], { enum: "ELEMENT" });
  assert.equal(decodificarTexto("d''\\X2\\00E1\\X0\\gua"), "d'água");
});

test("monta a árvore do modelo e as propriedades do elemento", () => {
  const m = lerIfc(exemplo);
  assert.equal(m.raiz, 1);
  const nome = (id: number) => m.nos.get(id)?.nome;
  assert.deepEqual(m.nos.get(1)?.filhos.map(nome), ["Torre 1"]);
  assert.deepEqual(m.nos.get(3)?.filhos.map(nome), ["Parede; externa", "Porta P1"]);
  assert.equal(m.nos.get(3)?.nome, "Térreo");
  assert.equal(m.nos.get(4)?.tipoLegivel, "Parede");
  assert.deepEqual(m.propriedades.get(4), [
    { nome: "Pset_WallCommon", propriedades: [{ nome: "IsExternal", valor: "Sim" }, { nome: "Reference", valor: "PE-01 d'água" }] },
    { nome: "Qto_WallBaseQuantities", propriedades: [{ nome: "Length", valor: "4,5" }, { nome: "NetSideArea", valor: "12,15" }] },
  ]);
  assert.deepEqual(contarTipos(m), [["Parede", 1], ["Pilar", 1], ["Porta", 1]]);
  assert.deepEqual(m.soltos, [30], "o pilar sem pavimento aparece à parte");
});

test("arquivo que não é IFC em texto dá uma frase simples", () => {
  assert.throws(() => lerIfc("PK\u0003\u0004zip"), /IFC em texto/);
  assert.throws(() => lerIfc("ISO-10303-21;\nHEADER;\nENDSEC;\n"), /DATA/);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { novaPartidaKart } from "../../../../utils/games/kartNatalEstado.ts";
import { serializar } from "../../../../utils/games/espelho.ts";
import { VERSAO_QUADRO_KART, quadroKartCompativel } from "./kartNatalEspelho.ts";

test("espelho do Kart recusa versao antiga antes de substituir a partida",()=>{
  const estado=novaPartidaKart({modo:"gp",pista:"neon",semente:93,jogadores:[{bot:null}]});
  const atual=serializar({...estado,versaoKart:VERSAO_QUADRO_KART}) as Record<string,unknown>;
  const legado={...atual};delete legado.versaoKart;delete legado.bombas;delete legado.falsas;
  assert.equal(quadroKartCompativel(legado,"gp",1),false);
  assert.equal(quadroKartCompativel({...legado,versaoKart:VERSAO_QUADRO_KART},"gp",1),false);
  assert.equal(quadroKartCompativel(atual,"gp",1),true);
  assert.equal(quadroKartCompativel(atual,"baloes",1),false);
  assert.equal(quadroKartCompativel(atual,"gp",2),false);
  assert.equal(quadroKartCompativel({...atual,pista:"invalida"},"gp",1),false);
  assert.equal(quadroKartCompativel({...atual,karts:[null]},"gp",1),false);
});

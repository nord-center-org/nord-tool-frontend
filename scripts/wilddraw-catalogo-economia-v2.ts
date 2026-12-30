import {writeFileSync} from "node:fs";
import {EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento} from "../src/react-app/components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {EQUIPAMENTOS_RECOMPENSA} from "../src/react-app/components/games/jogos/limiar/recompensasCapituloWilddraw.ts";
// Recorte de itens realmente concedidos pelo replay V2; loja/forja ainda não habilitadas.
const itens=[...new Set([...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_LOOT,...EQUIPAMENTOS_RECOMPENSA].map(f=>f.id))]
 .sort().map(ficha=>{
  const f=fichaEquipamento(ficha);if(!f)throw Error("Ficha ausente "+ficha);
  const slots=SLOTS_EQUIPAMENTO.map(s=>s[0]).filter(s=>s!=="familiar"&&s!=="familiarEquip"&&encaixaEquipamento(f.tipo,s));
  if(!slots.length)throw Error("Ficha sem slot "+ficha);return {ficha,slots};
 });
const out=process.argv[2];if(!out)throw Error("Saída obrigatória.");
writeFileSync(out,JSON.stringify({versao:"campanha-loot-v2",itens},null,2)+"\n");
console.log(itens.length+" fichas oficiais");

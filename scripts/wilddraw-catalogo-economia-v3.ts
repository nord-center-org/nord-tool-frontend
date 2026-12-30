import {writeFileSync} from "node:fs";
import {EQUIPAMENTOS_INICIAIS,EQUIPAMENTOS_LOOT,SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento} from "../src/react-app/components/games/jogos/limiar/dadosInventarioWilddraw.ts";
import {EQUIPAMENTOS_RECOMPENSA} from "../src/react-app/components/games/jogos/limiar/recompensasCapituloWilddraw.ts";
import {RECEITAS_FORJA_REGIONAIS_WILDDRAW} from "../src/react-app/components/games/jogos/limiar/catalogoForjaRegionalWilddraw.ts";
import {custoReforcoWilddraw,custoReforcoDiamantesWilddraw} from "../src/react-app/components/games/jogos/limiar/reforcosWilddraw.ts";
import {ENCANTOS_WILDDRAW,GEMAS_WILDDRAW,custoEncantoWilddraw,encaixesLiberadosWilddraw} from "../src/react-app/components/games/jogos/limiar/catalogoAprimoramentosWilddraw.ts";
import {CUSTO_ENCANTO_CRISTALINO_WILDDRAW} from "../src/react-app/components/games/jogos/limiar/catalogoCristalinoWilddraw.ts";
// Somente fichas com origens oficiais V2 e receitas regionais propostas para V3.
// Exportação determinística, não inclui preço/atributo declarado por usuário.
const itens=[...new Set([...EQUIPAMENTOS_INICIAIS,...EQUIPAMENTOS_LOOT,...EQUIPAMENTOS_RECOMPENSA,...RECEITAS_FORJA_REGIONAIS_WILDDRAW.map(r=>r.produto)].map(f=>f.id))].sort().map(ficha=>{
 const f=fichaEquipamento(ficha);if(!f)throw Error("Ficha ausente "+ficha);
 const slots=SLOTS_EQUIPAMENTO.map(s=>s[0]).filter(s=>s!=="familiar"&&s!=="familiarEquip"&&encaixaEquipamento(f.tipo,s));
 if(!slots.length)throw Error("Ficha sem slot "+ficha);
 return {ficha,slots,raridade:f.raridade??"comum",reforcoMoedas:Array.from({length:5},(_,i)=>custoReforcoWilddraw(f,i)),reforcoDiamantes:Array.from({length:5},(_,i)=>custoReforcoDiamantesWilddraw(f,i)),encantoMoedas:custoEncantoWilddraw(f),encantoDiamantes:CUSTO_ENCANTO_CRISTALINO_WILDDRAW,encantos:ENCANTOS_WILDDRAW.filter(e=>e.tipos.includes(f.tipo)).map(e=>e.id),encaixes:Array.from({length:6},(_,i)=>encaixesLiberadosWilddraw(f,i))};
});
const receitas=RECEITAS_FORJA_REGIONAIS_WILDDRAW.map(r=>({id:r.id,bioma:r.bioma,ficha:r.produto.id,materiais:r.materiais}));
const out=process.argv[2];if(!out)throw Error("Saida obrigatoria");
writeFileSync(out,JSON.stringify({versao:"campanha-aprimorada-v3",itens,gemas:GEMAS_WILDDRAW.map(g=>g.id),receitas},null,2)+"\n");
console.log(itens.length+" fichas, "+receitas.length+" receitas");

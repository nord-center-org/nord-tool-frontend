import {readFileSync} from "node:fs";
import {CONTRATO_COMPETICAO_WILDDRAW,particaoRankingWilddraw} from "../src/react-app/components/games/jogos/limiar/competicaoWilddraw.ts";
import {regraCompeticaoV22Suportada,verificarReplayCompeticaoV22Wilddraw} from "../src/react-app/components/games/jogos/limiar/replayCompeticaoV22Wilddraw.ts";
try{
 const b=readFileSync(0);if(b.length<1||b.length>2_000_000)throw Error("tamanho");
 const r=JSON.parse(b.toString("utf8"));if(!r||typeof r!=="object"||Array.isArray(r)||Object.keys(r).length!==4||r.contrato!==CONTRATO_COMPETICAO_WILDDRAW)throw Error("contrato");
 const regra=regraCompeticaoV22Suportada(r.regra);
 if(!regra||r.particao!==particaoRankingWilddraw(regra))throw Error("particao");
 const v=verificarReplayCompeticaoV22Wilddraw(regra,r.quadros);if(!v.concluido)throw Error("incompleto");process.stdout.write(JSON.stringify(v));
}catch{process.exitCode=2;}

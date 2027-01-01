import type { EstadoNaval } from "./naval.ts";

/** Projeção de jogo de tabuleiro, não autoridade de servidor. Campos explícitos
 * impedem que dados futuros do host, semente ou plano de bot vazem no espelho. */
export function quadroNavalPrivado(e: EstadoNaval, para: number) {
  const vaga = Number.isInteger(para) && para >= 0 && para < e.jogadores.length ? para : -1;
  return {
    modo:e.modo, passo:e.passo, vez:e.vez, tirosNaVez:e.tirosNaVez, inicioVez:e.inicioVez, esperaAte:e.esperaAte,
    cursor:{frota:e.cursor.frota,x:e.cursor.x,y:e.cursor.y}, arma:e.arma,
    dirAnterior:null, dirDesde:0, aAnterior:false,bAnterior:false,planoBot:null,eventos:[],
    terminado:e.terminado,vencedor:e.vencedor,
    jogadores:e.jogadores.map(j=>({id:j.id,bot:j.bot,frota:j.frota,especiais:{sonar:j.especiais.sonar,cruz:j.especiais.cruz},acertos:j.acertos,afundou:j.afundou,tiros:j.tiros})),
    frotas:e.frotas.map(f=>({dono:f.dono,viva:f.viva,tiros:[...f.tiros],sonar:f.sonar.map(s=>({c:s.c,n:s.n})),
      navios:f.navios.map(n=>({nome:n.nome,tam:n.tam,acertos:n.acertos,afundado:n.afundado,casas:n.afundado||(vaga>=0&&f.dono===vaga)?[...n.casas]:[]}))
    })),
  };
}

/** A distribuição a vagas remotas usa entropia do navegador, não relógio. */
export function sorteioNavalSeguro(): () => number {
  const a = new Uint32Array(1);
  return () => { globalThis.crypto.getRandomValues(a); return a[0] / 0x1_0000_0000; };
}

import {aplicarVolumesDaConta} from "../audio/volumesConta";
import {BARRAMENTOS} from "../audio/mixagem";
import {elencoEstendidoWilddraw} from "@/react-app/utils/games/elencoEspelhoWilddraw";
import type {ResumoPausaWilddraw} from "../jogos/limiar/pausaWilddraw";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import {avatarComEquipamentosWilddraw,equipamentosDeAvatarSerializadoWilddraw} from "../jogos/limiar/equipamentoVisualAvatarWilddraw";
import {som} from "../audio/sintetizador";
import {lerPreferenciasSomWilddraw,observarPreferenciasSomWilddraw,escalarVibracaoWilddraw,criarLimitadorSomWilddraw} from "../jogos/limiar/preferenciasSomWilddraw";
import {lerMudoArena} from "../audio/preferenciaAudioArena";
import {avatarComBiotipoWilddraw,biotipoDeAvatarSerializadoWilddraw} from "../jogos/limiar/perfilAvatarWilddraw";
import { useEffect, useRef, useState } from "react";
import type { Dificuldade, Direcao } from "@/react-app/utils/games/bombas";
import type { MetaEspelho, PartidaEspelho, QuadroEspelho } from "@/react-app/utils/games/espelho";
import { lerAvatar } from "@/react-app/utils/avatar";
import type { MotorJogo, VagaJogo } from "../comum/MolduraPartida";
import { fabricaDoMotor } from "../jogos/fabricas";
import { vibrar } from "../entrada/entrada";
import {reduzirEfeitos,PADRAO_PERFIL,type PerfilArena} from "../entrada/perfilArena";
import { CORES_JOGADORES } from "../central/sprites";
import HudVagasNord from "../comum/HudVagasNord";

/**
 * O jogo inteiro no celular: monta o mesmo motor da tela e desenha cada quadro que chega (com os sons e efeitos dos
 * eventos). Entre dois quadros, o motor interpola o movimento. Mostra o placar, a contagem e as telas de fim.
 */
export default function TelaEspelho({ partida, assinar, jogarDomino, telaCheia = false, direcaoLocal, perfil, idUsuarioDescobertas, onResumoWilddraw,entradaVisualWilddraw }: { onResumoWilddraw?:(r:ResumoPausaWilddraw|undefined)=>void; entradaVisualWilddraw?:()=>import("@/react-app/utils/games/previsaoRedeWilddraw").EntradaVisualWilddraw; idUsuarioDescobertas?:number; partida: PartidaEspelho; assinar: (f: (q: QuadroEspelho) => void) => () => void; telaCheia?: boolean; direcaoLocal?:Direcao|null; perfil?:PerfilArena; jogarDomino?: (acao: import("@/react-app/utils/games/sala").ComandoDomino) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const direcaoRef=useRef(direcaoLocal);direcaoRef.current=direcaoLocal;
  const perfilRef=useRef(perfil);perfilRef.current=perfil;
  const [meta, setMeta] = useState<MetaEspelho | null>(null);
  const [falhou, setFalhou] = useState(false);
  const partidaAtual=useRef(partida);partidaAtual.current=partida;
  const chaveMotor=partida.jogo==="limiar"?JSON.stringify([partida.jogo,partida.numero,partida.eu,partida.modo,partida.cenario,partida.soControle,partida.vitoriasParaVencer]):partida;

  useEffect(() => {
    const partida=partidaAtual.current;let elencoAtual=partida;
    let vivo = true;
    let motor: MotorJogo | null = null;
    let fila: QuadroEspelho | null = null;
    let ultimo = -1;
    let chegou = performance.now();
    let intervalo = 33;
    let metaAtual: MetaEspelho | null = null;
    let ultimaMeta = 0;
    let quadro = 0;
    let antes = performance.now();
    const eu = partida.eu;
    // A vaga deste celular é "privada": pode mostrar o que é segredo dela (mão, frota). As outras pessoas aparecem
    // como celulares (controle), para o motor não achar que alguém joga no teclado daqui.
    const converterVaga=(v:PartidaEspelho["vagas"][number],i:number):VagaJogo=>({
      nome: v.nome, bot: v.bot as Dificuldade | null, avatar: partida.jogo==="limiar"?avatarComEquipamentosWilddraw(avatarComBiotipoWilddraw(lerAvatar(JSON.stringify(v.avatar ?? {}),9000+i),biotipoDeAvatarSerializadoWilddraw(v.avatar)),equipamentosDeAvatarSerializadoWilddraw(v.avatar)):lerAvatar(JSON.stringify(v.avatar ?? {}), 9000 + i),
      controle: i === eu || v.bot ? undefined : 1, privada: i === eu,
    });
    const vagas=partida.vagas.map(converterVaga);
    const ehWilddraw=partida.jogo==="limiar",limite=criarLimitadorSomWilddraw();
    if(ehWilddraw)for(const b of BARRAMENTOS)som.definirVolumeBarramento(b,1);
    const pararSom=ehWilddraw?observarPreferenciasSomWilddraw(p=>{som.definirMudo(!p.efeitosAtivos);som.definirVolume(p.volumeEfeitos/100);},idUsuarioDescobertas):()=>{};
    const vibrarPartida=(p:number|number[])=>{if(!ehWilddraw){vibrar(p,perfilRef.current?.vibracao);return;}if(!limite.permitir("vibracao"))return;const q=escalarVibracaoWilddraw(p,lerPreferenciasSomWilddraw(idUsuarioDescobertas).vibracao);if(q!==null)vibrar(q);};
    const ganchos = {
      morte: (i: number) => { if (i === eu) vibrarPartida([60, 40, 120]); },
      vibrarLocal: (i: number, p: number | number[]) => { if (i === eu) vibrarPartida(p); },
      privado: () => undefined,
      direcaoVisual:()=>eu>=0?direcaoRef.current:undefined,
      acessibilidade:()=>reduzirEfeitos(perfilRef.current??PADRAO_PERFIL,window.matchMedia("(prefers-reduced-motion: reduce)").matches),
      jogarDomino:eu>=0?jogarDomino:undefined,
      idUsuarioDescobertas,entradaVisualWilddraw,
      entradaAtiva: () => eu>=0&&metaAtual?.fase === "jogando" && !metaAtual.pausado,
    };
    const desassinar = assinar(q => {
      // Quadro velho (chegou fora de ordem) é descartado; um número bem menor indica que a tela recomeçou a contagem.
      if (q.n <= ultimo && q.n > ultimo - 200) return;
      const agora = performance.now();
      intervalo = Math.min(200, Math.max(16, agora - chegou));
      chegou = agora;
      ultimo = q.n;
      if (fila) q = { ...q, ev: [...fila.ev, ...q.ev] };
      fila = q;
    });
    const obs = new ResizeObserver(() => motor?.redimensionar());
    void fabricaDoMotor(partida.jogo).then(f => {
      if (!vivo) return;
      if (!f || !caixa.current) { setFalhou(true); return; }
      motor = f(caixa.current, vagas, partida.modo, partida.cenario, ganchos);
      motor.iniciarRodada();
      obs.observe(caixa.current);
      const laco = (agora: number) => {
        if (!vivo || !motor) return;
        const dt = Math.min(0.1, (agora - antes) / 1000);
        antes = agora;
        if(ehWilddraw&&elencoAtual!==partidaAtual.current&&elencoEstendidoWilddraw(elencoAtual,partidaAtual.current)){
          const atual=partidaAtual.current;
          const novas=atual.vagas.slice(elencoAtual.vagas.length).map((v,i)=>converterVaga(v,elencoAtual.vagas.length+i));
          if(novas.length)motor.atualizarElencoEspelhoWilddraw?.(novas);
          elencoAtual=atual;
        }
        if (fila) {
          motor.aplicar?.(fila.s, fila.ev);
          metaAtual = fila.m;
          fila = null;
          if (agora - ultimaMeta > 150 || metaAtual.fase !== "jogando") { ultimaMeta = agora; setMeta(metaAtual); if(ehWilddraw)onResumoWilddraw?.(motor.resumoPausaWilddraw?.()); }
        }
        const alfa = Math.min(1, (agora - chegou) / intervalo);
        motor.desenhar(alfa, metaAtual?.pausado ? 0 : dt, metaAtual?.fase ?? "contagem", metaAtual?.ultimo?.vencedor ?? null);
        quadro = requestAnimationFrame(laco);
      };
      quadro = requestAnimationFrame(laco);
    }).catch(() => setFalhou(true));
    return () => {
      vivo = false;
      cancelAnimationFrame(quadro);
      obs.disconnect();
      desassinar();pararSom();if(ehWilddraw){som.definirMudo(perfilRef.current?.mudo??lerMudoArena());som.definirVolume((perfilRef.current?.volume??100)/100);aplicarVolumesDaConta(idUsuarioDescobertas);}
      motor?.destruir();
    };
  }, [chaveMotor, assinar, jogarDomino,idUsuarioDescobertas,onResumoWilddraw,entradaVisualWilddraw]);

  const placar = meta?.placar;
  const vencedor = meta?.ultimo?.vencedor ?? null;
  const time = meta?.ultimo?.time ?? null;
  return (
    <div data-games-arena className="relative flex h-full w-full flex-col">
      {(!telaCheia || !["run", "domino", "cartas", "micro", "limiar"].includes(partida.jogo)) && (["caos", "espacial"].includes(partida.jogo)?<div data-games-placar className={`shrink-0 px-2 pb-1 ${telaCheia ? "pointer-events-none absolute left-0 right-16 top-3 z-10" : ""}`} aria-label="Placar">
        {placar&&<p className="rounded-lg bg-black/70 px-2 py-1 font-mono text-xs font-black tabular-nums text-white" aria-label="Tempo restante">{Math.floor(placar.tempo / 60)}:{String(placar.tempo % 60).padStart(2,"0")}</p>}
        <HudVagasNord sobreposto origensConhecidas={false} eu={partida.eu} vagas={partida.vagas.map(v=>({nome:v.nome,bot:v.bot}))} placar={placar?.jogadores} vitorias={meta?.vitorias??[]} mostrarVitorias={partida.vagas.length>1}/>
      </div>:<ul data-games-placar className={`flex shrink-0 gap-1 overflow-x-auto px-2 pb-1 ${telaCheia ? "pointer-events-none absolute left-0 right-16 top-3 z-10" : ""}`} aria-label="Placar">
        {partida.vagas.map((v, i) => {
          const j = placar?.jogadores[i];
          return (
            <li key={i} className={`flex shrink-0 flex-col rounded-lg px-1.5 py-0.5 text-[10px] leading-tight ${j && !j.vivo ? "opacity-40" : ""}`}
              style={{ boxShadow: `inset 0 0 0 2px ${CORES_JOGADORES[i]}`, background: i === partida.eu ? `${CORES_JOGADORES[i]}40` : "rgba(255,255,255,.05)" }}>
              <span className="font-black" style={{ color: CORES_JOGADORES[i] }} title={nomeDaVagaJogo(partida.vagas,i)}><span className="ng-identidade-acessivel" aria-hidden="true">{i+1} · </span>{nomeDaVagaJogo(partida.vagas,i)}{i === partida.eu ? " (você)" : v.bot ? " 🤖" : ""}</span>
              <span className="tabular-nums text-white/80">{j?.texto ?? ""}{partida.vagas.length > 1 ? ` ★${meta?.vitorias[i] ?? 0}` : ""}</span>
            </li>
          );
        })}
        {placar && <li className="ml-auto shrink-0 self-center rounded-lg bg-white/10 px-2 py-1 font-mono text-xs font-black tabular-nums">{Math.floor(placar.tempo / 60)}:{String(placar.tempo % 60).padStart(2, "0")}</li>}
      </ul>)}
      <div ref={caixa} className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden" aria-label="O jogo neste celular">
        {falhou && <p className="text-sm text-white/60">Este jogo ainda não aparece no celular: olhe a tela grande.</p>}
        {!meta && !falhou && <p className="absolute z-10 text-sm text-white/60">Conectando ao jogo…</p>}
        {meta?.fase === "contagem" && (
          <span key={meta.contagem} className="pointer-events-none absolute z-10 text-7xl font-black drop-shadow-[0_6px_0_rgba(0,0,0,.6)]">{meta.contagem > 0 ? meta.contagem : "JÁ!"}</span>
        )}
        {meta?.pausado && <p className="absolute z-10 rounded-xl bg-black/70 px-4 py-2 text-xl font-black">Pausado</p>}
        {(meta?.fase === "fimRodada" || meta?.fase === "fimPartida") && (
          <div className="absolute inset-x-4 z-10 rounded-2xl bg-black/75 p-4 text-center">
            <p className="text-xs font-black uppercase tracking-widest text-white/60">{meta.fase === "fimPartida" ? "Fim da partida" : `Fim da rodada ${meta.rodada}`}</p>
            <p className="mt-1 text-xl font-black">
              {time !== null ? `Time ${time === 0 ? "Ímpar" : "Par"} venceu` : vencedor === null ? "Empate!" : vencedor === partida.eu ? "🏆 Você venceu!" : `${nomeDaVagaJogo(partida.vagas,vencedor)} venceu`}
            </p>
            {meta.fase === "fimRodada" && <p className="mt-1 text-xs text-white/60">A próxima rodada começa pela tela de quem hospeda.</p>}
          </div>
        )}
      </div>
    </div>
  );
}

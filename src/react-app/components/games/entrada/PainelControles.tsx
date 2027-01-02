import { useEffect, useRef, useState, type ReactNode } from "react";
import { Gamepad2, Hand, Keyboard, RotateCcw, Smartphone, X } from "lucide-react";
import {
  ACOES, CONFIG_PADRAO, NOME_ACAO, nomeDaTecla, salvarConfig, trocarTecla, type AcaoControle, type ConfigControles, type ModoControle,
} from "@/react-app/utils/games/configControles";

const MODOS: { v: ModoControle; r: string; ajuda: string }[] = [
  { v: "auto", r: "Automático", ajuda: "O 1º gamepad conectado é o P1 e os celulares entram depois dele. Sem gamepad, segue o que você usou por último: teclado ou toque." },
  { v: "teclado", r: "Teclado", ajuda: "O P1 joga no teclado e mouse; os gamepads entram como outros jogadores. Troque as teclas logo abaixo." },
  { v: "gamepad", r: "Gamepad", ajuda: "Controle Bluetooth ou USB. Ajuste a zona morta do analógico e a vibração logo abaixo." },
  { v: "toque", r: "Toque", ajuda: "Jogue direto na tela: arraste de um lado para andar; do outro, A fica embaixo e B em cima. Sensibilidade, tamanho e lado na aba Toque." },
  { v: "virtual", r: "Gamepad virtual", ajuda: "O controle desenhado na tela, com analógico ou setas. Posição, tamanho e opacidade na aba Toque." },
];
import { carregarAdaptadorGamepad, CHAVE_GAMEPAD_NORD } from "./clienteGamepad";
import { AbasEmulador, type AbaEmulador } from "./AbasEmulador";
import { som } from "../audio/sintetizador";
import { useConfigControles } from "./useConfigControles";
import EditorLayoutToque from "./EditorLayoutToque";

function Opcoes<T extends string>({ rotulo, valor, opcoes, aoMudar }: { rotulo: string; valor: T; opcoes: { v: T; r: string }[]; aoMudar: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={rotulo} className="flex flex-wrap items-center gap-1.5">
      <span className="w-28 text-xs font-bold text-white/60">{rotulo}</span>
      {opcoes.map(o => (
        <button key={o.v} type="button" role="radio" aria-checked={valor === o.v} onClick={() => aoMudar(o.v)}
          className={`rounded-lg px-2.5 py-1 text-xs font-black ${valor === o.v ? "bg-cyan-400 text-slate-950" : "bg-white/10 text-white/80 hover:bg-white/20"}`}>{o.r}</button>
      ))}
    </div>
  );
}

function Chave({ rotulo, valor, aoMudar }: { rotulo: string; valor: boolean; aoMudar: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-xs font-bold text-white/80">
      <input type="checkbox" checked={valor} onChange={e => aoMudar(e.target.checked)} className="h-4 w-4 accent-cyan-400" />{rotulo}
    </label>
  );
}

function Secao({ icone, titulo, children }: { icone: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-2 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
      <h3 className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-fuchsia-300">{icone}{titulo}</h3>
      {children}
    </section>
  );
}

/** Mesmo painel/calibração dos emuladores, sem enviar comandos ao jogo durante o teste. */
function TesteGamepad() {
  const campo = useRef<HTMLFieldSetElement>(null);
  const [falha, setFalha] = useState(false);
  useEffect(() => {
    let cancelado = false;
    let destruir: (() => void) | undefined;
    void carregarAdaptadorGamepad().then(adaptador => {
      if (cancelado || !campo.current) return;
      const controle = adaptador.instalarGamepads({
        painel: campo.current, mapa: {}, emitir: () => {}, ativo: () => false, chave: CHAVE_GAMEPAD_NORD,
      });
      destruir = controle.destruir;
    }).catch(() => { if (!cancelado) setFalha(true); });
    return () => { cancelado = true; destruir?.(); };
  }, []);
  return <>
    <link rel="stylesheet" href="/games-player/gamepad.css" />
    {falha && <p role="status" className="text-xs text-amber-200">Não foi possível abrir o teste de controle. Feche e abra as configurações novamente.</p>}
    <fieldset ref={campo} className="gp-field rounded-xl border border-white/15 p-2 text-xs text-white/80" />
  </>;
}

/**
 * Preferências de controle deste aparelho: controle na tela, teclas do teclado e o controle de videogame.
 * {@code soToque} esconde a parte do teclado (no celular que é controle).
 */
export default function PainelControles({ onFechar, soToque = false, acoesGerais, embutido = false, abaEmbutida }: {
  onFechar: () => void; soToque?: boolean; acoesGerais?: ReactNode; embutido?: boolean; abaEmbutida?: "toque"|"controles"
}) {
  const [aba,setAba]=useState<AbaEmulador>(acoesGerais?"sistema":soToque?"toque":"controles");
  const selecionada=abaEmbutida??aba;
  const ler=(chave:string)=>{try{return localStorage.getItem("@NordGames:arena:"+chave);}catch{return null;}};
  const salvar=(chave:string,valor:number|boolean)=>{try{localStorage.setItem("@NordGames:arena:"+chave,String(valor));}catch{/* preferências só nesta sessão */}};
  const [volume,setVolume]=useState(()=>Math.max(0,Math.min(100,Number(ler("volume")??100)||0)));
  const [mudo,setMudo]=useState(()=>ler("mudo")==="true");
  const [tamanho,setTamanho]=useState(()=>Number(ler("tamanho")??100));
  const cfg = useConfigControles();
  const [ouvindo, setOuvindo] = useState<AcaoControle | null>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const mudar = (p: Partial<ConfigControles>) => salvarConfig({ ...cfg, ...p });

  // Esperando a nova tecla: a próxima tecla apertada vira a tecla da ação (Esc cancela).
  useEffect(() => {
    if (!ouvindo) return;
    const tecla = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code !== "Escape" || ouvindo === "pausa") salvarConfig(trocarTecla(cfg, ouvindo, e.code));
      setOuvindo(null);
    };
    window.addEventListener("keydown", tecla, true);
    return () => window.removeEventListener("keydown", tecla, true);
  }, [ouvindo, cfg]);

  useEffect(() => { if(!embutido)caixa.current?.focus(); }, [embutido]);

  const conteudo=<>
    {selecionada==="sistema" && <section className="space-y-3"><p className="text-sm text-slate-400">Preferências gerais do Nord Games neste aparelho.</p>{acoesGerais}</section>}
    {selecionada==="video" && <label className="grid gap-2 text-sm">Escala dos jogos Nord Games
      <select className="rounded-xl border border-white/10 bg-slate-900 p-3" value={tamanho} onChange={e=>{const v=Number(e.target.value);setTamanho(v);salvar("tamanho",v);}}>
        <option value={100}>Preencher tela</option><option value={85}>85%</option><option value={65}>65%</option>
      </select>
    </label>}
    {selecionada==="audio" && <section className="space-y-3">
      <label className="block text-sm">Volume · {volume}%<input type="range" className="block w-full accent-cyan-300" min="0" max="100" value={volume} onChange={e=>{const v=Number(e.target.value);setVolume(v);salvar("volume",v);som.definirVolume(v/100);}} /></label>
      <Chave rotulo="Silenciar" valor={mudo} aoMudar={v=>{setMudo(v);salvar("mudo",v);som.definirMudo(v);}} />
    </section>}
    {selecionada==="slots" && <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">Abra um jogo e escolha <strong>Saves</strong> na engrenagem para ver os slots disponíveis.</p>}
    {selecionada==="toque" &&
        <Secao icone={<Smartphone className="h-4 w-4" />} titulo="Controle na tela (toque)">
          {!soToque && <Opcoes rotulo="Mostrar" valor={cfg.naTela} aoMudar={v => mudar({ naTela: v })}
            opcoes={[{ v: "auto", r: "Automático" }, { v: "sempre", r: "Sempre" }, { v: "nunca", r: "Nunca" }]} />}
          <Opcoes rotulo="Direcional" valor={cfg.estilo} aoMudar={v => mudar({ estilo: v })}
            opcoes={[{ v: "analogico", r: "Analógico (arrastar)" }, { v: "setas", r: "Setas (tocar)" }]} />
          {cfg.estilo === "analogico" && <>
            <Opcoes rotulo="Posição do analógico" valor={cfg.baseAnalogico} aoMudar={v => mudar({ baseAnalogico: v })}
              opcoes={[{ v: "fixa", r: "Fixo" }, { v: "dinamica", r: "Dinâmico" }, { v: "infinita", r: "Infinito" }]} />
            <p className="text-xs text-slate-300">{cfg.baseAnalogico==="fixa"?"O centro fica na posição escolhida.":cfg.baseAnalogico==="dinamica"?"A base nasce onde você toca na área de movimento e permanece ali até soltar.":"A base nasce onde você toca e acompanha arrastos longos, sem perder o movimento."}</p>
            <label className="grid gap-1 text-xs font-bold text-white/80">Sensibilidade do toque · {Math.round(cfg.sensibilidadeToque*100)}%
              <input type="range" min={.5} max={2} step={.05} value={cfg.sensibilidadeToque} onChange={e=>mudar({sensibilidadeToque:Number(e.target.value)})} className="w-full accent-cyan-300"/>
            </label>
            <label className="grid gap-1 text-xs font-bold text-white/80">Zona morta do toque · {Math.round(cfg.zonaMortaToque*100)}%
              <input type="range" min={.02} max={.45} step={.01} value={cfg.zonaMortaToque} onChange={e=>mudar({zonaMortaToque:Number(e.target.value)})} className="w-full accent-cyan-300"/>
            </label>
          </>}
          <Opcoes rotulo="Tamanho" valor={cfg.tamanho} aoMudar={v => mudar({ tamanho: v })}
            opcoes={[{ v: "p", r: "Pequeno" }, { v: "m", r: "Médio" }, { v: "g", r: "Grande" }]} />
          <label className="grid gap-1 text-xs font-bold text-white/80">Opacidade do controle sobreposto · {cfg.opacidade}%
            <input type="range" min={20} max={100} step={5} value={cfg.opacidade} onChange={e => mudar({ opacidade: Number(e.target.value) })} className="w-full accent-cyan-300" />
          </label>
          <div className="flex flex-wrap gap-4 pt-1">
            <Chave rotulo="Canhoto (direcional à direita)" valor={cfg.canhoto} aoMudar={v => mudar({ canhoto: v })} />
            <Chave rotulo="Vibrar" valor={cfg.vibrar} aoMudar={v => mudar({ vibrar: v })} />
          </div>
          <EditorLayoutToque cfg={cfg} mudar={mudar}/>
        </Secao>}

        {selecionada==="controles" && !soToque && (
          <Secao icone={<Hand className="h-4 w-4" />} titulo="Modo de controle">
            <Opcoes rotulo="Jogar com" valor={cfg.modo} aoMudar={v => mudar({ modo: v })} opcoes={MODOS.map(({ v, r }) => ({ v, r }))} />
            <p className="text-xs text-slate-300">{MODOS.find(m => m.v === cfg.modo)?.ajuda}</p>
          </Secao>
        )}

        {selecionada==="controles" && !soToque && (
          <Secao icone={<Keyboard className="h-4 w-4" />} titulo="Teclado">
            <ul className="space-y-1">
              {ACOES.map(a => (
                <li key={a} className="flex items-center gap-2 text-xs">
                  <span className="w-20 font-bold text-white/70">{NOME_ACAO[a]}</span>
                  <span className="flex flex-1 flex-wrap gap-1">
                    {cfg.teclas[a].map(t => <kbd key={t} className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">{nomeDaTecla(t)}</kbd>)}
                  </span>
                  <button type="button" onClick={() => setOuvindo(a)} aria-label={`Trocar a tecla de ${NOME_ACAO[a]}`}
                    className={`rounded-lg px-2 py-1 text-[11px] font-black ${ouvindo === a ? "animate-pulse bg-amber-400 text-slate-950" : "bg-white/10 hover:bg-white/20"}`}>
                    {ouvindo === a ? "Aperte a tecla…" : "Trocar"}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => mudar({ teclas: CONFIG_PADRAO.teclas })} className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11px] font-bold hover:bg-white/20">
              <RotateCcw className="h-3.5 w-3.5" />Teclas padrão
            </button>
          </Secao>
        )}

        {selecionada==="controles" &&
        <Secao icone={<Gamepad2 className="h-4 w-4" />} titulo="Controle de videogame">
          <p className="text-xs text-white/60">Conecte por Bluetooth ou USB e aperte qualquer botão para ele aparecer. Cruz ou analógico andam, A/X é o botão A, B/Y é o B e Start pausa.{soToque ? "" : " O 1º controle joga junto com o teclado; os outros podem entrar como novos jogadores na preparação da partida."}</p>
          <TesteGamepad />
          <label className="grid gap-1 text-xs font-bold text-white/80">Zona morta do analógico · {Math.round(cfg.zonaMorta*100)}%
            <input type="range" min={.2} max={.8} step={.01} value={cfg.zonaMorta} onChange={e=>mudar({zonaMorta:Number(e.target.value)})} className="w-full accent-cyan-300"/>
            <span className="font-normal text-white/50">Menor responde ao menor toque no analógico; maior evita o personagem andar sozinho com controle gasto.</span>
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <Chave rotulo="Trocar A e B" valor={cfg.gamepadTrocarAB} aoMudar={v => mudar({ gamepadTrocarAB: v })} />
            <Chave rotulo="Vibrar o controle" valor={cfg.vibrarGamepad} aoMudar={v => mudar({ vibrarGamepad: v })} />
          </div>
        </Secao>}
  </>;
  if(embutido)return conteudo;
  const abas: readonly AbaEmulador[]=acoesGerais?["sistema","video","audio","controles","toque","slots"]:["controles","toque"];
  return <div className="fixed inset-0 z-[95] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={e=>{if(e.target===e.currentTarget)onFechar();}}>
    <div ref={caixa} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Configurações do emulador" data-sem-atalho
      onKeyDown={e=>{if(e.key==="Escape"&&!ouvindo)onFechar();}}
      className="flex max-h-[92dvh] w-full max-w-2xl flex-col gap-3 overflow-y-auto rounded-t-3xl bg-slate-950 p-4 text-white shadow-xl ring-1 ring-cyan-400/30 outline-none sm:rounded-2xl">
      <div className="flex items-center justify-between gap-2">
        <div><p className="text-[10px] font-black uppercase tracking-[.25em] text-cyan-300">Nord Games</p><h2 className="text-xl font-black">Configurações do emulador</h2></div>
        <button type="button" data-voltar-fechar onClick={onFechar} aria-label="Fechar controles" className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-white hover:bg-white/20"><X size={19} aria-hidden /></button>
      </div>
      <AbasEmulador abas={abas} ativa={aba} mudar={setAba}>{conteudo}</AbasEmulador>
      <p className="text-xs text-slate-400">As preferências são salvas nesta conta e aparelho; visitantes usam as preferências do dispositivo.</p>
    </div>
  </div>;
}

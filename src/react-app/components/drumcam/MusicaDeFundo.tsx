import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Loader2, Music, Pause, Play, RotateCcw, Speaker, Upload } from "lucide-react";

import type { Compositor } from "./compositor";
import { Deslizador, Painel } from "./ui";
import { abrirMusica, adicionarMusica, erroDoArquivoDeMusica, sincronizarMusicas } from "@/react-app/components/repertorio/sincronizacao";
import { useNotacao } from "@/react-app/components/repertorio/useNotacao";
import { acordeAgora, acordesDaMusica, deslocamentoDaMusica, relogioMusica } from "@/react-app/utils/musica/musicaDeFundo";
import { acordeExibido } from "@/react-app/utils/musica/notacao";
import type { Musica } from "@/react-app/utils/musica/repertorioDb";
import type { SegmentoAcorde } from "@/react-app/utils/musica/analise";
import { detectarBpmDaFaixa } from "@/react-app/utils/musica/detectarBpm";

/** O que a gravação leva da música: o arquivo, o nome, onde ela estava no 0 da gravação e o volume. */
export interface MusicaDaGravacao { blob: Blob; nome: string; deslocamento: number; volume: number }

interface Aberta { musica: Musica; arquivo: Blob; segmentos: SegmentoAcorde[] }
/** Acompanha a música durante uma gravação: só vale se tocou direto (sem pausa nem salto depois de começar). */
interface Sessao { inicio: number; deslocamento: number | null; valida: boolean }

const PREF = "nordtool.drumcam.musicaDeFundo";
function lerPref(): { id?: string; tocarAoGravar?: boolean } {
  try { return JSON.parse(window.localStorage.getItem(PREF) ?? "{}") as { id?: string; tocarAoGravar?: boolean }; } catch { return {}; }
}
function gravarPref(p: { id?: string; tocarAoGravar?: boolean }) {
  try { window.localStorage.setItem(PREF, JSON.stringify({ ...lerPref(), ...p })); } catch { /* sem armazenamento: tudo bem */ }
}

/**
 * Drumcam v6 — música de fundo na Mesa do Estúdio. As músicas são as do Repertório (aparelho + conta): o que se sobe
 * aqui aparece lá, e vice-versa. A música entra no mestre (vai para a gravação) e pode tocar no alto-falante; os
 * acordes da cifra sincronizada acompanham na tela. Ao parar, o Estúdio pega a música com `pegar` para o editor.
 */
export default function MusicaDeFundo({ comp, gravando, pegar, aoDetectarBpm }: {
  comp: Compositor; gravando: number | null; pegar: MutableRefObject<(() => MusicaDaGravacao | null) | null>; aoDetectarBpm?: (bpm: number) => void;
}) {
  const notacao = useNotacao();
  const [lista, setLista] = useState<Musica[] | null>(null);
  const [semConta, setSemConta] = useState(true);
  const [aberta, setAberta] = useState<Aberta | null>(null);
  const [carregando, setCarregando] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [tocando, setTocando] = useState(false);
  const [t, setT] = useState(0);
  const [duracao, setDuracao] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [naGravacao, setNaGravacao] = useState(true);
  const [noAlto, setNoAlto] = useState(false);
  const [tocarAoGravar, setTocarAoGravar] = useState(() => lerPref().tocarAoGravar ?? true);
  const arquivoRef = useRef<HTMLInputElement>(null);

  // Um elemento de áudio só (o Web Audio só aceita ligar cada elemento uma vez).
  const som = useMemo(() => {
    const el = new Audio();
    el.preload = "auto";
    return { el, ...comp.musica(el) };
  }, [comp]);
  const url = useRef<string | null>(null);
  const sessao = useRef<Sessao | null>(null);

  useEffect(() => {
    const { el } = som;
    const tempo = () => setT(el.currentTime);
    const toca = () => {
      setTocando(true);
      const s = sessao.current;
      if (s && s.deslocamento === null) s.deslocamento = deslocamentoDaMusica(el.currentTime, Date.now() - s.inicio);
    };
    const pausa = () => { setTocando(false); if (sessao.current?.deslocamento != null && !el.ended) sessao.current.valida = false; };
    const salto = () => { setT(el.currentTime); if (sessao.current?.deslocamento != null) sessao.current.valida = false; };
    const meta = () => setDuracao(Number.isFinite(el.duration) ? el.duration : 0);
    el.addEventListener("timeupdate", tempo);
    el.addEventListener("playing", toca);
    el.addEventListener("pause", pausa);
    el.addEventListener("seeking", salto);
    el.addEventListener("loadedmetadata", meta);
    return () => {
      el.pause();
      el.removeEventListener("timeupdate", tempo);
      el.removeEventListener("playing", toca);
      el.removeEventListener("pause", pausa);
      el.removeEventListener("seeking", salto);
      el.removeEventListener("loadedmetadata", meta);
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, [som]);

  // Acordes mais fluidos que o "timeupdate" (que vem ~4 vezes por segundo).
  useEffect(() => {
    if (!tocando) return;
    let q = 0;
    const passo = () => { setT(som.el.currentTime); q = requestAnimationFrame(passo); };
    q = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(q);
  }, [tocando, som]);

  useEffect(() => {
    if (!aberta) return;
    let atual = true;
    const bpm = aberta.musica.analise?.bpm;
    if (typeof bpm === "number" && Number.isFinite(bpm) && bpm > 0) aoDetectarBpm?.(bpm);
    else void detectarBpmDaFaixa(aberta.arquivo).then(valor => {
      if (atual && valor) aoDetectarBpm?.(valor);
    }).catch(() => undefined);
    return () => { atual = false; };
  }, [aberta, aoDetectarBpm]);

  useEffect(() => { som.gravacao.gain.setTargetAtTime(naGravacao ? volume : 0, comp.audio.currentTime, 0.03); }, [som, volume, naGravacao, comp]);
  useEffect(() => { som.alto.gain.setTargetAtTime(noAlto ? volume : 0, comp.audio.currentTime, 0.03); }, [som, volume, noAlto, comp]);

  // Lista do Repertório (aparelho + conta); reabre a última música usada.
  useEffect(() => {
    let vivo = true;
    void sincronizarMusicas().then(r => {
      if (!vivo) return;
      setLista(r.musicas);
      setSemConta(r.semConta);
      const ultima = r.musicas.find(m => m.id === lerPref().id);
      if (ultima) void abrir(ultima, r.semConta);
    }).catch(() => { if (vivo) setLista([]); });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const carregar = (musica: Musica, arquivo: Blob) => {
    const { el } = som;
    el.pause();
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(arquivo);
    el.src = url.current;
    setT(0);
    setDuracao(musica.duracao || 0);
    if (sessao.current) sessao.current.valida = false;
    setAberta({ musica, arquivo, segmentos: acordesDaMusica(musica) });
    gravarPref({ id: musica.id });
  };

  const abrir = async (m: Musica, sc = semConta) => {
    setErro(null);
    setCarregando("Abrindo a música…");
    try {
      const { musica, arquivo } = await abrirMusica(m, sc);
      carregar(musica, arquivo);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para abrir a música.");
    } finally {
      setCarregando(null);
    }
  };

  const enviar = async (f: File) => {
    setErro(null);
    const invalido = erroDoArquivoDeMusica(f);
    if (invalido) { setErro(invalido); return; }
    setCarregando("Guardando a música…");
    try {
      const { musica } = await adicionarMusica(f, semConta);
      setLista(l => [musica, ...(l ?? []).filter(x => x.id !== musica.id)]);
      carregar(musica, f);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu para guardar a música.");
    } finally {
      setCarregando(null);
    }
  };

  const tocar = () => { void comp.audio.resume(); void som.el.play().catch(() => setErro("O navegador não deixou tocar. Toque em ▶ de novo.")); };
  const confirmarMudanca = () => !(gravando !== null && naGravacao && sessao.current?.valida) ||
    window.confirm("Durante a gravação, essa mudança tira a música da faixa separada no editor. O som já gravado na mixagem é mantido. Continuar?");
  const pausar = () => { if (confirmarMudanca()) som.el.pause(); };
  const doComeco = () => { if (!confirmarMudanca()) return; som.el.currentTime = 0; setT(0); };

  // Gravação: começa a acompanhar (e toca, se pedido); ao parar, o Estúdio pega a música.
  useEffect(() => {
    if (gravando === null) return;
    sessao.current = { inicio: gravando, deslocamento: null, valida: true };
    if (!som.el.paused) sessao.current.deslocamento = deslocamentoDaMusica(som.el.currentTime, Date.now() - gravando);
    else if (tocarAoGravar && aberta) tocar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gravando]);

  pegar.current = () => {
    const s = sessao.current;
    sessao.current = null;
    if (!s || !aberta || !naGravacao || !s.valida || s.deslocamento === null) return null;
    return { blob: aberta.arquivo, nome: aberta.musica.nomeArquivo || aberta.musica.titulo, deslocamento: s.deslocamento, volume };
  };

  const { agora, depois } = useMemo(() => acordeAgora(aberta?.segmentos ?? [], t), [aberta, t]);
  const nomeAcorde = (a: string) => acordeExibido(a, notacao);

  return (
    <Painel titulo="Música de fundo" acoes={carregando ? <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" aria-label={carregando} /> : undefined}>
      <div className="space-y-2">
        <div className="flex gap-1.5">
          <select aria-label="Música de fundo" value={aberta?.musica.id ?? ""} disabled={!!carregando || !lista || gravando !== null}
            onChange={e => { const m = lista?.find(x => x.id === e.target.value); if (m) void abrir(m); }}
            className="min-w-0 flex-1 rounded-md border border-white/10 bg-[#0f1117] px-2 py-1.5 text-xs text-slate-200">
            <option value="" disabled>{lista ? (lista.length ? "Escolha uma música do Repertório" : "Nenhuma música ainda") : "Carregando músicas…"}</option>
            {lista?.map(m => <option key={m.id} value={m.id}>{m.artista ? `${m.titulo} — ${m.artista}` : m.titulo}</option>)}
          </select>
          <button type="button" onClick={() => arquivoRef.current?.click()} disabled={!!carregando || gravando !== null} title="Enviar uma música (também aparece no Repertório)"
            className="flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 text-xs font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-50">
            <Upload className="h-3.5 w-3.5" />Enviar
          </button>
          <input ref={arquivoRef} type="file" accept="audio/*" className="hidden" aria-label="Enviar música"
            onChange={e => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void enviar(f); }} />
        </div>
        {erro && <p role="alert" className="text-[11px] text-amber-300">{erro}</p>}

        {aberta ? (
          <>
            {/* Acordes acompanhando a música */}
            <div className="flex items-stretch gap-2 rounded-md bg-[#0f1117] p-2" aria-live="polite">
              <div className="flex-1 text-center">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Agora</p>
                <p className="text-3xl font-black leading-tight text-amber-300" data-testid="acorde-agora">{agora ? nomeAcorde(agora.acorde) : "–"}</p>
              </div>
              <div className="flex-1 border-l border-white/10 text-center">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Depois</p>
                <p className="text-xl font-bold leading-tight text-slate-300">{depois ? nomeAcorde(depois.acorde) : "–"}</p>
                {depois && tocando && <p className="text-[10px] tabular-nums text-slate-500">em {Math.max(0, depois.inicio - t).toFixed(1).replace(".", ",")} s</p>}
              </div>
            </div>
            {!aberta.segmentos.length && <p className="text-[11px] text-slate-500">Esta música ainda não tem cifra nem análise. Abra no Repertório para analisar ou escrever a cifra; os acordes aparecem aqui.</p>}

            <div className="flex items-center gap-1.5">
              {tocando
                ? <button type="button" onClick={pausar} aria-label="Pausar música" className="rounded-md bg-white/10 p-2 text-slate-100 hover:bg-white/20"><Pause className="h-4 w-4" /></button>
                : <button type="button" onClick={tocar} aria-label="Tocar música" className="rounded-md bg-emerald-600 p-2 text-white hover:bg-emerald-500"><Play className="h-4 w-4" /></button>}
              <button type="button" onClick={doComeco} aria-label="Voltar ao começo" className="rounded-md bg-white/5 p-2 text-slate-300 hover:bg-white/10"><RotateCcw className="h-4 w-4" /></button>
              <span className="w-9 text-right text-[11px] tabular-nums text-slate-400">{relogioMusica(t)}</span>
              <input type="range" min={0} max={duracao || 1} step={0.1} value={Math.min(t, duracao || 1)} aria-label="Posição da música"
                disabled={gravando !== null && naGravacao && sessao.current?.valida === true}
                title={gravando !== null ? "Para manter a faixa editável, volte ao começo pelo botão ao lado ou ajuste a posição após gravar." : undefined}
                onChange={e => { som.el.currentTime = Number(e.target.value); setT(som.el.currentTime); }} className="min-w-0 flex-1 accent-amber-400" />
              <span className="w-9 text-[11px] tabular-nums text-slate-500">{relogioMusica(duracao)}</span>
            </div>

            <Deslizador rotulo="Volume da música" valor={Math.round(volume * 100)} min={0} max={150} padrao={80} sufixo="%" onChange={v => setVolume(v / 100)} />
            <div className="grid gap-1 text-[11px] text-slate-300">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={naGravacao} onChange={e => setNaGravacao(e.target.checked)} className="accent-sky-500" />Entra na gravação (mixer)</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={noAlto} onChange={e => setNoAlto(e.target.checked)} className="accent-sky-500" /><Speaker className="h-3 w-3" />Tocar no alto-falante deste aparelho</label>
              {noAlto && <p className="pl-5 text-[10px] text-slate-500">Se as câmeras estiverem perto da caixa, o som volta pelo microfone delas (eco). Para ouvir sem isso, use fone.</p>}
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={tocarAoGravar} onChange={e => { setTocarAoGravar(e.target.checked); gravarPref({ tocarAoGravar: e.target.checked }); }} className="accent-sky-500" />Tocar ao iniciar a gravação</label>
            </div>
          </>
        ) : (
          !carregando && <p className="flex items-center gap-1.5 text-[11px] text-slate-500"><Music className="h-3.5 w-3.5" />Escolha uma música do Repertório ou envie uma. Os acordes da cifra aparecem aqui enquanto ela toca.</p>
        )}
      </div>
    </Painel>
  );
}

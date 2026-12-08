import { useArquivoSoltoNoEditor } from "@/react-app/hooks/useArquivoSoltoNoEditor";
import { ROTAS_EDICAO } from "@/react-app/utils/soltarNoEditor";
import { useEffect, useRef, useState } from "react";
import { AudioLines, Download, Play } from "lucide-react";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { editarWav, DURACAO_MAX_AUDIO, type CorteAudio } from "@/react-app/utils/corteAudio";

const MAX_ENTRADA = 48 * 1024 * 1024;
const PADRAO: CorteAudio = { inicio: 0, fim: 0, ganhoDb: 0, fadeEntrada: 0, fadeSaida: 0 };
const campos: { chave: keyof CorteAudio; rotulo: string; min: number; max?: number; passo: number }[] = [
  { chave: "inicio", rotulo: "Início (s)", min: 0, passo: 0.01 },
  { chave: "fim", rotulo: "Fim (s)", min: 0, passo: 0.01 },
  { chave: "ganhoDb", rotulo: "Volume (dB)", min: -24, max: 12, passo: 1 },
  { chave: "fadeEntrada", rotulo: "Fade de entrada (s)", min: 0, passo: 0.01 },
  { chave: "fadeSaida", rotulo: "Fade de saída (s)", min: 0, passo: 0.01 },
];

/** Verifica duração sem decodificar o áudio inteiro antes de aplicar os limites de memória. */
function duracaoArquivo(arquivo: File): Promise<number> {
  return new Promise((resolver, falhar) => {
    const audio = document.createElement("audio");
    const url = URL.createObjectURL(arquivo);
    const limpar = () => {
      window.clearTimeout(limite);
      audio.onloadedmetadata = null;
      audio.onerror = null;
      audio.removeAttribute("src");
      audio.load();
      URL.revokeObjectURL(url);
    };
    const erro = () => {
      limpar();
      falhar(new Error("Não foi possível ler a duração. Tente um áudio em WAV, MP3 ou M4A que este aparelho abra."));
    };
    const limite = window.setTimeout(erro, 10_000);
    audio.preload = "metadata";
    audio.onloadedmetadata = () => {
      const duracao = audio.duration;
      if (!Number.isFinite(duracao) || duracao <= 0) { erro(); return; }
      limpar();
      resolver(duracao);
    };
    audio.onerror = erro;
    audio.src = url;
  });
}

export default function FerramentaEditorAudio() {
  const [fonte, setFonte] = useState<{ buffer: AudioBuffer; nome: string } | null>(null);
  const [corte, setCorte] = useState(PADRAO);
  const [previa, setPrevia] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const vivo = useRef(false);
  useEffect(() => {
    vivo.current = true;
    return () => { vivo.current = false; };
  }, []);
  useEffect(() => () => { if (previa) URL.revokeObjectURL(previa); }, [previa]);

  async function abrir(arquivo: File) {
    setErro("");
    setCarregando(true);
    let contexto: AudioContext | null = null;
    try {
      if (!arquivo.size || arquivo.size > MAX_ENTRADA) throw new Error("O arquivo precisa ter até 48 MB.");
      if (await duracaoArquivo(arquivo) > DURACAO_MAX_AUDIO) throw new Error("Escolha um áudio de até cinco minutos.");
      if (!vivo.current) return;
      contexto = new AudioContext({ sampleRate: 44_100 });
      const buffer = await contexto.decodeAudioData(await arquivo.arrayBuffer());
      if (!vivo.current) return;
      if (buffer.duration > DURACAO_MAX_AUDIO || buffer.numberOfChannels > 2) throw new Error("Escolha um áudio de até cinco minutos, mono ou estéreo.");
      setFonte({ buffer, nome: arquivo.name });
      setCorte({ ...PADRAO, fim: buffer.duration });
      setPrevia(null);
    } catch (error) {
      if (vivo.current) setErro(error instanceof Error ? error.message : "Não foi possível abrir este áudio.");
    } finally {
      if (contexto) void contexto.close().catch(() => {});
      if (vivo.current) setCarregando(false);
    }
  }

  useArquivoSoltoNoEditor(ROTAS_EDICAO.audio, arquivo => { if (!carregando) void abrir(arquivo); });

  function gerar(salvar: boolean) {
    if (!fonte) return;
    setErro("");
    try {
      const { buffer, nome } = fonte;
      const canais = Array.from({ length: buffer.numberOfChannels }, (_, i) => buffer.getChannelData(i));
      const wav = new Blob([editarWav(canais, buffer.sampleRate, corte)], { type: "audio/wav" });
      const url = URL.createObjectURL(wav);
      if (!salvar) { setPrevia(url); return; }
      const link = document.createElement("a");
      link.href = url;
      link.download = nome.replace(/\.[^.]+$/, "") + "-editado.wav";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível gerar o áudio.");
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <CabecalhoPagina icone={AudioLines} titulo="Editor de áudio" subtitulo="Corte o trecho, acerte o volume e baixe uma nova cópia em WAV" />
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm" aria-labelledby="audio-arquivo">
        <h2 id="audio-arquivo" className="font-bold text-slate-900">Áudio deste aparelho</h2>
        <p className="text-sm text-slate-600">Até cinco minutos e 48 MB, mono ou estéreo. O original fica intocado e não é enviado à nuvem.</p>
        <label className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-800">
          Abrir áudio
          <input type="file" className="max-w-full" accept="audio/*,.ogg,.wav,.mp3,.m4a,.flac" disabled={carregando}
            onChange={e => { const arquivo = e.currentTarget.files?.[0]; e.currentTarget.value = ""; if (arquivo) void abrir(arquivo); }} />
        </label>
        {carregando && <p role="status" className="text-sm text-slate-600">Abrindo o áudio…</p>}
        {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
        {fonte && (
          <div className="space-y-4 border-t border-slate-200 pt-4">
            <p className="break-words text-sm font-semibold text-slate-800">{fonte.nome} · {fonte.buffer.duration.toFixed(2)} s</p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {campos.map(({ chave, rotulo, min, max, passo }) => (
                <label className="space-y-1 text-sm font-semibold" key={chave}>
                  <span className="block">{rotulo}</span>
                  <input type="number" className="w-full rounded-lg border border-slate-200 p-2" min={min} max={max ?? fonte.buffer.duration}
                    step={passo} value={Number.isNaN(corte[chave]) ? "" : corte[chave]}
                    onChange={e => { const valor = e.currentTarget.valueAsNumber; setCorte(atual => ({ ...atual, [chave]: valor })); setPrevia(null); }} />
                </label>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={carregando} onClick={() => gerar(false)} className="inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold hover:bg-slate-50"><Play className="h-4 w-4" /> Preparar prévia</button>
              <button type="button" disabled={carregando} onClick={() => gerar(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"><Download className="h-4 w-4" /> Baixar WAV</button>
            </div>
            {previa && <audio className="max-w-full" aria-label="Prévia do áudio editado" controls src={previa} />}
          </div>
        )}
      </section>
    </div>
  );
}

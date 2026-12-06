import { Gamepad2, Play, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { bibliotecaLocal, type JogoLocal } from "@/react-app/games-player/bibliotecaLocal";

function bytesHumanos(n: number) {
  return n >= 1024 ** 3 ? `${(n / 1024 ** 3).toFixed(1)} GiB` : `${(n / 1024 ** 2).toFixed(1)} MiB`;
}

function ImagemDaCapa({ arquivo }: { arquivo: Blob }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const atual = URL.createObjectURL(arquivo);
    setUrl(atual);
    return () => URL.revokeObjectURL(atual);
  }, [arquivo]);
  return url ? <img src={url} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null;
}

export default function BibliotecaImportada({ dono }: { dono: string }) {
  const [jogos, setJogos] = useState<JogoLocal[]>([]);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const ocupado = useRef(false);
  const capaInput = useRef<HTMLInputElement>(null);
  const editandoCapa = useRef<string | null>(null);

  useEffect(() => {
    let ativo = true;
    void bibliotecaLocal().then(s => s.listar(dono)).then(
      itens => { if (ativo) setJogos(itens); },
      () => { if (ativo) setErro("O armazenamento da biblioteca não está disponível neste navegador."); },
    );
    return () => { ativo = false; };
  }, [dono]);

  async function importar(arquivo: File) {
    if (ocupado.current) return;
    ocupado.current = true;
    setErro(""); setAviso(""); setProgresso(0);
    try {
      const s = await bibliotecaLocal();
      const novo = await s.importar(dono, arquivo, setProgresso);
      setJogos(atuais => [novo, ...atuais]);
      setAviso(`${novo.nome} adicionado à biblioteca.`);
    } catch (e) {
      setErro(e instanceof DOMException && e.name === "QuotaExceededError" ? "Falta espaço para guardar este jogo." : e instanceof Error ? e.message : "Não foi possível importar o jogo.");
    } finally { ocupado.current = false; setProgresso(null); }
  }

  async function trocarCapa(id: string, imagem: File) {
    if (ocupado.current) return;
    ocupado.current = true;
    setErro(""); setAviso("");
    try {
      const capa = await (await bibliotecaLocal()).trocarCapa(dono, id, imagem);
      setJogos(atuais => atuais.map(j => j.id === id ? { ...j, capa } : j));
      setAviso("Capa atualizada.");
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível alterar a capa."); }
    finally { ocupado.current = false; }
  }

  async function remover(jogo: JogoLocal) {
    if (ocupado.current) return;
    ocupado.current = true;
    setErro(""); setAviso("");
    try {
      await (await bibliotecaLocal()).remover(dono, jogo.id);
      setJogos(atuais => atuais.filter(item => item.id !== jogo.id));
      setAviso(`${jogo.nome} removido da biblioteca.`);
    } catch { setErro("Não foi possível remover este jogo."); }
    finally { ocupado.current = false; setConfirmar(null); }
  }

  return <section aria-labelledby="jogos-local" className="space-y-3 rounded-2xl border border-cyan-300/20 bg-slate-950/75 p-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 id="jogos-local" className="text-lg font-black text-white">Seus jogos importados</h3>
        <p className="text-sm text-white/70">Importe uma vez e jogue pela capa. Os arquivos ficam neste navegador, sem sincronização.</p>
      </div>
      <button type="button" disabled={!dono || progresso !== null} onClick={() => input.current?.click()}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 font-black text-slate-950 disabled:opacity-50">
        <Upload size={18} aria-hidden /> Importar jogo
      </button>
      <input ref={input} type="file" hidden aria-label="Arquivo de jogo" accept=".sfc,.smc,.iso"
        onChange={e => { const arquivo = e.target.files?.[0]; e.target.value = ""; if (arquivo) void importar(arquivo); }} />
    </div>
    <input ref={capaInput} type="file" hidden aria-label="Imagem da capa" accept="image/png,image/jpeg,image/webp"
      onChange={e => { const imagem = e.target.files?.[0], id = editandoCapa.current; e.target.value = ""; if (imagem && id) void trocarCapa(id, imagem); }} />
    {progresso !== null && <div role="status" className="text-sm text-cyan-100">Importando… {progresso}% <progress value={progresso} max={100} aria-label="Importação" /></div>}
    {aviso && <p role="status" className="text-sm text-emerald-200">{aviso}</p>}
    {erro && <p role="alert" className="text-sm text-amber-200">{erro}</p>}
    {!jogos.length && <p className="rounded-xl border border-dashed border-white/20 px-3 py-5 text-sm text-white/65">Sua coleção começa aqui. Selecione um jogo de Super Nintendo (.sfc ou .smc) ou PS2 (.iso, experimental).</p>}
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Meus jogos">
      {jogos.map(j => {
        const titulo = j.nome.replace(/\.[^.]+$/, "");
        return <li key={j.id} className="overflow-hidden rounded-xl border border-white/15 bg-slate-950">
          <a href={`/games-player/${j.tipo}/index.html?jogo=${j.id}`} aria-label={`Jogar ${titulo}`}
             className="group block h-full max-h-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
            <div className={`relative flex aspect-[4/3] flex-col justify-between overflow-hidden bg-gradient-to-br p-3 ${j.tipo === "ps2" ? "from-indigo-700 via-slate-950 to-blue-900" : "from-fuchsia-700 via-slate-950 to-violet-900"}`}>
              {j.capa && <ImagemDaCapa arquivo={j.capa} />}
              {j.capa && <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/65" />}
              {!j.capa && <Gamepad2 aria-hidden className="pointer-events-none absolute -right-3 -top-6 h-28 w-28 rotate-12 text-white/15" />}
              <span className="relative text-xs font-black uppercase text-cyan-100">{j.tipo === "snes" ? "Super Nintendo" : "PS2 · Experimental"}</span>
              <strong title={j.nome} className="relative line-clamp-4 break-words text-base font-black uppercase leading-tight text-white sm:text-xl">{titulo}</strong>
            </div>
            <div className="flex items-center justify-between gap-2 p-2 text-xs text-white/65">
              <span>{bytesHumanos(j.bytes)}</span><span className="inline-flex items-center gap-1 rounded-md bg-cyan-300 px-2 py-1 font-black text-slate-950 group-hover:bg-white"><Play size={12} aria-hidden /> Jogar</span>
            </div>
          </a>
          {confirmar === j.id ? <div className="flex flex-wrap gap-2 p-2 text-xs">
            <button type="button" onClick={() => void remover(j)} className="text-rose-200">Remover cópia</button>
            <button type="button" onClick={() => setConfirmar(null)} className="text-white/70">Cancelar</button>
          </div> : <div className="flex flex-wrap gap-3 px-2 pb-2 text-xs text-white/70">
            <button type="button" aria-label={`Alterar capa de ${titulo}`} onClick={() => { editandoCapa.current = j.id; capaInput.current?.click(); }} className="hover:text-cyan-200">Alterar capa</button>
            <button type="button" aria-label={`Remover ${titulo}`} onClick={() => setConfirmar(j.id)} className="hover:text-rose-200">Remover</button>
          </div>}
        </li>;
      })}
    </ul>
  </section>;
}

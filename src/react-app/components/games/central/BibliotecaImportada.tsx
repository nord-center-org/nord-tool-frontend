import { CloudUpload, Gamepad2, Play, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { bibliotecaConta, type JogoConta } from "@/react-app/games-player/bibliotecaConta";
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
  const [sincronizados, setSincronizados] = useState<JogoConta[]>([]);
  const [statusConta, setStatusConta] = useState<"carregando" | "pronta" | "indisponivel">("carregando");
  const [operacao, setOperacao] = useState("");
  const [confirmarNuvem, setConfirmarNuvem] = useState<string | null>(null);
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

  useEffect(() => {
    if (!dono) return;
    let ativo = true;
    const ct = new AbortController();
    void bibliotecaConta.listar(ct.signal).then(itens => {
      if (ativo) { setSincronizados(itens ?? []); setStatusConta("pronta"); }
    }).catch(() => { if (ativo) setStatusConta("indisponivel"); });
    return () => { ativo = false; ct.abort(); };
  }, [dono]);

  async function operacaoConta(rotulo: string, f: () => Promise<void>) {
    if (ocupado.current) return;
    ocupado.current = true;
    setOperacao(rotulo); setErro(""); setAviso("");
    try { await f(); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível usar a biblioteca da conta."); }
    finally { ocupado.current = false; setOperacao(""); setProgresso(null); }
  }

  function sincronizar(jogo: JogoLocal) {
    void operacaoConta("Salvando cartucho na sua conta…", async () => {
      const s = await bibliotecaLocal();
      const arquivo = await s.abrirDaBiblioteca(jogo.id, "snes");
      const pc = await bibliotecaConta.salvar(arquivo);
      setSincronizados(atuais => [pc, ...atuais.filter(x => x.id !== pc.id)]);
      try {
        await s.vincularConta(dono, jogo.id, pc.id);
        setJogos(atuais => atuais.map(j => j.id === jogo.id ? { ...j, idConta: pc.id } : j));
      } catch { /* A cópia na conta já foi salva: a marca neste aparelho é acessória. */ }
      setAviso("Jogo salvo na sua conta. Ele aparece na biblioteca dos seus outros dispositivos.");
    });
  }

  function jogarDaConta(jogo: JogoConta) {
    void operacaoConta("Preparando o jogo neste aparelho…", async () => {
      const local = await bibliotecaConta.preparar(dono, jogo, setProgresso);
      window.location.assign(`/games-player/snes/index.html?jogo=${encodeURIComponent(local.id)}`);
    });
  }

  function removerDaConta(jogo: JogoConta) {
    void operacaoConta("Removendo a cópia na conta…", async () => {
      await bibliotecaConta.remover(jogo.id);
      setSincronizados(atuais => atuais.filter(x => x.id !== jogo.id));
      setConfirmarNuvem(null);
      setAviso("Removido da conta. As cópias que já estavam nos seus aparelhos não foram apagadas.");
    });
  }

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
        <p className="text-sm text-white/70">Importe uma vez e jogue pela capa. Cartuchos de Super Nintendo podem ser salvos na sua conta; ISOs de PS2 ficam neste navegador.</p>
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
    {operacao && <p role="status" className="text-sm text-cyan-100">{operacao}</p>}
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
            {j.tipo === "snes" && statusConta === "pronta" && (sincronizados.some(x => x.id === j.idConta)
              ? <span className="font-bold text-cyan-100">Na sua conta</span>
              : <button type="button" disabled={!!operacao || progresso !== null} onClick={() => sincronizar(j)} className="inline-flex items-center gap-1 hover:text-cyan-200 disabled:opacity-40"><CloudUpload size={14} aria-hidden /> Salvar na conta</button>)}
            <button type="button" aria-label={`Alterar capa de ${titulo}`} onClick={() => { editandoCapa.current = j.id; capaInput.current?.click(); }} className="hover:text-cyan-200">Alterar capa</button>
            <button type="button" aria-label={`Remover ${titulo}`} onClick={() => setConfirmar(j.id)} className="hover:text-rose-200">Remover</button>
          </div>}
        </li>;
      })}
    </ul>
    <div className="space-y-2 border-t border-white/15 pt-4">
      <h4 className="text-base font-black text-white">Na sua conta</h4>
      <p className="text-sm text-white/65">Aparece quando você entra na mesma conta em outro aparelho. Isso guarda a ROM, não seu progresso na partida.</p>
      {statusConta === "indisponivel" && <p className="text-sm text-white/60">Biblioteca da conta indisponível. Seus arquivos deste aparelho continuam acessíveis.</p>}
      {statusConta === "pronta" && !sincronizados.length && <p className="text-sm text-white/60">Nenhum cartucho salvo na conta ainda.</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Jogos na sua conta">
        {sincronizados.map(jogo => {
          const titulo = jogo.nome.replace(/\.[^.]+$/, "");
          return <li key={jogo.id} className="overflow-hidden rounded-xl border border-indigo-300/30 bg-slate-950">
            <button type="button" disabled={!!operacao || progresso !== null} aria-label={`Jogar ${titulo} da sua conta`} onClick={() => jogarDaConta(jogo)}
              className="flex min-h-32 w-full flex-col justify-between gap-3 bg-gradient-to-br from-indigo-800 to-slate-950 p-3 text-left text-white disabled:opacity-50">
              <span className="text-xs font-bold text-indigo-100">NA SUA CONTA · SNES</span>
              <strong className="break-all">{titulo}</strong>
              <span className="inline-flex items-center gap-1 text-sm font-bold text-cyan-200"><Play size={14} aria-hidden /> Jogar</span>
            </button>
            {confirmarNuvem === jogo.id
              ? <p className="flex flex-wrap gap-3 p-2 text-xs"><button type="button" disabled={!!operacao} onClick={() => removerDaConta(jogo)} className="text-rose-200">Confirmar remoção da conta</button><button type="button" onClick={() => setConfirmarNuvem(null)}>Cancelar</button></p>
              : <button type="button" onClick={() => setConfirmarNuvem(jogo.id)} className="p-2 text-xs text-white/65 hover:text-rose-200">Remover da conta</button>}
          </li>;
        })}
      </ul>
    </div>
  </section>;
}

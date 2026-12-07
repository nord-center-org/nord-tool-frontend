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

function CapaDoCatalogo({ id, revisao }: { id: string; revisao: number }) {
  const [arquivo, setArquivo] = useState<Blob>();
  useEffect(() => {
    let ativo = true;
    const ct = new AbortController();
    if (revisao > 0) void bibliotecaConta.capa(id, ct.signal).then(
      capa => { if (ativo && capa.type === "image/jpeg") setArquivo(capa); },
      () => { if (ativo) setArquivo(undefined); },
    );
    return () => { ativo = false; ct.abort(); };
  }, [id, revisao]);
  return arquivo ? <><ImagemDaCapa arquivo={arquivo} /><span className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/80" /></> : null;
}

export default function BibliotecaImportada({ dono, podePublicar }: { dono: string; podePublicar: boolean }) {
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
  const arquivoPublicoInput = useRef<HTMLInputElement>(null);
  const [pendente, setPendente] = useState<File | null>(null);
  const [direitos, setDireitos] = useState(false);
  const capaInput = useRef<HTMLInputElement>(null);
  const capaCatalogoInput = useRef<HTMLInputElement>(null);
  const jogoParaCapa = useRef<string | null>(null);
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
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível usar a catálogo compartilhado."); }
    finally { ocupado.current = false; setOperacao(""); setProgresso(null); }
  }

  function publicar() {
    if (!podePublicar || !pendente || !direitos) return;
    const arquivo = pendente;
    void operacaoConta("Publicando no catálogo…", async () => {
      const jogo = await bibliotecaConta.salvar(arquivo);
      setSincronizados(atuais => [jogo, ...atuais.filter(x => x.id !== jogo.id)]);
      setPendente(null);
      setDireitos(false);
      setAviso("Jogo disponível no catálogo para todos os usuários do Nord Games.");
    });
  }

  function jogarDaConta(jogo: JogoConta) {
    void operacaoConta("Preparando o jogo neste aparelho…", async () => {
      const local = await bibliotecaConta.preparar(dono, jogo, setProgresso);
      window.location.assign(`/games-player/snes/index.html?jogo=${encodeURIComponent(local.id)}`);
    });
  }

  function capaDoCatalogo(id: string, arquivo: File) {
    if (!podePublicar) return;
    void operacaoConta("Atualizando a capa do catálogo…", async () => {
      const atualizado = await bibliotecaConta.trocarCapa(id, arquivo);
      setSincronizados(atual => atual.map(j => j.id === atualizado.id ? atualizado : j));
      setAviso("Capa atualizada para todos no catálogo.");
    });
  }

  function removerDaConta(jogo: JogoConta) {
    void operacaoConta("Retirando do catálogo…", async () => {
      await bibliotecaConta.remover(jogo.id);
      setSincronizados(atuais => atuais.filter(x => x.id !== jogo.id));
      setConfirmarNuvem(null);
      setAviso("Retirado do catálogo. Cópias já baixadas e saves individuais não foram apagados.");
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

  return <section aria-labelledby="jogos-catalogo" className="space-y-3 rounded-2xl border border-cyan-300/20 bg-slate-950/75 p-4">
    <div className="space-y-2 border-b border-white/15 pb-4">
      <h3 id="jogos-catalogo" className="text-lg font-black text-white">Catálogo compartilhado</h3>
      <p className="text-sm text-white/65">Todos com acesso ao Nord Games veem os jogos daqui. O progresso de cartucho, quando disponível, fica separado por usuário e navegador.</p>
      {podePublicar && <>
        <button type="button" disabled={!!operacao || progresso !== null} onClick={() => arquivoPublicoInput.current?.click()} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-300 px-4 py-2 font-black text-slate-950 disabled:opacity-50"><CloudUpload size={18} aria-hidden /> Publicar jogo no catálogo</button>
        <input ref={arquivoPublicoInput} type="file" hidden aria-label="Cartucho para o catálogo" accept=".sfc,.smc" onChange={e => { setPendente(e.target.files?.[0] ?? null); setDireitos(false); e.target.value = ""; }} />
        <input ref={capaCatalogoInput} type="file" hidden aria-label="Imagem da capa do catálogo" accept="image/png,image/jpeg,image/webp" onChange={e => { const imagem = e.target.files?.[0], id = jogoParaCapa.current; e.target.value = ""; jogoParaCapa.current = null; if (imagem && id) capaDoCatalogo(id, imagem); }} />
        {pendente && <div className="space-y-2 rounded-lg bg-white/10 p-3 text-sm text-white">
          <p><strong>{pendente.name}</strong> ficará disponível para todos com acesso ao Nord Games.</p>
          <label className="flex items-start gap-2"><input type="checkbox" checked={direitos} disabled={!!operacao} onChange={e => setDireitos(e.target.checked)} /> Tenho autorização para disponibilizar este jogo aos usuários.</label>
          <div className="flex gap-3"><button type="button" disabled={!direitos || !!operacao} onClick={publicar} className="rounded-md bg-indigo-300 px-3 py-2 font-bold text-slate-950 disabled:opacity-40">Confirmar publicação</button><button type="button" disabled={!!operacao} onClick={() => { setPendente(null); setDireitos(false); }}>Cancelar</button></div>
        </div>}
      </>}
      {statusConta === "indisponivel" && <p className="text-sm text-white/60">Catálogo indisponível. Seus arquivos deste aparelho continuam acessíveis.</p>}
      {statusConta === "pronta" && !sincronizados.length && <p className="text-sm text-white/60">Nenhum cartucho publicado ainda.</p>}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Jogos do catálogo compartilhado">
        {sincronizados.map(jogo => {
          const titulo = jogo.nome.replace(/\.[^.]+$/, "");
          return <li key={jogo.id} className="overflow-hidden rounded-xl border border-indigo-300/30 bg-slate-950">
            <button type="button" disabled={!!operacao || progresso !== null} aria-label={`Jogar ${titulo} do catálogo`} onClick={() => jogarDaConta(jogo)}
              className="relative isolate flex min-h-32 w-full flex-col justify-between gap-3 overflow-hidden bg-gradient-to-br from-indigo-800 to-slate-950 p-3 text-left text-white disabled:opacity-50">
              <CapaDoCatalogo key={jogo.revisaoCapa} id={jogo.id} revisao={jogo.revisaoCapa} />
              <span className="relative text-xs font-bold text-indigo-100">CATÁLOGO · SNES</span>
              <strong className="relative break-all">{titulo}</strong>
              <span className="relative inline-flex items-center gap-1 text-sm font-bold text-cyan-200"><Play size={14} aria-hidden /> Jogar</span>
            </button>
            {podePublicar && (confirmarNuvem === jogo.id
              ? <p className="flex flex-wrap gap-3 p-2 text-xs"><button type="button" disabled={!!operacao} onClick={() => removerDaConta(jogo)} className="text-rose-200">Confirmar retirada do catálogo</button><button type="button" onClick={() => setConfirmarNuvem(null)}>Cancelar</button></p>
              : <div className="flex gap-2 p-2 text-xs"><button type="button" disabled={!!operacao} aria-label={`Alterar capa de ${titulo} no catálogo`} onClick={() => { jogoParaCapa.current = jogo.id; capaCatalogoInput.current?.click(); }} className="font-bold text-cyan-200">Colocar ou trocar capa</button><button type="button" onClick={() => setConfirmarNuvem(jogo.id)} className="text-white/65 hover:text-rose-200">Retirar do catálogo</button></div>)}
          </li>;
        })}
      </ul>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h3 id="jogos-local" className="text-lg font-black text-white">Jogos neste aparelho</h3>
        <p className="text-sm text-white/70">Arquivos importados aqui ficam neste navegador. Não são publicados no catálogo.</p>
      </div>
      <button type="button" disabled={!dono || progresso !== null} onClick={() => input.current?.click()}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 font-black text-slate-950 disabled:opacity-50">
        <Upload size={18} aria-hidden /> Importar só neste aparelho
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
            <button type="button" aria-label={`Alterar capa de ${titulo}`} onClick={() => { editandoCapa.current = j.id; capaInput.current?.click(); }} className="hover:text-cyan-200">Alterar capa</button>
            <button type="button" aria-label={`Remover ${titulo}`} onClick={() => setConfirmar(j.id)} className="hover:text-rose-200">Remover</button>
          </div>}
        </li>;
      })}
    </ul>

  </section>;
}

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Clock3, Eye, LockKeyhole, Radio, X } from "lucide-react";
import { useAuth } from "@/react-app/hooks/useAuth";
import { ApiError } from "@/react-app/services/apiClient";
import { drumcamAcessoCameraService as api, type AcessoCamera } from "@/react-app/services/DrumcamAcessoCameraService";
import { useAoVivo } from "./AoVivo";

const PRAZOS = [[15, "15 minutos"], [30, "30 minutos"], [60, "1 hora"], [120, "2 horas"], [480, "8 horas"]] as const;
const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const campo = "block w-full rounded-lg border border-white/15 bg-slate-900 px-3 py-2 text-sm text-white";
const botao = "min-h-10 rounded-lg border border-white/15 bg-white/5 px-3 text-sm font-semibold text-white hover:bg-white/10 disabled:opacity-50";

function PreviaCompartilhada({ acesso, fechar }: { acesso: AcessoCamera; fechar: () => void }) {
  const [jpeg, setJpeg] = useState("");
  const [aviso, setAviso] = useState("Aguardando a imagem da câmera…");
  const { id, expiraEm } = acesso;

  useEffect(() => {
    const sessao = new AbortController();
    const milissegundos = Math.max(0, new Date(expiraEm).getTime() - Date.now());
    let proximo: ReturnType<typeof setTimeout> | undefined;
    let semQuadro: ReturnType<typeof setTimeout> | undefined;
    function parar(mensagem: string) {
      sessao.abort();
      clearTimeout(proximo);
      clearTimeout(semQuadro);
      setJpeg("");
      setAviso(mensagem);
    }
    const fim = setTimeout(() => parar("O prazo deste acesso terminou."), milissegundos);
    async function atualizar() {
      if (sessao.signal.aborted) return;
      try {
        const resposta = await api.previa(id, sessao.signal);
        if (sessao.signal.aborted) return;
        const quadro = resposta?.jpeg ?? "";
        const valido = quadro.length <= 160_000 && /^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(quadro);
        setJpeg(valido ? quadro : "");
        setAviso(valido ? "" : "Aguardando a imagem da câmera…");
        clearTimeout(semQuadro);
        semQuadro = setTimeout(() => {
          setJpeg("");
          setAviso("A conexão com a câmera foi interrompida.");
        }, 2_500);
      } catch (e) {
        if (sessao.signal.aborted) return;
        if (e instanceof ApiError && [401, 403, 404].includes(e.status)) {
          parar("O acesso terminou, foi revogado ou a câmera saiu do ar.");
          return;
        }
        setJpeg("");
        setAviso("Não foi possível carregar a imagem. Tentando de novo…");
      }
      if (!sessao.signal.aborted) proximo = setTimeout(() => { void atualizar(); }, 750);
    }
    void atualizar();
    return () => { sessao.abort(); clearTimeout(fim); clearTimeout(proximo); clearTimeout(semQuadro); };
  }, [id, expiraEm]);

  return (
    <div className="mt-3 rounded-xl border border-sky-400/25 bg-slate-950 p-3">
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="text-sm"><b>{acesso.nomeCamera}</b><p className="text-xs text-slate-300">Imagem ao vivo, sem áudio nem controle.</p></div>
        <button type="button" aria-label="Fechar prévia" onClick={fechar} className={botao}><X className="h-5 w-5" /></button>
      </div>
      {jpeg ? <img className="max-h-80 w-full rounded-lg bg-black object-contain" src={`data:image/jpeg;base64,${jpeg}`} alt={`Prévia ao vivo: ${acesso.nomeCamera}`} />
        : <p role="status" className="rounded-lg bg-white/5 p-4 text-sm text-slate-300">{aviso}</p>}
    </div>
  );
}

export function AcessoTemporarioCameras() {
  const { cameras } = useAoVivo();
  const { pode } = useAuth();
  const podeCompartilhar = pode("REPERTORIO", "ESCRITA");
  const disponiveis = cameras.filter(c => c.previaTemporaria);
  const [aberto, setAberto] = useState(false);
  const [acessos, setAcessos] = useState<AcessoCamera[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [camera, setCamera] = useState("");
  const [email, setEmail] = useState("");
  const [minutos, setMinutos] = useState(30);
  const [ocupado, setOcupado] = useState(false);
  const [assistindo, setAssistindo] = useState<AcessoCamera | null>(null);
  const cameraValida = disponiveis.some(c => c.id === camera) ? camera : "";

  const listar = useCallback(async (signal?: AbortSignal) => {
    try {
      const lista = await api.listar(signal);
      if (!signal?.aborted) { setAcessos(lista ?? []); setErro(""); }
    } catch (e) {
      if (!signal?.aborted) setErro(e instanceof Error ? e.message : "Não foi possível carregar os acessos.");
    } finally {
      if (!signal?.aborted) setCarregado(true);
    }
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const atualizacao = new AbortController();
    void listar(atualizacao.signal);
    return () => atualizacao.abort();
  }, [aberto, listar]);

  async function liberar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!cameraValida || !email.trim() || ocupado) return;
    setOcupado(true); setErro(""); setMensagem("");
    try {
      await api.liberar(cameraValida, email.trim(), minutos);
      setEmail("");
      setMensagem("Acesso liberado. A pessoa pode abrir a prévia no Monitoramento.");
      await listar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível liberar o acesso.");
    } finally {
      setOcupado(false);
    }
  }

  async function revogar(id: string) {
    if (ocupado) return;
    setOcupado(true); setErro(""); setMensagem("");
    try {
      await api.revogar(id);
      setMensagem("Acesso revogado.");
      await listar();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível revogar o acesso.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <details className="rounded-xl border border-white/10 bg-slate-900/60 p-3 text-white" onToggle={e => setAberto(e.currentTarget.open)}>
      <summary className="cursor-pointer rounded text-sm font-bold">
        <LockKeyhole className="mr-2 inline h-4 w-4 text-sky-300" /> Acesso temporário às câmeras
      </summary>
      {aberto && <div className="mt-3 grid gap-3">
        <p className="text-sm text-slate-300">Compartilhe só a imagem de uma câmera ao vivo com uma conta que já tem acesso ao Estúdio. Não libera áudio, gravações ou controle da câmera.</p>
        {podeCompartilhar && <form onSubmit={e => { void liberar(e); }} className="grid items-end gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1 text-xs font-semibold">Câmera
            <select required value={cameraValida} onChange={e => setCamera(e.target.value)} className={campo}>
              <option value="">{disponiveis.length ? "Escolha uma câmera" : "Nenhuma câmera compatível no ar"}</option>
              {disponiveis.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </select>
          </label>
          <label className="space-y-1 text-xs font-semibold">E-mail da conta
            <input type="email" autoComplete="off" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} className={campo} placeholder="E-mail exato no NordTool" />
          </label>
          <label className="space-y-1 text-xs font-semibold">Prazo de acesso
            <select className={campo} value={minutos} onChange={e => setMinutos(Number(e.target.value))}>
              {PRAZOS.map(([valor, nome]) => <option key={valor} value={valor}>{nome}</option>)}
            </select>
          </label>
          <button type="submit" className={botao} disabled={ocupado || !cameraValida || !email.trim()}>Liberar imagem</button>
        </form>}
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-bold">Acessos enviados e recebidos</h4>
          <button type="button" className={botao} onClick={() => { void listar(); }}>Atualizar</button>
        </div>
        {erro && <p role="alert" className="text-sm text-red-300">{erro}</p>}
        {mensagem && <p role="status" className="text-sm text-emerald-300">{mensagem}</p>}
        {!carregado ? <p role="status" className="text-sm text-slate-300">Carregando acessos…</p>
          : !acessos.length && !erro && <p className="text-sm text-slate-300">Nenhum acesso temporário ativo.</p>}
        {acessos.length > 0 && <ul className="grid gap-2">
          {acessos.map(a => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2">
            <div className="min-w-0 text-sm">
              <b className="break-words"><Radio className="mr-1 inline h-4 w-4 text-sky-300" /> {a.nomeCamera}</b>
              <p className="break-words text-xs text-slate-300">{a.enviado ? `Enviado para ${a.conta}` : "Recebido"} <Clock3 className="ml-1 inline h-3 w-3" /> Até {dataHora.format(new Date(a.expiraEm))}</p>
            </div>
            {a.enviado ? podeCompartilhar && <button type="button" className={botao} disabled={ocupado} onClick={() => { void revogar(a.id); }}>Revogar</button>
              : <button type="button" className={botao} onClick={() => setAssistindo(a)}><Eye className="mr-1 inline h-4 w-4" /> Assistir</button>}
          </li>)}
        </ul>}
        {assistindo && <PreviaCompartilhada key={assistindo.id} acesso={assistindo} fechar={() => setAssistindo(null)} />}
      </div>}
    </details>
  );
}

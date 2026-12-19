import { useEffect, useRef, useState, type FormEvent } from "react";
import { ApiError, apiBlob, apiFetch } from "../../services/apiClient";
import { mensagemDireito, nomeConfere, prazoEncerrado, type SituacaoExclusao } from "../../utils/direitosTitular";

const EXCLUSAO = "/conta/exclusao";
const EXPORTACAO = "/conta/dados/exportacao";
const botao = "rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold disabled:opacity-50 focus-visible:outline focus-visible:outline-2";
const campo = "mt-1 block w-full rounded-xl border border-slate-300 px-3 py-2";

export default function DireitosTitular({ nome }: { nome: string }) {
  const [situacao, setSituacao] = useState<SituacaoExclusao | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [agora, setAgora] = useState(() => new Date());
  const [acao, setAcao] = useState<"baixar" | "pedir" | "cancelar" | "consultar" | null>(null);
  const [confirmando, setConfirmando] = useState(false);
  const [confirmacao, setConfirmacao] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const trava = useRef(false);
  const expirou = situacao?.pendente && prazoEncerrado(situacao.cancelavelAte, agora);

  useEffect(() => {
    const controle = new AbortController();
    apiFetch<SituacaoExclusao>(EXCLUSAO, { signal: controle.signal })
      .then(atual => { if (!controle.signal.aborted) setSituacao(atual); })
      .catch(() => { if (!controle.signal.aborted) setErro(mensagemDireito("consultar")); })
      .finally(() => { if (!controle.signal.aborted) setCarregando(false); });
    const intervalo = window.setInterval(() => setAgora(new Date()), 15_000);
    return () => { controle.abort(); window.clearInterval(intervalo); };
  }, []);

  function fecharConfirmacao() {
    setConfirmando(false);
    setConfirmacao("");
    setSenha("");
  }

  async function executar(tipo: NonNullable<typeof acao>) {
    if (trava.current) return;
    trava.current = true;
    setAcao(tipo); setErro(""); setAviso("");
    try {
      if (tipo === "baixar") {
        const zip = await apiBlob(EXPORTACAO);
        const magic = new Uint8Array(await zip.slice(0, 2).arrayBuffer());
        if (magic[0] !== 0x50 || magic[1] !== 0x4b) throw new Error("ZIP inválido");
        const url = URL.createObjectURL(zip);
        const link = document.createElement("a");
        link.href = url; link.download = "meus-dados-nordtool.zip";
        document.body.appendChild(link);
        try { link.click(); } finally { link.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30_000); }
        setAviso("Download iniciado.");
        return;
      }
      if (tipo === "consultar") {
        setSituacao(await apiFetch<SituacaoExclusao>(EXCLUSAO));
        return;
      }
      const opcoes: RequestInit = tipo === "pedir"
        ? { method: "POST", body: JSON.stringify({ senha }) } : { method: "DELETE" };
      setSenha("");
      setSituacao(await apiFetch<SituacaoExclusao>(EXCLUSAO, opcoes));
      fecharConfirmacao();
      setAviso(tipo === "pedir" ? "Pedido de exclusão registrado." : "Pedido de exclusão cancelado.");
    } catch (falha) {
      const status = falha instanceof ApiError ? falha.status : undefined;
      const codigo = falha instanceof ApiError ? falha.cdErro : undefined;
      setErro(mensagemDireito(tipo, status, codigo));
      if (tipo === "pedir" || tipo === "cancelar") {
        try {
          const atual = await apiFetch<SituacaoExclusao>(EXCLUSAO);
          setSituacao(atual);
          if (atual.pendente) fecharConfirmacao();
        } catch { setSituacao(null); fecharConfirmacao(); }
      }
    } finally {
      trava.current = false;
      setAcao(null);
    }
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (situacao && !situacao.pendente && nomeConfere(nome, confirmacao) && senha.trim()) void executar("pedir");
  }

  return (
    <section className="mt-5 space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="direitos-titular">
      <h2 id="direitos-titular" className="text-lg font-bold text-slate-800">Privacidade e dados pessoais</h2>
      <p className="text-sm text-slate-600">Baixe uma cópia dos seus dados em ZIP. Para corrigir seus dados, use o formulário acima.</p>
      <button type="button" className={botao} disabled={!!acao} onClick={() => void executar("baixar")}>{acao === "baixar" ? "Preparando seus dados…" : "Baixar meus dados"}</button>
      <div className="space-y-3 border-t border-slate-200 pt-4">
        <h3 className="text-base font-bold text-slate-800">Excluir meu perfil pessoal</h3>
        <p className="text-sm text-slate-600">Isso não exclui a empresa nem os registros dela. Você pode cancelar o pedido até a data exibida após a confirmação.</p>
        {situacao?.pendente ? <>
          <p className="text-sm font-semibold text-slate-800">{expirou ? "O prazo para cancelar terminou." : "Pedido de exclusão em aberto."}</p>
          {situacao.cancelavelAte && <p className="text-sm text-slate-600">Prazo para cancelar: {situacao.cancelavelAte} (horário de Brasília).</p>}
          {!expirou && <button type="button" className={botao} disabled={!!acao} onClick={() => void executar("cancelar")}>{acao === "cancelar" ? "Cancelando…" : "Cancelar pedido"}</button>}
        </> : situacao ? (
          confirmando ? <form className="space-y-3" onSubmit={enviar}>
            <label className="block text-sm font-medium">Digite seu nome completo para confirmar
              <input className={campo} value={confirmacao} onChange={e => setConfirmacao(e.target.value)} maxLength={150} autoComplete="off" />
            </label>
            <label className="block text-sm font-medium">Senha atual
              <input className={campo} type="password" value={senha} onChange={e => setSenha(e.target.value)} maxLength={200} autoComplete="current-password" />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={botao} disabled={!!acao} onClick={fecharConfirmacao}>Voltar</button>
              <button type="submit" className={botao + " bg-red-700 text-white"} disabled={!!acao || !nomeConfere(nome, confirmacao) || !senha.trim()}>
                {acao === "pedir" ? "Registrando…" : "Confirmar pedido de exclusão"}
              </button>
            </div>
          </form> : <button type="button" className={botao + " text-red-700"} disabled={!!acao} onClick={() => { setErro(""); setAviso(""); setConfirmando(true); }}>Solicitar exclusão</button>
        ) : carregando ? <p role="status" className="text-sm text-slate-600">Consultando a situação…</p> : <button type="button" className={botao} disabled={!!acao} onClick={() => void executar("consultar")}>Consultar situação da exclusão</button>}
      </div>
      {erro && <p role="alert" className="text-sm font-medium text-red-700">{erro}</p>}
      {aviso && <p role="status" className="text-sm font-medium text-emerald-800">{aviso}</p>}
    </section>
  );
}

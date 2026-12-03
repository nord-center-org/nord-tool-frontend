import { useEffect, useState } from "react";
import { HeartHandshake, Loader2, Save, Trash2 } from "lucide-react";
import QrCode from "@/react-app/components/games/central/QrCode";
import { doacaoPixService } from "@/react-app/services/DoacaoPixService";
import { codigoPix } from "@/react-app/utils/pix";

/** FUNC-22: o administrador cadastra o Pix de contribuição; o botão aparece para todos debaixo do SAC. */
export default function PixConfig() {
  const [chave, setChave] = useState("");
  const [nome, setNome] = useState("");
  const [cidade, setCidade] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);

  useEffect(() => {
    doacaoPixService.buscar()
      .then(p => { if (p) { setChave(p.chave); setNome(p.nome); setCidade(p.cidade); } })
      .catch(() => setAviso({ ok: false, texto: "Não deu para carregar o Pix. Recarregue a página." }))
      .finally(() => setCarregando(false));
  }, []);

  const gravar = async (apagar: boolean) => {
    setSalvando(true);
    setAviso(null);
    try {
      const p = await doacaoPixService.salvar(apagar ? { chave: "", nome: "", cidade: "" } : { chave, nome, cidade });
      setChave(p?.chave ?? ""); setNome(p?.nome ?? ""); setCidade(p?.cidade ?? "");
      setAviso({ ok: true, texto: apagar ? "Pix removido: o botão sumiu para todos." : "Pix salvo: o botão já aparece para todos." });
    } catch (e) {
      setAviso({ ok: false, texto: e instanceof Error ? e.message : "Não deu para salvar o Pix." });
    } finally {
      setSalvando(false);
    }
  };

  const completo = chave.trim() && nome.trim() && cidade.trim();
  const campo = "w-full rounded-xl border border-slate-200 bg-white p-3 text-sm font-medium outline-none focus:border-blue-400";
  return (
    <section className="rounded-2xl border border-slate-200 p-5 shadow-sm" aria-labelledby="config-pix">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700"><HeartHandshake className="h-5 w-5" /></div>
        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <h3 id="config-pix" className="text-lg font-bold text-slate-800">Pix de contribuição</h3>
            <p className="mt-0.5 text-xs font-medium text-slate-500">Quem usa o NordTool vê um botãozinho debaixo do SAC com o QR Code e a chave para contribuir com o projeto. Sem chave, o botão não aparece.</p>
          </div>
          {carregando ? <Loader2 className="h-5 w-5 animate-spin text-slate-400" /> : (
            <div className="flex flex-col gap-4 md:flex-row">
              <form className="grid flex-1 gap-3" onSubmit={e => { e.preventDefault(); void gravar(false); }}>
                <label className="text-xs font-bold text-slate-600">Chave Pix
                  <input id="pix-chave" value={chave} onChange={e => setChave(e.target.value)} maxLength={77} className={`mt-1 ${campo}`} placeholder="e-mail, CPF, CNPJ, +55 DDD número ou chave aleatória" />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold text-slate-600">Nome de quem recebe
                    <input id="pix-nome" value={nome} onChange={e => setNome(e.target.value)} maxLength={25} className={`mt-1 ${campo}`} />
                  </label>
                  <label className="text-xs font-bold text-slate-600">Cidade
                    <input id="pix-cidade" value={cidade} onChange={e => setCidade(e.target.value)} maxLength={15} className={`mt-1 ${campo}`} />
                  </label>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="submit" disabled={salvando || !completo} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                    {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Salvar Pix
                  </button>
                  <button type="button" onClick={() => void gravar(true)} disabled={salvando} className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50">
                    <Trash2 className="h-4 w-4" /> Remover Pix
                  </button>
                  {aviso && <span role="status" className={`rounded-lg px-3 py-1.5 text-xs font-bold ${aviso.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{aviso.texto}</span>}
                </div>
              </form>
              {completo && (
                <div className="flex shrink-0 flex-col items-center gap-1">
                  <QrCode texto={codigoPix({ chave, nome, cidade })} tamanho={132} rotulo="Prévia do QR Code do Pix" />
                  <span className="text-[11px] font-semibold text-slate-500">Prévia</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

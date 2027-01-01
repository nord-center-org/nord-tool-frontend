import { useEffect, useState } from "react";
import { AlertTriangle, BookImage, History, Send, Trash2 } from "lucide-react";

import { DESCRICAO_MAX, LOCAL_MAX } from "@/react-app/components/captura/enviarCapturaPendencia";

import { legendaDaCaptura, tituloDaCaptura, type HistoricoCapturas, type ResumoCaptura } from "@/react-app/utils/historicoCapturas";

interface Props {
  banco: HistoricoCapturas | null;
  versao: number;
  aoReabrir: (imagem: Blob) => void;
  diario: { obra: string; enviar: (legenda: string) => Promise<void> } | null;
  pendencia: { obra: string; enviar: (local: string, descricao: string) => Promise<void> } | null;
  temImagem: boolean;
  criadoEm: number;
}

function Miniatura({ blob, alt }: { blob: Blob; alt: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u); }, [blob]);
  return url ? <img src={url} alt={alt} className="h-16 w-24 rounded-lg border border-slate-200 bg-slate-50 object-contain" /> : null;
}

/** Histórico local e envio ao diário de obra da Captura anotada (SPEC-40 E040, parte 1). */
export default function PainelCapturas({ banco, versao, aoReabrir, diario, pendencia, temImagem, criadoEm }: Props) {
  const [lista, setLista] = useState<ResumoCaptura[]>([]);
  const [recarga, setRecarga] = useState(0);
  const [legenda, setLegenda] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [estado, setEstado] = useState<{ texto: string; erro: boolean } | null>(null);
  const [apagarTudo, setApagarTudo] = useState(false);
  const [local, setLocal] = useState("");
  const [descricao, setDescricao] = useState("");
  const [confirmandoPendencia, setConfirmandoPendencia] = useState(false);

  useEffect(() => {
    let vivo = true;
    banco?.listar().then(l => { if (vivo) setLista(l); }, () => { if (vivo) setEstado({ texto: "Não consegui ler o histórico deste aparelho.", erro: true }); });
    return () => { vivo = false; };
  }, [banco, versao, recarga]);

  const reabrir = async (id: string) => {
    const b = await banco?.ler(id).catch(() => null);
    if (b) aoReabrir(b); else setEstado({ texto: "Essa captura não está mais no aparelho.", erro: true });
  };
  const apagar = async (id?: string) => {
    try { await (id ? banco?.apagar(id) : banco?.apagarTodas()); setApagarTudo(false); setRecarga(n => n + 1); }
    catch { setEstado({ texto: "Não consegui apagar do aparelho. Tente de novo.", erro: true }); }
  };
  const enviar = async () => {
    if (!diario) return;
    setConfirmando(false); setEstado({ texto: "Enviando ao diário…", erro: false });
    try { await diario.enviar(legendaDaCaptura(legenda, criadoEm)); setEstado({ texto: `A captura foi para o diário de hoje de ${diario.obra}.`, erro: false }); setLegenda(""); setRecarga(n => n + 1); }
    catch (e) { setEstado({ texto: e instanceof Error && e.message.startsWith("O diário") ? e.message : "Não consegui enviar ao diário de obra. Veja a conexão e tente de novo.", erro: true }); }
  };

  const abrirPendencia = async () => {
    if (!pendencia) return;
    setConfirmandoPendencia(false); setEstado({ texto: "Abrindo a pendência…", erro: false });
    try { await pendencia.enviar(local, descricao); setEstado({ texto: `A pendência foi aberta em ${pendencia.obra}, com a captura como foto. Ela volta para revisão amanhã.`, erro: false }); setLocal(""); setDescricao(""); setRecarga(n => n + 1); }
    catch (e) { setEstado({ texto: e instanceof Error && e.message.startsWith("Preencha") ? e.message : "Não consegui abrir a pendência. Veja a conexão e tente de novo.", erro: true }); }
  };

  const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {diario && temImagem && (
        <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-slate-700"><BookImage className="h-4 w-4 text-blue-600" aria-hidden />Diário de obra</h2>
          <textarea value={legenda} onChange={e => setLegenda(e.target.value.slice(0, 300))} rows={2} placeholder={tituloDaCaptura(criadoEm)}
            aria-label="Legenda da foto no diário" className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs" />
          {!confirmando
            ? <button type="button" className={botao} onClick={() => setConfirmando(true)}><Send className="h-4 w-4" />Enviar ao diário de hoje</button>
            : (
              <div role="group" className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                Enviar esta captura como foto do diário de hoje de {diario.obra}?
                <button type="button" className={`${botao} border-blue-600 bg-blue-600 text-white`} onClick={() => void enviar()}>Enviar</button>
                <button type="button" className={botao} onClick={() => setConfirmando(false)}>Cancelar</button>
              </div>
            )}
        </section>
      )}
      {pendencia && temImagem && (
        <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
          <h2 className="flex items-center gap-2 font-bold text-slate-700"><AlertTriangle className="h-4 w-4 text-blue-600" aria-hidden />Pendência do canteiro</h2>
          <input value={local} onChange={e => setLocal(e.target.value.slice(0, LOCAL_MAX))} placeholder="Local: Torre A · 3º pavimento" aria-label="Local da pendência" className="mt-2 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs" />
          <textarea value={descricao} onChange={e => setDescricao(e.target.value.slice(0, DESCRICAO_MAX))} rows={2} placeholder="O que precisa ser corrigido" aria-label="Descrição da pendência" className="mt-1 w-full rounded-lg border border-slate-200 px-2 py-1 text-xs" />
          {!confirmandoPendencia
            ? <button type="button" className={botao} disabled={!local.trim() || !descricao.trim()} onClick={() => setConfirmandoPendencia(true)}><Send className="h-4 w-4" />Abrir pendência com esta captura</button>
            : (
              <div role="group" className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
                Abrir esta pendência em {pendencia.obra}, com a captura como foto?
                <button type="button" className={`${botao} border-blue-600 bg-blue-600 text-white`} onClick={() => void abrirPendencia()}>Abrir</button>
                <button type="button" className={botao} onClick={() => setConfirmandoPendencia(false)}>Cancelar</button>
              </div>
            )}
        </section>
      )}
      {estado && <p role={estado.erro ? "alert" : "status"} className={`rounded-xl px-3 py-2 text-sm lg:col-span-2 ${estado.erro ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-800"}`}>{estado.texto}</p>}
      {banco && (
        <section className="rounded-2xl border border-slate-200 bg-white p-3 text-sm shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="mr-auto flex items-center gap-2 font-bold text-slate-700"><History className="h-4 w-4 text-blue-600" aria-hidden />Histórico ({lista.length})</h2>
            {lista.length > 0 && !apagarTudo && <button type="button" className={botao} onClick={() => setApagarTudo(true)}>Apagar todas</button>}
            {apagarTudo && <span className="flex items-center gap-2 text-xs">Apagar as {lista.length} capturas deste aparelho?
              <button type="button" className={`${botao} border-red-600 bg-red-600 text-white`} onClick={() => void apagar()}>Apagar</button>
              <button type="button" className={botao} onClick={() => setApagarTudo(false)}>Cancelar</button></span>}
          </div>
          {lista.length === 0 && <p className="mt-2 text-xs text-slate-400">As capturas que você baixar, copiar ou enviar aparecem aqui, só neste aparelho.</p>}
          <ul className="mt-2 flex flex-wrap gap-2">
            {lista.map(c => (
              <li key={c.id} className="flex flex-col items-start gap-1 text-xs">
                <button type="button" onClick={() => void reabrir(c.id)} aria-label={`Reabrir ${tituloDaCaptura(c.criado)}`}><Miniatura blob={c.miniatura} alt={tituloDaCaptura(c.criado)} /></button>
                <span className="flex w-24 items-center gap-1 text-slate-500">
                  <span className="truncate">{tituloDaCaptura(c.criado).replace("Captura de ", "")}</span>
                  <button type="button" className="ml-auto text-slate-400 hover:text-red-600" aria-label={`Apagar ${tituloDaCaptura(c.criado)}`} onClick={() => void apagar(c.id)}><Trash2 className="h-3.5 w-3.5" /></button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

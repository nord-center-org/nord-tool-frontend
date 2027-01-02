import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ClipboardList, ClipboardPaste, Copy, Pin, PinOff, Tag, Trash2 } from "lucide-react";

import CapturaClipboardExe from "@/react-app/components/CapturaClipboardExe";
import { useAuth } from "@/react-app/hooks/useAuth";
import { CHAVE_PRAZO, esperarGravacao, juntarCapturados, prazoGuardado, telaAbriu, type Copiado } from "@/react-app/utils/capturaClipboard";
import { cofreClipboard } from "@/react-app/utils/cofreClipboard";
import {
  PRAZOS_DIAS, filtrar, guardar, limitar, motivoSegredo, normalizarEtiquetas, previa, quandoVence, todasEtiquetas,
  type ItemClipboard, type PrazoDias,
} from "@/react-app/utils/historicoClipboard";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const novoId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

/** Histórico do clipboard, parte 1 (SPEC-40 E036): guardado por botão, cifrado neste aparelho, com prazo e sem senhas. */
export default function FerramentaClipboard() {
  const { usuario } = useAuth();
  return <Historico key={usuario?.id ?? 0} conta={usuario?.id ?? 0} />;
}

function Historico({ conta }: { conta: number }) {
  const cofre = useMemo(() => (conta > 0 && typeof indexedDB !== "undefined" ? cofreClipboard(conta) : null), [conta]);
  const [lista, setLista] = useState<ItemClipboard[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [busca, setBusca] = useState("");
  const [etiqueta, setEtiqueta] = useState("");
  const [colado, setColado] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);
  const [editando, setEditando] = useState<string | null>(null);
  const [etiquetasTexto, setEtiquetasTexto] = useState("");
  const [confirmarApagar, setConfirmarApagar] = useState(false);
  const [prazo, setPrazo] = useState<PrazoDias>(prazoGuardado);
  const listaRef = useRef(lista);
  listaRef.current = lista;
  const prazoRef = useRef(prazo);
  prazoRef.current = prazo;

  useEffect(() => {
    if (!cofre) { setCarregado(true); return; }
    let vivo = true;
    const fechou = telaAbriu();
    esperarGravacao().then(() => cofre.ler()).then(l => { if (vivo) { setLista(limitar(l, Date.now())); setCarregado(true); } })
      .catch(() => { if (vivo) { setAviso("Não consegui abrir o histórico guardado neste aparelho."); setCarregado(true); } });
    return () => { vivo = false; fechou(); };
  }, [cofre]);

  const mudar = (nova: ItemClipboard[]) => {
    setLista(nova);
    cofre?.gravar(nova).catch(() => setAviso("Não consegui guardar neste aparelho."));
  };
  const mudarRef = useRef(mudar);
  mudarRef.current = mudar;

  const guardarTexto = (texto: string) => {
    const motivo = motivoSegredo(texto);
    if (motivo === "vazio") { setAviso("Não há texto copiado para guardar."); return; }
    if (motivo) { setAviso(`Não guardei: parece ${motivo === "código" ? "um código" : motivo === "cartão" ? "um número de cartão" : motivo === "chave" ? "uma chave de acesso" : "uma senha"}.`); return; }
    mudar(guardar(limitar(listaRef.current, Date.now()), texto, Date.now(), prazo, novoId));
    setAviso("Guardado no histórico.");
  };

  const chegou = useCallback((c: Copiado[]) => {
    const r = juntarCapturados(listaRef.current, c, Date.now(), prazoRef.current, novoId);
    if (r.guardados) mudarRef.current(r.lista);
    if (r.recusados) setAviso(`${r.recusados === 1 ? "Um texto copiado não entrou" : `${r.recusados} textos copiados não entraram`}: parecia senha, código ou chave.`);
  }, []);

  const lerCopiado = async () => {
    setAviso(null);
    try { guardarTexto(await navigator.clipboard.readText()); } catch { setAviso("O navegador não deixou ler o que está copiado. Cole no campo abaixo e toque em Guardar."); }
  };

  const copiar = async (item: ItemClipboard) => {
    try { await navigator.clipboard.writeText(item.texto); setAviso("Copiado de volta."); } catch { setAviso("O navegador não deixou copiar."); }
  };

  const trocarPrazo = (p: PrazoDias) => { setPrazo(p); try { localStorage.setItem(CHAVE_PRAZO, String(p)); } catch { /* fica só nesta visita */ } };
  const editar = (id: string, parte: Partial<ItemClipboard>) => mudar(lista.map(i => (i.id === id ? { ...i, ...parte } : i)));
  const fixar = (i: ItemClipboard) => editar(i.id, i.fixo ? { fixo: false, vence: Date.now() + prazo * 86_400_000 } : { fixo: true });
  const visiveis = filtrar(lista, busca, etiqueta || undefined);
  const etiquetas = todasEtiquetas(lista);

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><ClipboardList className="h-5 w-5 text-blue-600" />Histórico do clipboard</h1>
      <p className="text-xs text-slate-500">Guarde o que copiou para achar depois. Fica cifrado só neste aparelho, na sua conta. O que parece senha, código ou cartão não é guardado.</p>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={`${botao} border-blue-600 bg-blue-600 text-white`} onClick={lerCopiado} disabled={!carregado}><ClipboardPaste className="h-4 w-4" />Guardar o que está copiado</button>
        <label className="text-xs text-slate-600">Guardar por{" "}
          <select value={prazo} onChange={e => trocarPrazo(Number(e.target.value) as PrazoDias)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs">
            {PRAZOS_DIAS.map(d => <option key={d} value={d}>{d === 1 ? "1 dia" : `${d} dias`}</option>)}
          </select>
        </label>
      </div>
      {carregado && <CapturaClipboardExe aoChegar={chegou} />}
      <div className="flex flex-wrap gap-2">
        <textarea value={colado} onChange={e => setColado(e.target.value)} rows={2} placeholder="Ou cole aqui" aria-label="Texto para guardar"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        <button type="button" className={botao} disabled={!colado.trim()} onClick={() => { guardarTexto(colado); setColado(""); }}>Guardar</button>
      </div>
      {aviso && <p role="status" className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-700">{aviso}</p>}

      <div className="flex flex-wrap items-center gap-2">
        <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar no histórico" aria-label="Buscar no histórico"
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-sm" />
        {etiquetas.length > 0 && (
          <select value={etiqueta} onChange={e => setEtiqueta(e.target.value)} aria-label="Filtrar por etiqueta" className="rounded-xl border border-slate-200 px-2 py-1.5 text-xs">
            <option value="">Todas as etiquetas</option>
            {etiquetas.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
        )}
      </div>

      {!carregado ? <p role="status" className="text-xs text-slate-500">Abrindo o histórico…</p>
        : visiveis.length === 0 ? <p className="text-xs text-slate-500">{lista.length === 0 ? "Nada guardado ainda." : "Nada encontrado com essa busca."}</p>
        : (
          <ul className="flex flex-col gap-2">
            {visiveis.map(i => (
              <li key={i.id} className="rounded-2xl border border-slate-200 p-3">
                <p className="whitespace-pre-wrap break-words text-sm text-slate-800">{previa(i.texto)}</p>
                <p className="mt-1 text-[11px] text-slate-500">{quandoVence(i, Date.now())}{i.etiquetas.length > 0 && ` · ${i.etiquetas.join(", ")}`}</p>
                {editando === i.id ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <input value={etiquetasTexto} onChange={e => setEtiquetasTexto(e.target.value)} placeholder="Etiquetas separadas por vírgula" aria-label="Etiquetas"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs" />
                    <button type="button" className={botao} onClick={() => { editar(i.id, { etiquetas: normalizarEtiquetas(etiquetasTexto.split(",")) }); setEditando(null); }}>Salvar</button>
                    <button type="button" className={botao} onClick={() => setEditando(null)}>Cancelar</button>
                  </div>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button type="button" className={botao} onClick={() => copiar(i)}><Copy className="h-3.5 w-3.5" />Copiar</button>
                    <button type="button" className={botao} onClick={() => fixar(i)}>{i.fixo ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}{i.fixo ? "Soltar" : "Fixar"}</button>
                    <button type="button" className={botao} onClick={() => { setEditando(i.id); setEtiquetasTexto(i.etiquetas.join(", ")); }}><Tag className="h-3.5 w-3.5" />Etiquetas</button>
                    <button type="button" className={botao} onClick={() => mudar(lista.filter(x => x.id !== i.id))}><Trash2 className="h-3.5 w-3.5" />Apagar</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}

      {lista.length > 0 && (confirmarApagar ? (
        <p className="flex flex-wrap items-center gap-2 text-xs text-slate-700">Apagar todo o histórico deste aparelho, incluindo os fixados?
          <button type="button" className={`${botao} border-red-600 bg-red-600 text-white`} onClick={async () => {
            setConfirmarApagar(false);
            try { await cofre?.apagarTudo(); setLista([]); setAviso("Histórico apagado."); } catch { setAviso("Não consegui apagar agora."); }
          }}>Apagar tudo</button>
          <button type="button" className={botao} onClick={() => setConfirmarApagar(false)}>Cancelar</button></p>
      ) : <button type="button" className={`${botao} self-start`} onClick={() => setConfirmarApagar(true)}><Trash2 className="h-3.5 w-3.5" />Apagar todo o histórico</button>)}
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { CopyPlus, History, Loader2, RotateCcw } from "lucide-react";

import ModalBase from "@/react-app/components/casamento/ModalBase";
import { sanitizarHtml } from "@/react-app/components/bloco/documento";
import { arquivosBlocoService, versoesBlocoService, type RecursoVersao, type VersaoBloco } from "@/react-app/services/BlocoNotasService";
import { detalheVersao, maisLonga, quandoVersao, tituloDaCopia } from "@/react-app/utils/versoesBloco";

interface Props {
  recurso: RecursoVersao;
  idRecurso: number;
  /** Documento (texto) ou planilha (JSON das abas). */
  tipo: "DOCUMENTO" | "PLANILHA";
  titulo: string;
  /** Tamanho do texto que está na tela agora, para comparar. */
  tamanhoAtual: number;
  /** A versão que a tela tem agora (restaurar confere se ninguém salvou no meio). */
  nrVersaoAtual: () => number;
  podeEditar: boolean;
  /** Depois de restaurar: a tela recarrega o arquivo. */
  onRestaurado: (nrVersao: number) => void;
  onFechar: () => void;
}

function mensagem(e: unknown, padrao: string) {
  return e instanceof Error && e.message ? e.message : padrao;
}

/**
 * Compartilhamento v2: versões anteriores do texto. Restaurar guarda a atual antes (nada se perde); "Salvar como novo
 * documento" recupera uma versão sem mexer no arquivo de ninguém.
 */
export default function PainelVersoes({ recurso, idRecurso, tipo, titulo, tamanhoAtual, nrVersaoAtual, podeEditar, onRestaurado, onFechar }: Props) {
  const [versoes, setVersoes] = useState<VersaoBloco[] | null>(null);
  const [aberta, setAberta] = useState<VersaoBloco | null>(null);
  const [ocupado, setOcupado] = useState<"abrindo" | "restaurando" | "copiando" | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    versoesBlocoService.listar(recurso, idRecurso)
      .then(l => { if (vivo) setVersoes(l); })
      .catch(e => { if (vivo) { setVersoes([]); setErro(mensagem(e, "Não foi possível carregar as versões.")); } });
    return () => { vivo = false; };
  }, [recurso, idRecurso]);

  const longa = useMemo(() => maisLonga(versoes ?? []), [versoes]);

  const abrir = async (v: VersaoBloco) => {
    setOcupado("abrindo"); setErro(null); setAviso(null);
    try { setAberta(await versoesBlocoService.abrir(v.id)); } catch (e) { setErro(mensagem(e, "Não foi possível abrir a versão.")); } finally { setOcupado(null); }
  };

  const restaurar = async () => {
    if (!aberta) return;
    if (!window.confirm(`Voltar o arquivo para a versão de ${quandoVersao(aberta.dhRegistro)}? O texto de agora fica guardado como mais uma versão.`)) return;
    setOcupado("restaurando"); setErro(null);
    try {
      const nr = await versoesBlocoService.restaurar(aberta.id, nrVersaoAtual());
      onRestaurado(nr);
      onFechar();
    } catch (e) {
      setErro(mensagem(e, "Não foi possível restaurar."));
    } finally { setOcupado(null); }
  };

  const copiar = async () => {
    if (!aberta?.conteudo) return;
    setOcupado("copiando"); setErro(null);
    try {
      const nome = tituloDaCopia(titulo, aberta);
      await arquivosBlocoService.criar(tipo, nome, aberta.conteudo);
      setAviso(`Pronto: “${nome}” está em Meus arquivos.`);
    } catch (e) {
      setErro(mensagem(e, "Não foi possível criar a cópia."));
    } finally { setOcupado(null); }
  };

  const botao = "inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-bold disabled:opacity-60";

  return (
    <ModalBase titulo="Versões anteriores" onFechar={onFechar} largura="max-w-3xl">
      <p className="mb-3 text-sm text-slate-600">
        Antes de alguém salvar por cima, o NordTool guarda o texto que estava salvo. Abra uma versão para ver, restaurar ou salvar como um novo arquivo.
      </p>
      {erro && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {aviso && <p role="status" className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{aviso}</p>}
      {versoes === null ? (
        <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Carregando versões…</p>
      ) : versoes.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-3 py-4 text-sm text-slate-600">
          Ainda não há versões anteriores. A partir de agora, sempre que o texto for substituído, a versão de antes fica guardada aqui.
        </p>
      ) : (
        <div className="grid gap-3 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
          <ul className="max-h-[50vh] space-y-1 overflow-y-auto" aria-label="Versões guardadas">
            {versoes.map(v => (
              <li key={v.id}>
                <button type="button" onClick={() => void abrir(v)} aria-pressed={aberta?.id === v.id}
                  className={`w-full rounded-xl border px-3 py-2 text-left ${aberta?.id === v.id ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                    <History className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />{quandoVersao(v.dhRegistro)}
                    {longa?.id === v.id && versoes.length > 1 && <span className="rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800">mais longa</span>}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">{detalheVersao(v, tamanhoAtual)}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3">
            {ocupado === "abrindo" ? <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo…</p>
              : !aberta ? <p className="text-sm text-slate-500">Escolha uma versão para ver o texto.</p>
                : <>
                  {tipo === "DOCUMENTO"
                    ? <div className="max-h-[40vh] overflow-y-auto rounded-lg bg-white p-3 text-sm text-slate-800 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6"
                      data-versao-previa dangerouslySetInnerHTML={{ __html: sanitizarHtml(aberta.conteudo ?? "") }} />
                    : <p className="text-sm text-slate-700">Planilha guardada em {quandoVersao(aberta.dhRegistro)}. Restaure ou salve como nova planilha para ver as células.</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {podeEditar && (
                      <button type="button" disabled={ocupado !== null} onClick={() => void restaurar()} className={`${botao} border-blue-600 bg-blue-600 text-white hover:bg-blue-700`}>
                        {ocupado === "restaurando" ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}Restaurar esta versão
                      </button>
                    )}
                    <button type="button" disabled={ocupado !== null} onClick={() => void copiar()} className={`${botao} border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}>
                      {ocupado === "copiando" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CopyPlus className="h-4 w-4" />}Salvar como {tipo === "DOCUMENTO" ? "novo documento" : "nova planilha"}
                    </button>
                  </div>
                </>}
          </div>
        </div>
      )}
    </ModalBase>
  );
}

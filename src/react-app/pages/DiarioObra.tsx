import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft, BookOpen, Camera, CheckCircle2, Download, Eye, FileText, Film, ImagePlus, Loader2, Lock, RotateCcw, Share2, Trash2, Unlock, X,
} from "lucide-react";

import ImagemAutenticada from "@/react-app/components/ImagemAutenticada";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import { gerarVideoEvolucao } from "@/react-app/components/diario/videoEvolucao";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import PreviaPdf from "@/react-app/components/ui/PreviaPdf";
import { useAuth } from "@/react-app/hooks/useAuth";
import { useObra } from "@/react-app/hooks/useObra";
import { ApiError } from "@/react-app/services/apiClient";
import { diarioObraService as servico } from "@/react-app/services/DiarioObraService";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";
import {
  dataBr, diasEscolhidos, diasNoPeriodo, itensDoPdf, nomeDoArquivo, quadrosDoVideo, rotuloDia, somarDias, textoParaCompartilhar, type DiaObra, type FotoDia,
} from "@/react-app/utils/diarioObra";
import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { prepararFoto } from "@/react-app/utils/imagem";
import { gerarPdfRelatorio } from "@/react-app/utils/pdfRelatorioFotografico";
import { podeAcessar } from "@/react-app/utils/sessao";

const primario = "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50";
const secundario = "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50";
const LAYOUT_PDF = "R2L";
const MAX_DIAS_VIDEO = 366;

const mensagem = (e: unknown, padrao: string) => (e instanceof ApiError || e instanceof Error) && e.message ? e.message : padrao;

const baixar = (blob: Blob, nome: string) => baixarArquivo(new File([blob], nome, { type: blob.type }));

/** Compartilhar com um toque: o arquivo pelo compartilhar do aparelho (WhatsApp incluso); sem isso, baixa e abre o WhatsApp. */
async function compartilhar(blob: Blob, nome: string, texto: string) {
  const arquivo = new File([blob], nome, { type: blob.type });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [arquivo] })) {
    try { await navigator.share({ files: [arquivo], title: nome, text: texto }); } catch { /* cancelado */ }
    return;
  }
  baixar(blob, nome);
  window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} (arquivo ${nome} baixado no aparelho)`)}`, "_blank", "noopener");
}

/**
 * FUNC-09: Diário de obra. Cada dia da obra tem fotos com legenda; fechar o dia gera o PDF no padrão do
 * Relatório fotográfico e trava o dia. Em "Período", escolha os dias para um PDF único ou um vídeo de evolução.
 */
export default function DiarioObra() {
  const { usuario } = useAuth();
  const { obra } = useObra();
  const podeEditar = podeAcessar(usuario?.permissoes, "DIARIO_OBRA", "ESCRITA");
  const admin = podeAcessar(usuario?.permissoes, "DIARIO_OBRA", "ADMIN");
  const hoje = hojeSaoPaulo();

  const [aba, setAba] = useState<"dias" | "periodo">("dias");
  const [dias, setDias] = useState<DiaObra[] | null>(null);
  const [aberto, setAberto] = useState<DiaObra | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [outroDia, setOutroDia] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    if (!obra) return;
    setErro(null);
    try { setDias(await servico.listar()); } catch (e) { setErro(mensagem(e, "Não foi possível carregar o diário.")); setDias([]); }
  }, [obra]);
  useEffect(() => { setAberto(null); setDias(null); void carregar(); }, [carregar]);

  const abrirDia = async (dtDia?: string) => {
    setErro(null);
    try { setAberto(await servico.abrirDia(dtDia)); setOutroDia(null); } catch (e) { setErro(mensagem(e, "Não foi possível abrir o dia.")); }
  };
  const verDia = async (d: DiaObra) => {
    try { setAberto(await servico.abrir(d.id)); } catch (e) { setErro(mensagem(e, "Não foi possível abrir o dia.")); }
  };

  if (!obra) {
    return (
      <div className="mx-auto max-w-5xl">
        <CabecalhoPagina icone={BookOpen} titulo="Diário de obras" subtitulo="Fotos do dia com legenda, PDF automático e vídeo da evolução" />
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600">Escolha a obra no topo da tela para ver o diário dela.</p>
      </div>
    );
  }

  if (aberto) {
    return (
      <div className="mx-auto max-w-5xl">
        <TelaDoDia dia={aberto} obra={obra.nmObra} nomeUsuario={usuario?.nome ?? null} idUsuario={usuario?.id}
          podeEditar={podeEditar} admin={admin} onMudou={setAberto} onVoltar={() => { setAberto(null); void carregar(); }} />
      </div>
    );
  }

  const registrouHoje = dias?.some(d => d.dtDia === hoje);

  return (
    <div className="mx-auto max-w-5xl">
      <CabecalhoPagina icone={BookOpen} titulo="Diário de obras" subtitulo={`${obra.nmObra}: fotos do dia com legenda, PDF automático e vídeo da evolução`}
        acoes={podeEditar && (
          <>
            <button type="button" className={primario} onClick={() => void abrirDia()}><Camera className="h-4 w-4" />{registrouHoje ? "Abrir hoje" : "Registrar hoje"}</button>
            <button type="button" className={secundario} onClick={() => setOutroDia(somarDias(hoje, -1))}>Outro dia</button>
          </>
        )} />

      <nav className="mb-4 flex gap-2" aria-label="Visões" data-tutorial="diario-abas">
        {([["dias", "Dias"], ["periodo", "Período: PDF e vídeo"]] as const).map(([v, r]) => (
          <button key={v} type="button" onClick={() => setAba(v)} aria-current={aba === v ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold ${aba === v ? "bg-slate-900 text-white" : "bg-white text-slate-600 shadow-sm hover:bg-slate-50"}`}>{r}</button>
        ))}
      </nav>

      {erro && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      {aba === "dias" ? (
        dias === null ? (
          <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Carregando…</p>
        ) : dias.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-bold text-slate-700">Nenhum dia registrado nesta obra</p>
            <p className="mt-1 text-sm text-slate-500">{podeEditar ? "Toque em \"Registrar hoje\" e tire as fotos do dia." : "Quando a equipe registrar, os dias aparecem aqui."}</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Dias do diário">
            {dias.map(d => (
              <li key={d.id}>
                <button type="button" onClick={() => void verDia(d)} className="flex w-full gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-blue-300">
                  {d.idFotoCapa ? (
                    <ImagemAutenticada chave={`diario-foto:${d.idFotoCapa}`} carregar={() => servico.imagem(d.idFotoCapa!)} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  ) : <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400"><Camera className="h-5 w-5" /></span>}
                  <span className="min-w-0">
                    <span className="block font-bold capitalize text-slate-800">{rotuloDia(d.dtDia)}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">{d.qtFotos ?? 0} foto{d.qtFotos === 1 ? "" : "s"}{d.nmCriacao ? ` · ${d.nmCriacao}` : ""}</span>
                    <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${d.cdStatus === "FECHADO" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {d.cdStatus === "FECHADO" ? <><Lock className="h-3 w-3" />Fechado{d.temPdf ? " · PDF" : ""}</> : "Aberto"}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )
      ) : (
        <Periodo obra={obra.nmObra} nomeUsuario={usuario?.nome ?? null} hoje={hoje} />
      )}

      {outroDia !== null && (
        <ModalBase titulo="Registrar outro dia" onFechar={() => setOutroDia(null)} largura="max-w-sm">
          <label className="block text-sm font-semibold text-slate-700">Dia
            <input type="date" value={outroDia} max={hoje} onChange={e => setOutroDia(e.target.value)} className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3" />
          </label>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={secundario} onClick={() => setOutroDia(null)}>Cancelar</button>
            <button type="button" className={primario} disabled={!outroDia || outroDia > hoje} onClick={() => void abrirDia(outroDia)}>Abrir {outroDia ? dataBr(outroDia) : "dia"}</button>
          </div>
        </ModalBase>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ um dia

function TelaDoDia({ dia, obra, nomeUsuario, idUsuario, podeEditar, admin, onMudou, onVoltar }: {
  dia: DiaObra; obra: string; nomeUsuario: string | null; idUsuario?: number; podeEditar: boolean; admin: boolean;
  onMudou: (d: DiaObra) => void; onVoltar: () => void;
}) {
  const [resumo, setResumo] = useState(dia.txResumo ?? "");
  const [enviando, setEnviando] = useState<{ feitas: number; total: number } | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [previa, setPrevia] = useState<Uint8Array | null>(null);
  const [apagando, setApagando] = useState(false);
  const galeria = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const editavel = podeEditar && dia.cdStatus === "ABERTO";
  const fotos = dia.fotos ?? [];
  const nomePdf = nomeDoArquivo(obra, dia.dtDia, null, "pdf");

  useEffect(() => { setResumo(dia.txResumo ?? ""); }, [dia.id, dia.txResumo]);

  const recarregar = async () => onMudou(await servico.abrir(dia.id));

  const salvarResumo = async () => {
    if ((dia.txResumo ?? "") === resumo.trim()) return;
    try { onMudou(await servico.alterarResumo(dia.id, resumo.trim() || null)); } catch (e) { setErro(mensagem(e, "Não foi possível salvar o resumo.")); }
  };

  const enviar = async (lista: FileList | null) => {
    if (!lista?.length) return;
    setErro(null);
    const arquivos = [...lista];
    setEnviando({ feitas: 0, total: arquivos.length });
    let falhas = 0;
    for (const [i, a] of arquivos.entries()) {
      try {
        const p = await prepararFoto(a);
        await servico.adicionarFoto(dia.id, p.imagem, p.nome, null);
      } catch (e) { falhas++; setErro(mensagem(e, "Uma foto não foi enviada.")); }
      setEnviando({ feitas: i + 1, total: arquivos.length });
    }
    setEnviando(null);
    if (falhas) setErro(`${falhas} foto${falhas > 1 ? "s não foram enviadas" : " não foi enviada"}. Tente de novo.`);
    await recarregar();
  };

  const legenda = async (f: FotoDia, texto: string) => {
    if ((f.txLegenda ?? "") === texto.trim()) return;
    try { await servico.alterarFoto(f.id, texto.trim() || null, f.nrOrdem); await recarregar(); } catch (e) { setErro(mensagem(e, "Não foi possível salvar a legenda.")); }
  };
  const apagarFoto = async (f: FotoDia) => {
    try { await servico.excluirFoto(f.id); await recarregar(); } catch (e) { setErro(mensagem(e, "Não foi possível apagar a foto.")); }
  };

  const gerarPdf = async (d: DiaObra) => gerarPdfRelatorio(
    { titulo: "Diário de obra", local: obra, data: dataBr(d.dtDia), fase: null, autor: nomeUsuario, modelo: null },
    itensDoPdf([d]), LAYOUT_PDF, async id => new Uint8Array(await (await servico.imagem(id)).arrayBuffer()), { feitoPor: nomeUsuario },
  );

  const fechar = async () => {
    setOcupado("fechar"); setErro(null);
    try {
      await salvarResumo();
      const atual = await servico.abrir(dia.id);
      const bytes = await gerarPdf(atual);
      onMudou(await servico.fechar(dia.id, bytes, nomePdf));
    } catch (e) { setErro(mensagem(e, "Não foi possível fechar o dia.")); } finally { setOcupado(null); }
  };
  const pdfDoServidor = async () => new Blob([await (await servico.pdf(dia.id)).arrayBuffer()], { type: "application/pdf" });
  const acaoPdf = async (qual: "ver" | "baixar" | "compartilhar") => {
    setOcupado(qual); setErro(null);
    try {
      const blob = await pdfDoServidor();
      if (qual === "ver") setPrevia(new Uint8Array(await blob.arrayBuffer()));
      else if (qual === "baixar") baixar(blob, nomePdf);
      else await compartilhar(blob, nomePdf, textoParaCompartilhar(obra, dia.dtDia, null, "PDF"));
    } catch (e) { setErro(mensagem(e, "Não foi possível abrir o PDF.")); } finally { setOcupado(null); }
  };
  const previaAberta = async () => {
    setOcupado("ver"); setErro(null);
    try { setPrevia(await gerarPdf(await servico.abrir(dia.id))); } catch (e) { setErro(mensagem(e, "Não foi possível gerar a prévia.")); } finally { setOcupado(null); }
  };
  const reabrir = async () => {
    setOcupado("reabrir");
    try { onMudou(await servico.reabrir(dia.id)); } catch (e) { setErro(mensagem(e, "Não foi possível reabrir o dia.")); } finally { setOcupado(null); }
  };
  const apagarDia = async () => {
    try { await servico.excluir(dia.id); onVoltar(); } catch (e) { setErro(mensagem(e, "Não foi possível apagar o dia.")); setApagando(false); }
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={onVoltar} className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"><ArrowLeft className="h-4 w-4" />Diário</button>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black capitalize tracking-tight text-slate-800">{rotuloDia(dia.dtDia)}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {obra} · {fotos.length} foto{fotos.length === 1 ? "" : "s"}
            {dia.cdStatus === "FECHADO" ? ` · fechado${dia.nmFechamento ? ` por ${dia.nmFechamento}` : ""}` : " · aberto"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {dia.cdStatus === "FECHADO" ? (
            <>
              <button type="button" className={secundario} disabled={!!ocupado} onClick={() => void acaoPdf("ver")}><Eye className="h-4 w-4" />Ver PDF</button>
              <button type="button" className={secundario} disabled={!!ocupado} onClick={() => void acaoPdf("baixar")}><Download className="h-4 w-4" />Baixar</button>
              <button type="button" className={primario} disabled={!!ocupado} onClick={() => void acaoPdf("compartilhar")}><Share2 className="h-4 w-4" />Compartilhar</button>
              {admin && <button type="button" className={secundario} disabled={!!ocupado} onClick={() => void reabrir()}><Unlock className="h-4 w-4" />Reabrir</button>}
            </>
          ) : (
            <>
              {fotos.length > 0 && <button type="button" className={secundario} disabled={!!ocupado} onClick={() => void previaAberta()}><Eye className="h-4 w-4" />Prévia do PDF</button>}
              {editavel && (
                <button type="button" className={primario} disabled={!!ocupado || fotos.length === 0} onClick={() => void fechar()} title={fotos.length ? "" : "Registre ao menos uma foto"}>
                  {ocupado === "fechar" ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}Fechar o dia e gerar PDF
                </button>
              )}
            </>
          )}
        </div>
      </header>

      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      <label className="block rounded-2xl border border-slate-200 bg-white p-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">O que aconteceu no dia</span>
        <textarea value={resumo} onChange={e => setResumo(e.target.value)} onBlur={() => void salvarResumo()} disabled={!editavel} maxLength={2000} rows={3}
          placeholder={editavel ? "Ex.: Concretagem da laje do 5º pavimento, chegada do aço da torre B…" : ""}
          className="mt-1 w-full resize-y rounded-lg border-0 p-0 text-sm text-slate-800 outline-none focus:ring-0 disabled:bg-transparent" aria-label="Resumo do dia" />
      </label>

      {editavel && (
        <div className="flex flex-wrap gap-2">
          <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={e => { void enviar(e.target.files); e.target.value = ""; }} aria-label="Tirar foto" />
          <input ref={galeria} type="file" accept="image/jpeg,image/png" multiple className="hidden" onChange={e => { void enviar(e.target.files); e.target.value = ""; }} aria-label="Enviar fotos" data-enviar-fotos />
          <button type="button" className={primario} disabled={!!enviando} onClick={() => camera.current?.click()}><Camera className="h-4 w-4" />Tirar foto</button>
          <button type="button" className={secundario} disabled={!!enviando} onClick={() => galeria.current?.click()}><ImagePlus className="h-4 w-4" />Enviar fotos</button>
          {enviando && <span role="status" className="inline-flex items-center gap-2 text-sm text-slate-600"><Loader2 className="h-4 w-4 animate-spin" />Enviando {enviando.feitas}/{enviando.total}…</span>}
        </div>
      )}

      {fotos.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">{editavel ? "Tire ou envie as fotos do dia; cada uma pode ter a legenda do que aconteceu." : "Sem fotos neste dia."}</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Fotos do dia">
          {fotos.map(f => (
            <li key={f.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white" data-foto={f.id}>
              <ImagemAutenticada chave={`diario-foto:${f.id}:${f.idImagem ?? ""}`} carregar={() => servico.imagem(f.id)} alt={f.txLegenda ?? "Foto do dia"} className="aspect-[4/3] w-full object-cover" />
              <div className="flex items-start gap-2 p-2">
                {editavel ? (
                  <input defaultValue={f.txLegenda ?? ""} maxLength={300} placeholder="Legenda: o que aconteceu" aria-label={`Legenda da foto ${f.nrOrdem}`}
                    onBlur={e => void legenda(f, e.target.value)} onKeyDown={e => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
                    className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-sm" />
                ) : <p className="min-h-[1.5rem] flex-1 text-sm text-slate-700">{f.txLegenda || <span className="text-slate-400">Sem legenda</span>}</p>}
                {editavel && <button type="button" onClick={() => void apagarFoto(f)} aria-label={`Apagar a foto ${f.nrOrdem}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {editavel && (dia.idUsuarioCriacao === idUsuario || admin) && (
        <button type="button" onClick={() => setApagando(true)} className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 hover:underline"><Trash2 className="h-4 w-4" />Apagar este dia</button>
      )}

      {previa && <PreviaPdf bytes={previa} titulo={nomePdf} onBaixar={() => baixar(new Blob([previa as BlobPart], { type: "application/pdf" }), nomePdf)} onFechar={() => setPrevia(null)} />}
      {apagando && (
        <ModalBase titulo="Apagar o dia" onFechar={() => setApagando(false)} largura="max-w-md">
          <p className="text-sm text-slate-600">Apagar o dia {dataBr(dia.dtDia)} e as {fotos.length} fotos dele? Não dá para desfazer.</p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={secundario} onClick={() => setApagando(false)}>Cancelar</button>
            <button type="button" onClick={() => void apagarDia()} className="inline-flex h-10 items-center rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700">Apagar o dia {dataBr(dia.dtDia)}</button>
          </div>
        </ModalBase>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ período: PDF e vídeo

function Periodo({ obra, nomeUsuario, hoje }: { obra: string; nomeUsuario: string | null; hoje: string }) {
  const [de, setDe] = useState(somarDias(hoje, -29));
  const [ate, setAte] = useState(hoje);
  const [dias, setDias] = useState<DiaObra[] | null>(null);
  const [marcados, setMarcados] = useState<Set<number> | null>(null);
  const [porFoto, setPorFoto] = useState(2);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [previa, setPrevia] = useState<Uint8Array | null>(null);
  const [video, setVideo] = useState<{ url: string; blob: Blob; nome: string } | null>(null);
  const [progresso, setProgresso] = useState<{ feitas: number; total: number } | null>(null);
  const cancelar = useRef<AbortController | null>(null);

  useEffect(() => () => { cancelar.current?.abort(); }, []);
  useEffect(() => () => { if (video) URL.revokeObjectURL(video.url); }, [video]);

  const nDias = diasNoPeriodo(de, ate);
  const buscar = async () => {
    setErro(null); setMarcados(null);
    if (!nDias || nDias > MAX_DIAS_VIDEO) { setErro(`Escolha um período de 1 a ${MAX_DIAS_VIDEO} dias.`); return; }
    setOcupado("buscar");
    try { setDias(await servico.periodo(de, ate)); } catch (e) { setErro(mensagem(e, "Não foi possível buscar os dias.")); } finally { setOcupado(null); }
  };

  const escolhidos = dias ? diasEscolhidos(dias, marcados).filter(d => (d.fotos?.length ?? 0) > 0) : [];
  const totalFotos = escolhidos.reduce((s, d) => s + (d.fotos?.length ?? 0), 0);
  const faixa = escolhidos.length ? [escolhidos[0].dtDia, escolhidos[escolhidos.length - 1].dtDia] as const : [de, ate] as const;

  const alternar = (id: number) => {
    const s = new Set(marcados ?? (dias ?? []).map(d => d.id));
    if (s.has(id)) s.delete(id); else s.add(id);
    setMarcados(s);
  };

  const pdf = async (qual: "ver" | "baixar" | "compartilhar") => {
    setOcupado(`pdf-${qual}`); setErro(null);
    try {
      const bytes = await gerarPdfRelatorio(
        { titulo: "Diário de obra", local: obra, data: `${dataBr(faixa[0])} a ${dataBr(faixa[1])}`, fase: null, autor: nomeUsuario, modelo: null },
        itensDoPdf(escolhidos), LAYOUT_PDF, async id => new Uint8Array(await (await servico.imagem(id)).arrayBuffer()), { feitoPor: nomeUsuario },
      );
      const nome = nomeDoArquivo(obra, faixa[0], faixa[1], "pdf");
      const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
      if (qual === "ver") setPrevia(bytes);
      else if (qual === "baixar") baixar(blob, nome);
      else await compartilhar(blob, nome, textoParaCompartilhar(obra, faixa[0], faixa[1], "PDF"));
    } catch (e) { setErro(mensagem(e, "Não foi possível gerar o PDF.")); } finally { setOcupado(null); }
  };

  const gerarVideo = async () => {
    const quadros = quadrosDoVideo(escolhidos);
    setErro(null); setVideo(null);
    const c = new AbortController();
    cancelar.current = c;
    setProgresso({ feitas: 0, total: quadros.length });
    try {
      const { blob, ext } = await gerarVideoEvolucao(quadros, id => servico.imagem(id), { porFoto, transicao: 0.6, titulo: obra },
        feitas => setProgresso({ feitas, total: quadros.length }), c.signal);
      setVideo({ url: URL.createObjectURL(blob), blob, nome: nomeDoArquivo(obra, faixa[0], faixa[1], ext) });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError")) setErro(mensagem(e, "Não foi possível gerar o vídeo."));
    } finally { setProgresso(null); cancelar.current = null; }
  };

  return (
    <section className="space-y-4" aria-label="Período">
      <div className="flex flex-wrap items-end gap-2 rounded-2xl border border-slate-200 bg-white p-3">
        <label className="text-xs font-semibold text-slate-600">De<input type="date" value={de} max={ate} onChange={e => setDe(e.target.value)} className="mt-1 block h-10 rounded-xl border border-slate-200 px-2 text-sm" /></label>
        <label className="text-xs font-semibold text-slate-600">Até<input type="date" value={ate} max={hoje} onChange={e => setAte(e.target.value)} className="mt-1 block h-10 rounded-xl border border-slate-200 px-2 text-sm" /></label>
        <button type="button" className={primario} disabled={!!ocupado} onClick={() => void buscar()}>{ocupado === "buscar" && <Loader2 className="h-4 w-4 animate-spin" />}Ver dias</button>
        <span className="text-xs text-slate-500">{nDias} dia{nDias === 1 ? "" : "s"}</span>
      </div>

      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      {dias && (dias.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">Nenhum dia registrado nesse período.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <button type="button" className={secundario} onClick={() => setMarcados(null)}>Todos os dias</button>
            <button type="button" className={secundario} onClick={() => setMarcados(new Set())}>Nenhum</button>
            <span className="text-slate-600" data-resumo-periodo>{escolhidos.length} dia{escolhidos.length === 1 ? "" : "s"} com {totalFotos} foto{totalFotos === 1 ? "" : "s"}</span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-label="Dias do período">
            {[...dias].sort((a, b) => a.dtDia.localeCompare(b.dtDia)).map(d => {
              const sel = !marcados || marcados.has(d.id);
              return (
                <li key={d.id}>
                  <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2 ${sel ? "border-blue-300 bg-blue-50/50" : "border-slate-200 bg-white"}`}>
                    <input type="checkbox" checked={sel} onChange={() => alternar(d.id)} className="h-4 w-4" aria-label={`Incluir ${dataBr(d.dtDia)}`} />
                    <span className="min-w-0 text-sm"><span className="font-bold capitalize text-slate-800">{rotuloDia(d.dtDia)}</span><span className="block text-xs text-slate-500">{d.fotos?.length ?? 0} foto{d.fotos?.length === 1 ? "" : "s"}</span></span>
                  </label>
                </li>
              );
            })}
          </ul>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="flex items-center gap-2 font-bold text-slate-800"><FileText className="h-4 w-4 text-blue-600" />PDF dos dias escolhidos</p>
              <p className="mt-1 text-xs text-slate-500">Um PDF no padrão do Relatório fotográfico, com uma seção por dia (resumo e fotos com legenda).</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={secundario} disabled={!totalFotos || !!ocupado} onClick={() => void pdf("ver")}><Eye className="h-4 w-4" />Ver</button>
                <button type="button" className={secundario} disabled={!totalFotos || !!ocupado} onClick={() => void pdf("baixar")}><Download className="h-4 w-4" />Baixar</button>
                <button type="button" className={primario} disabled={!totalFotos || !!ocupado} onClick={() => void pdf("compartilhar")}>
                  {ocupado?.startsWith("pdf") ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}Compartilhar
                </button>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="flex items-center gap-2 font-bold text-slate-800"><Film className="h-4 w-4 text-blue-600" />Vídeo de evolução</p>
              <p className="mt-1 text-xs text-slate-500">As fotos em ordem cronológica, com a data na tela e transição suave. É gerado aqui no aparelho; dá para continuar usando a tela.</p>
              <label className="mt-2 flex items-center gap-2 text-xs font-semibold text-slate-600">Cada foto
                <select value={porFoto} onChange={e => setPorFoto(Number(e.target.value))} className="h-8 rounded-lg border border-slate-200 px-2 text-sm" disabled={!!progresso}>
                  {[1, 1.5, 2, 3].map(s => <option key={s} value={s}>{String(s).replace(".", ",")} s</option>)}
                </select>
                <span className="font-normal text-slate-500">≈ {Math.ceil(totalFotos * porFoto)} s de vídeo</span>
              </label>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {progresso ? (
                  <>
                    <div className="h-2 min-w-[8rem] flex-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Gerando o vídeo" aria-valuenow={progresso.feitas} aria-valuemax={progresso.total}>
                      <div className="h-full bg-blue-600 transition-all" style={{ width: `${(progresso.feitas / Math.max(1, progresso.total)) * 100}%` }} />
                    </div>
                    <span className="text-xs text-slate-600">{progresso.feitas}/{progresso.total}</span>
                    <button type="button" className={secundario} onClick={() => cancelar.current?.abort()}><X className="h-4 w-4" />Cancelar</button>
                  </>
                ) : (
                  <button type="button" className={primario} disabled={!totalFotos || !!ocupado} onClick={() => void gerarVideo()}><Film className="h-4 w-4" />Gerar vídeo</button>
                )}
              </div>
              {video && (
                <div className="mt-3 space-y-2" data-video-pronto>
                  <video src={video.url} controls playsInline className="w-full rounded-xl bg-black" />
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={secundario} onClick={() => baixar(video.blob, video.nome)}><Download className="h-4 w-4" />Baixar</button>
                    <button type="button" className={primario} onClick={() => void compartilhar(video.blob, video.nome, textoParaCompartilhar(obra, faixa[0], faixa[1], "vídeo"))}><Share2 className="h-4 w-4" />Compartilhar</button>
                    <button type="button" className={secundario} onClick={() => setVideo(null)}><RotateCcw className="h-4 w-4" />Gerar outro</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      ))}

      {previa && <PreviaPdf bytes={previa} titulo={nomeDoArquivo(obra, faixa[0], faixa[1], "pdf")} onBaixar={() => baixar(new Blob([previa as BlobPart], { type: "application/pdf" }), nomeDoArquivo(obra, faixa[0], faixa[1], "pdf"))} onFechar={() => setPrevia(null)} />}
    </section>
  );
}

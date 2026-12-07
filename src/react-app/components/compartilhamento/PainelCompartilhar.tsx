import { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, History, Loader2, Search, User, Users, X } from "lucide-react";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import { classeInput } from "@/react-app/components/casamento/Campo";
import {
  compartilhamentoService as servico, type AcessoArquivo, type AlcanceCompartilhamento, type HistoricoCompartilhamento,
  type ItemCompartilhamento, type NivelCompartilhamento, type RecursoCompartilhado,
} from "@/react-app/services/CompartilhamentoService";
import { descreverHistorico, filtrarAlvos, montarAlvos, ordenarAcessos, ROTULO_ALCANCE, type AlvoArquivo } from "@/react-app/utils/compartilhamentoArquivo";

const ICONE: Record<AlcanceCompartilhamento, typeof User> = { USUARIO: User, EQUIPE: Users, OBRA: Building2 };

function mensagemDe(e: unknown, padrao: string): string {
  return e instanceof Error && e.message ? e.message : padrao;
}

function SeletorNivel({ valor, onMudar, desabilitado, rotulo }: { valor: NivelCompartilhamento; onMudar: (n: NivelCompartilhamento) => void; desabilitado?: boolean; rotulo: string }) {
  return (
    <select aria-label={rotulo} value={valor} disabled={desabilitado} onChange={e => onMudar(e.target.value as NivelCompartilhamento)}
      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 disabled:opacity-60">
      <option value="VER">Pode ver</option>
      <option value="EDITAR">Pode editar</option>
    </select>
  );
}

interface Props {
  recurso: RecursoCompartilhado;
  idRecurso: number;
  titulo: string;
  onFechar: () => void;
}

/** Compartilhar um arquivo com pessoas, equipes ou obras e ver quem já tem acesso. */
export default function PainelCompartilhar({ recurso, idRecurso, titulo, onFechar }: Props) {
  const [acesso, setAcesso] = useState<AcessoArquivo | null>(null);
  const [alvos, setAlvos] = useState<AlvoArquivo[] | null>(null);
  const [busca, setBusca] = useState("");
  const [nivelNovo, setNivelNovo] = useState<NivelCompartilhamento>("VER");
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [historico, setHistorico] = useState<HistoricoCompartilhamento[] | null>(null);

  const carregar = useCallback(async () => {
    try {
      const a = await servico.acessos(recurso, idRecurso);
      setAcesso(a);
      if (a.cdMeuNivel === "DONO") setAlvos(montarAlvos(await servico.alvos(recurso), a.idDono));
    } catch (e) { setErro(mensagemDe(e, "Não foi possível carregar quem tem acesso.")); }
  }, [recurso, idRecurso]);

  useEffect(() => { void carregar(); }, [carregar]);

  const dono = acesso?.cdMeuNivel === "DONO";
  const itens = useMemo(() => ordenarAcessos(acesso?.itens ?? []), [acesso]);
  const sugestoes = useMemo(() => (alvos && busca.trim() ? filtrarAlvos(alvos, busca, itens) : []), [alvos, busca, itens]);

  const executar = async (chave: string, acao: () => Promise<AcessoArquivo>) => {
    setOcupado(chave); setErro(null);
    try { setAcesso(await acao()); setHistorico(null); }
    catch (e) { setErro(mensagemDe(e, "Não foi possível salvar. Tente de novo.")); }
    finally { setOcupado(null); }
  };

  const adicionar = (a: AlvoArquivo) => {
    setBusca("");
    void executar(`novo-${a.cdAlcance}-${a.id}`, () => servico.definir(recurso, idRecurso, a.cdAlcance, a.id, nivelNovo));
  };
  const mudar = (i: ItemCompartilhamento, n: NivelCompartilhamento) =>
    void executar(`${i.cdAlcance}-${i.idAlvo}`, () => servico.definir(recurso, idRecurso, i.cdAlcance, i.idAlvo, n));
  const remover = (i: ItemCompartilhamento) =>
    void executar(`${i.cdAlcance}-${i.idAlvo}`, () => servico.remover(recurso, idRecurso, i.cdAlcance, i.idAlvo));

  const abrirHistorico = async () => {
    try { setHistorico(await servico.historico(recurso, idRecurso)); }
    catch (e) { setErro(mensagemDe(e, "Não foi possível abrir o histórico.")); }
  };

  return (
    <ModalBase titulo={`Compartilhar “${titulo}”`} onFechar={onFechar} largura="max-w-lg">
      {!acesso && !erro && <p className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" /> Carregando…</p>}

      {dono && (
        <div className="mb-5">
          <label htmlFor="busca-compartilhar" className="mb-1 block text-sm font-medium text-slate-700">Adicionar pessoa, equipe ou obra</label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="busca-compartilhar" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Digite um nome"
                autoComplete="off" className={`${classeInput} pl-9`} />
            </div>
            <SeletorNivel valor={nivelNovo} onMudar={setNivelNovo} rotulo="Nível de quem você vai adicionar" />
          </div>
          {busca.trim() && (
            <ul className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-slate-200" aria-label="Sugestões">
              {sugestoes.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">Ninguém com esse nome entre as pessoas, equipes e obras que você vê.</li>}
              {sugestoes.map(a => {
                const Icone = ICONE[a.cdAlcance];
                return (
                  <li key={`${a.cdAlcance}-${a.id}`}>
                    <button type="button" onClick={() => adicionar(a)} disabled={ocupado !== null}
                      className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50 disabled:opacity-60">
                      <Icone className="h-4 w-4 shrink-0 text-slate-500" />
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-slate-800">{a.nome}</span>
                        <span className="block truncate text-xs text-slate-500">{a.detalhe}</span></span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {acesso && (
        <section aria-label="Quem tem acesso">
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Quem tem acesso</h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            <li className="flex items-center gap-3 px-3 py-2.5">
              <User className="h-4 w-4 shrink-0 text-slate-500" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{acesso.nmDono ?? "Dono"}</span>
              <span className="text-sm text-slate-500">Dono</span>
            </li>
            {itens.map(i => {
              const Icone = ICONE[i.cdAlcance];
              const chave = `${i.cdAlcance}-${i.idAlvo}`;
              return (
                <li key={chave} className="flex items-center gap-3 px-3 py-2.5">
                  <Icone className="h-4 w-4 shrink-0 text-slate-500" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-slate-800">{i.nmAlvo ?? "Removido"}</span>
                    {i.cdAlcance !== "USUARIO" && (
                      <span className="block text-xs text-slate-500">{ROTULO_ALCANCE[i.cdAlcance]}{i.qtPessoas != null ? ` · ${i.qtPessoas} ${i.qtPessoas === 1 ? "pessoa" : "pessoas"}` : ""}</span>
                    )}
                  </span>
                  {dono ? (
                    <>
                      <SeletorNivel valor={i.cdNivel} onMudar={n => mudar(i, n)} desabilitado={ocupado !== null} rotulo={`Nível de ${i.nmAlvo ?? "acesso"}`} />
                      <button type="button" onClick={() => remover(i)} disabled={ocupado !== null} aria-label={`Tirar o acesso de ${i.nmAlvo ?? "acesso"}`}
                        title="Tirar o acesso" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-60">
                        {ocupado === chave ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
                      </button>
                    </>
                  ) : (
                    <span className="text-sm text-slate-500">{i.cdNivel === "EDITAR" ? "Pode editar" : "Pode ver"}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {itens.length === 0 && <p className="mt-2 text-sm text-slate-500">Só você tem acesso. {dono ? "Busque um nome acima para compartilhar." : ""}</p>}
          {acesso.cdMeuNivel === "DONO" && (
            <p className="mt-3 text-xs text-slate-500">{recurso === "CADERNO"
              ? "Quem pode ver abre e baixa o caderno. Quem pode editar também escreve, desenha e mexe nas páginas."
              : "Quem pode ver abre o arquivo sem mudar nada. Quem pode editar também muda o conteúdo, e o texto de antes fica guardado em Versões."} Renomear, excluir e compartilhar continuam só com você.</p>
          )}
        </section>
      )}

      {erro && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      {dono && (
        <div className="mt-5 border-t border-slate-100 pt-3">
          {historico === null ? (
            <button type="button" onClick={() => void abrirHistorico()} className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline">
              <History className="h-4 w-4" /> Ver histórico de acessos
            </button>
          ) : (
            <section aria-label="Histórico de acessos">
              <h3 className="mb-2 text-sm font-semibold text-slate-700">Histórico de acessos</h3>
              {historico.length === 0 && <p className="text-sm text-slate-500">Nenhuma mudança ainda.</p>}
              <ul className="space-y-1.5">
                {historico.map((h, n) => (
                  <li key={n} className="text-sm text-slate-600">
                    {descreverHistorico(h)}
                    <span className="ml-1 text-xs text-slate-400">{new Date(h.dhRegistro).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </ModalBase>
  );
}

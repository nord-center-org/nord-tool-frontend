import { useMemo, useState } from "react";

import EditorDesign from "@/react-app/components/design/EditorDesign";
import ModalBase from "@/react-app/components/casamento/ModalBase";
import { placaService, type ModeloPlaca, type Placa } from "@/react-app/services/PlacaService";
import { designInicialPlaca, designVazio, FOLHAS } from "@/react-app/utils/design";
import { camposDaObra, carregarImagemPlaca, designDe, enviarImagemPlaca, jsonLivre, modelosLivres } from "@/react-app/components/placas/designPlacaUtil";

/** Placas v3 (FUNC-07): telas do design livre (editor da placa, do modelo e a escolha de onde começar). */
const campoTitulo = "h-9 w-40 rounded-lg border border-slate-200 px-2 text-sm font-semibold sm:w-56";

/** Editor de uma placa livre (cria, edita, salva como modelo). */
export function EditorPlacaLivre({ placa, modelos, obra, editavel, admin, onFechar, onSalvo, onModeloCriado }: {
  placa: Placa; modelos: ModeloPlaca[]; obra: string | null; editavel: boolean; admin: boolean;
  onFechar: () => void; onSalvo: (p: Placa) => void; onModeloCriado: (m: ModeloPlaca) => void;
}) {
  const [titulo, setTitulo] = useState(placa.nmTitulo);
  const campos = useMemo(() => camposDaObra(obra), [obra]);
  return (
    <EditorDesign titulo={titulo || "Placa"} inicial={designDe(placa.valores)} campos={campos} somenteLeitura={!editavel}
      carregarImagem={carregarImagemPlaca} enviarImagem={enviarImagemPlaca} imagensEnviadas={placaService.imagensRecentes} modelos={modelosLivres(modelos)}
      rotuloSalvar="Salvar placa" onFechar={onFechar}
      extraBarra={editavel ? <input value={titulo} onChange={e => setTitulo(e.target.value.slice(0, 120))} aria-label="Título da placa" className={campoTitulo} /> : undefined}
      onSalvar={async d => {
        if (!titulo.trim()) throw new Error("Dê um título à placa.");
        onSalvo(await placaService.alterar(placa.id, { idModelo: placa.idModelo, nmTitulo: titulo.trim(), valores: jsonLivre(d) }));
      }}
      onSalvarComoModelo={admin ? async d => {
        const nome = window.prompt("Nome do modelo:", titulo.trim() || "Placa livre");
        if (!nome?.trim()) return;
        onModeloCriado(await placaService.criarModelo({ nmModelo: nome.trim().slice(0, 80), config: jsonLivre(d) }));
        window.alert(`Modelo “${nome.trim()}” salvo. Ele aparece em “Placa livre” para criar placas novas.`);
      } : undefined} />
  );
}

/** Editor de um modelo livre (só admin). */
export function EditorModeloLivre({ modelo, obra, onFechar, onSalvo }: {
  modelo: ModeloPlaca; obra: string | null; onFechar: () => void; onSalvo: (m: ModeloPlaca) => void;
}) {
  const [nome, setNome] = useState(modelo.nmModelo);
  const [ativo, setAtivo] = useState(modelo.inAtivo);
  const campos = useMemo(() => camposDaObra(obra), [obra]);
  return (
    <EditorDesign titulo={nome || "Modelo"} inicial={designDe(modelo.config)} campos={campos}
      carregarImagem={carregarImagemPlaca} enviarImagem={enviarImagemPlaca} imagensEnviadas={placaService.imagensRecentes}
      rotuloSalvar="Salvar modelo" onFechar={onFechar}
      extraBarra={(
        <>
          <input value={nome} onChange={e => setNome(e.target.value.slice(0, 80))} aria-label="Nome do modelo" className={campoTitulo} />
          <label className="flex items-center gap-1 text-xs font-semibold text-slate-600"><input type="checkbox" checked={ativo} onChange={e => setAtivo(e.target.checked)} />Ativo</label>
        </>
      )}
      onSalvar={async d => {
        if (!nome.trim()) throw new Error("Dê um nome ao modelo.");
        onSalvo(await placaService.alterarModelo(modelo.id, { nmModelo: nome.trim(), config: jsonLivre(d), inAtivo: ativo }));
      }} />
  );
}

/** Escolha do ponto de partida de uma placa livre: modelo salvo, aviso pronto ou folha em branco. */
export function NovaPlacaLivre({ modelos, onFechar, onCriada }: { modelos: ModeloPlaca[]; onFechar: () => void; onCriada: (p: Placa) => void }) {
  const livres = modelosLivres(modelos);
  const [titulo, setTitulo] = useState("");
  const [origem, setOrigem] = useState<string>(livres[0] ? `m${livres[0].id}` : "aviso");
  const [folha, setFolha] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  // a placa precisa apontar para um modelo existente; a livre leva o design inteiro nos valores
  const base = modelos.find(m => m.inAtivo) ?? modelos[0];

  const criar = async () => {
    if (!titulo.trim()) { setErro("Dê um título à placa."); return; }
    if (!base) { setErro("Ainda não há modelo de placa. Peça ao administrador para criar um."); return; }
    const modelo = origem.startsWith("m") ? livres.find(m => `m${m.id}` === origem) : null;
    const design = modelo ? modelo.design : origem === "aviso" ? designInicialPlaca() : designVazio(FOLHAS[folha]);
    setOcupado(true); setErro(null);
    try {
      onCriada(await placaService.criar({ idModelo: modelo ? Number(modelo.id) : base.id, nmTitulo: titulo.trim(), valores: jsonLivre(design) }));
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível criar a placa."); setOcupado(false); }
  };

  return (
    <ModalBase titulo="Placa livre" onFechar={onFechar}>
      <h2 className="mb-3 text-lg font-black text-slate-800">Placa livre</h2>
      <label className="block text-sm font-semibold text-slate-700">Título
        <input value={titulo} onChange={e => setTitulo(e.target.value.slice(0, 120))} autoFocus placeholder="Ex.: Atenção: área de içamento" className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3" />
      </label>
      <fieldset className="mt-3 space-y-1.5">
        <legend className="text-sm font-semibold text-slate-700">Começar de</legend>
        {livres.map(m => (
          <label key={m.id} className="flex items-center gap-2 text-sm"><input type="radio" name="origem" checked={origem === `m${m.id}`} onChange={() => setOrigem(`m${m.id}`)} />Modelo “{m.nome}”</label>
        ))}
        <label className="flex items-center gap-2 text-sm"><input type="radio" name="origem" checked={origem === "aviso"} onChange={() => setOrigem("aviso")} />Aviso de obra pronto para mexer</label>
        <label className="flex items-center gap-2 text-sm"><input type="radio" name="origem" checked={origem === "branco"} onChange={() => setOrigem("branco")} />Folha em branco</label>
        {origem === "branco" && (
          <select value={folha} onChange={e => setFolha(Number(e.target.value))} aria-label="Tamanho da folha" className="ml-6 h-9 rounded-lg border border-slate-200 px-2 text-sm">
            {FOLHAS.map((f, i) => <option key={f.nome} value={i}>{f.nome}</option>)}
          </select>
        )}
      </fieldset>
      {erro && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onFechar} className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancelar</button>
        <button type="button" onClick={() => void criar()} disabled={ocupado} className="h-10 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">Criar e abrir o editor</button>
      </div>
    </ModalBase>
  );
}

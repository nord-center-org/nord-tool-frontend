import { CloudUpload, FileUp, Gamepad2, List, MoreHorizontal, Search, SlidersHorizontal, Upload, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { bibliotecaConta, type JogoConta } from "@/react-app/games-player/bibliotecaConta";
import { catalogoIso, type IsoCatalogo } from "@/react-app/games-player/catalogoIso";
import { bibliotecaLocal, type JogoLocal } from "@/react-app/games-player/bibliotecaLocal";

import FichaJogo from "./FichaJogo";
import ArteConsole from "./ArteConsole";
import SalaSnesOnline from "../rede/SalaSnesOnline";
import type { JogoRecente } from "@/react-app/utils/games/jogosRecentes";
import { SNES_ONLINE_HABILITADO, type SessaoSnes } from "../rede/useSessaoSnes";
import { correspondeCapacidadeEmulada, inventarioEmulacao, type OrigemEmulada } from "@/react-app/utils/games/inventarioEmulacao";
import { permiteConexaoImportada, type FiltrosCentral, type Jogo } from "@/react-app/utils/games/catalogo";

import EmulacaoNaoLiberada from "./EmulacaoNaoLiberada";

function MarcaImportado({ compartilhado = false }: { compartilhado?: boolean }) {
  return <span title={compartilhado ? "Jogo importado, compartilhado" : "Jogo importado, neste aparelho"} className="inline-flex shrink-0 items-center gap-1 rounded-md bg-slate-950/80 p-1.5 text-cyan-200"><FileUp size={16} aria-hidden /><span className="sr-only">Jogo importado</span></span>;
}
const tituloDe = (nome: string) => nome.replace(/\.(?:sfc|smc|iso)$/i, "");
type JogoDaNuvem = (JogoConta & { tipo: "snes" }) | (IsoCatalogo & { tipo: "ps2" });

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
  return arquivo ? <ImagemDaCapa arquivo={arquivo} /> : <ArteConsole tipo="snes" />;
}

export default function BibliotecaImportada({ dono, podeEmular, podePublicar, filtros, recentesChaves, filtrosVisuais, jogosNativos, abrirNativo, buscar, renderNativo, limpar, sessaoSnes, fichaInicial, onFecharFicha, onJogarImportado }: { fichaInicial?: string | null; onFecharFicha?: () => void; onJogarImportado?: (jogo: JogoRecente) => void; sessaoSnes: SessaoSnes; dono: string; podeEmular: boolean; podePublicar: boolean; filtros: FiltrosCentral; recentesChaves: ReadonlySet<string>; filtrosVisuais: ReactNode; jogosNativos: Jogo[]; abrirNativo: (id: string) => void; buscar: (texto: string) => void; renderNativo: (jogo: Jogo) => ReactNode; limpar: () => void }) {
  const [jogos, setJogos] = useState<JogoLocal[]>([]);
  const [sincronizados, setSincronizados] = useState<JogoConta[]>([]);
  const [isos, setIsos] = useState<IsoCatalogo[] | null>(null);
  const [envioIso, setEnvioIso] = useState<string | null>(null);
  const [isoIndisponivel, setIsoIndisponivel] = useState(false);
  const [statusConta, setStatusConta] = useState<"carregando" | "pronta" | "indisponivel">("carregando");
  const [operacao, setOperacao] = useState("");
  const [confirmarNuvem, setConfirmarNuvem] = useState<string | null>(null);
  const [progresso, setProgresso] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const [erro, setErro] = useState("");
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const ocupado = useRef(false);
  const menuImportar = useRef<HTMLDetailsElement>(null);
  const dialogoFiltros = useRef<HTMLDialogElement>(null);
  const idFiltros = useId();
  const [origem, setOrigem] = useState<"" | "nativo" | "catalogo" | "local">("");
  const filtrosAtivos = Object.entries(filtros).filter(([chave, valor]) => chave !== "busca" && Boolean(valor)).length + Number(!!origem);
  const [ordem, setOrdem] = useState<"az" | "za" | "plataforma">("az");
  const [listaCelular, setListaCelular] = useState(false);
  const [ficha, setFicha] = useState<string | null>(fichaInicial ?? null);
  const [locaisCarregados, setLocaisCarregados] = useState(false);
  const [edicao, setEdicao] = useState<{ id: string; tipo: "snes" | "ps2" | "local"; nome: string } | null>(null);
  const arquivoPublicoInput = useRef<HTMLInputElement>(null);
  const [pendente, setPendente] = useState<File | null>(null);
  const isoSomenteLocal = pendente !== null && /\.iso$/i.test(pendente.name) && isos === null;
  const [direitos, setDireitos] = useState(false);
  const isoInput = useRef<HTMLInputElement>(null);
  const jogoParaIso = useRef<string | null>(null);
  const capaInput = useRef<HTMLInputElement>(null);
  const capaCatalogoInput = useRef<HTMLInputElement>(null);
  const jogoParaCapa = useRef<string | null>(null);
  const editandoCapa = useRef<string | null>(null);

  useEffect(() => {
    if (!podeEmular || !dono) return;
    let ativo = true;
    void bibliotecaLocal().then(s => s.listar(dono)).then(
      itens => { if (ativo) { setJogos(itens); setLocaisCarregados(true); } },
      () => { if (ativo) setErro("O armazenamento da biblioteca não está disponível neste navegador."); },
    );
    return () => { ativo = false; };
  }, [dono, podeEmular]);

  useEffect(() => {
    if (!podeEmular || !dono) return;
    let ativo = true;
    const ct = new AbortController();
    void catalogoIso.listar(ct.signal).then(itens => {
      if (ativo) { setIsos(itens); setIsoIndisponivel(itens === null); }
    }).catch(() => { if (ativo) setIsoIndisponivel(true); });
    void bibliotecaConta.listar(ct.signal).then(itens => {
      if (ativo) { setSincronizados(itens ?? []); setStatusConta("pronta"); }
    }).catch(() => { if (ativo) setStatusConta("indisponivel"); });
    return () => { ativo = false; ct.abort(); };
  }, [dono, podeEmular]);

  async function operacaoConta(rotulo: string, f: () => Promise<void>) {
    if (ocupado.current) return;
    ocupado.current = true;
    setOperacao(rotulo); setErro(""); setAviso("");
    try { await f(); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível usar a catálogo compartilhado."); }
    finally { ocupado.current = false; setOperacao(""); setProgresso(null); }
  }

  function publicar() {
    if (!podePublicar || !pendente || !direitos || isoSomenteLocal) return;
    const arquivo = pendente;
    void operacaoConta("Publicando no catálogo…", async () => {
      if (/\.iso$/i.test(arquivo.name)) {
        if (!isos) return;
        const jogo = await catalogoIso.enviar(arquivo, setProgresso, setEnvioIso);
        setIsos(atuais => [jogo, ...(atuais ?? []).filter(x => x.id !== jogo.id)]);
        setEnvioIso(null);
      } else {
        const jogo = await bibliotecaConta.salvar(arquivo);
        setSincronizados(atuais => [jogo, ...atuais.filter(x => x.id !== jogo.id)]);
      }
      setPendente(null);
      setDireitos(false);
      setAviso("Jogo disponível no catálogo para todos os usuários do Nord Games.");
    });
  }

  function jogarDaConta(jogo: IsoCatalogo & { tipo: "ps2" }) {
    void operacaoConta("Preparando o jogo neste aparelho…", async () => {
      const local = await catalogoIso.preparar(dono, jogo, setProgresso);
      onJogarImportado?.({ chave: "catalogo-" + jogo.id, nome: tituloDe(jogo.nome), tipo: "ps2" });
      window.location.assign("/games-player/"+local.tipo+"/index.html?jogo="+encodeURIComponent(local.id));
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

  function trocarIso(id: string, arquivo: File) {
    void operacaoConta("Trocando a ISO…", async () => {
      const item = await (await bibliotecaLocal()).trocarIso(dono, id, arquivo, setProgresso);
      setJogos(atuais => atuais.map(j => j.id === item.id ? item : j));
      setAviso("ISO trocada neste aparelho. Nome e capa mantidos.");
    });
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

  const normalizar = (texto: string) => texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase();
  const busca = normalizar(filtros.busca);
  const infoEmulacao = (tipo: "snes" | "ps2", origem: OrigemEmulada) => inventarioEmulacao(tipo, origem, SNES_ONLINE_HABILITADO);
  const corresponde = (nome: string, tipo: "snes" | "ps2", chave: string, compartilhado: boolean) => permiteConexaoImportada(tipo, compartilhado, filtros.conexao) && (!filtros.soRecentes || recentesChaves.has(chave)) && (!filtros.plataforma || filtros.plataforma === tipo) && !filtros.soFavoritos && !filtros.categoria && !filtros.dimensao &&
    correspondeCapacidadeEmulada(infoEmulacao(tipo, compartilhado ? "catalogo" : "local"), filtros.jogadores, filtros.soDisponiveis) && normalizar(nome + (tipo === "ps2" ? " PS2 PlayStation 2" : " SNES Super Nintendo")).includes(busca);
  const comuns: JogoDaNuvem[] = [
    ...sincronizados.map(jogo => ({ ...jogo, tipo: "snes" as const })),
    ...(isos ?? []).map(jogo => ({ ...jogo, tipo: "ps2" as const })),
  ];
  const visiveisCompartilhados = comuns.filter(jogo => corresponde(jogo.nome, jogo.tipo,"catalogo-"+jogo.id,true));
  const idsCompartilhados = new Set(comuns.map(jogo => jogo.id));
  const visiveisLocais = jogos.filter(jogo => (!jogo.idConta || !idsCompartilhados.has(jogo.idConta)) && corresponde(jogo.titulo ?? jogo.nome, jogo.tipo,"local-"+jogo.id,false));
  const nomes = [
    ...jogosNativos.map(jogo => ({ chave: "nativo-"+jogo.id, nome: jogo.nome, origem: "nativo" as const, plataforma: 0, jogo })),
    ...visiveisCompartilhados.map(jogo => ({ chave: "catalogo-"+jogo.id, nome: tituloDe(jogo.nome), origem: "catalogo" as const, plataforma: jogo.tipo === "snes" ? 1 : 2, jogo })),
    ...visiveisLocais.map(jogo => ({ chave: "local-"+jogo.id, nome: jogo.titulo ?? tituloDe(jogo.nome), origem: "local" as const, plataforma: jogo.tipo === "snes" ? 1 : 2, jogo })),
  ].filter(item => !origem || item.origem === origem).sort((a, b) => {
    if(filtros.soRecentes){const chaves=[...recentesChaves];return chaves.indexOf(a.chave)-chaves.indexOf(b.chave);}
    if (ordem === "plataforma" && a.plataforma !== b.plataforma) return a.plataforma - b.plataforma;
    const nome = a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base", numeric: true });
    return (ordem === "za" ? -nome : nome) || a.chave.localeCompare(b.chave);
  });
  const quantidade = nomes.length;
  const fichaNuvem = comuns.find(j => "catalogo-" + j.id === ficha);
  const fichaLocal = jogos.find(j => "local-" + j.id === ficha);
  const jogoDaFicha = fichaNuvem ?? fichaLocal;
  const snesOnline = dono && fichaNuvem?.tipo === "snes" ? fichaNuvem : null;
  const infoFicha = jogoDaFicha ? infoEmulacao(jogoDaFicha.tipo, fichaNuvem ? "catalogo" : "local") : null;
  function abrirFicha(chave: string) {
    if (chave.startsWith("nativo-")) abrirNativo(chave.slice("nativo-".length));
    else { setErro(""); setFicha(chave); setEdicao(null); }
  }
  function renomear(jogo: NonNullable<typeof edicao>, nome: string) {
    if (!podePublicar || !nome.trim()) return;
    void operacaoConta("Atualizando o nome.", async () => {
      if (jogo.tipo === "local") {
        const item = await (await bibliotecaLocal()).renomear(dono, jogo.id, nome.trim());
        setJogos(atuais => atuais.map(j => j.id === item.id ? item : j));
        setEdicao(null);
        setAviso("Nome atualizado neste aparelho.");
        return;
      }
      if (jogo.tipo === "snes") {
        const item = await bibliotecaConta.renomear(jogo.id, nome.trim());
        if (!item?.id) throw new Error("O catálogo não confirmou o nome.");
        setSincronizados(atuais => atuais.map(j => j.id === item.id ? item : j));
      } else {
        const item = await catalogoIso.renomear(jogo.id, nome.trim());
        if (!item?.id) throw new Error("O catálogo não confirmou o nome.");
        setIsos(atuais => atuais?.map(j => j.id === item.id ? item : j) ?? null);
      }
      setEdicao(null);
      setAviso("Nome atualizado no catálogo.");
    });
  }
  function selecionarArquivo(campo: HTMLInputElement | null) {
    if (menuImportar.current) menuImportar.current.open = false;
    campo?.click();
  }
  function renderCatalogo(jogo: JogoDaNuvem) {
        const titulo = tituloDe(jogo.nome);
        return <li key={"catalogo-"+jogo.id} data-biblioteca-chave={"catalogo-"+jogo.id} className="relative self-start">
          <button type="button" disabled={!!operacao || progresso !== null} aria-label={"Ver " + titulo} onClick={() => abrirFicha("catalogo-"+jogo.id)}
            className="relative isolate flex aspect-[3/4] w-full flex-col justify-between gap-2 overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-800 via-slate-950 to-violet-900 p-3 text-left text-white ring-1 ring-white/15 hover:ring-2 hover:ring-cyan-300 disabled:opacity-50">
            {jogo.tipo === "snes" ? <CapaDoCatalogo key={jogo.revisaoCapa} id={jogo.id} revisao={jogo.revisaoCapa} /> : <ArteConsole tipo="ps2" />}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-black/40" />
            <span className="relative flex items-center justify-between gap-2"><span className="rounded-md bg-black/65 px-1.5 py-1 text-xs font-bold text-cyan-100">{jogo.tipo === "snes" ? "SNES" : "PS2"}</span><MarcaImportado compartilhado /></span>
            <div className="relative min-w-0"><span className="mb-1 inline-block rounded bg-black/75 px-1.5 py-1 text-[10px] font-bold text-cyan-100">{infoEmulacao(jogo.tipo, "catalogo").selo}</span>{jogo.tipo === "ps2" && <span className="mb-1 block w-fit rounded bg-black/75 px-1.5 py-1 text-[10px] font-bold text-amber-100">{infoEmulacao(jogo.tipo, "catalogo").statusOnline}</span>}<strong title={jogo.nome} className={"relative line-clamp-3 break-words text-base font-black uppercase leading-tight text-white sm:text-xl "+(podePublicar ? "pr-8" : "")}>{titulo}</strong></div>
          </button>
          {podePublicar && <details className="absolute bottom-2 right-2 z-10 open:z-30">
            <summary className="flex cursor-pointer list-none rounded-lg bg-slate-950/90 p-1.5 text-white ring-1 ring-white/25 [&::-webkit-details-marker]:hidden" aria-label={"Opções de "+titulo}><MoreHorizontal size={17} aria-hidden /></summary>
            <div className="absolute bottom-full right-0 mb-1 grid w-44 gap-1 rounded-lg border border-white/20 bg-slate-950 p-2 text-xs text-white shadow-xl">
               <button type="button" onClick={() => { abrirFicha("catalogo-"+jogo.id); setEdicao({ id: jogo.id, tipo: jogo.tipo, nome: titulo }); }} className="rounded-md p-1.5 text-left hover:bg-white/10">Alterar nome</button>
               {jogo.tipo === "snes" && (confirmarNuvem === jogo.id ? <><button type="button" disabled={!!operacao} onClick={() => removerDaConta(jogo)} className="rounded-md p-1.5 text-left text-rose-200 hover:bg-white/10">Confirmar retirada</button><button type="button" onClick={() => setConfirmarNuvem(null)} className="rounded-md p-1.5 text-left hover:bg-white/10">Cancelar</button></> : <>
                 <button type="button" disabled={!!operacao} onClick={() => { jogoParaCapa.current = jogo.id; capaCatalogoInput.current?.click(); }} className="rounded-md p-1.5 text-left hover:bg-white/10">Colocar ou trocar capa</button>
                 <button type="button" onClick={() => setConfirmarNuvem(jogo.id)} className="rounded-md p-1.5 text-left text-rose-200 hover:bg-white/10">Retirar do catálogo</button>
               </>)}
            </div>
          </details>}
        </li>;
  }
  function renderLocal(j: JogoLocal) {
        const titulo = j.titulo ?? tituloDe(j.nome);
        return <li key={"local-"+j.id} data-biblioteca-chave={"local-"+j.id} className="relative self-start">
          <button type="button" onClick={() => abrirFicha("local-"+j.id)} aria-label={"Ver "+titulo}
            className={"relative isolate flex aspect-[3/4] w-full flex-col justify-between gap-2 overflow-hidden rounded-2xl bg-gradient-to-br p-3 text-left text-white ring-1 ring-white/15 hover:ring-2 hover:ring-cyan-300 "+(j.tipo === "ps2" ? "from-indigo-800 via-slate-950 to-blue-900" : "from-fuchsia-700 via-slate-950 to-violet-900")}>
            {j.capa ? <ImagemDaCapa arquivo={j.capa} /> : <ArteConsole tipo={j.tipo} />}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-transparent to-black/40" />
            <span className="relative flex items-center justify-between gap-2"><span className="rounded-md bg-black/65 px-1.5 py-1 text-xs font-bold text-cyan-100">{j.tipo === "snes" ? "SNES" : "PS2"}</span><MarcaImportado /></span>
            <div className="relative min-w-0"><span className="mb-1 inline-block rounded bg-black/75 px-1.5 py-1 text-[10px] font-bold text-cyan-100">{infoEmulacao(j.tipo, "local").selo}</span>{j.tipo === "ps2" && <span className="mb-1 block w-fit rounded bg-black/75 px-1.5 py-1 text-[10px] font-bold text-amber-100">{infoEmulacao(j.tipo, "local").statusOnline}</span>}<strong title={j.nome} className="relative line-clamp-3 break-words pr-8 text-base font-black uppercase leading-tight text-white sm:text-xl">{titulo}</strong></div>
          </button>
          <details className="absolute bottom-2 right-2 z-10 open:z-30">
            <summary className="flex cursor-pointer list-none rounded-lg bg-slate-950/90 p-1.5 text-white ring-1 ring-white/25 [&::-webkit-details-marker]:hidden" aria-label={"Opções de "+titulo}><MoreHorizontal size={17} aria-hidden /></summary>
            <div className="absolute bottom-full right-0 mb-1 grid w-44 gap-1 rounded-lg border border-white/20 bg-slate-950 p-2 text-xs text-white shadow-xl">
              <p className="px-1.5 text-white/60">Neste aparelho · {bytesHumanos(j.bytes)}</p>
              {confirmar === j.id ? <><button type="button" onClick={() => void remover(j)} className="rounded-md p-1.5 text-left text-rose-200 hover:bg-white/10">Remover cópia</button><button type="button" onClick={() => setConfirmar(null)} className="rounded-md p-1.5 text-left hover:bg-white/10">Cancelar</button></> : <>
                {podePublicar && !j.idConta && <button type="button" onClick={() => { abrirFicha("local-"+j.id); setEdicao({ id: j.id, tipo: "local", nome: titulo }); }} className="rounded-md p-1.5 text-left hover:bg-white/10">Alterar nome</button>}
                {j.tipo === "ps2" && !j.idConta && <button type="button" disabled={!!operacao || progresso !== null} onClick={e => { jogoParaIso.current = j.id; const menu = e.currentTarget.closest("details"); if (menu) menu.open = false; isoInput.current?.click(); }} className="rounded-md p-1.5 text-left hover:bg-white/10 disabled:opacity-50">Trocar ISO</button>}
                <button type="button" onClick={() => { editandoCapa.current = j.id; capaInput.current?.click(); }} className="rounded-md p-1.5 text-left hover:bg-white/10">Alterar capa</button>
                <button type="button" onClick={() => setConfirmar(j.id)} className="rounded-md p-1.5 text-left text-rose-200 hover:bg-white/10">Remover</button>
              </>}
            </div>
          </details>
        </li>;
  }
  return <div className="ng-bib-fixa">
    <div className="ng-bib-cabeca flex flex-wrap items-center justify-between gap-3">
      <div><h2 id="games-biblioteca" className="text-xl font-black text-white">Biblioteca de jogos</h2>
        <p className="text-sm text-white/65" aria-live="polite">{quantidade} {quantidade === 1 ? "jogo" : "jogos"}</p></div>
      {podeEmular && (podePublicar ? <details ref={menuImportar} className="relative z-20">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 font-black text-slate-950 [&::-webkit-details-marker]:hidden"><Upload size={18} aria-hidden /> Importar jogo</summary>
        <div className="absolute right-0 top-full mt-2 grid min-w-56 gap-1 rounded-xl border border-white/20 bg-slate-950 p-2 text-sm text-white shadow-xl">
          <button type="button" disabled={!!operacao || progresso !== null || (statusConta !== "pronta" && !isos)} onClick={() => selecionarArquivo(arquivoPublicoInput.current)} className="flex items-center gap-2 rounded-lg p-2 text-left hover:bg-white/15 disabled:opacity-40"><CloudUpload size={16} aria-hidden /> Publicar para todos</button>
          <button type="button" disabled={!!operacao || progresso !== null} onClick={() => selecionarArquivo(input.current)} className="rounded-lg p-2 text-left hover:bg-white/15 disabled:opacity-40">Importar só neste aparelho</button>
        </div>
      </details> : <button type="button" disabled={!dono || !!operacao || progresso !== null} onClick={() => selecionarArquivo(input.current)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-cyan-300 px-4 py-2 font-black text-slate-950 disabled:opacity-50"><Upload size={18} aria-hidden /> Importar jogo</button>)}
    </div>
    <div className="ng-bib-avisos">
    {!podeEmular && <EmulacaoNaoLiberada />}
    {podeEmular && podePublicar && <>
        <input ref={arquivoPublicoInput} type="file" hidden aria-label="Cartucho para o catálogo" accept={isos ? ".sfc,.smc,.iso" : ".sfc,.smc"} onChange={e => { setPendente(e.target.files?.[0] ?? null); setDireitos(false); e.target.value = ""; }} />
        <input ref={capaCatalogoInput} type="file" hidden aria-label="Imagem da capa do catálogo" accept="image/png,image/jpeg,image/webp" onChange={e => { const imagem = e.target.files?.[0], id = jogoParaCapa.current; e.target.value = ""; jogoParaCapa.current = null; if (imagem && id) capaDoCatalogo(id, imagem); }} />
        {isoSomenteLocal && pendente ? <div className="space-y-2 rounded-lg bg-white/10 p-3 text-sm text-white">
          <p><strong>{pendente.name}</strong> pode ser jogado neste aparelho. O catálogo compartilhado de PS2 está indisponível.</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={!!operacao || progresso !== null} onClick={() => {
              const arquivo = pendente;
              setPendente(null); setDireitos(false);
              void importar(arquivo);
            }} className="rounded-md bg-cyan-300 px-3 py-2 font-bold text-slate-950 disabled:opacity-40">Importar só neste aparelho</button>
            <button type="button" onClick={() => { setPendente(null); setDireitos(false); }}>Cancelar</button>
          </div>
        </div> : pendente && <div className="space-y-2 rounded-lg bg-white/10 p-3 text-sm text-white">
          <p><strong>{pendente.name}</strong> ficará disponível para todos com acesso ao Nord Games.</p>
          <label className="flex items-start gap-2"><input type="checkbox" checked={direitos} disabled={!!operacao} onChange={e => setDireitos(e.target.checked)} /> Tenho autorização para disponibilizar este jogo aos usuários.</label>
          <div className="flex gap-3"><button type="button" disabled={!direitos || !!operacao} onClick={publicar} className="rounded-md bg-indigo-300 px-3 py-2 font-bold text-slate-950 disabled:opacity-40">Confirmar publicação</button><button type="button" disabled={!!operacao} onClick={() => { setPendente(null); setDireitos(false); }}>Cancelar</button></div>
        </div>}
    </>}
    {podeEmular && <>
      <input ref={input} type="file" hidden aria-label="Arquivo de jogo" accept=".sfc,.smc,.iso"
        onChange={e => { const arquivo = e.target.files?.[0]; e.target.value = ""; if (arquivo) void importar(arquivo); }} />
    <input ref={isoInput} type="file" hidden aria-label="Nova ISO de PlayStation 2" accept=".iso,application/x-iso9660-image"
      onChange={e => { const arquivo = e.target.files?.[0], id = jogoParaIso.current; jogoParaIso.current = null; e.target.value = ""; if (arquivo && id) trocarIso(id, arquivo); }} />
    <input ref={capaInput} type="file" hidden aria-label="Imagem da capa" accept="image/png,image/jpeg,image/webp"
      onChange={e => { const imagem = e.target.files?.[0], id = editandoCapa.current; e.target.value = ""; if (imagem && id) void trocarCapa(id, imagem); }} />
    {operacao && <p role="status" className="text-sm text-cyan-100">{operacao}</p>}
    {progresso !== null && <div role="status" className="text-sm text-cyan-100">Importando… {progresso}% <progress value={progresso} max={100} aria-label="Importação" /></div>}
    {aviso && <p role="status" className="text-sm text-emerald-200">{aviso}</p>}
    {erro && <p role="alert" className="text-sm text-amber-200">{erro}</p>}
    {envioIso && !operacao && <button type="button" className="text-xs font-bold text-amber-200 underline" onClick={() => {
      const id = envioIso;
      void operacaoConta("Cancelando envio.", async () => { await catalogoIso.cancelar(id); setEnvioIso(null); setPendente(null); setDireitos(false); });
    }}>Descartar envio incompleto</button>}
    {isoIndisponivel && !isoSomenteLocal && <p role="status" className="text-xs text-white/65">O catálogo compartilhado de PS2 está indisponível. Você ainda pode importar e jogar neste aparelho.</p>}
    {statusConta === "indisponivel" && <p role="status" className="text-xs text-white/65">Jogos compartilhados indisponíveis agora. As cópias neste aparelho não foram alteradas.</p>}
    </>}
    {podeEmular && ficha && !jogoDaFicha && (ficha.startsWith("local-") ? locaisCarregados : statusConta !== "carregando" && (isos !== null || isoIndisponivel)) &&
      <div role="status" className="flex flex-wrap items-center gap-2 text-sm text-cyan-100">
        Este jogo não está disponível na sua biblioteca.
        <button type="button" className="underline" onClick={() => { setFicha(null); onFecharFicha?.(); }}>Fechar aviso</button>
      </div>}
    </div>
    <div className="ng-bib-corpo">
      <aside aria-label="Lista da biblioteca" className="ng-bib-lateral rounded-2xl bg-slate-950/95 ring-1 ring-white/10">
        <div className="flex items-center gap-2">
        <label className="relative block min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-2.5 top-3 text-cyan-300/80" aria-hidden />
          <input type="search" value={filtros.busca} onChange={e => buscar(e.target.value)} placeholder="Buscar na biblioteca" aria-label="Buscar na biblioteca"
            className="w-full min-w-0 rounded-lg border border-white/15 bg-slate-900 py-2 pl-8 pr-2 text-sm text-white focus:border-cyan-300 focus:outline-none" />
        </label>
          <button type="button" aria-haspopup="dialog" aria-label={filtrosAtivos ? `Filtros e ordenação (${filtrosAtivos} ativos)` : "Filtros e ordenação"} title="Filtros e ordenação" onClick={() => dialogoFiltros.current?.showModal()}
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-white/15 bg-slate-900 text-cyan-200 hover:bg-slate-800 focus-visible:outline-cyan-300">
            <SlidersHorizontal size={17} aria-hidden />
            {filtrosAtivos > 0 && <span aria-hidden className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-cyan-300 px-0.5 text-[10px] font-black text-slate-950">{filtrosAtivos}</span>}
          </button>
        </div>
        <div className="ng-bib-lista-wrap">
          <button type="button" aria-expanded={listaCelular} onClick={() => setListaCelular(v => !v)} className="mt-2 flex w-full items-center gap-2 rounded-md p-2 text-left text-xs font-bold text-cyan-100 hover:bg-white/10"><List size={16} aria-hidden /> {listaCelular ? "Ocultar lista" : "Mostrar lista de jogos"}</button>
          <div className={`ng-bib-lista ${listaCelular ? "ng-bib-lista-aberta" : ""}`}>
            <p className="px-2 pb-1 pt-3 text-[11px] font-black uppercase tracking-wider text-white/55">Jogos · {quantidade}</p>
            <ul className="ng-bib-lista-scroll space-y-0.5 pr-1" tabIndex={0} aria-label="Jogos na lista lateral">
              {nomes.map(j => <li key={j.chave}>
                <button type="button" title={j.nome} onClick={() => abrirFicha(j.chave)} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-300">
                  {j.origem !== "nativo" ? <FileUp size={14} className="shrink-0 text-cyan-300" aria-label="Importado" /> : <Gamepad2 size={14} className="shrink-0 text-white/40" aria-hidden />}
                  <span className="truncate">{j.nome}</span>
                </button>
              </li>)}
              {nomes.length === 0 && <li className="p-2 text-xs text-white/60">Sem resultados</li>}
            </ul>
          </div>
        </div>
      </aside>
      <div className="ng-bib-grade-scroll" role="region" aria-label="Capas da biblioteca" tabIndex={0}>
        <ul data-tutorial="games-grade" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" aria-label="Jogos">
          {nomes.map(item => item.origem === "nativo" ? renderNativo(item.jogo)
            : item.origem === "catalogo" ? renderCatalogo(item.jogo) : renderLocal(item.jogo))}
      {quantidade === 0 && <li className="col-span-full rounded-2xl border border-dashed border-white/20 p-8 text-center text-sm text-white/60">
        Nenhum jogo com esses filtros.
      </li>}
        </ul>
      </div>
    </div>
    <dialog ref={dialogoFiltros} aria-labelledby={idFiltros}
      className="m-auto max-h-[88dvh] w-[min(92vw,25rem)] overflow-y-auto rounded-2xl border border-white/15 bg-slate-950 p-0 text-white shadow-2xl backdrop:bg-black/65">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950 px-4 py-2">
        <h3 id={idFiltros} className="text-lg font-black">Filtros e ordenação</h3>
        <button type="button" aria-label="Fechar filtros" onClick={() => dialogoFiltros.current?.close()} className="grid h-10 w-10 place-items-center rounded-lg hover:bg-white/10 focus-visible:outline-cyan-300"><X size={19} aria-hidden /></button>
      </div>
      <div className="space-y-3 px-4 py-3">
        <div className="grid grid-cols-2 gap-2">
        <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">
          <span>Ordenar por</span>
          <select aria-label="Ordenar jogos" value={ordem} onChange={e => {
            const valor = e.currentTarget.value;
            if (valor === "az" || valor === "za" || valor === "plataforma") setOrdem(valor);
          }} className="min-h-10 min-w-0 rounded-lg border border-white/15 bg-slate-900 px-2 text-sm text-white focus-visible:outline-cyan-300">
            <option value="az">Nome: A a Z</option>
            <option value="za">Nome: Z a A</option>
            <option value="plataforma">Plataforma</option>
          </select>
        </label>
          <label className="grid min-w-0 gap-1 text-xs font-semibold text-slate-300">Origem
            <select aria-label="Origem" value={origem} onChange={e => {
              const valor = e.currentTarget.value;
              if (valor === "" || valor === "nativo" || valor === "catalogo" || valor === "local") setOrigem(valor);
            }} className="min-h-10 min-w-0 rounded-lg border border-white/15 bg-slate-900 px-2 text-sm text-white">
              <option value="">Todas</option><option value="nativo">Nord Games</option>{podeEmular && <><option value="catalogo">Compartilhados</option><option value="local">Neste aparelho</option></>}
            </select>
          </label>
        </div>
        {filtrosVisuais}
      </div>
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-slate-950 px-4 py-3">
        <button type="button" disabled={!filtrosAtivos && !filtros.busca} onClick={() => { limpar(); setOrigem(""); }}
          className="min-h-10 rounded-lg px-2 text-sm font-bold text-cyan-200 hover:underline disabled:opacity-40">Limpar filtros</button>
        <button type="button" onClick={() => dialogoFiltros.current?.close()}
          className="min-h-10 rounded-lg bg-cyan-300 px-3 text-sm font-black text-slate-950">Ver {quantidade} {quantidade === 1 ? "jogo" : "jogos"}</button>
      </div>
    </dialog>
    {podeEmular && jogoDaFicha && infoFicha && <FichaJogo key={ficha} nome={fichaLocal?.titulo ?? tituloDe(jogoDaFicha.nome)}
      subtitulo={infoFicha.plataforma + " · " + infoFicha.nucleo}
      descricao={fichaNuvem ? "Jogo importado do catálogo compartilhado." : "Jogo importado e disponível neste aparelho."}
      capa={fichaNuvem?.tipo === "snes" ? <CapaDoCatalogo id={fichaNuvem.id} revisao={fichaNuvem.revisaoCapa} /> : fichaLocal?.capa ? <ImagemDaCapa arquivo={fichaLocal.capa} /> : <ArteConsole tipo={jogoDaFicha.tipo} />}
      aoFechar={() => { setFicha(null); setEdicao(null); onFecharFicha?.(); }}
      aoJogar={!infoFicha.entrada || !dono ? undefined : () => {
        if (infoFicha.entrada === "sala-snes" && snesOnline) void sessaoSnes.iniciar(snesOnline);
        else if (fichaNuvem?.tipo === "ps2") jogarDaConta(fichaNuvem);
        else if (fichaLocal?.tipo === "ps2") {
          onJogarImportado?.({ chave: "local-" + fichaLocal.id, nome: fichaLocal.titulo ?? tituloDe(fichaLocal.nome), tipo: "ps2" });
          window.location.assign("/games-player/"+fichaLocal.tipo+"/index.html?jogo="+encodeURIComponent(fichaLocal.id));
        }
      }} bloqueado={!!operacao || progresso !== null || (infoFicha.entrada === "sala-snes" && sessaoSnes.ocupado)}>
      <div className="space-y-1 rounded-xl border border-white/15 bg-white/5 p-3" aria-label="Modo e capacidade">
        <p className="text-sm font-bold text-cyan-100">{infoFicha.selo}</p>
        <p className="text-xs font-semibold text-slate-200">{infoFicha.statusOnline}</p>
        <p className="text-xs text-slate-300">{infoFicha.detalhe}</p>
      </div>
      {edicao && podePublicar && <form className="space-y-2 rounded-xl border border-white/15 p-3" onSubmit={e => { e.preventDefault(); renomear(edicao, edicao.nome); }}>
        <label className="grid gap-1 text-sm font-bold">Nome do jogo<input autoFocus value={edicao.nome} maxLength={120} required onChange={e => setEdicao({ ...edicao, nome: e.target.value })} className="min-h-10 rounded-lg border border-white/20 bg-slate-900 px-2 font-normal text-white" /></label>
        <div className="flex gap-3"><button disabled={!!operacao || !edicao.nome.trim()} className="font-bold text-cyan-200 disabled:opacity-50">Salvar nome</button><button type="button" onClick={() => setEdicao(null)} className="text-slate-300">Cancelar</button></div>
      </form>}
      {snesOnline && <SalaSnesOnline sessao={sessaoSnes} jogo={snesOnline} ocupado={!!operacao || progresso !== null} mostrarCriacao={false} />}
      {jogoDaFicha.tipo === "snes" && !snesOnline && <p role="status" className="text-sm text-cyan-100">
        {statusConta === "carregando" ? "Carregando o catálogo online."
          : statusConta === "indisponivel" ? "Não foi possível acessar o catálogo online. Recarregue a página."
          : "Este jogo só está neste aparelho. Para abrir uma sala, use a versão do catálogo compartilhado."}
      </p>}
      {operacao && <p role="status" className="text-sm text-cyan-100">{operacao} {progresso !== null ? `${progresso}%` : ""}</p>}
      {erro && <p role="alert" className="text-sm text-amber-200">{erro}</p>}
    </FichaJogo>}
  </div>;
}

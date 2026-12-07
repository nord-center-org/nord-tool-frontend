import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Sheet as AbaEditor } from "@fortune-sheet/core";
import { Workbook, type WorkbookInstance } from "@fortune-sheet/react";
import "@fortune-sheet/react/dist/index.css";
import * as XLSX from "xlsx";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, CircleHelp, CopyPlus, Download, History, Loader2, Lock, Share2, Sheet } from "lucide-react";

import AjudaFormulas from "@/react-app/components/bloco/planilha/AjudaFormulas";
import PainelVersoes from "@/react-app/components/bloco/PainelVersoes";
import PainelCompartilhar from "@/react-app/components/compartilhamento/PainelCompartilhar";
import { aplicarPortugues } from "@/react-app/components/bloco/planilha/idiomaPlanilha";
import { baixarArquivo, nomeDeArquivo } from "@/react-app/utils/baixarArquivo";
import { LARGURA_PADRAO, alturaIdeal, colunaDaBorda, larguraIdeal } from "@/react-app/utils/larguraColuna";
import { ajustarFormula, blocoDoMovimento, girarBloco, type Direcao, type Eixo } from "@/react-app/utils/moverPlanilha";
import {
  LINHAS_A_MAIS, funcaoNoCursor, passosDaRoda, precisaMaisLinhas, quadroInercia, rolagemDoArrasto, velocidadeAoSoltar, zoomDaPinca, type Amostra,
} from "@/react-app/utils/navegacaoPlanilha";
import { ApiError } from "@/react-app/services/apiClient";
import { arquivosBlocoService as servico, type ArquivoBloco } from "@/react-app/services/BlocoNotasService";
import {
  COLUNAS_NOVA, LINHAS_NOVA, MAX_BYTES_PLANILHA, abasParaSalvar, abasParaXlsx, dataPtBr, lerPlanilha, normalizarFormula, numeroPtBr, precisaNormalizar, prepararAbas, quantidadeSelecionada, textoNaTela, type AbaFs,
} from "@/react-app/utils/planilha";

aplicarPortugues();

/** Um passo de zoom (10%) pelo atalho do próprio editor (Ctrl + "+"/"-"), que guarda o zoom na página. */
const passoDeZoom = (aproximar: boolean) =>
  document.dispatchEvent(new KeyboardEvent("keydown", { key: aproximar ? "+" : "-", ctrlKey: true, bubbles: true, cancelable: true }));

type Estado = "salvo" | "sujo" | "salvando" | "erro" | "conflito" | "grande";
const mensagem = (e: unknown, padrao: string) => (e instanceof Error && e.message ? e.message : padrao);
const botao = "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50";

/**
 * Planilha do bloco de notas (v3), no estilo do Google Sheets: várias páginas, fórmulas (também em português, como
 * =SOMA(A1:A3) e =SE(A1>0;"sim";"não")), formatação, mesclar, congelar, filtro, classificar, comentários e links.
 * Salva sozinha 1,5 s depois da última mudança, com versão; baixa em Excel (.xlsx).
 */
export default function EditorPlanilha({ id, onVoltar, onAlterado, extra }: { id: number; onVoltar: () => void; onAlterado?: (a: ArquivoBloco) => void; extra?: ReactNode }) {
  const [arquivo, setArquivo] = useState<ArquivoBloco | null>(null);
  const [inicial, setInicial] = useState<AbaFs[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [estado, setEstado] = useState<Estado>("salvo");
  const [titulo, setTitulo] = useState("");
  const versao = useRef(1);
  const atual = useRef<AbaFs[] | null>(null);
  const timer = useRef<number | null>(null);
  const salvando = useRef(false);
  const pendente = useRef(false);
  const ultimoSalvo = useRef<string>("");
  const wb = useRef<WorkbookInstance>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ajuda, setAjuda] = useState(false);
  const selecaoAntes = useRef<{ row: number[]; column: number[] } | null>(null);
  const [funcaoAtual, setFuncaoAtual] = useState<string | null>(null);
  const [painel, setPainel] = useState<"versoes" | "compartilhar" | null>(null);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);
  const [copia, setCopia] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);
  const zoomAtual = () => Number((wb.current?.getSheet() as { zoomRatio?: number } | undefined)?.zoomRatio) || 1;

  useEffect(() => {
    let vivo = true;
    servico.abrir(id).then(a => {
      if (!vivo) return;
      setArquivo(a); setTitulo(a.nmTitulo); versao.current = a.nrVersao;
      // Fórmulas em português (as de antes da v5 eram em inglês) e a lista das células com fórmula, para recalcular.
      const abas = prepararAbas(lerPlanilha(a.conteudo));
      atual.current = abas;
      ultimoSalvo.current = JSON.stringify(abasParaSalvar(abas));
      setInicial(abas);
    }).catch(e => vivo && setErro(mensagem(e, "Não foi possível abrir a planilha.")));
    return () => { vivo = false; };
  }, [id, recarga]);

  // v4: fórmulas sem resultado (planilha criada pelo chat dos cadernos): calcula ao abrir, aba por aba.
  useEffect(() => {
    if (!inicial) return;
    const semResultado = inicial.filter(a => a.id && (a.celldata ?? []).some(c => c.v?.f && (c.v.v === null || c.v.v === undefined)));
    if (!semResultado.length) return;
    const t = window.setTimeout(() => {
      for (const a of semResultado) {
        try { wb.current?.calculateFormula(a.id); } catch { /* fórmula inválida: o editor mostra o erro na célula */ }
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, [inicial]);

  const soVerRef = useRef(false);
  const salvar = useCallback(async (extra?: { nmTitulo?: string }) => {
    if (soVerRef.current) return;
    if (salvando.current) { pendente.current = true; return; }
    const abas = atual.current;
    if (!abas) return;
    const conteudo = JSON.stringify(abasParaSalvar(abas));
    // O editor avisa mudança até ao abrir: sem diferença de verdade, não salva.
    if (conteudo === ultimoSalvo.current && !extra) { setEstado("salvo"); return; }
    if (new Blob([conteudo]).size > MAX_BYTES_PLANILHA) { setEstado("grande"); return; }
    salvando.current = true;
    setEstado("salvando");
    try {
      const r = await servico.salvar(id, versao.current, { conteudo, ...extra });
      versao.current = r.nrVersao;
      ultimoSalvo.current = conteudo;
      onAlterado?.(r);
      setErroSalvar(null);
      setEstado(pendente.current ? "sujo" : "salvo");
    } catch (e) {
      const conflito = e instanceof ApiError && e.status === 409;
      setErroSalvar(conflito ? null : e instanceof Error && e.message ? e.message : null);
      setEstado(conflito ? "conflito" : "erro");
    } finally {
      salvando.current = false;
      if (pendente.current) { pendente.current = false; void salvar(); }
    }
  }, [id, onAlterado]);

  // O editor chama onChange até quando a tela só redesenha: o estado só muda quando há o que salvar (senão vira laço).
  const agendar = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => void salvar(), 1500);
  }, [salvar]);

  // Salva o que faltar ao sair.
  useEffect(() => () => { if (timer.current) { window.clearTimeout(timer.current); void salvar(); } }, [salvar]);

  const hooks = useMemo(() => ({
    // FUNC-08: a planilha começa com 100 linhas e ganha mais 100 quando a seleção chega perto do fim.
    afterSelectionChange: (_folha: string, sel: { row?: number[]; column?: number[] }) => {
      const ultima = sel?.row?.[1];
      if (typeof ultima !== "number") return;
      // O editor seleciona as linhas que acabou de inserir: volta a seleção de antes (e não cresce de novo por isso).
      const voltar = selecaoAntes.current;
      if (voltar) {
        selecaoAntes.current = null;
        window.setTimeout(() => wb.current?.applyOp([{ op: "replace", path: ["luckysheet_select_save"], value: [{ ...voltar, row_focus: voltar.row[0], column_focus: voltar.column[0] }] }]), 0);
        return;
      }
      window.setTimeout(() => {
        const w = wb.current;
        const total = w?.getSheet().data?.length ?? 0;
        if (!w || !precisaMaisLinhas(ultima, total)) return;
        selecaoAntes.current = { row: [sel.row![0], ultima], column: [sel.column?.[0] ?? 0, sel.column?.[1] ?? 0] };
        w.insertRowOrColumn("row", total - 1, LINHAS_A_MAIS, "rightbottom");
      }, 0);
    },
    // O que se digita como no Sheets em português vira o que o editor entende.
    beforeUpdateCell: (r: number, c: number, valor: unknown) => {
      // "30,5" e "1.234,56" são números.
      const numero = numeroPtBr(valor);
      if (numero !== null) { window.setTimeout(() => wb.current?.setCellValue(r, c, numero), 0); return false; }
      // "11/11/2026" (e com hora) é data no formato brasileiro, não mês/dia.
      const data = dataPtBr(valor);
      if (data) {
        window.setTimeout(() => {
          wb.current?.setCellValue(r, c, data.iso);
          wb.current?.setCellFormat(r, c, "ct", { fa: data.formato, t: "d" });
        }, 0);
        return false;
      }
      // Fórmula: nome em português, ";" e vírgula decimal (=SOMA(A1;B1*1,5)) ficam no formato que o editor guarda.
      if (!precisaNormalizar(valor)) return true;
      const formula = normalizarFormula(valor);
      window.setTimeout(() => wb.current?.setCellValue(r, c, formula), 0);
      return false;
    },
    // Na tela, como no Sheets em português: vírgula decimal, ponto de milhar, VERDADEIRO/FALSO e #NOME?, #VALOR!…
    beforeRenderCellArea: (_celulas: unknown, ctx: CanvasRenderingContext2D) => {
      const tela = ctx as CanvasRenderingContext2D & { __ptBr?: boolean };
      if (!tela.__ptBr) {
        const escrever = tela.fillText.bind(tela);
        tela.fillText = (texto: string, x: number, y: number, largura?: number) =>
          largura === undefined ? escrever(textoNaTela(String(texto)), x, y) : escrever(textoNaTela(String(texto)), x, y, largura);
        tela.__ptBr = true;
      }
      return true;
    },
  }), []);

  // Shift + roda do mouse rola para os lados. O Chrome (Windows/Linux) manda isso como deltaY com shiftKey, e o editor
  // só rola na horizontal com deltaX: reenvia o mesmo giro como horizontal.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      if (!e.shiftKey || (e as WheelEvent & { __nt?: boolean }).__nt) return;
      if (e.deltaY === 0 || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault();
      e.stopPropagation();
      const lateral = new WheelEvent("wheel", { deltaX: e.deltaY, deltaY: 0, deltaMode: e.deltaMode, clientX: e.clientX, clientY: e.clientY, bubbles: true, cancelable: true });
      (lateral as WheelEvent & { __nt?: boolean }).__nt = true;
      e.target?.dispatchEvent(lateral);
    };
    el.addEventListener("wheel", roda, { capture: true, passive: false });
    return () => el.removeEventListener("wheel", roda, { capture: true });
  }, [inicial]);

  // FUNC-08: Ctrl + roda dá zoom na planilha (não na página), um passo de 10% por vez, como no Google Sheets. O editor
  // já tem o zoom no Ctrl + "+"/"-": a roda manda a mesma tecla.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    let giro = 0;
    const roda = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      e.stopPropagation();
      const { passos, resto } = passosDaRoda(giro, e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY);
      giro = passos ? 0 : resto;
      if (passos) passoDeZoom(passos > 0);
    };
    el.addEventListener("wheel", roda, { capture: true, passive: false });
    return () => el.removeEventListener("wheel", roda, { capture: true });
  }, [inicial]);

  // FUNC-08: no celular, a planilha anda a mesma distância do dedo (1 para 1), com inércia só no gesto rápido; dois
  // dedos dão zoom (pinça). O editor somava o arrasto à posição que já tinha andado e disparava até o fim.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const barraX = () => el.querySelector<HTMLElement>(".luckysheet-scrollbar-x");
    const barraY = () => el.querySelector<HTMLElement>(".luckysheet-scrollbar-y");
    let arrasto: { x: number; y: number; esquerda: number; topo: number } | null = null;
    let pinca: { distancia: number; zoom: number } | null = null;
    let amostras: Amostra[] = [];
    let quadro = 0;
    const parar = () => { if (quadro) cancelAnimationFrame(quadro); quadro = 0; };
    const distancia = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const naGrade = (alvo: EventTarget | null) => {
      const a = alvo as HTMLElement | null;
      return !!a?.closest(".fortune-sheet-overlay") && !a.closest(".luckysheet-cell-input, input, textarea, [contenteditable=true]");
    };
    const inicio = (e: TouchEvent) => {
      if (!naGrade(e.target)) return;
      parar();
      if (e.touches.length === 2) {
        arrasto = null;
        pinca = { distancia: distancia(e.touches), zoom: zoomAtual() };
        return;
      }
      const t = e.touches[0];
      arrasto = { x: t.clientX, y: t.clientY, esquerda: barraX()?.scrollLeft ?? 0, topo: barraY()?.scrollTop ?? 0 };
      amostras = [{ x: t.clientX, y: t.clientY, t: performance.now() }];
    };
    const mover = (e: TouchEvent) => {
      if (pinca && e.touches.length === 2) {
        e.preventDefault();
        e.stopPropagation();
        const alvo = zoomDaPinca(pinca.zoom, pinca.distancia, distancia(e.touches));
        const agora = zoomAtual();
        if (alvo > agora + 0.05) passoDeZoom(true);
        else if (alvo < agora - 0.05) passoDeZoom(false);
        return;
      }
      if (!arrasto || e.touches.length !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      const t = e.touches[0];
      const r = rolagemDoArrasto(arrasto, { esquerda: arrasto.esquerda, topo: arrasto.topo }, { x: t.clientX, y: t.clientY });
      const bx = barraX(), by = barraY();
      if (bx) bx.scrollLeft = r.esquerda;
      if (by) by.scrollTop = r.topo;
      amostras.push({ x: t.clientX, y: t.clientY, t: performance.now() });
      if (amostras.length > 12) amostras = amostras.slice(-12);
    };
    const fim = (e: TouchEvent) => {
      if (pinca && e.touches.length < 2) pinca = null;
      if (!arrasto || e.touches.length) return;
      arrasto = null;
      let v = velocidadeAoSoltar(amostras, performance.now());
      if (!v.vx && !v.vy) return;
      let antes = performance.now();
      const passo = (agora: number) => {
        const q = quadroInercia(v, Math.min(48, agora - antes));
        antes = agora;
        if (!q) { quadro = 0; return; }
        v = q;
        const bx = barraX(), by = barraY();
        if (bx) bx.scrollLeft = Math.max(0, bx.scrollLeft - q.dx);
        if (by) by.scrollTop = Math.max(0, by.scrollTop - q.dy);
        quadro = requestAnimationFrame(passo);
      };
      quadro = requestAnimationFrame(passo);
    };
    el.addEventListener("touchstart", inicio, { capture: true, passive: true });
    el.addEventListener("touchmove", mover, { capture: true, passive: false });
    el.addEventListener("touchend", fim, { capture: true });
    el.addEventListener("touchcancel", fim, { capture: true });
    return () => {
      parar();
      el.removeEventListener("touchstart", inicio, { capture: true });
      el.removeEventListener("touchmove", mover, { capture: true });
      el.removeEventListener("touchend", fim, { capture: true });
      el.removeEventListener("touchcancel", fim, { capture: true });
    };
  }, [inicial]);

  // FUNC-08: o botão de moeda mostrava ¥ (o editor só tem ícone para $, €, £ e ₹): passa a mostrar R$.
  useEffect(() => {
    if (!inicial) return;
    // O editor desenha os ícones depois de montar: tenta por alguns segundos até achar.
    let tentativas = 0;
    const t = window.setInterval(() => {
      const simbolos = document.querySelectorAll("symbol#currency-format");
      simbolos.forEach(simbolo => {
        if (simbolo.getAttribute("data-real")) return;
        simbolo.setAttribute("data-real", "1");
        simbolo.innerHTML = '<text x="8" y="12" text-anchor="middle" font-size="8.5" font-weight="700" font-family="Arial, sans-serif" fill="#525C6F">R$</text>';
      });
      if (simbolos.length || ++tentativas > 25) window.clearInterval(t);
    }, 200);
    return () => window.clearInterval(t);
  }, [inicial]);

  // FUNC-08: a ajuda das fórmulas acompanha a função em que o cursor está, enquanto se digita.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const ler = () => {
      const ativo = document.activeElement as HTMLElement | null;
      if (!ativo?.isContentEditable) return;
      const sel = window.getSelection();
      let texto = ativo.textContent ?? "";
      if (sel?.focusNode && ativo.contains(sel.focusNode)) {
        const faixa = document.createRange();
        faixa.selectNodeContents(ativo);
        faixa.setEnd(sel.focusNode, sel.focusOffset);
        texto = faixa.toString();
      }
      setFuncaoAtual(funcaoNoCursor(texto.trim()));
    };
    el.addEventListener("keyup", ler, { capture: true });
    el.addEventListener("click", ler, { capture: true });
    return () => { el.removeEventListener("keyup", ler, { capture: true }); el.removeEventListener("click", ler, { capture: true }); };
  }, [inicial]);

  /**
   * Move as linhas (ou colunas) selecionadas uma posição, como Alt+Shift+setas no Google Sheets: as células vão
   * inteiras (valor, fórmula e formato), a largura/altura acompanha e as fórmulas da página passam a apontar para as
   * mesmas células de antes.
   */
  const mover = useCallback((eixo: Eixo, direcao: Direcao) => {
    const w = wb.current;
    if (!w) return;
    setAviso(null);
    const sel = w.getSelection()?.[0];
    const folha = w.getSheet();
    const dados = folha.data;
    if (!sel || !dados?.length || !folha.id) { setAviso("Selecione as linhas ou colunas que quer mover."); return; }
    const linhas = dados.length, colunas = dados[0]?.length ?? 0;
    const [inicio, fim] = eixo === "linha" ? sel.row : sel.column;
    const m = { eixo, inicio, fim, direcao };
    const b = blocoDoMovimento(m, eixo === "linha" ? linhas : colunas);
    if (!b) return;
    const mescladas = Object.values(folha.config?.merge ?? {}) as { r: number; c: number; rs: number; cs: number }[];
    if (mescladas.some(g => (eixo === "linha" ? g.r <= b.ate && g.r + g.rs - 1 >= b.de : g.c <= b.ate && g.c + g.cs - 1 >= b.de))) {
      setAviso("Há células mescladas nessas linhas/colunas: desfaça a mesclagem para mover.");
      return;
    }
    const ops: { op: "replace"; id?: string; path: (string | number)[]; value: unknown }[] = [];
    // 1) o bloco gira (seleção + vizinha)
    const bloco = eixo === "linha" ? dados.slice(b.de, b.ate + 1) : dados.map(l => l.slice(b.de, b.ate + 1));
    const girado = girarBloco(bloco, m, b.de);
    const novo = dados.map(l => [...l]);
    girado.forEach((l, i) => l.forEach((cel, j) => {
      const r = eixo === "linha" ? b.de + i : i, c = eixo === "linha" ? j : b.de + j;
      novo[r][c] = cel;
    }));
    // 2) fórmulas da página inteira passam a apontar para as mesmas células
    const calcChain: { r: number; c: number; id: string }[] = [];
    for (let r = 0; r < linhas; r++) {
      for (let c = 0; c < colunas; c++) {
        const cel = novo[r][c];
        if (cel && typeof cel.f === "string") {
          const f = ajustarFormula(cel.f, m);
          if (f !== cel.f) novo[r][c] = { ...cel, f };
          calcChain.push({ r, c, id: folha.id });
        }
        if (novo[r][c] !== dados[r][c]) ops.push({ op: "replace", id: folha.id, path: ["data", r, c], value: novo[r][c] ? structuredClone(novo[r][c]) : null });
      }
    }
    ops.push({ op: "replace", id: folha.id, path: ["calcChain"], value: calcChain });
    // 3) largura/altura vão junto
    const idx = Array.from({ length: b.ate - b.de + 1 }, (_, k) => b.de + k);
    const medidas = eixo === "linha" ? w.getRowHeight(idx) : w.getColumnWidth(idx);
    const girar = girarBloco([idx.map(i => medidas[i])], { ...m, eixo: "coluna" }, b.de)[0];
    // 4) a seleção acompanha. Vai junto nas operações (o editor copia o valor de cada uma); o setSelection guarda o
    // objeto recebido e quebra quando o React repete a atualização (modo de desenvolvimento).
    const linhasSel = eixo === "linha" ? [b.novoInicio, b.novoFim] : [sel.row[0], sel.row[1]];
    const colunasSel = eixo === "coluna" ? [b.novoInicio, b.novoFim] : [sel.column[0], sel.column[1]];
    ops.push({ op: "replace", path: ["luckysheet_select_save"], value: [{ row: linhasSel, column: colunasSel, row_focus: linhasSel[0], column_focus: colunasSel[0] }] });
    w.applyOp(ops);
    const novas = Object.fromEntries(idx.map((i, k) => [String(i), girar[k]]));
    if (eixo === "linha") w.setRowHeight(novas); else w.setColumnWidth(novas);
    try { w.calculateFormula(folha.id); } catch { /* fórmula inválida: a célula mostra o erro */ }
  }, []);

  // Dois cliques na borda do cabeçalho da coluna: ajusta a largura ao texto mais largo (todas as colunas selecionadas,
  // se a borda for de uma delas), como no Excel e no Google Sheets.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const medidor = document.createElement("canvas").getContext("2d");
    const duplo = (e: MouseEvent) => {
      // correção: dois cliques na borda do número da linha ajustam a altura ao conteúdo (todas as linhas selecionadas)
      const alcaLinha = (e.target as HTMLElement | null)?.closest(".fortune-rows-change-size") as HTMLElement | null;
      if (alcaLinha && wb.current) {
        const w = wb.current;
        const cabecalho = el.querySelector(".fortune-row-header")?.getBoundingClientRect();
        const rolagem = el.querySelector(".luckysheet-scrollbar-y")?.scrollTop ?? 0;
        const dados = w.getSheet().data;
        if (!cabecalho || !dados?.length) return;
        const idx = Array.from({ length: dados.length }, (_, i) => i);
        const alturas = w.getRowHeight(idx);
        const y = alcaLinha.getBoundingClientRect().top + 3 - cabecalho.top + rolagem;
        const r = colunaDaBorda(idx.map(i => alturas[i]), y);
        if (r < 0) return;
        e.preventDefault();
        e.stopPropagation();
        const sel = w.getSelection()?.[0];
        const linhas = sel && r >= sel.row[0] && r <= sel.row[1] && sel.column[0] === 0 && sel.column[1] >= (dados[0]?.length ?? 1) - 1
          ? Array.from({ length: sel.row[1] - sel.row[0] + 1 }, (_, k) => sel.row[0] + k) : [r];
        const novas: Record<string, number> = {};
        for (const lin of linhas) {
          novas[String(lin)] = alturaIdeal((dados[lin] ?? []).map(cel => {
            const bruto = cel?.m ?? cel?.v;
            return { texto: bruto === null || bruto === undefined ? "" : String(bruto), tamanho: Number(cel?.fs) || 10 };
          }));
        }
        w.setRowHeight(novas);
        return;
      }
      const alca = (e.target as HTMLElement | null)?.closest("#fortune-cols-change-size") as HTMLElement | null;
      const w = wb.current;
      if (!alca || !w || !medidor) return;
      const cabecalho = el.querySelector(".fortune-col-header")?.getBoundingClientRect();
      const rolagem = el.querySelector(".luckysheet-scrollbar-x")?.scrollLeft ?? 0;
      const dados = w.getSheet().data;
      if (!cabecalho || !dados?.length) return;
      const total = dados[0]?.length ?? 0;
      const idx = Array.from({ length: total }, (_, i) => i);
      const medidas = w.getColumnWidth(idx);
      const x = alca.getBoundingClientRect().left + 5 - cabecalho.left + rolagem;
      const c = colunaDaBorda(idx.map(i => medidas[i]), x);
      if (c < 0) return;
      e.preventDefault();
      e.stopPropagation();
      const sel = w.getSelection()?.[0];
      const colunas = sel && c >= sel.column[0] && c <= sel.column[1] && sel.row[0] === 0 && sel.row[1] >= dados.length - 1
        ? Array.from({ length: sel.column[1] - sel.column[0] + 1 }, (_, k) => sel.column[0] + k) : [c];
      const novas: Record<string, number> = {};
      for (const col of colunas) {
        const textos = dados.map(l => {
          const cel = l[col];
          const bruto = cel?.m ?? cel?.v;
          return { texto: bruto === null || bruto === undefined ? "" : textoNaTela(String(bruto)), negrito: cel?.bl === 1, tamanho: Number(cel?.fs) || 10 };
        });
        const largura = larguraIdeal(textos, t => { medidor.font = `${t.negrito ? "bold " : ""}${t.tamanho ?? 10}pt Arial`; return medidor.measureText(t.texto).width; });
        // coluna vazia volta à largura padrão (antes os dois cliques não faziam nada)
        novas[String(col)] = largura ?? LARGURA_PADRAO;
      }
      if (Object.keys(novas).length) w.setColumnWidth(novas);
    };
    el.addEventListener("dblclick", duplo, { capture: true });
    return () => el.removeEventListener("dblclick", duplo, { capture: true });
  }, [inicial]);

  // Correção: o botão direito com várias linhas (ou colunas) selecionadas já sugere inserir essa quantidade, como no
  // Google Sheets ("Inserir 5 linhas acima"); antes ficava sempre 1.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const menu = () => window.setTimeout(() => {
      const sel = wb.current?.getSelection()?.[0];
      if (!sel) return;
      el.querySelectorAll<HTMLInputElement>(".fortune-context-menu input[placeholder]").forEach(entrada => {
        const palavra = entrada.parentElement?.querySelector(".luckysheet-cols-rows-shift-word");
        const eLinha = palavra?.textContent?.trim().toLowerCase().startsWith("linha");
        if (!palavra) return;
        const n = quantidadeSelecionada(eLinha ? sel.row : sel.column);
        entrada.value = String(n);
        palavra.textContent = `${eLinha ? (n > 1 ? "linhas" : "linha") : n > 1 ? "colunas" : "coluna"}  `;
      });
    }, 0);
    el.addEventListener("contextmenu", menu, { capture: true });
    return () => el.removeEventListener("contextmenu", menu, { capture: true });
  }, [inicial]);

  // Alt+Shift+setas move (como no Google Sheets), fora da edição de uma célula.
  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const tecla = (e: KeyboardEvent) => {
      if (!e.altKey || !e.shiftKey || e.ctrlKey || e.metaKey) return;
      const alvo = e.target as HTMLElement | null;
      if (alvo?.closest(".luckysheet-cell-input, input, textarea") && alvo.textContent) return;
      const mapa: Record<string, [Eixo, Direcao]> = { ArrowUp: ["linha", "antes"], ArrowDown: ["linha", "depois"], ArrowLeft: ["coluna", "antes"], ArrowRight: ["coluna", "depois"] };
      const acao = mapa[e.key];
      if (!acao) return;
      e.preventDefault();
      e.stopPropagation();
      mover(...acao);
    };
    el.addEventListener("keydown", tecla, { capture: true });
    return () => el.removeEventListener("keydown", tecla, { capture: true });
  }, [inicial, mover]);

  const baixar = () => {
    if (!atual.current) return;
    const nome = nomeDeArquivo(titulo, "planilha");
    const bytes = XLSX.write(abasParaXlsx(atual.current), { type: "array", bookType: "xlsx" }) as ArrayBuffer;
    baixarArquivo(new File([bytes], `${nome}.xlsx`, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  };

  const renomear = () => {
    const t = titulo.trim();
    if (!t || !arquivo || t === arquivo.nmTitulo) { setTitulo(arquivo?.nmTitulo ?? t); return; }
    setArquivo({ ...arquivo, nmTitulo: t });
    if (timer.current) window.clearTimeout(timer.current);
    void salvar({ nmTitulo: t });
  };

  const dono = !arquivo || arquivo.cdNivel === undefined || arquivo.cdNivel === "DONO";
  const soVer = arquivo?.cdNivel === "VER";
  soVerRef.current = soVer;

  /** v2: em conflito, o que a pessoa mudou vira uma planilha nova (nada se perde). */
  const salvarComoCopia = async () => {
    if (!atual.current || !arquivo) return;
    try {
      const nome = `${arquivo.nmTitulo.slice(0, 100)} (minhas mudanças)`;
      await servico.criar("PLANILHA", nome, JSON.stringify(abasParaSalvar(atual.current)));
      setCopia(`Pronto: “${nome}” está em Meus arquivos.`);
    } catch (e) {
      setCopia(mensagem(e, "Não foi possível criar a cópia."));
    }
  };
  const recarregar = () => {
    if (timer.current) window.clearTimeout(timer.current);
    pendente.current = false;
    setInicial(null); setArquivo(null); setEstado("salvo"); setRecarga(n => n + 1);
  };

  if (erro) return <div className="p-4"><p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{erro}</p><button type="button" className={`${botao} mt-3`} onClick={onVoltar}><ArrowLeft className="h-4 w-4" />Voltar</button></div>;
  if (!arquivo || !inicial) return <div className="flex items-center gap-2 p-6 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Abrindo a planilha…</div>;

  const rotulo: Record<Estado, React.ReactNode> = {
    salvo: <span className="inline-flex items-center gap-1 text-emerald-700"><Check className="h-3.5 w-3.5" />Salvo</span>,
    sujo: <span className="text-slate-400">Alterado…</span>,
    salvando: <span className="inline-flex items-center gap-1 text-slate-500"><Loader2 className="h-3.5 w-3.5 animate-spin" />Salvando</span>,
    erro: <button type="button" className="font-bold text-red-600 underline" title={erroSalvar ?? undefined} onClick={() => void salvar()}>Não salvou. Tentar de novo</button>,
    conflito: <span className="text-red-600">Mudou em outro aparelho</span>,
    grande: <span className="text-red-600">Passou de 5 MB: apague algo para salvar</span>,
  };

  return (
    <div className="flex h-[calc(100dvh-5.5rem)] flex-col gap-2 md:h-[calc(100dvh-4rem)]">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={botao} onClick={onVoltar}><ArrowLeft className="h-4 w-4" />Bloco de notas</button>
        <Sheet className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        <input value={titulo} maxLength={120} aria-label="Nome da planilha" readOnly={!dono} onChange={e => setTitulo(e.target.value)} onBlur={() => { if (dono) renomear(); }}
          onKeyDown={e => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
          className="order-last w-full min-w-0 rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-bold text-slate-800 hover:border-slate-200 focus:border-blue-500 focus:outline-none sm:order-none sm:w-auto sm:flex-1" />
        <span className="ml-auto text-xs font-bold sm:ml-0" aria-live="polite">{soVer ? <span className="text-slate-500">Só leitura</span> : rotulo[estado]}</span>
        {!dono && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700" data-dono>
            {soVer && <Lock className="h-3 w-3" aria-hidden="true" />}de {arquivo.nmDono ?? "outra pessoa"} · {soVer ? "só ver" : "pode editar"}
          </span>
        )}
        {extra}
        <button type="button" className={botao} onClick={() => setPainel("versoes")} title="Versões anteriores da planilha"><History className="h-3.5 w-3.5" />Versões</button>
        {dono && <button type="button" className={botao} onClick={() => setPainel("compartilhar")} title="Compartilhar com pessoas, equipes ou a obra"><Share2 className="h-3.5 w-3.5" />Compartilhar</button>}
        <div className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-0.5" role="group" aria-label="Mover linhas e colunas">
          <span className="px-1 text-[10px] font-bold uppercase tracking-wide text-slate-400">Mover</span>
          {([["linha", "antes", ArrowUp, "Mover linha para cima (Alt+Shift+↑)"], ["linha", "depois", ArrowDown, "Mover linha para baixo (Alt+Shift+↓)"],
            ["coluna", "antes", ArrowLeft, "Mover coluna para a esquerda (Alt+Shift+←)"], ["coluna", "depois", ArrowRight, "Mover coluna para a direita (Alt+Shift+→)"]] as const).map(([eixo, dir, Icone, rotulo]) => (
            <button key={rotulo} type="button" title={rotulo} aria-label={rotulo} onClick={() => mover(eixo, dir)}
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100"><Icone className="h-3.5 w-3.5" /></button>
          ))}
        </div>
        <button type="button" className={botao} onClick={() => setAjuda(a => !a)} aria-pressed={ajuda} title="Sintaxe, descrição e exemplo de cada função">
          <CircleHelp className="h-3.5 w-3.5" />Ajuda das fórmulas
        </button>
        <button type="button" className={botao} onClick={baixar}><Download className="h-3.5 w-3.5" />Baixar Excel</button>
      </div>
      {estado === "conflito" && (
        <p role="alert" className="flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Esta planilha foi alterada em outro aparelho e o que você mudou aqui ainda não foi salvo.
          <button type="button" className={botao} onClick={() => void salvarComoCopia()}><CopyPlus className="h-3.5 w-3.5" />Salvar minhas mudanças como nova planilha</button>
          <button type="button" className={botao} onClick={recarregar}>Ver a versão mais nova</button>
        </p>
      )}
      {estado === "erro" && erroSalvar && <p role="alert" className="rounded-xl bg-red-50 px-3 py-1.5 text-xs text-red-700">Não salvou: {erroSalvar}</p>}
      {copia && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">{copia}</p>}
      {soVer && <p className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs text-slate-700">Planilha de {arquivo.nmDono ?? "outra pessoa"}. Você só pode ver; peça para o dono liberar a edição.</p>}
      {aviso && <p role="alert" className="rounded-xl bg-amber-50 px-3 py-1.5 text-xs text-amber-800">{aviso}</p>}
      <div ref={caixa} className="planilha-bloco relative min-h-[20rem] flex-1 overflow-hidden rounded-xl border border-slate-200 bg-white" data-planilha="">
        <Workbook key={recarga} ref={wb} data={inicial as unknown as AbaEditor[]} lang="en" currency="R$" hooks={hooks} allowEdit={!soVer} row={LINHAS_NOVA} column={COLUNAS_NOVA} addRows={100}
          onChange={dados => { atual.current = dados as unknown as AbaFs[]; agendar(); }} />
        {ajuda && <AjudaFormulas atual={funcaoAtual} onFechar={() => setAjuda(false)} />}
      </div>
      {painel === "versoes" && (
        <PainelVersoes recurso="ARQUIVO_BLOCO" idRecurso={id} tipo="PLANILHA" titulo={arquivo.nmTitulo} tamanhoAtual={ultimoSalvo.current.length}
          nrVersaoAtual={() => versao.current} podeEditar={!soVer} onRestaurado={recarregar} onFechar={() => setPainel(null)} />
      )}
      {painel === "compartilhar" && <PainelCompartilhar recurso="ARQUIVO_BLOCO" idRecurso={id} titulo={arquivo.nmTitulo} onFechar={() => setPainel(null)} />}
    </div>
  );
}

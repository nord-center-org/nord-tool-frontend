import { useEffect, useState } from "react";
import { Crosshair, ImagePlus, MousePointerClick, Play, Plus, Settings, Square, Trash2 } from "lucide-react";

import {
  MAX_MODELO, MAX_PASSOS, abrirAjustesAutoClick, avisoDoApp, base64DeDataUrl, descreverPasso, guardarRoteiro, iniciarAutoClick, lerPontosMarcados,
  lerRoteiro, marcarNaTela, passoNovo, pararAutoClick, problemaDoRoteiro, sabeImagem, sabeMarcar, situacaoAutoClick, type Imagem, type Passo, type Roteiro, type SituacaoAutoClick, type TipoPasso,
} from "@/react-app/utils/autoClick";
import AutoCliqueWindows from "@/react-app/components/AutoCliqueWindows";
import { invocadorExe } from "@/react-app/utils/appExe";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const campo = "w-20 rounded-lg border border-slate-200 px-2 py-1 text-sm";

/** Parte 4: escolhe o recorte de um print deste celular e confere o tamanho que o app aceita. */
function lerModelo(arquivo: File, pronto: (modelo: string, erro: string | null) => void) {
  const leitor = new FileReader();
  leitor.onload = () => {
    const url = String(leitor.result ?? "");
    const modelo = base64DeDataUrl(url);
    if (!modelo) return pronto("", "Escolha uma imagem PNG ou JPEG.");
    if (modelo.length > MAX_MODELO) return pronto("", "A imagem é grande demais: recorte só o pedaço que o auto click vai procurar.");
    const img = new Image();
    img.onload = () => (img.width < 8 || img.height < 8 || img.width > 800 || img.height > 800
      ? pronto("", "O recorte precisa ter de 8 a 800 pixels de cada lado.") : pronto(modelo, null));
    img.onerror = () => pronto("", "Não deu para abrir essa imagem.");
    img.src = url;
  };
  leitor.readAsDataURL(arquivo);
}

function Numero({ rotulo, valor, mudar, passo = 1 }: { rotulo: string; valor: number; mudar: (v: number) => void; passo?: number }) {
  return (
    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-500">
      {rotulo}
      <input type="number" inputMode="decimal" step={passo} className={campo} value={valor} onChange={e => mudar(Number(e.target.value))} />
    </label>
  );
}

/** Auto click do Apk, parte 1 (SPEC-40 E114): roteiro de toques, deslizes e esperas, com o Parar sempre na tela. */
/** No NordTool para Windows, o auto-clique da E061; no app Android, o roteiro de gestos da E114. */
export default function FerramentaAutoClick() {
  return invocadorExe() ? <AutoCliqueWindows /> : <FerramentaAutoClickApk />;
}

function FerramentaAutoClickApk() {
  const [situacao, setSituacao] = useState<SituacaoAutoClick>(() => situacaoAutoClick());
  const [roteiro, setRoteiro] = useState<Roteiro>(() => lerRoteiro());
  const [aviso, setAviso] = useState<string | null>(null);
  const [comTempos, setComTempos] = useState(true);

  useEffect(() => {
    const ler = () => {
      setSituacao(situacaoAutoClick());
      const doApp = avisoDoApp();
      if (doApp) setAviso(doApp);
      const marcados = lerPontosMarcados();
      if (marcados === "cancelado") setAviso("A marcação foi cancelada, e o roteiro ficou como estava.");
      else if (marcados && marcados.length > 0) {
        setRoteiro(r => ({ ...r, passos: [...r.passos, ...marcados].slice(0, MAX_PASSOS) }));
        setAviso(marcados.length === 1 ? "1 passo marcado na tela entrou no fim do roteiro." : `${marcados.length} passos marcados na tela entraram no fim do roteiro.`);
      }
    };
    const t = window.setInterval(ler, 2000);
    document.addEventListener("visibilitychange", ler);
    return () => { window.clearInterval(t); document.removeEventListener("visibilitychange", ler); };
  }, []);

  useEffect(() => { guardarRoteiro(roteiro); }, [roteiro]);

  const mudar = (m: Partial<Roteiro>) => setRoteiro(r => ({ ...r, ...m }));
  const mudarPasso = (i: number, m: Partial<Passo>) => mudar({ passos: roteiro.passos.map((p, j) => (j === i ? { ...p, ...m } : p)) });
  const mudarImagem = (i: number, m: Partial<Imagem>) => {
    const atual = roteiro.passos[i]?.imagem;
    if (atual) mudarPasso(i, { imagem: { ...atual, ...m } });
  };
  const problema = problemaDoRoteiro(roteiro);

  const iniciar = () => {
    setAviso(null);
    if (!iniciarAutoClick(roteiro)) setAviso(problema ?? "O app não aceitou o roteiro. Confira se o auto click está ligado nos Ajustes.");
  };

  if (situacao === "fora" || situacao === "atualizar") {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><MousePointerClick className="h-5 w-5 text-blue-600" />Auto click</h1>
        <p className={`${cartao} text-sm text-slate-600`}>
          {situacao === "atualizar"
            ? "Seu app Android é de uma versão sem o auto click. Atualize o app pelo aviso de versão nova ou pelo botão de download."
            : "O auto click toca na tela do celular, por isso só funciona no app Android do NordTool."}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><MousePointerClick className="h-5 w-5 text-blue-600" />Auto click</h1>

      {situacao === "desligado" && (
        <div className={`${cartao} flex flex-col gap-2 text-sm text-slate-600`}>
          <p>Para tocar na tela, ligue o <b>NordTool Auto click</b> em Ajustes, Acessibilidade. Ele só faz os gestos do seu roteiro, não lê o que aparece na tela e não usa a internet.</p>
          <button type="button" className={`${botao} self-start`} onClick={() => abrirAjustesAutoClick()}><Settings className="h-3.5 w-3.5" />Abrir os Ajustes</button>
        </div>
      )}

      <div className={`${cartao} flex flex-col gap-2`}>
        <p className="text-xs text-slate-500">Posições em porcentagem da tela: 0% é a esquerda ou o topo e 100% é a direita ou a base.</p>
        {roteiro.passos.map((p, i) => (
          <div key={i} className="flex flex-wrap items-end gap-2 border-b border-slate-100 pb-2">
            <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-500">
              Passo {i + 1}
              <select className="rounded-lg border border-slate-200 px-2 py-1 text-sm" value={p.tipo} onChange={e => mudarPasso(i, { ...passoNovo(e.target.value as TipoPasso), x: p.x, y: p.y })}>
                <option value="toque">Tocar</option>
                <option value="deslizar">Deslizar</option>
                <option value="espera">Esperar</option>
                {(sabeImagem() || p.tipo === "imagem") && <option value="imagem">Procurar imagem</option>}
              </select>
            </label>
            {p.tipo === "imagem" && p.imagem && (
              <>
                <label className={`${botao} cursor-pointer`}>
                  {p.imagem.modelo ? <img alt={`Imagem do passo ${i + 1}`} className="h-6 max-w-16 object-contain" src={`data:image/png;base64,${p.imagem.modelo}`} /> : <ImagePlus className="h-3.5 w-3.5" />}
                  {p.imagem.modelo ? "Trocar" : "Escolher imagem"}
                  <input type="file" accept="image/png,image/jpeg" className="hidden" onChange={e => {
                    const f = e.target.files?.[0];
                    if (f) lerModelo(f, (modelo, erro) => { setAviso(erro); if (modelo) mudarImagem(i, { modelo }); });
                  }} />
                </label>
                <Numero rotulo="Semelhança %" valor={Math.round(p.imagem.semelhanca * 100)} mudar={v => mudarImagem(i, { semelhanca: v / 100 })} />
                <Numero rotulo="Procurar por s" valor={p.imagem.limiteMs / 1000} mudar={v => mudarImagem(i, { limiteMs: Math.round(v * 1000) })} passo={0.25} />
                <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-500">
                  Se achar
                  <select className="rounded-lg border border-slate-200 px-2 py-1 text-sm" value={p.imagem.seAchar} onChange={e => mudarImagem(i, { seAchar: e.target.value as Imagem["seAchar"] })}>
                    <option value="tocar">Tocar nela</option>
                    <option value="seguir">Só seguir</option>
                  </select>
                </label>
                <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-500">
                  Se não achar
                  <select className="rounded-lg border border-slate-200 px-2 py-1 text-sm" value={p.imagem.seNaoAchar} onChange={e => mudarImagem(i, { seNaoAchar: e.target.value as Imagem["seNaoAchar"] })}>
                    <option value="seguir">Seguir</option>
                    <option value="parar">Parar o roteiro</option>
                  </select>
                </label>
              </>
            )}
            {(p.tipo === "toque" || p.tipo === "deslizar") && <Numero rotulo="Largura %" valor={p.x} mudar={v => mudarPasso(i, { x: v })} passo={0.5} />}
            {(p.tipo === "toque" || p.tipo === "deslizar") && <Numero rotulo="Altura %" valor={p.y} mudar={v => mudarPasso(i, { y: v })} passo={0.5} />}
            {p.tipo === "deslizar" && <Numero rotulo="Até largura %" valor={p.x2} mudar={v => mudarPasso(i, { x2: v })} passo={0.5} />}
            {p.tipo === "deslizar" && <Numero rotulo="Até altura %" valor={p.y2} mudar={v => mudarPasso(i, { y2: v })} passo={0.5} />}
            <Numero rotulo={p.tipo === "espera" ? "Esperar ms" : p.tipo === "imagem" ? "Toque ms" : "Duração ms"} valor={p.ms} mudar={v => mudarPasso(i, { ms: v })} />
            <button type="button" aria-label={`Tirar o passo ${i + 1}`} className={botao} onClick={() => mudar({ passos: roteiro.passos.filter((_, j) => j !== i) })}><Trash2 className="h-3.5 w-3.5" /></button>
            <span className="w-full text-[11px] text-slate-400">{descreverPasso(p)}</span>
          </div>
        ))}
        {sabeMarcar() && situacao === "pronto" && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-2">
            <button type="button" className={`${botao} border-blue-200 text-blue-700`} onClick={() => { setAviso(null); if (!marcarNaTela(comTempos)) setAviso("O app não abriu a marcação. Confira se o auto click está ligado nos Ajustes."); }}>
              <Crosshair className="h-3.5 w-3.5" />Marcar na tela
            </button>
            <label className="flex items-center gap-1 text-xs text-slate-600">
              <input type="checkbox" checked={comTempos} onChange={e => setComTempos(e.target.checked)} />Guardar o tempo entre os toques
            </label>
            <span className="w-full text-[11px] text-slate-500">O NordTool sai da frente. Abra o app que vai receber os toques, toque ou deslize nos pontos e toque em Concluir. Enquanto marca, o app de baixo não recebe os toques.</span>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {((sabeImagem() ? ["toque", "deslizar", "espera", "imagem"] : ["toque", "deslizar", "espera"]) as TipoPasso[]).map(t => (
            <button key={t} type="button" className={botao} disabled={roteiro.passos.length >= MAX_PASSOS} onClick={() => mudar({ passos: [...roteiro.passos, passoNovo(t)] })}>
              <Plus className="h-3.5 w-3.5" />{t === "toque" ? "Toque" : t === "deslizar" ? "Deslize" : t === "espera" ? "Espera" : "Imagem"}
            </button>
          ))}
        </div>
      </div>

      <div className={`${cartao} flex flex-wrap items-end gap-3`}>
        <Numero rotulo="Repetições (0 = sem fim)" valor={roteiro.repeticoes} mudar={v => mudar({ repeticoes: v })} />
        <Numero rotulo="Intervalo ms" valor={roteiro.intervaloMs} mudar={v => mudar({ intervaloMs: v })} />
        <Numero rotulo="Começar depois de ms" valor={roteiro.esperaInicialMs} mudar={v => mudar({ esperaInicialMs: v })} />
        <Numero rotulo="Variar posição px" valor={roteiro.variacaoPx} mudar={v => mudar({ variacaoPx: v })} />
        <Numero rotulo="Variar tempo ms" valor={roteiro.variacaoMs} mudar={v => mudar({ variacaoMs: v })} />
        <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-slate-500">
          Botão Parar
          <select className="rounded-lg border border-slate-200 px-2 py-1 text-sm" value={roteiro.parar} onChange={e => mudar({ parar: e.target.value as Roteiro["parar"] })}>
            <option value="topo">No topo</option>
            <option value="base">Embaixo</option>
          </select>
        </label>
      </div>

      {(aviso ?? problema) && <p className="text-sm text-red-600">{aviso ?? problema}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={`${botao} border-blue-200 text-blue-700`} disabled={situacao !== "pronto" || problema !== null} onClick={iniciar}><Play className="h-3.5 w-3.5" />Iniciar</button>
        <button type="button" className={`${botao} border-red-200 text-red-700`} disabled={situacao !== "rodando"} onClick={() => pararAutoClick()}><Square className="h-3.5 w-3.5" />Parar</button>
        <span className="text-xs text-slate-500">Ao iniciar, o NordTool sai da frente e o roteiro começa depois da espera. O botão vermelho Parar fica na tela o tempo todo. Com imagem, o Android pergunta se o NordTool pode ver a tela; a imagem é o recorte de um print deste celular.</span>
      </div>
    </div>
  );
}

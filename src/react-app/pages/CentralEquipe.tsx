import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Activity, Clapperboard, HardHat, Info, List, Pause, Play, X } from "lucide-react";
import TeamCharacterSprite from "@/react-app/components/centralEquipe/TeamCharacterSprite";
import CenaEscritorioNpc from "@/react-app/components/centralEquipe/CenaEscritorioNpc";
import { postoOficial } from "@/react-app/utils/centralEquipe/escritorio";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import PainelEntregas from "@/react-app/components/centralEquipe/PainelEntregas";
import { useAuth } from "@/react-app/hooks/useAuth";
import { centralEquipeService, type IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import { cenaDoIntegrante, nomeCompleto, ordenarEquipe } from "@/react-app/utils/centralEquipe/cenas";
import { menosMovimento } from "@/react-app/utils/movimento";
import "./centralEquipe.css";

/** Estica o escritório por toda a área de conteúdo, atrás do cabeçalho e das abas. */
function useSangria(ativo: boolean) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current, pai = el?.parentElement;
    if (!ativo || !el || !pai) return;
    let rolavel: HTMLElement | null = pai;
    while (rolavel && !/(auto|scroll)/.test(getComputedStyle(rolavel).overflowY)) rolavel = rolavel.parentElement;
    const caixa = rolavel ?? document.documentElement;
    const medir = () => {
      const a = pai.getBoundingClientRect(), b = caixa.getBoundingClientRect();
      const barra = caixa.offsetWidth - caixa.clientWidth;
      el.style.setProperty("--ce-sangria-esq", `${Math.max(0, a.left - b.left)}px`);
      el.style.setProperty("--ce-sangria-dir", `${Math.max(0, b.right - barra - a.right)}px`);
      // Posição natural da seção (sem a margem negativa já aplicada), abaixo das abas.
      const natural = el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).marginTop || "0");
      el.style.setProperty("--ce-topo", `${Math.max(0, natural - b.top - caixa.clientTop)}px`);
      el.style.setProperty("--ce-altura", `${caixa.clientHeight}px`);
    };
    // Cena imersiva: a área não rola, o escritório fica por trás de tudo.
    const rolagem = caixa.style.overflow;
    caixa.scrollTop = 0;
    caixa.style.overflow = "hidden";
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(pai); obs.observe(caixa);
    // O cabeçalho e as abas acima mudam de altura (quebra de linha, troca de aba): remede junto.
    for (const irmao of Array.from(pai.parentElement?.children ?? [])) if (irmao !== pai) obs.observe(irmao);
    return () => { obs.disconnect(); caixa.style.overflow = rolagem; };
  }, [ativo]);
  return ref;
}

const msgCenas = "Os status e animações desta tela são encenados. Eles mostram como a equipe trabalha, mas não indicam o que cada integrante está fazendo agora.";
const dataSP = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });
type Visao = "escritorio" | "lista" | "entregas";

function useCenas() {
  const area = useRef<HTMLDivElement>(null);
  const [reduzido, setReduzido] = useState(() => menosMovimento() || window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [visivel, setVisivel] = useState(false);
  const [abaVisivel, setAbaVisivel] = useState(() => !document.hidden);
  const [pausado, setPausado] = useState(false);
  const [relogio, setRelogio] = useState(() => Date.now());
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduzir = () => setReduzido(menosMovimento() || media.matches);
    const ocultar = () => setAbaVisivel(!document.hidden);
    const classe = new MutationObserver(reduzir);
    classe.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    media.addEventListener("change", reduzir);
    document.addEventListener("visibilitychange", ocultar);
    const obs = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([e]) => setVisivel(e.isIntersecting));
    if (obs && area.current) obs.observe(area.current);
    else setVisivel(true);
    return () => {
      obs?.disconnect(); classe.disconnect();
      media.removeEventListener("change", reduzir);
      document.removeEventListener("visibilitychange", ocultar);
    };
  }, []);
  const ativo = visivel && abaVisivel && !pausado;
  useEffect(() => {
    if (!ativo) return;
    setRelogio(Date.now());
    const timer = window.setInterval(() => setRelogio(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [ativo]);
  return { area, ativo, animar: ativo && !reduzido, reduzido, pausado, setPausado, relogio };
}

function Dialogo({ titulo, fechar, children }: { titulo: string; fechar: () => void; children: ReactNode }) {
  const caixa = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = caixa.current;
    if (d && !d.open) d.showModal();
    return () => { if (d?.open) d.close(); };
  }, []);
  return (
    <dialog ref={caixa} aria-labelledby="ce-dialogo-titulo" onCancel={(e) => { e.preventDefault(); fechar(); }} className="ce-dialogo">
      <header className="flex items-start justify-between gap-3">
        <h2 id="ce-dialogo-titulo" className="text-xl font-black text-slate-900">{titulo}</h2>
        <button type="button" className="ce-botao" onClick={fechar} aria-label="Fechar janela"><X className="h-5 w-5" /></button>
      </header>
      {children}
    </dialog>
  );
}

export default function CentralEquipe() {
  const { area, ativo, reduzido, pausado, setPausado, relogio } = useCenas();
  const [equipe, setEquipe] = useState<IntegranteCentral[]>([]);
  const [carga, setCarga] = useState<"carregando" | "pronto" | "erro">("carregando");
  const [tentativa, setTentativa] = useState(0);
  const [preferencia, setPreferencia] = useState<Visao>();
  const [cracha, setCracha] = useState<IntegranteCentral | null>(null);
  const [sobre, setSobre] = useState(false);
  const [anuncio, setAnuncio] = useState("");
  const [movimentoManual, setMovimentoManual] = useState(true);
  const [mouseNaLista, setMouseNaLista] = useState<string>();
  const [focoNaLista, setFocoNaLista] = useState<string>();
  const ultimaFala = useRef({ em: -Infinity, texto: "" });
  const { pode } = useAuth();
  // v2: Entregas (PRs e Actions do GitHub) só para ADMIN da Central.
  const verEntregas = pode("CENTRAL_EQUIPE", "ADMIN");
  const visao = preferencia === "entregas" && !verEntregas ? "lista" : preferencia ?? (reduzido ? "lista" : "escritorio");
  const imersiva = visao === "escritorio" && carga === "pronto" && equipe.length > 0;
  const sangria = useSangria(imersiva);

  useEffect(() => {
    const abort = new AbortController();
    centralEquipeService.integrantes(abort.signal).then((itens) => {
      if (!abort.signal.aborted) {
        setEquipe(ordenarEquipe(itens ?? []));
        setCarga("pronto");
      }
    }).catch(() => { if (!abort.signal.aborted) setCarga("erro"); });
    return () => abort.abort();
  }, [tentativa]);

  const cenas = useMemo(() => {
    const dia = dataSP.format(relogio);
    return Object.fromEntries(equipe.map((i) => [i.slug, ativo
      ? cenaDoIntegrante(i.slug, dia, relogio / 1000)
      : { estado: "TRABALHANDO" as const, texto: "cenas pausadas" }]));
  }, [ativo, equipe, relogio]);

  const postos = useMemo(() => equipe.flatMap(integrante => {
    const posto = postoOficial(integrante.slug);
    return posto ? [{ integrante, posto }] : [];
  }), [equipe]);

  const primeiraFala = equipe.find(i => cenas[i.slug]?.fala);
  const falaAtual = primeiraFala ? `${nomeCompleto(primeiraFala)}: ${cenas[primeiraFala.slug].fala}` : "";
  useEffect(() => {
    if (!ativo || !falaAtual) return;
    if (falaAtual === ultimaFala.current.texto || relogio - ultimaFala.current.em < 10_000) return;
    ultimaFala.current = { em: relogio, texto: falaAtual };
    setAnuncio(falaAtual);
  }, [ativo, falaAtual, relogio]);

  function mudarVisao(v: Visao) { setPreferencia(v); }
  return (
    <div className={`ce-pagina${imersiva ? " ce-imersiva" : ""}`}>
      <CabecalhoPagina icone={HardHat} titulo="Central da Equipe" subtitulo="Conheça quem faz parte do NordTool"
        acoes={<>
          {carga === "pronto" && equipe.length > 0 && <>
            <div className="ce-abas flex flex-wrap items-center gap-2" role="group" aria-label="Visualização da equipe">
              <button type="button" className="ce-botao" aria-pressed={visao === "escritorio"} onClick={() => mudarVisao("escritorio")}><HardHat size={16} /> Escritório</button>
              <button type="button" className="ce-botao" aria-pressed={visao === "lista"} onClick={() => mudarVisao("lista")}><List size={16} /> Lista</button>
              {verEntregas && <button type="button" className="ce-botao" aria-pressed={visao === "entregas"} onClick={() => mudarVisao("entregas")}><Activity size={16} /> Entregas</button>}
            </div>
          </>}
          <button type="button" className="ce-botao ce-botao-icone" onClick={() => setPausado(v => !v)}
            aria-label={pausado ? "Retomar cenas" : "Pausar cenas"} title={pausado ? "Retomar cenas" : "Pausar cenas"}>
            {pausado ? <Play size={16} /> : <Pause size={16} />}
          </button>
          <button type="button" className="ce-botao ce-botao-icone" onClick={() => setSobre(true)}
            aria-label="Sobre a equipe" title="Sobre a equipe"><Info size={16} /></button>
        </>}
      />
      <div className="ce-aviso"><button type="button" className="ce-selo" onClick={() => setSobre(true)}><Clapperboard size={16} /> Cenas ilustrativas</button></div>
      <div className="sr-only" aria-live="polite">{ativo ? anuncio : ""}</div>
      <div ref={area} className="ce-palco mb-5">
        {carga === "carregando" && <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">Carregando a equipe…</p>}
        {carga === "erro" && <div role="alert" className="rounded-xl border border-red-200 bg-white p-6">
          <p className="mb-3 font-semibold text-red-800">Não foi possível carregar a equipe.</p>
          <button type="button" className="ce-botao" onClick={() => { setCarga("carregando"); setTentativa(n => n + 1); }}>Tentar de novo</button>
        </div>}
        {carga === "pronto" && equipe.length === 0 && <p className="rounded-xl border bg-white p-6 text-slate-600">Nenhum integrante cadastrado.</p>}
        {carga === "pronto" && equipe.length > 0 && <>
          {visao === "entregas" ? <PainelEntregas /> : visao === "escritorio" ? <section ref={sangria} className="ce-escritorio" aria-label="Escritório isométrico">
            <CenaEscritorioNpc equipe={equipe} animar={ativo && !reduzido && movimentoManual && !cracha && !sobre}
              onCracha={setCracha} movimento={{ ligado: movimentoManual, alternar: () => setMovimentoManual(v => !v) }} />
            {postos.length !== equipe.length && <p className="p-4 text-sm text-slate-600">Há integrantes sem mesa definida. Veja todos na Lista.</p>}
          </section> : <ul className="ce-lista" aria-label="Lista de integrantes">
            {equipe.map((i) => {
              const cena = cenas[i.slug];
              return <li key={i.slug}><button type="button" className="ce-card ce-card-apresentacao" aria-haspopup="dialog"
                onClick={() => setCracha(i)} aria-label={`Abrir crachá de ${nomeCompleto(i)}`}
                onPointerEnter={e => { if (e.pointerType !== "touch") setMouseNaLista(i.slug); }}
                onPointerLeave={() => setMouseNaLista(v => v === i.slug ? undefined : v)}
                onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setFocoNaLista(i.slug); }}
                onBlur={() => setFocoNaLista(v => v === i.slug ? undefined : v)}>
                <TeamCharacterSprite integrante={i} estado={cena.estado} animar={ativo && !reduzido && !cracha && !sobre && (mouseNaLista === i.slug || focoNaLista === i.slug)} />
                <span className="ce-card-detalhes">
                  <span className="ce-etiqueta">Avatar ilustrativo</span>
                  <strong>{nomeCompleto(i)}</strong>
                  <span>{i.cargo}</span>
                  <span className="ce-status" data-estado={cena.estado}>Cena: {cena.texto}</span>
                  {cena.fala && <span className="ce-fala-lista">"{cena.fala}"</span>}
                </span>
              </button></li>;
            })}
          </ul>}
        </>}
      </div>
      {sobre && <Dialogo titulo="Sobre a equipe" fechar={() => setSobre(false)}>
        <p className="mt-4 text-slate-700">{msgCenas}</p>
        <p className="mt-3 text-sm text-slate-600">Os integrantes de IA têm fichas de personagem. O escritório e os personagens são ilustrativos.</p>
      </Dialogo>}
      {cracha && <Dialogo titulo={nomeCompleto(cracha)} fechar={() => setCracha(null)}>
        <div className="ce-cracha">
          <TeamCharacterSprite integrante={cracha} estado="TRABALHANDO" animar={false} />
          <div><p className="font-semibold">{cracha.cargo}</p><p className="text-sm text-slate-600">
            {cracha.natureza === "IA" ? `Integrante de IA · ${cracha.provedor ?? "provedor não informado"}` : "Humano"}
          </p><p className="mt-2 text-xs text-slate-500">Avatar ilustrativo.</p></div>
        </div>
        <h3 className="mt-5 font-bold">História</h3><p className="mt-1 text-sm leading-relaxed text-slate-700">{cracha.historia}</p>
        <h3 className="mt-5 font-bold">Especialidades</h3>
        <ul className="mt-2 flex flex-wrap gap-2">{cracha.especialidades.map((e, idx) => <li className="ce-etiqueta" key={`${idx}:${e}`}>{e}</li>)}</ul>
        <h3 className="mt-5 font-bold">Última cena</h3><p className="mt-1 text-sm">Cena: {cenas[cracha.slug]?.texto ?? "ilustrativa"}</p>
      </Dialogo>}
    </div>
  );
}

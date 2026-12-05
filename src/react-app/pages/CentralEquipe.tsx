import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent } from "react";
import { Activity, Clapperboard, HardHat, Info, List, Pause, Play, X } from "lucide-react";
import TeamCharacterSprite from "@/react-app/components/centralEquipe/TeamCharacterSprite";
import { ESCRITORIO, OCLUSOES, mascaraOficial, postoOficial } from "@/react-app/utils/centralEquipe/escritorio";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import PainelEntregas from "@/react-app/components/centralEquipe/PainelEntregas";
import { useAuth } from "@/react-app/hooks/useAuth";
import { centralEquipeService, type IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import { cenaDoIntegrante, nomeCompleto, ordenarEquipe } from "@/react-app/utils/centralEquipe/cenas";
import { menosMovimento } from "@/react-app/utils/movimento";
import "./centralEquipe.css";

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
  const { area, ativo, animar, reduzido, pausado, setPausado, relogio } = useCenas();
  const [equipe, setEquipe] = useState<IntegranteCentral[]>([]);
  const [carga, setCarga] = useState<"carregando" | "pronto" | "erro">("carregando");
  const [tentativa, setTentativa] = useState(0);
  const [preferencia, setPreferencia] = useState<Visao>();
  const [cracha, setCracha] = useState<IntegranteCentral | null>(null);
  const [sobre, setSobre] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [anuncio, setAnuncio] = useState("");
  const ultimaFala = useRef({ em: -Infinity, texto: "" });
  const pinca = useRef<{ distancia: number; zoom: number } | null>(null);
  const { pode } = useAuth();
  // v2: Entregas (PRs e Actions do GitHub) só para ADMIN da Central.
  const verEntregas = pode("CENTRAL_EQUIPE", "ADMIN");
  const visao = preferencia === "entregas" && !verEntregas ? "lista" : preferencia ?? (reduzido ? "lista" : "escritorio");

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
  const fundo = `${import.meta.env.BASE_URL}${ESCRITORIO.arquivo}`;

  const primeiraFala = equipe.find(i => cenas[i.slug]?.fala);
  const falaAtual = primeiraFala ? `${nomeCompleto(primeiraFala)}: ${cenas[primeiraFala.slug].fala}` : "";
  useEffect(() => {
    if (!ativo || !falaAtual) return;
    if (falaAtual === ultimaFala.current.texto || relogio - ultimaFala.current.em < 10_000) return;
    ultimaFala.current = { em: relogio, texto: falaAtual };
    setAnuncio(falaAtual);
  }, [ativo, falaAtual, relogio]);

  function mudarVisao(v: Visao) { setPreferencia(v); }
  function distancia(e: TouchEvent) {
    const a = e.touches.item(0), b = e.touches.item(1);
    return a && b && e.touches.length === 2 ? Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) : 0;
  }

  return (
    <div className="ce-pagina">
      <CabecalhoPagina icone={HardHat} titulo="Central da Equipe" subtitulo="Conheça quem faz parte do NordTool"
        acoes={<>
          <button type="button" className="ce-botao" onClick={() => setPausado(v => !v)}>
            {pausado ? <Play size={16} /> : <Pause size={16} />} {pausado ? "Retomar cenas" : "Pausar cenas"}
          </button>
          <button type="button" className="ce-botao" onClick={() => setSobre(true)}><Info size={16} /> Sobre a equipe</button>
        </>}
      />
      <div className="ce-aviso"><button type="button" className="ce-selo" onClick={() => setSobre(true)}><Clapperboard size={16} /> Cenas ilustrativas</button></div>
      <div className="sr-only" aria-live="polite">{ativo ? anuncio : ""}</div>
      <div ref={area} className="mb-5">
        {carga === "carregando" && <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">Carregando a equipe…</p>}
        {carga === "erro" && <div role="alert" className="rounded-xl border border-red-200 bg-white p-6">
          <p className="mb-3 font-semibold text-red-800">Não foi possível carregar a equipe.</p>
          <button type="button" className="ce-botao" onClick={() => { setCarga("carregando"); setTentativa(n => n + 1); }}>Tentar de novo</button>
        </div>}
        {carga === "pronto" && equipe.length === 0 && <p className="rounded-xl border bg-white p-6 text-slate-600">Nenhum integrante cadastrado.</p>}
        {carga === "pronto" && equipe.length > 0 && <>
          <div className="mb-3 flex flex-wrap items-center gap-2" role="group" aria-label="Visualização da equipe">
            <button type="button" className="ce-botao" aria-pressed={visao === "escritorio"} onClick={() => mudarVisao("escritorio")}><HardHat size={16} /> Escritório</button>
            <button type="button" className="ce-botao" aria-pressed={visao === "lista"} onClick={() => mudarVisao("lista")}><List size={16} /> Lista</button>
            {verEntregas && <button type="button" className="ce-botao" aria-pressed={visao === "entregas"} onClick={() => mudarVisao("entregas")}><Activity size={16} /> Entregas</button>}
          </div>
          {visao === "entregas" ? <PainelEntregas /> : visao === "escritorio" ? <section className="ce-escritorio" aria-label="Escritório isométrico">
            <div className="ce-barra-cena">
              <div><strong>Escritório de engenharia</strong><p>Toque num integrante para ver o crachá.</p></div>
            </div>
            <div className="ce-janela" tabIndex={0} aria-label="Cena do escritório; amplie com gesto de pinça"
              onTouchStart={e => { const d = distancia(e); pinca.current = d ? { distancia: d, zoom } : null; }}
              onTouchMove={e => { const d = distancia(e), inicial = pinca.current; if (d && inicial) setZoom(Math.max(1, Math.min(2, inicial.zoom * d / inicial.distancia))); }}
              onTouchEnd={() => { pinca.current = null; }} onTouchCancel={() => { pinca.current = null; }}>
              <div className="ce-cena" style={{ "--ce-zoom": zoom } as CSSProperties}>
                <img className="ce-fundo" src={fundo}
                  width={ESCRITORIO.largura} height={ESCRITORIO.altura} alt="" draggable={false} />
                {postos.map(({ integrante: i, posto: pos }, idx) => {
                  const cena = cenas[i.slug];
                  const posicao = { top: `${pos.top}%`, left: `${pos.left}%`, width: `${pos.width}%` };
                  return <Fragment key={i.slug}>
                    <button type="button" className="ce-marcador" aria-label={nomeCompleto(i)} aria-haspopup="dialog"
                      style={posicao} onClick={() => setCracha(i)}>
                      <TeamCharacterSprite integrante={i} estado={cena.estado} animar={animar && idx < 6} concluiu={cena.concluiu} espelhar={pos.espelhar} />
                    </button>
                    <span className="ce-marcador-nome" aria-hidden="true" style={{ left: posicao.left, top: `${pos.top + pos.width * ESCRITORIO.largura / ESCRITORIO.altura * .9}%` }}>{i.nome}</span>
                    {cena.fala && <span className="ce-balao" style={{ left: posicao.left, top: posicao.top }} aria-hidden="true">{cena.fala}</span>}
                  </Fragment>;
                })}
                {OCLUSOES.map((poligono, idx) => (
                  <img key={idx} src={fundo} alt="" aria-hidden="true" draggable={false}
                    className="ce-oclusao" style={{ clipPath: mascaraOficial(poligono) }} />
                ))}
              </div>
            </div>
            {postos.length !== equipe.length && <p className="p-4 text-sm text-slate-600">Há integrantes sem mesa definida. Veja todos na Lista.</p>}
          </section> : <ul className="ce-lista" aria-label="Lista de integrantes">
            {equipe.map((i, idx) => {
              const cena = cenas[i.slug];
              return <li key={i.slug}><button type="button" className="ce-card" aria-haspopup="dialog" onClick={() => setCracha(i)} aria-label={`Abrir crachá de ${nomeCompleto(i)}`}>
                <TeamCharacterSprite integrante={i} estado={cena.estado} animar={animar && idx < 6} concluiu={cena.concluiu} />
                <span className="ce-etiqueta">Avatar ilustrativo</span>
                <strong>{nomeCompleto(i)}</strong>
                <span>{i.cargo}</span>
                <span className="ce-status" data-estado={cena.estado}>Cena: {cena.texto}</span>
                {cena.fala && <span className="ce-fala-lista">“{cena.fala}”</span>}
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

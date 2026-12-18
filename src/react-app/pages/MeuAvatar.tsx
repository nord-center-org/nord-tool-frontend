import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, Loader2, RotateCcw, Shuffle, Smile } from "lucide-react";

import { AvatarClassico as Avatar } from "@/react-app/components/avatar/Avatar";
import CabecalhoPagina from "@/react-app/components/ui/CabecalhoPagina";
import { useAuth } from "@/react-app/hooks/useAuth";
import { definirMeuAvatar, useMeuAvatar } from "@/react-app/hooks/useMeuAvatar";
import { avatarService } from "@/react-app/services/AvatarService";
import {
  ACESSORIOS, BARBAS, BATONS, BOCAS, CABELOS, CORES_CABELO, CORES_CAPACETE, CORES_OLHOS, DATAS, DETALHES, ENFEITES, FORMATOS_OLHOS, FUNCOES, FUNDOS, FUNDOS_CENA, OLHOS, PELES,
  SOBRANCELHAS, TRACOS,
  avatarAleatorio, lerAvatar, salvarAvatar, temaDoAvatar, type AvatarConfig, type DataComemorativa,
} from "@/react-app/utils/avatar";
import { hojeSaoPaulo } from "@/react-app/utils/caixinha";

const ROTULOS: Record<string, string> = {
  curto: "Curto", raspado: "Raspado", topete: "Topete", franja: "Franja", ondulado: "Ondulado", cacheado: "Cacheado", afro: "Black power",
  moicano: "Moicano", longo: "Longo", rabo: "Rabo de cavalo", coque: "Coque", trancas: "Tranças", dreads: "Dreads", chanel: "Chanel", careca: "Careca",
  normal: "Normal", feliz: "Feliz", piscando: "Piscando", sereno: "Sereno", surpreso: "Surpreso", bravo: "Bravo",
  amendoado: "Amendoado", redondo: "Redondo", puxado: "Puxado", caido: "Caído", pequeno: "Pequeno", grande: "Grande", semicerrado: "Semicerrado",
  grossa: "Grossa", fina: "Fina", arqueada: "Arqueada",
  sorriso: "Sorriso", aberta: "Rindo", risada: "Gargalhada", canto: "De lado", seria: "Séria",
  nenhuma: "Sem barba", rala: "Por fazer", bigode: "Bigode", cavanhaque: "Cavanhaque", costeleta: "Costeleta", cheia: "Cheia",
  nenhum: "Nenhum", oculos: "Óculos", oculosSol: "Óculos escuros", oculosSeguranca: "Óculos de proteção", protetorAuricular: "Abafador",
  radio: "Rádio", lapis: "Lápis na orelha", brinco: "Brinco", mascara: "Máscara PFF2",
  sardas: "Sardas", pinta: "Pinta", bochechas: "Bochechas",
  longoLiso: "Longo com franja", cachosLongos: "Cachos longos", mariaChiquinha: "Maria-chiquinha",
  masculino: "Masculinos", feminino: "Femininos",
  argola: "Argolas", perola: "Pérolas", laco: "Laço", tiara: "Tiara", flor: "Flor",
};
const ROTULO_BATOM: Record<string, string> = { nenhum: "Sem batom", rosa: "Rosa", vermelho: "Vermelho", nude: "Nude", vinho: "Vinho", coral: "Coral" };
const ROTULO_FUNDO: Record<string, string> = { ceu: "Céu", obra: "Canteiro", noite: "Noite" };
const ROTULO_CAPACETE: Record<string, string> = { funcao: "Da função" };

type Previa = DataComemorativa | "nenhuma" | null;

export default function MeuAvatarPage() {
  const { usuario } = useAuth();
  const salvo = useMeuAvatar(usuario?.id);
  const configSalva = useMemo(
    () => (usuario && salvo !== undefined ? lerAvatar(salvo?.dsConfig, usuario.id, salvo?.nmCargo) : null),
    [salvo, usuario],
  );
  const [config, setConfig] = useState<AvatarConfig | null>(null);
  const [previa, setPrevia] = useState<Previa>(null);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  // Começa do avatar salvo (ou do padrão) assim que ele chega; depois a edição é local até salvar.
  useEffect(() => { if (configSalva && !config) setConfig(configSalva); }, [configSalva, config]);

  if (!usuario || !config) {
    return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-500" aria-label="Carregando" /></div>;
  }

  const hoje = hojeSaoPaulo();
  const tema = temaDoAvatar(config, hoje, previa ?? undefined);
  const alterado = !configSalva || salvarAvatar(config) !== salvarAvatar(configSalva) || !salvo?.dsConfig;
  const mudar = (parcial: Partial<AvatarConfig>) => { setConfig({ ...config, ...parcial }); setMensagem(null); };

  const salvar = async () => {
    setSalvando(true);
    setMensagem(null);
    try {
      const novo = await avatarService.salvar(salvarAvatar(config));
      if (novo) definirMeuAvatar(novo);
      setMensagem({ tipo: "ok", texto: "Avatar salvo! Ele já aparece no menu e na home." });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: e instanceof Error && e.message ? e.message : "Não foi possível salvar o avatar." });
    } finally {
      setSalvando(false);
    }
  };

  /** Botão de opção com a miniatura do próprio avatar já com aquela escolha. */
  const opcao = (chave: string, ativo: boolean, parcial: Partial<AvatarConfig>, rotulo: string, miniatura = true) => (
    <button key={chave} type="button" aria-pressed={ativo} onClick={() => mudar(parcial)} title={rotulo}
      className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-1.5 text-[11px] font-bold transition-colors ${ativo ? "border-blue-500 bg-blue-50 text-blue-700" : "border-transparent bg-white text-slate-500 hover:border-slate-200"}`}>
      {miniatura && <Avatar config={{ ...config, ...parcial }} tema={tema} tamanho={48} />}
      <span className="max-w-[5.5rem] truncate">{rotulo}</span>
    </button>
  );

  const cor = (chave: string, ativo: boolean, hex: string, parcial: Partial<AvatarConfig>, rotulo: string) => (
    <button key={chave} type="button" aria-pressed={ativo} aria-label={rotulo} title={rotulo} onClick={() => mudar(parcial)}
      className={`h-9 w-9 rounded-full border-2 shadow-sm transition-transform hover:scale-110 ${ativo ? "border-blue-600 ring-2 ring-blue-300" : "border-white"}`}
      style={{ background: hex }} />
  );

  return (
    <div className="mx-auto space-y-4 pb-10">
      <CabecalhoPagina icone={Smile} titulo="Avatar clássico" subtitulo="Monte o seu boneco: ele aparece no menu e na home com a equipe."
        acoes={<div className="flex flex-wrap gap-2"><Link to="/conta/avatar" className="inline-flex items-center rounded-xl bg-teal-700 px-3 py-2 text-sm font-bold text-white">Abrir Estúdio 3D</Link><Link to="/configuracoes" className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /> Configurações</Link></div>} />

      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <section className="space-y-4 lg:sticky lg:top-4 lg:self-start" aria-label="Prévia">
          <div className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <Avatar config={config} tema={tema} tamanho={192} rotulo={`Avatar de ${usuario.nome}`} animado />
            <p className="mt-3 text-lg font-black text-slate-800">{usuario.nome}</p>
            <p className="text-xs font-semibold text-slate-500">{FUNCOES[config.funcao].rotulo}{tema ? ` · ${DATAS[tema]}` : ""}</p>
            <div className="mt-4 flex w-full gap-2">
              <button type="button" onClick={() => mudar(avatarAleatorio())} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">
                <Shuffle className="h-4 w-4" /> Sortear
              </button>
              {configSalva && (
                <button type="button" onClick={() => mudar(configSalva)} className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50" title="Voltar ao salvo">
                  <RotateCcw className="h-4 w-4" /> Desfazer
                </button>
              )}
            </div>
            <button type="button" onClick={() => void salvar()} disabled={salvando || !alterado}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50">
              {salvando && <Loader2 className="h-4 w-4 animate-spin" />} Salvar avatar
            </button>
            {mensagem && (
              <p role={mensagem.tipo === "erro" ? "alert" : "status"} className={`mt-2 w-full rounded-xl px-3 py-2 text-center text-xs font-semibold ${mensagem.tipo === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{mensagem.texto}</p>
            )}
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <input type="checkbox" checked={config.datas} onChange={e => mudar({ datas: e.target.checked })} className="h-4 w-4 accent-blue-600" />
              Vestir as datas comemorativas
            </label>
            <p className="mt-1 text-xs text-slate-500">Na época, o avatar ganha gorro de Natal, orelhas de Páscoa, chapéu de festa junina…</p>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Ver como fica</p>
            <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-label="Prévia de data comemorativa">
              {([null, "nenhuma", ...Object.keys(DATAS)] as Previa[]).map(d => (
                <button key={d ?? "hoje"} type="button" aria-pressed={previa === d} onClick={() => setPrevia(d)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${previa === d ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                  {d === null ? "Hoje" : d === "nenhuma" ? "Dia comum" : DATAS[d]}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="space-y-4">
          <Grupo titulo="Traços" dica="Femininos: cílios, bochechas rosadas e decote na blusa.">
            <div className="grid max-w-xs grid-cols-2 gap-2">
              {TRACOS.map(t => opcao(`t-${t}`, config.tracos === t, t === "feminino" ? { tracos: t, barba: "nenhuma" } : { tracos: t }, ROTULOS[t]))}
            </div>
          </Grupo>
          <Grupo titulo="Função na obra" dica="Define a roupa e a cor do capacete.">
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-4 xl:grid-cols-8">
              {(Object.keys(FUNCOES) as AvatarConfig["funcao"][]).map(f => opcao(f, config.funcao === f, { funcao: f }, FUNCOES[f].rotulo))}
            </div>
            <label className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
              <input type="checkbox" checked={config.capacete} onChange={e => mudar({ capacete: e.target.checked })} className="h-4 w-4 accent-blue-600" />
              Usar capacete
            </label>
            {config.capacete && (
              <div className="mt-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cor do capacete</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {(Object.keys(CORES_CAPACETE) as AvatarConfig["corCapacete"][]).map(k => k === "funcao" ? (
                    <button key={k} type="button" aria-pressed={config.corCapacete === k} onClick={() => mudar({ corCapacete: k })}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${config.corCapacete === k ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
                      {ROTULO_CAPACETE[k]}
                    </button>
                  ) : cor(k, config.corCapacete === k, CORES_CAPACETE[k], { corCapacete: k }, `Capacete ${k}`))}
                </div>
              </div>
            )}
          </Grupo>
          <Grupo titulo="Pele">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PELES) as AvatarConfig["pele"][]).map((p, i) => cor(p, config.pele === p, PELES[p], { pele: p }, `Tom de pele ${i + 1}`))}
            </div>
          </Grupo>
          <Grupo titulo="Cabelo">
            <div className="grid grid-cols-4 gap-1 sm:grid-cols-5 xl:grid-cols-8">
              {CABELOS.map(c => opcao(c, config.cabelo === c, { cabelo: c, capacete: c === "coque" || c === "moicano" ? false : config.capacete }, ROTULOS[c]))}
            </div>
            <p className="mt-2 text-xs text-slate-400">Com capacete, coque, moicano, topete e rabo de cavalo ficam escondidos: tire o capacete para ver.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(Object.keys(CORES_CABELO) as AvatarConfig["corCabelo"][]).map(c => cor(c, config.corCabelo === c, CORES_CABELO[c], { corCabelo: c }, `Cabelo ${c}`))}
            </div>
          </Grupo>
          <div className="grid gap-4 md:grid-cols-2">
            <Grupo titulo="Formato dos olhos">
              <div className="grid grid-cols-4 gap-1">{FORMATOS_OLHOS.map(o => opcao(`f-${o}`, config.formatoOlhos === o, { formatoOlhos: o }, ROTULOS[o]))}</div>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">Cor dos olhos</p>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {(Object.keys(CORES_OLHOS) as AvatarConfig["corOlhos"][]).map(k => cor(k, config.corOlhos === k, CORES_OLHOS[k], { corOlhos: k }, `Olhos ${k}`))}
              </div>
            </Grupo>
            <Grupo titulo="Expressão do olhar">
              <div className="grid grid-cols-3 gap-1 sm:grid-cols-6 md:grid-cols-3">{OLHOS.map(o => opcao(o, config.olhos === o, { olhos: o }, ROTULOS[o]))}</div>
            </Grupo>
          </div>
          <Grupo titulo="Sobrancelhas">
            <div className="grid grid-cols-4 gap-1 sm:max-w-md">{SOBRANCELHAS.map(o => opcao(o, config.sobrancelha === o, { sobrancelha: o }, ROTULOS[o]))}</div>
          </Grupo>
          <div className="grid gap-4 md:grid-cols-2">
            <Grupo titulo="Boca">
              <div className="grid grid-cols-5 gap-1">{BOCAS.map(b => opcao(b, config.boca === b, { boca: b }, ROTULOS[b]))}</div>
            </Grupo>
            <Grupo titulo="Batom">
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(BATONS) as AvatarConfig["batom"][]).map(b => b === "nenhum"
                  ? <button key={b} type="button" aria-pressed={config.batom === b} onClick={() => mudar({ batom: b })} className={`rounded-full border-2 px-3 py-1.5 text-xs font-bold ${config.batom === b ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-500"}`}>{ROTULO_BATOM[b]}</button>
                  : cor(`b-${b}`, config.batom === b, BATONS[b], { batom: b }, `Batom ${ROTULO_BATOM[b]}`))}
              </div>
            </Grupo>
            <Grupo titulo="Barba">
              <div className="grid grid-cols-3 gap-1 sm:grid-cols-6 md:grid-cols-3">{BARBAS.map(b => opcao(b, config.barba === b, { barba: b }, ROTULOS[b]))}</div>
            </Grupo>
          </div>
          <Grupo titulo="Acessórios" dica="Óculos, EPI e outros detalhes.">
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-5 xl:grid-cols-9">{ACESSORIOS.map(a => opcao(a, config.acessorio === a, { acessorio: a }, ROTULOS[a]))}</div>
          </Grupo>
          <Grupo titulo="Enfeites" dica="Combinam com óculos e EPI. Laço, tiara e flor aparecem sem capacete.">
            <div className="grid grid-cols-3 gap-1 sm:grid-cols-6">{ENFEITES.map(e => opcao(`e-${e}`, config.enfeite === e, e === "laco" || e === "tiara" || e === "flor" ? { enfeite: e, capacete: false } : { enfeite: e }, ROTULOS[e]))}</div>
          </Grupo>
          <Grupo titulo="Detalhes do rosto">
            <div className="grid grid-cols-4 gap-1 sm:max-w-md">{DETALHES.map(d => opcao(d, config.detalhe === d, { detalhe: d }, ROTULOS[d]))}</div>
          </Grupo>
          <Grupo titulo="Fundo">
            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(FUNDOS) as AvatarConfig["fundo"][]).filter(f => !(FUNDOS_CENA as readonly string[]).includes(f))
                .map(f => cor(f, config.fundo === f, FUNDOS[f], { fundo: f }, `Fundo ${f}`))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1 sm:max-w-xs">
              {FUNDOS_CENA.map(f => opcao(f, config.fundo === f, { fundo: f }, ROTULO_FUNDO[f]))}
            </div>
          </Grupo>
        </div>
      </div>
    </div>
  );
}

function Grupo({ titulo, dica, children }: { titulo: string; dica?: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm" aria-label={titulo}>
      <h3 className="text-sm font-black text-slate-800">{titulo}</h3>
      {dica && <p className="text-xs text-slate-500">{dica}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { Gauge, HardDrive, Loader2, Play } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import type { Disco } from "@/react-app/utils/inventario";
import { lerSaude } from "@/react-app/utils/saudePc";
import { PERFIS, arredonda, discosTestaveis, lerResultado, queDisco, type Perfil, type Resultado } from "@/react-app/utils/velocidadeDisco";

const botao = "inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40";
const cartao = "rounded-2xl border border-slate-200 p-4 shadow-sm";
const mensagem = (e: unknown) => (typeof e === "string" ? e : e instanceof Error ? e.message : "Não deu certo agora.");

/** Teste de velocidade do disco, parte 1 (SPEC-40 E054): grava e lê um arquivo de teste que some no fim. */
export default function FerramentaVelocidadeDisco() {
  const exe = invocadorExe();
  const [discos, setDiscos] = useState<Disco[]>([]);
  const [letra, setLetra] = useState("");
  const [perfil, setPerfil] = useState<Perfil>("rapido");
  const [confirmar, setConfirmar] = useState(false);
  const [rodando, setRodando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultados, setResultados] = useState<Resultado[]>([]);

  useEffect(() => {
    if (!exe) return;
    let vivo = true;
    exe("saude_ler").then(v => {
      const d = lerSaude(v)?.discos ?? [];
      if (vivo) { setDiscos(d); setLetra(l => l || (d.find(x => x.letra.toUpperCase().startsWith("C"))?.letra ?? d[0]?.letra ?? "")); }
    }, () => { if (vivo) setErro("Não deu para ler os discos deste computador."); });
    return () => { vivo = false; };
  }, [exe]);

  if (!exe) {
    return (
      <div className="flex flex-col gap-3 py-4">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Gauge className="h-5 w-5 text-blue-600" />Velocidade do disco</h1>
        <p className={`${cartao} text-sm text-slate-600`}>O teste grava e lê um arquivo no disco do computador, por isso só funciona no NordTool para Windows.</p>
      </div>
    );
  }

  const opcoes = discosTestaveis(discos, perfil);
  const escolhido = opcoes.find(o => o.disco.letra === letra);
  const p = PERFIS.find(x => x.id === perfil)!;

  const testar = async () => {
    setConfirmar(false); setRodando(true); setErro(null);
    try {
      const r = lerResultado(await exe("velocidade_testar", { letra, perfil }));
      if (r) setResultados(rs => [r, ...rs].slice(0, 6)); else setErro("O NordTool para Windows respondeu algo que esta tela não entende. Atualize o NordTool.");
    } catch (e) { setErro(mensagem(e)); } finally { setRodando(false); }
  };

  return (
    <div className="flex flex-col gap-3 py-4">
      <h1 className="flex items-center gap-2 text-lg font-bold text-slate-800"><Gauge className="h-5 w-5 text-blue-600" />Velocidade do disco</h1>
      <p className="text-xs text-slate-500">Mede quanto o disco grava e lê por segundo, sem o cache do Windows. O teste cria um arquivo numa pasta própria do disco e apaga tudo no fim.</p>

      <div className={`${cartao} flex flex-col gap-3`}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Disco">
          {opcoes.map(o => (
            <button key={o.disco.letra} type="button" role="radio" aria-checked={letra === o.disco.letra} onClick={() => setLetra(o.disco.letra)}
              className={`${botao} ${letra === o.disco.letra ? "border-blue-600 bg-blue-50 text-blue-800" : ""}`}>
              <HardDrive className="h-3.5 w-3.5" />{o.disco.letra} {o.disco.nome && `(${o.disco.nome})`} · {tamanhoLegivel(o.disco.livre)} livres
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Perfil do teste">
          {PERFIS.map(x => (
            <button key={x.id} type="button" role="radio" aria-checked={perfil === x.id} onClick={() => setPerfil(x.id)}
              className={`${botao} ${perfil === x.id ? "border-blue-600 bg-blue-50 text-blue-800" : ""}`}>{x.nome}: {x.frase}</button>
          ))}
        </div>
        {escolhido && !escolhido.cabe && <p className="text-xs text-amber-700">{letra} não tem espaço livre para este perfil. Escolha um perfil menor ou libere espaço.</p>}
        {confirmar ? (
          <p className="flex flex-wrap items-center gap-2 text-xs text-slate-700">
            Gravar um arquivo de teste de {p.mb} MB em {letra}\NordTool-teste-velocidade, medir e apagar no fim?
            <button type="button" className={`${botao} border-blue-600 bg-blue-600 text-white`} onClick={testar}>Testar agora</button>
            <button type="button" className={botao} onClick={() => setConfirmar(false)}>Cancelar</button>
          </p>
        ) : (
          <button type="button" className={`${botao} self-start`} disabled={!escolhido?.cabe || rodando} onClick={() => setConfirmar(true)}>
            {rodando ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}{rodando ? "Testando… não feche esta tela" : "Testar a velocidade"}
          </button>
        )}
        {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-800">{erro}</p>}
      </div>

      {resultados.map((r, i) => (
        <div key={i} className={cartao}>
          <p className="text-sm font-bold text-slate-800">{r.letra} · {r.tamanhoMb} MB · {(r.duracaoMs / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} s</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <p className="rounded-xl bg-slate-50 p-2 text-xs text-slate-600">Gravar em sequência<span className="block text-xl font-bold text-slate-800">{arredonda(r.escrita)} MB/s</span></p>
            <p className="rounded-xl bg-slate-50 p-2 text-xs text-slate-600">Ler em sequência<span className="block text-xl font-bold text-slate-800">{arredonda(r.leitura)} MB/s</span></p>
            <p className="rounded-xl bg-slate-50 p-2 text-xs text-slate-600">Ler em blocos de 4 KB<span className="block text-xl font-bold text-slate-800">{arredonda(r.iops)} por segundo</span>{arredonda(r.aleatoria)} MB/s</p>
          </div>
          <p className="mt-2 text-xs text-slate-600">{queDisco(r)}</p>
        </div>
      ))}
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Cpu, Download, Loader2, RefreshCw } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { lerHardware, resumo, usoDaMemoria, type Hardware } from "@/react-app/utils/hardware";

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-slate-100 py-1.5 text-sm last:border-0">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className="text-right font-medium text-slate-800">{valor || "não informado"}</dd>
    </div>
  );
}

function Cartao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-2 text-sm font-bold text-slate-700">{titulo}</h2>
      <dl>{children}</dl>
    </section>
  );
}

/** Painel de hardware (SPEC-40 E051): processador, memória, placa-mãe e vídeo. Só lê; não grava nada. */
export default function FerramentaHardware() {
  const exe = invocadorExe();
  const [hardware, setHardware] = useState<Hardware | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  // Resposta de uma leitura antiga (ou depois de sair da tela) não muda a tela.
  const vez = useRef(0);

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true);
    setErro(null);
    exe("hardware_ler")
      .then(v => {
        if (n !== vez.current) return;
        const h = lerHardware(v);
        if (h) setHardware(h); else setErro("A resposta do Exe veio num formato estranho.");
      })
      .catch(e => { if (n === vez.current) setErro(typeof e === "string" ? e : "Não deu para ler o hardware."); })
      .finally(() => { if (n === vez.current) setLendo(false); });
  }, [exe]);

  useEffect(() => {
    ler();
    const leituras = vez;
    return () => { leituras.current++; };
  }, [ler]);

  const copiar = () => {
    if (!hardware) return;
    void navigator.clipboard?.writeText(resumo(hardware)).then(() => { setCopiado(true); setTimeout(() => setCopiado(false), 2000); });
  };

  if (!exe) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="flex items-center gap-3 text-xl font-bold text-slate-800"><Cpu className="h-6 w-6 text-blue-600" />Painel de hardware</h1>
          <p className="text-sm text-slate-600">O painel lê as peças do computador, por isso só funciona no NordTool para Windows.</p>
          <a href={ENDERECO_EXE} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-bold text-white hover:bg-slate-700">
            <Download className="h-4 w-4" />Baixar o Exe para Windows
          </a>
        </section>
      </div>
    );
  }

  const p = hardware?.processador;
  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-bold text-slate-800"><Cpu className="h-5 w-5 text-blue-600" />Painel de hardware</h1>
        <button type="button" onClick={ler} disabled={lendo} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
          <RefreshCw className="h-4 w-4" />Ler de novo
        </button>
        <button type="button" onClick={copiar} disabled={!hardware} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40">
          {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copiado ? "Copiado" : "Copiar resumo"}
        </button>
      </div>
      <p className="text-xs text-slate-500">Lido do próprio Windows, sem programa de fora. Nada é gravado nem enviado.</p>
      {erro && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}
      {lendo && !hardware && <p role="status" className="flex items-center gap-2 text-sm text-slate-500"><Loader2 className="h-4 w-4 animate-spin" />Lendo…</p>}
      {hardware && p && (
        <div className="grid gap-3 md:grid-cols-2">
          <Cartao titulo="Processador">
            <Linha rotulo="Modelo" valor={p.nome} />
            <Linha rotulo="Fabricante" valor={p.fabricante} />
            <Linha rotulo="Núcleos e linhas" valor={p.nucleos ? `${p.nucleos} núcleos, ${p.linhas} linhas` : ""} />
            <Linha rotulo="Frequência base" valor={p.mhz ? `${new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 2 }).format(p.mhz / 1000)} GHz` : ""} />
          </Cartao>
          <Cartao titulo="Memória">
            <Linha rotulo="Total" valor={hardware.memoria.total ? tamanhoLegivel(hardware.memoria.total) : ""} />
            <Linha rotulo="Livre agora" valor={hardware.memoria.total ? tamanhoLegivel(hardware.memoria.livre) : ""} />
            <Linha rotulo="Em uso" valor={hardware.memoria.total ? `${usoDaMemoria(hardware.memoria)}%` : ""} />
          </Cartao>
          <Cartao titulo="Placa-mãe e BIOS">
            {hardware.placa.computador && <Linha rotulo="Computador" valor={hardware.placa.computador} />}
            <Linha rotulo="Placa-mãe" valor={[hardware.placa.fabricante, hardware.placa.modelo].filter(Boolean).join(" ")} />
            <Linha rotulo="BIOS" valor={hardware.placa.bios} />
            <Linha rotulo="Data da BIOS" valor={hardware.placa.biosData} />
          </Cartao>
          <Cartao titulo="Vídeo">
            {hardware.videos.length === 0 && <Linha rotulo="Placa de vídeo" valor="" />}
            {hardware.videos.map(v => (
              <Linha key={v.nome} rotulo={v.nome} valor={[v.memoria ? tamanhoLegivel(v.memoria) : "", v.driver && `driver ${v.driver}`].filter(Boolean).join(" · ") || "sem memória informada"} />
            ))}
          </Cartao>
        </div>
      )}
      <p className="text-xs text-slate-400">Temperaturas e ventoinhas chegam numa próxima etapa.</p>
    </div>
  );
}

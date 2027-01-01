import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, Cpu, Download, FileDown, Loader2, RefreshCw } from "lucide-react";

import { invocadorExe } from "@/react-app/utils/appExe";
import { ENDERECO_EXE } from "@/react-app/utils/appAndroid";
import { tamanhoLegivel } from "@/react-app/utils/explorador";
import { lerHardware, resumo, usoDaMemoria, type Hardware } from "@/react-app/utils/hardware";
import { baixarArquivo } from "@/react-app/utils/baixarArquivo";
import { linhas as linhasInventario, lerInventario, paraCsv, paraHtml, type Inventario } from "@/react-app/utils/inventario";
import { tabelaEmPdf, type Coluna } from "@/react-app/utils/tabelaExportar";

const COLUNAS_INVENTARIO: Coluna[] = [{ titulo: "Seção", peso: 1 }, { titulo: "Item", peso: 2.2 }, { titulo: "Valor", peso: 2.8 }];

/** Baixa o arquivo pelo próprio app (vai para a pasta de downloads da pessoa); nada é enviado. */
function baixar(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = Object.assign(document.createElement("a"), { href: url, download: nome });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-slate-100 py-1.5 text-sm last:border-0">
      <dt className="text-slate-500">{rotulo}</dt>
      <dd className="text-right font-medium text-slate-800">{valor || "não informado"}</dd>
    </div>
  );
}

function Cartao({ titulo, rolar, children }: { titulo: string; rolar?: boolean; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="mb-2 text-sm font-bold text-slate-700">{titulo}</h2>
      <dl className={rolar ? "max-h-64 overflow-y-auto" : undefined}>{children}</dl>
    </section>
  );
}

/** Painel de hardware (SPEC-40 E051) e inventário exportável (E055): peças, Windows, discos e programas. Só lê. */
export default function FerramentaHardware() {
  const exe = invocadorExe();
  const [hardware, setHardware] = useState<Hardware | null>(null);
  const [lendo, setLendo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [inventario, setInventario] = useState<Inventario | null>(null);
  // Resposta de uma leitura antiga (ou depois de sair da tela) não muda a tela.
  const vez = useRef(0);

  const ler = useCallback(() => {
    if (!exe) return;
    const n = ++vez.current;
    setLendo(true);
    setErro(null);
    // O inventário (E055) vem à parte: se faltar, o painel da E051 continua.
    exe("inventario_ler").then(v => { if (n === vez.current) setInventario(lerInventario(v)); }).catch(() => { if (n === vez.current) setInventario(null); });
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

  const exportar = async (tipo: "html" | "csv" | "xlsx" | "pdf") => {
    if (!inventario) return;
    const dia = new Date().toISOString().slice(0, 10), linhas = linhasInventario(inventario);
    if (tipo === "html") baixar(`inventario-${dia}.html`, paraHtml(inventario, new Date()), "text/html;charset=utf-8");
    else if (tipo === "csv") baixar(`inventario-${dia}.csv`, paraCsv(inventario), "text/csv;charset=utf-8");
    else if (tipo === "pdf") {
      const bytes = await tabelaEmPdf("Inventário do computador", [inventario.sistema.nome, inventario.hardware.processador.nome].filter(Boolean).join(" · "), COLUNAS_INVENTARIO, linhas);
      baixarArquivo(new File([bytes as Uint8Array<ArrayBuffer>], `inventario-${dia}.pdf`, { type: "application/pdf" }));
    } else {
      const { tabelaEmXlsx, XLSX_MIME } = await import("@/react-app/utils/tabelaXlsx");
      baixarArquivo(new File([tabelaEmXlsx("Inventário", "Inventário do computador", COLUNAS_INVENTARIO, linhas)], `inventario-${dia}.xlsx`, { type: XLSX_MIME }));
    }
  };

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
        {(["pdf", "xlsx", "html", "csv"] as const).map(t => (
          <button key={t} type="button" onClick={() => void exportar(t)} disabled={!inventario} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40">
            <FileDown className="h-4 w-4" />Exportar {t.toUpperCase()}
          </button>
        ))}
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
          {inventario && (
            <>
              <Cartao titulo="Windows e discos">
                <Linha rotulo="Windows" valor={[inventario.sistema.nome, inventario.sistema.versao].filter(Boolean).join(" ")} />
                <Linha rotulo="Build" valor={inventario.sistema.build} />
                {inventario.discos.map(d => (
                  <Linha key={d.letra} rotulo={`${d.letra} ${d.nome}`.trim()} valor={`${tamanhoLegivel(d.livre)} livres de ${tamanhoLegivel(d.total)}`} />
                ))}
              </Cartao>
              <Cartao titulo={`Programas instalados (${inventario.programas.length})`} rolar>
                {inventario.programas.map(g => <Linha key={`${g.nome}-${g.versao}`} rotulo={g.nome} valor={[g.versao, g.fabricante].filter(Boolean).join(" · ")} />)}
              </Cartao>
            </>
          )}
        </div>
      )}
      <p className="text-xs text-slate-400">Temperaturas e ventoinhas chegam numa próxima etapa.</p>
    </div>
  );
}

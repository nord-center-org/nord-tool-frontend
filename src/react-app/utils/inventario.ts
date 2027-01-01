/**
 * Inventário do computador (SPEC-40 E055): ler o que o Exe devolve (src-tauri/src/inventario.rs) e montar o HTML e
 * o CSV da exportação. A exportação é um download do próprio app: nada é enviado.
 */
import { tamanhoLegivel } from "./explorador.ts";
import { lerHardware, usoDaMemoria, type Hardware } from "./hardware.ts";

export interface Sistema { nome: string; versao: string; build: string }
export interface Disco { letra: string; nome: string; formato: string; total: number; livre: number; removivel: boolean }
export interface Programa { nome: string; versao: string; fabricante: string }
export interface Inventario { hardware: Hardware; sistema: Sistema; discos: Disco[]; programas: Programa[] }

const texto = (v: unknown): string => (typeof v === "string" ? v : "");
const numero = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);
const objeto = (v: unknown): Record<string, unknown> => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Confere o que o Exe mandou; item estranho sai da lista, e formato estranho devolve null. */
export function lerInventario(v: unknown): Inventario | null {
  const o = objeto(v);
  const hardware = lerHardware(o.hardware);
  if (!hardware || !Array.isArray(o.discos) || !Array.isArray(o.programas)) return null;
  const s = objeto(o.sistema);
  return {
    hardware,
    sistema: { nome: texto(s.nome), versao: texto(s.versao), build: texto(s.build) },
    discos: o.discos.map(objeto).filter(d => texto(d.letra)).map(d => ({
      letra: texto(d.letra), nome: texto(d.nome), formato: texto(d.formato), total: numero(d.total), livre: Math.min(numero(d.livre), numero(d.total)), removivel: d.removivel === true,
    })),
    programas: o.programas.map(objeto).filter(p => texto(p.nome)).map(p => ({ nome: texto(p.nome), versao: texto(p.versao), fabricante: texto(p.fabricante) })),
  };
}

/** As linhas do inventário, em seções: [seção, item, valor]. */
export function linhas(inv: Inventario): [string, string, string][] {
  const h = inv.hardware, p = h.processador;
  return [
    ["Windows", "Versão", [inv.sistema.nome, inv.sistema.versao].filter(Boolean).join(" ")],
    ["Windows", "Build", inv.sistema.build],
    ["Processador", "Modelo", p.nome],
    ["Processador", "Núcleos e linhas", p.nucleos ? `${p.nucleos} núcleos, ${p.linhas} linhas` : ""],
    ["Memória", "Total", h.memoria.total ? tamanhoLegivel(h.memoria.total) : ""],
    ["Memória", "Em uso", h.memoria.total ? `${usoDaMemoria(h.memoria)}%` : ""],
    ["Placa-mãe", "Modelo", [h.placa.fabricante, h.placa.modelo].filter(Boolean).join(" ")],
    ["Placa-mãe", "BIOS", [h.placa.bios, h.placa.biosData].filter(Boolean).join(", ")],
    ...h.videos.map((v): [string, string, string] => ["Vídeo", v.nome, v.memoria ? tamanhoLegivel(v.memoria) : ""]),
    ...inv.discos.map((d): [string, string, string] => ["Disco", `${d.letra} ${d.nome}`.trim(), `${tamanhoLegivel(d.livre)} livres de ${tamanhoLegivel(d.total)} (${d.formato}${d.removivel ? ", removível" : ""})`]),
    ...inv.programas.map((g): [string, string, string] => ["Programa", g.nome, [g.versao, g.fabricante].filter(Boolean).join(" · ")]),
  ];
}

/** CSV com separador ponto e vírgula (abre certo no Excel em português) e aspas em todo campo. */
export function paraCsv(inv: Inventario): string {
  const campo = (t: string) => `"${t.replace(/"/g, '""')}"`;
  return "\uFEFF" + [["Seção", "Item", "Valor"], ...linhas(inv)].map(l => l.map(campo).join(";")).join("\r\n") + "\r\n";
}

const escapar = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Página HTML sozinha, sem script e sem nada de fora, para abrir em qualquer navegador. */
export function paraHtml(inv: Inventario, quando: Date): string {
  const corpo = linhas(inv).map(([s, i, v]) => `<tr><td>${escapar(s)}</td><td>${escapar(i)}</td><td>${escapar(v)}</td></tr>`).join("\n");
  const data = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(quando);
  return `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>Inventário do computador</title>
<style>body{font-family:system-ui,sans-serif;margin:2rem;color:#1e293b}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #e2e8f0;padding:.35rem .5rem;text-align:left;font-size:14px}th{background:#f1f5f9}</style>
</head><body><h1>Inventário do computador</h1><p>Gerado pelo NordTool em ${escapar(data)}.</p>
<table><thead><tr><th>Seção</th><th>Item</th><th>Valor</th></tr></thead><tbody>
${corpo}
</tbody></table></body></html>
`;
}

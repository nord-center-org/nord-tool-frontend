/** Teste de velocidade do disco, parte 1 (SPEC-40 E054): confere o que o Exe devolve e diz em palavras o que o número quer dizer. */
import type { Disco } from "./inventario.ts";

export type Perfil = "rapido" | "padrao" | "completo";
export const PERFIS: { id: Perfil; nome: string; mb: number; frase: string }[] = [
  { id: "rapido", nome: "Rápido", mb: 64, frase: "64 MB, alguns segundos" },
  { id: "padrao", nome: "Padrão", mb: 256, frase: "256 MB, mais próximo do uso real" },
  { id: "completo", nome: "Completo", mb: 1024, frase: "1 GB, para comparar com outros testes" },
];
export const FOLGA_BYTES = 2 * 1024 ** 3;

export interface Resultado { letra: string; tamanhoMb: number; escrita: number; leitura: number; iops: number; aleatoria: number; duracaoMs: number }

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);

export function lerResultado(v: unknown): Resultado | null {
  const x = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  if (typeof x.letra !== "string" || typeof x.escrita_mb_s !== "number") return null;
  return { letra: x.letra.slice(0, 3), tamanhoMb: num(x.tamanho_mb), escrita: num(x.escrita_mb_s), leitura: num(x.leitura_mb_s), iops: num(x.aleatoria_iops), aleatoria: num(x.aleatoria_mb_s), duracaoMs: num(x.duracao_ms) };
}

/** Os discos que podem entrar no teste: com letra e espaço livre para o perfil, com a mesma folga que o Exe exige. */
export function discosTestaveis(discos: Disco[], perfil: Perfil): { disco: Disco; cabe: boolean }[] {
  const mb = PERFIS.find(p => p.id === perfil)!.mb;
  return discos.filter(d => /^[A-Z]:/i.test(d.letra) && d.total > 0)
    .map(disco => ({ disco, cabe: disco.livre >= mb * 1024 ** 2 * 2 + FOLGA_BYTES }));
}

/** O tipo de disco que a leitura em sequência sugere, numa frase simples. */
export function queDisco(r: Resultado): string {
  if (r.leitura >= 1500) return "Velocidade de SSD NVMe: ótimo para programas pesados e projetos grandes.";
  if (r.leitura >= 350) return "Velocidade de SSD SATA: bom para o dia a dia e para abrir projetos.";
  if (r.leitura >= 60) return "Velocidade de HD ou pendrive bom: serve para guardar, mas abre projetos devagar.";
  return "Velocidade baixa: o disco pode estar velho, cheio ou com problema. Vale olhar a saúde dele.";
}

export const arredonda = (v: number) => (v >= 100 ? Math.round(v).toLocaleString("pt-BR") : v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }));

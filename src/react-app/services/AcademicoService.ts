import { apiFetch } from "./apiClient";
import type { MateriaNova, TipoAvaliacao, TipoMaterial } from "@/react-app/utils/academico";

export interface Materia { id: number; idCurso: number; nmMateria: string; nmProfessor: string | null; nrSemestre: number | null; nrOrdem: number; qtItens: number }

export interface Curso {
  id: number; nmCurso: string; nmInstituicao: string | null; txPeriodo: string | null; txEmenta?: string | null;
  dhCriacao: string; dhAlteracao: string; qtMaterias: number;
  /** Só com o curso aberto. */
  materias?: Materia[];
}

export interface Avaliacao {
  id: number; idMateria: number; nmMateria: string; idCurso: number; nmCurso: string; cdTipo: TipoAvaliacao; nmTitulo: string;
  /** AAAA-MM-DD; segue o item do cronograma quando ele existe. */
  dtAvaliacao: string; nmHorario: string | null; txObservacao: string | null;
  idCronogramaSemanal: number | null; nmStatusCronograma: string | null;
}

export interface CursoForm { nmCurso: string; nmInstituicao?: string | null; txPeriodo?: string | null; txEmenta?: string | null; materias?: MateriaNova[]; criarCadernos?: boolean }
export interface MateriaForm { nmMateria: string; nmProfessor?: string | null; nrSemestre?: number | null; nrOrdem?: number | null }
export interface AvaliacaoForm {
  idMateria: number; cdTipo: TipoAvaliacao; nmTitulo: string; dtAvaliacao: string; nmHorario?: string | null; txObservacao?: string | null; inCronograma: boolean;
}

const BASE = "/academico";
const corpo = (metodo: string, dados: unknown) => ({ method: metodo, body: JSON.stringify(dados) });

export const academicoService = {
  cursos: async () => (await apiFetch<Curso[]>(`${BASE}/cursos`)) ?? [],
  curso: (id: number) => apiFetch<Curso>(`${BASE}/cursos/${id}`),
  criarCurso: (f: CursoForm) => apiFetch<Curso>(`${BASE}/cursos`, corpo("POST", f)),
  alterarCurso: (id: number, f: CursoForm) => apiFetch<Curso>(`${BASE}/cursos/${id}`, corpo("PUT", f)),
  excluirCurso: async (id: number) => { await apiFetch(`${BASE}/cursos/${id}`, { method: "DELETE" }); },
  criarMateria: (idCurso: number, f: MateriaForm) => apiFetch<Materia>(`${BASE}/cursos/${idCurso}/materias`, corpo("POST", f)),
  alterarMateria: (id: number, f: MateriaForm) => apiFetch<Materia>(`${BASE}/materias/${id}`, corpo("PUT", f)),
  excluirMateria: async (id: number) => { await apiFetch(`${BASE}/materias/${id}`, { method: "DELETE" }); },
  criarMaterial: (idMateria: number, cdTipo: TipoMaterial, nmTitulo: string) =>
    apiFetch<{ cdTipo: TipoMaterial; id: number; nmTitulo: string }>(`${BASE}/materias/${idMateria}/materiais`, corpo("POST", { cdTipo, nmTitulo })),
  ligarMaterial: async (cdTipo: TipoMaterial, id: number, idMateria: number | null) => {
    await apiFetch(`${BASE}/materiais/${cdTipo}/${id}${idMateria != null ? `?idMateria=${idMateria}` : ""}`, { method: "PUT" });
  },
  avaliacoes: async (idCurso?: number) => (await apiFetch<Avaliacao[]>(`${BASE}/avaliacoes${idCurso ? `?idCurso=${idCurso}` : ""}`)) ?? [],
  criarAvaliacao: (f: AvaliacaoForm) => apiFetch<Avaliacao>(`${BASE}/avaliacoes`, corpo("POST", f)),
  alterarAvaliacao: (id: number, f: AvaliacaoForm) => apiFetch<Avaliacao>(`${BASE}/avaliacoes/${id}`, corpo("PUT", f)),
  excluirAvaliacao: async (id: number) => { await apiFetch(`${BASE}/avaliacoes/${id}`, { method: "DELETE" }); },
};

export const CHAVE_OBRA_CONTROLE_CHAVES = '@NordTool:controle_chaves_obra';
export const EVENTO_OBRA_CONTROLE_CHAVES = 'nordtool:controle-chaves-obra';
export const CHAVE_RETIRANTES_FREQUENTES = '@NordTool:controle_chaves_retirantes';

/**
 * Obra escolhida em Configurações. Guarda o id que veio do servidor (id da fase); valores antigos (N1, N2, EN)
 * continuam valendo, porque o servidor também aceita a sigla da fase.
 */
export const lerObraControleChaves = (): string => (localStorage.getItem(CHAVE_OBRA_CONTROLE_CHAVES) ?? '').trim();

export const salvarObraControleChaves = (idObra: string) => {
  const valor = idObra.trim();
  if (!valor) localStorage.removeItem(CHAVE_OBRA_CONTROLE_CHAVES);
  else localStorage.setItem(CHAVE_OBRA_CONTROLE_CHAVES, valor);
  window.dispatchEvent(new CustomEvent(EVENTO_OBRA_CONTROLE_CHAVES));
};

/** Contagem de retiradas por pessoa neste aparelho (para sugerir quem mais retira). */
export const lerRetirantesFrequentes = (): Record<string, number> => {
  try {
    const valor: unknown = JSON.parse(localStorage.getItem(CHAVE_RETIRANTES_FREQUENTES) ?? '{}');
    return valor && typeof valor === 'object' && !Array.isArray(valor) ? valor as Record<string, number> : {};
  } catch {
    return {};
  }
};

export const salvarRetirantesFrequentes = (contagem: Record<string, number>) => {
  try {
    localStorage.setItem(CHAVE_RETIRANTES_FREQUENTES, JSON.stringify(contagem));
  } catch {
    // Sem espaço no navegador: a sugestão é só um atalho.
  }
};

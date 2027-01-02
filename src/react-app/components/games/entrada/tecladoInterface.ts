/** A interface focada tem prioridade sobre os atalhos de jogo para ativação nativa.
 * Não sequestra as setas de movimento no campo; modais e campos editáveis são isolados.
 */
export function teclaDaInterface(e: Pick<KeyboardEvent, "target" | "key" | "code" | "defaultPrevented">): boolean {
  if (e.defaultPrevented) return true;
  const alvo = e.target as Element | null;
  if (typeof alvo?.closest !== "function") return false;
  if (alvo.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [data-sem-atalho]')) return true;
  const ativa = e.key === "Enter" || e.key === " " || e.code === "Enter" || e.code === "NumpadEnter" || e.code === "Space";
  return ativa && !!alvo.closest('button, a[href], summary, [role="button"], [role="link"], [role="menuitem"], [role="tab"]');
}

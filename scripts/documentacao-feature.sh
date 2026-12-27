#!/usr/bin/env bash
# Documentação obrigatória nos PRs (SPEC-24 E05). Modelo em nord-center-infra-agent/templates/documentacao-feature/;
# cada repositório de código tem uma cópia idêntica em scripts/documentacao-feature.sh. A mesma regra está no MCP
# (mcp/server/documentacao-feature.ts): mudou aqui, mude lá e nas cópias.
#
# Uso: scripts/documentacao-feature.sh <branch>
#   Um PR feature-<slug>[-vN] ou fix-<slug>[-<resumo>] para develop só passa quando a branch de mesmo nome na infra
#   altera features/<slug>/ (ou já entrou na infra por um PR mesclado). As outras branches ficam fora.
# Variáveis:
#   INFRA_REPO      repositório da infra (padrão nord-center-org/nord-center-infra-agent). A infra é pública.
#   ARQUIVOS_INFRA  arquivo com a lista dos arquivos da branch na infra, um por linha (testes); "ausente" simula a
#                   branch inexistente. Sem a variável, a lista vem da API do GitHub pelo gh (GH_TOKEN).
#   ARQUIVOS_PR     arquivo com os arquivos alterados no PR, um por linha: *Controller.java sem collections/ na infra
#                   gera aviso, sem bloquear.
# Saída: 0 com a documentação (ou branch fora da regra); 1 sem a documentação; 2 erro (falha fechada).
set -euo pipefail

erro() { echo "documentacao-feature: $*" >&2; exit 2; }
[ $# -eq 1 ] || erro "uso: $0 <branch>"
branch=$1
infra=${INFRA_REPO:-nord-center-org/nord-center-infra-agent}

if [[ ! $branch =~ ^(feature|fix)-(.+)$ ]]; then
  echo "Documentação da feature: $branch não é feature- nem fix-; fora da regra."
  exit 0
fi
tipo=${BASH_REMATCH[1]}
resto=${BASH_REMATCH[2]}

arquivos_infra() {
  if [ -n "${ARQUIVOS_INFRA:-}" ]; then
    [ "$ARQUIVOS_INFRA" = ausente ] && return 3
    cat "$ARQUIVOS_INFRA"
    return 0
  fi
  local lista saida
  if saida=$(gh api "repos/$infra/compare/develop...$branch" --jq '.files[].filename' 2>&1); then
    lista=$saida
  elif [[ $saida == *"404"* || $saida == *"Not Found"* ]]; then
    lista=""
  else
    erro "não consegui comparar a branch na infra: $saida"
  fi
  if [ -n "$lista" ]; then printf '%s\n' "$lista"; return 0; fi
  # A branch pode já ter entrado na infra: vale o PR mesclado de mesmo nome.
  local numero
  numero=$(gh api "repos/$infra/pulls?state=closed&base=develop&head=${infra%%/*}:$branch&per_page=20" \
    --jq '[.[] | select(.merged_at != null)][0].number // empty') || erro "não consegui listar os PRs da infra."
  [ -n "$numero" ] || return 3
  gh api --paginate "repos/$infra/pulls/$numero/files?per_page=100" --jq '.[].filename' || erro "não consegui ler os arquivos do PR $numero da infra."
}

set +e
lista=$(arquivos_infra)
codigo=$?
set -e
instrucao="Abra na infra ($infra) a branch $branch, com a ficha e o vN.md em features/<slug>/ (ou a linha em \"Correções\", num fix), e rode este job de novo (policies/features.md)."
if [ $codigo -eq 3 ]; then
  echo "Documentação da feature: a infra não tem a branch $branch nem um PR mesclado com esse nome. $instrucao"
  exit 1
fi
[ $codigo -eq 0 ] || exit 2

# Etapa de spec (feature-spec-NN-eMM-…): a documentação fica em specs/SPEC-NN-*/ ou em qualquer features/<slug>/.
if [[ $branch =~ ^(feature|fix)-spec-([0-9]{2})- ]]; then
  spec=${BASH_REMATCH[2]}
  if printf '%s\n' "$lista" | grep -Eq "^specs/SPEC-$spec-[^/]+/|^features/[^/]+/"; then
    echo "Documentação da etapa da SPEC-$spec na branch $branch da infra."
    exit 0
  fi
  echo "Documentação da feature: a branch $branch da infra não altera specs/SPEC-$spec-…/ nem features/. Registre a etapa na ficha da spec (policies/specs.md) ou a feature em features/<slug>/ e rode este job de novo."
  exit 1
fi

corresponde() {
  local pasta=$1
  if [ "$tipo" = feature ]; then
    [ "$resto" = "$pasta" ] || [[ $resto =~ ^${pasta//./\\.}-v[0-9]+$ ]]
  else
    [ "$resto" = "$pasta" ] || [[ $resto == "$pasta"-* ]]
  fi
}

pastas=()
while IFS= read -r pasta; do
  [ -n "$pasta" ] && corresponde "$pasta" && pastas+=("$pasta")
done < <(printf '%s\n' "$lista" | sed -n 's#^features/\([^/][^/]*\)/.*#\1#p' | sort -u)

if [ ${#pastas[@]} -eq 0 ]; then
  echo "Documentação da feature: a branch $branch da infra não altera a pasta da feature em features/. $instrucao"
  exit 1
fi
echo "Documentação da feature em features/${pastas[*]}/ na branch $branch da infra."

if [ -n "${ARQUIVOS_PR:-}" ] && grep -q 'Controller\.java$' "$ARQUIVOS_PR" && ! printf '%s\n' "$lista" | grep -q '^collections/'; then
  echo "::warning::O PR altera *Controller.java e a branch $branch da infra não mexe em collections/: confira na revisão se o endpoint precisa de collection (SPEC-24 E04)."
fi
exit 0

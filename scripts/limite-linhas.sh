#!/usr/bin/env bash
# Limite de linhas por parte (SPEC-01 E03, decisão D1). Modelo em nord-center-infra-agent/templates/limite-linhas/;
# cada repositório tem uma cópia idêntica em scripts/limite-linhas.sh. A regra vem de config/programacao-incremental.json
# na infra: mudou um padrão lá, mude aqui e nas cópias.
#
# Uso: scripts/limite-linhas.sh <base> [head]
#   Soma as linhas inseridas e removidas de `git diff --numstat <base>...<head>` (head padrão: HEAD).
#   Lockfiles, arquivos gerados, testes, cargas SQL e Markdown não contam; binários também não.
# Variáveis:
#   LIMITE_LINHAS  limite (padrão 500).
#   MECANICO=true  PR feito por ferramenta (rótulo `mecanico`); passa acima do limite só com COMANDO preenchido.
#   COMANDO        o comando que gerou a mudança (linha `Comando:` da descrição do PR).
#   COMMITS_PARTES SHAs (separados por espaço ou linha) dos squashes das partes <mãe>-NNN já mescladas na mãe
#                  (ou dos merge commits, quando a parte entrou por merge: valem os commits que ela trouxe).
#                  No PR da mãe, esses commits já passaram pelo limite e não contam de novo; contam só os
#                  commits feitos direto na mãe (merges de develop ficam fora).
# Saída: 0 dentro do limite (ou mecânico com comando); 1 acima do limite; 2 erro (falha fechada).
set -euo pipefail

NAO_CONTAM=(
  # lockfiles
  'package-lock.json' 'npm-shrinkwrap.json' 'yarn.lock' 'pnpm-lock.yaml' 'Cargo.lock'
  # gerados
  'dist/*' 'build/*' 'target/*' '*.min.js' '*.min.css'
  # testes
  'src/test/*' '*.test.ts' '*.test.tsx' '*.test.js' '*.test.mjs' '*.spec.ts' '*.spec.tsx'
  # cargasSql
  'DML/*' '*.csv'
  # documentacao
  '*.md'
)

erro() { echo "limite-linhas: $*" >&2; exit 2; }

[ $# -ge 1 ] && [ $# -le 2 ] || erro "uso: $0 <base> [head]"
base=$1
head=${2:-HEAD}
limite=${LIMITE_LINHAS:-500}
[[ $limite =~ ^[0-9]+$ ]] || erro "LIMITE_LINHAS inválido: $limite"
git rev-parse --verify --quiet "$base^{commit}" >/dev/null || erro "base não encontrada: $base (rode git fetch da branch de destino)"
git rev-parse --verify --quiet "$head^{commit}" >/dev/null || erro "head não encontrado: $head"

# Sem barra: compara o nome do arquivo; com barra: o caminho desde a raiz.
nao_conta() {
  local caminho=$1 nome=${1##*/} padrao
  for padrao in "${NAO_CONTAM[@]}"; do
    if [[ $padrao == */* ]]; then
      # shellcheck disable=SC2053
      [[ $caminho == $padrao ]] && return 0
    else
      # shellcheck disable=SC2053
      [[ $nome == $padrao ]] && return 0
    fi
  done
  return 1
}

saida=$(mktemp)
trap 'rm -f "$saida"' EXIT
partes=${COMMITS_PARTES:-}
if [ -n "${partes//[[:space:]]/}" ]; then
  # Parte mesclada por merge commit em vez de squash: os commits que ela trouxe (do 1º ao 2º pai) já passaram pelo
  # limite no PR da parte, como o squash passaria.
  for p in $partes; do
    if git rev-parse --verify --quiet "$p^2" >/dev/null; then
      partes+=" $(git rev-list --no-merges "$p^1..$p^2" | tr '\n' ' ')"
    fi
  done
  # PR da mãe: soma só os commits que não vieram de uma parte já conferida.
  diretos=()
  commits=$(git rev-list --no-merges "$base..$head") || erro "git rev-list $base..$head falhou"
  for c in $commits; do
    case " $(echo $partes) " in *" $c "*) ;; *) diretos+=("$c") ;; esac
  done
  echo "Branch mãe: $(($(echo "$commits" | grep -c .) - ${#diretos[@]})) commit(s) de partes já conferidas; ${#diretos[@]} feito(s) direto na mãe."
  for c in "${diretos[@]}"; do
    git -c core.quotepath=off show --format= --numstat -z -M "$c" >>"$saida" || erro "git show $c falhou"
  done
else
  git -c core.quotepath=off diff --numstat -z -M "$base...$head" >"$saida" || erro "git diff $base...$head falhou"
fi

total=0
fora=0
contados=()
# Com -z: "inseridas<TAB>removidas<TAB>caminho\0"; renomeado: "inseridas<TAB>removidas<TAB>\0antigo\0novo\0".
while IFS= read -r -d '' registro; do
  IFS=$'\t' read -r inseridas removidas caminho <<<"$registro"
  if [ -z "$caminho" ]; then
    IFS= read -r -d '' _antigo || erro "saída do git diff inesperada"
    IFS= read -r -d '' caminho || erro "saída do git diff inesperada"
  fi
  if [ "$inseridas" = "-" ]; then continue; fi # binário
  linhas=$((inseridas + removidas))
  if nao_conta "$caminho"; then
    fora=$((fora + linhas))
  else
    total=$((total + linhas))
    contados+=("$linhas $caminho")
  fi
done <"$saida"

echo "Limite de linhas: $total contadas de $limite (fora da conta: $fora em lockfiles, gerados, testes, cargas SQL e Markdown)."
if [ ${#contados[@]} -gt 0 ]; then
  printf '%s\n' "${contados[@]}" | sort -rn | awk 'NR <= 20 { print "  " $0 }'
fi

if [ "$total" -le "$limite" ]; then exit 0; fi
if [ "${MECANICO:-false}" = "true" ]; then
  if [ -n "${COMANDO:-}" ]; then
    echo "Acima do limite, mas a mudança é mecânica (rótulo mecanico). Comando: $COMANDO"
    exit 0
  fi
  echo "Rótulo mecanico sem a linha 'Comando: <comando>' na descrição do PR." >&2
  exit 1
fi
echo "Acima do limite de $limite linhas: divida em partes <mãe>-001, <mãe>-002… (policies/features.md). Mudança feita por ferramenta: rótulo mecanico e a linha 'Comando: <comando>' na descrição, sem alteração manual junto." >&2
exit 1

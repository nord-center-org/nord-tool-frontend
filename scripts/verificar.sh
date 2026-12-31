#!/usr/bin/env bash
# Roda localmente os gates bloqueantes do CI deste repositório (SPEC-01 E09), na mesma ordem e com os
# mesmos comandos, para o PR não descobrir no GitHub o que dava para ver antes do push.
#
# Uso: scripts/verificar.sh [base]   (base padrão: origin/develop; numa parte <mãe>-NNN, passe origin/<mãe>)
#
# Gate do CI                                   Aqui
# Pipeline / Lint, Build & Testes              npm ci, npm run lint, npm run build e npm test
# Pipeline / Secret Scanning                   gitleaks nos commits novos desde a base
# Limite de linhas                             scripts/limite-linhas.sh <base>
# Pipeline / Análise de Vulnerabilidades       node scripts/vulnerabilidades.mjs excecoes
#   (só as exceções; o npm audit precisa de rede e o Trivy da imagem Docker, e os dois reprovam no CI)
# Pipeline / Análise de Vulnerabilidades       node scripts/licencas.mjs conferir (com --cargo se houver cargo)
#
# O npm ci reinstala node_modules a partir do package-lock.json, como no CI.
# Precisa de: git, o Node do .node-version e gitleaks 8.19+. Falta de ferramenta reprova, como no CI.
# Saída: 0 se todos os gates passam; 1 se algum falha (todos rodam e o resumo lista os que falharam);
#        2 se a base não existe.
set -uo pipefail

raiz="$(git rev-parse --show-toplevel)"
cd "$raiz"
base="${1:-origin/develop}"
git rev-parse --verify --quiet "$base^{commit}" >/dev/null || { echo "verificar: base $base não encontrada. Rode: git fetch origin" >&2; exit 2; }

falhas=()
etapa() { # etapa <nome> <comando...>
  local nome="$1"; shift
  echo "▶ $nome"
  if "$@"; then echo "✔ $nome"; else echo "✘ $nome"; falhas+=("$nome"); fi
}
precisa() { command -v "$1" >/dev/null || { echo "  $1 não instalado: $2" >&2; return 1; }; }

lint_build_testes() {
  local esperado versao
  esperado="$(tr -d '[:space:]' < .node-version)"
  precisa npm "instale o Node $esperado" || return 1
  versao="$(node -p 'process.versions.node.split(".")[0]')"
  [ "$versao" = "$esperado" ] || echo "  aviso: Node $versao; o CI usa o $esperado (.node-version)" >&2
  npm ci && npm run lint &&
    VITE_API_BASE_URL="https://api.exemplo.invalid/api/v1/nord-tool" npm run build &&
    npm test
}

gitleaks_novos() {
  precisa gitleaks "https://github.com/gitleaks/gitleaks#installing" || return 1
  gitleaks git --redact --no-banner --exit-code 1 --log-opts="$base..HEAD" .
}

etapa "Lint, Build & Testes" lint_build_testes
etapa "Secret Scanning (Gitleaks)" gitleaks_novos
etapa "Limite de linhas" bash scripts/limite-linhas.sh "$base"
etapa "Exceções de vulnerabilidade" node scripts/vulnerabilidades.mjs excecoes
if command -v cargo >/dev/null; then etapa "Licenças" node scripts/licencas.mjs conferir --cargo
else etapa "Licenças" node scripts/licencas.mjs conferir; fi

echo
if [ "${#falhas[@]}" -eq 0 ]; then
  echo "verificar: todos os gates passaram."
else
  echo "verificar: falharam: ${falhas[*]}"
  exit 1
fi

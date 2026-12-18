#!/usr/bin/env bash
# SPEC-01 E04: ativa os hooks versionados em .githooks/ neste clone. Rode uma vez por clone.
# Modelo em nord-center-infra-agent/templates/githooks/; cada repositório tem cópia idêntica em scripts/.
set -euo pipefail
raiz=$(git rev-parse --show-toplevel)
cd "$raiz"
[ -d .githooks ] || { echo "instalar-hooks: .githooks/ não existe neste repositório." >&2; exit 1; }
chmod +x .githooks/* 2>/dev/null || true
git config core.hooksPath .githooks
echo "Hooks ativos: core.hooksPath = $(git config core.hooksPath)"
if command -v gitleaks >/dev/null; then
  echo "Gitleaks: $(gitleaks version)"
else
  echo "Atenção: o Gitleaks não está instalado; commits e pushes ficam bloqueados até instalar." >&2
  echo "Instalação: https://github.com/gitleaks/gitleaks#installing" >&2
fi

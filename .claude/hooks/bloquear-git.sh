#!/usr/bin/env bash
# SPEC-01 E04: hook PreToolUse do Claude Code (.claude/settings.json) para o Bash.
# Bloqueia --no-verify, push para develop/master/main, push forçado e mudanças em core.hooksPath.
# Modelo em nord-center-infra-agent/templates/githooks/; cada repositório tem cópia idêntica em .claude/hooks/.
# O Claude Code só bloqueia com código 2, então qualquer erro aqui também sai com 2 (falha fechada).
set -uo pipefail
trap 'echo "bloquear-git: erro inesperado; comando bloqueado por segurança." >&2; exit 2' ERR
set -e

bloquear() { echo "Bloqueado pela SPEC-01 E04: $*" >&2; exit 2; }

entrada=$(cat)
if command -v jq >/dev/null; then
  comando=$(printf '%s' "$entrada" | jq -r '.tool_input.command // ""')
elif command -v node >/dev/null; then
  comando=$(printf '%s' "$entrada" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>process.stdout.write(String(JSON.parse(s).tool_input?.command??"")))')
else
  bloquear "sem jq nem node para ler o comando; instale um dos dois."
fi
[ -n "$comando" ] || exit 0

# Normaliza espaços para as buscas abaixo.
c=" $(printf '%s' "$comando" | tr '\n\t' '  ') "

[[ $c == *core.hooksPath* || $c == *core.hookspath* ]] && bloquear "não altere core.hooksPath; os hooks de .githooks/ ficam ativos."
[[ $c == *--no-verify* ]] && bloquear "--no-verify pula os hooks. Corrija o problema que o hook apontou."
if [[ $c =~ git[[:space:]]([^;&|]*[[:space:]])?commit[[:space:]]([^;&|]*[[:space:]])?-[a-zA-Z]*n[a-zA-Z]*[[:space:]] ]]; then
  bloquear "git commit -n pula os hooks. Corrija o problema que o hook apontou."
fi

# Cada comando da linha (separado por ; & | ou quebra de linha) é conferido; todos os pushes contam.
while IFS= read -r seg; do
  seg=" $seg "
  [[ $seg =~ [[:space:]]git[[:space:]](.*[[:space:]])?push([[:space:]].*)?$ ]] || continue
  push=" ${BASH_REMATCH[2]:-} "
  [[ $push =~ [[:space:]](--force|--force-with-lease|--force-if-includes|-f|-[a-zA-Z]*f[a-zA-Z]*)([[:space:]=]|$) ]] && bloquear "push forçado não é permitido."
  [[ $push =~ [[:space:]]\+[^[:space:]] ]] && bloquear "refspec com + força o push; não é permitido."
  [[ $push =~ ([[:space:]:/]|refs/heads/)(develop|master|main)([[:space:]]|$) ]] && bloquear "push direto em develop, master ou main. Envie a branch de trabalho e abra PR."
  # A branch atual é a do repositório que o comando escolhe (git -C <pasta>), não a da pasta do agente.
  pasta=.
  if [[ $seg =~ [[:space:]]git[[:space:]](.*[[:space:]])?-C[[:space:]]+([^[:space:]]+) ]]; then
    pasta=${BASH_REMATCH[2]}
    pasta=${pasta//\"/}
    pasta=${pasta//\'/}
  fi
  atual=$(git -C "$pasta" branch --show-current 2>/dev/null || true)
  case $atual in
    develop|master|main) bloquear "o repositório do push está em $atual; crie uma branch de trabalho antes de enviar." ;;
  esac
done < <(printf '%s\n' "$comando" | tr ';&|' '\n\n\n')
exit 0

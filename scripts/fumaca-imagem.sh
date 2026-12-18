#!/usr/bin/env bash
# Teste de fumaça da imagem do frontend (SPEC-03 E06).
# Sobe a imagem com PORT diferente do padrão e confere:
#   - o processo do nginx roda sem root;
#   - a raiz entrega o index.html;
#   - uma rota do SPA aberta direto pelo endereço (/obras) cai no index.html;
#   - um asset do build (/assets/*.js) responde 200 com cache longo;
#   - um arquivo de /games-player/ responde 200.
# Uso: scripts/fumaca-imagem.sh <imagem>   Saída: 0 passa; 1 falha; 2 uso errado.
set -uo pipefail

imagem="${1:-}"
[ -n "$imagem" ] || { echo "uso: $0 <imagem>" >&2; exit 2; }
porta=9123
nome="fumaca-frontend-$$"

docker run -d --rm --name "$nome" -e PORT="$porta" -p "127.0.0.1:$porta:$porta" "$imagem" >/dev/null || { echo "fumaça: a imagem não subiu." >&2; exit 1; }
trap 'docker logs "$nome" 2>&1 | tail -20 || true; docker rm -f "$nome" >/dev/null 2>&1 || true' EXIT
base="http://127.0.0.1:$porta"
for _ in $(seq 1 30); do curl -fsS -o /dev/null "$base/" 2>/dev/null && break; sleep 1; done

falhas=0
confere() { # confere <descrição> <condição já avaliada: 0|1>
  if [ "$2" = 0 ]; then echo "ok    $1"; else echo "FALHA $1"; falhas=$((falhas + 1)); fi
}

# docker top lê os processos pelo host (a imagem só tem o ps do BusyBox); nenhum nginx pode ser root.
# A coluna pid é obrigatória: é por ela que o docker top separa os processos do container.
processos="$(docker top "$nome" -eo pid,user,comm 2>&1)"
usuarios="$(awk 'NR > 1 && $3 == "nginx" { print $2 }' <<<"$processos" | sort -u | tr '\n' ' ')"
[ -n "$usuarios" ] || echo "$processos"
[ -n "$usuarios" ] && ! grep -qw root <<<"$usuarios"; confere "nginx sem root (usuários: ${usuarios:-nenhum})" $?

raiz="$(curl -fsS "$base/")"
grep -q '<div id="root">' <<<"$raiz"; confere "raiz entrega o index.html" $?

rota="$(curl -fsS "$base/obras")"
[ "$rota" = "$raiz" ]; confere "rota aberta direto (/obras) cai no index.html" $?

asset="$(grep -o '/assets/[^"]*\.js' <<<"$raiz" | head -1)"
cabecalhos="$(curl -fsS -D - -o /dev/null "$base$asset" 2>/dev/null || true)"
grep -q "^HTTP/[0-9.]* 200" <<<"$cabecalhos" && grep -qi "^cache-control:.*immutable" <<<"$cabecalhos"
confere "asset do build ($asset) com cache longo" $?

codigo="$(curl -s -o /dev/null -w '%{http_code}' "$base/games-player/biblioteca.mjs")"
[ "$codigo" = 200 ]; confere "/games-player/biblioteca.mjs responde 200" $?

if [ "$falhas" -gt 0 ]; then echo "fumaça: $falhas checagem(ns) falharam."; exit 1; fi
echo "fumaça: imagem ok."

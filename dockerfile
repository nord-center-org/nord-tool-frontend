# Imagem do frontend: build em Node 24 e nginx sem root (SPEC-03 E06).
# O site publicado no Railway sai pelo Railpack com o Caddyfile; esta imagem é a do CI (Trivy e teste de
# fumaça) e a da futura saída do Railway. O Node vem de .node-version nos dois casos.

# =========================
# 1️⃣ Stage de build
# =========================
FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS builder

WORKDIR /app

# Copia do projeto antes de npm ci: dependências file: do lockfile (ex.: vendor/effekseer) precisam existir no build.
# .dockerignore mantém node_modules, dist e .git fora da imagem; a instalação segue o lockfile.
COPY . .
RUN npm ci

# URL da API, obrigatória no build (vite.config.ts). No Railway, a variável do serviço chega aqui como build arg.
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

# URL da Lugia, opcional: por padrão o chat usa o próprio backend (<API>/lugia).
ARG VITE_LUGIA_BASE_URL
ENV VITE_LUGIA_BASE_URL=${VITE_LUGIA_BASE_URL}

# Gera build de produção
ARG VITE_ERROS_DSN
ENV VITE_ERROS_DSN=${VITE_ERROS_DSN}
ARG RAILWAY_GIT_COMMIT_SHA
ENV VITE_BUILD_REVISION=${RAILWAY_GIT_COMMIT_SHA}
ARG RAILWAY_DEPLOYMENT_ID
ENV VITE_BUILD_DEPLOYMENT_ID=${RAILWAY_DEPLOYMENT_ID}
RUN npm run build


# =========================
# 2️⃣ Stage de produção
# =========================
FROM nginxinc/nginx-unprivileged:alpine@sha256:b5047b9b76845eac124358373c6852377c52e4b05834a47647e955dd91cb8f1e

# A tag alpine da imagem base sai com atraso em relação às correções do Alpine, e o Trivy bloqueia
# (SPEC-03 E10): o apk upgrade aplica as correções publicadas desde a base. Depois volta ao usuário
# sem root da imagem (101, nginx).
USER root
RUN apk upgrade --no-cache
USER 101

# Copia build gerado pelo Vite
COPY --from=builder /app/dist /usr/share/nginx/html

# O entrypoint da imagem troca ${PORT} no template e grava /etc/nginx/conf.d/default.conf ao subir.
# Sem PORT (fora do Railway), ouve na 8080, porta padrão da imagem sem root.
COPY nginx.conf /etc/nginx/templates/default.conf.template
ENV PORT=8080
EXPOSE 8080

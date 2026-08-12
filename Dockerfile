# syntax=docker/dockerfile:1

# Image de base commune : Node 22 (alpine) + les paquets natifs dont Next.js
# a besoin sur musl (swc/Turbopack, sharp) pour builder et tourner.
ARG NODE_VERSION=22-alpine

FROM node:${NODE_VERSION} AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# ---------------------------------------------------------------------------
# deps : installe les dépendances une seule fois, réutilisées par dev/builder
# ---------------------------------------------------------------------------
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ---------------------------------------------------------------------------
# dev : serveur de développement avec rechargement à chaud (docker-compose.yml
# monte le code source par-dessus /app, node_modules reste celui de l'image)
# ---------------------------------------------------------------------------
FROM base AS dev
ENV NODE_ENV=development
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# ---------------------------------------------------------------------------
# builder : build de production (sortie "standalone", voir next.config.mjs)
# ---------------------------------------------------------------------------
FROM base AS builder
ENV NODE_ENV=production
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# BACKOFFICE_PASSWORD n'est lu qu'au runtime (Server Actions), aucune
# variable d'environnement secrète n'est donc nécessaire à cette étape.
RUN npm run build

# ---------------------------------------------------------------------------
# runner : image de production minimale (staging et prod partagent cette
# même image ; seules les variables d'environnement diffèrent au lancement)
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Sortie standalone : bundle serveur minimal, sans node_modules complet.
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
# Contenu par défaut du back-office ; écrasé par le volume monté en
# staging/prod (voir docker-compose.staging.yml / docker-compose.prod.yml),
# qui préserve les modifications faites depuis /backoff entre deux déploiements.
COPY --from=builder --chown=nextjs:nodejs /app/data ./data

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --spider -q http://127.0.0.1:${PORT}/ || exit 1

CMD ["node", "server.js"]

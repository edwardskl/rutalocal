# Imagen de producción de RutaLocal (Fases 2 y 8).
# "Multi-stage build": la etapa 1 compila el frontend; la etapa 2 solo copia el resultado.
# Así la imagen final no lleva Vite ni las herramientas de compilación (pesa menos y es más segura).

# ───── Etapa 1: compilar el frontend ─────
FROM node:22-alpine AS frontend
WORKDIR /app/frontend
# Primero solo package*.json: si no cambiaron, Docker reutiliza la capa de "npm ci" (caché de capas)
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ───── Etapa 2: el servidor ─────
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev
COPY backend/ ./
COPY --from=frontend /app/frontend/dist /app/frontend/dist

# No corras como root dentro del contenedor
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "src/index.js"]

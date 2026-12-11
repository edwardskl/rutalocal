FROM node:22-alpine
WORKDIR /app
# Copiamos primero package*.json para aprovechar la caché de capas de Docker
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "src/index.js"]

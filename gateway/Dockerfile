# Stage 1 - build Angular frontend
FROM node:22-slim AS frontend-builder

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Stage 2 - run gateway
FROM node:22-slim AS runner

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY gateway/ ./gateway/
COPY --from=frontend-builder /app/frontend/dist/depot-scheduler/browser/ ./frontend/dist/depot-scheduler/browser/

EXPOSE 3000
CMD ["npx", "tsx", "gateway/src/app.ts"]

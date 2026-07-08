# BUILDER STAGE
FROM node:22-slim AS builder

WORKDIR /app

COPY scheduler/package*.json ./
RUN npm install

COPY scheduler/tsconfig.json ./
COPY scheduler/src/ ./src/

RUN npm run build

# RUNTIME STAGE
FROM node:22-slim AS runtime

WORKDIR /app

COPY scheduler/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3002
CMD ["node", "dist/app.js"]

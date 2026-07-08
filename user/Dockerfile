# BUILDER STAGE
FROM node:22-slim AS builder

WORKDIR /app

COPY user/package*.json ./
RUN npm install

COPY user/tsconfig.json ./
COPY user/src/ ./src/

RUN npm run build

# RUNTIME STAGE
FROM node:22-slim AS runtime

WORKDIR /app

COPY user/package*.json ./
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 3001
CMD ["node", "dist/app.js"]


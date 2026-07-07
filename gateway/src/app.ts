// Proxy gateway for synchronising the microservices & frontend

import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();

app.use(cors({
    origin: "http://localhost:4200", // For connection with angular
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));

const schedulerProxy = createProxyMiddleware({
    target: "http://localhost:3002",
    changeOrigin: true
})

const userProxy = createProxyMiddleware({
    target: "http://localhost:3001",
    changeOrigin: true
})

app.use((req, res, next) => {
    if (req.path.startsWith("/api/v1")) {
        return userProxy(req, res, next);
    }
    // Default: v2 and everything else goes to scheduler
    return schedulerProxy(req, res, next);
})

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
    console.log(`Gateway running on port ${port}`);
})

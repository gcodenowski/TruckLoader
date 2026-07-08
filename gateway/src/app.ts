// Proxy gateway for synchronising the microservices & frontend

import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

if (process.env.NODE_ENV !== "production") {
    app.use(cors({
        origin: "http://localhost:4200",
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true
    }))
}

const schedulerProxy = createProxyMiddleware({
    target: "http://localhost:3002",
    changeOrigin: true
})

const userProxy = createProxyMiddleware({
    target: "http://localhost:3001",
    changeOrigin: true
})

// API proxy — only handle /api/* paths, let everything else through to the frontend
app.use((req, res, next) => {
    if (!req.path.startsWith("/api")) {
        return next();
    }
    if (req.path.startsWith("/api/v1")) {
        return userProxy(req, res, next);
    }
    return schedulerProxy(req, res, next);
});

// Serve built frontend assets
app.use(express.static(path.resolve(__dirname, "../../frontend/dist/depot-scheduler/browser")));

// Catch-all, let Angular handle client side routes
app.use((_req, res) => {
    res.sendFile(path.resolve(__dirname, "../../frontend/dist/depot-scheduler/browser/index.html"));
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
    console.log(`Gateway running on port ${port}`);
})

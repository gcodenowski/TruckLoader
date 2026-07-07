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

// Proxy all /api requests to scheduler (port 3001)
// TODO: add user route when user-services merges
app.use(createProxyMiddleware({
    target: "http://localhost:3001",
    changeOrigin: true
}));

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
    console.log(`Gateway running on port ${port}`);
})

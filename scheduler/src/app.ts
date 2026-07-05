import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
import routes from "./routes/index.js";
import db from "./database/models/index.js";

// express app declaration and body parsers
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// cors configuration to allow port angular on port 4200 to make requests
app.use(cors({
  origin: "http://localhost:4200",
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}))

// dynamic routes
app.use("/api", routes);

// Internal server error check
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal server error",
    result: err.result || null,
  });
});

// Final 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    responseCode: "RESOURCE_ERROR",
    message: "Requested resource not found!",
  });
});

const port = Number(process.env.PORT) || 3000;

async function start(): Promise<void> {
  try {
    await db.sequelize.authenticate();
    console.log("Database connected");
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

start();

export default app;

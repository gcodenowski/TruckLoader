import express, { type Request, type Response } from "express";
import dotenv from "dotenv";
dotenv.config({ path: "./.env" });
import routes from "./routes/index.js";
import UserController from "./controllers/v1/user.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Direct test route that bypasses the dynamic router
app.post("/api/v1/user/auth", async (req: Request, res: Response) => {
  console.log("Direct auth route hit");
  console.log("body:", req.body);

  const userController = new UserController();
  const controllerResponse = await userController.auth(req);

  res.status(controllerResponse.statusCode).json({
    message: controllerResponse.message,
    result: controllerResponse.result,
  });
});

// Your dynamic routes
app.use(routes);

// Final 404 handler — must be last
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    responseCode: "RESOURCE_ERROR",
    message: "Requested resource not found!",
  });
});

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});

export default app;

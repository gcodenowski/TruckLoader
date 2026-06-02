import express, { Application } from "express";
import dotenv from "dotenv";
import path from "path";
import cors from "cors";
import bodyParser from "body-parser";
import routes from "./src/routes/index.js";

dotenv.config({ path: "./.env" });

const app: Application = express();

app.use(cors());
app.use(bodyParser.urlencoded({ extended: true, limit: "50MB" }));
app.use(bodyParser.json({ limit: "50MB" }));

routes(app);

app.listen(process.env.APPLICATION_PORT, () => {
  console.info("Environment: " + process.env.APPLICATION_ENV);
  console.info(
    "Application is running on port: " + process.env.APPLICATION_PORT,
  );
});

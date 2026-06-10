import express, { type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import path from "path";
import validator from "../middlewares/validator.js";
import { fileURLToPath } from "url";
import { dirname } from "path";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface FileSystemItem {
  name: string;
  type: "file" | "directory";
  path: string;
}

interface AllowedControllers {
  allowedControllers: string[];
  allowedVersions: string[];
}

interface ControllerResponse {
  statusCode: number;
  message: string;
  result: unknown;
}

interface AppError extends Error {
  statusCode?: number;
  responseCode?: string;
  data?: unknown;
}

async function getAllowedControllers(
  directoryPath: string,
): Promise<AllowedControllers> {
  try {
    const getAllFilesAndDirectories = (dir: string): FileSystemItem[] => {
      let filesAndDirectories: FileSystemItem[] = [];

      fs.readdirSync(dir).forEach((item) => {
        const itemPath = path.join(dir, item);
        const stat = fs.statSync(itemPath);

        if (stat.isDirectory()) {
          filesAndDirectories.push({
            name: item,
            type: "directory",
            path: itemPath,
          });
          filesAndDirectories = filesAndDirectories.concat(
            getAllFilesAndDirectories(itemPath),
          );
        } else {
          filesAndDirectories.push({
            name: item,
            type: "file",
            path: itemPath,
          });
        }
      });

      return filesAndDirectories;
    };

    const allFilesAndDirectories = getAllFilesAndDirectories(directoryPath);

    const allowedControllers = allFilesAndDirectories
      .filter((item) => item.type === "file" && item.name.endsWith(".ts"))
      .map((item) => path.basename(item.name, ".ts"));

    const allowedVersions = allFilesAndDirectories
      .filter((item) => item.type === "directory")
      .map((item) => item.name);

    return { allowedControllers, allowedVersions };
  } catch (err) {
    console.error("Unable to scan directory:", err);
    return { allowedControllers: [], allowedVersions: [] };
  }
}

async function dynamicHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  let controllerResponse: ControllerResponse | undefined;

  const version = ((req.params.version as string)?.match(/^v\d+$/) || [])[0];
  const controllerName = ((req.params.controller as string).match(/^[a-zA-Z0-9_-]+$/) || [])[0];
  const file = req.params.file
    ? ((req.params.file as string).match(/^[a-zA-Z0-9_-]+$/) || [])[0]
    : null;
  const method = ((req.params.method as string).match(/^[a-zA-Z0-9_-]+$/) || [])[0];

  try {
    if (!version || !controllerName || !method || (req.params.file && !file)) {
      const error: AppError = new Error("Invalid Path");
      error.statusCode = 400;
      throw error;
    }

    const directoryPath = path.resolve(__dirname, "..", "controllers");
    const { allowedVersions } = await getAllowedControllers(directoryPath);

    if (!allowedVersions.includes(version)) {
      const error: AppError = new Error("Invalid version.");
      error.statusCode = 400;
      throw error;
    }
  } catch (error) {
    return next(error);
  }

  try {
    const filePath = req.params.file
      ? fs.existsSync(
        path.resolve(__dirname, "..", "controllers", version, controllerName, `${file}.ts`),
      )
        ? `../controllers/${version}/${controllerName}/${file}.js`
        : `../controllers/${version}/${controllerName}.js`
      : `../controllers/${version}/${controllerName}.js`;

    const module = await import(filePath);
    const controller = module.default;

    if (!controller?.prototype?.[method]) {
      return next();
    }

    controllerResponse = await new controller()[method](req);
  } catch (error) {
    return next(error);
  }

  if (
    controllerResponse &&
    controllerResponse.statusCode !== 200 &&
    controllerResponse.statusCode !== 201 &&
    controllerResponse.statusCode !== 202
  ) {
    return next(controllerResponse);
  }

  if (controllerResponse) {
    res.status(controllerResponse.statusCode).json({
      message: controllerResponse.message,
      result: controllerResponse.result,
    });
  }
}

router.all("/:version/:controller/:method", validator, dynamicHandler);
router.all("/:version/:controller/:file/:method", validator, dynamicHandler);
router.all("/:version/:controller/:method/:id", validator, dynamicHandler);
router.all("/:version/:controller/:file/:method/:id", validator, dynamicHandler);

export default router;

// Dynamic Roouter

import fs from "fs";
import path from "path";
import type { Application, Request, Response, NextFunction } from "express";
import validator from "../middlewares/validator.js";
import { fileURLToPath } from "url";
import { dirname } from "path";
import UserController from "../controllers/v1/user.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// TypeScript shape definitions to get proper type checking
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

// Recursive function that scans the controllers/ directory and
// returns two lists, all .ts files and all versions
async function getAllowedControllers(
  directoryPath: string,
): Promise<AllowedControllers> {
  try {
    const getAllFilesAndDirectories = (dir: string): FileSystemItem[] => {
      let filesAndDirectories: FileSystemItem[] = [];

      // Reads the contents of a dir and returns an array of names
      fs.readdirSync(dir).forEach((item) => {
        const itemPath = path.join(dir, item);
        const stat = fs.statSync(itemPath);

        // Recursion to gather all files from a directory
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

    // Filtering the results, allowedControllers keeps only .ts files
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

async function router(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  let controllerResponse: ControllerResponse | undefined;

  // Sanitise the URLs for version, controller and file
  const version = ((req.params.version as string)?.match(/^v\d+$/) || [])[0];

  const controllerName = ((req.params.controller as string).match(
    /^[a-zA-Z0-9_-]+$/,
  ) || [])[0];

  // This checks whether the file exists at all, becuase file is optional
  const file = req.params.file
    ? ((req.params.file as string).match(/^[a-zA-Z0-9_-]+$/) || [])[0]
    : null;

  const method = ((req.params.method as string).match(/^[a-zA-Z0-9_-]+$/) ||
    [])[0];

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
          path.resolve(
            __dirname,
            "..",
            "controllers",
            version,
            controllerName,
            `${file}.ts`,
          ),
        )
        ? `../controllers/${version}/${controllerName}/${file}.js`
        : `../controllers/${version}/${controllerName}.js`
      : `../controllers/${version}/${controllerName}.js`;

    const module = await import(filePath);
    const controller = module.default;

    controllerResponse = controller.prototype[method]
      ? await new controller()[method](req)
      : next();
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

// Dynamic routing of URL's to controllers
export default (app: Application): void => {
  const base = process.env.APPLICATION_BASE_URL;

  // Add a specific route for /user/auth
  // app.post(`${base}/v1/user/auth`, validator, async (req: Request, res: Response) => {
  //  const userController = new UserController();
  //   await userController.auth(req, res);
  // });

  // Four patterns cover all combinations of optional file and id segments
  app.all(`${base}/:version/:controller/:method`, validator, router);
  app.all(`${base}/:version/:controller/:file/:method`, validator, router);
  app.all(`${base}/:version/:controller/:method/:id`, validator, router);
  app.all(`${base}/:version/:controller/:file/:method/:id`, validator, router);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      responseCode: "RESOURCE_ERROR",
      message: "Requested resource not found!",
    });
  });
};

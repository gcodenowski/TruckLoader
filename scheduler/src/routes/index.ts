import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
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

/*
 * Scans the controllers directory and returns a list of valid
 * controller filenames and version subdirectories.
 */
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

/*
* DYnamically resolves and invokes a controller method based on URL parametersl
*
*    Supports the following route patterns:
*   /:version/:controller/:method
*   /:version/:controller/:file/:method
*   /:version/:controller/:method/:id
*   /:version/:controller/:file/:method/:id
*
* Expects the controller to be a default-exported class with the target
* method as an instance method that accepts a Request and returns a
* ControllerResponse.
*/
async function dynamicHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  let controllerResponse: ControllerResponse | undefined;

  // Sanitising URL params with regex before using them in file paths
  const version = ((req.params.version as string)?.match(/^v\d+$/) || [])[0];
  const controllerName = ((req.params.controller as string).match(
    /^[a-zA-Z0-9_-]+$/,
  ) || [])[0];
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

  // Dynamically import the controller and invoke the requested method
  try {
    const resolvedImportPath = `../controllers/${version}/${controllerName}.js`;

    const module = await import(resolvedImportPath);

    const controller = module.default;

    const instance = new controller();
    if (typeof instance[method] !== "function") {
      return next();
    }

    controllerResponse = await instance[method](req);
  } catch (error) {
    return next(error);
  }

  // Pass the non-2XX responses to the handler
  if (
    controllerResponse &&
    controllerResponse.statusCode !== 200 &&
    controllerResponse.statusCode !== 201 &&
    controllerResponse.statusCode !== 202
  ) {
    // Create a new error instead of just returning controllerResponse - this gives a real stakc trace instead of just POJO
    return next(Object.assign(new Error(controllerResponse.message), controllerResponse));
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
router.all(
  "/:version/:controller/:file/:method/:id",
  validator,
  dynamicHandler,
);

export default router;

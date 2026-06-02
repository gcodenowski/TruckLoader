// Dynamic Router

import fs from "fs";
import path from "path";
import express from "express";
import type { Application, Request, Response, NextFunction } from "express";
import validator from "../middlewares/validator.js";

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

interface RouteParams {
  version: string;
  controller: string;
  method: string;
  file?: string;
  id?: string;
}

declare const PROJECT_ROOT_DIRECTORY: string;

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

    // Filering the results, allowedControllers keeps only .ts files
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
  req: Request<RouteParams>,
  res: Response,
  next: NextFunction,
): Promise<void> {
  let controllerResponse: ControllerResponse | undefined;

  // Sanitise the URLs for version, controller and file
  const version = (req.params.version?.match(/^v\d+$/) || [])[0];

  const controllerName = (req.params.controller.match(/^[a-zA-Z0-9_-]+$/) ||
    [])[0];

  // This checks whether the file exists at all, becuase file is optional
  const file = req.params.file
    ? (req.params.file.match(/^[a-zA-Z0-9_-]+$/) || [])[0]
    : null;

  const method = (req.params.method.match(/^[a-zA-Z0-9_-]+$/) || [])[0];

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
    let controller;

    if (req.params.file) {
      const folderExists = fs.existsSync(
        PROJECT_ROOT_DIRECTORY +
          "/controllers/" +
          req.params.version +
          "/" +
          req.params.controller +
          "/" +
          req.params.file +
          ".ts",
      );

      if (folderExists) {
        controller = require(
          `../controllers/${version}/${controllerName}/${file}`,
        );
      } else {
        controller = require(`../controllers/${version}/${controllerName}`);
      }
    } else {
      controller = require(`../controllers/${version}/${controllerName}`);
    }

    controllerResponse = new controller()[method]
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

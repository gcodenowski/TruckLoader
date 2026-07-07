/* Validator middleware that verifies the
 * URL parameters before passing them to the controllers
 */

import type { Request, Response, NextFunction } from "express";

export default async function validator(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // Sanitise parameters using regex
  try {
    const version =
      typeof req.params.version === "string"
        ? (req.params.version.match(/^v\d+$/) || [])[0]
        : undefined;

    const controllerName =
      typeof req.params.controller === "string"
        ? (req.params.controller.match(/^[a-zA-Z0-9_-]+$/) || [])[0]
        : undefined;

    const method =
      typeof req.params.method === "string"
        ? (req.params.method.match(/^[a-zA-Z0-9]+$/) || [])[0]
        : undefined;

    // Catch any invalid params
    if (!version || !controllerName || !method) {
      throw new Error("Invalid Parameters!");
    }

    let validatorModule: any;
    try {
      validatorModule = await import(`./${version}/${controllerName}.js`);
      validatorModule[method](req);
    } catch {
      // Intentional empty catch for when there's no validator module
    }
    if (validatorModule && typeof validatorModule[method] === "function") {
      validatorModule[method](req);
    }

  } catch (error: any) {
    // Returns a 400 status code and stops the req cycle
    return res.status(400).json({
      message: error.message || "Invalid Parameters!",
      status: "error",
    });
  }

  next();
}
